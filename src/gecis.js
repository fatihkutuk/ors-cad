// Kesitten katı üreten iki eskiz işlemi: geçiş (kesitler arası) ve süpürme (kesit bir yol boyunca).
import { isaretliAlan } from './yazi.js';
const EN = 1e-7;
// Kapalı çizgiyi çevre uzunluğuna göre 0..1 arasında okur
function cevreOku(p) {
  const L = [0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }); const top = L.at(-1);
  return { t: L.slice(0, -1).map(v => v / top), al(t) { const h = (t - Math.floor(t)) * top; let i = 0, j = p.length; while (j - i > 1) { const o = (i + j) >> 1; if (L[o] <= h) i = o; else j = o; } const a = p[i], b = p[(i + 1) % p.length], q = (h - L[i]) / (L[i + 1] - L[i] || 1); return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; } };
}
const orta = p => { const X = p.map(a => a[0]), Y = p.map(a => a[1]); return [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2]; };
// İkinci kesitin başlangıcı, birincinin karşısına en yakın düşen yerdir; yoksa gövde burulur
function hizala(A, B, a0, b0) {
  const n = 72, P = Array.from({ length: n }, (_, i) => { const q = A.al(i / n); return [q[0] - a0[0], q[1] - a0[1]]; }); let en = Infinity, s = 0;
  for (const k of [...B.t, ...Array.from({ length: 360 }, (_, i) => i / 360)]) { let f = 0; for (let i = 0; i < n && f < en; i++) { const q = B.al(i / n + k); f += (q[0] - b0[0] - P[i][0]) ** 2 + (q[1] - b0[1] - P[i][1]) ** 2; } if (f < en - 1e-9) { en = f; s = k; } } return s;
}
const tasmaz = (x, y) => x * y > 0 ? 2 * x * y / (x + y) : 0;
const agdan = (wasm, k, v, t) => { const g = new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(v), triVerts: Uint32Array.from(t) }); g.merge(); return k.cop(new wasm.Manifold(g)); };

// kesitler: aşağıdan yukarı, her biri tek kapalı çizgi. Aralık eşittir; yumusak olunca duvar kesitlerden kırılmadan geçer.
export function gecisYap(wasm, k, kesitler, h, { ortala = true, yumusak = false } = {}) {
  const P = kesitler.map(p => isaretliAlan(p) < 0 ? [...p].reverse() : p), m0 = P.map(orta), O = P.map(cevreOku), bas = [0], say = P.length - 1;
  for (let i = 1; i < P.length; i++) { const A = { al: t => O[i - 1].al(t + bas[i - 1]) }; bas.push(hizala(A, O[i], m0[i - 1], m0[i])); }
  const T = [...new Set(O.flatMap((o, i) => o.t.map(t => { const q = t - bas[i]; return Math.round((q - Math.floor(q)) * 1e7) / 1e7 % 1; })))].sort((a, b) => a - b), n = T.length;
  const halka = O.map((o, i) => T.map(t => { const q = o.al(t + bas[i] + (t ? 0 : EN / 10)); return ortala ? [q[0] - m0[i][0] + m0[0][0], q[1] - m0[i][1] + m0[0][1]] : q; }));
  const adim = yumusak ? 16 : 1, kat = [];
  for (let i = 0; i <= say * adim; i++) {
    const s = Math.min(say - 1, Math.floor(i / adim)), q = i / adim - s, z = h * i / (say * adim), a = halka[s], b = halka[s + 1], o = halka[Math.max(0, s - 1)], c = halka[Math.min(say, s + 2)];
    if (!yumusak) { kat.push([z, q ? b : a]); continue; }
    // uçlarda duvar dik başlar ve biter, aradaki kesitlerden kırılmadan geçer. Eğim iki komşu farkın harmonik ortasıdır: duvar hiçbir yerde kesitlerin dışına taşmaz, dar kesitin iki yanında duvarlar birbirini geçmez
    const h1 = 2 * q ** 3 - 3 * q * q + 1, h2 = q ** 3 - 2 * q * q + q, h3 = -2 * q ** 3 + 3 * q * q, h4 = q ** 3 - q * q;
    kat.push([z, a.map((p, j) => [0, 1].map(e => h1 * p[e] + h3 * b[j][e] + h2 * (s ? tasmaz(p[e] - o[j][e], b[j][e] - p[e]) : 0) + h4 * (s < say - 1 ? tasmaz(b[j][e] - p[e], c[j][e] - b[j][e]) : 0)))]);
  }
  for (let i = 0; i < kat.length; i++) for (const q of i < kat.length - 1 ? [0, .5] : [0]) { // hiçbir yükseklikte duvar duvara girmemeli
    const l = q ? kat[i][1].map((p, j) => [0, 1].map(e => p[e] + (kat[i + 1][1][j][e] - p[e]) * q)) : kat[i][1], a = isaretliAlan(l), c = k.cop(new wasm.CrossSection([l], 'Positive')); if (!(a > 0) || Math.abs(c.area() - a) > a * 2e-3) throw new Error('Bu kesitler arasında düzgün geçiş çıkmıyor. Şekilleri birbirine benzet ya da araya bir kesit ekle');
  }
  const v = kat.flatMap(([z, l]) => l.flatMap(p => [p[0], p[1], z])), t = [], alt = wasm.triangulate([kat[0][1]]), ust = wasm.triangulate([kat.at(-1)[1]]), son = (kat.length - 1) * n;
  for (const [a, b, c] of alt) t.push(a, c, b); for (const [a, b, c] of ust) t.push(son + a, son + b, son + c);
  for (let i = 0; i < kat.length - 1; i++) for (let j = 0; j < n; j++) { const j2 = (j + 1) % n, a = i * n + j, b = i * n + j2, c = a + n, d = b + n; t.push(a, b, d, a, d, c); }
  return agdan(wasm, k, v, t);
}

// Yolun her parçası ayrı katıdır, köşede açıortay düzleminde birleşir; yol kendini kesse de sonuç tek gövde olur.
// Kesitin eni yola dik, boyu yukarı durur. yukselis: yolun sonu başından bu kadar yukarıdadır.
export function supurYap(wasm, k, kesit, yol, kapali, yukselis = 0) {
  const p = yol.filter((a, i) => !i || Math.hypot(a[0] - yol[i - 1][0], a[1] - yol[i - 1][1]) > 1e-6); if (kapali && p.length > 1 && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 1e-6) p.pop();
  const n = p.length, sayi = kapali ? n : n - 1; if (sayi < 1) throw new Error('Yol çok kısa'); if (sayi > 700) throw new Error('Yol çok uzun ya da çok kıvrımlı'); if (kapali && yukselis) throw new Error('Kapalı yolun sonu yükselemez, "Uç yüksekliği" 0 olmalı');
  const b = kesit.bounds(), ox = (b.min[0] + b.max[0]) / 2, w = (b.max[0] - b.min[0]) / 2, D = kesit.toPolygons().map(l => l.map(q => [q[0] - ox, q[1] - b.min[1]])), N = D.flat(), uc = wasm.triangulate(D);
  const yon = Array.from({ length: sayi }, (_, i) => { const a = p[i], c = p[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return { t: [(c[0] - a[0]) / L, (c[1] - a[1]) / L], L }; }), top = yon.reduce((t, y) => t + y.L, 0); let gid = 0;
  const kose = Array.from({ length: n }, (_, i) => { const a = yon[kapali ? (i + sayi - 1) % sayi : Math.max(0, i - 1)], c = yon[kapali ? i : Math.min(sayi - 1, i)], s = [a.t[0] + c.t[0], a.t[1] + c.t[1]], L = Math.hypot(...s), cs = L / 2, z = yukselis * gid / top; if (i < sayi) gid += yon[i].L; if (cs < .3) throw new Error('Yolda çok keskin bir dönüş var. Köşeyi aç ya da yay kullan'); return { m: [s[1] / L / cs, -s[0] / L / cs], z }; });
  const govde = [];
  for (let i = 0; i < sayi; i++) {
    const j = (i + 1) % n, A = kose[i], B = kose[j], t = yon[i].t; for (const u of [-w, w]) if ((p[j][0] + B.m[0] * u - p[i][0] - A.m[0] * u) * t[0] + (p[j][1] + B.m[1] * u - p[i][1] - A.m[1] * u) * t[1] <= 0) throw new Error('Yolun dönüşü kesite göre dar. Dönüşü genişlet ya da kesiti küçült');
    const v = [[p[i], A], [p[j], B]].flatMap(([q, c]) => N.flatMap(([u, y]) => [q[0] + c.m[0] * u, q[1] + c.m[1] * u, y + c.z])), tr = [], M = N.length; for (const [a, c, d] of uc) tr.push(a, c, d, M + a, M + d, M + c); let o = 0; for (const l of D) { l.forEach((_, e) => { const a = o + e, c = o + (e + 1) % l.length; tr.push(c, a, M + a, c, M + a, M + c); }); o += l.length; }
    govde.push(agdan(wasm, k, v, tr));
  }
  return govde.length === 1 ? govde[0] : k.cop(wasm.Manifold.union(govde));
}
