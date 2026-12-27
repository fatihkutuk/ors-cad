// Compact mesh file shared by the builder (Node) and the page.
// Layout before gzip: uint32 header length, JSON header, then for every mesh
// positions (uint16 x, then y, then z, delta coded) and triangle indices (zigzag deltas, uint16 or uint32).
import { gunzipSync } from 'fflate';

const QUANT_STEPS = 65535;

const zigzag = value => (value << 1) ^ (value >> 31);
const unzigzag = value => (value >>> 1) ^ -(value & 1);

/** Splits numbers into a low byte plane and a high byte plane: similar bytes side by side compress better. */
function writePlanes(numbers, bytesPerNumber) {
  const out = new Uint8Array(numbers.length * bytesPerNumber);
  for (let plane = 0; plane < bytesPerNumber; plane++) {
    for (let i = 0; i < numbers.length; i++) out[plane * numbers.length + i] = (numbers[i] >>> (8 * plane)) & 255;
  }
  return out;
}

function readPlanes(bytes, offset, count, bytesPerNumber) {
  const numbers = new Uint32Array(count);
  for (let plane = 0; plane < bytesPerNumber; plane++) {
    const start = offset + plane * count;
    for (let i = 0; i < count; i++) numbers[i] |= bytes[start + i] << (8 * plane);
  }
  return numbers;
}

/** meshes: [{ positions: Float32Array, indices: Uint32Array, ...anything JSON }] */
export function packModel(meshes, extra = {}) {
  const chunks = [];
  const entries = meshes.map(({ positions, indices, ...info }) => {
    const vertexCount = positions.length / 3;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    positions.forEach((value, i) => {
      min[i % 3] = Math.min(min[i % 3], value);
      max[i % 3] = Math.max(max[i % 3], value);
    });
    const step = [0, 1, 2].map(axis => (max[axis] - min[axis]) / QUANT_STEPS || 1);
    const planes = new Uint32Array(positions.length);
    for (let axis = 0; axis < 3; axis++) {
      let previous = 0;
      for (let i = 0; i < vertexCount; i++) {
        const value = Math.round((positions[i * 3 + axis] - min[axis]) / step[axis]);
        planes[axis * vertexCount + i] = (value - previous) & 65535;
        previous = value;
      }
    }
    chunks.push(writePlanes(planes, 2));
    const deltas = new Uint32Array(indices.length);
    let last = 0;
    indices.forEach((value, i) => {
      deltas[i] = zigzag(value - last);
      last = value;
    });
    chunks.push(writePlanes(deltas, 3));
    return { ...info, vertexCount, indexCount: indices.length, min, step };
  });
  const header = new TextEncoder().encode(JSON.stringify({ meshes: entries, ...extra }));
  const total = 4 + header.length + chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  new DataView(out.buffer).setUint32(0, header.length, true);
  out.set(header, 4);
  let offset = 4 + header.length;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

export function unpackModel(gzipped) {
  const bytes = gunzipSync(gzipped);
  const headerLength = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + headerLength)));
  let offset = 4 + headerLength;
  for (const mesh of header.meshes) {
    const { vertexCount, indexCount, min, step } = mesh;
    const planes = readPlanes(bytes, offset, vertexCount * 3, 2);
    offset += vertexCount * 6;
    mesh.positions = new Float32Array(vertexCount * 3);
    for (let axis = 0; axis < 3; axis++) {
      let value = 0;
      for (let i = 0; i < vertexCount; i++) {
        value = (value + planes[axis * vertexCount + i]) & 65535;
        mesh.positions[i * 3 + axis] = min[axis] + value * step[axis];
      }
    }
    const deltas = readPlanes(bytes, offset, indexCount, 3);
    offset += indexCount * 3;
    mesh.indices = new Uint32Array(indexCount);
    let index = 0;
    for (let i = 0; i < indexCount; i++) {
      index += unzigzag(deltas[i]);
      mesh.indices[i] = index;
    }
  }
  return header;
}
