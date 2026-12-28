// Turns a triangle mesh into flat faces: triangles that lie in one plane become one polygon with its holes.

const PLANE = 1 - 2e-7;

const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** mesh: { positions, indices }. Returns [{ normal, loops: [[point]], triangles }]; the first loop is the outer one. */
export function planarFaces({ positions, indices }) {
  const count = indices.length / 3;
  const point = index => [positions[index * 3], positions[index * 3 + 1], positions[index * 3 + 2]];
  const size = positions.length / 3;
  const key = (a, b) => a * size + b;
  const owner = new Map();
  const normals = [];
  for (let triangle = 0; triangle < count; triangle += 1) {
    const [a, b, c] = indices.subarray(triangle * 3, triangle * 3 + 3);
    const normal = cross(subtract(point(b), point(a)), subtract(point(c), point(a)));
    const length = Math.hypot(...normal);
    normals.push({ normal: normal.map(value => value / (length || 1)), area: length });
    owner.set(key(a, b), triangle).set(key(b, c), triangle).set(key(c, a), triangle);
  }
  const done = new Uint8Array(count);
  const order = [...normals.keys()].sort((first, second) => normals[second].area - normals[first].area);
  const faces = [];
  for (const seed of order) {
    if (done[seed]) continue;
    const { normal } = normals[seed];
    const origin = point(indices[seed * 3]);
    const group = [seed];
    done[seed] = 1;
    for (let index = 0; index < group.length; index += 1) {
      const corners = indices.subarray(group[index] * 3, group[index] * 3 + 3);
      for (let side = 0; side < 3; side += 1) {
        const other = owner.get(key(corners[(side + 1) % 3], corners[side]));
        if (other === undefined || done[other]) continue;
        const flat = [0, 1, 2].every(
          corner => Math.abs(dot(subtract(point(indices[other * 3 + corner]), origin), normal)) < 2e-5,
        );
        // A sliver has no reliable direction of its own; its corners in the plane are enough
        if (!flat || (normals[other].area > 1e-6 && dot(normals[other].normal, normal) < PLANE)) continue;
        done[other] = 1;
        group.push(other);
      }
    }
    faces.push({
      normal,
      loops: loopsOf(group, indices, key, point, normal),
      triangles: group.map(triangle => [0, 1, 2].map(corner => point(indices[triangle * 3 + corner]))),
    });
  }
  return faces;
}

function loopsOf(group, indices, key, point, normal) {
  const sides = new Set();
  for (const triangle of group) {
    const [a, b, c] = indices.subarray(triangle * 3, triangle * 3 + 3);
    sides.add(`${a}/${b}`).add(`${b}/${c}`).add(`${c}/${a}`);
  }
  const next = new Map();
  for (const side of sides) {
    const [a, b] = side.split('/');
    if (sides.has(`${b}/${a}`)) continue;
    if (!next.has(+a)) next.set(+a, []);
    next.get(+a).push(+b);
  }
  const loops = [];
  for (const start of [...next.keys()]) {
    while (next.get(start)?.length) {
      const loop = [start];
      let current = next.get(start).pop();
      while (current !== start && next.get(current)?.length) {
        // At a corner that two loops share the walk may close early: cut that loop off
        const seen = loop.indexOf(current);
        if (seen >= 0) loops.push(loop.splice(seen));
        loop.push(current);
        current = next.get(current).pop();
      }
      if (loop.length > 2) loops.push(loop);
    }
  }
  const area = loop => {
    let sum = [0, 0, 0];
    loop.forEach((corner, index) => {
      sum = sum.map((value, axis) => value + cross(point(corner), point(loop[(index + 1) % loop.length]))[axis]);
    });
    return dot(sum, normal);
  };
  return loops
    .map(loop => ({ points: loop.map(point), area: area(loop) }))
    .sort((first, second) => second.area - first.area)
    .map(loop => loop.points);
}
