// Finds what is under the pointer: points, edges, the origin and the axes. DOM-free.
import { closestOn, distance, makeCircle, makePiece } from './geometry.js';
import { edgeCount, isNumeric, outline, pointCount } from './shapes.js';
import { readRef, refKind } from './constraints.js';

// The nearest reference of an allowed kind ('point', 'line', 'arc'); points win over edges, edges over axes
export function pickRef(shapes, p, reach, kinds, exclude = []) {
  const taken = new Set(exclude.map(r => JSON.stringify(r)));
  const isAllowed = ref => !taken.has(JSON.stringify(ref)) && kinds.includes(refKind(shapes, ref));
  const nearest = candidates => {
    let best = null;
    for (const [ref, d] of candidates) if (d <= reach && (!best || d < best[1]) && isAllowed(ref)) best = [ref, d];
    return best?.[0] || null;
  };
  const points = [];
  const edges = [];
  for (const s of shapes) {
    if (!isNumeric(s)) continue;
    if (kinds.includes('point')) {
      for (let i = 0; i < pointCount(s); i++)
        points.push([[s.id, 'point', i], distance(readRef(shapes, [s.id, 'point', i]), p)]);
      if (s.type === 'polygon') {
        for (let i = 0; i < edgeCount(s); i++)
          if (s.n[i][2]) points.push([[s.id, 'center', i], distance(readRef(shapes, [s.id, 'center', i]), p)]);
      }
    }
    const line = outline(s);
    line.pieces.forEach((e, i) => {
      if (line.edgeRefs[i] !== null) edges.push([[s.id, 'edge', line.edgeRefs[i]], closestOn(e, p).distance]);
    });
  }
  const origin = [[['origin'], Math.hypot(...p)]];
  const axes = [
    [['xAxis'], Math.abs(p[1])],
    [['yAxis'], Math.abs(p[0])],
  ];
  return nearest([...points, ...origin]) || nearest(edges) || nearest(axes);
}

// A reference as something drawable: { point } or { piece }; axes are drawn `extent` long
export function shapeOfRef(shapes, ref, extent = 1000) {
  const kind = refKind(shapes, ref);
  if (!kind) return null;
  if (ref[0] === 'xAxis') return { piece: makePiece([-extent, 0], [extent, 0]) };
  if (ref[0] === 'yAxis') return { piece: makePiece([0, -extent], [0, extent]) };
  const value = readRef(shapes, ref);
  if (kind === 'point') return { point: value };
  if (value.a) return { piece: makePiece(value.a, value.b, value.bulge) };
  const line = outline(shapes.find(s => s.id === ref[0]));
  return { piece: line.pieces[line.edgeRefs.indexOf(ref[2])] || makeCircle(value.center, value.radius) };
}
