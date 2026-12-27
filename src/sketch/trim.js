// Trimming: removes the part of an edge between its two neighbouring crossings (or corners).
// What is left becomes open lines; fresh ends that meet another open line's end are joined, and a ring that closes becomes a closed shape.
import { closestOn, distance, intersect, reversePiece, round6, slicePiece } from './geometry.js';
import { isNumeric, nextShapeId, normalizeShape, outline } from './shapes.js';
import { refreshSides, remapConstraints } from './constraints.js';

const TOUCH = 1e-4;
const KEEPS_DIRECTION = ['horizontal', 'vertical', 'parallel', 'perpendicular'];
const key = JSON.stringify;

// The piece under point p: { shape index, edge index in the outline, from, to, piece }. null when nothing is within reach.
export function findTrim(shapes, p, reach) {
  let best = null;
  shapes.forEach((s, index) => {
    if (!isNumeric(s)) return;
    outline(s).pieces.forEach((e, edge) => {
      const near = closestOn(e, p);
      if (near.distance <= reach && (!best || near.distance < best.distance)) best = { index, edge, ...near };
    });
  });
  if (!best) return null;
  const target = outline(shapes[best.index]);
  const e = target.pieces[best.edge];
  const size = e.center ? Math.abs(e.sweep) * e.radius : distance(e.a, e.b);
  const cuts = [];
  shapes.forEach((s, index) => {
    if (!isNumeric(s)) return;
    outline(s).pieces.forEach((other, i) => {
      if (index === best.index && i === best.edge) return;
      for (const [t] of intersect(e, other, TOUCH / 2)) cuts.push(t);
    });
  });
  if (target.circle) {
    const sorted = cuts
      .map(t => t % 1)
      .sort((a, b) => a - b)
      .filter((t, i, l) => !i || (t - l[i - 1]) * size > TOUCH);
    // A circle needs two crossings to be split; otherwise it goes completely
    if (sorted.length < 2) return { index: best.index, edge: 0, from: 0, to: 1, whole: true, piece: e };
    let after = sorted.findIndex(t => t > best.t);
    if (after < 0) after = 0;
    const to = sorted[after];
    const from = sorted[(after + sorted.length - 1) % sorted.length];
    const span = to > from ? [from, to] : [from, to + 1];
    return { index: best.index, edge: 0, from: span[0], to: span[1], piece: slicePiece({ ...e, a: null }, ...span) };
  }
  const inner = cuts.filter(t => t * size > TOUCH && (1 - t) * size > TOUCH);
  const from = Math.max(0, ...inner.filter(t => t <= best.t));
  const to = Math.min(1, ...inner.filter(t => t > best.t));
  return { index: best.index, edge: best.edge, from, to, piece: slicePiece(e, from, to) };
}

// Points of an open or closed shape from connected pieces
export function piecesToPoints(pieces, closed) {
  const points = pieces.map(e => (e.bulge ? [...e.a.map(round6), Math.round(e.bulge * 1e9) / 1e9] : e.a.map(round6)));
  if (!closed) points.push(pieces.at(-1).b.map(round6));
  return points;
}

// Removes the part found by findTrim; returns { shapes, constraints }
export function trim(inputShapes, constraints, cut) {
  const shapes = inputShapes.map(normalizeShape);
  const shape = shapes[cut.index];
  const line = outline(shape);
  const flags = shape.hole ? { hole: true } : {};
  const chains = [];
  const whole = i => ({ piece: line.pieces[i], edge: line.edgeRefs[i], point: line.pointRefs[i], partial: false });
  const part = (i, t0, t1) => ({
    piece: slicePiece(line.pieces[i], t0, t1),
    edge: line.edgeRefs[i],
    point: t0 ? null : line.pointRefs[i],
    partial: true,
  });
  const n = line.pieces.length;
  if (line.circle) {
    if (!cut.whole)
      chains.push([
        {
          piece: slicePiece({ ...line.pieces[0], a: null }, cut.to, cut.from + 1),
          edge: 0,
          point: null,
          partial: true,
        },
      ]);
  } else {
    const before = cut.from > 0 ? [part(cut.edge, 0, cut.from)] : [];
    const after = cut.to < 1 ? [part(cut.edge, cut.to, 1)] : [];
    if (line.closed) {
      const rest = Array.from({ length: n - 1 }, (_, i) => whole((cut.edge + 1 + i) % n));
      chains.push([...after, ...rest, ...before]);
    } else {
      chains.push([...Array.from({ length: cut.edge }, (_, i) => whole(i)), ...before]);
      chains.push([...after, ...Array.from({ length: n - 1 - cut.edge }, (_, i) => whole(cut.edge + 1 + i))]);
    }
  }
  let nextId = nextShapeId(shapes);
  const moved = new Map();
  const secondHalves = new Map();
  const made = chains
    .filter(c => c.length)
    .map((chain, c) => {
      const id = c ? nextId++ : shape.id;
      chain.forEach((item, i) => {
        if (item.edge != null) {
          const entry = { ref: [id, 'edge', i], partial: item.partial, line: !item.piece.center };
          const name = key([shape.id, 'edge', item.edge]);
          if (moved.has(name)) secondHalves.set(name, entry);
          else moved.set(name, entry);
          if (item.piece.center) moved.set(key([shape.id, 'center', item.edge]), { ref: [id, 'center', i] });
        }
        if (item.point != null) moved.set(key([shape.id, 'point', item.point]), { ref: [id, 'point', i] });
      });
      const last = chain.at(-1);
      if (!last.partial || cut.from === 0) {
        const index = line.pieces.findIndex(e => e.a && distance(e.a, last.piece.b) < TOUCH);
        const point = index >= 0 ? line.pointRefs[index] : line.closed ? null : line.pointRefs[n];
        const name = key([shape.id, 'point', point]);
        if (point != null && !moved.has(name)) moved.set(name, { ref: [id, 'point', chain.length] });
      }
      return {
        type: 'polygon',
        n: piecesToPoints(
          chain.map(q => q.piece),
          false,
        ),
        isOpen: true,
        ...flags,
        ...(id == null ? {} : { id }),
      };
    });
  // The centre points of circles and slots live on as the centre of their arcs
  if (shape.type === 'circle') alias(moved, [shape.id, 'point', 0], [shape.id, 'center', 0]);
  if (shape.type === 'slot') {
    alias(moved, [shape.id, 'point', 0], [shape.id, 'center', 3]);
    alias(moved, [shape.id, 'point', 1], [shape.id, 'center', 1]);
  }
  const list = [...shapes.slice(0, cut.index), ...made, ...shapes.slice(cut.index + 1)];
  const kept = remapConstraints(constraints, r => (r[0] === shape.id ? moved.get(key(r)) || null : { ref: r }));
  // An edge cut in two: both halves keep its direction
  for (const c of constraints) {
    if (!KEEPS_DIRECTION.includes(c.type)) continue;
    const index = c.refs.findIndex(r => secondHalves.has(key(r)));
    if (index < 0) continue;
    const half = secondHalves.get(key(c.refs[index]));
    kept.push(
      ...remapConstraints([c], r => {
        if (r === c.refs[index]) return half;
        return r[0] === shape.id ? moved.get(key(r)) || null : { ref: r };
      }),
    );
  }
  const ends = cut.whole ? [] : [cut.piece.a, cut.piece.b];
  return joinEnds(list, kept, ends);
}

function alias(map, from, to) {
  const target = map.get(key(to));
  if (target) map.set(key(from), target);
}

// Joins open lines whose ends meet at the given points. Only unambiguous meetings (exactly two ends) are joined.
export function joinEnds(inputShapes, constraints, points) {
  let shapes = [...inputShapes];
  let list = constraints;
  for (const p of points) {
    const ends = [];
    shapes.forEach((s, index) => {
      if (s.type !== 'polygon' || !s.isOpen) return;
      if (distance(s.n[0], p) < TOUCH) ends.push({ index, start: true });
      if (distance(s.n.at(-1), p) < TOUCH) ends.push({ index, start: false });
    });
    if (ends.length !== 2) continue;
    const [first, second] = ends;
    const a = shapes[first.index];
    const b = shapes[second.index];
    if (first.index === second.index) {
      if (a.n.length < 3) continue;
      const last = a.n.length - 1;
      const { isOpen, ...rest } = a;
      shapes[first.index] = { ...rest, n: a.n.slice(0, -1) };
      list = remapConstraints(list, r =>
        r[0] === a.id && r[1] === 'point' && r[2] === last ? { ref: [a.id, 'point', 0] } : { ref: r },
      );
      continue;
    }
    // first runs into the joint, second runs away from it
    const flipFirst = first.start;
    const flipSecond = !second.start;
    const piecesA = outline(a).pieces;
    const piecesB = outline(b).pieces;
    const turned = (pieces, flip) => (flip ? pieces.map(reversePiece).reverse() : pieces);
    const na = piecesA.length;
    const nb = piecesB.length;
    const id = a.id ?? b.id;
    const place = (r, count, flip, shift) => {
      const i = r[1] === 'point' ? (flip ? count - r[2] : r[2]) : flip ? count - 1 - r[2] : r[2];
      return { ref: [id, r[1], i + shift], reversed: flip && r[1] === 'edge' };
    };
    list = remapConstraints(list, r => {
      if (a.id != null && r[0] === a.id) return place(r, na, flipFirst, 0);
      if (b.id != null && r[0] === b.id) return place(r, nb, flipSecond, na);
      return { ref: r };
    });
    const joined = {
      type: 'polygon',
      n: piecesToPoints([...turned(piecesA, flipFirst), ...turned(piecesB, flipSecond)], false),
      isOpen: true,
      ...(a.hole && b.hole ? { hole: true } : {}),
      ...(id == null ? {} : { id }),
    };
    shapes = shapes.map((s, i) => (i === first.index ? joined : s)).filter((_, i) => i !== second.index);
  }
  return { shapes, constraints: refreshSides(shapes, list) };
}
