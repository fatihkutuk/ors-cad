import { describe, expect, it } from 'vitest';
import { buildSkinned } from '../src/modes/animation/characters/build.js';
import { CHARACTERS, colored, optionsOf } from '../src/modes/animation/characters/index.js';
import { samplePose } from '../src/modes/animation/clips.js';
import { angleBetween, distance } from '../src/modes/animation/math.js';
import { makeMotion } from '../src/modes/animation/motions/index.js';
import { exportGlb } from '../src/modes/animation/output/gltf.js';
import { mp4 } from '../src/modes/animation/output/mp4.js';
import { createShow } from '../src/modes/animation/output/show.js';
import { webm } from '../src/modes/animation/output/webm.js';
import { createSkeleton, worldPose } from '../src/modes/animation/skeleton.js';
import { skinned } from '../src/modes/animation/skin.js';
import { furthest, openGlb } from './animation-export.js';

const kindOf = id => (id === 'quadruped' ? 'quadruped' : 'biped');
const skeletonOf = id => createSkeleton(CHARACTERS[id].bones(optionsOf(id, {})));
const motion = (id, name, skeleton) => ({ id: name, name, ...makeMotion(kindOf(id), name, skeleton) });

describe('GLB of a character', () => {
  it.each([
    ['robot', ['walk', 'jump']],
    ['quadruped', ['trot', 'idle']],
  ])('%s: a stranger sees the same skin at the same time', async (id, names) => {
    const skeleton = skeletonOf(id);
    const built = buildSkinned(CHARACTERS[id].plan(optionsOf(id, {})));
    const body = colored(built, optionsOf(id, {}));
    const clips = names.map(name => motion(id, name, skeleton));
    const opened = await openGlb(exportGlb({ body, skeleton, clips }));
    expect(opened.animations.map(clip => clip.name)).toEqual(names);
    // Without this, a program that changes movements keeps the turns of the one before
    for (const { tracks } of opened.animations)
      expect(tracks.filter(track => track.name.endsWith('.quaternion'))).toHaveLength(skeleton.bones.length);
    const meshes = opened.meshes();
    expect(meshes).toHaveLength(body.meshes.length);
    for (const clip of clips) {
      expect(opened.animations.find(item => item.name === clip.name).duration).toBeCloseTo(clip.duration, 3);
      for (const share of [0, 0.17, 0.5, 0.83, 1]) {
        const time = share * clip.duration;
        opened.play(clip.name, time);
        const world = worldPose(skeleton, samplePose(clip, time));
        body.meshes.forEach((mesh, index) =>
          expect(furthest(opened.vertices(meshes[index]), skinned(mesh, skeleton, world))).toBeLessThan(2),
        );
      }
    }
  });

  it('lets a walking figure stay or go', async () => {
    const skeleton = skeletonOf('robot');
    const body = colored(buildSkinned(CHARACTERS.robot.plan(optionsOf('robot', {}))), optionsOf('robot', {}));
    const clip = motion('robot', 'walk', skeleton);
    const middle = async walking => {
      const opened = await openGlb(exportGlb({ body, skeleton, clips: [clip], walking }));
      const at = time => {
        opened.play('walk', time);
        return opened.vertices(opened.meshes()[0]);
      };
      return [at(0), at(clip.duration)].map(list => list.reduce((sum, value, i) => sum + (i % 3 === 1 ? value : 0), 0) / (list.length / 3)); // prettier-ignore
    };
    const [stayStart, stayEnd] = await middle(false);
    expect(Math.abs(stayStart - stayEnd)).toBeLessThan(1);
    const [start, end] = await middle(true);
    expect(end - start).toBeCloseTo(clip.travel[1] * clip.duration, -1);
  });
});

describe('several movements in a row', () => {
  const skeleton = skeletonOf('human');
  const [walk, turn, wave] = ['walk', 'turn', 'wave'].map(name => motion('human', name, skeleton));

  it('repeats one movement without a seam', () => {
    const show = createShow(skeleton, [{ clip: walk, repeat: 3 }]);
    expect(show.duration).toBeCloseTo(3 * walk.duration, 6);
    expect(show.at(0).pose).toEqual(show.at(walk.duration).pose);
    expect(show.at(show.duration).way[1]).toBeCloseTo(walk.travel[1] * show.duration, 3);
  });

  it('flows from one into the next and walks on in the new direction', () => {
    const show = createShow(skeleton, [
      { clip: walk, repeat: 2 },
      { clip: turn, repeat: 1 },
      { clip: walk, repeat: 2 },
      { clip: wave, repeat: 1 },
    ]);
    expect(show.duration).toBeCloseTo(4 * walk.duration + turn.duration + wave.duration - 3 * 0.35, 3);
    const step = 1 / 240;
    let before = null;
    for (let time = 0; time <= show.duration; time += step) {
      const { pose, way } = show.at(time);
      const world = worldPose(skeleton, pose);
      const now = {
        places: world.places.map(place => place.map((value, axis) => value + way[axis])),
        turns: world.turns,
      };
      if (before)
        now.places.forEach((place, index) => {
          // Nothing jumps: the fastest part of a walking person moves far below 12 m/s
          expect(distance(place, before.places[index])).toBeLessThan(12000 * step);
          expect(angleBetween(now.turns[index], before.turns[index])).toBeLessThan(1500 * step);
        });
      before = now;
    }
    const third = show.parts[2];
    const from = show.at(third.from + 0.5).way;
    const to = show.at(third.from + 1.2).way;
    expect(Math.abs(to[0] - from[0])).toBeGreaterThan(500);
    expect(Math.abs(to[1] - from[1])).toBeLessThan(30);
  });
});

describe('video files', () => {
  const chunks = Array.from({ length: 45 }, (_, index) => ({
    data: new Uint8Array(500 + index).fill(index),
    time: (index * 1000) / 30,
    key: index % 30 === 0,
  }));
  const find = (file, bytes) => {
    for (let at = 0; at <= file.length - bytes.length; at += 1)
      if (bytes.every((byte, i) => file[at + i] === byte)) return at;
    return -1;
  };

  it('WebM names its length and where every cluster is', () => {
    const file = webm({ width: 320, height: 240, chunks, duration: 1.5 });
    const view = new DataView(file.buffer);
    expect([...file.subarray(0, 4)]).toEqual([0x1a, 0x45, 0xdf, 0xa3]);
    expect(view.getFloat64(find(file, [0x44, 0x89]) + 10)).toBe(1500);
    const segment = find(file, [0x18, 0x53, 0x80, 0x67]) + 12;
    const place = find(file, [0xf1, 1, 0, 0, 0, 0, 0, 0, 8]) + 9;
    const cluster = segment + Number(view.getBigUint64(place));
    expect([...file.subarray(cluster, cluster + 4)]).toEqual([0x1f, 0x43, 0xb6, 0x75]);
  });

  it('MP4 points at the first picture and lasts exactly as long as its pictures', () => {
    const file = mp4({ width: 320, height: 240, fps: 30, chunks, description: new Uint8Array([1, 100, 0, 40]) });
    const view = new DataView(file.buffer);
    const at = name => find(file, [...new TextEncoder().encode(name)]);
    expect(view.getUint32(at('mvhd') + 20) / view.getUint32(at('mvhd') + 16)).toBe(1.5);
    const first = view.getUint32(at('stco') + 12);
    expect(first).toBe(at('mdat') + 4);
    expect(view.getUint32(at('stsz') + 12)).toBe(45);
    expect(file.length).toBe(first + chunks.reduce((sum, chunk) => sum + chunk.data.length, 0));
  });
});
