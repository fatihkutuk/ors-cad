// Work on whole poses: feet that stay on the floor while the body moves, and one side copied to the other.

import { solveLimb } from './ik.js';
import { distance } from './math.js';
import { mirrorEntry, mirrorId, worldPose } from './skeleton.js';

/**
 * Changes a pose but leaves every foot where it stands. entries: the change.
 * Returns the entries together with the legs that had to follow.
 */
export function holdFeet(skeleton, limbs, pose, entries) {
  const before = worldPose(skeleton, pose);
  let next = { ...pose, ...entries };
  const result = { ...entries };
  for (const limb of limbs) {
    if (limb.kind !== 'leg' || [limb.upper, limb.lower, limb.end].some(id => entries[id])) continue;
    const foot = skeleton.index.get(limb.end);
    const upper = skeleton.index.get(limb.upper);
    const after = worldPose(skeleton, next);
    const moved = distance(before.places[foot], after.places[foot]) > 0.001;
    const turned = before.turns[foot].some((value, axis) => Math.abs(value - after.turns[foot][axis]) > 1e-6);
    if (!moved && !turned && distance(before.places[upper], after.places[upper]) < 0.001) continue;
    const solved = solveLimb(skeleton, next, limb, { place: before.places[foot], turn: before.turns[foot] });
    next = { ...next, ...solved };
    Object.assign(result, solved);
  }
  return result;
}

/** One side takes over the pose of the other. from: 'Left' or 'Right'. */
export function copySide(pose, from) {
  const result = {};
  for (const [id, entry] of Object.entries(pose)) if (id.startsWith(from)) result[mirrorId(id)] = mirrorEntry(entry);
  return result;
}
