// Bones for parts of the design. A part belongs to one bone and never bends.
// rig: { bones: [{ id, label, parent, head, hinge?: { axis, min?, max? } }], parts: { partId: { bone, revision } } }.

import { cylinders } from '../../assembly/solver.js';
import { findFace, topology } from '../../kernel/topology.js';
import { add, cross, distance, dot, length, mix, scaled, subtract, unit } from './math.js';
import { createSkeleton } from './skeleton.js';

const round = value => Math.round(value * 100) / 100 || 0;
const roundAxis = axis => axis.map(value => Math.round(value * 1e5) / 1e5 || 0);

function boxOf(positions) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let index = 0; index < positions.length; index += 1) {
    const axis = index % 3;
    min[axis] = Math.min(min[axis], positions[index]);
    max[axis] = Math.max(max[axis], positions[index]);
  }
  return { min, max, center: mix(min, max, 0.5) };
}

function volumeOf({ positions, indices }) {
  let sum = 0;
  const point = index => positions.subarray(indices[index] * 3, indices[index] * 3 + 3);
  for (let corner = 0; corner < indices.length; corner += 3)
    sum += dot(point(corner), cross(point(corner + 1), point(corner + 2)));
  return Math.abs(sum / 6);
}

/** The axis pointing up, or else right or back, so that the same joint always turns the same way. */
function tidyAxis(axis) {
  const leading = [2, 0, 1].map(index => axis[index]).find(value => Math.abs(value) > 0.05);
  return roundAxis(leading < 0 ? scaled(axis, -1) : axis);
}

/** Measures the parts once; the other functions of this file work on the result. */
export function measureParts(parts) {
  return parts.map(part => ({
    ...part,
    box: boxOf(part.positions),
    volume: volumeOf(part),
    cylinders: cylinders({ v: part.positions, u: part.indices }).map(item => ({
      axis: item.n,
      center: add(item.c, item.n, (item.a + item.b) / 2),
      radius: item.r,
      half: (item.b - item.a) / 2,
      hole: item.hole,
    })),
  }));
}

/**
 * The joint meant by a click on a part: the middle of the hole or shaft under the pointer, or of the flat face.
 * Returns { head, axis, kind: 'hole' | 'shaft' | 'face' }.
 */
export function jointAt(part, point, normal) {
  let best = null;
  for (const item of part.cylinders) {
    const offset = subtract(point, item.center);
    const along = dot(offset, item.axis);
    const off = Math.abs(length(add(offset, item.axis, -along)) - item.radius);
    if (Math.abs(along) > item.half + 0.5 || Math.abs(dot(normal, item.axis)) > 0.3) continue;
    if (off < 0.3 + item.radius * 0.03 && (!best || off < best.off)) best = { off, item };
  }
  if (best)
    return {
      head: best.item.center.map(round),
      axis: tidyAxis(best.item.axis),
      kind: best.item.hole ? 'hole' : 'shaft',
    };
  const face = findFace(topology({ v: part.positions, u: part.indices }), point, unit(normal));
  const outline = face?.ring.sort((a, b) => boxSize(b) - boxSize(a))[0];
  if (!outline) return { head: [...point].map(round), axis: tidyAxis(unit(normal)), kind: 'face' };
  const { center } = boxOf(outline.flat());
  // A ring of corners has its middle in the middle of its box; the box is taken in the plane by projecting back
  const head = add(center, face.n, dot(subtract(outline[0], center), face.n));
  return { head: head.map(round), axis: tidyAxis(face.n), kind: 'face' };
}

function boxSize(ring) {
  const { min, max } = boxOf(ring.flat());
  return distance(min, max);
}

/** Round places two parts share: the same axis, a similar radius and an overlap along it. */
function sharedAxes(one, other) {
  const found = [];
  for (const a of one.cylinders)
    for (const b of other.cylinders) {
      if (a.hole === b.hole && !(a.hole && b.hole)) continue;
      if (Math.abs(dot(a.axis, b.axis)) < 0.9995 || Math.abs(a.radius - b.radius) > Math.max(1, a.radius * 0.12))
        continue;
      const offset = subtract(b.center, a.center);
      const along = dot(offset, a.axis);
      if (length(add(offset, a.axis, -along)) > 0.6 || Math.abs(along) > a.half + b.half + 2) continue;
      const known = found.find(item => length(cross(subtract(a.center, item.center), item.axis)) < 0.6);
      const center = add(a.center, a.axis, along / 2);
      if (!known) found.push({ axis: a.axis, center, radius: a.radius, count: 1 });
      else {
        known.center = mix(known.center, center, 1 / (known.count + 1));
        known.count += 1;
        known.radius = Math.max(known.radius, a.radius);
      }
    }
  return found;
}

function gapBetween(a, b) {
  return Math.max(...[0, 1, 2].map(axis => Math.max(a.min[axis] - b.max[axis], b.min[axis] - a.max[axis])));
}

/** How two touching parts are held: { fixed } or { head, axis }. Null when they do not touch. */
function connection(parent, child) {
  if (gapBetween(parent.box, child.box) > 1.5) return null;
  const shared = sharedAxes(parent, child);
  shared.sort((a, b) => b.radius - a.radius);
  // One pin is a joint, also with the small screw holes of a servo horn around it. Several equal holes are bolts.
  if (shared.length && shared[0].radius > (shared[1]?.radius ?? 0) * 1.5)
    return { head: shared[0].center, axis: shared[0].axis, certain: true };
  if (shared.length) return { fixed: true, certain: true };
  const [low, high] = [
    parent.box.min.map((value, axis) => Math.max(value, child.box.min[axis])),
    parent.box.max.map((value, axis) => Math.min(value, child.box.max[axis])),
  ];
  const head = mix(low, high, 0.5);
  // A part standing flat on the one below usually turns on it; anything else swings
  const rests = child.box.min[2] > parent.box.max[2] - 3;
  const reach = subtract(child.box.center, head);
  const flat = [reach[0], reach[1], 0];
  const axis = rests ? [0, 0, 1] : length(flat) > 1 ? unit(cross([0, 0, 1], flat)) : [0, 1, 0];
  return { head, axis, certain: false };
}

let counter = 0;
export const newBoneId = () => `bone${Date.now().toString(36)}${(counter += 1).toString(36)}`;

/** Bones that hold the same parts as before keep their old id, so that the movements made for them stay alive. */
function keepIds(rig, measured, previous) {
  const volume = new Map(measured.map(part => [part.id, part.volume]));
  const shared = new Map(); // new bone + old bone -> volume of the parts both hold
  for (const [part, { bone }] of Object.entries(rig.parts)) {
    const old = previous.parts[part]?.bone;
    if (!previous.bones.some(item => item.id === old)) continue;
    const key = JSON.stringify([bone, old]);
    shared.set(key, (shared.get(key) ?? 0) + volume.get(part) + 1e-6);
  }
  const names = new Map();
  const taken = new Set();
  for (const [key] of [...shared].sort((a, b) => b[1] - a[1])) {
    const [bone, old] = JSON.parse(key);
    if (names.has(bone) || taken.has(old)) continue;
    names.set(bone, old);
    taken.add(old);
  }
  const named = id => names.get(id) ?? id;
  return {
    bones: rig.bones.map(bone => ({ ...bone, id: named(bone.id), parent: bone.parent && named(bone.parent) })),
    parts: Object.fromEntries(
      Object.entries(rig.parts).map(([part, link]) => [part, { ...link, bone: named(link.bone) }]),
    ),
  };
}

/**
 * A first guess: the lowest large part is the base and every joint found from there on becomes a bone.
 * previous: the rig it takes the place of, if there is one.
 */
export function proposeRig(measured, previous = null) {
  if (!measured.length) return { bones: [], parts: {} };
  const floor = Math.min(...measured.map(part => part.box.min[2]));
  const onFloor = measured.filter(part => part.box.min[2] < floor + 2);
  const base = onFloor.reduce((best, part) => (part.volume > best.volume ? part : best));
  const biggest = Math.max(...measured.map(part => part.volume));
  const small = part => part.volume < biggest * 0.004;
  const bones = [
    { id: newBoneId(), label: 'Taban', parent: null, head: [...base.box.center.slice(0, 2), floor].map(round) },
  ];
  const parts = { [base.id]: { bone: bones[0].id, revision: base.revision } };
  const waiting = new Set(measured.filter(part => part !== base));
  const placed = [base];
  while (waiting.size) {
    let best = null;
    for (const parent of placed)
      for (const child of waiting) {
        const link = connection(parent, child);
        if (!link) continue;
        // Certain joints first, then the ones nearest to the base
        const score = (link.certain ? 1000 : 0) + (small(child) ? -500 : 0) - placed.indexOf(parent);
        if (!best || score > best.score) best = { parent, child, link, score };
      }
    if (!best) break;
    const { parent, child, link } = best;
    waiting.delete(child);
    placed.push(child);
    const above = parts[parent.id].bone;
    if (link.fixed || small(child)) {
      parts[child.id] = { bone: above, revision: child.revision };
      continue;
    }
    const bone = {
      id: newBoneId(),
      label: child.name,
      parent: above,
      head: link.head.map(round),
      hinge: { axis: tidyAxis(link.axis) },
    };
    bones.push(bone);
    parts[child.id] = { bone: bone.id, revision: child.revision };
  }
  // Parts that touch nothing stay with the base, so that they do not float when it moves
  for (const part of waiting) parts[part.id] = { bone: bones[0].id, revision: part.revision };
  return previous ? keepIds({ bones, parts }, measured, previous) : { bones, parts };
}

/** What is different from the design now: { missing: [partId], changed: [part], loose: [part] }. */
export function compareParts(rig, parts) {
  const now = new Map(parts.map(part => [part.id, part]));
  return {
    missing: Object.keys(rig.parts).filter(id => !now.has(id)),
    changed: parts.filter(part => rig.parts[part.id] && rig.parts[part.id].revision !== part.revision),
    loose: parts.filter(part => !rig.parts[part.id] || !rig.bones.some(bone => bone.id === rig.parts[part.id].bone)),
  };
}

/** Bones of the design get an end point: the next joint, or the middle of their own parts. */
export function rigSkeleton(rig, parts = []) {
  const boxes = new Map();
  for (const part of parts) {
    const bone = rig.parts[part.id]?.bone;
    if (!bone) continue;
    const box = boxOf(part.positions);
    const known = boxes.get(bone);
    boxes.set(
      bone,
      known
        ? {
            min: known.min.map((value, axis) => Math.min(value, box.min[axis])),
            max: known.max.map((value, axis) => Math.max(value, box.max[axis])),
          }
        : box,
    );
  }
  return createSkeleton(
    rig.bones.map(bone => {
      const children = rig.bones.filter(other => other.parent === bone.id);
      const box = boxes.get(bone.id);
      let tail = null;
      if (children.length === 1) tail = children[0].head;
      else if (box) tail = mix(box.min, box.max, 0.5);
      if (!tail || distance(tail, bone.head) < 1) tail = add(bone.head, [0, 0, 10]);
      return { ...bone, tail };
    }),
  );
}

/** Removes a bone; its parts and children go to the bone above. */
export function removeBone(rig, id) {
  const bone = rig.bones.find(item => item.id === id);
  if (!bone || rig.bones.length === 1) return rig;
  const heir =
    bone.parent ?? rig.bones.find(item => item.parent === id)?.id ?? rig.bones.find(item => item !== bone).id;
  return {
    bones: rig.bones
      .filter(item => item !== bone)
      .map(item =>
        item.id === heir && !bone.parent
          ? { ...item, parent: null }
          : item.parent === id
            ? { ...item, parent: heir }
            : item,
      ),
    parts: Object.fromEntries(
      Object.entries(rig.parts).map(([part, link]) => [part, link.bone === id ? { ...link, bone: heir } : link]),
    ),
  };
}

/** Bones that may become the parent of a bone: not itself and nothing that hangs on it. */
export function possibleParents(rig, id) {
  const below = new Set([id]);
  for (let round = 0; round < rig.bones.length; round += 1)
    for (const bone of rig.bones) if (below.has(bone.parent)) below.add(bone.id);
  return rig.bones.filter(bone => !below.has(bone.id));
}
