// Distance from points to a triangle mesh, with a box tree so thousands of points stay fast.

const LEAF = 6;

/** mesh: { positions, indices }. Returns far(x, y, z): distance to the nearest triangle. */
export function distanceTo({ positions, indices }) {
  const count = indices.length / 3;
  const corner = (triangle, which) => {
    const at = indices[triangle * 3 + which] * 3;
    return [positions[at], positions[at + 1], positions[at + 2]];
  };
  const boxes = Array.from({ length: count }, (_, triangle) => {
    const points = [0, 1, 2].map(which => corner(triangle, which));
    return {
      min: [0, 1, 2].map(axis => Math.min(...points.map(point => point[axis]))),
      max: [0, 1, 2].map(axis => Math.max(...points.map(point => point[axis]))),
    };
  });
  const grow = list => {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const triangle of list)
      for (let axis = 0; axis < 3; axis += 1) {
        min[axis] = Math.min(min[axis], boxes[triangle].min[axis]);
        max[axis] = Math.max(max[axis], boxes[triangle].max[axis]);
      }
    return { min, max };
  };
  const split = list => {
    const { min, max } = grow(list);
    if (list.length <= LEAF) return { min, max, list };
    const sizes = [0, 1, 2].map(axis => max[axis] - min[axis]);
    const axis = sizes.indexOf(Math.max(...sizes));
    const middle = triangle => boxes[triangle].min[axis] + boxes[triangle].max[axis];
    list.sort((a, b) => middle(a) - middle(b));
    const half = list.length >> 1;
    return { min, max, sides: [split(list.slice(0, half)), split(list.slice(half))] };
  };
  const root = split([...Array(count).keys()]);
  const toBox = ({ min, max }, point) =>
    Math.hypot(...point.map((value, axis) => Math.max(min[axis] - value, 0, value - max[axis])));

  return function far(point) {
    let nearest = Infinity;
    const visit = node => {
      if (toBox(node, point) >= nearest) return;
      if (node.list) {
        for (const triangle of node.list)
          nearest = Math.min(nearest, toTriangle(point, corner(triangle, 0), corner(triangle, 1), corner(triangle, 2)));
        return;
      }
      const [first, second] = node.sides;
      const swap = toBox(second, point) < toBox(first, point);
      visit(swap ? second : first);
      visit(swap ? first : second);
    };
    visit(root);
    return nearest;
  };
}

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Closest point on a triangle, by the region the point falls in (Ericson, Real-Time Collision Detection, 5.1.5)
function toTriangle(p, a, b, c) {
  const [ab, ac, ap] = [minus(b, a), minus(c, a), minus(p, a)];
  const at = (u, v) => Math.hypot(...ap.map((value, axis) => value - u * ab[axis] - v * ac[axis]));
  const [d1, d2] = [dot(ab, ap), dot(ac, ap)];
  if (d1 <= 0 && d2 <= 0) return at(0, 0);
  const bp = minus(p, b);
  const [d3, d4] = [dot(ab, bp), dot(ac, bp)];
  if (d3 >= 0 && d4 <= d3) return at(1, 0);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3 || 1), 0);
  const cp = minus(p, c);
  const [d5, d6] = [dot(ab, cp), dot(ac, cp)];
  if (d6 >= 0 && d5 <= d6) return at(0, 1);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6 || 1));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const along = (d4 - d3) / (d4 - d3 + (d5 - d6) || 1);
    return at(1 - along, along);
  }
  const sum = va + vb + vc;
  return at(vb / sum, vc / sum);
}

/** Largest distance found from the corners and middles of `from` to the surface of `to`. */
export function largestGap(from, to, samples = 1500) {
  const far = distanceTo(to);
  const { positions, indices } = from;
  let most = 0;
  const cornerStep = Math.max(1, Math.ceil(positions.length / 3 / samples));
  for (let vertex = 0; vertex < positions.length / 3; vertex += cornerStep)
    most = Math.max(most, far([positions[vertex * 3], positions[vertex * 3 + 1], positions[vertex * 3 + 2]]));
  const middleStep = Math.max(1, Math.ceil(indices.length / 3 / samples));
  for (let triangle = 0; triangle < indices.length / 3; triangle += middleStep) {
    const corners = [0, 1, 2].map(which => indices[triangle * 3 + which] * 3);
    most = Math.max(most, far([0, 1, 2].map(axis => corners.reduce((sum, at) => sum + positions[at + axis], 0) / 3)));
  }
  return most;
}
