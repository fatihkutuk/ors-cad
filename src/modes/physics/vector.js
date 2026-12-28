// Small vector and turn helpers. Points are [x, y, z], turns are [x, y, z, w].

export const add = (a, b, scale = 1) => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
export const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, factor) => [a[0] * factor, a[1] * factor, a[2] * factor];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = a => Math.hypot(a[0], a[1], a[2]);
export const unit = a => scale(a, 1 / (length(a) || 1));

export function rotate(turn, point) {
  const inner = scale(cross(turn, point), 2);
  return add(add(point, inner, turn[3]), cross(turn, inner));
}
export const inverse = turn => [-turn[0], -turn[1], -turn[2], turn[3]];
export const multiply = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
/** A turn of `angle` radians around a unit axis. */
export const turnAround = (axis, angle) => [...scale(axis, Math.sin(angle / 2)), Math.cos(angle / 2)];
/** Radians between two turns. */
export const angleBetween = (a, b) => {
  const difference = multiply(a, inverse(b));
  return 2 * Math.atan2(length(difference), Math.abs(difference[3]));
};
/** The shortest turn that carries one unit direction onto another. */
export function turnBetween(from, to) {
  const cosine = dot(from, to);
  if (cosine < -0.999999) {
    const side = Math.abs(from[0]) < 0.9 ? cross(from, [1, 0, 0]) : cross(from, [0, 1, 0]);
    return [...unit(side), 0];
  }
  const w = Math.sqrt((1 + cosine) / 2);
  return [...scale(cross(from, to), 1 / (2 * w)), w];
}
