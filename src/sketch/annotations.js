// Where relation marks and driving dimensions are drawn. DOM-free; `px` is the size of one screen pixel in millimetres.
import { cross, distance, dot, length, pieceLength, pointAt, sub } from './geometry.js';
import { shapeOfRef } from './picking.js';

const add = (p, u, d) => [p[0] + u[0] * d, p[1] + u[1] * d];
const unit = u => {
  const l = length(u) || 1;
  return [u[0] / l, u[1] / l];
};
const mean = points => points.reduce((a, p) => [a[0] + p[0] / points.length, a[1] + p[1] / points.length], [0, 0]);

function centreOfShape(shapes, id) {
  const s = shapes.find(q => q.id === id);
  if (!s) return [0, 0];
  return s.m || mean(s.n || [s.a, s.b]);
}

// Marks: one per referenced edge or point, side by side when they share a place
export function relationMarks(shapes, constraints, px) {
  const places = new Map();
  const marks = [];
  constraints.forEach((c, index) => {
    if (c.type === 'dimension') return;
    const refs = c.type === 'coincident' || c.type === 'midpoint' || c.type === 'concentric' ? [c.refs[0]] : c.refs;
    for (const ref of refs) {
      if (ref.length === 1 && refs.length > 1) continue;
      const target = shapeOfRef(shapes, ref);
      if (!target) continue;
      const place = JSON.stringify(ref);
      let at;
      let along = [1, 0];
      let out = [0.7, 0.7];
      if (target.point) {
        at = target.point;
      } else if (ref.length === 1) {
        at = ref[0] === 'xAxis' ? [60 * px, 0] : [0, 60 * px];
      } else {
        const e = target.piece;
        at = pointAt(e, e.a ? 0.5 : 0.125);
        const d = 1e-3;
        along = unit(sub(pointAt(e, (e.a ? 0.5 : 0.125) + d), pointAt(e, (e.a ? 0.5 : 0.125) - d)));
        out = [along[1], -along[0]];
        // Marks go to the inner side, dimensions to the outer one
        if (dot(out, sub(centreOfShape(shapes, ref[0]), at)) < 0) out = [-out[0], -out[1]];
      }
      if (!places.has(place)) places.set(place, []);
      places.get(place).push({ index, type: c.type, base: add(at, out, 15 * px), along });
    }
  });
  for (const row of places.values()) {
    row.forEach((m, i) =>
      marks.push({ index: m.index, type: m.type, at: add(m.base, m.along, (i - (row.length - 1) / 2) * 21 * px) }),
    );
  }
  return marks;
}

// Lines and label position of a driving dimension: { lines: [[a, b]], arrows: [[tip, direction]], arc?, label }
export function dimensionGraphic(shapes, c, px) {
  const targets = c.refs.map(r => shapeOfRef(shapes, r));
  if (targets.some(t => !t)) return null;
  const gap = 30 * px;
  const [first, second] = targets;
  const linear = (a, b, away) => {
    const u = unit(sub(b, a));
    let n = [u[1], -u[0]];
    if (dot(n, sub(mean([a, b]), away)) < 0) n = [-n[0], -n[1]];
    const p = add(a, n, gap);
    const q = add(b, n, gap);
    return {
      lines: [
        [add(a, n, 5 * px), add(p, n, 5 * px)],
        [add(b, n, 5 * px), add(q, n, 5 * px)],
        [p, q],
      ],
      arrows: [
        [p, [-u[0], -u[1]]],
        [q, u],
      ],
      label: mean([p, q]),
    };
  };
  if (c.measure === 'length') return linear(first.piece.a, first.piece.b, centreOfShape(shapes, c.refs[0][0]));
  if (c.measure === 'diameter' || c.measure === 'radius') {
    const { center, radius } = first.piece;
    const mid = c.measure === 'diameter' ? [Math.SQRT1_2, Math.SQRT1_2] : unit(sub(pointAt(first.piece, 0.5), center));
    const kind = add(center, mid, radius);
    const start = c.measure === 'diameter' ? add(center, mid, -radius) : center;
    const end = add(kind, mid, 26 * px);
    const arrows = [[kind, mid]];
    if (c.measure === 'diameter') arrows.push([start, [-mid[0], -mid[1]]]);
    return { lines: [[start, end]], arrows, label: add(end, mid, 14 * px) };
  }
  if (c.measure === 'angle') {
    const [e, f] = [first.piece, second.piece];
    const u = unit(sub(e.b, e.a));
    const v = unit(sub(f.b, f.a)).map(q => (c.flip ? -q : q));
    const k = cross(u, v);
    if (Math.abs(k) < 1e-6) return null;
    const apex = add(e.a, u, cross(sub(f.a, e.a), v) / k);
    // Of the two opposite openings show the one the edges really lie in
    const side = dot(sub(mean([e.a, e.b]), apex), u) + dot(sub(mean([f.a, f.b]), apex), v) < 0 ? -1 : 1;
    const from = [u[0] * side, u[1] * side];
    const to = [v[0] * side, v[1] * side];
    const reach = Math.max(26 * px, Math.min(60 * px, Math.min(pieceLength(e), pieceLength(f)) * 0.45));
    const start = Math.atan2(from[1], from[0]);
    const sweep = Math.atan2(cross(from, to), dot(from, to));
    const middle = [Math.cos(start + sweep / 2), Math.sin(start + sweep / 2)];
    return {
      lines: [],
      arrows: [],
      arc: { a: add(apex, from, reach), b: add(apex, to, reach), bulge: Math.tan(sweep / 4) },
      label: add(apex, middle, reach + 22 * px),
    };
  }
  // Distances: between points or centres, or perpendicular to a line
  const centre = t => t.point || t.piece.center || null;
  const [p, q] = [centre(first), centre(second)];
  if (p && q) return linear(p, q, add(mean([p, q]), unit([p[1] - q[1], q[0] - p[0]]), 1));
  const line = (p ? second : first).piece;
  const u = unit(sub(line.b, line.a));
  const from = p || q || pointAt(second.piece, 0.5);
  const foot = add(line.a, u, dot(sub(from, line.a), u));
  const direction = unit(sub(foot, from));
  const span = pieceLength(line);
  const beyond = dot(sub(foot, line.a), u);
  const lines = [[from, foot]];
  if (beyond < 0 || beyond > span) lines.push([beyond < 0 ? line.a : line.b, foot]);
  if (distance(from, foot) < 1e-9) return null;
  return {
    lines,
    arrows: [
      [foot, direction],
      [from, [-direction[0], -direction[1]]],
    ],
    label: mean([from, foot]),
  };
}
