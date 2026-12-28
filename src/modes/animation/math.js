// Vectors [x, y, z] and quaternions [x, y, z, w] as plain arrays. No DOM, no three.js.

export const DEGREES = Math.PI / 180;
export const IDENTITY = [0, 0, 0, 1];

export const add = (a, b, scale = 1) => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
export const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scaled = (a, factor) => [a[0] * factor, a[1] * factor, a[2] * factor];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = a => Math.hypot(a[0], a[1], a[2]);
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const smoothstep = (low, high, value) => {
  const t = clamp((value - low) / (high - low), 0, 1);
  return t * t * (3 - 2 * t);
};

export function unit(a, fallback = [0, 0, 1]) {
  const size = length(a);
  return size > 1e-9 ? scaled(a, 1 / size) : fallback;
}

/** Any direction at a right angle to a. */
export function sideOf(a) {
  return unit(cross(a, Math.abs(a[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
}

/** First b, then a. */
export function multiply(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
export const chain = (...turns) => turns.reduce(multiply);
export const inverse = q => [-q[0], -q[1], -q[2], q[3]];

export function normalized(q) {
  const size = Math.hypot(q[0], q[1], q[2], q[3]);
  return size > 1e-9 ? [q[0] / size, q[1] / size, q[2] / size, q[3] / size] : [...IDENTITY];
}

export function rotate(q, v) {
  const tx = 2 * (q[1] * v[2] - q[2] * v[1]);
  const ty = 2 * (q[2] * v[0] - q[0] * v[2]);
  const tz = 2 * (q[0] * v[1] - q[1] * v[0]);
  return [
    v[0] + q[3] * tx + q[1] * tz - q[2] * ty,
    v[1] + q[3] * ty + q[2] * tx - q[0] * tz,
    v[2] + q[3] * tz + q[0] * ty - q[1] * tx,
  ];
}

export function axisTurn(axis, degrees) {
  const half = (degrees * DEGREES) / 2;
  const sine = Math.sin(half);
  return [axis[0] * sine, axis[1] * sine, axis[2] * sine, Math.cos(half)];
}

/** The shortest turn that takes direction a to direction b. */
export function turnBetween(a, b) {
  const [from, to] = [unit(a), unit(b)];
  const cosine = dot(from, to);
  if (cosine < -0.999999) return axisTurn(sideOf(from), 180);
  const axis = cross(from, to);
  return normalized([axis[0], axis[1], axis[2], 1 + cosine]);
}

export function slerp(a, b, t) {
  let cosine = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sign = cosine < 0 ? -1 : 1;
  cosine = Math.min(1, Math.abs(cosine));
  let from = 1 - t;
  let to = t;
  if (cosine < 0.9999) {
    const angle = Math.acos(cosine);
    from = Math.sin((1 - t) * angle) / Math.sin(angle);
    to = Math.sin(t * angle) / Math.sin(angle);
  }
  return normalized([0, 1, 2, 3].map(index => a[index] * from + b[index] * to * sign));
}

/** Degrees between two orientations. */
export function angleBetween(a, b) {
  return (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])))) / DEGREES;
}

/** The part of q that turns around axis, in degrees. */
export function twistDegrees(q, axis) {
  const angle = (2 * Math.atan2(dot(q, axis), q[3])) / DEGREES;
  return angle > 180 ? angle - 360 : angle < -180 ? angle + 360 : angle;
}

/** Turns around x, then y, then z of the fixed axes, in degrees. */
export function fromEuler([x, y, z]) {
  return chain(axisTurn([0, 0, 1], z), axisTurn([0, 1, 0], y), axisTurn([1, 0, 0], x));
}

export function toEuler(q) {
  const [x, y, z, w] = q;
  const sine = clamp(2 * (w * y - x * z), -1, 1);
  if (Math.abs(sine) > 0.99999) return [(2 * Math.atan2(x, w)) / DEGREES, (Math.asin(sine) / DEGREES) * 1, 0];
  return [
    Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) / DEGREES,
    Math.asin(sine) / DEGREES,
    Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) / DEGREES,
  ];
}

/** The orientation whose z looks along `direction` and whose x is as close as possible to `side`. */
export function frameOf(direction, side) {
  const z = unit(direction);
  const flat = add(side, z, -dot(side, z));
  const x = length(flat) > 1e-6 ? unit(flat) : sideOf(z);
  const y = cross(z, x);
  const trace = x[0] + y[1] + z[2];
  if (trace > 0) {
    const s = 2 * Math.sqrt(trace + 1);
    return normalized([(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]);
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    const s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]);
    return normalized([s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]);
  }
  if (y[1] > z[2]) {
    const s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]);
    return normalized([(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]);
  }
  const s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]);
  return normalized([(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]);
}
