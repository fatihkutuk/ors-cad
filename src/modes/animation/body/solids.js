// Hard parts with clean edges for the robot: boxes with cut edges and turned pieces. Closed meshes, millimetres.

import { add, frameOf, rotate, scaled, sideOf, subtract, distance as gap } from '../math.js';

/**
 * A box around `center` with its edges cut off by `bevel`. half: half sizes. turn: its orientation.
 * taper: how wide the top (+z) is compared with the bottom.
 */
export function boxSolid(center, half, bevel, { turn = [0, 0, 0, 1], taper = 1 } = {}) {
  const points = [];
  // Every corner becomes three points, one for each face that meets there
  for (const z of [-1, 1])
    for (const y of [-1, 1])
      for (const x of [-1, 1])
        for (const face of [0, 1, 2]) {
          const signs = [x, y, z];
          const point = signs.map((sign, axis) => sign * (half[axis] - (axis === face ? 0 : bevel)));
          const wide = 1 + ((taper - 1) * (point[2] + half[2])) / (2 * half[2]);
          points.push(add(center, rotate(turn, [point[0] * wide, point[1] * wide, point[2]])));
        }
  const at = (x, y, z, face) => ((x > 0) + 2 * (y > 0) + 4 * (z > 0)) * 3 + face;
  const indices = [];
  const quad = (a, b, c, d) => indices.push(a, b, c, a, c, d);
  const place = (axis, sign, u, v, face) => {
    const signs = [0, 0, 0];
    signs[axis] = sign;
    signs[(axis + 1) % 3] = u;
    signs[(axis + 2) % 3] = v;
    return at(...signs, face);
  };
  for (const axis of [0, 1, 2])
    for (const sign of [-1, 1]) {
      const ring = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([u, v]) => place(axis, sign, u, v, axis));
      quad(...(sign > 0 ? ring : ring.reverse()));
    }
  for (const axis of [0, 1, 2]) {
    const [b, c] = [(axis + 1) % 3, (axis + 2) % 3];
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const strip = [
          place(axis, -1, u, v, b),
          place(axis, 1, u, v, b),
          place(axis, 1, u, v, c),
          place(axis, -1, u, v, c),
        ];
        quad(...(u * v > 0 ? strip.reverse() : strip));
      }
  }
  for (const z of [-1, 1])
    for (const y of [-1, 1])
      for (const x of [-1, 1]) {
        const corner = [0, 1, 2].map(face => at(x, y, z, face));
        indices.push(...(x * y * z > 0 ? corner : corner.reverse()));
      }
  return { points, indices };
}

/** A turned piece from `from` to `to`. profile: [[share of the length, radius], ...], ends included. */
export function turnedSolid(from, to, profile, segments = 24) {
  const along = subtract(to, from);
  const size = gap(from, to);
  const turn = frameOf(along, sideOf(along));
  const points = [];
  const indices = [];
  const start = points.push(from) - 1;
  for (const [t, radius] of profile)
    for (let step = 0; step < segments; step += 1) {
      const angle = (step / segments) * 2 * Math.PI;
      points.push(add(from, rotate(turn, [Math.cos(angle) * radius, Math.sin(angle) * radius, t * size])));
    }
  const end = points.push(add(from, scaled(along, 1))) - 1;
  const at = (ring, step) => 1 + ring * segments + (step % segments);
  for (let step = 0; step < segments; step += 1) {
    indices.push(start, at(0, step + 1), at(0, step));
    for (let ring = 0; ring < profile.length - 1; ring += 1)
      indices.push(
        at(ring, step),
        at(ring, step + 1),
        at(ring + 1, step + 1),
        at(ring, step),
        at(ring + 1, step + 1),
        at(ring + 1, step),
      );
    indices.push(end, at(profile.length - 1, step), at(profile.length - 1, step + 1));
  }
  return { points, indices };
}

/** A ball, or a flat disc with round edges when `flat` is smaller than one. */
export function ballSolid(center, radius, axis = [0, 0, 1], flat = 1) {
  const rings = 9;
  const profile = Array.from({ length: rings }, (_, index) => {
    const angle = ((index + 0.6) / (rings + 0.2)) * Math.PI;
    return [(1 - Math.cos(angle)) / 2, Math.sin(angle) * radius];
  });
  return turnedSolid(add(center, axis, -radius * flat), add(center, axis, radius * flat), profile, 20);
}
