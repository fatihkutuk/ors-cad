// The inside of a printed part: everything deeper than the wall. The slicer fills it only partly, so its volume, centre and
// inertia are needed apart from those of the whole part. Works for any closed mesh: it measures the distance to the surface on a
// grid of points. How close it comes is in docs/physics.md. No DOM.

const POINTS = 500_000; // of the grid, but more when they would stand further apart than half a wall
const MOST_POINTS = 2_500_000;
const HALF_WALL = 0.6; // mm
const FINEST = 0.2; // mm between two points
const WORK = 20_000_000; // distances to a triangle; a mesh that would need more gets a coarser grid
const COARSER = 1.25;

/** { volume, centre, inertia } like solidProperties(), or null when the part is nothing but wall. */
export function cavityOf(positions, indices, wall) {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let index = 0; index < positions.length; index += 1) {
    const axis = index % 3;
    low[axis] = Math.min(low[axis], positions[index]);
    high[axis] = Math.max(high[axis], positions[index]);
  }
  const size = high.map((value, axis) => value - low[axis]);
  if (Math.min(...size) <= 2 * wall) return null;
  const box = size[0] * size[1] * size[2];
  let gap = Math.max(FINEST, Math.min(HALF_WALL, Math.cbrt(box / POINTS)), Math.cbrt(box / MOST_POINTS));
  while (workFor(positions, indices, wall + gap, gap) > WORK) gap *= COARSER;
  // Points in the middle of cells that fill the box exactly
  const counts = size.map(value => Math.ceil(value / gap));
  const steps = size.map((value, axis) => value / counts[axis]);
  const grid = { low, counts, steps, start: low.map((value, axis) => value + steps[axis] / 2) };
  const inside = fillInside(positions, indices, grid);
  const reach = wall + Math.max(...steps);
  // Large cells can reach through the wall, so the points just outside the part count as well
  const distances = measure(positions, indices, grid, Math.max(...steps) > wall ? null : inside, reach);
  return sumUp(depthsOf(distances, inside, reach, wall), grid);
}

function workFor(positions, indices, reach, gap) {
  let work = 0;
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(corner => indices[index + corner] * 3);
    let [largest, area] = [Infinity, 1];
    for (let axis = 0; axis < 3; axis += 1) {
      const span =
        Math.max(positions[a + axis], positions[b + axis], positions[c + axis]) -
        Math.min(positions[a + axis], positions[b + axis], positions[c + axis]);
      largest = Math.min(largest, span);
      area *= (span + 2 * reach) / gap;
    }
    work += (area / ((largest + 2 * reach) / gap)) * ((2 * reach) / gap);
  }
  return work;
}

/** Marks the points inside the part: along every column, the surface is crossed into and out of it in turn. */
function fillInside(positions, indices, { counts, steps, start }) {
  const [wide, deep, tall] = counts;
  const crossings = new Map();
  // A little off the grid, so that no column runs exactly along an edge
  const nudge = [steps[0] * 1.234e-4, steps[1] * 2.718e-4];
  const at = (corner, axis) => positions[corner + axis] - (axis < 2 ? start[axis] + nudge[axis] : start[2]);
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(corner => indices[index + corner] * 3);
    const [ax, ay, bx, by, cx, cy] = [at(a, 0), at(a, 1), at(b, 0), at(b, 1), at(c, 0), at(c, 1)];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (!area) continue;
    const from = Math.max(0, Math.ceil(Math.min(ax, bx, cx) / steps[0]));
    const to = Math.min(wide - 1, Math.floor(Math.max(ax, bx, cx) / steps[0]));
    const near = Math.max(0, Math.ceil(Math.min(ay, by, cy) / steps[1]));
    const far = Math.min(deep - 1, Math.floor(Math.max(ay, by, cy) / steps[1]));
    for (let j = near; j <= far; j += 1)
      for (let i = from; i <= to; i += 1) {
        const [x, y] = [i * steps[0], j * steps[1]];
        const first = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area;
        const second = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area;
        const third = 1 - first - second;
        if (first < 0 || second < 0 || third < 0) continue;
        const key = j * wide + i;
        const height = first * at(a, 2) + second * at(b, 2) + third * at(c, 2);
        if (crossings.has(key)) crossings.get(key).push(height);
        else crossings.set(key, [height]);
      }
  }
  const inside = new Uint8Array(wide * deep * tall);
  for (const [key, heights] of crossings) {
    heights.sort((one, other) => one - other);
    for (let pair = 0; pair + 1 < heights.length; pair += 2) {
      const from = Math.max(0, Math.ceil(heights[pair] / steps[2]));
      const to = Math.min(tall - 1, Math.floor(heights[pair + 1] / steps[2]));
      inside.fill(1, key * tall + from, key * tall + to + 1);
    }
  }
  return inside;
}

/** The squared distance to the surface of every point that is nearer than `reach`; Infinity for the others. wanted: null or the points to look at. */
function measure(positions, indices, { counts, steps, start }, wanted, reach) {
  const [wide, , tall] = counts;
  const nearest = new Float32Array(wide * counts[1] * tall).fill(Infinity);
  const strides = [tall, wide * tall, 1]; // of x, y and z in the arrays
  const point = [0, 0, 0];
  for (let index = 0; index < indices.length; index += 3) {
    const corners = [0, 1, 2].map(corner => {
      const from = indices[index + corner] * 3;
      return [0, 1, 2].map(axis => positions[from + axis] - start[axis]);
    });
    const distance = distanceTo(corners);
    if (!distance) continue;
    const { normal, squared } = distance;
    // Columns along the axis the triangle faces most: only a short piece of each comes near it
    const main = [0, 1, 2].reduce((best, axis) => (Math.abs(normal[axis]) > Math.abs(normal[best]) ? axis : best), 0);
    const [u, v] = [(main + 1) % 3, (main + 2) % 3];
    const range = axis => {
      const values = corners.map(corner => corner[axis]);
      return [
        Math.max(0, Math.ceil((Math.min(...values) - reach) / steps[axis])),
        Math.min(counts[axis] - 1, Math.floor((Math.max(...values) + reach) / steps[axis])),
      ];
    };
    const [ranges, half] = [[range(u), range(v), range(main)], reach / Math.abs(normal[main])];
    for (let i = ranges[0][0]; i <= ranges[0][1]; i += 1)
      for (let j = ranges[1][0]; j <= ranges[1][1]; j += 1) {
        point[u] = i * steps[u];
        point[v] = j * steps[v];
        const middle =
          corners[0][main] -
          ((point[u] - corners[0][u]) * normal[u] + (point[v] - corners[0][v]) * normal[v]) / normal[main];
        const from = Math.max(ranges[2][0], Math.ceil((middle - half) / steps[main]));
        const to = Math.min(ranges[2][1], Math.floor((middle + half) / steps[main]));
        let place = i * strides[u] + j * strides[v] + from * strides[main];
        for (let k = from; k <= to; k += 1, place += strides[main]) {
          if (wanted && !wanted[place]) continue;
          point[main] = k * steps[main];
          const found = squared(point);
          if (found < nearest[place]) nearest[place] = found;
        }
      }
  }
  return nearest;
}

/** { normal, squared(point) } of a triangle, or null when it has no area. */
function distanceTo([a, b, c]) {
  const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const size = Math.hypot(...normal);
  if (size < 1e-12) return null;
  const [uu, uv, vv] = [ux * ux + uy * uy + uz * uz, ux * vx + uy * vy + uz * vz, vx * vx + vy * vy + vz * vz];
  const divisor = uu * vv - uv * uv;
  const clamp = value => (value < 0 ? 0 : value > 1 ? 1 : value);
  const squared = ([x, y, z]) => {
    const [px, py, pz] = [x - a[0], y - a[1], z - a[2]];
    const [pu, pv] = [px * ux + py * uy + pz * uz, px * vx + py * vy + pz * vz];
    const s = (vv * pu - uv * pv) / divisor;
    const t = (uu * pv - uv * pu) / divisor;
    const at = (first, second) => {
      const [dx, dy, dz] = [
        px - first * ux - second * vx,
        py - first * uy - second * vy,
        pz - first * uz - second * vz,
      ];
      return dx * dx + dy * dy + dz * dz;
    };
    if (s >= 0 && t >= 0 && s + t <= 1) return at(s, t);
    const along = clamp((pv - pu + uu - uv) / (uu - 2 * uv + vv)); // on the edge from b to c
    return Math.min(at(clamp(pu / uu), 0), at(0, clamp(pv / vv)), at(1 - along, along));
  };
  return { normal: normal.map(value => value / size), squared };
}

/** How much deeper than the wall every point is. Points without a distance are far from the surface: `reach` or more. */
function depthsOf(distances, inside, reach, wall) {
  return distances.map((squared, place) => {
    const distance = squared === Infinity ? reach : Math.sqrt(squared);
    return (inside[place] ? distance : -distance) - wall;
  });
}

const PARTS = [-1 / 3, 0, 1 / 3]; // a cell the border runs through is looked at in 27 smaller ones
const CORNER = Math.sqrt(3) / 2;
const EVEN = 0.95; // of the slope of the depth next to a flat face

/** Adds up what lies deeper than the wall. */
function sumUp(depths, { counts, steps, start }) {
  const [wide, deep, tall] = counts;
  const cell = steps[0] * steps[1] * steps[2];
  const width = Math.cbrt(cell);
  const border = CORNER * Math.max(...steps);
  const middle = counts.map((count, axis) => (count * steps[axis]) / 2);
  let volume = 0;
  const first = [0, 0, 0];
  const second = [0, 0, 0];
  const mixed = [0, 0, 0];
  function count(share, x, y, z) {
    volume += share;
    first[0] += share * x;
    first[1] += share * y;
    first[2] += share * z;
    second[0] += share * x * x;
    second[1] += share * y * y;
    second[2] += share * z * z;
    mixed[0] += share * x * y;
    mixed[1] += share * y * z;
    mixed[2] += share * z * x;
  }
  const at = (i, j, k) =>
    depths[
      (Math.min(deep - 1, Math.max(0, j)) * wide + Math.min(wide - 1, Math.max(0, i))) * tall +
        Math.min(tall - 1, Math.max(0, k))
    ];
  const between = (from, to, share) => from + (to - from) * share;
  /** The depth at a part of a cell, from the eight points around it. */
  function depthAt(i, j, k, a, b, c) {
    const ni = i + Math.sign(a);
    const nj = j + Math.sign(b);
    const nk = k + Math.sign(c);
    const u = Math.abs(a);
    const w = Math.abs(c);
    const near = between(between(at(i, j, k), at(i, j, nk), w), between(at(ni, j, k), at(ni, j, nk), w), u);
    const far = between(between(at(i, nj, k), at(i, nj, nk), w), between(at(ni, nj, k), at(ni, nj, nk), w), u);
    return between(near, far, Math.abs(b));
  }
  /** Does the depth grow evenly here? Not at the edges of the cavity, nor where it is thinner than a cell. */
  function isPlain(i, j, k) {
    const across = (at(i + 1, j, k) - at(i - 1, j, k)) / steps[0];
    const along = (at(i, j + 1, k) - at(i, j - 1, k)) / steps[1];
    const up = (at(i, j, k + 1) - at(i, j, k - 1)) / steps[2];
    return across * across + along * along + up * up > 4 * EVEN * EVEN;
  }
  let place = 0;
  for (let j = 0; j < deep; j += 1)
    for (let i = 0; i < wide; i += 1)
      for (let k = 0; k < tall; k += 1, place += 1) {
        const depth = depths[place];
        if (depth <= -border) continue;
        const x = i * steps[0] - middle[0];
        const y = j * steps[1] - middle[1];
        const z = k * steps[2] - middle[2];
        if (depth >= border) {
          count(1, x, y, z);
          continue;
        }
        if (isPlain(i, j, k)) {
          const share = 0.5 + depth / width;
          if (share > 0) count(Math.min(1, share), x, y, z);
          continue;
        }
        for (const a of PARTS)
          for (const b of PARTS)
            for (const c of PARTS) {
              const share = Math.min(1, 0.5 + (depthAt(i, j, k, a, b, c) * 3) / width);
              if (share > 0) count(share / 27, x + a * steps[0], y + b * steps[1], z + c * steps[2]);
            }
      }
  if (!volume) return null;
  const centre = first.map(value => value / volume);
  const square = second.map((value, axis) => (value - volume * centre[axis] ** 2) * cell);
  const product = mixed.map((value, axis) => (value - volume * centre[axis] * centre[(axis + 1) % 3]) * cell);
  return {
    volume: volume * cell,
    centre: centre.map((value, axis) => value + middle[axis] + start[axis]),
    inertia: [
      [square[1] + square[2], -product[0], -product[2]],
      [-product[0], square[0] + square[2], -product[1]],
      [-product[2], -product[1], square[0] + square[1]],
    ],
  };
}
