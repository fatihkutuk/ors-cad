// Even triangles of a wanted size: long edges are split, short ones closed, and the points settle on the skin again.
// Small triangles where the body bends or has detail, large ones elsewhere. The mesh stays closed.

import { clamp } from '../math.js';

/** One mesh as growing lists. Dead triangles have -1 as their first corner. */
function build(mesh) {
  const points = Array.from(mesh.positions);
  const triangles = Array.from(mesh.indices);
  const around = Array.from({ length: points.length / 3 }, () => []);
  for (let corner = 0; corner < triangles.length; corner += 1) around[triangles[corner]].push(Math.floor(corner / 3));
  return { points, triangles, around };
}

const lengthOf = (points, a, b) =>
  Math.hypot(
    points[a * 3] - points[b * 3],
    points[a * 3 + 1] - points[b * 3 + 1],
    points[a * 3 + 2] - points[b * 3 + 2],
  );

const middleOf = (points, a, b) => [0, 1, 2].map(axis => (points[a * 3 + axis] + points[b * 3 + axis]) / 2);

/** Splits every edge longer than allowed, all triangles in one pass. `label` of a triangle goes to its pieces. */
export function splitLong(mesh, isLong, labels = null) {
  const points = Array.from(mesh.positions);
  const { indices } = mesh;
  const middles = new Map();
  const result = [];
  const nextLabels = labels && [];
  const split = (a, b) => {
    const key = a < b ? a * 1e7 + b : b * 1e7 + a;
    let found = middles.get(key);
    if (found === undefined) {
      found = -1;
      if (isLong(points, a, b)) {
        found = points.length / 3;
        points.push(...middleOf(points, a, b));
      }
      middles.set(key, found);
    }
    return found;
  };
  let changed = 0;
  for (let corner = 0; corner < indices.length; corner += 3) {
    const [a, b, c] = [indices[corner], indices[corner + 1], indices[corner + 2]];
    const [ab, bc, ca] = [split(a, b), split(b, c), split(c, a)];
    const before = result.length;
    divide(points, result, [a, b, c], [ab, bc, ca]);
    const pieces = (result.length - before) / 3;
    if (pieces > 1) changed += 1;
    if (labels) for (let piece = 0; piece < pieces; piece += 1) nextLabels.push(labels[corner / 3]);
  }
  return { positions: points, indices: result, labels: nextLabels, changed };
}

/** The pieces of a triangle whose edges may carry a new point (-1: none). */
export function divide(points, result, [a, b, c], [ab, bc, ca]) {
  const count = (ab >= 0) + (bc >= 0) + (ca >= 0);
  if (count === 0) result.push(a, b, c);
  else if (count === 3) result.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  else if (count === 1) {
    if (ab >= 0) result.push(a, ab, c, ab, b, c);
    else if (bc >= 0) result.push(b, bc, a, bc, c, a);
    else result.push(c, ca, b, ca, a, b);
  } else {
    // Two new points: turn the triangle so that they lie on its first two edges
    const [p, q, r, pq, qr] = ca < 0 ? [a, b, c, ab, bc] : ab < 0 ? [b, c, a, bc, ca] : [c, a, b, ca, ab];
    result.push(pq, q, qr);
    if (lengthOf(points, p, qr) < lengthOf(points, pq, r)) result.push(p, pq, qr, p, qr, r);
    else result.push(p, pq, r, pq, qr, r);
  }
}

function collapseShort({ points, triangles, around }, sizeAt) {
  const ring = vertex => {
    const found = new Set();
    for (const triangle of around[vertex])
      for (let slot = 0; slot < 3; slot += 1) found.add(triangles[triangle * 3 + slot]);
    found.delete(vertex);
    return found;
  };
  const normal = (a, b, c) => {
    const [ux, uy, uz] = [0, 1, 2].map(axis => b[axis] - a[axis]);
    const [vx, vy, vz] = [0, 1, 2].map(axis => c[axis] - a[axis]);
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  };
  const read = vertex => [points[vertex * 3], points[vertex * 3 + 1], points[vertex * 3 + 2]];
  const candidates = [];
  for (let a = 0; a < around.length; a += 1)
    for (const b of ring(a)) {
      if (b < a) continue;
      const size = lengthOf(points, a, b);
      const middle = middleOf(points, a, b);
      const wanted = sizeAt(...middle);
      if (size < wanted * 0.8) candidates.push([size / wanted, a, b]);
    }
  candidates.sort((x, y) => x[0] - y[0]);
  for (const [, a, b] of candidates) {
    if (!around[a].length || !around[b].length) continue;
    const middle = middleOf(points, a, b);
    const wanted = sizeAt(...middle);
    if (lengthOf(points, a, b) > wanted * 0.8) continue;
    const [ringA, ringB] = [ring(a), ring(b)];
    if (!ringA.has(b)) continue;
    let common = 0;
    for (const vertex of ringA) if (ringB.has(vertex)) common += 1;
    if (common !== 2) continue; // closing it would pinch the body
    let fits = true;
    for (const vertex of [...ringA, ...ringB])
      if (
        vertex !== a &&
        vertex !== b &&
        Math.hypot(...read(vertex).map((value, axis) => value - middle[axis])) > wanted * 1.4
      )
        fits = false;
    // No triangle may turn over
    for (const [from, other] of [
      [a, b],
      [b, a],
    ]) {
      if (!fits) break;
      for (const triangle of around[from]) {
        const corners = [0, 1, 2].map(slot => triangles[triangle * 3 + slot]);
        if (corners.includes(other)) continue;
        const before = normal(...corners.map(read));
        const after = normal(...corners.map(vertex => (vertex === from ? middle : read(vertex))));
        const cosine =
          (before[0] * after[0] + before[1] * after[1] + before[2] * after[2]) /
          (Math.hypot(...before) * Math.hypot(...after) || 1);
        if (cosine < 0.5) {
          fits = false;
          break;
        }
      }
    }
    if (!fits) continue;
    middle.forEach((value, axis) => {
      points[a * 3 + axis] = value;
    });
    for (const triangle of around[b]) {
      const slots = [0, 1, 2].map(slot => triangles[triangle * 3 + slot]);
      if (slots.includes(a)) {
        for (const vertex of slots) if (vertex !== b) around[vertex] = around[vertex].filter(item => item !== triangle);
        triangles[triangle * 3] = -1;
      } else {
        triangles[triangle * 3 + slots.indexOf(b)] = a;
        around[a].push(triangle);
      }
    }
    around[b] = [];
  }
}

/** Swaps the diagonal of two triangles when that brings the points closer to six neighbours each. */
function evenOut({ points, triangles, around }) {
  const degree = vertex => around[vertex].length;
  const read = vertex => [points[vertex * 3], points[vertex * 3 + 1], points[vertex * 3 + 2]];
  const normal = (a, b, c) => {
    const [p, q, r] = [read(a), read(b), read(c)];
    const u = q.map((value, axis) => value - p[axis]);
    const v = r.map((value, axis) => value - p[axis]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const size = Math.hypot(...n) || 1;
    return n.map(value => value / size);
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (let triangle = 0; triangle < triangles.length / 3; triangle += 1)
    for (let slot = 0; slot < 3; slot += 1) {
      if (triangles[triangle * 3] < 0) break;
      const a = triangles[triangle * 3 + slot];
      const b = triangles[triangle * 3 + ((slot + 1) % 3)];
      const c = triangles[triangle * 3 + ((slot + 2) % 3)];
      const other = around[b].find(item => item !== triangle && [0, 1, 2].some(at => triangles[item * 3 + at] === a));
      if (other === undefined || a > b) continue;
      const d = [0, 1, 2].map(at => triangles[other * 3 + at]).find(vertex => vertex !== a && vertex !== b);
      const off = [degree(a) - 6, degree(b) - 6, degree(c) - 6, degree(d) - 6];
      const before = off.reduce((sum, value) => sum + value * value, 0);
      const after = (off[0] - 1) ** 2 + (off[1] - 1) ** 2 + (off[2] + 1) ** 2 + (off[3] + 1) ** 2;
      if (after >= before || degree(a) < 4 || degree(b) < 4) continue;
      if (around[c].some(item => [0, 1, 2].some(at => triangles[item * 3 + at] === d))) continue;
      const [n1, n2] = [normal(a, b, c), normal(b, a, d)];
      const [n3, n4] = [normal(c, d, b), normal(d, c, a)];
      if (dot(n1, n2) < 0.8 || dot(n3, n4) < 0.8 || dot(n1, n3) < 0.6) continue;
      triangles.splice(triangle * 3, 3, c, d, b);
      triangles.splice(other * 3, 3, d, c, a);
      around[a] = around[a].filter(item => item !== triangle);
      around[b] = around[b].filter(item => item !== other);
      around[c].push(other);
      around[d].push(triangle);
    }
}

/** Moves points towards the middle of their neighbours and back onto the skin. */
function settle(points, triangles, distance, strength) {
  const count = points.length / 3;
  const sums = new Float64Array(points.length);
  const seen = new Float64Array(count);
  for (let corner = 0; corner < triangles.length; corner += 1) {
    const next = corner % 3 === 2 ? corner - 2 : corner + 1;
    const [a, b] = [triangles[corner], triangles[next]];
    for (let axis = 0; axis < 3; axis += 1) sums[a * 3 + axis] += points[b * 3 + axis];
    seen[a] += 1;
  }
  const point = [0, 0, 0];
  for (let vertex = 0; vertex < count; vertex += 1) {
    if (!seen[vertex]) continue;
    for (let axis = 0; axis < 3; axis += 1) {
      const at = vertex * 3 + axis;
      point[axis] = points[at] + (sums[at] / seen[vertex] - points[at]) * strength;
    }
    dropOn(distance, point);
    for (let axis = 0; axis < 3; axis += 1) points[vertex * 3 + axis] = point[axis];
  }
}

/** Walks a point along the slope of the distance until it lies on the skin. */
export function dropOn(distance, point, rounds = 3) {
  const e = 0.4;
  for (let round = 0; round < rounds; round += 1) {
    const value = distance(...point);
    if (Math.abs(value) < 0.02) return point;
    const slope = [
      distance(point[0] + e, point[1], point[2]) - distance(point[0] - e, point[1], point[2]),
      distance(point[0], point[1] + e, point[2]) - distance(point[0], point[1] - e, point[2]),
      distance(point[0], point[1], point[2] + e) - distance(point[0], point[1], point[2] - e),
    ].map(value2 => value2 / (2 * e));
    const size = slope[0] ** 2 + slope[1] ** 2 + slope[2] ** 2;
    if (size < 1e-3) return point;
    const step = clamp(value / size, -6, 6);
    for (let axis = 0; axis < 3; axis += 1) point[axis] -= slope[axis] * step;
  }
  return point;
}

/** Drops dead triangles and unused points. */
function pack({ points, triangles }) {
  const place = new Int32Array(points.length / 3).fill(-1);
  const positions = [];
  const indices = [];
  for (let corner = 0; corner < triangles.length; corner += 3) {
    if (triangles[corner] < 0) continue;
    for (let slot = 0; slot < 3; slot += 1) {
      const vertex = triangles[corner + slot];
      if (place[vertex] < 0) {
        place[vertex] = positions.length / 3;
        positions.push(points[vertex * 3], points[vertex * 3 + 1], points[vertex * 3 + 2]);
      }
      indices.push(place[vertex]);
    }
  }
  return { positions, indices };
}

/** sizeAt(x, y, z): the wanted edge length at a place. onRound: called after every round, for the progress text. */
export function remesh(mesh, distance, sizeAt, { rounds = 5, onRound } = {}) {
  let current = mesh;
  for (let round = 0; round < rounds; round += 1) {
    const split = splitLong(current, (points, a, b) => {
      const wanted = sizeAt(...middleOf(points, a, b));
      return lengthOf(points, a, b) > wanted * 1.34;
    });
    const open = build(split);
    collapseShort(open, sizeAt);
    evenOut(open);
    current = pack(open);
    settle(current.positions, current.indices, distance, round === rounds - 1 ? 0.35 : 0.6);
    onRound?.((round + 1) / rounds);
  }
  return current;
}
