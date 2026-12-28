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
import { samplePose, setKeys } from '../src/modes/animation/clips.js';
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
