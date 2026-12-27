// Line and arc geometry for sketches: intersection, distance, splitting.
// A piece is a line { a, b }, an arc { a, b, bulge, center, radius, start, sweep } or a full circle { center, radius, start, sweep }.
// bulge = tan(angle / 4); positive arcs run counter-clockwise from a to b.
const TURN = 2 * Math.PI;

export const round6 = v => Math.round(v * 1e6) / 1e6 || 0;
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const length = u => Math.hypot(u[0], u[1]);
export const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
export const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
export const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

export function arcInfo(a, b, bulge) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const q = (1 - bulge * bulge) / (4 * bulge);
  const center = [(a[0] + b[0]) / 2 - dy * q, (a[1] + b[1]) / 2 + dx * q];
  return {
    center,
    radius: (Math.hypot(dx, dy) * (1 + bulge * bulge)) / (4 * Math.abs(bulge)),
    start: Math.atan2(a[1] - center[1], a[0] - center[0]),
    sweep: 4 * Math.atan(bulge),
  };
}

export const makePiece = (a, b, bulge) => (bulge ? { a, b, bulge, ...arcInfo(a, b, bulge) } : { a, b });
export const makeCircle = (center, radius) => ({ center, radius, start: 0, sweep: TURN });
export const reversePiece = e => makePiece(e.b, e.a, e.bulge ? -e.bulge : 0);
export const pieceLength = e => (e.center ? Math.abs(e.sweep) * e.radius : distance(e.a, e.b));

// Point at parameter t (0 = start, 1 = end)
export function pointAt(e, t) {
  if (!e.center) return [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
  if (e.a && t <= 0) return [...e.a];
  if (e.a && t >= 1) return [...e.b];
  const angle = e.start + e.sweep * t;
  return [e.center[0] + e.radius * Math.cos(angle), e.center[1] + e.radius * Math.sin(angle)];
}

// Parameter of the point on the (extended) piece that is closest to p; may fall outside 0..1
export function paramOf(e, p) {
  if (!e.center) {
    const u = sub(e.b, e.a);
    const l2 = dot(u, u);
    return l2 ? dot(sub(p, e.a), u) / l2 : 0;
  }
  const size = Math.abs(e.sweep);
  let angle = (Math.atan2(p[1] - e.center[1], p[0] - e.center[0]) - e.start) * Math.sign(e.sweep);
  angle = ((angle % TURN) + TURN) % TURN;
  if (angle > size && angle - size > TURN - angle) angle -= TURN;
  return angle / size;
}

export function closestOn(e, p) {
  const t = Math.min(1, Math.max(0, paramOf(e, p)));
  const point = pointAt(e, t);
  return { t, point, distance: distance(p, point) };
}

// Unit travel direction at parameter t
export function directionAt(e, t) {
  if (e.center) {
    const angle = e.start + e.sweep * t;
    const s = Math.sign(e.sweep);
    return [-Math.sin(angle) * s, Math.cos(angle) * s];
  }
  const u = sub(e.b, e.a);
  const l = length(u) || 1;
  return [u[0] / l, u[1] / l];
}

export function slicePiece(e, t0, t1) {
  return makePiece(pointAt(e, t0), pointAt(e, t1), e.center ? Math.tan((e.sweep * (t1 - t0)) / 4) : 0);
}

// Intersections as [t on e, t on f, point]. Touching ends count; overlapping pieces only report their ends.
export function intersect(e, f, tolerance = 1e-5) {
  const found = [];
  const add = p => {
    const u = closestOn(e, p);
    const v = closestOn(f, p);
    if (u.distance > tolerance || v.distance > tolerance) return;
    if (!found.some(q => distance(q[2], p) < tolerance * 4)) found.push([u.t, v.t, p]);
  };
  for (const [x, y] of [
    [e, f],
    [f, e],
  ]) {
    if (x.a) for (const p of [x.a, x.b]) if (closestOn(y, p).distance < tolerance) add(p);
  }
  // A grazing contact gives one point, not two false ones
  const roots = h2 => (h2 > 1e-10 ? [Math.sqrt(h2), -Math.sqrt(h2)] : [0]);
  if (!e.center && !f.center) {
    const u = sub(e.b, e.a);
    const v = sub(f.b, f.a);
    const c = cross(u, v);
    if (Math.abs(c) > 1e-9 * length(u) * length(v)) add(pointAt(e, cross(sub(f.a, e.a), v) / c));
  } else if (e.center && f.center) {
    const w = sub(f.center, e.center);
    const d = length(w);
    if (d < 1e-9) return found;
    const x = (d * d + e.radius ** 2 - f.radius ** 2) / (2 * d);
    const h2 = e.radius ** 2 - x * x;
    if (h2 < -tolerance * e.radius) return found;
    const u = [w[0] / d, w[1] / d];
    for (const h of roots(h2)) add([e.center[0] + u[0] * x - u[1] * h, e.center[1] + u[1] * x + u[0] * h]);
  } else {
    const [line, arc] = e.center ? [f, e] : [e, f];
    const u = directionAt(line, 0);
    const w = sub(arc.center, line.a);
    const h2 = arc.radius ** 2 - cross(w, u) ** 2;
    if (h2 < -tolerance * arc.radius) return found;
    for (const h of roots(h2)) add([line.a[0] + u[0] * (dot(w, u) + h), line.a[1] + u[1] * (dot(w, u) + h)]);
  }
  return found;
}
