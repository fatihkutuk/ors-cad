// The skin of a distance function as a closed triangle mesh. Space is cut into tetrahedra, so the result has no gaps
// and no edge with more than two triangles, whatever the shape is.

/** The six tetrahedra of a cube around its long diagonal. Corners are numbered by their bits: x 1, y 2, z 4. */
const TETRAHEDRA = [
  [0, 1, 3, 7],
  [0, 3, 2, 7],
  [0, 2, 6, 7],
  [0, 6, 4, 7],
  [0, 4, 5, 7],
  [0, 5, 1, 7],
];

/** distance(x, y, z): negative inside. bounds: { min, max }. Returns { positions, indices }. */
export function extract(distance, bounds, step) {
  const start = bounds.min.map(value => value - step * 1.37);
  const size = [0, 1, 2].map(axis => Math.ceil((bounds.max[axis] + step * 1.5 - start[axis]) / step) + 1);
  const [nx, ny, nz] = size;
  const values = new Float32Array(nx * ny * nz);
  // Blocks far from the skin get one value; only the rest is worked out point by point
  const BLOCK = 4;
  const at = (i, j, k) => distance(start[0] + i * step, start[1] + j * step, start[2] + k * step) || 1e-6;
  for (let k = 0; k < nz; k += BLOCK)
    for (let j = 0; j < ny; j += BLOCK)
      for (let i = 0; i < nx; i += BLOCK) {
        const middle = at(i + (BLOCK - 1) / 2, j + (BLOCK - 1) / 2, k + (BLOCK - 1) / 2);
        const far = Math.abs(middle) > step * BLOCK * 1.35;
        for (let c = k; c < Math.min(nz, k + BLOCK); c += 1)
          for (let b = j; b < Math.min(ny, j + BLOCK); b += 1)
            for (let a = i; a < Math.min(nx, i + BLOCK); a += 1)
              values[a + nx * (b + ny * c)] = far ? middle : at(a, b, c);
      }

  const positions = [];
  const indices = [];
  const made = new Map(); // grid edge -> vertex
  const cornerOffset = Array.from({ length: 8 }, (_, bits) => (bits & 1) + nx * (((bits >> 1) & 1) + ny * (bits >> 2)));
  const total = values.length;
  const place = (index, axis) =>
    start[axis] +
    step * (axis === 0 ? index % nx : axis === 1 ? Math.floor(index / nx) % ny : Math.floor(index / (nx * ny)));
  function vertex(a, b) {
    const [low, high] = a < b ? [a, b] : [b, a];
    const key = low * total + high;
    let found = made.get(key);
    if (found === undefined) {
      const t = Math.min(0.98, Math.max(0.02, values[low] / (values[low] - values[high])));
      for (let axis = 0; axis < 3; axis += 1) {
        const from = place(low, axis);
        positions.push(from + (place(high, axis) - from) * t);
      }
      found = positions.length / 3 - 1;
      made.set(key, found);
    }
    return found;
  }

  const corner = new Int32Array(8);
  for (let k = 0; k < nz - 1; k += 1)
    for (let j = 0; j < ny - 1; j += 1)
      for (let i = 0; i < nx - 1; i += 1) {
        const base = i + nx * (j + ny * k);
        let inside = 0;
        for (let bits = 0; bits < 8; bits += 1) {
          corner[bits] = base + cornerOffset[bits];
          if (values[corner[bits]] < 0) inside += 1;
        }
        if (inside === 0 || inside === 8) continue;
        for (const tetrahedron of TETRAHEDRA) {
          const within = [];
          const without = [];
          for (const bits of tetrahedron) (values[corner[bits]] < 0 ? within : without).push(corner[bits]);
          if (!within.length || !without.length) continue;
          const even = facesOut(tetrahedron, within, corner);
          if (within.length === 1) {
            const [a, b, c] = without.map(other => vertex(within[0], other));
            indices.push(...(even ? [a, b, c] : [a, c, b]));
          } else if (without.length === 1) {
            const [a, b, c] = within.map(other => vertex(other, without[0]));
            indices.push(...(even ? [a, b, c] : [a, c, b]));
          } else {
            const [a, b, c, d] = [
              vertex(within[0], without[0]),
              vertex(within[0], without[1]),
              vertex(within[1], without[1]),
              vertex(within[1], without[0]),
            ];
            indices.push(...(even ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
          }
        }
      }
  return { positions, indices };
}

/** Whether the order inside, outside of the corners is an even change of the tetrahedron, which has a known handedness. */
function facesOut(tetrahedron, within, corner) {
  const isInside = tetrahedron.map(bits => within.includes(corner[bits]));
  const order = [
    ...tetrahedron.map((_, index) => index).filter(index => isInside[index]),
    ...tetrahedron.map((_, index) => index).filter(index => !isInside[index]),
  ];
  let swaps = 0;
  for (let a = 0; a < 4; a += 1) for (let b = a + 1; b < 4; b += 1) if (order[a] > order[b]) swaps += 1;
  return swaps % 2 === 0;
}
