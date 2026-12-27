// Kesitten katı üreten iki eskiz işlemi: geçiş (kesitler arası) ve süpürme (kesit bir yol boyunca).
import { signedArea } from '../io/fonts.js';
const BEST = 1e-7;
// Kapalı çizgiyi çevre uzunluğuna göre 0..1 arasında okur
function readContour(p) {
  const L = [0];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  });
  const top = L.at(-1);
  return {
    t: L.slice(0, -1).map(v => v / top),
    take(t) {
      const h = (t - Math.floor(t)) * top;
      let i = 0,
        j = p.length;
      while (j - i > 1) {
        const o = (i + j) >> 1;
        if (L[o] <= h) i = o;
        else j = o;
      }
      const a = p[i],
        b = p[(i + 1) % p.length],
        q = (h - L[i]) / (L[i + 1] - L[i] || 1);
      return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
    },
  };
}
const middle = p => {
  const X = p.map(a => a[0]),
    Y = p.map(a => a[1]);
  return [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2];
};
// İkinci kesitin başlangıcı, birincinin karşısına en yakın düşen yerdir; yoksa gövde burulur
function align(A, B, a0, b0) {
  const n = 72,
    P = Array.from({ length: n }, (_, i) => {
      const q = A.take(i / n);
      return [q[0] - a0[0], q[1] - a0[1]];
    });
  let wide = Infinity,
    s = 0;
  for (const k of [...B.t, ...Array.from({ length: 360 }, (_, i) => i / 360)]) {
    let f = 0;
    for (let i = 0; i < n && f < wide; i++) {
      const q = B.take(i / n + k);
      f += (q[0] - b0[0] - P[i][0]) ** 2 + (q[1] - b0[1] - P[i][1]) ** 2;
    }
    if (f < wide - 1e-9) {
      wide = f;
      s = k;
    }
  }
  return s;
}
const noOverflow = (x, y) => (x * y > 0 ? (2 * x * y) / (x + y) : 0);
const fromMesh = (wasm, k, v, t) => {
  const g = new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(v), triVerts: Uint32Array.from(t) });
  g.merge();
  return k.trash(new wasm.Manifold(g));
};

// kesitler: aşağıdan yukarı, her biri tek kapalı çizgi. Aralık eşittir; yumusak olunca duvar kesitlerden kırılmadan geçer.
export function makeLoft(wasm, k, sections, h, { centred = true, soft = false } = {}) {
  const P = sections.map(p => (signedArea(p) < 0 ? [...p].reverse() : p)),
    m0 = P.map(middle),
    O = P.map(readContour),
    press = [0],
    tally = P.length - 1;
  for (let i = 1; i < P.length; i++) {
    const A = { take: t => O[i - 1].take(t + press[i - 1]) };
    press.push(align(A, O[i], m0[i - 1], m0[i]));
  }
  const T = [
      ...new Set(
        O.flatMap((o, i) =>
          o.t.map(t => {
            const q = t - press[i];
            return (Math.round((q - Math.floor(q)) * 1e7) / 1e7) % 1;
          }),
        ),
      ),
    ].sort((a, b) => a - b),
    n = T.length;
  const ring = O.map((o, i) =>
    T.map(t => {
      const q = o.take(t + press[i] + (t ? 0 : BEST / 10));
      return centred ? [q[0] - m0[i][0] + m0[0][0], q[1] - m0[i][1] + m0[0][1]] : q;
    }),
  );
  const step = soft ? 16 : 1,
    layer = [];
  for (let i = 0; i <= tally * step; i++) {
    const s = Math.min(tally - 1, Math.floor(i / step)),
      q = i / step - s,
      z = (h * i) / (tally * step),
      a = ring[s],
      b = ring[s + 1],
      o = ring[Math.max(0, s - 1)],
      c = ring[Math.min(tally, s + 2)];
    if (!soft) {
      layer.push([z, q ? b : a]);
      continue;
    }
    // uçlarda duvar dik başlar ve biter, aradaki kesitlerden kırılmadan geçer. Eğim iki komşu farkın harmonik ortasıdır: duvar hiçbir yerde kesitlerin dışına taşmaz, dar kesitin iki yanında duvarlar birbirini geçmez
    const h1 = 2 * q ** 3 - 3 * q * q + 1,
      h2 = q ** 3 - 2 * q * q + q,
      h3 = -2 * q ** 3 + 3 * q * q,
      h4 = q ** 3 - q * q;
    layer.push([
      z,
      a.map((p, j) =>
        [0, 1].map(
          e =>
            h1 * p[e] +
            h3 * b[j][e] +
            h2 * (s ? noOverflow(p[e] - o[j][e], b[j][e] - p[e]) : 0) +
            h4 * (s < tally - 1 ? noOverflow(b[j][e] - p[e], c[j][e] - b[j][e]) : 0),
        ),
      ),
    ]);
  }
  for (let i = 0; i < layer.length; i++)
    for (const q of i < layer.length - 1 ? [0, 0.5] : [0]) {
      // hiçbir yükseklikte duvar duvara girmemeli
      const l = q ? layer[i][1].map((p, j) => [0, 1].map(e => p[e] + (layer[i + 1][1][j][e] - p[e]) * q)) : layer[i][1],
        a = signedArea(l),
        c = k.trash(new wasm.CrossSection([l], 'Positive'));
      if (!(a > 0) || Math.abs(c.area() - a) > a * 2e-3)
        throw new Error(
          'Bu kesitler arasında düzgün geçiş çıkmıyor. Şekilleri birbirine benzet ya da araya bir kesit ekle',
        );
    }
  const v = layer.flatMap(([z, l]) => l.flatMap(p => [p[0], p[1], z])),
    t = [],
    bottom = wasm.triangulate([layer[0][1]]),
    top = wasm.triangulate([layer.at(-1)[1]]),
    last = (layer.length - 1) * n;
  for (const [a, b, c] of bottom) t.push(a, c, b);
  for (const [a, b, c] of top) t.push(last + a, last + b, last + c);
  for (let i = 0; i < layer.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n,
        a = i * n + j,
        b = i * n + j2,
        c = a + n,
        d = b + n;
      t.push(a, b, d, a, d, c);
    }
  return fromMesh(wasm, k, v, t);
}

// Yolun her parçası ayrı katıdır, köşede açıortay düzleminde birleşir; yol kendini kesse de sonuç tek gövde olur.
// Kesitin eni yola dik, boyu yukarı durur. yukselis: yolun sonu başından bu kadar yukarıdadır.
export function makeSweep(wasm, k, section2d, path, closed, rise = 0) {
  const p = path.filter((a, i) => !i || Math.hypot(a[0] - path[i - 1][0], a[1] - path[i - 1][1]) > 1e-6);
  if (closed && p.length > 1 && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 1e-6) p.pop();
  const n = p.length,
    number = closed ? n : n - 1;
  if (number < 1) throw new Error('Yol çok kısa');
  if (number > 700) throw new Error('Yol çok uzun ya da çok kıvrımlı');
  if (closed && rise) throw new Error('Kapalı yolun sonu yükselemez, "Uç yüksekliği" 0 olmalı');
  const b = section2d.bounds(),
    ox = (b.min[0] + b.max[0]) / 2,
    w = (b.max[0] - b.min[0]) / 2,
    D = section2d.toPolygons().map(l => l.map(q => [q[0] - ox, q[1] - b.min[1]])),
    N = D.flat(),
    end = wasm.triangulate(D);
  const direction = Array.from({ length: number }, (_, i) => {
      const a = p[i],
        c = p[(i + 1) % n],
        L = Math.hypot(c[0] - a[0], c[1] - a[1]);
      return { t: [(c[0] - a[0]) / L, (c[1] - a[1]) / L], L };
    }),
    top = direction.reduce((t, y) => t + y.L, 0);
  let travelled = 0;
  const cornerRadius = Array.from({ length: n }, (_, i) => {
    const a = direction[closed ? (i + number - 1) % number : Math.max(0, i - 1)],
      c = direction[closed ? i : Math.min(number - 1, i)],
      s = [a.t[0] + c.t[0], a.t[1] + c.t[1]],
      L = Math.hypot(...s),
      cs = L / 2,
      z = (rise * travelled) / top;
    if (i < number) travelled += direction[i].L;
    if (cs < 0.3) throw new Error('Yolda çok keskin bir dönüş var. Köşeyi aç ya da yay kullan');
    return { m: [s[1] / L / cs, -s[0] / L / cs], z };
  });
  const body = [];
  for (let i = 0; i < number; i++) {
    const j = (i + 1) % n,
      A = cornerRadius[i],
      B = cornerRadius[j],
      t = direction[i].t;
    for (const u of [-w, w])
      if (
        (p[j][0] + B.m[0] * u - p[i][0] - A.m[0] * u) * t[0] + (p[j][1] + B.m[1] * u - p[i][1] - A.m[1] * u) * t[1] <=
        0
      )
        throw new Error('Yolun dönüşü kesite göre dar. Dönüşü genişlet ya da kesiti küçült');
    const v = [
        [p[i], A],
        [p[j], B],
      ].flatMap(([q, c]) => N.flatMap(([u, y]) => [q[0] + c.m[0] * u, q[1] + c.m[1] * u, y + c.z])),
      tr = [],
      M = N.length;
    for (const [a, c, d] of end) tr.push(a, c, d, M + a, M + d, M + c);
    let o = 0;
    for (const l of D) {
      l.forEach((_, e) => {
        const a = o + e,
          c = o + ((e + 1) % l.length);
        tr.push(c, a, M + a, c, M + a, M + c);
      });
      o += l.length;
    }
    body.push(fromMesh(wasm, k, v, tr));
  }
  return body.length === 1 ? body[0] : k.trash(wasm.Manifold.union(body));
}
