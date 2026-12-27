// Rigid placements in space: { q: unit quaternion [x, y, z, w], t: translation }. No DOM, no three.js.
import { quatMultiply as multiplyQuaternions, rotateVector as rotateVector } from '../core/tree.js';

const DEGREE = Math.PI / 180;

export const IDENTITY = { q: [0, 0, 0, 1], t: [0, 0, 0] };

/** Pure translation */
export const move = (x = 0, y = 0, z = 0) => ({ q: [0, 0, 0, 1], t: [x, y, z] });

/** Rotation about an axis through the origin, angle in radians */
export function spin(axis, angle) {
  const length = Math.hypot(...axis) || 1;
  const s = Math.sin(angle / 2);
  return { q: [...axis.map(v => (v / length) * s), Math.cos(angle / 2)], t: [0, 0, 0] };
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

export function multiply(a, b) {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      for (let j = 0; j < 4; j++) out[c * 4 + r] += a[j * 4 + r] * b[c * 4 + j];
    }
  }
  return out;
}

/** Matrix of a placement that may also stretch along its own axes, used for springs and rubber */
export function stretchMatrix(T) {
  const m = toMatrix(T);
  if (!T.stretch) return m;
  return m.map((v, i) => (i < 12 ? v * T.stretch[Math.floor(i / 4)] : v));
}

/** Planar pose [x, y, angle] lifted to height z */
export const planar = ([x, y, angle], z = 0) => ({ q: [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)], t: [x, y, z] });

/** Rotation about a line through `point` */
export const spinAbout = (point, axis, angle) =>
  compose(move(...point), spin(axis, angle), move(...point.map(v => -v)));

/** Turns +z to the given direction by the shortest way */
export function pointZ(direction) {
  const length = Math.hypot(...direction);
  const [x, y, z] = direction.map(v => v / length);
  if (z > 0.9999999) return IDENTITY;
  if (z < -0.9999999) return spinX(180);
  return spin([-y, x, 0], Math.acos(z));
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => {
  const length = Math.hypot(...v);
  return v.map(c => c / length);
};

/** Placement whose own z axis points along `z` and whose y axis points as close as possible to `y` */
export function frame(origin, z, y) {
  const first = pointZ(z);
  const axis = unit(z);
  const side = unit(cross(y, axis)); // wanted x axis
  const now = applyDirection(first, [1, 0, 0]);
  const angle = Math.atan2(
    cross(now, side).reduce((sum, v, i) => sum + v * axis[i], 0),
    now.reduce((sum, v, i) => sum + v * side[i], 0),
  );
  return compose(move(...origin), spin(axis, angle), first);
}

/** Angle between two orientations, radians */
export function angleBetween(A, B) {
  const dot = Math.abs(A.q.reduce((sum, v, i) => sum + v * B.q[i], 0));
  return 2 * Math.acos(Math.min(1, dot));
}
