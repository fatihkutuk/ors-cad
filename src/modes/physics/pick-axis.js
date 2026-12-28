// Finds what a person means by clicking on a part: the axis of a hole or a shaft, the middle of a ball, or a flat face. No DOM.

import { cylinders } from '../../assembly/solver.js';
import { add, dot, length, scale, subtract } from './vector.js';

const found = new WeakMap();

function roundsOf(part) {
  if (!found.has(part)) found.set(part, cylinders({ v: part.positions, u: part.indices }));
  return found.get(part);
}

/**
 * point: where the part was clicked, normal: of the clicked triangle (unit), both in the world. shape: collision shape, optional.
 * Returns { kind: 'hole' | 'shaft' | 'ball' | 'face', point, axis, radius? }: point lies in the middle of the hole or shaft.
 */
export function pickAxis(part, point, normal, shape) {
  if (shape?.kind === 'ball') return { kind: 'ball', point: shape.centre, axis: [0, 0, 1], radius: shape.radius };
  let best = null;
  for (const { c: start, n: axis, r: radius, b: height, hole } of roundsOf(part)) {
    const from = subtract(point, start);
    const along = dot(from, axis);
    const away = length(add(from, axis, -along));
    const slack = 0.05 + radius * 0.02;
    if (along < -slack || along > height + slack) continue;
    const onWall = Math.abs(away - radius) < slack && Math.abs(dot(normal, axis)) < 0.1;
    // The flat end of a shaft, or the face right beside a hole
    const onEnd =
      Math.abs(dot(normal, axis)) > 0.99 &&
      away < (hole ? radius * 1.6 : radius + slack) &&
      (!hole || away > radius / 2);
    if (!onWall && !onEnd) continue;
    // The wall that was clicked wins, then the narrowest one
    const rank = (onWall ? 0 : 1000) + away;
    if (!best || rank < best.rank)
      best = { rank, kind: hole ? 'hole' : 'shaft', point: add(start, axis, height / 2), axis, radius };
  }
  if (best) {
    const { rank, ...result } = best;
    return result;
  }
  return { kind: 'face', point, axis: scale(normal, 1) };
}
