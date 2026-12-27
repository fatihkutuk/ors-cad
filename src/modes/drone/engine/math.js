// Small vector, quaternion and matrix helpers. Arrays only, no classes.

export const RAD = Math.PI / 180;
export const DEG = 180 / Math.PI;
export const GRAVITY = 9.80665;

export function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

export function add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function subtract(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale(a, factor) {
  return [a[0] * factor, a[1] * factor, a[2] * factor];
}

export function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function length(a) {
  return Math.sqrt(dot(a, a));
}

export function normalize(a) {
  const size = length(a);
  if (size === 0) return [0, 0, 0];
  return scale(a, 1 / size);
}

// Quaternions are [w, x, y, z] and rotate body vectors into the world frame.
export function quaternionMultiply(a, b) {
  return [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ];
}

export function quaternionConjugate(q) {
  return [q[0], -q[1], -q[2], -q[3]];
}

export function quaternionNormalize(q) {
  const size = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / size, q[1] / size, q[2] / size, q[3] / size];
}

export function rotate(q, v) {
  const [w, x, y, z] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [
    v[0] + w * tx + y * tz - z * ty,
    v[1] + w * ty + z * tx - x * tz,
    v[2] + w * tz + x * ty - y * tx,
  ];
}

export function rotateInverse(q, v) {
  return rotate(quaternionConjugate(q), v);
}

// Rotation of size |vector| around the direction of the vector.
export function quaternionFromRotationVector(vector) {
  const angle = length(vector);
  if (angle < 1e-9) {
    return quaternionNormalize([1, vector[0] / 2, vector[1] / 2, vector[2] / 2]);
  }
  const factor = Math.sin(angle / 2) / angle;
  return [Math.cos(angle / 2), vector[0] * factor, vector[1] * factor, vector[2] * factor];
}

// Yaw, then pitch, then roll (Z-Y-X). Body x forward, y left, z up.
export function quaternionFromEuler(roll, pitch, yaw) {
  const qx = [Math.cos(roll / 2), Math.sin(roll / 2), 0, 0];
  const qy = [Math.cos(pitch / 2), 0, Math.sin(pitch / 2), 0];
  const qz = [Math.cos(yaw / 2), 0, 0, Math.sin(yaw / 2)];
  return quaternionMultiply(quaternionMultiply(qz, qy), qx);
}

export function eulerFromQuaternion(q) {
  const [w, x, y, z] = q;
  const roll = Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y));
  const pitch = Math.asin(clamp(2 * (w * y - z * x), -1, 1));
  const yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
  return { roll, pitch, yaw };
}

export function matrixVector(m, v) {
  return [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
}

export function identityMatrix(size) {
  return Array.from({ length: size }, (_, row) => {
    return Array.from({ length: size }, (_, column) => (row === column ? 1 : 0));
  });
}

export function multiplyMatrices(a, b) {
  return a.map((row) => {
    return b[0].map((_, column) => {
      return row.reduce((sum, value, index) => sum + value * b[index][column], 0);
    });
  });
}

export function transpose(m) {
  return m[0].map((_, column) => m.map((row) => row[column]));
}

// Gauss-Jordan inverse with row pivoting. Returns null for a singular matrix.
export function invertMatrix(matrix) {
  const size = matrix.length;
  const unit = identityMatrix(size);
  const work = matrix.map((row, index) => [...row, ...unit[index]]);
  const largest = Math.max(...matrix.flat().map(Math.abs));
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(work[row][column]) > Math.abs(work[pivot][column])) pivot = row;
    }
    if (Math.abs(work[pivot][column]) < 1e-10 * largest) return null;
    [work[column], work[pivot]] = [work[pivot], work[column]];
    const divisor = work[column][column];
    work[column] = work[column].map((value) => value / divisor);
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = work[row][column];
      work[row] = work[row].map((value, index) => value - factor * work[column][index]);
    }
  }
  return work.map((row) => row.slice(size));
}

// Linear interpolation in a table of [x, y] rows sorted by x. Clamps at the ends.
export function interpolate(table, x) {
  if (x <= table[0][0]) return table[0][1];
  for (let index = 1; index < table.length; index += 1) {
    const [x1, y1] = table[index];
    if (x <= x1) {
      const [x0, y0] = table[index - 1];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return table[table.length - 1][1];
}

// Root of a function that changes sign between low and high.
export function bisect(evaluate, low, high, iterations = 50) {
  let lowValue = evaluate(low);
  let left = low;
  let right = high;
  for (let step = 0; step < iterations; step += 1) {
    const middle = (left + right) / 2;
    const value = evaluate(middle);
    if (value === 0) return middle;
    if (Math.sign(value) === Math.sign(lowValue)) {
      left = middle;
      lowValue = value;
    } else {
      right = middle;
    }
  }
  return (left + right) / 2;
}

// Largest x in [low, high] for which the test still passes.
export function largestPassing(test, low, high, iterations = 40) {
  if (!test(low)) return null;
  if (test(high)) return high;
  let good = low;
  let bad = high;
  for (let step = 0; step < iterations; step += 1) {
    const middle = (good + bad) / 2;
    if (test(middle)) good = middle;
    else bad = middle;
  }
  return good;
}

// Seeded uniform random numbers (mulberry32), so every run can be repeated.
export function createRandom(seed = 1) {
  let state = seed >>> 0;
  let spare = null;

  function uniform() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  // Box-Muller, unit variance.
  function normal() {
    if (spare !== null) {
      const result = spare;
      spare = null;
      return result;
    }
    const radius = Math.sqrt(-2 * Math.log(1 - uniform()));
    const angle = 2 * Math.PI * uniform();
    spare = radius * Math.sin(angle);
    return radius * Math.cos(angle);
  }

  return { uniform, normal };
}
