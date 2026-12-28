// Colour areas of a skin: skin, shirt, trousers, shoes. Their borders are cut into the triangles, so they are clean lines.

import { divide } from './remesh.js';

/**
 * labelAt(x, y, z): the number of the area at a place on the skin.
 * Returns { positions, indices, labels }: one label for every triangle.
 */
export function cutRegions(mesh, labelAt) {
  const points = Array.from(mesh.positions);
  const { indices } = mesh;
  const count = points.length / 3;
  const own = Int32Array.from({ length: count }, (_, vertex) =>
    labelAt(points[vertex * 3], points[vertex * 3 + 1], points[vertex * 3 + 2]),
  );
  const onBorder = new Uint8Array(count);
  const between = (a, b, t) =>
    [0, 1, 2].map(axis => points[a * 3 + axis] + (points[b * 3 + axis] - points[a * 3 + axis]) * t);
  /** Where along the edge the area of its first point ends. */
  const crossing = (a, b) => {
    let [low, high] = [0, 1];
    for (let round = 0; round < 9; round += 1) {
      const middle = (low + high) / 2;
      if (labelAt(...between(a, b, middle)) === own[a]) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  };
  // Points close to a border move onto it; that avoids thin slivers
  const moves = [];
  for (let corner = 0; corner < indices.length; corner += 1) {
    const [a, b] = [indices[corner], indices[corner % 3 === 2 ? corner - 2 : corner + 1]];
    if (a > b || own[a] === own[b]) continue;
    const t = crossing(a, b);
    if (t < 0.3) moves.push([t, a, between(a, b, t)]);
    else if (t > 0.7) moves.push([1 - t, b, between(a, b, t)]);
  }
  moves.sort((x, y) => x[0] - y[0]);
  for (const [, vertex, place] of moves) {
    if (onBorder[vertex]) continue;
    onBorder[vertex] = 1;
    place.forEach((value, axis) => {
      points[vertex * 3 + axis] = value;
    });
  }
  const middles = new Map();
  const middleOf = (a, b) => {
    if (onBorder[a] || onBorder[b] || own[a] === own[b]) return -1;
    const key = a < b ? a * count + b : b * count + a;
    let found = middles.get(key);
    if (found === undefined) {
      found = points.length / 3;
      const [from, to] = a < b ? [a, b] : [b, a];
      points.push(...between(from, to, crossing(from, to)));
      middles.set(key, found);
    }
    return found;
  };
  const result = [];
  const labels = [];
  for (let corner = 0; corner < indices.length; corner += 3) {
    const [a, b, c] = [indices[corner], indices[corner + 1], indices[corner + 2]];
    const before = result.length;
    divide(points, result, [a, b, c], [middleOf(a, b), middleOf(b, c), middleOf(c, a)]);
    for (let piece = before; piece < result.length; piece += 3) {
      const corners = [result[piece], result[piece + 1], result[piece + 2]];
      const clear = corners.find(vertex => vertex < count && !onBorder[vertex]);
      const middle = [0, 1, 2].map(axis => corners.reduce((sum, vertex) => sum + points[vertex * 3 + axis], 0) / 3);
      labels.push(clear === undefined ? labelAt(...middle) : own[clear]);
    }
  }
  return { positions: points, indices: result, labels };
}

/** Soft normals of a mesh, larger triangles weigh more. */
export function softNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let corner = 0; corner < indices.length; corner += 3) {
    const [a, b, c] = [indices[corner] * 3, indices[corner + 1] * 3, indices[corner + 2] * 3];
    const [ux, uy, uz] = [0, 1, 2].map(axis => positions[b + axis] - positions[a + axis]);
    const [vx, vy, vz] = [0, 1, 2].map(axis => positions[c + axis] - positions[a + axis]);
    const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const vertex of [a, b, c]) for (let axis = 0; axis < 3; axis += 1) normals[vertex + axis] += normal[axis];
  }
  for (let vertex = 0; vertex < normals.length; vertex += 3) {
    const size = Math.hypot(normals[vertex], normals[vertex + 1], normals[vertex + 2]) || 1;
    for (let axis = 0; axis < 3; axis += 1) normals[vertex + axis] /= size;
  }
  return normals;
}

/** The triangles of one label as a mesh of their own. source: for every point, its number in the whole mesh. */
export function pickRegion({ positions, indices, labels }, label) {
  const place = new Map();
  const picked = [];
  const source = [];
  for (let corner = 0; corner < indices.length; corner += 1) {
    if (labels[Math.floor(corner / 3)] !== label) continue;
    const vertex = indices[corner];
    if (!place.has(vertex)) {
      place.set(vertex, source.length);
      source.push(vertex);
    }
    picked.push(place.get(vertex));
  }
  const own = new Float32Array(source.length * 3);
  source.forEach((vertex, index) => own.set(positions.slice(vertex * 3, vertex * 3 + 3), index * 3));
  return { positions: own, indices: Uint32Array.from(picked), source };
}
