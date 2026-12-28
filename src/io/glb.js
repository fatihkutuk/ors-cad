// Writes binary glTF 2.0 (.glb): meshes, materials, skeletons and animations. No DOM, no three.js.
// Input is millimetres with z up; the file is metres with y up, as glTF demands.

const FLOAT = 5126;
const UNSIGNED_INT = 5125;
const UNSIGNED_SHORT = 5123;
const VERTICES = 34962;
const INDICES = 34963;

export const toGltfPoint = ([x, y, z]) => [x / 1000, z / 1000, -y / 1000];
export const toGltfDirection = ([x, y, z]) => [x, z, -y];
/** Quaternions are [x, y, z, w]. */
export const toGltfTurn = ([x, y, z, w]) => [x, z, -y, w];

/** '#e0834a' to linear colour, which is what glTF stores. */
export function linearColor(hex) {
  const channel = index => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return [channel(1), channel(3), channel(5), 1];
}

function limits(values, size) {
  const min = Array(size).fill(Infinity);
  const max = Array(size).fill(-Infinity);
  for (let index = 0; index < values.length; index += 1) {
    const axis = index % size;
    if (values[index] < min[axis]) min[axis] = values[index];
    if (values[index] > max[axis]) max[axis] = values[index];
  }
  return { min, max };
}

/** Splits vertices along edges sharper than 35 degrees, so flat faces look flat and round ones smooth. */
export function withNormals(positions, indices, sharp = 35) {
  const corners = indices.length;
  const faceNormals = new Float32Array(corners);
  const around = new Map();
  const key = vertex => `${positions[vertex * 3]},${positions[vertex * 3 + 1]},${positions[vertex * 3 + 2]}`;
  const keys = [];
  for (let corner = 0; corner < corners; corner += 3) {
    const [a, b, c] = [indices[corner], indices[corner + 1], indices[corner + 2]];
    const read = (vertex, axis) => positions[vertex * 3 + axis];
    const u = [0, 1, 2].map(axis => read(b, axis) - read(a, axis));
    const v = [0, 1, 2].map(axis => read(c, axis) - read(a, axis));
    // Not divided by its length: large triangles weigh more
    faceNormals.set([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], corner);
    for (const vertex of [a, b, c]) {
      keys[vertex] ??= key(vertex);
      if (!around.has(keys[vertex])) around.set(keys[vertex], []);
      around.get(keys[vertex]).push(corner);
    }
  }
  const limit = Math.cos((sharp * Math.PI) / 180);
  const result = { positions: [], normals: [], indices: new Uint32Array(corners), source: [] };
  const made = new Map();
  for (let corner = 0; corner < corners; corner += 1) {
    const vertex = indices[corner];
    const own = faceNormals.subarray(corner - (corner % 3), corner - (corner % 3) + 3);
    const ownLength = Math.hypot(...own) || 1;
    const sum = [0, 0, 0];
    for (const other of around.get(keys[vertex])) {
      const normal = faceNormals.subarray(other, other + 3);
      const length = Math.hypot(...normal) || 1;
      const cosine = (own[0] * normal[0] + own[1] * normal[1] + own[2] * normal[2]) / (ownLength * length);
      if (cosine >= limit) for (let axis = 0; axis < 3; axis += 1) sum[axis] += normal[axis];
    }
    const length = Math.hypot(...sum) || 1;
    const normal = sum.map(value => value / length);
    const id = `${vertex}/${normal.map(value => Math.round(value * 1000)).join()}`;
    if (!made.has(id)) {
      made.set(id, result.source.length);
      result.source.push(vertex);
      result.positions.push(...positions.subarray(vertex * 3, vertex * 3 + 3));
      result.normals.push(...normal);
    }
    result.indices[corner] = made.get(id);
  }
  return {
    positions: Float32Array.from(result.positions),
    normals: Float32Array.from(result.normals),
    indices: result.indices,
    source: result.source, // for every new vertex, the vertex it came from
  };
}

/**
 * nodes: [{ name, position, rotation, children: [index], mesh: index, skin: index }]. position in mm, rotation as [x, y, z, w].
 * meshes: [{ name, color, roughness, metallic, positions, indices, normals?, joints?, weights? }].
 *   joints and weights hold four values for every vertex. positions must be Float32Array.
 *   Without normals the vertices are split along sharp edges and joints and weights follow.
 * skins: [{ joints: [node index], bind: [column-major 4x4 of each joint in the rest pose, in mm] }].
 * animations: [{ name, tracks: [{ node, path: 'rotation' | 'translation', times, values, step? }] }]. values: one array for each time.
 */
export function glb({ nodes, meshes, skins = [], animations = [], roots }) {
  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let offset = 0;

  function accessor(array, componentType, type, { target, bounds } = {}) {
    const size = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 }[type];
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, ...(target ? { target } : {}) });
    chunks.push(bytes);
    offset += bytes.length;
    const padding = (4 - (offset % 4)) % 4;
    if (padding) chunks.push(new Uint8Array(padding));
    offset += padding;
    accessors.push({
      bufferView: bufferViews.length - 1,
      componentType,
      count: array.length / size,
      type,
      ...(bounds ? limits(array, size) : {}),
    });
    return accessors.length - 1;
  }

  const mapped = (array, convert) => {
    const result = new Float32Array(array.length);
    for (let index = 0; index < array.length; index += 3)
      result.set(convert([array[index], array[index + 1], array[index + 2]]), index);
    return result;
  };

  const materials = [];
  const materialOf = mesh => {
    const material = {
      name: mesh.color,
      pbrMetallicRoughness: {
        baseColorFactor: linearColor(mesh.color),
        metallicFactor: mesh.metallic ?? 0,
        roughnessFactor: mesh.roughness ?? 0.6,
      },
    };
    const text = JSON.stringify(material);
    let index = materials.findIndex(other => JSON.stringify(other) === text);
    if (index < 0) index = materials.push(material) - 1;
    return index;
  };

  const writtenMeshes = meshes.map(mesh => {
    let { positions, indices, normals, joints, weights } = mesh;
    if (!normals) {
      const split = withNormals(positions, indices);
      const follow = (values, Kind) =>
        values && Kind.from(split.source.flatMap(vertex => [...values.slice(vertex * 4, vertex * 4 + 4)]));
      ({ positions, normals, indices } = split);
      joints = follow(joints, Uint16Array);
      weights = follow(weights, Float32Array);
    }
    const attributes = {
      POSITION: accessor(mapped(positions, toGltfPoint), FLOAT, 'VEC3', { target: VERTICES, bounds: true }),
      NORMAL: accessor(mapped(normals, toGltfDirection), FLOAT, 'VEC3', { target: VERTICES }),
    };
    if (joints) {
      attributes.JOINTS_0 = accessor(Uint16Array.from(joints), UNSIGNED_SHORT, 'VEC4', { target: VERTICES });
      attributes.WEIGHTS_0 = accessor(Float32Array.from(weights), FLOAT, 'VEC4', { target: VERTICES });
    }
    const primitive = {
      attributes,
      indices: accessor(Uint32Array.from(indices), UNSIGNED_INT, 'SCALAR', { target: INDICES }),
      material: materialOf(mesh),
    };
    return { name: mesh.name, primitives: [primitive] };
  });

  const writtenNodes = nodes.map(node => ({
    name: node.name,
    ...(node.position ? { translation: toGltfPoint(node.position) } : {}),
    ...(node.rotation ? { rotation: toGltfTurn(node.rotation) } : {}),
    ...(node.children?.length ? { children: node.children } : {}),
    ...(node.mesh === undefined ? {} : { mesh: node.mesh }),
    ...(node.skin === undefined ? {} : { skin: node.skin }),
  }));

  const writtenSkins = skins.map(skin => ({
    joints: skin.joints,
    inverseBindMatrices: accessor(Float32Array.from(skin.bind.flatMap(matrix => inverseBind(matrix))), FLOAT, 'MAT4'),
  }));

  const writtenAnimations = animations
    .filter(animation => animation.tracks.length)
    .map(animation => {
      const samplers = [];
      const channels = animation.tracks.map(({ node, path, times, values, step }) => {
        const convert = path === 'rotation' ? toGltfTurn : toGltfPoint;
        samplers.push({
          input: accessor(Float32Array.from(times), FLOAT, 'SCALAR', { bounds: true }),
          output: accessor(Float32Array.from(values.flatMap(convert)), FLOAT, path === 'rotation' ? 'VEC4' : 'VEC3'),
          interpolation: step ? 'STEP' : 'LINEAR',
        });
        return { sampler: samplers.length - 1, target: { node, path } };
      });
      return { name: animation.name, samplers, channels };
    });

  const inside = new Set(nodes.flatMap(node => node.children ?? []));
  const json = {
    asset: { version: '2.0', generator: 'Örs CAD' },
    scene: 0,
    scenes: [{ nodes: roots ?? nodes.map((_, index) => index).filter(index => !inside.has(index)) }],
    nodes: writtenNodes,
    meshes: writtenMeshes,
    materials,
    ...(writtenSkins.length ? { skins: writtenSkins } : {}),
    ...(writtenAnimations.length ? { animations: writtenAnimations } : {}),
    accessors,
    bufferViews,
    buffers: [{ byteLength: offset }],
  };
  return pack(json, chunks, offset);
}

/** The inverse of a rigid matrix (turn and move only, no scale), given and returned column by column. */
function inverseBind(matrix) {
  const axes = [0, 1, 2].map(column => toGltfDirection(matrix.slice(column * 4, column * 4 + 3)));
  // The axes themselves are swapped as well: local y of the file is local z of ours
  const [x, y, z] = [axes[0], axes[2], axes[1].map(value => -value)];
  const move = toGltfPoint(matrix.slice(12, 15));
  const dot = axis => -(axis[0] * move[0] + axis[1] * move[1] + axis[2] * move[2]);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, dot(x), dot(y), dot(z), 1];
}

function pack(json, chunks, binaryLength) {
  const text = new TextEncoder().encode(JSON.stringify(json));
  const textLength = Math.ceil(text.length / 4) * 4;
  const total = 12 + 8 + textLength + 8 + binaryLength;
  const file = new Uint8Array(total).fill(0x20, 20, 20 + textLength);
  const view = new DataView(file.buffer);
  [0x46546c67, 2, total, textLength, 0x4e4f534a].forEach((value, index) => view.setUint32(index * 4, value, true));
  file.set(text, 20);
  let offset = 20 + textLength;
  view.setUint32(offset, binaryLength, true);
  view.setUint32(offset + 4, 0x004e4942, true);
  offset += 8;
  for (const chunk of chunks) {
    file.set(chunk, offset);
    offset += chunk.length;
  }
  return file;
}
