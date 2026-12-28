// The body, its skeleton and all its clips as one GLB file.

import { glb } from '../../../io/glb.js';
import { samplePose } from '../clips.js';
import { add, angleBetween, distance, scaled } from '../math.js';
import { limitAngle, localTurn } from '../skeleton.js';

const RATE = 30; // samples in a second between the keys of a curved movement
const STEP = 60; // degrees a hinge may turn between two samples; from 180 on nobody knows which way it went
const CLOSEST = 2e-4; // seconds between two samples

/** Every moment worth writing: the keys, an even grid between them and the moment before a jump. */
function momentsOf(clip) {
  const times = new Set([0, clip.duration]);
  let curved = Boolean(clip.show);
  for (const channels of Object.values(clip.tracks))
    for (const [channel, keys] of Object.entries(channels))
      for (const [index, [time, , ease]] of keys.entries()) {
        times.add(time);
        if (ease === 'step' && keys[index + 1]) times.add(keys[index + 1][0] - 0.001);
        if (ease !== 'step' && (ease !== 'linear' || channel === 'angle')) curved = true;
      }
  if (curved) {
    const count = Math.ceil(clip.duration * RATE);
    for (let index = 1; index < count; index += 1) times.add((index / count) * clip.duration);
  }
  const sorted = [...times].filter(time => time >= 0 && time <= clip.duration).sort((a, b) => a - b);
  return sorted.filter((time, index) => index === 0 || time - sorted[index - 1] > 1e-4);
}

/** Adds moments where a hinge turns so fast that its samples would look like another turn, or like none. */
function denser(times, hinges, poseAt) {
  if (!hinges.length) return times;
  const anglesAt = time => {
    const pose = poseAt(time);
    return hinges.map(bone => limitAngle(bone, pose[bone.id]?.angle ?? 0));
  };
  const result = [times[0]];
  const fill = (from, start, to, end) => {
    if (to - from > 2 * CLOSEST && start.some((angle, index) => Math.abs(end[index] - angle) > STEP)) {
      const time = (from + to) / 2;
      const middle = anglesAt(time);
      fill(from, start, time, middle);
      fill(time, middle, to, end);
    } else result.push(to);
  };
  let before = anglesAt(times[0]);
  for (let index = 1; index < times.length; index += 1) {
    const now = anglesAt(times[index]);
    fill(times[index - 1], before, times[index], now);
    before = now;
  }
  return result;
}

/** Leaves out samples that lie on the straight line between their neighbours. */
function thin(times, values, same) {
  const kept = [0];
  for (let index = 1; index < times.length - 1; index += 1)
    if (!same(values[index], values[kept.at(-1)]) || !same(values[index], values[index + 1])) kept.push(index);
  if (times.length > 1) kept.push(times.length - 1);
  return { times: kept.map(index => times[index]), values: kept.map(index => values[index]) };
}

function uniqueNames(names) {
  const used = new Set();
  return names.map(name => {
    let free = name;
    for (let number = 2; used.has(free); number += 1) free = `${name} ${number}`;
    used.add(free);
    return free;
  });
}

/**
 * body: see ui/figure.js. A clip with a `show` (see show.js) is several movements in a row.
 * walking: true writes the way a walking clip covers into its first bone; false leaves it walking on the spot.
 */
export function exportGlb({ body, skeleton, clips, walking = false }) {
  const names = uniqueNames(skeleton.bones.map(bone => bone.nodeName ?? bone.label ?? bone.id));
  const boneCount = skeleton.bones.length;
  const nodes = skeleton.bones.map((bone, index) => ({
    name: names[index],
    position: skeleton.offsets[index],
    children: skeleton.children[index],
  }));
  const meshNames = uniqueNames([...names, ...body.meshes.map(mesh => mesh.name)]).slice(boneCount);
  body.meshes.forEach((mesh, index) => nodes.push({ name: meshNames[index], mesh: index, skin: 0 }));

  // A bone that moves in one movement goes back to its place in the others
  const moved = new Set(walking || clips.some(clip => clip.show) ? [skeleton.bones[0].id] : []);
  for (const { tracks } of clips) for (const id of Object.keys(tracks)) if (tracks[id].move) moved.add(id);
  const clipNames = uniqueNames(clips.map(clip => clip.name));
  const hinges = skeleton.bones.filter(bone => bone.hinge);
  const animations = clips.map((clip, order) => {
    const poseAt = clip.show ? time => clip.show.at(time).pose : time => samplePose(clip, time);
    const times = denser(momentsOf(clip), hinges, poseAt);
    // The last moment of a loop is written as its end, not as its start
    const shown = clip.show && times.map(time => clip.show.at(time));
    const poses = shown ? shown.map(({ pose }) => pose) : times.map(time => samplePose(clip, time));
    const tracks = [];
    skeleton.bones.forEach((bone, node) => {
      const entries = poses.map(pose => pose[bone.id]);
      // Every bone is in every movement, or it would keep what the movement before left it with
      const turns = entries.map(entry => localTurn(bone, entry));
      // Two signs mean the same turn; engines that mix them plainly need neighbours on the same side
      for (let index = 1; index < turns.length; index += 1)
        if (turns[index].reduce((sum, value, axis) => sum + value * turns[index - 1][axis], 0) < 0)
          turns[index] = turns[index].map(value => -value);
      tracks.push({ node, path: 'rotation', ...thin(times, turns, (a, b) => angleBetween(a, b) < 0.005) });
      const travels = walking && node === 0 && (clip.travel || shown);
      if (travels || moved.has(bone.id)) {
        const places = entries.map((entry, index) => {
          const place = add(skeleton.offsets[node], entry?.move ?? [0, 0, 0]);
          return travels ? add(place, shown ? shown[index].way : scaled(clip.travel, times[index])) : place;
        });
        tracks.push({ node, path: 'translation', ...thin(times, places, (a, b) => distance(a, b) < 0.005) });
      }
    });
    return { name: clipNames[order], tracks };
  });

  return glb({
    nodes,
    meshes: body.meshes.map(({ name, color, roughness, positions, normals, indices, joints, weights }) => ({
      name,
      color,
      roughness: roughness ?? 0.7,
      positions,
      normals,
      indices,
      joints,
      weights,
    })),
    skins: [
      {
        joints: skeleton.bones.map((_, index) => index),
        bind: skeleton.bones.map(({ head }) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...head, 1]),
      },
    ],
    animations,
  });
}
