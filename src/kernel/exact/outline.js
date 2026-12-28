// Finds the true arcs in a closed polygon. The CAD draws round corners as short lines; an exact solid needs the arc back.

const FLAT_TURN = (15 * Math.PI) / 180; // a corner that turns more is a real corner, not a piece of an arc
const FEWEST = 4; // lines in the shortest run that counts as an arc
const NEAR = 2e-5; // mm

function circleThrough([ax, ay], [bx, by], [cx, cy]) {
  const d = 2 * ((ax - cx) * (by - cy) - (bx - cx) * (ay - cy));
  if (Math.abs(d) < 1e-12) return null;
  const a = (ax - cx) * (ax + cx) + (ay - cy) * (ay + cy);
  const b = (bx - cx) * (bx + cx) + (by - cy) * (by + cy);
  const x = (a * (by - cy) - b * (ay - cy)) / d;
  const y = (b * (ax - cx) - a * (bx - cx)) / d;
  return { x, y, radius: Math.hypot(ax - x, ay - y) };
}

const turnAt = (before, point, after) => {
  const [ux, uy] = [point[0] - before[0], point[1] - before[1]];
  const [vx, vy] = [after[0] - point[0], after[1] - point[1]];
  return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
};

const chord = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Removes points that repeat and points in the middle of a straight line. */
export function clean(polygon) {
  let points = polygon.filter((point, index) => chord(point, polygon[(index + 1) % polygon.length]) > 1e-6);
  points = points.filter((point, index) => {
    const before = points[(index + points.length - 1) % points.length];
    const after = points[(index + 1) % points.length];
    return Math.abs(turnAt(before, point, after)) > 1e-7;
  });
  return points;
}

/**
 * polygon: [[x, y]]. Returns the edges in order:
 * { type: 'line', from, to } | { type: 'arc', from, middle, to } | one { type: 'circle', x, y, radius }.
 */
export function findArcs(polygon) {
  const points = clean(polygon);
  const count = points.length;
  if (count < 3) return [];
  const at = index => points[((index % count) + count) % count];
  // Lines index and index + 1 belong to one arc when they are equally long and all points lie on one circle
  const joins = points.map((_, index) => {
    const [a, b, c] = [at(index), at(index + 1), at(index + 2)];
    const turn = Math.abs(turnAt(a, b, c));
    const [first, second] = [chord(a, b), chord(b, c)];
    return turn < FLAT_TURN && Math.abs(first - second) < 1e-3 * first ? circleThrough(a, b, c) : null;
  });
  const same = (p, q) => {
    if (!p || !q) return false;
    const allowed = Math.max(NEAR, p.radius * 2e-5);
    return Math.hypot(p.x - q.x, p.y - q.y) < allowed * 8 && Math.abs(p.radius - q.radius) < allowed * 8;
  };
  const breaks = joins.map((circle, index) => !same(circle, joins[(index + 1) % count]));
  if (!breaks.includes(true)) {
    const x = points.reduce((sum, point) => sum + point[0], 0) / count;
    const y = points.reduce((sum, point) => sum + point[1], 0) / count;
    return [{ type: 'circle', x, y, radius: chord([x, y], points[0]) }];
  }
  const edges = [];
  const start = breaks.indexOf(true) + 1;
  let index = start;
  while (index < start + count) {
    let last = index; // the last line of the run that starts here
    if (joins[index % count]) {
      last = index + 1;
      while (last < start + count - 1 && !breaks[(last - 1) % count]) last += 1;
    }
    const lines = last - index + 1;
    if (lines >= FEWEST) {
      edges.push({ type: 'arc', from: at(index), middle: at(index + (lines >> 1)), to: at(last + 1) });
      index = last + 1;
    } else {
      edges.push({ type: 'line', from: at(index), to: at(index + 1) });
      index += 1;
    }
  }
  return edges;
}
