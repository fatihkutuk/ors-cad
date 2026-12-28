// Soft shapes for bodies, described by their distance: negative inside, zero on the skin. Millimetres.
// A shape: { distance(x, y, z), center: [x, y, z], reach }. Nothing of the shape lies further than reach from its center.

import { cross, distance as gap, inverse, mix, rotate, sideOf, subtract, unit } from '../math.js';

/** Two distances melt into each other where they are closer than k. */
export function soften(a, b, k) {
  const near = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - near * near * k * 0.25;
}

/** A ball that becomes another ball: limbs, fingers, a nose. */
export function cone(a, b, startRadius, endRadius) {
  const along = subtract(b, a);
  const size = along[0] ** 2 + along[1] ** 2 + along[2] ** 2 || 1;
  return {
    center: mix(a, b, 0.5),
    reach: gap(a, b) / 2 + Math.max(startRadius, endRadius),
    distance(x, y, z) {
      const [dx, dy, dz] = [x - a[0], y - a[1], z - a[2]];
      const t = Math.min(1, Math.max(0, (dx * along[0] + dy * along[1] + dz * along[2]) / size));
      return (
        Math.hypot(dx - along[0] * t, dy - along[1] * t, dz - along[2] * t) -
        (startRadius + (endRadius - startRadius) * t)
      );
    },
  };
}

/** turn: orientation of the three radii. */
export function egg(center, radii, turn = null) {
  const back = turn && inverse(turn);
  const [rx, ry, rz] = radii;
  const least = Math.min(rx, ry, rz);
  return {
    center,
    reach: Math.max(rx, ry, rz),
    distance(x, y, z) {
      let [px, py, pz] = [x - center[0], y - center[1], z - center[2]];
      if (back) [px, py, pz] = rotate(back, [px, py, pz]);
      const size = Math.hypot(px / rx, py / ry, pz / rz);
      const slope = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
      return slope < 1e-9 ? -least : (size * (size - 1)) / slope;
    },
  };
}

/** A box with round edges. half: half sizes including the rounding. */
export function block(center, half, radius, turn = null) {
  const back = turn && inverse(turn);
  const [hx, hy, hz] = half.map(value => value - radius);
  return {
    center,
    reach: Math.hypot(...half),
    distance(x, y, z) {
      let [px, py, pz] = [x - center[0], y - center[1], z - center[2]];
      if (back) [px, py, pz] = rotate(back, [px, py, pz]);
      const [qx, qy, qz] = [Math.abs(px) - hx, Math.abs(py) - hy, Math.abs(pz) - hz];
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - radius;
    },
  };
}

/**
 * A body along a line with a different oval at every station: torso, thigh, calf, head.
 * stations: [[t, width, depth, shift]]: t from 0 at `from` to 1 at `to`, half sizes across and in depth,
 *   shift: how far the oval moves in the depth direction. depth: the direction of depth.
 * round: 2 is an oval, more is boxier. The ends are rounded by `cap`.
 */
export function loft(from, to, depth, stations, { round = 2, cap = 12 } = {}) {
  const size = gap(from, to);
  const along = unit(subtract(to, from));
  const side = unit(cross(depth, along), sideOf(along));
  const deep = cross(along, side);
  // The curve between the stations is worked out once
  const STEPS = 96;
  const table = new Float64Array((STEPS + 1) * 3);
  const knots = stations.map(([t, width, height, shift = 0]) => [t, width, height, shift]);
  const tangent = (index, column) => {
    const [before, here, after] = [knots[index - 1], knots[index], knots[index + 1]];
    if (!before || !after) {
      const [a, b] = before ? [before, here] : [here, after];
      return (b[column] - a[column]) / (b[0] - a[0]);
    }
    return (after[column] - before[column]) / (after[0] - before[0]);
  };
  for (let step = 0; step <= STEPS; step += 1) {
    const at = Math.min(knots.at(-1)[0], Math.max(knots[0][0], step / STEPS));
    let index = 0;
    while (index < knots.length - 2 && knots[index + 1][0] < at) index += 1;
    const [a, b] = [knots[index], knots[index + 1]];
    const span = b[0] - a[0];
    const t = (at - a[0]) / span;
    const [t2, t3] = [t * t, t * t * t];
    for (const column of [1, 2, 3])
      table[step * 3 + column - 1] =
        a[column] * (2 * t3 - 3 * t2 + 1) +
        tangent(index, column) * span * (t3 - 2 * t2 + t) +
        b[column] * (3 * t2 - 2 * t3) +
        tangent(index + 1, column) * span * (t3 - t2);
  }
  const widest = Math.max(...stations.map(([, width, height, shift = 0]) => Math.max(width, height + Math.abs(shift))));
  return {
    center: mix(from, to, 0.5),
    reach: Math.hypot(size / 2, widest * (round > 2 ? 1.2 : 1.05)),
    distance(x, y, z) {
      const [px, py, pz] = [x - from[0], y - from[1], z - from[2]];
      const t = px * along[0] + py * along[1] + pz * along[2];
      const held = Math.min(size, Math.max(0, t));
      const place = (held / size) * STEPS;
      const low = Math.min(STEPS - 1, Math.floor(place));
      const part = place - low;
      const read = column => table[low * 3 + column] * (1 - part) + table[low * 3 + 3 + column] * part;
      const [width, height] = [Math.max(1, read(0)), Math.max(1, read(1))];
      const u = px * side[0] + py * side[1] + pz * side[2];
      const v = px * deep[0] + py * deep[1] + pz * deep[2] - read(2);
      let flat;
      if (round === 2) {
        const m = Math.hypot(u / width, v / height);
        const slope = Math.hypot(u / (width * width), v / (height * height));
        flat = slope < 1e-9 ? -Math.min(width, height) : (m * (m - 1)) / slope;
      } else {
        const [a, b] = [Math.abs(u) / width, Math.abs(v) / height];
        const m = (a ** round + b ** round) ** (1 / round);
        const steep = m < 1e-9 ? 0 : Math.hypot(a ** (round - 1) / width, b ** (round - 1) / height) / m ** (round - 1);
        flat = steep < 1e-9 ? -Math.min(width, height) : (m - 1) / steep;
      }
      const past = Math.max(cap - t, t - (size - cap)); // beyond the inner end planes
      return Math.hypot(Math.max(0, flat + cap), Math.max(0, past)) + Math.min(0, Math.max(flat + cap, past)) - cap;
    },
  };
}

/** Several shapes as one. Each may bring its own softness: [shape, k] or a shape with the common k. */
export function union(shapes, k = 20) {
  const list = shapes.filter(Boolean).map(item => (Array.isArray(item) ? { ...item[0], k: item[1] } : { ...item, k }));
  const least = [0, 1, 2].map(axis => Math.min(...list.map(item => item.center[axis] - item.reach)));
  const most = [0, 1, 2].map(axis => Math.max(...list.map(item => item.center[axis] + item.reach)));
  const center = mix(least, most, 0.5);
  return {
    center,
    reach: Math.max(...list.map(item => gap(item.center, center) + item.reach)),
    distance(x, y, z) {
      let result = Infinity;
      for (const item of list) {
        const away = Math.hypot(x - item.center[0], y - item.center[1], z - item.center[2]) - item.reach;
        if (away > result + item.k) continue;
        const own = item.distance(x, y, z);
        result = result === Infinity ? own : soften(result, own, item.k);
      }
      return result;
    },
  };
}

const wrapped = (shape, distance, extra = 0) => ({ center: shape.center, reach: shape.reach + extra, distance });

/** Thicker by `by` everywhere. */
export const grown = (shape, by) => wrapped(shape, (x, y, z) => shape.distance(x, y, z) - by, Math.max(0, by));

/** What is left behind the plane through `point`; `normal` points at what goes away. */
export function cut(shape, point, normal, k = 4) {
  const n = unit(normal);
  const offset = n[0] * point[0] + n[1] * point[1] + n[2] * point[2];
  return wrapped(
    shape,
    (x, y, z) => -soften(-shape.distance(x, y, z), offset - (n[0] * x + n[1] * y + n[2] * z), k),
    k,
  );
}

/** The shape without another one. */
export const carved = (shape, tool, k = 6) =>
  wrapped(shape, (x, y, z) => {
    const own = shape.distance(x, y, z);
    if (own > k) return own;
    return -soften(-own, tool.distance(x, y, z), k);
  });

/** Only what two shapes share. */
export const shared = (shape, other, k = 6) =>
  wrapped(shape, (x, y, z) => -soften(-shape.distance(x, y, z), -other.distance(x, y, z), k));

/** The same shape on both sides of the middle plane. */
export function mirrored(shape) {
  return {
    center: [0, shape.center[1], shape.center[2]],
    reach: shape.reach + Math.abs(shape.center[0]),
    distance: (x, y, z) => shape.distance(Math.abs(x), y, z),
  };
}
