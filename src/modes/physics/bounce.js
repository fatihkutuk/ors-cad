// Bouncing. The engine gives every contact point its bounce one after the other: a box that lands flat then starts to
// spin and can even leave the floor faster than it came. Here all points of one moment are solved together. No DOM.

import { cross, dot } from './vector.js';

const ROUNDS = 80;
const ENOUGH = 1e-5; // of the largest wanted speed

/**
 * bodies: [{ speed, spin, still, share: 1 / mass, turning(v): inverse inertia times v }]; speed and spin are changed.
 * points: [{ first, second (numbers of bodies), normal (from first to second), arms: [from each centre], wanted }].
 * wanted: the speed at which the two sides should part at least. Any consistent units.
 */
export function solveBounce(bodies, points) {
  const rows = points.map(({ first, second, normal, arms, wanted }) => {
    const sides = [first, second].map((number, index) => {
      const body = bodies[number];
      const lever = cross(arms[index], normal);
      return { body, sign: index ? 1 : -1, lever, turned: body.still ? null : body.turning(lever) };
    });
    const ease = sides.reduce(
      (sum, { body, lever, turned }) => sum + (body.still ? 0 : body.share + dot(lever, turned)),
      0,
    );
    return { normal, sides, wanted, ease, push: 0 };
  });
  const largest = Math.max(...rows.map(row => row.wanted));
  for (let round = 0; round < ROUNDS; round += 1) {
    let change = 0;
    for (const row of rows) {
      if (!row.ease) continue;
      let parting = 0;
      for (const { body, sign, lever } of row.sides)
        if (!body.still) parting += sign * (dot(body.speed, row.normal) + dot(body.spin, lever));
      const push = Math.max(0, row.push + (row.wanted - parting) / row.ease);
      const extra = push - row.push;
      row.push = push;
      change = Math.max(change, Math.abs(extra) * row.ease);
      for (const { body, sign, turned } of row.sides) {
        if (body.still) continue;
        for (let axis = 0; axis < 3; axis += 1) {
          body.speed[axis] += sign * extra * body.share * row.normal[axis];
          body.spin[axis] += sign * extra * turned[axis];
        }
      }
    }
    if (change < largest * ENOUGH) break;
  }
}
