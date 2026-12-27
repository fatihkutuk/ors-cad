// 4x4 matrix (column by column) that turns by the angle q about the axis n through the point o.
export function rotationAbout(o, n, q) {
  const c = Math.cos(q);
  const s = Math.sin(q);
  const t = 1 - c;
  const [x, y, z] = n;
  const r = [
    t * x * x + c,
    t * x * y + s * z,
    t * x * z - s * y,
    t * x * y - s * z,
    t * y * y + c,
    t * y * z + s * x,
    t * x * z + s * y,
    t * y * z - s * x,
    t * z * z + c,
  ];
  const shift = [0, 1, 2].map(i => o[i] - (r[i] * o[0] + r[i + 3] * o[1] + r[i + 6] * o[2]));
  return [r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, ...shift, 1];
}
