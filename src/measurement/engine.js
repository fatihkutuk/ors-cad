// Ölçme hesapları: yakalanacak noktalar, iki seçimin ilişkisi, iki gövde arasındaki en kısa aralık. DOM'suz.
import {
  findFace,
  subtractVec as subtract3,
  dotVec as dot3,
  crossVec as cross3,
  unitVec as unit3,
  lengthVec as len,
} from '../kernel/topology.js';
import { circles } from '../fasteners/engine.js';
const add = (a, d, t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t],
  fitName = t => Math.max(0, Math.min(1, t));
// Gövdenin ölçülecek yerleri: köşeler, düz kenarların ortası, daire merkezleri, kenar zincirleri
export function places(T) {
  const cornerRadius = new Map(),
    middle = [],
    edge = [],
    D = circles(T),
    centre = [];
  for (const d of D)
    if (!centre.some(m => len(subtract3(m.p, d.c)) < 1e-3 && Math.abs(m.r - d.r) < 1e-2))
      centre.push({ p: d.c, r: d.r, n: d.n });
  for (const z of T.chain) {
    const P = z.point.map(i => T.P[i]);
    let long = 0;
    for (let i = 1; i < P.length; i++) long += len(subtract3(P[i], P[i - 1]));
    const flat = !z.closed && long - len(subtract3(P.at(-1), P[0])) < 1e-3 * long;
    const o = z.closed && D.find(d => P.every(q => Math.abs(len(subtract3(q, d.c)) - d.r) < d.r * 0.01 + 0.02));
    edge.push({
      P,
      long,
      flat,
      ...(flat ? { direction: unit3(subtract3(P.at(-1), P[0])) } : {}),
      ...(o ? { c: o.c, r: o.r, n: o.n } : {}),
    });
    if (!z.closed) for (const i of [z.point[0], z.point.at(-1)]) cornerRadius.set(i, T.P[i]);
    if (flat && long > 0.5) middle.push(add(P[0], subtract3(P.at(-1), P[0]), 0.5));
  }
  return { cornerRadius: [...cornerRadius.values()], middle, centre, edge };
}
// Tıklanan yüz düz mü: komşusuna yumuşak dönen yüz kavislidir
export function isFlat(T, p, n) {
  const y = findFace(T, p, n);
  if (!y) return false;
  const inner = new Set(y.triangle);
  return !y.triangle.some(t => {
    const u = T.U[t];
    return [
      [0, 1],
      [1, 2],
      [2, 0],
    ].some(([i, j]) => {
      const o = T.half.get(T.mainKey(u[j], u[i]));
      return o !== undefined && !inner.has(o) && dot3(T.N[o], y.n) > 0.9;
    });
  });
}
// İki seçim arasında ne okunur. Seçim: { tur, p, n?, yon?, r?, c? }
export function relation(a, b) {
  const d = subtract3(b.p, a.p),
    s = { far: len(d), d: d.map(Math.abs) },
    yz = q => !!q.n && (q.type === 'face' || q.type === 'plate');
  if (yz(a) && yz(b)) {
    const c = Math.abs(dot3(a.n, b.n));
    if (c > 0.99999) s.upright = Math.abs(dot3(d, a.n));
    else s.angle = (Math.acos(Math.min(1, c)) * 180) / Math.PI;
  } else if (a.direction && b.direction) {
    const c = Math.abs(dot3(a.direction, b.direction));
    if (c > 0.99999) s.upright = len(cross3(d, a.direction));
    else s.angle = (Math.acos(Math.min(1, c)) * 180) / Math.PI;
  } else if (yz(a) !== yz(b)) s.upright = Math.abs(dot3(d, (yz(a) ? a : b).n));
  if (a.c && b.c) s.centre = len(subtract3(b.c, a.c));
  return s;
}

// --- iki gövde arasındaki en kısa aralık: kutu ağacıyla
function tree({ v, u }) {
  const n = u.length / 3,
    order = Uint32Array.from({ length: n }, (_, i) => i),
    middle = new Float64Array(n * 3);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 3; j++)
      middle[i * 3 + j] = (v[u[i * 3] * 3 + j] + v[u[i * 3 + 1] * 3 + j] + v[u[i * 3 + 2] * 3 + j]) / 3;
  const build = (a, b) => {
    const k = [1e18, 1e18, 1e18, -1e18, -1e18, -1e18];
    for (let i = a; i < b; i++)
      for (let c = 0; c < 3; c++)
        for (let j = 0; j < 3; j++) {
          const q = v[u[order[i] * 3 + c] * 3 + j];
          if (q < k[j]) k[j] = q;
          if (q > k[j + 3]) k[j + 3] = q;
        }
    if (b - a <= 4) return { k, a, b };
    let e = 0;
    for (const j of [1, 2]) if (k[j + 3] - k[j] > k[e + 3] - k[e]) e = j;
    const o = (a + b) >> 1;
    order.subarray(a, b).sort((x, y) => middle[x * 3 + e] - middle[y * 3 + e]);
    return { k, a, b, left: build(a, o), right: build(o, b) };
  };
  return {
    root: build(0, n),
    end: i =>
      [0, 1, 2].map(c => {
        const q = u[order[i] * 3 + c] * 3;
        return [v[q], v[q + 1], v[q + 2]];
      }),
  };
}
const boxDistance = (a, b) => {
  let t = 0;
  for (let j = 0; j < 3; j++) {
    const d = Math.max(0, a[j] - b[j + 3], b[j] - a[j + 3]);
    t += d * d;
  }
  return t;
};
function pointTriangle(p, [a, b, c]) {
  const n = cross3(subtract3(b, a), subtract3(c, a)),
    nn = dot3(n, n);
  if (nn > 1e-18) {
    const q = add(p, n, -dot3(subtract3(p, a), n) / nn);
    if (
      [
        [a, b],
        [b, c],
        [c, a],
      ].every(([x, y]) => dot3(cross3(subtract3(y, x), subtract3(q, x)), n) >= 0)
    )
      return q;
  }
  let wide = null,
    e = 1e18;
  for (const [x, y] of [
    [a, b],
    [b, c],
    [c, a],
  ]) {
    const d = subtract3(y, x),
      q = add(x, d, fitName(dot3(subtract3(p, x), d) / (dot3(d, d) || 1))),
      t = dot3(subtract3(p, q), subtract3(p, q));
    if (t < e) {
      e = t;
      wide = q;
    }
  }
  return wide;
}
function lineLine(p, q, r, s) {
  const d1 = subtract3(q, p),
    d2 = subtract3(s, r),
    w = subtract3(p, r),
    a = dot3(d1, d1) || 1e-18,
    e = dot3(d2, d2) || 1e-18,
    f = dot3(d2, w),
    c = dot3(d1, w),
    b = dot3(d1, d2),
    allowance = a * e - b * b;
  let x = allowance > 1e-12 * a * e ? fitName((b * f - c * e) / allowance) : 0,
    y = (b * x + f) / e;
  if (y < 0) {
    y = 0;
    x = fitName(-c / a);
  } else if (y > 1) {
    y = 1;
    x = fitName((b - c) / a);
  }
  return [add(p, d1, x), add(r, d2, y)];
}
function pierced([a, b], [x, y, z]) {
  const n = cross3(subtract3(y, x), subtract3(z, x)),
    d = subtract3(b, a),
    k = dot3(n, d);
  if (Math.abs(k) < 1e-12) return null;
  const t = dot3(subtract3(x, a), n) / k;
  if (t < 0 || t > 1) return null;
  const q = add(a, d, t);
  return [
    [x, y],
    [y, z],
    [z, x],
  ].every(([i, j]) => dot3(cross3(subtract3(j, i), subtract3(q, i)), n) >= 0)
    ? q
    : null;
}
function triangleTriangle(A, B) {
  let wide = 1e18,
    s = null;
  const tryOut = (p, q) => {
      const d = subtract3(p, q),
        t = dot3(d, d);
      if (t < wide) {
        wide = t;
        s = [p, q];
      }
    },
    K = X => [
      [X[0], X[1]],
      [X[1], X[2]],
      [X[2], X[0]],
    ],
    ka = K(A),
    kb = K(B);
  for (const p of A) tryOut(p, pointTriangle(p, B));
  for (const p of B) tryOut(pointTriangle(p, A), p);
  for (const x of ka) for (const y of kb) tryOut(...lineLine(...x, ...y));
  if (wide > 0) {
    for (const x of ka) {
      const q = pierced(x, B);
      if (q) tryOut(q, q);
    }
    for (const x of kb) {
      const q = pierced(x, A);
      if (q) tryOut(q, q);
    }
  }
  return [wide, s];
}
// Dönen: { uzak, a, b }; yüzeyler kesişiyorsa uzak 0
export function shortest(A, B) {
  const X = tree(A),
    Y = tree(B);
  let wide = 1e18,
    s = null;
  const look = (a, b, t) => {
    if (t >= wide) return;
    if (!a.left && !b.left) {
      for (let i = a.a; i < a.b; i++) {
        const U = X.end(i);
        for (let j = b.a; j < b.b; j++) {
          const [d, q] = triangleTriangle(U, Y.end(j));
          if (d < wide) {
            wide = d;
            s = q;
          }
        }
      }
      return;
    }
    const l =
      a.left && (!b.left || a.b - a.a >= b.b - b.a)
        ? [
            [a.left, b],
            [a.right, b],
          ]
        : [
            [a, b.left],
            [a, b.right],
          ];
    for (const q of l.map(([x, y]) => [x, y, boxDistance(x.k, y.k)]).sort((x, y) => x[2] - y[2])) {
      look(...q);
      if (wide === 0) return;
    }
  };
  look(X.root, Y.root, boxDistance(X.root.k, Y.root.k));
  return s && { far: Math.sqrt(wide), a: s[0], b: s[1] };
}
