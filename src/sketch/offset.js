// Offsetting: a parallel copy of a shape at distance d. Closed shapes grow for d > 0; open lines move to the right of their direction.
// Lines and arcs stay lines and arcs. The raw parallel curve is split where it crosses itself and every part that comes
// closer than |d| to the original is thrown away, so narrow places vanish or split into several shapes correctly.
import {
  closestOn,
  cross,
  directionAt,
  distance,
  dot,
  intersect,
  makePiece,
  pieceLength,
  pointAt,
  reversePiece,
  round6,
  slicePiece,
} from './geometry.js';
import { normalizeShape, outline } from './shapes.js';
import { piecesToPoints } from './trim.js';

const MITER_LIMIT = 4;
const JOIN = 1e-4;

const rightOf = u => [u[1], -u[0]];
const shift = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d];

function signedArea(pieces) {
  let area = 0;
  for (const e of pieces) {
    area += cross(e.a, e.b) / 2;
    if (e.center) area += (e.radius ** 2 * (e.sweep - Math.sin(e.sweep))) / 2;
  }
  return area;
}

const distanceTo = (pieces, p) => pieces.reduce((min, e) => Math.min(min, closestOn(e, p).distance), Infinity);

// Winding test on the outline with its arcs sampled finely
function isInside(polygon, p) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = [polygon[i], polygon[j]];
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

const samplePieces = pieces =>
  pieces.flatMap(e => {
    const steps = e.center ? Math.max(4, Math.ceil(Math.abs(e.sweep) / 0.03)) : 1;
    return Array.from({ length: steps }, (_, i) => pointAt(e, i / steps));
  });

// Parallel curve before clean-up
function rawOffset(pieces, closed, d, round) {
  const moved = pieces.map(e => {
    const a = shift(e.a, rightOf(directionAt(e, 0)), d);
    const b = shift(e.b, rightOf(directionAt(e, 1)), d);
    // An arc whose radius would vanish leaves only a connector, which the clean-up removes
    const radius = e.center ? e.radius + Math.sign(e.sweep) * d : 1;
    return { a, b, piece: radius > 1e-6 ? makePiece(a, b, e.bulge) : distance(a, b) > 1e-7 ? makePiece(a, b) : null };
  });
  const out = [];
  moved.forEach((m, i) => {
    if (m.piece) out.push(m.piece);
    if (!closed && i === moved.length - 1) return;
    const next = moved[(i + 1) % moved.length];
    if (distance(m.b, next.a) < 1e-7) return;
    const corner = pieces[i].b;
    const u = directionAt(pieces[i], 1);
    const v = directionAt(pieces[(i + 1) % pieces.length], 0);
    const turn = Math.atan2(cross(u, v), dot(u, v));
    if (turn * d <= 0 && Math.abs(turn) < Math.PI - 1e-9) {
      out.push(makePiece(m.b, next.a));
      return;
    }
    const n1 = rightOf(u);
    const n2 = rightOf(v);
    const c = 1 + dot(n1, n2);
    if (round || c < 2 / MITER_LIMIT ** 2) {
      out.push(makePiece(m.b, next.a, Math.tan((Math.abs(turn) * Math.sign(d)) / 4)));
      return;
    }
    const kind = [corner[0] + ((n1[0] + n2[0]) * d) / c, corner[1] + ((n1[1] + n2[1]) * d) / c];
    out.push(makePiece(m.b, kind), makePiece(kind, next.a));
  });
  return out.filter(e => pieceLength(e) > 1e-7);
}

// Consecutive pieces on the same line or circle become one
function mergePieces(pieces, closed) {
  const list = [...pieces];
  const tryMerge = (e, f) => {
    if (!e.center && !f.center)
      return Math.abs(cross(directionAt(e, 0), directionAt(f, 0))) < 1e-7 &&
        dot(directionAt(e, 0), directionAt(f, 0)) > 0
        ? makePiece(e.a, f.b)
        : null;
    if (!e.center || !f.center || Math.sign(e.sweep) !== Math.sign(f.sweep)) return null;
    if (distance(e.center, f.center) > 1e-5 || Math.abs(e.radius - f.radius) > 1e-5 || Math.abs(e.sweep + f.sweep) > 6)
      return null;
    return makePiece(e.a, f.b, Math.tan((e.sweep + f.sweep) / 4));
  };
  for (let i = 0; i < list.length - (closed ? 0 : 1) && list.length > 1;) {
    const j = (i + 1) % list.length;
    const merged = tryMerge(list[i], list[j]);
    if (!merged) {
      i++;
      continue;
    }
    list[i] = merged;
    list.splice(j, 1);
    if (j < i) i--;
  }
  return list;
}

function offsetOutline(pieces, closed, d, round) {
  const raw = rawOffset(pieces, closed, d, round);
  const polygon = closed ? samplePieces(pieces) : null;
  const parts = [];
  raw.forEach((e, i) => {
    const cuts = [0, 1];
    raw.forEach((f, j) => {
      if (i !== j) for (const [t] of intersect(e, f)) cuts.push(t);
    });
    cuts.sort((a, b) => a - b);
    const size = pieceLength(e);
    for (let k = 1; k < cuts.length; k++) {
      if ((cuts[k] - cuts[k - 1]) * size < 1e-6) continue;
      const part = slicePiece(e, cuts[k - 1], cuts[k]);
      const probe = pointAt(part, 0.5);
      if (distanceTo(pieces, probe) < Math.abs(d) - 1e-5) continue;
      if (closed && isInside(polygon, probe) !== d < 0) continue;
      parts.push(part);
    }
  });
  // Walk along the surviving parts
  const chains = [];
  const free = new Set(parts);
  const startOf = closed ? [] : parts.filter(e => !parts.some(f => f !== e && distance(f.b, e.a) < JOIN));
  for (const first of [...startOf, ...parts]) {
    if (!free.delete(first)) continue;
    const chain = [first];
    let ring = false;
    for (;;) {
      const end = chain.at(-1).b;
      if (chain.length > 1 && distance(end, chain[0].a) < JOIN) {
        ring = true;
        break;
      }
      const next = [...free].find(e => distance(e.a, end) < JOIN);
      if (!next) break;
      free.delete(next);
      chain.push(next);
    }
    if (closed && (!ring || Math.abs(signedArea(chain)) < 1e-4)) continue;
    chains.push({ pieces: mergePieces(chain, ring), ring });
  }
  return chains;
}

// True when pieces meet anywhere other than at their shared corners
function crossesItself(pieces, closed) {
  return pieces.some((e, i) =>
    pieces.some((f, j) => {
      if (j <= i) return false;
      const corners = [];
      if (j === i + 1) corners.push(e.b);
      if (closed && i === 0 && j === pieces.length - 1) corners.push(e.a);
      return intersect(e, f).some(([, , p]) => !corners.some(c => distance(c, p) < JOIN));
    }),
  );
}

// Returns the offset shapes (without ids). Throws when nothing is left.
export function offsetShape(inputShape, d, { round = false } = {}) {
  const s = normalizeShape(inputShape);
  const flags = s.hole ? { hole: true } : {};
  const none = () => new Error('Bu kadar içeri ötelenemez, şekil yok oluyor');
  if (!d) throw new Error('Mesafe sıfır olamaz');
  if (s.type === 'circle' || s.type === 'slot') {
    if (s.r + d <= 0.01) throw none();
    const { id, ...rest } = structuredClone(s);
    return [{ ...rest, r: round6(s.r + d) }];
  }
  if (s.type === 'rect') {
    const corner = s.yr ? Math.max(0, s.yr + d) : round && d > 0 ? d : 0;
    const a = [round6(s.a[0] - d), round6(s.a[1] - d)];
    const b = [round6(s.b[0] + d), round6(s.b[1] + d)];
    if (b[0] - a[0] <= 0.01 || b[1] - a[1] <= 0.01) throw none();
    return [{ type: 'rect', a, b, ...(corner ? { yr: round6(corner) } : {}), ...flags }];
  }
  if (s.type === 'regular' && !(round && d > 0)) {
    const r = s.r + d / Math.cos(Math.PI / s.k);
    if (r <= 0.01) throw none();
    const { id, ...rest } = structuredClone(s);
    return [{ ...rest, r: round6(r) }];
  }
  const line = outline(s);
  let { pieces } = line;
  if (line.closed && signedArea(pieces) < 0) pieces = pieces.map(reversePiece).reverse();
  if (crossesItself(pieces, line.closed)) throw new Error('Kendini kesen çizgi ötelenemez. Önce kırp');
  const chains = offsetOutline(pieces, line.closed, d, round);
  if (!chains.length) throw none();
  return chains.map(c => ({
    type: 'polygon',
    n: piecesToPoints(c.pieces, c.ring),
    ...(c.ring ? {} : { isOpen: true }),
    ...flags,
  }));
}

// Signed distance for a mouse position: the side the pointer is on decides the direction
export function offsetDistance(shape, p) {
  const line = outline(shape);
  const near = line.pieces.map(e => ({ e, ...closestOn(e, p) })).reduce((a, b) => (b.distance < a.distance ? b : a));
  if (line.closed) return near.distance * (isInside(samplePieces(line.pieces), p) ? -1 : 1);
  const u = directionAt(near.e, near.t);
  return near.distance * (cross(u, [p[0] - near.point[0], p[1] - near.point[1]]) < 0 ? 1 : -1);
}
