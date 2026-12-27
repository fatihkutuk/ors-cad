// Üçgen ağından kenar zincirleri ve düz yüzler çıkarır. Kenar ve yüz işlemleri bunun üstünde çalışır.
const subtract3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = a => Math.hypot(...a),
  unit3 = a => {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
export { subtract3 as subtractVec, dot3 as dotVec, cross3 as crossVec, unit3 as unitVec, len as lengthVec };
const SHARP = Math.cos((24 * Math.PI) / 180);
export function topology({ v, u }) {
  // aynı yerdeki noktaları tekle
  const mate = new Map(),
    P = [],
    no = new Uint32Array(v.length / 3);
  for (let i = 0; i < no.length; i++) {
    const k = `${Math.round(v[i * 3] * 2e3)},${Math.round(v[i * 3 + 1] * 2e3)},${Math.round(v[i * 3 + 2] * 2e3)}`;
    let n = mate.get(k);
    if (n === undefined) {
      n = P.length;
      mate.set(k, n);
      P.push([v[i * 3], v[i * 3 + 1], v[i * 3 + 2]]);
    }
    no[i] = n;
  }
  const U = [],
    N = [],
    half = new Map(),
    mainKey = (a, b) => a * P.length + b;
  for (let i = 0; i < u.length; i += 3) {
    const a = no[u[i]],
      b = no[u[i + 1]],
      c = no[u[i + 2]];
    if (a === b || b === c || a === c) continue;
    const n = cross3(subtract3(P[b], P[a]), subtract3(P[c], P[a]));
    if (len(n) < 1e-9) continue;
    const t = U.length;
    U.push([a, b, c]);
    N.push(unit3(n));
    for (const [x, y] of [
      [a, b],
      [b, c],
      [c, a],
    ])
      half.set(mainKey(x, y), t);
  }
  const edge = [],
    end = new Map();
  for (const [k, t] of half) {
    const a = Math.floor(k / P.length),
      b = k % P.length,
      s = half.get(mainKey(b, a));
    if (a > b || s === undefined || dot3(N[t], N[s]) > SHARP) continue;
    const i = edge.length;
    edge.push({ a, b, n1: N[t], n2: N[s] });
    for (const q of [a, b]) (end.get(q) || end.set(q, []).get(q)).push(i);
  }
  // zincir: yönü yumuşak değişen komşu kenarlar tek kenar sayılır (daire, yuvarlak köşe)
  const chainNumber = new Int32Array(edge.length).fill(-1),
    chain = [];
  const direction = (e, press) => unit3(subtract3(P[press === e.a ? e.b : e.a], P[press]));
  for (let i = 0; i < edge.length; i++) {
    if (chainNumber[i] >= 0) continue;
    const z = [],
      k = chain.length;
    chainNumber[i] = k;
    const walkOn = (e0, q) => {
      const l = [];
      let e = e0,
        p = q;
      for (;;) {
        const d = direction(edge[e], p).map(x => -x),
          name = end.get(p).filter(j => j !== e && chainNumber[j] < 0 && dot3(d, direction(edge[j], p)) > 0.8);
        if (name.length !== 1 || end.get(p).filter(j => j !== e && dot3(d, direction(edge[j], p)) > 0.8).length !== 1)
          break;
        e = name[0];
        chainNumber[e] = k;
        const o = edge[e].a === p ? edge[e].b : edge[e].a;
        l.push([p, o, e]);
        p = o;
      }
      return l;
    };
    const forward = walkOn(i, edge[i].b),
      back = walkOn(i, edge[i].a)
        .reverse()
        .map(([p, o, e]) => [o, p, e]);
    z.push(...back, [edge[i].a, edge[i].b, i], ...forward);
    chain.push({
      point: [z[0][0], ...z.map(q => q[1])],
      part: z.map(([a, , e]) => (edge[e].a === a ? [edge[e].n1, edge[e].n2] : [edge[e].n2, edge[e].n1])),
      closed: z.length > 2 && z[0][0] === z.at(-1)[1],
    });
  }
  return { P, U, N, edge, chain, half, mainKey };
}
export function nearestChain(T, p) {
  let wide = 1e9,
    s = -1;
  T.chain.forEach((z, i) => {
    for (let j = 1; j < z.point.length; j++) {
      const a = T.P[z.point[j - 1]],
        b = T.P[z.point[j]],
        d = subtract3(b, a),
        t = Math.max(0, Math.min(1, dot3(subtract3(p, a), d) / (dot3(d, d) || 1))),
        q = len(subtract3(p, [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t]));
      if (q < wide - 1e-7) {
        wide = q;
        s = i;
      }
    }
  });
  return s < 0 ? null : { z: T.chain[s], i: s, far: wide };
}
// p noktasına en yakın, n yönüne bakan düz yüz
export function findFace(T, p, n) {
  let wide = 1e9,
    s = -1;
  T.U.forEach(([a, b, c], i) => {
    if (dot3(T.N[i], n) < 0.995) return;
    const A = T.P[a],
      B = T.P[b],
      C = T.P[c];
    const q = triangleDistance(p, A, B, C, T.N[i]);
    if (q < wide) {
      wide = q;
      s = i;
    }
  });
  if (s < 0) return null;
  const N0 = T.N[s],
    d0 = dot3(N0, T.P[T.U[s][0]]),
    inner = new Set([s]),
    k = [s];
  while (k.length) {
    const t = k.pop(),
      [a, b, c] = T.U[t];
    for (const [x, y] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const o = T.half.get(T.mainKey(y, x));
      if (
        o === undefined ||
        inner.has(o) ||
        dot3(T.N[o], N0) < 0.9998 ||
        Math.abs(dot3(N0, T.P[T.U[o][0]]) - d0) > 0.02
      )
        continue;
      inner.add(o);
      k.push(o);
    }
  }
  const last = new Map();
  for (const t of inner) {
    const [a, b, c] = T.U[t];
    for (const [x, y] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const o = T.half.get(T.mainKey(y, x));
      if (o === undefined || !inner.has(o)) (last.get(x) || last.set(x, []).get(x)).push(y);
    }
  }
  const ring = [];
  for (const [b] of last) {
    while (last.get(b)?.length) {
      const h = [b];
      let q = last.get(b).pop(),
        limit = 1e5;
      while (q !== b && limit--) {
        h.push(q);
        const l = last.get(q);
        if (!l?.length) break;
        q = l.pop();
      }
      if (h.length > 2) ring.push(h.map(i => T.P[i]));
    }
  }
  return { n: N0, ring, triangle: [...inner], far: wide };
}
function triangleDistance(p, a, b, c, n) {
  const h = dot3(subtract3(p, a), n),
    q = [p[0] - n[0] * h, p[1] - n[1] * h, p[2] - n[2] * h];
  let inner = true,
    wide = 1e9;
  for (const [x, y] of [
    [a, b],
    [b, c],
    [c, a],
  ]) {
    const d = subtract3(y, x);
    if (dot3(cross3(d, subtract3(q, x)), n) < 0) inner = false;
    const t = Math.max(0, Math.min(1, dot3(subtract3(p, x), d) / (dot3(d, d) || 1)));
    wide = Math.min(wide, len(subtract3(p, [x[0] + d[0] * t, x[1] + d[1] * t, x[2] + d[2] * t])));
  }
  return inner ? Math.abs(h) : wide;
}
export function planeAxes(n) {
  const x = unit3(Math.abs(n[2]) > 0.9 ? cross3([0, 1, 0], n) : cross3([0, 0, 1], n));
  return { x, y: cross3(n, x) };
}
