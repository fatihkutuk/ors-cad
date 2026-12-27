// Common view of sketch shapes for constraints, trimming and offsetting.
// References: [id, 'point', i] · [id, 'edge', i] (line, arc or full circle) · [id, 'center', i] (arc centre) · ['origin'] · ['xAxis'] · ['yAxis'].
// Rectangles: edges are bottom, right, top, left; corners run counter-clockwise from the lower left one.
// Slots: edge 0 and 2 are the straight sides, 1 is the arc around b, 3 the arc around a; points are the two centres.
// Regular polygons: point 0 is the centre, 1..k are the corners.
import { makeCircle, makePiece, sub, length } from './geometry.js';

const DEG = Math.PI / 180;

// A rectangle always stores its lower left corner first, so its references stay meaningful
export function normalizeShape(s) {
  if (s.type !== 'rect') return s;
  const { a, b } = s;
  if (a[0] <= b[0] && a[1] <= b[1]) return s;
  return { ...s, a: [Math.min(a[0], b[0]), Math.min(a[1], b[1])], b: [Math.max(a[0], b[0]), Math.max(a[1], b[1])] };
}

export function edgeCount(s) {
  if (s.type === 'polygon') return s.n.length - (s.isOpen ? 1 : 0);
  if (s.type === 'regular') return s.k;
  return s.type === 'circle' ? 1 : 4;
}

export function pointCount(s) {
  if (s.type === 'polygon') return s.n.length;
  if (s.type === 'rect') return 4;
  if (s.type === 'regular') return s.k + 1;
  return s.type === 'slot' ? 2 : 1;
}

// Shapes sized by a formula cannot take part in constraints
export const isNumeric = s => s.r === undefined || (typeof s.r === 'number' && Number.isFinite(s.r));

export function nextShapeId(shapes) {
  return shapes.reduce((max, s) => (typeof s.id === 'number' ? Math.max(max, s.id) : max), 0) + 1;
}

// Outline of a shape as connected pieces. edgeRefs / pointRefs give the reference index of each piece and of its start point (null: none).
export function outline(shape) {
  const s = normalizeShape(shape);
  if (s.type === 'circle')
    return { closed: true, circle: true, pieces: [makeCircle(s.m, s.r)], edgeRefs: [0], pointRefs: [null] };
  let points;
  let edgeRefs = null;
  let pointRefs = null;
  if (s.type === 'polygon') {
    points = s.n;
  } else if (s.type === 'regular') {
    points = Array.from({ length: s.k }, (_, i) => {
      const angle = (s.angle || 0) * DEG + (i / s.k) * 2 * Math.PI;
      return [s.m[0] + s.r * Math.cos(angle), s.m[1] + s.r * Math.sin(angle)];
    });
    pointRefs = points.map((_, i) => i + 1);
  } else if (s.type === 'slot') {
    const u = sub(s.b, s.a);
    const l = length(u) || 1;
    const n = [(u[1] / l) * s.r, (-u[0] / l) * s.r];
    points = [
      [s.a[0] + n[0], s.a[1] + n[1]],
      [s.b[0] + n[0], s.b[1] + n[1], 1],
      [s.b[0] - n[0], s.b[1] - n[1]],
      [s.a[0] - n[0], s.a[1] - n[1], 1],
    ];
    pointRefs = points.map(() => null);
  } else {
    const [x0, y0, x1, y1] = [...s.a, ...s.b];
    const r = Math.min(s.yr || 0, (x1 - x0) / 2, (y1 - y0) / 2);
    if (r > 0.01) {
      const k = Math.tan(22.5 * DEG);
      points = [
        [x0 + r, y0],
        [x1 - r, y0, k],
        [x1, y0 + r],
        [x1, y1 - r, k],
        [x1 - r, y1],
        [x0 + r, y1, k],
        [x0, y1 - r],
        [x0, y0 + r, k],
      ];
      edgeRefs = points.map((_, i) => (i % 2 ? null : i / 2));
      pointRefs = points.map(() => null);
    } else {
      points = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ];
    }
  }
  const count = points.length - (s.isOpen ? 1 : 0);
  const pieces = Array.from({ length: count }, (_, i) => {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    return makePiece([p[0], p[1]], [q[0], q[1]], p[2]);
  });
  return {
    closed: !s.isOpen,
    pieces,
    edgeRefs: edgeRefs || pieces.map((_, i) => i),
    pointRefs: pointRefs || points.map((_, i) => i),
  };
}
