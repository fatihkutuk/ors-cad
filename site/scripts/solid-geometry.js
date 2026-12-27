// Turns an engine mesh into what a CAD view needs: flat faces stay flat, round faces look round, sharp edges get a line.
import { BufferAttribute, BufferGeometry } from 'three';

const SMOOTH_LIMIT = Math.cos((32 * Math.PI) / 180);
const EDGE_LIMIT = Math.cos((27 * Math.PI) / 180);

function faceNormals(positions, indices) {
  const faceCount = indices.length / 3;
  const unit = new Float32Array(indices.length);
  const area = new Float32Array(faceCount);
  for (let face = 0; face < faceCount; face++) {
    const a = indices[face * 3] * 3;
    const b = indices[face * 3 + 1] * 3;
    const c = indices[face * 3 + 2] * 3;
    const ux = positions[b] - positions[a];
    const uy = positions[b + 1] - positions[a + 1];
    const long = positions[b + 2] - positions[a + 2];
    const vx = positions[c] - positions[a];
    const vy = positions[c + 1] - positions[a + 1];
    const vz = positions[c + 2] - positions[a + 2];
    const nx = uy * vz - long * vy;
    const ny = long * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const length = Math.hypot(nx, ny, nz) || 1;
    area[face] = length;
    unit.set([nx / length, ny / length, nz / length], face * 3);
  }
  return { unit, area };
}

function facesAroundVertices(vertexCount, indices) {
  const start = new Uint32Array(vertexCount + 1);
  for (const vertex of indices) start[vertex + 1]++;
  for (let i = 0; i < vertexCount; i++) start[i + 1] += start[i];
  const next = start.slice();
  const faces = new Uint32Array(indices.length);
  indices.forEach((vertex, corner) => {
    faces[next[vertex]++] = Math.floor(corner / 3);
  });
  return { start, faces };
}

const dot = (normals, a, b) =>
  normals[a * 3] * normals[b * 3] + normals[a * 3 + 1] * normals[b * 3 + 1] + normals[a * 3 + 2] * normals[b * 3 + 2];

function featureEdges(positions, indices, normals) {
  const vertexCount = positions.length / 3;
  const open = new Map();
  const lines = [];
  const draw = (a, b) => lines.push(...positions.subarray(a * 3, a * 3 + 3), ...positions.subarray(b * 3, b * 3 + 3));
  for (let corner = 0; corner < indices.length; corner++) {
    const face = Math.floor(corner / 3);
    const a = indices[corner];
    const b = indices[corner % 3 === 2 ? corner - 2 : corner + 1];
    const twin = open.get(b * vertexCount + a);
    if (twin === undefined) {
      open.set(a * vertexCount + b, face);
      continue;
    }
    open.delete(b * vertexCount + a);
    if (dot(normals, face, twin) < EDGE_LIMIT) draw(a, b);
  }
  for (const key of open.keys()) draw(Math.floor(key / vertexCount), key % vertexCount);
  return new Float32Array(lines);
}

export function buildSolid({ positions, indices }) {
  const { unit, area } = faceNormals(positions, indices);
  const { start, faces } = facesAroundVertices(positions.length / 3, indices);
  const cornerPositions = new Float32Array(indices.length * 3);
  const cornerNormals = new Float32Array(indices.length * 3);
  for (let corner = 0; corner < indices.length; corner++) {
    const vertex = indices[corner];
    const face = Math.floor(corner / 3);
    let x = 0;
    let y = 0;
    let z = 0;
    for (let i = start[vertex]; i < start[vertex + 1]; i++) {
      const other = faces[i];
      if (dot(unit, face, other) < SMOOTH_LIMIT) continue;
      x += unit[other * 3] * area[other];
      y += unit[other * 3 + 1] * area[other];
      z += unit[other * 3 + 2] * area[other];
    }
    const length = Math.hypot(x, y, z) || 1;
    cornerNormals.set([x / length, y / length, z / length], corner * 3);
    cornerPositions.set(positions.subarray(vertex * 3, vertex * 3 + 3), corner * 3);
  }
  const surface = new BufferGeometry();
  surface.setAttribute('position', new BufferAttribute(cornerPositions, 3));
  surface.setAttribute('normal', new BufferAttribute(cornerNormals, 3));
  const edges = new BufferGeometry();
  edges.setAttribute('position', new BufferAttribute(featureEdges(positions, indices, unit), 3));
  return { surface, edges };
}
