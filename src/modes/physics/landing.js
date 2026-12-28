// Finds when a falling part will reach the floor, so that world.js can end a step exactly there. The engine stops fast
// parts at other parts, but not at an endless plane: a part would sink into the floor by the way of a whole step. No DOM.

import { add, cross, length, rotate, turnBetween } from './vector.js';

const DEEP = 0.02; // engine units, 0.2 mm: a corner that would sink less in this step is left to the engine
const NEAR = 0.002; // engine units, 0.02 mm: the engine already sees a corner this close
const HALVINGS = 30;
const LOOK = 0.3; // radians between two looks at a spinning part
const MOST_LOOKS = 60;
const AROUND = 32; // points on a rim

/**
 * feet: [{ point, radius, axis }] of a body in its own frame, in engine units. A plain corner has no radius, a ball has a radius,
 * the rim of a cylinder has a radius and an axis.
 */
export function feetOf({ shape, centre }, unit) {
  const place = point => point.map((value, axis) => (value - centre[axis]) * unit);
  if (shape.kind === 'ball') return [{ point: place(shape.centre), radius: shape.radius * unit }];
  if (shape.kind === 'box')
    return Array.from({ length: 8 }, (_, index) => {
      const corner = shape.half.map((value, axis) => (index & (1 << axis) ? value : -value));
      return { point: place(rotate(shape.turn, corner).map((value, axis) => value + shape.centre[axis])), radius: 0 };
    });
  const bar = shape.kind === 'cylinder' ? shape : shape.wheel;
  if (bar) {
    // The rim as a whole tells when it lands; its points tell when the far side of a rim that already stands comes down
    const upright = turnBetween([0, 0, 1], bar.axis);
    return [-1, 1].flatMap(side => {
      const middle = bar.centre.map((value, axis) => value + side * bar.half * bar.axis[axis]);
      const points = Array.from({ length: AROUND }, (_, index) => {
        const angle = (index / AROUND) * 2 * Math.PI;
        const arm = rotate(upright, [bar.radius * Math.cos(angle), bar.radius * Math.sin(angle), 0]);
        return { point: place(add(middle, arm)), radius: 0 };
      });
      return [{ point: place(middle), radius: bar.radius * unit, axis: bar.axis }, ...points];
    });
  }
  const corners = shape.corners ?? shape.pieces[0];
  return Array.from({ length: corners.length / 3 }, (_, index) => ({
    point: place([...corners.slice(index * 3, index * 3 + 3)]),
    radius: 0,
  }));
}

export const reachOf = feet => Math.max(...feet.map(({ point, radius }) => length(point) + radius));

/** How high the lowest point of a foot is when its body is at height z and turned. */
function heightOf({ point, radius, axis }, z, turn) {
  const middle = z + rotate(turn, point)[2];
  if (!radius) return middle;
  return middle - radius * (axis ? Math.sqrt(Math.max(0, 1 - rotate(turn, axis)[2] ** 2)) : 1);
}

/** The turn of a body after spinning for a time. */
function turnAfter(turn, spin, time) {
  const rate = length(spin);
  if (rate * time < 1e-9) return turn;
  const share = Math.sin((rate * time) / 2) / rate;
  const [x, y, z] = spin.map(value => value * share);
  const w = Math.cos((rate * time) / 2);
  const [side, along] = [cross([x, y, z], turn), x * turn[0] + y * turn[1] + z * turn[2]];
  return [
    w * turn[0] + turn[3] * x + side[0],
    w * turn[1] + turn[3] * y + side[1],
    w * turn[2] + turn[3] * z + side[2],
    w * turn[3] - along,
  ];
}

/**
 * The first moment within `time` when a foot that is still in the air would reach the floor, or null.
 * body: { feet, reach, z (above the floor), turn, fall (speed along z), spin }.
 */
export function timeToFloor({ feet, reach, z, turn, fall, spin }, time) {
  const drop = (Math.max(0, -fall) + length(spin) * reach) * time;
  if (drop < DEEP || z - reach - Math.max(0, -fall * time) > 0) return null;
  const airborne = feet.filter(foot => heightOf(foot, z, turn) > NEAR);
  // A part that spins fast may dip into the floor and come out again within the step
  const looks = Math.min(MOST_LOOKS, Math.ceil((length(spin) * time) / LOOK)) || 1;
  const landedAt = (list, moment) => {
    const way = turnAfter(turn, spin, moment);
    return list.filter(foot => heightOf(foot, z + fall * moment, way) <= 0);
  };
  for (let look = 1; look <= looks; look += 1) {
    let high = (time * look) / looks;
    const way = turnAfter(turn, spin, high);
    if (!airborne.some(foot => heightOf(foot, z + fall * high, way) < -DEEP)) continue;
    let landing = landedAt(airborne, high);
    let low = (time * (look - 1)) / looks;
    for (let index = 0; index < HALVINGS; index += 1) {
      const middle = (low + high) / 2;
      const down = landedAt(landing, middle);
      if (down.length) [high, landing] = [middle, down];
      else low = middle;
    }
    return high;
  }
  return null;
}
