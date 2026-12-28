// Checks shared by the animation tests: is a mesh closed, and how far does skin move.

/** Edges that do not lie between exactly two triangles that turn the same way. */
export function openEdges(indices) {
  const edges = new Map();
  for (let corner = 0; corner < indices.length; corner += 3)
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [2, 0],
    ]) {
      const key = `${indices[corner + a]},${indices[corner + b]}`;
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
  let open = 0;
  for (const [key, count] of edges) {
    const [a, b] = key.split(',');
    if (count !== 1 || edges.get(`${b},${a}`) !== 1) open += 1;
  }
  return open;
}

export function volumeOf(positions, indices) {
  let volume = 0;
  const at = index => [positions[index * 3], positions[index * 3 + 1], positions[index * 3 + 2]];
  for (let corner = 0; corner < indices.length; corner += 3) {
    const [a, b, c] = [at(indices[corner]), at(indices[corner + 1]), at(indices[corner + 2])];
    volume +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return volume / 6;
}

/** The largest and smallest value along one axis. */
export function reachOf(meshes, axis) {
  let [low, high] = [Infinity, -Infinity];
  for (const { positions } of meshes)
    for (let at = axis; at < positions.length; at += 3) {
      low = Math.min(low, positions[at]);
      high = Math.max(high, positions[at]);
    }
  return [low, high];
}

/** Every vertex: the shares of its bones as { boneId: share }. */
export function sharesOf(mesh, skeleton) {
  return Array.from({ length: mesh.positions.length / 3 }, (_, vertex) => {
    const shares = {};
    for (let slot = 0; slot < 4; slot += 1) {
      const weight = mesh.weights[vertex * 4 + slot];
      if (weight > 0) shares[skeleton.bones[mesh.joints[vertex * 4 + slot]].id] = weight;
    }
    return shares;
  });
}
