// Parçaya sonradan uygulanan, ölçüsü değiştirilebilen işlemler: yuvarla, pah, çek, kabuk, kes, eğim.
// Seçilen kenar ve yüzler kutuya göre oranla saklanır; parça büyüyünce işlem yerinde kalır.
import {
  topology,
  nearestChain,
  findFace,
  planeAxes,
  subtractVec as subtract3,
  dotVec as dot3,
  crossVec as cross3,
  unitVec as unit3,
  lengthVec as len,
} from './topology.js';
export const OPERATION = {
  fillet: ['Kenar yuvarlatma', 'r', 'Yarıçap'],
  chamfer: ['Pah', 'r', 'Pah'],
  pull: ['Yüz çekme', 'm', 'Uzaklık'],
  shell: ['İçini boşaltma', 'wall', 'Et kalınlığı'],
  cut: ['Kesme', 'o', 'Konum (%)'],
  taper: ['Yüz eğimi', 'a', 'Açı'],
};
const readBox = m => {
  const b = m.boundingBox();
  return { a: b.min, w: [0, 1, 2].map(i => b.max[i] - b.min[i] || 1) };
};
export const toRatio = (k, p) => p.map((v, i) => Math.round(((v - k.a[i]) / k.w[i]) * 1e5) / 1e5),
  undo = (k, o) => o.map((v, i) => k.a[i] + v * k.w[i]);
const add3 = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const getMesh = m => {
  const g = m.getMesh(),
    n = g.numProp,
    v =
      n === 3
        ? g.vertProperties
        : Float32Array.from({ length: g.numVert * 3 }, (_, i) => g.vertProperties[Math.floor(i / 3) * n + (i % 3)]);
  return { v, u: g.triVerts };
};

function edgeRod(wasm, k, T, z, r, kind) {
  const n = z.part.length,
    P = z.point.map(i => T.P[i]),
    S = [],
    tangent = [];
  const place = z.part.map(([n1, n2], i) => {
      const t = unit3(subtract3(P[i + 1], P[i])),
        d1 = unit3(cross3(n1, t)),
        d2 = unit3(cross3(t, n2));
      return { t, n1, n2, d1, d2, inner: dot3(d1, n2) < 0 };
    }),
    convex = place.filter(q => q.inner).length * 2 >= n;
  for (let i = 0; i <= n; i++) {
    const a = place[i === 0 ? (z.closed ? n - 1 : 0) : i - 1],
      b = place[i === n ? (z.closed ? 0 : n - 1) : i],
      average = (x, y) => {
        const s = unit3(add3(x, y));
        return s.map(q => q / Math.max(0.4, dot3(s, x)));
      },
      t = unit3(add3(a.t, b.t)),
      d1 = average(a.d1, b.d1),
      d2 = average(a.d2, b.d2),
      u1 = unit3(d1),
      u2 = unit3(d2),
      th = Math.acos(Math.max(-1, Math.min(1, dot3(u1, u2))));
    if (th < 0.15 || th > 3.05) throw new Error('Bu kenarın açısı uygun değil');
    const L = kind === 'chamfer' ? r : r / Math.tan(th / 2),
      p = z.closed || (i > 0 && i < n) ? P[i] : add3(P[i], t, i ? 0.02 : -0.02),
      outer = unit3(add3(u1, u2)).map(q => -q * (convex ? 1 : 1)),
      e = 0.02,
      p1 = add3(p, d1, L),
      p2 = add3(p, d2, L),
      h = [];
    // apeks azıcık dışarı (dışbükey) ya da gövdenin içine (içbükey) taşar, yüzeyler tam üst üste binmez
    const n1 = b.n1,
      n2 = b.n2,
      y = convex ? 1 : -1;
    h.push(add3(p, outer, e * 2));
    h.push(add3(p1, n1, e * y));
    if (kind === 'chamfer') h.push(p1, p2);
    else {
      const m = add3(p, unit3(add3(u1, u2)), r / Math.sin(th / 2)),
        A = subtract3(p1, m),
        B = subtract3(p2, m),
        fi = Math.PI - th,
        K = Math.max(4, Math.min(20, Math.ceil((fi / Math.PI) * 24))),
        ra = unit3(A),
        rb = unit3(B),
        w = Math.acos(Math.max(-1, Math.min(1, dot3(ra, rb))));
      for (let j = 0; j <= K; j++) {
        const q = j / K,
          sa = Math.sin((1 - q) * w) / Math.sin(w),
          sb = Math.sin(q * w) / Math.sin(w);
        h.push(add3(add3(m, ra, sa * len(A)), rb, sb * len(B)));
      }
    }
    h.push(add3(p2, n2, e * y));
    S.push(h);
    tangent.push([p1, p2]);
  }
  if (foldable(P, tangent)) {
    const c = z.closed && faceOutline(wasm, k, P.slice(0, n), place, r, kind);
    if (c) return c;
    throw new Error(NOT_CLEAN);
  }
  const trace = watch(P, place, tangent, Math.min(0.2, 0.05 + r * 0.1)); // pay: eğri yüzde teğet noktası yüzeyden az ayrılır
  const M = S[0].length,
    v = [],
    tr = [],
    number = z.closed ? n : n + 1;
  for (let i = 0; i < number; i++) for (const q of S[i]) v.push(...q);
  for (let i = 0; i < n; i++) {
    const i2 = z.closed ? (i + 1) % n : i + 1;
    for (let j = 0; j < M; j++) {
      const j2 = (j + 1) % M,
        a = i * M + j,
        b = i * M + j2,
        c = i2 * M + j,
        d = i2 * M + j2;
      tr.push(a, b, d, a, d, c);
    }
  }
  if (!z.closed)
    for (let j = 1; j < M - 1; j++) {
      tr.push(0, j + 1, j);
      tr.push(n * M, n * M + j, n * M + j + 1);
    }
  const ku = t => {
    const g = new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(v), triVerts: Uint32Array.from(t) });
    g.merge();
    try {
      return k.trash(new wasm.Manifold(g));
    } catch {
      throw new Error(NOT_CLEAN);
    }
  };
  let m = ku(tr);
  if (m.volume() < 0) m = ku(tr.flatMap((_, i) => (i % 3 ? [] : [tr[i], tr[i + 2], tr[i + 1]])));
  return { m, convex, trace };
}
// Ölçü kenarın kendi dönüşünden büyükse (2 mm köşeli kutuda 5 mm yuvarlatma) kenar boyunca süpürülen kesici kendi üstüne katlanır
const foldable = (P, tangent) =>
  tangent.some(
    (q, i) =>
      i &&
      [0, 1].some(j => {
        const y = subtract3(P[i], P[i - 1]);
        return dot3(subtract3(q[j], tangent[i - 1][j]), y) < -0.001 * dot3(y, y);
      }),
  );
// O durumda, düz bir yüzün dışbükey çevresi için kesici konturun içeri ötelenmesiyle kurulur: köşe kavisi biter, kenarlar keskin birleşir
function faceOutline(wasm, k, P, place, r, kind) {
  const N = [place[0].n1, place[0].n2].find(n =>
    place.every(
      q =>
        (dot3(q.n1, n) > 0.9999 && Math.abs(dot3(q.n2, n)) < 0.01) ||
        (dot3(q.n2, n) > 0.9999 && Math.abs(dot3(q.n1, n)) < 0.01),
    ),
  );
  if (!N || !place.every(q => q.inner)) return null;
  const { x, y } = planeAxes(N),
    o = P[0],
    D = P.map(p => {
      const d = subtract3(p, o);
      return [dot3(d, x), dot3(d, y)];
    }),
    field = Math.abs(
      D.reduce((t, [a, b], i) => {
        const [c, d] = D[(i + 1) % D.length];
        return t + a * d - b * c;
      }, 0) / 2,
    ),
    outer = k.trash(wasm.CrossSection.hull(D));
  if (Math.abs(outer.area() - field) > field * 1e-3) return null;
  const layer = [],
    L = [],
    offsetBy = v => {
      const c = v > 1e-6 ? k.trash(outer.offset(-v, 'Miter', 4)) : outer;
      if (c.isEmpty()) throw new Error(DOES_NOT_FIT);
      return c.toPolygons().flat();
    },
    put = (l, h) => l.forEach(([a, b]) => L.push([a, b, h]));
  const Kd = kind === 'chamfer' ? 1 : 12;
  for (let i = 0; i <= Kd; i++) {
    const t = ((i / Kd) * Math.PI) / 2;
    layer.push(kind === 'chamfer' ? [r * (1 - i), r * i] : [r * (1 - Math.sin(t)), r * (1 - Math.cos(t))]);
  }
  for (const [inner, h] of layer) put(offsetBy(inner), -h);
  put(offsetBy(0), -r - 0.1);
  const end = ([a, b, h]) => o.map((v, i) => v + x[i] * a + y[i] * b + N[i] * h),
    mat = [...x, 0, ...y, 0, ...N, 0, ...o, 1],
    blockSize = k.trash(
      k.trash(wasm.Manifold.extrude(k.trash(outer.offset(0.05, 'Miter', 4)), r + 0.05)).translate([0, 0, -r]),
    ),
    itsTop = k.trash(
      k.trash(wasm.Manifold.extrude(k.trash(outer.offset(-r, 'Miter', 4)), 0.11)).translate([0, 0, -0.01]),
    ),
    m = k.trash(k.trash(k.trash(blockSize.subtract(k.trash(wasm.Manifold.hull(L)))).subtract(itsTop)).transform(mat));
  const top = offsetBy(r),
    edge = P.map((p, i) => [p, P[(i + 1) % P.length], dot3(place[i].n1, N) > 0.9 ? place[i].n2 : place[i].n1]).sort(
      (a, b) => len(subtract3(b[1], b[0])) - len(subtract3(a[1], a[0])),
    );
  return {
    m,
    convex: true,
    trace: [0, 1, 2, 3, 4].map(i => {
      const [a, b, n] = edge[i % edge.length];
      return [
        [end([...top[Math.floor((i * top.length) / 5)], 0]), N, 0.05],
        [
          add3(
            add3(a, b).map(v => v / 2),
            N,
            -r,
          ),
          n,
          0.05,
        ],
      ];
    }),
  };
}
const NOT_CLEAN = 'Bu kenarda temiz bir sonuç çıkmıyor. Ölçüyü değiştir ya da başka kenar seç',
  DOES_NOT_FIT = 'Bu ölçü kenara sığmıyor, küçült',
  DIP = 1e-4;
// Kenar boyunca beş yerde, yuvarlatmanın iki komşu yüze değdiği noktalar
function watch(P, place, tangent, e) {
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + len(subtract3(P[i], P[i - 1])));
  return [0.1, 0.3, 0.5, 0.7, 0.9].map(o => {
    const h = o * L.at(-1);
    let i = 0;
    while (i < place.length - 1 && L[i + 1] < h) i++;
    const t = (h - L[i]) / (L[i + 1] - L[i] || 1),
      search = j =>
        add3(
          tangent[i][j].map(v => v * (1 - t)),
          tangent[i + 1][j],
          t,
        );
    return [
      [search(0), place[i].n1, e],
      [search(1), place[i].n2, e],
    ];
  });
}
// Sonuç kapalı bir katı olsa da yanlış olabilir. Yuvarlatma ve pah delik ya da parça sayısını değiştirmez, değdiği yüzler de yerinde kalır.
// Bir yerde komşu bir delik olabilir, uçları da köşedeki öteki yuvarlatma yemiş olabilir: hem orta nokta hem çoğunluk boştaysa ölçü sığmıyor demektir.
function validate(once, after, rod) {
  for (const { trace } of rod)
    for (const j of [0, 1]) {
      // Değme noktası tam yüzeydeyse (düz yüz) hemen altına bakılır; eğri yüzde nokta yüzeyden az ayrılır, orada pay bırakılır
      const l = trace.map(q => q[j]),
        bottom = once.windingNumber(l.map(([p, n]) => add3(p, n, -DIP))),
        outer = once.windingNumber(l.map(([p, n]) => add3(p, n, DIP))),
        look = l.map(([p, n, e], i) => add3(p, n, bottom[i] > 0 && outer[i] < 1 ? -DIP : -e));
      for (const m of [once, after]) {
        const w = m.windingNumber(look);
        if (w[2] < 1 && w.filter(x => x < 1).length > 2) throw new Error(DOES_NOT_FIT);
      }
    }
  const tally = m => {
    const l = m.decompose(),
      n = l.length;
    l.forEach(q => q.delete());
    return n;
  };
  if (after.genus() !== once.genus() || tally(after) !== tally(once)) throw new Error(NOT_CLEAN);
}
function faceSection(wasm, k, y) {
  const { x, y: yy } = planeAxes(y.n),
    o = y.ring[0][0];
  const c = k.trash(
    new wasm.CrossSection(
      y.ring.map(h =>
        h.map(p => {
          const d = subtract3(p, o);
          return [dot3(d, x), dot3(d, yy)];
        }),
      ),
    ),
  );
  return { c, mat: [...x, 0, ...yy, 0, ...y.n, 0, ...o, 1] };
}
function toOld(k, m, mat) {
  return k.trash(m.transform(mat));
}

function shell(wasm, k, m, t, isOpen) {
  const M = wasm.Manifold,
    T = topology(getMesh(m)),
    kt = readBox(m),
    face = isOpen.map(([p, n]) => findFace(T, undo(kt, p), n));
  if (face.some(y => !y || y.far > Math.max(2, Math.hypot(...kt.w) * 0.1)))
    throw new Error('Açık bırakılacak yüz bulunamadı');
  if (2 * t >= Math.min(...kt.w)) throw new Error('Et kalınlığı parçaya göre fazla');
  const hk = k.trash(m.hull()),
    isOpenNow = n => face.some(y => dot3(y.n, n) > 0.9998);
  let inner;
  if (hk.volume() - m.volume() < m.volume() * 0.002) {
    // dışbükey: her yüzey içeri kaydırılır
    const pl = new Map();
    T.U.forEach(([a], i) => {
      const n = T.N[i],
        d = dot3(n, T.P[a]);
      pl.set(n.map(q => Math.round(q * 400)).join() + '|' + Math.round(d * 20), [n, d]);
    });
    if (pl.size > 900) {
      inner = k.trash(
        k
          .trash(k.trash(m.translate(kt.a.map((q, i) => -q - kt.w[i] / 2))).scale(kt.w.map(w => (w - 2 * t) / w)))
          .translate(kt.a.map((q, i) => q + kt.w[i] / 2)),
      );
      for (const y of face) {
        const { c, mat } = faceSection(wasm, k, y),
          dr = k.trash(c.offset(-t, 'Round', 2, 48));
        inner = k.trash(inner.add(toOld(k, k.trash(k.trash(M.extrude(dr, 2 * t + 1)).translate([0, 0, -2 * t])), mat)));
      }
    } else {
      const b = k.trash(k.trash(M.cube(kt.w.map(w => w + 4))).translate(kt.a.map(q => q - 2)));
      inner = b;
      for (const [n, d] of pl.values())
        if (!isOpenNow(n))
          inner = k.trash(
            inner.trimByPlane(
              n.map(q => -q),
              -(d - t),
            ),
          );
    }
  } else {
    // sabit kesitli gövde: açık yüzün (ya da tabanın) kesiti içeri ötelenip yükseltilir
    const y = face[0] || findFace(T, [kt.a[0] + kt.w[0] / 2, kt.a[1] + kt.w[1] / 2, kt.a[2]], [0, 0, -1]),
      us = y && faceSection(wasm, k, y);
    let arrow = false;
    if (us) {
      const every = T.P.map(p => dot3(subtract3(p, y.ring[0][0]), y.n)),
        H = -every.reduce((a, b) => Math.min(a, b), 0),
        dz = toOld(k, k.trash(k.trash(M.extrude(us.c, H)).translate([0, 0, -H])), us.mat);
      if (Math.abs(dz.volume() - m.volume()) < m.volume() * 0.002 && face.length < 3) {
        const dr = k.trash(us.c.offset(-t, 'Round', 2, 48));
        if (dr.isEmpty()) throw new Error('Et kalınlığı parçaya göre fazla');
        const bottom = face.length > 1 && dot3(face[1].n, y.n) < -0.99 ? -1 : t;
        if (face.length > 1 && bottom === t) throw new Error('Bu şekilde yalnız karşılıklı iki yüz açık bırakılabilir');
        const top = face.length ? 1 : -t;
        inner = toOld(k, k.trash(k.trash(M.extrude(dr, H - bottom + top)).translate([0, 0, -H + bottom])), us.mat);
        arrow = true;
      }
    }
    if (!arrow) {
      if (T.U.length > 700)
        throw new Error('Bu şekil içini boşaltmak için fazla karmaşık. Birleştirmeden önce parçaları tek tek boşalt');
      inner = k.trash(m.minkowskiDifference(k.trash(M.sphere(t, 8))));
      for (const q of face) {
        const { c, mat } = faceSection(wasm, k, q),
          dr = k.trash(c.offset(-t, 'Round', 2, 32));
        inner = k.trash(
          inner.add(toOld(k, k.trash(k.trash(M.extrude(dr, t + 1.02)).translate([0, 0, -t - 0.02])), mat)),
        );
      }
    }
  }
  if (inner.isEmpty()) throw new Error('Et kalınlığı parçaya göre fazla');
  return k.trash(m.subtract(inner));
}
// Kesit içinde, kenarlardan uzak iki pim yeri
function pinSpot(k, c, r) {
  const g = k.trash(c.offset(-(r + 1.2), 'Round', 2, 24));
  if (g.isEmpty()) return [];
  const p = g.toPolygons().flat();
  if (!p.length) return [];
  let wide = -1,
    s = [p[0]];
  const l = p.length > 160 ? p.filter((_, i) => i % Math.ceil(p.length / 160) === 0) : p;
  for (const a of l)
    for (const b of l) {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d > wide) {
        wide = d;
        s = d > 3 * r + 2 ? [a, b] : [a];
      }
    }
  return s;
}

// Yan yüzü alt kenarından (ust: üst kenarından) çevirip içeri yatırır. Yüzün önündeki malzeme kama olarak kesilir.
function taper(wasm, k, m, T, y, angle, top) {
  const n = y.n,
    z = [0, 0, 1],
    horizontal = Math.hypot(n[0], n[1]);
  if (horizontal < 0.1) throw new Error('Eğim yalnız yan yüzlere verilir, üst ve alt yüze verilmez');
  if (curvePart(T, y)) throw new Error('Eğri yüzeye eğim verilmez, düz bir yan yüz seç');
  const { c, mat } = faceSection(wasm, k, y),
    o = y.ring[0][0],
    P = y.ring.flat(),
    bounds = unit3(add3(z, n, -n[2])),
    h = P.map(p => dot3(subtract3(p, o), bounds)),
    lowestZ = Math.min(...h),
    highestZ = Math.max(...h),
    H = highestZ - lowestZ,
    D = H * Math.tan(angle) + 0.01;
  const x = mat.slice(0, 3),
    yy = mat.slice(4, 7),
    kt = readBox(m),
    wide = Math.hypot(...kt.w),
    L = k.trash(m.transform(inverse4(x, yy, n, o)));
  // Dışbükey kenarda kama yüzün yanına taşmalı (altıgenin köşesinde kıymık kalmasın); yükselen komşuya ve aynı düzlemdeki başka yüze girmemeli
  const rough = k.trash(L.slice(0.03)),
    equal = k.trash(k.trash(L.slice(-0.001)).subtract(rough)),
    sameAs = k.trash(equal.subtract(k.trash(c.offset(0.02, 'Miter', 2)))),
    allowance = Math.min(wide, 4 * D + Math.sqrt(2 * wide * D));
  let g = k.trash(c.offset(allowance, 'Miter', 2));
  if (!rough.isEmpty()) g = k.trash(g.subtract(rough));
  if (sameAs.area() > 0.01) g = k.trash(g.subtract(sameAs));
  g = k.trash(
    wasm.CrossSection.union([
      c,
      ...g
        .decompose()
        .map(k.trash)
        .filter(q => k.trash(q.intersect(c)).area() > 1e-3),
    ]),
  );
  const s = top ? -1 : 1,
    blockSize = k.trash(k.trash(wasm.Manifold.extrude(g, D + 0.02)).translate([0, 0, -D])),
    v = [dot3(bounds, x), dot3(bounds, yy)],
    press = top ? highestZ : lowestZ,
    nn = [v[0] * s * Math.sin(angle), v[1] * s * Math.sin(angle), Math.cos(angle)],
    wedge = k.trash(blockSize.trimByPlane(nn, press * s * Math.sin(angle)));
  // Yatan kenarın arkasında et kalmalı; kalmıyorsa yüz karşı duvarı geçmiş, parça kısalmıştır
  const u = [v[0] * s, v[1] * s, 0],
    atEnd = k.trash(
      k
        .trash(k.trash(wasm.Manifold.extrude(c, 0.06)).translate([0, 0, -D - 0.08]))
        .trimByPlane(u, (top ? lowestZ : highestZ) * s - 0.05),
    ),
    volume = atEnd.volume();
  if (volume > 1e-7 && k.trash(atEnd.intersect(L)).volume() < volume * 0.5)
    throw new Error('Bu açıda yüz karşı duvarı geçiyor, küçült');
  return toOld(k, wedge, mat);
}
// Silindir gibi eğri yüzün dilimi mi: yumuşak kenarla değdiği komşusu kendisiyle aynı büyüklükte
function curvePart(T, y) {
  const field = l =>
      l.reduce((t, i) => {
        const [a, b, c] = T.U[i].map(q => T.P[q]);
        return t + len(cross3(subtract3(b, a), subtract3(c, a))) / 2;
      }, 0),
    A = field(y.triangle),
    inner = new Set(y.triangle);
  for (const t of y.triangle) {
    const [a, b, c] = T.U[t];
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const o = T.half.get(T.mainKey(q, p));
      if (o === undefined || inner.has(o) || dot3(T.N[o], y.n) < 0.9) continue;
      const u = T.U[o].map(i => T.P[i]),
        k = findFace(
          T,
          [0, 1, 2].map(i => (u[0][i] + u[1][i] + u[2][i]) / 3),
          T.N[o],
        );
      if (k && field(k.triangle) > A * 0.6 && field(k.triangle) < A * 1.7) return true;
    }
  }
  return false;
}
const inverse4 = (x, y, n, o) => [
  x[0],
  y[0],
  n[0],
  0,
  x[1],
  y[1],
  n[1],
  0,
  x[2],
  y[2],
  n[2],
  0,
  -dot3(x, o),
  -dot3(y, o),
  -dot3(n, o),
  1,
];

export function applyOperation(wasm, k, m, is, number) {
  const kt = readBox(m),
    limit = Math.max(2, Math.hypot(...kt.w) * 0.1); // seçilen yerden bu kadar uzaktaki kenar başka kenardır
  if (is.t === 'fillet' || is.t === 'chamfer') {
    const r = number(is.r);
    if (!(r > 0)) throw new Error('Yarıçap sıfırdan büyük olmalı');
    const T = topology(getMesh(m)),
      v = new Set(),
      minus = [],
      plus = [],
      rod = [];
    for (const p of is.k) {
      const z = nearestChain(T, undo(kt, p));
      if (!z || z.far > limit) throw new Error('İşlemin kenarı artık yok. İşlemi sil ya da yeniden seç');
      if (v.has(z.i)) continue;
      v.add(z.i);
      const c = edgeRod(wasm, k, T, z.z, r, is.t);
      rod.push(c);
      (c.convex ? minus : plus).push(c.m);
    }
    let s = m;
    if (plus.length) s = k.trash(s.add(k.trash(wasm.Manifold.union(plus))));
    if (minus.length) s = k.trash(s.subtract(k.trash(wasm.Manifold.union(minus))));
    const b = s.boundingBox();
    if (
      s.isEmpty() ||
      (!minus.length && [0, 1, 2].some(i => b.min[i] < kt.a[i] - 0.1 || b.max[i] > kt.a[i] + kt.w[i] + 0.1))
    )
      throw new Error(DOES_NOT_FIT);
    validate(m, s, rod);
    return s;
  }
  if (is.t === 'pull') {
    const d = number(is.m);
    if (!d) return m;
    const T = topology(getMesh(m));
    let s = m;
    for (const [p, n] of is.y) {
      const y = findFace(T, undo(kt, p), n);
      if (!y || y.far > limit) throw new Error('İşlemin yüzü artık yok. İşlemi sil ya da yeniden seç');
      const { c, mat } = faceSection(wasm, k, y),
        e = k.trash(k.trash(wasm.Manifold.extrude(c, Math.abs(d) + 0.02)).translate([0, 0, d > 0 ? -0.02 : d])),
        g = toOld(k, e, mat);
      s = k.trash(d > 0 ? s.add(g) : s.subtract(g));
    }
    if (s.isEmpty()) throw new Error('Parçadan geriye bir şey kalmadı');
    return s;
  }
  if (is.t === 'taper') {
    const a = number(is.a);
    if (!a) return m;
    if (!(a > 0 && a <= 60)) throw new Error('Eğim 0 ile 60 derece arasında olmalı');
    const T = topology(getMesh(m)),
      l = is.y.map(([p, n]) => {
        const y = findFace(T, undo(kt, p), n);
        if (!y || y.far > limit) throw new Error('İşlemin yüzü artık yok. İşlemi sil ya da yeniden seç');
        return taper(wasm, k, m, T, y, (a * Math.PI) / 180, is.top);
      });
    const s = k.trash(m.subtract(k.trash(wasm.Manifold.union(l)))),
      tally = q => {
        const e = q.decompose(),
          n = e.length;
        e.forEach(x => x.delete());
        return n;
      };
    if (s.isEmpty() || tally(s) !== tally(m) || s.genus() !== m.genus())
      throw new Error('Bu açı parçayı bozuyor, küçült');
    const b = s.boundingBox();
    if (Math.abs(b.min[2] - kt.a[2]) > 0.01 || Math.abs(b.max[2] - kt.a[2] - kt.w[2]) > 0.01)
      throw new Error('Bu açıda yüzler birbirine kavuşuyor, parça kısalıyor. Küçült');
    return s;
  }
  if (is.t === 'shell') {
    const t = number(is.wall);
    if (!(t > 0)) throw new Error('Et kalınlığı sıfırdan büyük olmalı');
    return shell(wasm, k, m, t, is.y || []);
  }
  if (is.t === 'cut') {
    const n = [0, 0, 0],
      o = Math.max(0, Math.min(100, number(is.o))) / 100;
    n[is.e] = 1;
    const d = kt.a[is.e] + kt.w[is.e] * o;
    let s = k.trash(
      is.top
        ? m.trimByPlane(n, d)
        : m.trimByPlane(
            n.map(q => -q),
            -d,
          ),
    );
    if (s.isEmpty()) throw new Error('Kesim parçanın dışında kaldı');
    if (is.dowelPin) {
      const { x, y } = planeAxes(n),
        mat = [...x, 0, ...y, 0, ...n, 0, ...n.map(q => q * d), 1],
        upright = k.trash(m.transform(inverse3(x, y, n))),
        c = k.trash(upright.slice(d - 1e-4)),
        r = number(is.dowelPin) / 2,
        h = 8,
        l = pinSpot(k, c, r);
      if (!l.length) throw new Error('Kesit pim için dar');
      s = k.trash(
        s.subtract(
          k.trash(
            wasm.Manifold.union(
              l.map(p =>
                k.trash(
                  k
                    .trash(k.trash(wasm.Manifold.cylinder(2 * h, r + 0.15, r + 0.15, 28)).translate([p[0], p[1], -h]))
                    .transform(mat),
                ),
              ),
            ),
          ),
        ),
      );
    }
    return s;
  }
  throw new Error(`Bilinmeyen işlem: ${is.t}`);
}
const inverse3 = (x, y, n) => [x[0], y[0], n[0], 0, x[1], y[1], n[1], 0, x[2], y[2], n[2], 0, 0, 0, 0, 1];
