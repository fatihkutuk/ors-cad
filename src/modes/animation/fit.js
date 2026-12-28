// A skeleton for a drawn figure that bends: a ready skeleton is laid into the body, and every joint can be moved after.
// Saved: { kind, facing, mirror, ground, girth, points: { [bone id]: head, [bone id + ':end']: tail } }. Only places, no meshes.

import { ANIMAL_LIMBS, animalBones } from './characters/quadruped.js';
import { HUMAN_LIMBS, humanBones } from './characters/human.js';
import { fillInside } from './body/voxels.js';
import { add, distance, mix, scaled, subtract } from './math.js';
import { createSkeleton, mirrorId } from './skeleton.js';

export const FIT_KINDS = [
  ['human', 'İki ayaklı'],
  ['quadruped', 'Dört ayaklı'],
  ['chain', 'Tek sıra kemik'],
];
export const FACINGS = [
  [0, 'Ön'],
  [1, 'Sağ'],
  [2, 'Arka'],
  [3, 'Sol'],
];
const CHAIN = 5;

function chainBones() {
  return Array.from({ length: CHAIN }, (_, index) => ({
    id: `Bone${index + 1}`,
    nodeName: `Bone${index + 1}`,
    label: `Kemik ${index + 1}`,
    parent: index ? `Bone${index}` : null,
    head: [0, 0, index * 100],
    tail: [0, 0, index * 100 + 100],
    bend: [1, 0, 0],
  }));
}

const TEMPLATES = {
  human: { bones: () => humanBones({}), limbs: HUMAN_LIMBS, height: 1750 },
  quadruped: { bones: () => animalBones({}), limbs: ANIMAL_LIMBS },
  chain: { bones: chainBones, limbs: [] },
};

export const fitLimbs = fit => TEMPLATES[fit.kind].limbs;

/** Bones of a template with the names of the points they hang between. Bones that meet share one point. */
function linked(kind) {
  const bones = TEMPLATES[kind].bones();
  return bones.map(bone => {
    const next = bones.find(child => child.parent === bone.id && distance(child.head, bone.tail) < 0.01);
    return { ...bone, headKey: bone.id, tailKey: next ? next.id : `${bone.id}:end` };
  });
}

function templatePoints(kind) {
  const points = {};
  for (const bone of linked(kind)) {
    points[bone.headKey] = bone.head;
    points[bone.tailKey] = bone.tail;
  }
  return points;
}

/** Turns the drawing until the figure looks towards -y. */
export function facingParts(parts, facing = 0) {
  if (!facing) return parts;
  const [c, s] = [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ][facing];
  return parts.map(part => {
    const positions = Float32Array.from(part.positions);
    for (let at = 0; at < positions.length; at += 3) {
      const [x, y] = [positions[at], positions[at + 1]];
      positions[at] = c * x - s * y;
      positions[at + 1] = s * x + c * y;
    }
    return { ...part, positions };
  });
}

/** Measures the filled body: slices through the inside, in cubes. */
function measureBody(parts) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const { positions } of parts)
    for (let at = 0; at < positions.length; at += 1) {
      min[at % 3] = Math.min(min[at % 3], positions[at]);
      max[at % 3] = Math.max(max[at % 3], positions[at]);
    }
  const step = Math.max(...max.map((value, axis) => value - min[axis])) / 80;
  const volume = fillInside(parts, step);
  return { min, max, step, cells: volume.places.map(volume.at) };
}

const mean = (cells, axis, spare) =>
  cells.length ? cells.reduce((sum, cell) => sum + cell[axis], 0) / cells.length : spare;

/** Proposes the joints for a body. The user moves what does not fit. */
export function proposeFit(parts, kind = 'human', facing = 0) {
  const body = measureBody(facingParts(parts, facing));
  const points = { human: fitHuman, quadruped: fitAnimal, chain: fitChain }[kind](body);
  for (const [key, point] of Object.entries(points)) points[key] = point.map(value => Math.round(value * 100) / 100);
  const round = value => Math.round(value * 100) / 100;
  const base = { kind, facing, mirror: kind !== 'chain', ground: round(body.min[2]), points };
  return kind === 'human' ? { ...base, girth: round(girthOf(body)) } : base;
}

/** Half the width of the belly, from the middle outwards until the first gap. */
function girthOf({ min, max, step, cells }) {
  const [tall, middle] = [max[2] - min[2], (min[0] + max[0]) / 2];
  let most = 0;
  for (let level = 0.46; level < 0.6; level += step / tall) {
    const slice = cells.filter(([, , z]) => Math.abs(z - min[2] - level * tall) <= step / 2);
    const xs = new Set(slice.map(([x]) => Math.round((x - middle) / step)));
    let wide = 0;
    while (xs.has(wide + 1)) wide += 1;
    most = Math.max(most, (wide + 0.5) * step);
  }
  return most;
}

/** How far hanging arms must stand out, in degrees, so that they do not sink into a wide body. */
function armsOut({ points, girth, kind }) {
  if (kind !== 'human' || !girth) return 0;
  const [shoulder, elbow, hand] = ['LeftUpperArm', 'LeftLowerArm', 'LeftHand'].map(key => points[key]);
  const length = distance(shoulder, elbow) + distance(elbow, hand);
  // The elbow is a good way below the shoulder; from there on the arm has to be free
  const missing = girth * 1.4 - Math.abs(shoulder[0] - points.Hips[0]);
  return Math.min(35, (Math.asin(Math.min(1, Math.max(0, missing / (0.5 * length)))) * 180) / Math.PI);
}

function fitHuman({ min, max, step, cells }) {
  const tall = max[2] - min[2];
  const scale = tall / TEMPLATES.human.height;
  const middle = (min[0] + max[0]) / 2;
  const between = (low, high) => cells.filter(([, , z]) => z >= min[2] + low * tall && z < min[2] + high * tall);
  const trunk = between(0.55, 0.75).filter(([x]) => Math.abs(x - middle) < 0.07 * tall);
  const depth = mean(trunk, 1, (min[1] + max[1]) / 2);
  const template = templatePoints('human');
  const points = Object.fromEntries(
    Object.entries(template).map(([key, point]) => [key, add([middle, depth, min[2]], scaled(point, scale))]),
  );

  // The neck is the narrowest place below the head
  const widths = [];
  for (let level = 0.72; level < 0.94; level += step / tall) {
    const slice = between(level, level + (step / tall) * 1.01);
    const xs = new Set(slice.map(([x]) => Math.round(x / step)));
    let wide = 0;
    const start = Math.round(middle / step);
    for (const side of [1, -1]) for (let x = start + side; xs.has(x); x += side) wide += 1;
    if (slice.length) widths.push([wide, min[2] + level * tall]);
  }
  const narrow = Math.min(...widths.map(([wide]) => wide));
  const necks = widths.filter(([wide]) => wide <= narrow).map(([, z]) => z);
  const lift = necks.length
    ? necks.reduce((sum, z) => sum + z, 0) / necks.length - mix(points.Neck, points.Head, 0.5)[2]
    : 0;
  // Everything from the hips up moves with it, the lower the less
  const [low, high] = [points.Hips[2], mix(points.Neck, points.Head, 0.5)[2]];
  for (const key of Object.keys(points)) {
    if (/Leg|Foot|Toes/.test(key) || key === 'Head:end') continue;
    const share = Math.min(1, Math.max(0, (points[key][2] - low) / (high - low)));
    points[key] = add(points[key], [0, 0, lift * share]);
  }
  points['Head:end'] = [middle, depth, max[2] - 0.01 * tall];

  for (const [side, sign] of [
    ['Left', 1],
    ['Right', -1],
  ]) {
    // Arms: a straight line from the shoulder to the outermost cube
    const shoulder = points[`${side}UpperArm`];
    const outer = between(0.3, 0.95).reduce(
      (best, cell) => (sign * cell[0] > sign * (best?.[0] ?? middle) ? cell : best),
      null,
    );
    if (outer && Math.abs(outer[0] - shoulder[0]) > 0.08 * tall) {
      const names = [`${side}UpperArm`, `${side}LowerArm`, `${side}Hand`, `${side}MiddleProximal`, `${side}MiddleProximal:end`]; // prettier-ignore
      const lengths = names.slice(1).map((name, index) => distance(template[name], template[names[index]]));
      const whole = lengths.reduce((sum, value) => sum + value, 0);
      const near = cells.filter(cell => distance(cell, outer) < step * 3);
      const tip = [outer[0], mean(near, 1, outer[1]), mean(near, 2, outer[2])];
      let along = 0;
      names.slice(1).forEach((name, index) => {
        along += lengths[index] / whole;
        points[name] = mix(shoulder, tip, along);
      });
    }
    // Legs: the middle of what stands on this side
    const own = (low, high) => between(low, high).filter(([x]) => sign * (x - middle) > 0);
    const heights = { UpperLeg: [0.36, 0.42], LowerLeg: [0.24, 0.3], Foot: [0.06, 0.1] };
    for (const [part, [low, high]] of Object.entries(heights)) {
      const slice = own(low, high);
      const key = `${side}${part}`;
      points[key] = [mean(slice, 0, points[key][0]), mean(slice, 1, points[key][1]), points[key][2]];
    }
    const foot = own(0, 0.04);
    if (foot.length) {
      const front = foot.reduce((least, cell) => Math.min(least, cell[1]), Infinity);
      const across = mean(foot, 0, points[`${side}Foot`][0]);
      const ankle = points[`${side}Foot`];
      const tip = [across, Math.min(front + step, ankle[1] - 0.03 * tall), min[2] + 0.012 * tall];
      points[`${side}Toes:end`] = tip;
      points[`${side}Toes`] = [...mix(ankle, tip, 0.62).slice(0, 2), min[2] + 0.018 * tall];
    }
  }
  return points;
}

function fitAnimal({ min, max }) {
  const template = templatePoints('quadruped');
  const all = Object.values(template);
  const low = [0, 1, 2].map(axis => Math.min(...all.map(point => point[axis])));
  const high = [0, 1, 2].map(axis => Math.max(...all.map(point => point[axis])));
  const margin = [0.18, 0.03, 0.03]; // joints lie inside the skin
  return Object.fromEntries(
    Object.entries(template).map(([key, point]) => [
      key,
      point.map((value, axis) => {
        const share = margin[axis] + ((value - low[axis]) / (high[axis] - low[axis])) * (1 - 2 * margin[axis]);
        return min[axis] + share * (max[axis] - min[axis]);
      }),
    ]),
  );
}

function fitChain({ min, max, cells }) {
  const size = subtract(max, min);
  const axis = size.indexOf(Math.max(...size));
  const points = {};
  for (let index = 0; index <= CHAIN; index += 1) {
    const level = min[axis] + (size[axis] * index) / CHAIN;
    const near = cells.filter(cell => Math.abs(cell[axis] - level) < size[axis] / 20);
    const place = [0, 1, 2].map(at => mean(near, at, (min[at] + max[at]) / 2));
    place[axis] = level;
    points[index < CHAIN ? `Bone${index + 1}` : `Bone${CHAIN}:end`] = place;
  }
  return points;
}

/** The bones as they lie now. */
export function fitBones(fit) {
  const template = templatePoints(fit.kind);
  const place = key => fit.points[key] ?? template[key];
  const tall = Math.max(...Object.values(fit.points).map(point => point[2])) / 1750;
  return linked(fit.kind).map(({ headKey, tailKey, also, spread, ...bone }) => {
    const [head, tail] = [place(headKey), place(tailKey)];
    // The wide parts of the trunk are as wide as the hips and shoulders really are
    let wide;
    if (spread && fit.kind === 'human') {
      const shoulder = Math.abs(place('LeftUpperArm')[0] - place('RightUpperArm')[0]) / 2;
      const hip = Math.abs(place('LeftUpperLeg')[0] - place('RightUpperLeg')[0]) / 2;
      wide = { Hips: [hip, shoulder * 0.45], Spine: [shoulder * 0.45, shoulder * 0.5], Chest: [shoulder * 0.55, shoulder * 0.2] }[bone.id]; // prettier-ignore
    }
    const heel = /Foot$/.test(bone.id) && fit.kind === 'human' && [[head, add(head, [0, 40 * tall, -40 * tall])]];
    return { ...bone, head, tail, ...(wide ? { spread: wide } : {}), ...(heel ? { also: heel } : {}) };
  });
}

export const fitSkeleton = fit => ({
  ...createSkeleton(fitBones(fit)),
  ground: fit.ground ?? 0,
  armsOut: armsOut(fit),
});

/** Moves one joint, and its twin on the other side when both sides move together. */
export function movePoint(fit, key, place) {
  const points = { ...fit.points, [key]: place };
  const twin = mirrorId(key);
  if (fit.mirror && twin !== key && points[twin]) {
    const middle = fit.points.Hips?.[0] ?? 0;
    points[twin] = [2 * middle - place[0], place[1], place[2]];
  }
  return { ...fit, points };
}

/** The joints that can be moved: { key, label, place }. */
export function fitPoints(fit) {
  const seen = new Map();
  for (const bone of linked(fit.kind)) {
    seen.set(bone.headKey, { key: bone.headKey, label: bone.label });
    if (!seen.has(bone.tailKey)) seen.set(bone.tailKey, { key: bone.tailKey, label: `${bone.label} ucu` });
  }
  return [...seen.values()].map(item => ({ ...item, place: fit.points[item.key] }));
}
