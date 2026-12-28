// Finds the turns of a limb from the place of its end: drag the foot and the knee follows.

import {
  DEGREES,
  add,
  axisTurn,
  chain,
  clamp,
  cross,
  distance,
  dot,
  frameOf,
  inverse,
  length,
  multiply,
  normalized,
  rotate,
  scaled,
  sideOf,
  subtract,
  unit,
} from './math.js';
import { carry, limitAngle, worldPose } from './skeleton.js';

/** The part of `vector` at a right angle to the unit vector `axis`, or `spare` when nothing is left. */
function across(vector, axis, spare) {
  const flat = add(vector, axis, -dot(vector, axis));
  if (length(flat) > 1e-4) return unit(flat);
  const other = add(spare, axis, -dot(spare, axis));
  return length(other) > 1e-4 ? unit(other) : sideOf(axis);
}

/**
 * Where the middle joint of two bones goes. normal: the axis the joint bends around.
 * A target out of reach gives a straight limb towards it.
 */
export function middleJoint(root, target, upper, lower, normal) {
  const gap = subtract(target, root);
  const reach = clamp(length(gap), Math.abs(upper - lower) + 1e-3, upper + lower - 1e-4);
  const along = unit(gap, [0, 0, -1]);
  const near = (upper * upper - lower * lower + reach * reach) / (2 * reach);
  const out = Math.sqrt(Math.max(0, upper * upper - near * near));
  const bend = across(normal, along, [1, 0, 0]);
  const outward = scaled(cross(bend, along), -1);
  return { middle: add(add(root, along, near), outward, out), end: add(root, along, reach), bend };
}

/** The axis a limb bends around now, in the world. */
export function bendAxis(skeleton, world, limb) {
  const index = skeleton.index.get(limb.upper);
  return rotate(world.turns[index], skeleton.bones[index].bend);
}

/**
 * limb: { upper, lower, end }: bone ids. target: { place, turn }: where the end joint should stand and how it is turned.
 * normal: the wanted bend axis; without it the limb keeps the one it has.
 * Returns the entries of the three bones for the pose.
 */
export function solveLimb(skeleton, pose, limb, target, normal) {
  const world = worldPose(skeleton, pose);
  const [upper, lower, end] = [limb.upper, limb.lower, limb.end].map(id => skeleton.index.get(id));
  const heads = [upper, lower, end].map(index => skeleton.bones[index].head);
  const root = world.places[upper];
  const {
    middle,
    end: reached,
    bend,
  } = middleJoint(
    root,
    target.place,
    distance(heads[0], heads[1]),
    distance(heads[1], heads[2]),
    normal ?? bendAxis(skeleton, world, limb),
  );
  const restBend = skeleton.bones[upper].bend;
  const turnOf = (from, to, start, goal) =>
    normalized(multiply(frameOf(subtract(goal, start), bend), inverse(frameOf(subtract(to, from), restBend))));
  const upperTurn = turnOf(heads[0], heads[1], root, middle);
  const lowerTurn = turnOf(heads[1], heads[2], middle, reached);
  const parent = skeleton.parents[upper];
  const above = parent < 0 ? [0, 0, 0, 1] : world.turns[parent];
  return {
    [limb.upper]: { ...pose[limb.upper], turn: normalized(multiply(inverse(above), upperTurn)) },
    [limb.lower]: { ...pose[limb.lower], turn: normalized(multiply(inverse(upperTurn), lowerTurn)) },
    [limb.end]: {
      ...pose[limb.end],
      turn: normalized(multiply(inverse(lowerTurn), target.turn ?? world.turns[end])),
    },
  };
}

/** The bend axis that points the middle joint at a place. */
export function normalTowards(skeleton, world, limb, place) {
  const root = world.places[skeleton.index.get(limb.upper)];
  const end = world.places[skeleton.index.get(limb.end)];
  const along = unit(subtract(end, root));
  return cross(along, scaled(across(subtract(place, root), along, [0, -1, 0]), -1));
}

/** Turns knee or elbow around the line from the root to the end of the limb. */
export function swivelLimb(skeleton, pose, limb, degrees) {
  const world = worldPose(skeleton, pose);
  const place = world.places[skeleton.index.get(limb.end)];
  const along = unit(subtract(place, world.places[skeleton.index.get(limb.upper)]));
  const normal = rotate(axisTurn(along, degrees), bendAxis(skeleton, world, limb));
  return solveLimb(skeleton, pose, limb, { place, turn: world.turns[skeleton.index.get(limb.end)] }, normal);
}

/**
 * For machines: turns a chain of hinges until the point `tip` (rest pose, on the last bone) reaches the target.
 * bones: ids from the end of the chain to its start. Limits are kept. Returns the entries of the chain.
 */
export function solveHinges(skeleton, pose, bones, tip, target, rounds = 24) {
  const next = { ...pose };
  const last = skeleton.index.get(bones[0]);
  for (let round = 0; round < rounds; round += 1) {
    for (const id of bones) {
      const world = worldPose(skeleton, next);
      const index = skeleton.index.get(id);
      const bone = skeleton.bones[index];
      const parent = skeleton.parents[index];
      const axis = parent < 0 ? bone.hinge.axis : rotate(world.turns[parent], bone.hinge.axis);
      const flat = point => {
        const arm = subtract(point, world.places[index]);
        return add(arm, axis, -dot(arm, axis));
      };
      const now = flat(carry(skeleton, world, last, tip));
      const wanted = flat(target);
      if (length(now) < 1e-3 || length(wanted) < 1e-3) continue;
      const turn = Math.atan2(dot(cross(now, wanted), axis), dot(now, wanted)) / DEGREES;
      // Small steps share the movement between the joints instead of folding the last one
      const angle = limitAngle(bone, limitAngle(bone, next[id]?.angle ?? 0) + clamp(turn, -12, 12));
      next[id] = { ...next[id], angle };
    }
    if (distance(carry(skeleton, worldPose(skeleton, next), last, tip), target) < 0.05) break;
  }
  return Object.fromEntries(bones.map(id => [id, next[id]]));
}

/** Turn of a bone in the axes shown on screen (z along the bone, x its bend axis). */
export const toFrame = (frame, turn) => chain(inverse(frame), turn, frame);
export const fromFrame = (frame, turn) => chain(frame, turn, inverse(frame));
