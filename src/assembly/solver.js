// Montaj hesabı, arayüzden bağımsız. Parçaların ağından mil ve delikleri bulur, uyanları eşler, parçayı ekseni boyunca değene kadar kaydırır.
// Parçanın türüne bakmaz: içe aktarılan ya da çizilen parçada da çalışır. Bir yer ancak parça oraya kayarak girebiliyorsa ve hiçbir şeye girmiyorsa kabul edilir.
import {
  topology,
  subtractVec as subtract3,
  dotVec as dot3,
  crossVec as cross3,
  unitVec as unit3,
  lengthVec as len,
} from '../kernel/topology.js';
import { scan, largestSize } from '../viewport/snapping.js';
import { direction } from '../fasteners/engine.js';
import { eulerToQuaternion, quaternionToEuler, quatMultiply, rotateVector as applyRotation } from '../core/tree.js';
import { seatPlan, threadAllowance } from './seats.js';
const top = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  inverse = q => [-q[0], -q[1], -q[2], q[3]],
  TAU = Math.PI * 2,
  round = v => Math.round(v * 1e4) / 1e4 || 0;
const bases = n => {
  const x = unit3(Math.abs(n[2]) > 0.9 ? cross3([0, 1, 0], n) : cross3([0, 0, 1], n));
  return [x, cross3(n, x)];
};

/** Ağdaki mil ve delikler: { c: eksende nokta, n, r, a, b: c'den eksen boyunca uçlar, delik, duz: D düzlüğünün yönü } */
export function cylinders(mesh) {
  const T = topology(mesh),
    { P, U, N, half, mainKey } = T,
    neighbour = U.map((t, i) =>
      [0, 1, 2].map(j => {
        const a = t[j],
          b = t[(j + 1) % 3],
          o = half.get(mainKey(b, a));
        return o === undefined ? null : [o, a, b, dot3(N[i], N[o])];
      }),
    ),
    seen = new Set(),
    l = [];
  const FLAT = 0.999999,
    NEAR = Math.cos((47 * Math.PI) / 180);
  for (let i = 0; i < U.length; i++)
    for (const k of neighbour[i]) {
      if (!k || k[3] > FLAT || k[3] < NEAR || seen.has(i) || (k[0] < i && seen.has(k[0]))) continue;
      const d0 = subtract3(P[k[2]], P[k[1]]);
      if (len(d0) < 0.15) continue;
      const d = unit3(d0);
      // Aynı eksene dik bakan komşu yüzler: silindirin yan yüzü ve ona teğet düzlükler
      const inner = new Map([[i, 0]]),
        s = [i],
        line = [];
      let face = 1;
      const faces = [0];
      while (s.length) {
        const t = s.pop();
        for (const q of neighbour[t]) {
          if (!q || Math.abs(dot3(N[q[0]], d)) > 2e-3) continue;
          const flat = q[3] > FLAT,
            e = subtract3(P[q[2]], P[q[1]]),
            y = !flat && q[3] >= NEAR && Math.abs(dot3(e, d)) > 0.9999 * len(e);
          if (!flat && !y) continue;
          if (!inner.has(q[0])) {
            inner.set(q[0], flat ? inner.get(t) : face++);
            s.push(q[0]);
          } else if (flat && faces) {
            const a = inner.get(t),
              b = inner.get(q[0]);
            if (a !== b) for (const [m, v] of inner) if (v === b) inner.set(m, a);
          }
          if (y) line.push([t, q[0], q[1]]);
        }
      }
      for (const t of inner.keys()) seen.add(t);
      if (line.length < 10) continue;
      const [x, y] = bases(d),
        two = p => [dot3(p, x), dot3(p, y)],
        knot = new Map(),
        yz = new Map();
      for (const [a, b, p] of line) {
        const q = two(P[p]),
          moment = `${Math.round(q[0] * 200)},${Math.round(q[1] * 200)}`,
          D = knot.get(moment) || knot.set(moment, { q, y: new Set() }).get(moment);
        for (const t of [a, b]) {
          const f = inner.get(t);
          D.y.add(f);
          (yz.get(f) || yz.set(f, new Set()).get(f)).add(moment);
        }
      }
      // Komşu üç çizgiden geçen çemberler; aynı çemberi verenler bir silindirdir
      const sand = [];
      for (const [moment, D] of knot) {
        const k2 = new Set();
        for (const f of D.y) for (const o of yz.get(f)) if (o !== moment) k2.add(o);
        const kk = [...k2]
          .map(o => knot.get(o).q)
          .sort((p, q) => Math.hypot(p[0] - D.q[0], p[1] - D.q[1]) - Math.hypot(q[0] - D.q[0], q[1] - D.q[1]))
          .slice(0, 2);
        if (kk.length < 2) continue;
        const c = ringCircle(D.q, ...kk);
        if (!c || c[2] > 400 || c[2] < 0.3) continue;
        const h = sand.find(
          q =>
            Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) < 0.03 + c[2] * 0.004 &&
            Math.abs(q.c[2] - c[2]) < 0.03 + c[2] * 0.004,
        );
        if (h) h.n++;
        else sand.push({ c, n: 1 });
      }
      for (const { c, n } of sand) {
        if (n < 7) continue;
        const long = q => Math.abs(Math.hypot(q[0] - c[0], q[1] - c[1]) - c[2]) < 0.02 + c[2] * 0.004;
        let vessel = 0,
          empty = 0,
          emptyY = 0,
          a = 1e9,
          b = -1e9,
          orientation = 0;
        const tally = new Set();
        for (const [t, f] of inner) {
          const moment = yz.get(f);
          if (!moment) continue;
          const end = [...moment].map(o => knot.get(o).q).filter(long);
          if (end.length < 2) continue;
          const angle = end.map(q => Math.atan2(q[1] - c[1], q[0] - c[0]));
          let wide = 0,
            o = 0;
          for (let p = 0; p < angle.length; p++)
            for (let q = p + 1; q < angle.length; q++) {
              const f0 = Math.abs(((angle[p] - angle[q] + 3 * Math.PI) % TAU) - Math.PI);
              if (f0 > wide) {
                wide = f0;
                o = Math.atan2(end[p][1] + end[q][1] - 2 * c[1], end[p][0] + end[q][0] - 2 * c[0]);
              }
            }
          const nn = two(N[t]),
            g = nn[0] * Math.cos(o) + nn[1] * Math.sin(o);
          if (Math.abs(g) < 0.9) continue;
          if (wide > 0.84) {
            if (wide > empty) {
              empty = wide;
              emptyY = o;
            }
            continue;
          }
          orientation += Math.sign(g);
          for (const p of U[t]) {
            const z = dot3(P[p], d);
            a = Math.min(a, z);
            b = Math.max(b, z);
          }
          if (!tally.has(f)) {
            tally.add(f);
            vessel += wide;
          }
        }
        if (vessel < 3.5 || b - a < 0.4) continue;
        const C = top([x[0] * c[0] + y[0] * c[1], x[1] * c[0] + y[1] * c[1], x[2] * c[0] + y[2] * c[1]], d, a);
        l.push({
          c: C,
          n: d,
          r: c[2],
          a: 0,
          b: b - a,
          hole: orientation < 0,
          ...(empty > 0.84
            ? {
                flat: top(
                  [0, 0, 0],
                  [0, 1, 2].map(j => x[j] * Math.cos(emptyY) + y[j] * Math.sin(emptyY)),
                ),
              }
            : {}),
        });
      }
    }
  return l;
}
function ringCircle(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-9) return null;
  const A = a[0] ** 2 + a[1] ** 2,
    B = b[0] ** 2 + b[1] ** 2,
    C = c[0] ** 2 + c[1] ** 2,
    x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / d,
    y = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / d;
  return [x, y, Math.hypot(a[0] - x, a[1] - y)];
}

// --- yerleşim: { q: dördey, t: öteleme }
const UNIT = { q: [0, 0, 0, 1], t: [0, 0, 0] };
export const apply = (T, p) => top(applyRotation(T.q, p), T.t);
export const inRow = (B, A) => ({ q: quatMultiply(B.q, A.q), t: apply(B, A.t) });
const fittingS = (T, s) => ({
  ...s,
  c: apply(T, s.c),
  n: applyRotation(T.q, s.n),
  ...(s.flat ? { flat: applyRotation(T.q, s.flat) } : {}),
});
export const matrix = T => {
  const x = applyRotation(T.q, [1, 0, 0]),
    y = applyRotation(T.q, [0, 1, 0]),
    z = applyRotation(T.q, [0, 0, 1]);
  return [...x, 0, ...y, 0, ...z, 0, ...T.t, 1];
};
/** Belgedeki parçayı yerleşime göre taşır */
export const moveNode = (d, T, position, rotation) => ({
  ...d,
  position: apply(T, position).map(round),
  rotation: quaternionToEuler(quatMultiply(T.q, eulerToQuaternion(rotation))).map(round),
});
// a yönünü b yönüne en kısa yoldan götüren dönüş
function short(a, b) {
  const c = dot3(a, b);
  if (c > 0.9999999) return [0, 0, 0, 1];
  if (c < -0.9999999) {
    const [x] = bases(a);
    return [...x, 0];
  }
  const v = cross3(a, b),
    w = 1 + c,
    u = Math.hypot(...v, w);
  return [...v, w].map(q => q / u);
}
const rotateOnAxis = (n, a) => [...n.map(v => v * Math.sin(a / 2)), Math.cos(a / 2)],
  vertical = (v, n) => top(v, n, -dot3(v, n)),
  angle = (u, v, n) => Math.atan2(dot3(cross3(u, v), n), dot3(u, v));
/** Mil deliğe, vida deliği vida deliğine uyar mı: 'pim', 'vida' ya da null */
export function warn(f, m) {
  if (f.hole && m.hole) return Math.min(f.r, m.r) <= 4.5 && Math.abs(f.r - m.r) <= 0.75 ? 'screw' : null;
  if (!f.hole && !m.hole) return null;
  const h = f.hole ? f : m,
    p = f.hole ? m : f,
    b = h.r - p.r;
  return b > -0.03 && b <= Math.max(0.3, Math.min(0.75, h.r * 0.09)) ? 'dowelPin' : null;
}

// Sabit parçaların silindirleri F, taşınanınki M: olabilecek yerleşimler (eksen boyunca kayma henüz belli değil)
function candidateList(F, M) {
  const mate = [];
  for (const f of F)
    for (const m of M) {
      const t = warn(f, m);
      if (t) mate.push({ f, m, t });
    }
  const l = new Map();
  const add = (q, f, m) => {
    const n = f.n,
      c = applyRotation(q, m.c),
      t = vertical(subtract3(f.c, c), n),
      k = [...q.map(v => v * (q[3] < 0 || (q[3] === 0 && q[0] < 0) ? -1 : 1)), ...vertical(t, n)]
        .map(v => Math.round(v * 20))
        .join();
    if (l.has(k)) return;
    const T = { q, t };
    let score = 0;
    const mm = M.map(s => fittingS(T, s));
    for (const s of mm) {
      let e = 0;
      for (const g of F) {
        if (Math.abs(dot3(g.n, s.n)) < 0.9999 || len(vertical(subtract3(g.c, s.c), g.n)) > 0.3) continue;
        const u = warn(g, s);
        e = Math.max(e, u === 'dowelPin' ? 3 : u ? 1.2 : 0);
      }
      score += e;
    }
    l.set(k, { T, n, score });
  };
  const two = mate.length > 260 ? mate.filter(e => e.t === 'dowelPin' || e.f.r < 3).slice(0, 260) : mate;
  for (let i = 0; i < two.length; i++) {
    const e = two[i];
    for (const s of [1, -1]) {
      const q0 = short(
        e.m.n,
        e.f.n.map(v => v * s),
      );
      if (e.t === 'dowelPin') {
        const a = e.f.flat && e.m.flat ? angle(applyRotation(q0, e.m.flat), e.f.flat, e.f.n) : 0;
        add(a ? quatMultiply(rotateOnAxis(e.f.n, a), q0) : q0, e.f, e.m);
      }
      for (let j = i + 1; j < two.length; j++) {
        const g = two[j];
        if (
          g.f === e.f ||
          g.m === e.m ||
          Math.abs(dot3(g.f.n, e.f.n)) < 0.9999 ||
          Math.abs(dot3(g.m.n, e.m.n)) < 0.9999
        )
          continue;
        const u = vertical(subtract3(g.f.c, e.f.c), e.f.n),
          v = vertical(subtract3(g.m.c, e.m.c), e.m.n),
          D = len(u);
        if (D < 1.5 || Math.abs(D - len(v)) > 0.25) continue;
        if (l.size > 4000) break;
        add(quatMultiply(rotateOnAxis(e.f.n, angle(applyRotation(q0, v), u, e.f.n)), q0), e.f, e.m);
      }
    }
  }
  return [...l.values()].sort((a, b) => b.score - a.score);
}
// Eksen z olacak biçimde çevrilmiş ağ
const rotateMesh = ({ v, u }, T) => {
  const m = matrix(T),
    w = new Float64Array(v.length);
  for (let i = 0; i < v.length; i += 3)
    for (let j = 0; j < 3; j++) w[i + j] = m[j] * v[i] + m[j + 4] * v[i + 1] + m[j + 8] * v[i + 2] + m[j + 12];
  return { v: w, u };
};
// Taşınan parça uzaktan eksen boyunca gelirken ilk değdiği yer. yonu 1: üstten iner, -1: alttan çıkar. Değme alanını da verir
function firstValue(A, fixed, itsDirection) {
  const p = largestSize(A);
  let f = null;
  const l = [];
  for (const B of fixed) {
    const q = largestSize(B),
      r = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])];
    if (r[2] - r[0] < 0.05 || r[3] - r[1] < 0.05) continue;
    const a = scan(A, r, -itsDirection),
      b = scan(B, r, itsDirection),
      cell = ((r[2] - r[0]) * (r[3] - r[1])) / a.length;
    for (let i = 0; i < a.length; i++) {
      const d = b[i] - a[i];
      if (Number.isNaN(d)) continue;
      l.push(d, cell);
      if (f === null || (d - f) * itsDirection > 0) f = d;
    }
  }
  if (f === null) return null;
  let field = 0;
  for (let i = 0; i < l.length; i += 2) if (Math.abs(l[i] - f) < 0.06) field += l[i + 1];
  return { f, fields: field };
}

/**
 * parcalar: [{ id, ad, m: Manifold (dünyada), ag, kilit, tahrik, oturur, yumusak, dis }]. Dönen adimlar sırayla takılır: { id, T, n: takılma yönü, bag: [{ ile, tip, bosluk }] }
 */
export function assemble(parts, { duration = 9000, clock = () => Date.now() } = {}) {
  const press = clock(),
    plan = seatPlan(parts),
    known = plan && plan.roots.length + plan.steps.length === parts.length,
    P = parts.map(p => {
      const s = known ? [] : cylinders(p.mesh),
        k = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (let i = 0; i < p.mesh.v.length; i++) {
        const j = i % 3;
        k[j] = Math.min(k[j], p.mesh.v[i]);
        k[j + 3] = Math.max(k[j + 3], p.mesh.v[i]);
      }
      const volume = p.m.volume();
      return {
        ...p,
        s,
        volume,
        middle: [0, 1, 2].map(j => (k[j] + k[j + 3]) / 2),
        diameter: s.map(q => (q.hole ? -1 : 1) * q.r).sort((a, b) => a - b),
      };
    });
  P.forEach((p, i) => {
    p.signature =
      P.slice(0, i).find(
        o =>
          Math.abs(o.volume - p.volume) < 0.05 + p.volume * 1e-3 &&
          o.diameter.length === p.diameter.length &&
          o.diameter.every((r, j) => Math.abs(r - p.diameter[j]) < 0.02),
      )?.signature ?? i;
  }); // eş parçalar
  const mate = new Map();
  for (const p of P) mate.set(p.signature, (mate.get(p.signature) || 0) + 1);
  const linkCount = p =>
    P.reduce((t, o) => t + (o === p ? 0 : p.s.reduce((n, a) => n + (o.s.some(b => warn(a, b)) ? 1 : 0), 0)), 0);
  const root =
    P.find(p => p.locked) ||
    (plan && P.find(p => p.id === plan.roots[0].id)) ||
    [...P].sort(
      (a, b) =>
        !!a.fitsInto - !!b.fitsInto ||
        !!a.drive - !!b.drive ||
        mate.get(a.signature) - mate.get(b.signature) ||
        (linkCount(b) > 0) - (linkCount(a) > 0) ||
        b.volume - a.volume,
    )[0];
  let priority = [],
    wide = null;
  for (let type = 0; type < P.length + 2; type++) {
    const r = tryOut(P, root, priority, mate, () => clock() - press > duration, plan);
    if (!wide || r.step.length > wide.step.length || (r.step.length === wide.step.length && r.score > wide.score))
      wide = r;
    if (!r.remaining.length || clock() - press > duration) break;
    const y = r.remaining.filter(p => !priority.includes(p.id)).map(p => p.id);
    if (!y.length) break;
    priority = [y[0], ...priority];
  }
  // Takım tablanın altına inmesin
  let bottom = 0;
  for (const [id, T] of wide.place) {
    const p = P.find(q => q.id === id),
      m = matrix(T);
    for (let i = 0; i < p.mesh.v.length; i += 3)
      bottom = Math.min(bottom, m[2] * p.mesh.v[i] + m[6] * p.mesh.v[i + 1] + m[10] * p.mesh.v[i + 2] + m[14]);
  }
  const isLocked = P.some(p => p.locked),
    lifted = isLocked ? 0 : -bottom,
    K = { q: [0, 0, 0, 1], t: [0, 0, lifted] };
  return {
    root: root.id,
    steps: wide.step.map(a => ({ ...a, T: inRow(K, a.T) })),
    rootT: K,
    remaining: wide.remaining.map(p => ({
      id: p.id,
      cause: plan?.wrong.includes(p.id)
        ? 'ölçüleri takımın öteki parçalarıyla aynı değil'
        : p.s.length
          ? 'uyan mil ya da delik yok, ya da oraya giremiyor'
          : 'üstünde mil ya da delik yok',
    })),
  };
}
function tryOut(P, root, priority, mate, finished, plan) {
  const placed = P.filter(p => p === root || p.locked).map(p => ({ p, T: UNIT, m: p.m })),
    place = new Map(placed.map(k => [k.p.id, UNIT])),
    step = [],
    erase = [];
  let score = 0;
  mate.lug = new Set();
  let remaining = P.filter(p => !place.has(p.id));
  const filled = new Set();
  const put = (p, e) => {
    const m = p.m.transform(matrix(e.T));
    erase.push(m);
    place.set(p.id, e.T);
    placed.push({ p, T: e.T, m });
    score += e.score;
    step.push({ id: p.id, T: e.T, n: e.n, link: e.link });
    for (const k of e.filled || []) filled.add(k);
    for (const k of e.lug || []) mate.lug.add(k + '/' + p.signature);
    remaining = remaining.filter(q => q !== p);
  };
  try {
    for (const s of plan
      ? [...plan.roots.map(r => ({ ...r, n: [0, 0, 1], link: [{ with: root.id, kind: 'socket' }] })), ...plan.steps]
      : []) {
      const p = remaining.find(q => q.id === s.id);
      if (
        p &&
        !goesInside(
          p,
          s.T,
          placed,
          k => threadAllowance(s.seat, k) + threadAllowance(plan.steps.find(q => q.id === k.id)?.seat, p),
        )
      )
        put(p, { ...s, score: 9 });
    }
    while (remaining.length && !finished()) {
      let wide = null;
      const front = remaining.filter(p => priority.includes(p.id)),
        layer = p =>
          front.includes(p) ? 0 : front.some(o => o.s.some(a => p.s.some(b => warn(a, b) === 'dowelPin'))) ? 1 : 2,
        order = [...remaining].sort((a, b) => layer(a) - layer(b)); // giremeyen parça önce, onu taşıyacak parça sonra, ötekiler en son
      for (const p of order) {
        if (wide && layer(wide.p) < layer(p)) break;
        if (order.some(o => o !== p && o.signature === p.signature && order.indexOf(o) < order.indexOf(p))) continue;
        const e = bestOne(p, placed, filled, mate);
        if (e && (!wide || e.category < wide.e.category || (e.category === wide.e.category && e.score > wide.e.score)))
          wide = { p, e };
        if (finished()) break;
      }
      if (!wide) break;
      put(wide.p, wide.e);
    }
  } finally {
    for (const m of erase) m.delete();
  }
  return { place, step, remaining, score };
}
// Parça bu yerde bir başkasının içine giriyor mu
function goesInside(p, T, placed, allowance = () => 0) {
  if (p.soft) return false;
  const m = p.m.transform(matrix(T));
  try {
    return placed.some(k => {
      if (k.p.soft) return false;
      const i = m.intersect(k.m);
      try {
        return i.volume() > Math.max(0.4, Math.min(p.volume, k.p.volume) * 2e-4) + allowance(k.p);
      } finally {
        i.delete();
      }
    });
  } finally {
    m.delete();
  }
}
function bestOne(p, placed, filled, mate) {
  if (p.fitsInto) {
    const h = placed.find(k => k.p.type === p.fitsInto.type && k.p.size);
    if (h) {
      const Y = { q: UNIT.q, t: p.fitsInto.place(h.p.size, p.size) },
        T = inRow(h.T, inRow(h.p.place, inRow(Y, inverseT(p.place))));
      if (goesInside(p, T, placed)) return null;
      return {
        T,
        n: applyRotation(T.q, applyRotation(p.place.q, [0, 0, 1])),
        score: 9,
        category: 0,
        link: [{ with: h.p.id, kind: 'socket' }],
      };
    }
    return null;
  }
  const F = placed
      .flatMap(k => k.p.s.map((s, i) => ({ ...fittingS(k.T, s), belongs: k.p, no: `${k.p.id}:${i}` })))
      .filter(f => !filled.has(f.no)),
    l = candidateList(F, p.s).slice(0, 14);
  let wide = null;
  for (const a of l) {
    if (wide && a.score + 3.2 < wide.score) break;
    const C = { q: short(a.n, [0, 0, 1]), t: [0, 0, 0] },
      cv = new Map(),
      sb = placed
        .filter(k => !k.p.soft)
        .map(k => {
          if (!k.cv) k.cv = new Map();
          const moment = a.n.map(v => Math.round(v * 1e4)).join();
          if (!k.cv.has(moment)) k.cv.set(moment, rotateMesh(k.p.mesh, inRow(C, k.T)));
          return k.cv.get(moment);
        }),
      A = rotateMesh(p.mesh, inRow(C, a.T));
    for (const y of [1, -1]) {
      let d = firstValue(A, sb, y),
        T0 = a.T;
      if (!d) continue;
      // Dişli, ötekinin üstünde kalmasın: dişleri kavrayan açıda en derine iner
      if (p.outer && placed.some(k => k.p.outer))
        for (let i = 1; i < 64; i++) {
          const q = rotateOnAxis(a.n, ((i / 64) * TAU) / p.outer),
            s = p.s.find(s => Math.abs(dot3(applyRotation(a.T.q, s.n), a.n)) > 0.999);
          if (!s) break;
          const o = apply(a.T, s.c),
            Y = inRow({ q, t: subtract3(o, applyRotation(q, o)) }, a.T),
            e = firstValue(rotateMesh(p.mesh, inRow(C, Y)), sb, y);
          if (e && (d.f - e.f) * y > 0.05) {
            d = e;
            T0 = Y;
          }
        }
      let T = { q: T0.q, t: top(T0.t, a.n, d.f) };
      const position = p.s.map(s => fittingS(T, s)),
        link = [],
        bu = [];
      let score = 0;
      const lug = new Set();
      for (const s of position) {
        let e = null;
        for (const f of F) {
          if (lug.has(f.no) || Math.abs(dot3(f.n, s.n)) < 0.9999 || len(vertical(subtract3(f.c, s.c), f.n)) > 0.3)
            continue;
          const u = warn(f, s);
          if (!u) continue;
          const k0 = dot3(subtract3(s.c, f.c), f.n),
            yn = Math.sign(dot3(f.n, s.n)),
            z = [k0, k0 + yn * s.b].sort((q, w) => q - w),
            average = Math.min(f.b, z[1]) - Math.max(0, z[0]);
          if (u === 'dowelPin' ? average < Math.max(0.7, Math.min(f.b, s.b) * 0.2) : average < -2) continue;
          const empty = Math.abs(f.r - s.r),
            v = u === 'dowelPin' ? 3 + Math.max(0, 0.5 - empty) : 1.2 - Math.max(0, -average) * 0.08;
          if (!e || v > e.v) e = { v, f, kind: u, backlash: empty, s, average };
        }
        if (e) {
          lug.add(e.f.no);
          score += e.v;
          link.push({
            with: e.f.belongs.id,
            kind: e.kind,
            clearance: round(e.backlash),
            o: e.f.c,
            n: e.f.n,
            r: e.f.r,
            f: e.f,
            itsThread: e.f.hole,
          });
          bu.push(e);
        }
      }
      if (!bu.length || (!bu.some(e => e.kind === 'dowelPin') && bu.length < 2)) continue;
      // Eş parçalar eş yerlere gider: üç rulman üç pime, tek pime değil
      const dowelPin = bu.filter(e => e.kind === 'dowelPin'),
        howMany = mate.get(p.signature);
      let category = dowelPin.length ? 0 : 1;
      /* mile geçenler önce, vidayla kapananlar sonra, yeri kuşkulu olan en son */ if (dowelPin.length === 1) {
        const g = dowelPin[0].f,
          n = placed.reduce((t, k) => t + k.p.s.filter(s => s.hole === g.hole && Math.abs(s.r - g.r) < 0.02).length, 0);
        if (mate.lug.has(g.no + '/' + p.signature)) score -= 1.5;
        score += n === howMany ? 0.8 : howMany > 1 ? -1.2 : 0;
        if (n !== howMany && howMany > 1) category = 2;
      }
      if (!category && !p.drive && bu.length - dowelPin.length > 1) category = 1;
      const shaftHole = dowelPin.find(e => e.f.belongs.drive && !e.f.hole);
      if (shaftHole) T = { q: T.q, t: top(T.t, a.n, 0.4 * y) }; // dönen parça tabana sürtmesin
      score +=
        (a.n[2] * y > 0.9 ? 0.4 : 0) +
        Math.min(1, d.fields / 60) -
        Math.min(1, (2 * Math.acos(Math.min(1, Math.abs(T.q[3])))) / Math.PI) * 0.5;
      if (wide && score <= wide.score) continue;
      const tight = dowelPin.filter(e => e.backlash < 0.06); // aynı çaptaki mil ile delik köşeli ağda kıl payı kesişir, çarpma sayılmaz
      const collides = T =>
        goesInside(p, T, placed, k =>
          tight.reduce((t, e) => t + (e.f.belongs === k ? Math.PI * e.f.r ** 2 * e.average * 0.012 : 0), 0),
        );
      let ok = !collides(T);
      if (!ok && dowelPin.length && bu.length === dowelPin.length && p.outer && dowelPin.length === 1)
        for (let i = 1; i < 16 && !ok; i++) {
          const q = rotateOnAxis(a.n, ((i / 16) * TAU) / p.outer),
            o = dowelPin[0].f.c,
            D = { q, t: subtract3(o, applyRotation(q, o)) },
            Y = inRow(D, T);
          if (!collides(Y)) {
            T = Y;
            ok = true;
          }
        }
      if (!ok) continue;
      wide = {
        lug: dowelPin.map(e => e.f.no),
        T,
        n: a.n.map(v => v * y),
        score,
        category,
        link: link.map(({ f, ...b }) => b),
        filled: bu
          .filter(e => e.kind === 'dowelPin' && !e.f.belongs.drive && (e.f.average ?? e.average) > e.f.b * 0.3)
          .map(e => e.f.no),
      };
    }
  }
  return wide;
}
export const inverseT = T => {
  const q = inverse(T.q);
  return { q, t: applyRotation(q, T.t).map(v => -v) };
};

/** Takılı durumda mil üstünde duran parçalar: motor miline sıkı oturanlar ve onların taşıdıkları birlikte döner. Dönen: Map(id → motor kimliği) */
export function rotatingParts(parts) {
  const l = parts.map(p => ({ ...p, s: cylinders(p.mesh) })),
    mate = new Map(),
    hold = (a, b, limit) =>
      a.s.some(x =>
        b.s.some(y => {
          if (x.hole === y.hole || Math.abs(dot3(x.n, y.n)) < 0.9999 || len(vertical(subtract3(x.c, y.c), x.n)) > 0.15)
            return false;
          const h = x.hole ? x : y,
            p = x.hole ? y : x,
            bo = h.r - p.r,
            k = dot3(subtract3(y.c, x.c), x.n),
            yn = Math.sign(dot3(x.n, y.n)),
            z = [k, k + yn * y.b].sort((q, w) => q - w);
          return bo > -0.03 && bo <= limit && Math.min(x.b, z[1]) - Math.max(0, z[0]) > 0.7;
        }),
      );
  for (const m of l.filter(p => p.drive)) {
    const s = l
      .filter(p => p !== m && !p.drive && !mate.has(p.id) && holdShaft(m, p, hold))
      .map(p => (mate.set(p.id, m.id), p));
    while (s.length) {
      const a = s.pop();
      if (a.type === 'bearing') continue;
      /* rulmanın dışı içiyle birlikte dönmez */ for (const p of l)
        if (p !== a && !p.drive && !mate.has(p.id) && hold(a, p, 0.16)) {
          mate.set(p.id, m.id);
          s.push(p);
        }
    }
  }
  return mate;
}
// Motorun yalnız mili: gövdesindeki göbek de silindirdir, ona oturan parça dönmez
const holdShaft = (m, p, hold) => {
  const { o, n, r } = m.drive;
  return hold(
    {
      s: m.s.filter(
        s =>
          !s.hole &&
          Math.abs(s.r - r) < 0.05 &&
          Math.abs(dot3(s.n, n)) > 0.9999 &&
          len(vertical(subtract3(s.c, o), n)) < 0.1,
      ),
    },
    p,
    0.2,
  );
};

// --- önizleme: parça önce takılacağı eksenin ucuna gider, sonra yerine kayar. f: 0–1, orta: parçanın başlangıçtaki ortası
const smoothed = f => f * f * (3 - 2 * f);
export function positive(a, middle, f, far = 45) {
  if (f <= 0) return UNIT;
  if (f >= 1) return a.T;
  const last = apply(a.T, middle),
    end = a.n ? top(last, a.n, far) : last;
  if (f >= 0.6) {
    const c = top(end, subtract3(last, end), smoothed((f - 0.6) / 0.4));
    return { q: a.T.q, t: subtract3(c, applyRotation(a.T.q, middle)) };
  }
  const e = smoothed(f / 0.6),
    w = a.T.q[3] < 0 ? a.T.q.map(v => -v) : a.T.q,
    q0 = [0, 1, 2].map(i => w[i] * e).concat(1 - e + w[3] * e),
    u = Math.hypot(...q0),
    q = q0.map(v => v / u),
    c = top(top(middle, subtract3(end, middle), e), [0, 0, 1], Math.sin(e * Math.PI) * 12);
  return { q, t: subtract3(c, applyRotation(q, middle)) };
}
