// Rigid placements in space: { q: unit quaternion [x, y, z, w], t: translation }. No DOM, no three.js.
import { carp as multiplyQuaternions, cevir as rotateVector } from '../agac.js';

const DEGREE = Math.PI / 180;

export const IDENTITY = { q: [0, 0, 0, 1], t: [0, 0, 0] };

/** Pure translation */
export const move = (x = 0, y = 0, z = 0) => ({ q: [0, 0, 0, 1], t: [x, y, z] });

/** Rotation about an axis through the origin, angle in radians */
export function spin(axis, angle) {
  const length = Math.hypot(...axis) || 1;
  const s = Math.sin(angle / 2);
  return { q: [...axis.map(v => v / length * s), Math.cos(angle / 2)], t: [0, 0, 0] };
}

export const spinX = degrees => spin([1, 0, 0], degrees * DEGREE);
export const spinY = degrees => spin([0, 1, 0], degrees * DEGREE);
export const spinZ = degrees => spin([0, 0, 1], degrees * DEGREE);

export const applyTo = (T, point) => {
  const r = rotateVector(T.q, point);
  return [r[0] + T.t[0], r[1] + T.t[1], r[2] + T.t[2]];
};

export const applyDirection = (T, v) => rotateVector(T.q, v);

function pair(A, B) {
  return { q: multiplyQuaternions(A.q, B.q), t: applyTo(A, B.t) };
}

/** Placements applied from right to left, like matrices */
export const compose = (...list) => list.reduce(pair);

export function inverse(T) {
  const q = [-T.q[0], -T.q[1], -T.q[2], T.q[3]];
  return { q, t: rotateVector(q, T.t).map(v => -v) };
}

/** Column major 4×4 matrix */
export function toMatrix(T) {
  const x = rotateVector(T.q, [1, 0, 0]);
  const y = rotateVector(T.q, [0, 1, 0]);
  const z = rotateVector(T.q, [0, 0, 1]);
  return [...x, 0, ...y, 0, ...z, 0, ...T.t, 1];
}

/** Planar pose [x, y, angle] lifted to height z */
export const planar = ([x, y, angle], z = 0) => ({ q: [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)], t: [x, y, z] });

/** Rotation about a line through `point` */
export const spinAbout = (point, axis, angle) => compose(move(...point), spin(axis, angle), move(...point.map(v => -v)));

/** Turns +z to the given direction by the shortest way */
export function pointZ(direction) {
  const length = Math.hypot(...direction);
  const [x, y, z] = direction.map(v => v / length);
  if (z > 0.9999999) return IDENTITY;
  if (z < -0.9999999) return spinX(180);
  return spin([-y, x, 0], Math.acos(z));
}

/** Angle between two orientations, radians */
export function angleBetween(A, B) {
  const dot = Math.abs(A.q.reduce((sum, v, i) => sum + v * B.q[i], 0));
  return 2 * Math.acos(Math.min(1, dot));
}
