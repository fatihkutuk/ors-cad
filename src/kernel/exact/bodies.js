// Splits a mesh into its separate bodies: every closed skin on its own, and the hollow spaces with the body around them.

/** Six times the volume; negative for a skin that looks inwards, the wall of a hollow space. */
function signedVolume({ positions, indices }) {
  let sum = 0;
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(corner => pointOf(positions, indices[index + corner]));
    sum += triple(a, b, c);
  }
  return sum;
}

const pointOf = (positions, index) => [0, 1, 2].map(axis => positions[index * 3 + axis]);
const triple = (a, b, c) =>
  a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);

/** True when the skin goes all the way around the point: its triangles fill the whole view from there. */
function surrounds({ positions, indices }, point) {
  let view = 0;
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(corner =>
      pointOf(positions, indices[index + corner]).map((value, axis) => value - point[axis]),
    );
    const [x, y, z] = [a, b, c].map(side => Math.hypot(...side));
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    view += 2 * Math.atan2(triple(a, b, c), x * y * z + dot(a, b) * z + dot(b, c) * x + dot(c, a) * y);
  }
  return Math.abs(view) > 2 * Math.PI;
}

function skinsOf({ positions, indices }) {
  const parent = Int32Array.from({ length: positions.length / 3 }, (_, index) => index);
  const top = index => {
    while (parent[index] !== index) index = parent[index] = parent[parent[index]];
    return index;
  };
  for (let index = 0; index < indices.length; index += 3) {
    parent[top(indices[index + 1])] = top(indices[index]);
    parent[top(indices[index + 2])] = top(indices[index]);
  }
  const skins = new Map();
  for (let index = 0; index < indices.length; index += 3) {
    const key = top(indices[index]);
    if (!skins.has(key)) skins.set(key, []);
    skins.get(key).push(indices[index], indices[index + 1], indices[index + 2]);
  }
  return [...skins.values()].map(list => ({ positions, indices: Uint32Array.from(list) }));
}

/** Returns [{ outer, hollows: [mesh] }]. Hollow meshes are turned around, so each of them is a solid too. */
export function bodiesOf(mesh) {
  const skins = skinsOf(mesh).map(skin => ({ ...skin, size: signedVolume(skin) }));
  const bodies = skins
    .filter(({ size }) => size > 0)
    .sort((first, second) => first.size - second.size)
    .map(outer => ({ outer, hollows: [] }));
  for (const { positions, indices } of skins.filter(({ size }) => size < 0)) {
    const inside = pointOf(positions, indices[0]);
    // The smallest body around it: a ball can lie inside the hollow of a larger one
    const owner = bodies.find(({ outer }) => surrounds(outer, inside));
    if (!owner) throw new Error('hollow space outside every body');
    owner.hollows.push({ positions, indices: indices.slice().reverse() });
  }
  return bodies;
}
