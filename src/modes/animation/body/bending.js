// Parts of the design as one body that bends. Large flat triangles are cut up first, or the bend would show corners.

import { withNormals } from '../../../io/glb.js';
import { splitLong } from './remesh.js';
import { softNormals } from './regions.js';
import { bindSkin } from './weights.js';

const MOST = 90000; // triangles
const lengthOf = (points, a, b) =>
  Math.hypot(
    points[a * 3] - points[b * 3],
    points[a * 3 + 1] - points[b * 3 + 1],
    points[a * 3 + 2] - points[b * 3 + 2],
  );

function cutUp(part, longest) {
  let mesh = { positions: part.positions, indices: part.indices };
  for (let round = 0; round < 12; round += 1) {
    if (mesh.indices.length / 3 > MOST / 2) break;
    const next = splitLong(mesh, (points, a, b) => lengthOf(points, a, b) > longest);
    if (!next.changed) break;
    mesh = next;
  }
  return mesh;
}

/** parts: [{ id, name, color, positions, indices }], already facing the right way. */
export function bendingBody(parts, skeleton, onProgress = () => {}) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const { positions } of parts)
    for (let at = 0; at < positions.length; at += 1) {
      min[at % 3] = Math.min(min[at % 3], positions[at]);
      max[at % 3] = Math.max(max[at % 3], positions[at]);
    }
  const size = Math.max(...max.map((value, axis) => value - min[axis]));
  onProgress('Yüzey bükülmeye hazırlanıyor');
  const pieces = parts.map(part => cutUp(part, size / 45));
  const total = pieces.reduce((sum, piece) => sum + piece.positions.length, 0);
  const positions = new Float32Array(total);
  const indices = [];
  const starts = [];
  let first = 0;
  for (const piece of pieces) {
    positions.set(piece.positions, first * 3);
    for (const index of piece.indices) indices.push(index + first);
    starts.push(first);
    first += piece.positions.length / 3;
  }
  onProgress('Deri kemiklere bağlanıyor');
  const skin = { positions, indices, normals: softNormals(positions, indices) };
  const bound = bindSkin(skin, skeleton, { step: size / 130, solids: parts });
  return {
    meshes: parts.map((part, at) => {
      const shaded = withNormals(Float32Array.from(pieces[at].positions), Uint32Array.from(pieces[at].indices));
      const joints = new Uint16Array(shaded.source.length * 4);
      const weights = new Float32Array(shaded.source.length * 4);
      shaded.source.forEach((vertex, index) => {
        const from = (starts[at] + vertex) * 4;
        joints.set(bound.joints.subarray(from, from + 4), index * 4);
        weights.set(bound.weights.subarray(from, from + 4), index * 4);
      });
      const { positions: points, normals, indices: corners } = shaded;
      return {
        id: part.id,
        name: part.name,
        color: part.color,
        positions: points,
        normals,
        indices: corners,
        joints,
        weights,
      };
    }),
  };
}
