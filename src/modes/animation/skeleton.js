// Bones, poses and where every bone stands. Millimetres, z up; a character looks towards -y, its left side is +x.
// In the rest pose no bone is turned: every bone keeps the axes of the world, only its place differs.

import {
  IDENTITY,
  add,
  axisTurn,
  clamp,
  cross,
  frameOf,
  multiply,
  normalized,
  rotate,
  sideOf,
  subtract,
} from './math.js';

/**
 * bones: [{ id, label, parent: id | null, head: [x, y, z], tail: [x, y, z], bend?: axis, hinge?: { axis, min, max } }].
 *   bend: turning around it in the positive direction bends the limb the natural way.
 *   hinge: the bone turns around one axis only and its pose is an angle in degrees.
 * Parents may come in any order; the result lists them before their children.
 */
export function createSkeleton(bones) {
  const byId = new Map(bones.map(bone => [bone.id, bone]));
  const ordered = [];
  const state = new Map();
  const visit = bone => {
    if (state.get(bone.id) === 'done') return;
    if (state.get(bone.id) === 'open') throw new Error(`${bone.label ?? bone.id} kendi kendine bağlanmış`);
    state.set(bone.id, 'open');
    const parent = byId.get(bone.parent);
    if (parent) visit(parent);
    state.set(bone.id, 'done');
    ordered.push(bone);
  };
  bones.forEach(visit);
  const index = new Map(ordered.map((bone, place) => [bone.id, place]));
  const parents = ordered.map(bone => index.get(bone.parent) ?? -1);
  const frames = ordered.map(bone => {
    if (bone.hinge) return frameOf(bone.hinge.axis, sideOf(bone.hinge.axis));
    const along = subtract(bone.tail ?? add(bone.head, [0, 0, 1]), bone.head);
    return frameOf(along, bone.bend ?? sideOf(along));
  });
  return {
    bones: ordered,
    index,
    parents,
    frames, // z along the bone (or the hinge axis), x the bend axis
    children: ordered.map((_, place) => parents.flatMap((parent, child) => (parent === place ? [child] : []))),
    offsets: ordered.map((bone, place) =>
      parents[place] < 0 ? bone.head : subtract(bone.head, ordered[parents[place]].head),
    ),
  };
}

export const limitAngle = (bone, angle) => clamp(angle, bone.hinge?.min ?? -Infinity, bone.hinge?.max ?? Infinity);

/** Keys may be older than the limits of their joint, so the limits count here and not only while posing.
 * entry: what a pose says about one bone: { turn: [x, y, z, w] } or { angle }, and { move: [x, y, z] }. */
export function localTurn(bone, entry) {
  if (!entry) return IDENTITY;
  if (bone.hinge) return entry.angle ? axisTurn(bone.hinge.axis, limitAngle(bone, entry.angle)) : IDENTITY;
  return entry.turn ?? IDENTITY;
}

/** pose: { boneId: entry }. Returns { turns, places } in the world, in the order of skeleton.bones. */
export function worldPose(skeleton, pose = {}) {
  const turns = [];
  const places = [];
  skeleton.bones.forEach((bone, index) => {
    const entry = pose[bone.id];
    const own = localTurn(bone, entry);
    const offset = entry?.move ? add(skeleton.offsets[index], entry.move) : skeleton.offsets[index];
    const parent = skeleton.parents[index];
    if (parent < 0) {
      turns.push(own);
      places.push(offset);
    } else {
      turns.push(normalized(multiply(turns[parent], own)));
      places.push(add(places[parent], rotate(turns[parent], offset)));
    }
  });
  return { turns, places };
}

/** Where a point of the rest pose goes when it belongs to one bone. */
export function carry(skeleton, world, index, point) {
  return add(world.places[index], rotate(world.turns[index], subtract(point, skeleton.bones[index].head)));
}

const OTHER_SIDE = { Left: 'Right', Right: 'Left' };
/** LeftHand -> RightHand. A bone in the middle is its own mirror. */
export const mirrorId = id => id.replace(/^(Left|Right)/, side => OTHER_SIDE[side]);

export function mirrorEntry(entry) {
  const result = {};
  if (entry.turn) result.turn = [entry.turn[0], -entry.turn[1], -entry.turn[2], entry.turn[3]];
  if (entry.move) result.move = [-entry.move[0], entry.move[1], entry.move[2]];
  if (entry.angle !== undefined) result.angle = entry.angle;
  return result;
}

/** Left and right change places. */
export function mirrorPose(pose) {
  return Object.fromEntries(Object.entries(pose).map(([id, entry]) => [mirrorId(id), mirrorEntry(entry)]));
}

/** The axis that bends a limb pointing along `direction` towards `goal`. */
export const bendTowards = (direction, goal) => cross(direction, goal);
