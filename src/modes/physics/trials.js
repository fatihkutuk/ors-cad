// Two guided tests of a single part on a floor: when does it tip or slide, and what happens when it is dropped. No DOM.
// Both run far faster than real time; the caller plays the recording afterwards.

import { createRecording } from './recording.js';
import { add, angleBetween, multiply, rotate, subtract, turnAround, turnBetween, unit } from './vector.js';
import { createSimulation } from './world.js';

const DEGREE = Math.PI / 180;
const TILT_RATE = 3; // degrees a second: slow enough that the part is always nearly at rest
const TOUCHING = 0.05; // mm

/** The corners a part stands on, as an outline around them, in the order of the clock seen from below. */
export function supportOutline(positions) {
  let lowest = Infinity;
  for (let index = 2; index < positions.length; index += 3) lowest = Math.min(lowest, positions[index]);
  const points = [];
  for (let index = 0; index < positions.length; index += 3)
    if (positions[index + 2] < lowest + TOUCHING) points.push([positions[index], positions[index + 1]]);
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turnsLeft = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 1e-9;
  const half = list => {
    const line = [];
    for (const point of list) {
      while (line.length > 1 && !turnsLeft(line.at(-2), line.at(-1), point)) line.pop();
      line.push(point);
    }
    return line.slice(0, -1);
  };
  return { lowest, outline: [...half(points), ...half([...points].reverse())] };
}

/**
 * What the book says. centre: of mass. friction: between the part and the floor. direction: of the slope, degrees, or null
 * for the way the part tips most easily. Returns { direction, tips, slides } in degrees; tips is 0 when it cannot stand.
 */
export function tippingTheory({ positions, centre, friction, direction = null }) {
  const { lowest, outline } = supportOutline(positions);
  const height = centre[2] - lowest;
  const edges = outline.map((point, index) => {
    const next = outline[(index + 1) % outline.length];
    const size = Math.hypot(next[0] - point[0], next[1] - point[1]) || 1;
    const outward = [(next[1] - point[1]) / size, (point[0] - next[0]) / size];
    return { outward, away: outward[0] * (point[0] - centre[0]) + outward[1] * (point[1] - centre[1]) };
  });
  const slides = Math.atan(friction) / DEGREE;
  if (edges.length < 3 || edges.some(edge => edge.away <= 0)) return { direction: direction ?? 0, tips: 0, slides };
  const weakest = edges.reduce((best, edge) => (edge.away < best.away ? edge : best));
  const down = direction ?? Math.atan2(weakest.outward[1], weakest.outward[0]) / DEGREE;
  const way = [Math.cos(down * DEGREE), Math.sin(down * DEGREE)];
  // The line of the weight reaches the edge of the outline in the direction of the slope
  const reach = Math.min(
    ...edges.map(({ outward, away }) => {
      const share = outward[0] * way[0] + outward[1] * way[1];
      return share > 1e-9 ? away / share : Infinity;
    }),
  );
  return { direction: down, tips: Math.atan2(reach, height) / DEGREE, slides };
}

/** Runs `advance` until it returns true, leaving the page time to breathe. */
async function inPieces(advance, pause) {
  let since = performance.now();
  while (!advance()) {
    if (performance.now() - since < 30) continue;
    await pause();
    since = performance.now();
  }
}

/**
 * Tilts the floor under one body until it slides or tips. pause(): waits for the page, may throw to stop.
 * Returns { outcome: 'tips' | 'slides' | 'holds', angle, theory, recording, scene }.
 */
export async function tippingTest(engine, { body, positions, floor, gravity, direction = null }, pause) {
  const friction = (body.friction + floor.friction) / 2;
  const theory = tippingTheory({ positions, centre: body.centre, friction, direction });
  const still = { ...body, fixed: false, speed: [0, 0, 0], spin: [0, 0, 0] };
  const scene = { gravity, tilt: 0, direction: theory.direction, floor, bodies: [still], joints: [], ignored: [] };
  const simulation = createSimulation(engine, scene);
  const recording = createRecording(simulation);
  const state = new Float64Array(simulation.values);
  const settle = 0.3;
  let start = null;
  let outcome = 'holds';
  let angle = null;
  let steady = 0; // the last tilt at which the part had not begun to turn, and the one at which it had not begun to move
  let resting = 0;
  let stop = Infinity;
  try {
    await inPieces(() => {
      const { time } = simulation;
      if (angle === null && time >= settle) {
        start ??= { place: [state[0], state[1], state[2]], turn: [state[3], state[4], state[5], state[6]] };
        simulation.setTilt(Math.min(80, (time - settle) * TILT_RATE));
      }
      simulation.advance();
      recording.follow();
      simulation.read(state);
      if (start && angle === null) {
        const turned = angleBetween([state[3], state[4], state[5], state[6]], start.turn) / DEGREE;
        const moved = Math.hypot(state[0] - start.place[0], state[1] - start.place[1]);
        if (turned < 0.1) steady = simulation.tilt;
        // On a slope a held part still creeps about a tenth of a millimetre a second: sliding is much faster
        const speed = Math.hypot(state[7], state[8], state[9]) * 1000;
        if (speed < 1) resting = simulation.tilt;
        if (turned > 0.5) outcome = 'tips';
        else if (moved > 0.2 && speed > 5 && turned < 0.1) outcome = 'slides';
        if (outcome !== 'holds') {
          angle = outcome === 'tips' ? steady : resting;
          stop = time + 0.8;
        } else if (simulation.tilt >= 80) stop = time;
      }
      return time >= stop;
    }, pause);
  } finally {
    simulation.free();
  }
  return { outcome, angle, theory, recording, scene, friction };
}

export const DROPS = [
  { id: 'flat', name: 'Durduğu gibi' },
  { id: 'edge', name: 'Kenarının üstüne' },
  { id: 'corner', name: 'Köşesinin üstüne' },
];

/** How a part is turned before it falls: the weight stands nearly above the edge or corner that hits first. */
function dropTurn(way, positions, centre) {
  if (way === 'flat') return [0, 0, 0, 1];
  const size = [0, 1, 2].map(axis => {
    let [low, high] = [Infinity, -Infinity];
    for (let index = axis; index < positions.length; index += 3) {
      low = Math.min(low, positions[index]);
      high = Math.max(high, positions[index]);
    }
    return [low - centre[axis], high - centre[axis]];
  });
  const toward = way === 'edge' ? [size[0][1], 0, size[2][0]] : [size[0][1], size[1][1], size[2][0]];
  // Two degrees off, as from a hand: exactly above its corner the part would land there and stay balanced
  return multiply(turnAround(unit([1, 2, 0]), 2 * DEGREE), turnBetween(unit(toward), [0, 0, -1]));
}

/**
 * Drops one body from `height` mm (its lowest point above the floor).
 * Returns { height, way (as asked), impact, theory (m/s), bounces, rebound (mm), rest (s or null), pose, leaned (degrees), recording, scene }.
 * pose: 'same' | 'upside-down' | 'side' | 'moving', or 'round' for a ball, which has no sides.
 */
export async function dropTest(engine, { body, positions, floor, gravity, height, way = 'flat' }, pause) {
  const turn = dropTurn(way, positions, body.centre);
  const corners = outerCorners(body.shape, body.centre, positions);
  const lowestAt = (place, how) => {
    if (corners.radius) return add(place, rotate(how, corners.centre))[2] - corners.radius;
    let lowest = Infinity;
    for (const corner of corners) lowest = Math.min(lowest, rotate(how, corner)[2]);
    return place[2] + lowest;
  };
  const lifted = [body.centre[0], body.centre[1], floor.height + height - lowestAt([0, 0, 0], turn)];
  const falling = { ...body, fixed: false, speed: [0, 0, 0], spin: [0, 0, 0], place: lifted, turn };
  const scene = { gravity, tilt: 0, direction: 0, floor, bodies: [falling], joints: [], ignored: [] };
  const simulation = createSimulation(engine, scene);
  const recording = createRecording(simulation);
  const state = simulation.read(new Float64Array(simulation.values));
  let impact = null;
  let bounces = 0;
  let rebound = 0;
  let quietSince = null;
  let rest = null;
  let airborne = true;
  let gap = height;
  try {
    await inPieces(() => {
      const [before, above] = [state[9], gap];
      simulation.advance();
      recording.follow();
      simulation.read(state);
      const { time } = simulation;
      gap = lowestAt([state[0], state[1], state[2]], [state[3], state[4], state[5], state[6]]) - floor.height;
      // Only the floor can push up. It may do so in the middle of the step, after a little more falling
      const knocked = state[9] > before + 1e-6;
      if (knocked) airborne = false;
      if (impact === null && knocked) impact = Math.sqrt(before ** 2 + (2 * gravity * Math.max(0, above)) / 1000);
      if (impact !== null) {
        if (gap > 0.5 && !airborne) bounces += 1;
        // Between two limits, or a trembling part would count as hundreds of jumps
        if (gap > 0.5) airborne = true;
        else if (gap < 0.1) airborne = false;
        rebound = Math.max(rebound, gap);
      }
      const quiet =
        impact !== null &&
        Math.hypot(state[7], state[8], state[9]) < 0.005 &&
        Math.hypot(state[10], state[11], state[12]) < 0.2;
      quietSince = quiet ? (quietSince ?? time) : null;
      if (quietSince !== null && time - quietSince > 0.4) {
        rest = quietSince;
        return true;
      }
      return time > 12;
    }, pause);
  } finally {
    simulation.free();
  }
  const up = rotate([state[3], state[4], state[5], state[6]], [0, 0, 1]);
  const leaned = Math.acos(Math.max(-1, Math.min(1, up[2]))) / DEGREE;
  const pose =
    rest === null
      ? 'moving'
      : body.shape.kind === 'ball'
        ? 'round'
        : leaned < 5
          ? 'same'
          : leaned > 175
            ? 'upside-down'
            : 'side';
  const theory = Math.sqrt((2 * gravity * height) / 1000);
  return { height, way, impact, theory, bounces, rebound, rest, pose, leaned, recording, scene };
}

/** Points that can touch the floor first, from the centre of mass. */
function outerCorners(shape, centre, positions) {
  if (shape.kind === 'ball') return { centre: subtract(shape.centre, centre), radius: shape.radius };
  const lists = shape.pieces ?? shape.feet ?? [positions];
  const corners = new Map();
  for (const list of lists)
    for (let index = 0; index < list.length; index += 3)
      corners.set(`${list[index]}/${list[index + 1]}/${list[index + 2]}`, [
        list[index] - centre[0],
        list[index + 1] - centre[1],
        list[index + 2] - centre[2],
      ]);
  return [...corners.values()];
}
