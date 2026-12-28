// The inside of closed meshes as small cubes. Used to measure distances through the body instead of through the air.

/** meshes: [{ positions, indices }], closed. Overlapping bodies count as one. */
export function fillInside(meshes, step) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const { positions } of meshes)
    for (let index = 0; index < positions.length; index += 1) {
      const axis = index % 3;
      if (positions[index] < min[axis]) min[axis] = positions[index];
      if (positions[index] > max[axis]) max[axis] = positions[index];
    }
  // Odd shifts keep the columns off the round numbers where corners like to be
  const start = [min[0] - step * 1.0317, min[1] - step * 1.0173, min[2] - step * 1.0091];
  const size = [0, 1, 2].map(axis => Math.ceil((max[axis] - start[axis]) / step) + 2);
  const [nx, ny, nz] = size;
  const crossings = new Map(); // column -> [height, direction, ...]
  for (const { positions, indices } of meshes)
    for (let corner = 0; corner < indices.length; corner += 3) {
      const [a, b, c] = [indices[corner] * 3, indices[corner + 1] * 3, indices[corner + 2] * 3];
      const [ax, ay, bx, by, cx, cy] = [a, b, c].flatMap(at => [positions[at], positions[at + 1]]);
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-9) continue;
      const lowI = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - start[0]) / step));
      const highI = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - start[0]) / step));
      const lowJ = Math.max(0, Math.ceil((Math.min(ay, by, cy) - start[1]) / step));
      const highJ = Math.min(ny - 1, Math.floor((Math.max(ay, by, cy) - start[1]) / step));
      for (let j = lowJ; j <= highJ; j += 1)
        for (let i = lowI; i <= highI; i += 1) {
          const [x, y] = [start[0] + i * step, start[1] + j * step];
          const u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area;
          const v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const height =
            positions[a + 2] + (positions[b + 2] - positions[a + 2]) * u + (positions[c + 2] - positions[a + 2]) * v;
          const column = i + nx * j;
          if (!crossings.has(column)) crossings.set(column, []);
          crossings.get(column).push([height, area < 0 ? 1 : -1]); // a face looking down is where the inside begins
        }
    }
  const cell = new Int32Array(nx * ny * nz).fill(-1); // grid place -> number of the inside cell
  const places = [];
  for (const [column, list] of crossings) {
    list.sort((p, q) => p[0] - q[0]);
    let depth = 0;
    for (let index = 0; index < list.length - 1; index += 1) {
      depth += list[index][1];
      if (depth <= 0) continue;
      const from = Math.max(0, Math.ceil((list[index][0] - start[2]) / step));
      const to = Math.min(nz - 1, Math.floor((list[index + 1][0] - start[2]) / step));
      for (let k = from; k <= to; k += 1) {
        const place = column + nx * ny * k;
        if (cell[place] >= 0) continue;
        cell[place] = places.length;
        places.push(place);
      }
    }
  }
  const at = place => [
    start[0] + (place % nx) * step,
    start[1] + (Math.floor(place / nx) % ny) * step,
    start[2] + Math.floor(place / (nx * ny)) * step,
  ];
  return { start, size, step, cell, places, at };
}

/** The 26 neighbours of a cube and how far they are. */
export function neighbours({ size: [nx, ny], step }) {
  const list = [];
  for (const k of [-1, 0, 1])
    for (const j of [-1, 0, 1])
      for (const i of [-1, 0, 1]) if (i || j || k) list.push([i + nx * (j + ny * k), Math.hypot(i, j, k) * step]);
  return list;
}

/** Inside cells around a point, nearest ring first, as [cell, distance]. normal: cells in front of the skin are left out. */
export function cellsAround(volume, point, normal, reach = 2) {
  const { start, size, step, cell } = volume;
  const middle = point.map((value, axis) => Math.round((value - start[axis]) / step));
  const found = [];
  for (let k = -reach; k <= reach; k += 1)
    for (let j = -reach; j <= reach; j += 1)
      for (let i = -reach; i <= reach; i += 1) {
        const [x, y, z] = [middle[0] + i, middle[1] + j, middle[2] + k];
        if (x < 0 || y < 0 || z < 0 || x >= size[0] || y >= size[1] || z >= size[2]) continue;
        const index = cell[x + size[0] * (y + size[1] * z)];
        if (index < 0) continue;
        const [dx, dy, dz] = [x, y, z].map((value, axis) => start[axis] + value * step - point[axis]);
        if (normal && dx * normal[0] + dy * normal[1] + dz * normal[2] > step * 0.35) continue;
        found.push([index, Math.hypot(dx, dy, dz)]);
      }
  return found.sort((a, b) => a[1] - b[1]);
}
