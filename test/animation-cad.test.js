import { beforeAll, describe, expect, it } from 'vitest';
import {
  compareParts,
  jointAt,
  measureParts,
  possibleParents,
  proposeRig,
  removeBone,
  rigSkeleton,
} from '../src/modes/animation/cad-rig.js';
import { worldPose } from '../src/modes/animation/skeleton.js';
import { rigidBody } from '../src/modes/animation/body/rigid.js';
import { fitTracks, samplePose, setKeys } from '../src/modes/animation/clips.js';
import { exportGlb } from '../src/modes/animation/output/gltf.js';
import { createClip } from '../src/modes/animation/project.js';
import { skinned } from '../src/modes/animation/skin.js';
import { armNodes, readArm } from './animation-arm.js';
import { furthest, openGlb } from './animation-export.js';

describe('tasarımdan iskelet', () => {
  let parts;
  let measured;
  let rig;
  const boneOf = part => rig.bones.find(bone => bone.id === rig.parts[part].bone);
  beforeAll(async () => {
    ({ parts } = await readArm());
    measured = measureParts(parts);
    rig = proposeRig(measured);
  });

  it('robot kolunun eklemlerini deliklerden bulur', () => {
    expect(rig.bones.map(bone => bone.label)).toEqual(['Taban', 'Çatal', 'Üst kol', 'Ön kol']);
    expect(rig.bones.map(bone => bone.parent)).toEqual([null, ...rig.bones.slice(0, 3).map(bone => bone.id)]);
    expect(boneOf('fork').hinge.axis).toEqual([0, 0, 1]);
    expect(boneOf('upper').hinge.axis.map(Math.abs)).toEqual([1, 0, 0]);
    expect(boneOf('upper').head[2]).toBeCloseTo(30, 1);
    expect(boneOf('fore').head[2]).toBeCloseTo(130, 1);
  });

  it('yeniden önerince aynı parçaları taşıyan kemik kimliğini korur', () => {
    const again = proposeRig(measured, rig);
    expect(again).toEqual(rig);
    // A user who tied the last part to the bone before it and removed its bone gets a new bone, the others stay
    const fore = boneOf('fore').id;
    const changed = {
      bones: rig.bones.filter(bone => bone.id !== fore),
      parts: { ...rig.parts, fore: { ...rig.parts.fore, bone: boneOf('upper').id } },
    };
    const third = proposeRig(measured, changed);
    const ids = third.bones.map(bone => bone.id);
    expect(new Set(ids).size).toBe(4);
    for (const bone of changed.bones) expect(ids).toContain(bone.id);
    expect(ids).not.toContain(fore);
    expect(third.bones.map(bone => bone.label)).toEqual(rig.bones.map(bone => bone.label));
    third.bones.slice(1).forEach(bone => expect(ids).toContain(bone.parent));
  });

  it('eklem türü değişince yalnız işe yaramayan anahtarlar gider', () => {
    const clip = {
      ...createClip('Hareket'),
      tracks: {
        a: { turn: [[0, [0, 0, 0, 1]]], move: [[0, [1, 2, 3]]] },
        b: { angle: [[0, 5]] },
        c: { angle: [[0, 9]] },
      },
    };
    const hinge = { axis: [0, 0, 1] };
    const [fitted] = fitTracks([clip], [{ id: 'a', hinge }, { id: 'b' }, { id: 'c', hinge }]);
    expect(fitted.tracks).toEqual({ a: { move: [[0, [1, 2, 3]]] }, c: { angle: [[0, 9]] } });
    expect(fitTracks([fitted], [{ id: 'a', hinge }])[0]).toBe(fitted);
  });

  it('sonradan konan dönme sınırı eski anahtarlara da uygulanır', async () => {
    const limited = { ...rig, bones: rig.bones.map(bone => (bone.id === boneOf('upper').id ? { ...bone, hinge: { ...bone.hinge, min: -90, max: 90 } } : bone)) }; // prettier-ignore
    const skeleton = rigSkeleton(limited, parts);
    const id = boneOf('upper').id;
    const at = angle => worldPose(skeleton, { [id]: { angle } });
    expect(at(150)).toEqual(at(90));
    expect(at(-150)).toEqual(at(-90));
    const body = rigidBody(parts, limited, skeleton);
    const clip = setKeys({ ...createClip('Kol'), loop: false }, 1, { [id]: { angle: 150 } });
    const opened = await openGlb(exportGlb({ body, skeleton, clips: [clip] }));
    opened.play('Kol', 1);
    opened
      .meshes()
      .forEach((mesh, index) =>
        expect(furthest(opened.vertices(mesh), skinned(body.meshes[index], skeleton, at(90)))).toBeLessThan(0.1),
      );
  });

  it('GLB çok hızlı tam dönüşü kaybetmez', async () => {
    const skeleton = rigSkeleton(rig, parts);
    const body = rigidBody(parts, rig, skeleton);
    const id = boneOf('fork').id;
    for (const [turns, seconds] of [
      [1, 0.033],
      [-7, 0.2],
    ]) {
      let clip = { ...createClip('Dönüş'), loop: false, duration: 1 };
      clip = setKeys(clip, 0.4, { [id]: { angle: 0 } }, 'linear');
      clip = setKeys(clip, 0.4 + seconds, { [id]: { angle: 360 * turns } }, 'linear');
      const opened = await openGlb(exportGlb({ body, skeleton, clips: [clip] }));
      for (let index = 0; index <= 40; index += 1) {
        const time = 0.4 + (seconds * index) / 40;
        opened.play('Dönüş', time);
        const world = worldPose(skeleton, samplePose(clip, time));
        const fork = body.meshes.findIndex(mesh => mesh.id === 'fork');
        expect(furthest(opened.vertices(opened.meshes()[fork]), skinned(body.meshes[fork], skeleton, world))).toBeLessThan(0.5); // prettier-ignore
      }
    }
  });

  it('vidayla bağlanan iki parça tek kemiktir, tek mil eklemdir', () => {
    const hole = (x, y, z, radius) => ({ axis: [0, 0, 1], center: [x, y, z], radius, half: 2, hole: true });
    const plate = (id, z, cylinders) => ({
      id,
      name: id,
      revision: id,
      volume: 1000,
      box: { min: [-20, -20, z - 2], max: [20, 20, z + 2], center: [0, 0, z] },
      cylinders,
    });
    const bolts = z => [-15, 15].map(x => hole(x, 0, z, 1.6));
    expect(proposeRig([plate('a', 2, bolts(2)), plate('b', 6, bolts(6))]).bones).toHaveLength(1);
    const pinned = proposeRig([plate('a', 2, [hole(9, 0, 2, 3)]), plate('b', 6, [hole(9, 0, 6, 3)])]);
    expect(pinned.bones[1]).toMatchObject({ head: [9, 0, 4], hinge: { axis: [0, 0, 1] } });
  });

  it('tıklanan delik ya da yüz eklem yerini verir', () => {
    const upper = measured.find(part => part.id === 'upper');
    const hole = jointAt(upper, [0, 2.6, 130], [0, -1, 0]);
    expect(hole).toMatchObject({ kind: 'hole', axis: [1, 0, 0] });
    expect(hole.head[2]).toBeCloseTo(130, 1);
    const base = measured.find(part => part.id === 'base');
    const top = jointAt(base, [30, 5, 4], [0, 0, 1]);
    expect(top).toMatchObject({ kind: 'face', axis: [0, 0, 1] });
    top.head.forEach((value, axis) => expect(value).toBeCloseTo([0, 0, 4][axis], 1));
    expect(jointAt(base, [40, 0, 2], [1, 0, 0]).kind).toBe('shaft');
  });

  it('eklem dönünce ucundakiler taşınır, ötekiler durur', () => {
    const skeleton = rigSkeleton(rig, parts);
    const [upper, fore] = [boneOf('upper').id, boneOf('fore').id];
    const world = worldPose(skeleton, { [upper]: { angle: 90 } });
    const place = world.places[skeleton.index.get(fore)];
    expect(Math.abs(place[1])).toBeCloseTo(100, 1);
    expect(place[2]).toBeCloseTo(30, 1);
    expect(world.places[skeleton.index.get(upper)][2]).toBeCloseTo(30, 1);
  });

  it('silinen, değişen ve yeni parçayı söyler', async () => {
    const { parts: later } = await readArm(nodes => {
      const next = nodes.filter(node => node.id !== 'fore');
      next[2].position = [0, 0, 90];
      return [...next, { ...armNodes()[0], id: 'new', name: 'Yeni' }];
    });
    const { missing, changed, loose } = compareParts(rig, later);
    expect(missing).toEqual(['fore']);
    expect(changed.map(part => part.id)).toEqual(['upper']);
    expect(loose.map(part => part.id)).toEqual(['new']);
  });

  it('kemik silinince parçaları ve çocukları üstteki kemiğe geçer', () => {
    const upper = boneOf('upper').id;
    const next = removeBone(rig, upper);
    expect(next.bones).toHaveLength(3);
    expect(next.parts.upper.bone).toBe(boneOf('fork').id);
    expect(next.bones.at(-1).parent).toBe(boneOf('fork').id);
    expect(possibleParents(rig, upper).map(bone => bone.label)).toEqual(['Taban', 'Çatal']);
    const rootless = removeBone(rig, rig.bones[0].id);
    expect(rootless.bones.filter(bone => bone.parent === null)).toHaveLength(1);
  });

  it('GLB başka okuyucuda aynı anda aynı yerdedir, tam turdan fazla dönüş korunur', async () => {
    const skeleton = rigSkeleton(rig, parts);
    const body = rigidBody(parts, rig, skeleton);
    const [fork, upper, fore] = ['fork', 'upper', 'fore'].map(id => boneOf(id).id);
    let clip = createClip('Tut ve kaldır', { loop: false });
    clip = setKeys(clip, 0, { [fork]: { angle: 0 }, [upper]: { angle: 0 }, [fore]: { angle: 10 } });
    clip = setKeys(clip, 1.2, { [fork]: { angle: 400 }, [upper]: { angle: 50 } });
    clip = setKeys(clip, 0.6, { [fore]: { angle: 90 } }, 'step');
    clip = setKeys(clip, 2, { [fork]: { angle: 30 }, [upper]: { angle: -20 }, [fore]: { angle: 0 } }, 'linear');
    const opened = await openGlb(exportGlb({ body, skeleton, clips: [clip] }));
    expect(opened.animations.map(item => item.name)).toEqual(['Tut ve kaldır']);
    expect(opened.animations[0].duration).toBeCloseTo(2, 4);
    const meshes = opened.meshes();
    expect(meshes).toHaveLength(4);
    for (const time of [0, 0.3, 0.55, 0.9, 1.2, 1.7, 2]) {
      opened.play('Tut ve kaldır', time);
      const world = worldPose(skeleton, samplePose(clip, time));
      body.meshes.forEach((mesh, index) =>
        expect(furthest(opened.vertices(meshes[index]), skinned(mesh, skeleton, world))).toBeLessThan(0.6),
      );
    }
  });
});
