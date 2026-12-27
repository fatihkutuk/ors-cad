// Parçaya sonradan uygulanan, ölçüsü değiştirilebilen işlemler: yuvarla, pah, çek, kabuk, kes, eğim.
// Seçilen kenar ve yüzler kutuya göre oranla saklanır; parça büyüyünce işlem yerinde kalır.
import { topoloji, enYakinZincir, yuzBul, duzlemEksen, v3cik as cik, v3nok as nok, v3vek as vek, v3bir as bir, v3boy as boy } from './topoloji.js';
export const ISLEM = { yuvarla: ['Kenar yuvarlatma', 'r', 'Yarıçap'], pah: ['Pah', 'r', 'Pah'], cek: ['Yüz çekme', 'm', 'Uzaklık'], kabuk: ['İçini boşaltma', 'et', 'Et kalınlığı'], kes: ['Kesme', 'o', 'Konum (%)'], egim: ['Yüz eğimi', 'a', 'Açı'] };
const kutuOku = m => { const b = m.boundingBox(); return { a: b.min, w: [0, 1, 2].map(i => b.max[i] - b.min[i] || 1) }; };
export const oranla = (k, p) => p.map((v, i) => Math.round((v - k.a[i]) / k.w[i] * 1e5) / 1e5), geriAl = (k, o) => o.map((v, i) => k.a[i] + v * k.w[i]);
const art = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const agAl = m => { const g = m.getMesh(), n = g.numProp, v = n === 3 ? g.vertProperties : Float32Array.from({ length: g.numVert * 3 }, (_, i) => g.vertProperties[Math.floor(i / 3) * n + i % 3]); return { v, u: g.triVerts }; };

function kenarCubugu(wasm, k, T, z, r, tip) {
  const n = z.parca.length, P = z.nokta.map(i => T.P[i]), S = [], teget = [];
  const yer = z.parca.map(([n1, n2], i) => { const t = bir(cik(P[i + 1], P[i])), d1 = bir(vek(n1, t)), d2 = bir(vek(t, n2)); return { t, n1, n2, d1, d2, ic: nok(d1, n2) < 0 }; }), disbukey = yer.filter(q => q.ic).length * 2 >= n;
  for (let i = 0; i <= n; i++) {
    const a = yer[i === 0 ? (z.kapali ? n - 1 : 0) : i - 1], b = yer[i === n ? (z.kapali ? 0 : n - 1) : i], ort = (x, y) => { const s = bir(art(x, y)); return s.map(q => q / Math.max(.4, nok(s, x))); }, t = bir(art(a.t, b.t)), d1 = ort(a.d1, b.d1), d2 = ort(a.d2, b.d2), u1 = bir(d1), u2 = bir(d2), th = Math.acos(Math.max(-1, Math.min(1, nok(u1, u2)))); if (th < .15 || th > 3.05) throw new Error('Bu kenarın açısı uygun değil');
    const L = tip === 'pah' ? r : r / Math.tan(th / 2), p = z.kapali || (i > 0 && i < n) ? P[i] : art(P[i], t, i ? .02 : -.02), dis = bir(art(u1, u2)).map(q => -q * (disbukey ? 1 : 1)), e = .02, p1 = art(p, d1, L), p2 = art(p, d2, L), h = [];
    // apeks azıcık dışarı (dışbükey) ya da gövdenin içine (içbükey) taşar, yüzeyler tam üst üste binmez
    const n1 = b.n1, n2 = b.n2, y = disbukey ? 1 : -1; h.push(art(p, dis, e * 2)); h.push(art(p1, n1, e * y));
    if (tip === 'pah') h.push(p1, p2); else { const m = art(p, bir(art(u1, u2)), r / Math.sin(th / 2)), A = cik(p1, m), B = cik(p2, m), fi = Math.PI - th, K = Math.max(4, Math.min(20, Math.ceil(fi / Math.PI * 24))), ra = bir(A), rb = bir(B), w = Math.acos(Math.max(-1, Math.min(1, nok(ra, rb)))); for (let j = 0; j <= K; j++) { const q = j / K, sa = Math.sin((1 - q) * w) / Math.sin(w), sb = Math.sin(q * w) / Math.sin(w); h.push(art(art(m, ra, sa * boy(A)), rb, sb * boy(B))); } }
    h.push(art(p2, n2, e * y)); S.push(h); teget.push([p1, p2]);
  }
  if (katlanir(P, teget)) { const c = z.kapali && yuzCevresi(wasm, k, P.slice(0, n), yer, r, tip); if (c) return c; throw new Error(TEMIZ_DEGIL); }
  const iz = izle(P, yer, teget, Math.min(.2, .05 + r * .1)); // pay: eğri yüzde teğet noktası yüzeyden az ayrılır
  const M = S[0].length, v = [], tr = [], sayi = z.kapali ? n : n + 1; for (let i = 0; i < sayi; i++) for (const q of S[i]) v.push(...q);
  for (let i = 0; i < n; i++) { const i2 = z.kapali ? (i + 1) % n : i + 1; for (let j = 0; j < M; j++) { const j2 = (j + 1) % M, a = i * M + j, b = i * M + j2, c = i2 * M + j, d = i2 * M + j2; tr.push(a, b, d, a, d, c); } }
  if (!z.kapali) for (let j = 1; j < M - 1; j++) { tr.push(0, j + 1, j); tr.push(n * M, n * M + j, n * M + j + 1); }
  const ku = t => { const g = new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(v), triVerts: Uint32Array.from(t) }); g.merge(); try { return k.cop(new wasm.Manifold(g)); } catch { throw new Error(TEMIZ_DEGIL); } }; let m = ku(tr); if (m.volume() < 0) m = ku(tr.flatMap((_, i) => i % 3 ? [] : [tr[i], tr[i + 2], tr[i + 1]])); return { m, disbukey, iz };
}
// Ölçü kenarın kendi dönüşünden büyükse (2 mm köşeli kutuda 5 mm yuvarlatma) kenar boyunca süpürülen kesici kendi üstüne katlanır
const katlanir = (P, teget) => teget.some((q, i) => i && [0, 1].some(j => { const y = cik(P[i], P[i - 1]); return nok(cik(q[j], teget[i - 1][j]), y) < -.001 * nok(y, y); }));
// O durumda, düz bir yüzün dışbükey çevresi için kesici konturun içeri ötelenmesiyle kurulur: köşe kavisi biter, kenarlar keskin birleşir
function yuzCevresi(wasm, k, P, yer, r, tip) {
  const N = [yer[0].n1, yer[0].n2].find(n => yer.every(q => (nok(q.n1, n) > .9999 && Math.abs(nok(q.n2, n)) < .01) || (nok(q.n2, n) > .9999 && Math.abs(nok(q.n1, n)) < .01))); if (!N || !yer.every(q => q.ic)) return null;
  const { x, y } = duzlemEksen(N), o = P[0], D = P.map(p => { const d = cik(p, o); return [nok(d, x), nok(d, y)]; }), alan = Math.abs(D.reduce((t, [a, b], i) => { const [c, d] = D[(i + 1) % D.length]; return t + a * d - b * c; }, 0) / 2), dis = k.cop(wasm.CrossSection.hull(D)); if (Math.abs(dis.area() - alan) > alan * 1e-3) return null;
  const kat = [], L = [], ote = v => { const c = v > 1e-6 ? k.cop(dis.offset(-v, 'Miter', 4)) : dis; if (c.isEmpty()) throw new Error(SIGMIYOR); return c.toPolygons().flat(); }, koy = (l, h) => l.forEach(([a, b]) => L.push([a, b, h]));
  const Kd = tip === 'pah' ? 1 : 12; for (let i = 0; i <= Kd; i++) { const t = i / Kd * Math.PI / 2; kat.push(tip === 'pah' ? [r * (1 - i), r * i] : [r * (1 - Math.sin(t)), r * (1 - Math.cos(t))]); }
  for (const [ic, h] of kat) koy(ote(ic), -h); koy(ote(0), -r - .1);
  const uc = ([a, b, h]) => o.map((v, i) => v + x[i] * a + y[i] * b + N[i] * h), mat = [...x, 0, ...y, 0, ...N, 0, ...o, 1], blok = k.cop(k.cop(wasm.Manifold.extrude(k.cop(dis.offset(.05, 'Miter', 4)), r + .05)).translate([0, 0, -r])), ustu = k.cop(k.cop(wasm.Manifold.extrude(k.cop(dis.offset(-r, 'Miter', 4)), .11)).translate([0, 0, -.01])), m = k.cop(k.cop(k.cop(blok.subtract(k.cop(wasm.Manifold.hull(L)))).subtract(ustu)).transform(mat));
  const ust = ote(r), kenar = P.map((p, i) => [p, P[(i + 1) % P.length], nok(yer[i].n1, N) > .9 ? yer[i].n2 : yer[i].n1]).sort((a, b) => boy(cik(b[1], b[0])) - boy(cik(a[1], a[0])));
  return { m, disbukey: true, iz: [0, 1, 2, 3, 4].map(i => { const [a, b, n] = kenar[i % kenar.length]; return [[uc([...ust[Math.floor(i * ust.length / 5)], 0]), N, .05], [art(art(a, b).map(v => v / 2), N, -r), n, .05]]; }) };
}
const TEMIZ_DEGIL = 'Bu kenarda temiz bir sonuç çıkmıyor. Ölçüyü değiştir ya da başka kenar seç', SIGMIYOR = 'Bu ölçü kenara sığmıyor, küçült', DIP = 1e-4;
// Kenar boyunca beş yerde, yuvarlatmanın iki komşu yüze değdiği noktalar
function izle(P, yer, teget, e) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + boy(cik(P[i], P[i - 1])));
  return [.1, .3, .5, .7, .9].map(o => { const h = o * L.at(-1); let i = 0; while (i < yer.length - 1 && L[i + 1] < h) i++; const t = (h - L[i]) / (L[i + 1] - L[i] || 1), ara = j => art(teget[i][j].map(v => v * (1 - t)), teget[i + 1][j], t); return [[ara(0), yer[i].n1, e], [ara(1), yer[i].n2, e]]; });
}
// Sonuç kapalı bir katı olsa da yanlış olabilir. Yuvarlatma ve pah delik ya da parça sayısını değiştirmez, değdiği yüzler de yerinde kalır.
// Bir yerde komşu bir delik olabilir, uçları da köşedeki öteki yuvarlatma yemiş olabilir: hem orta nokta hem çoğunluk boştaysa ölçü sığmıyor demektir.
function denetle(once, sonra, cubuk) {
  for (const { iz } of cubuk) for (const j of [0, 1]) {
    // Değme noktası tam yüzeydeyse (düz yüz) hemen altına bakılır; eğri yüzde nokta yüzeyden az ayrılır, orada pay bırakılır
    const l = iz.map(q => q[j]), alt = once.windingNumber(l.map(([p, n]) => art(p, n, -DIP))), dis = once.windingNumber(l.map(([p, n]) => art(p, n, DIP))), bak = l.map(([p, n, e], i) => art(p, n, alt[i] > 0 && dis[i] < 1 ? -DIP : -e));
    for (const m of [once, sonra]) { const w = m.windingNumber(bak); if (w[2] < 1 && w.filter(x => x < 1).length > 2) throw new Error(SIGMIYOR); }
  }
  const say = m => { const l = m.decompose(), n = l.length; l.forEach(q => q.delete()); return n; };
  if (sonra.genus() !== once.genus() || say(sonra) !== say(once)) throw new Error(TEMIZ_DEGIL);
}
function yuzKesit(wasm, k, y) { const { x, y: yy } = duzlemEksen(y.n), o = y.halka[0][0]; const c = k.cop(new wasm.CrossSection(y.halka.map(h => h.map(p => { const d = cik(p, o); return [nok(d, x), nok(d, yy)]; })))); return { c, mat: [...x, 0, ...yy, 0, ...y.n, 0, ...o, 1] }; }
function eskiyeCevir(k, m, mat) { return k.cop(m.transform(mat)); }

function kabuk(wasm, k, m, t, acik) {
  const M = wasm.Manifold, T = topoloji(agAl(m)), kt = kutuOku(m), yuz = acik.map(([p, n]) => yuzBul(T, geriAl(kt, p), n)); if (yuz.some(y => !y || y.uzak > Math.max(2, Math.hypot(...kt.w) * .1))) throw new Error('Açık bırakılacak yüz bulunamadı'); if (2 * t >= Math.min(...kt.w)) throw new Error('Et kalınlığı parçaya göre fazla');
  const hk = k.cop(m.hull()), acikMi = n => yuz.some(y => nok(y.n, n) > .9998); let ic;
  if (hk.volume() - m.volume() < m.volume() * .002) { // dışbükey: her yüzey içeri kaydırılır
    const pl = new Map(); T.U.forEach(([a], i) => { const n = T.N[i], d = nok(n, T.P[a]); pl.set(n.map(q => Math.round(q * 400)).join() + '|' + Math.round(d * 20), [n, d]); }); if (pl.size > 900) { ic = k.cop(k.cop(k.cop(m.translate(kt.a.map((q, i) => -q - kt.w[i] / 2))).scale(kt.w.map(w => (w - 2 * t) / w))).translate(kt.a.map((q, i) => q + kt.w[i] / 2))); for (const y of yuz) { const { c, mat } = yuzKesit(wasm, k, y), dr = k.cop(c.offset(-t, 'Round', 2, 48)); ic = k.cop(ic.add(eskiyeCevir(k, k.cop(k.cop(M.extrude(dr, 2 * t + 1)).translate([0, 0, -2 * t])), mat))); } }
    else { const b = k.cop(k.cop(M.cube(kt.w.map(w => w + 4))).translate(kt.a.map(q => q - 2))); ic = b; for (const [n, d] of pl.values()) if (!acikMi(n)) ic = k.cop(ic.trimByPlane(n.map(q => -q), -(d - t))); }
  } else {
    // sabit kesitli gövde: açık yüzün (ya da tabanın) kesiti içeri ötelenip yükseltilir
    const y = yuz[0] || yuzBul(T, [kt.a[0] + kt.w[0] / 2, kt.a[1] + kt.w[1] / 2, kt.a[2]], [0, 0, -1]), us = y && yuzKesit(wasm, k, y); let ok = false;
    if (us) { const tum = T.P.map(p => nok(cik(p, y.halka[0][0]), y.n)), H = -tum.reduce((a, b) => Math.min(a, b), 0), dz = eskiyeCevir(k, k.cop(k.cop(M.extrude(us.c, H)).translate([0, 0, -H])), us.mat); if (Math.abs(dz.volume() - m.volume()) < m.volume() * .002 && yuz.length < 3) { const dr = k.cop(us.c.offset(-t, 'Round', 2, 48)); if (dr.isEmpty()) throw new Error('Et kalınlığı parçaya göre fazla'); const alt = yuz.length > 1 && nok(yuz[1].n, y.n) < -.99 ? -1 : t; if (yuz.length > 1 && alt === t) throw new Error('Bu şekilde yalnız karşılıklı iki yüz açık bırakılabilir'); const ust = yuz.length ? 1 : -t; ic = eskiyeCevir(k, k.cop(k.cop(M.extrude(dr, H - alt + ust)).translate([0, 0, -H + alt])), us.mat); ok = true; } }
    if (!ok) { if (T.U.length > 700) throw new Error('Bu şekil içini boşaltmak için fazla karmaşık. Birleştirmeden önce parçaları tek tek boşalt'); ic = k.cop(m.minkowskiDifference(k.cop(M.sphere(t, 8)))); for (const q of yuz) { const { c, mat } = yuzKesit(wasm, k, q), dr = k.cop(c.offset(-t, 'Round', 2, 32)); ic = k.cop(ic.add(eskiyeCevir(k, k.cop(k.cop(M.extrude(dr, t + 1.02)).translate([0, 0, -t - .02])), mat))); } }
  }
  if (ic.isEmpty()) throw new Error('Et kalınlığı parçaya göre fazla'); return k.cop(m.subtract(ic));
}
// Kesit içinde, kenarlardan uzak iki pim yeri
function pimYeri(k, c, r) { const g = k.cop(c.offset(-(r + 1.2), 'Round', 2, 24)); if (g.isEmpty()) return []; const p = g.toPolygons().flat(); if (!p.length) return []; let en = -1, s = [p[0]]; const l = p.length > 160 ? p.filter((_, i) => i % Math.ceil(p.length / 160) === 0) : p; for (const a of l) for (const b of l) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > en) { en = d; s = d > 3 * r + 2 ? [a, b] : [a]; } } return s; }

// Yan yüzü alt kenarından (ust: üst kenarından) çevirip içeri yatırır. Yüzün önündeki malzeme kama olarak kesilir.
function egim(wasm, k, m, T, y, aci, ust) {
  const n = y.n, z = [0, 0, 1], yatay = Math.hypot(n[0], n[1]); if (yatay < .1) throw new Error('Eğim yalnız yan yüzlere verilir, üst ve alt yüze verilmez');
  if (egriParca(T, y)) throw new Error('Eğri yüzeye eğim verilmez, düz bir yan yüz seç');
  const { c, mat } = yuzKesit(wasm, k, y), o = y.halka[0][0], P = y.halka.flat(), yk = bir(art(z, n, -n[2])), h = P.map(p => nok(cik(p, o), yk)), enAlt = Math.min(...h), enUst = Math.max(...h), H = enUst - enAlt, D = H * Math.tan(aci) + .01;
  const x = mat.slice(0, 3), yy = mat.slice(4, 7), kt = kutuOku(m), en = Math.hypot(...kt.w), L = k.cop(m.transform(ters4(x, yy, n, o)));
  // Dışbükey kenarda kama yüzün yanına taşmalı (altıgenin köşesinde kıymık kalmasın); yükselen komşuya ve aynı düzlemdeki başka yüze girmemeli
  const kaba = k.cop(L.slice(.03)), esit = k.cop(k.cop(L.slice(-.001)).subtract(kaba)), ayni = k.cop(esit.subtract(k.cop(c.offset(.02, 'Miter', 2)))), pay = Math.min(en, 4 * D + Math.sqrt(2 * en * D)); let g = k.cop(c.offset(pay, 'Miter', 2));
  if (!kaba.isEmpty()) g = k.cop(g.subtract(kaba)); if (ayni.area() > .01) g = k.cop(g.subtract(ayni)); g = k.cop(wasm.CrossSection.union([c, ...g.decompose().map(k.cop).filter(q => k.cop(q.intersect(c)).area() > 1e-3)]));
  const s = ust ? -1 : 1, blok = k.cop(k.cop(wasm.Manifold.extrude(g, D + .02)).translate([0, 0, -D])), v = [nok(yk, x), nok(yk, yy)], bas = ust ? enUst : enAlt, nn = [v[0] * s * Math.sin(aci), v[1] * s * Math.sin(aci), Math.cos(aci)], kama = k.cop(blok.trimByPlane(nn, bas * s * Math.sin(aci)));
  // Yatan kenarın arkasında et kalmalı; kalmıyorsa yüz karşı duvarı geçmiş, parça kısalmıştır
  const u = [v[0] * s, v[1] * s, 0], ucta = k.cop(k.cop(k.cop(wasm.Manifold.extrude(c, .06)).translate([0, 0, -D - .08])).trimByPlane(u, (ust ? enAlt : enUst) * s - .05)), hac = ucta.volume(); if (hac > 1e-7 && k.cop(ucta.intersect(L)).volume() < hac * .5) throw new Error('Bu açıda yüz karşı duvarı geçiyor, küçült');
  return eskiyeCevir(k, kama, mat);
}
// Silindir gibi eğri yüzün dilimi mi: yumuşak kenarla değdiği komşusu kendisiyle aynı büyüklükte
function egriParca(T, y) {
  const alan = l => l.reduce((t, i) => { const [a, b, c] = T.U[i].map(q => T.P[q]); return t + boy(vek(cik(b, a), cik(c, a))) / 2; }, 0), A = alan(y.ucgen), ic = new Set(y.ucgen);
  for (const t of y.ucgen) { const [a, b, c] = T.U[t]; for (const [p, q] of [[a, b], [b, c], [c, a]]) { const o = T.yari.get(T.anah(q, p)); if (o === undefined || ic.has(o) || nok(T.N[o], y.n) < .9) continue; const u = T.U[o].map(i => T.P[i]), k = yuzBul(T, [0, 1, 2].map(i => (u[0][i] + u[1][i] + u[2][i]) / 3), T.N[o]); if (k && alan(k.ucgen) > A * .6 && alan(k.ucgen) < A * 1.7) return true; } } return false;
}
const ters4 = (x, y, n, o) => [x[0], y[0], n[0], 0, x[1], y[1], n[1], 0, x[2], y[2], n[2], 0, -nok(x, o), -nok(y, o), -nok(n, o), 1];

export function islemUygula(wasm, k, m, is, sayi) {
  const kt = kutuOku(m), sinir = Math.max(2, Math.hypot(...kt.w) * .1); // seçilen yerden bu kadar uzaktaki kenar başka kenardır
  if (is.t === 'yuvarla' || is.t === 'pah') { const r = sayi(is.r); if (!(r > 0)) throw new Error('Yarıçap sıfırdan büyük olmalı'); const T = topoloji(agAl(m)), v = new Set(), eksi = [], arti = [], cubuk = []; for (const p of is.k) { const z = enYakinZincir(T, geriAl(kt, p)); if (!z || z.uzak > sinir) throw new Error('İşlemin kenarı artık yok. İşlemi sil ya da yeniden seç'); if (v.has(z.i)) continue; v.add(z.i); const c = kenarCubugu(wasm, k, T, z.z, r, is.t); cubuk.push(c); (c.disbukey ? eksi : arti).push(c.m); }
    let s = m; if (arti.length) s = k.cop(s.add(k.cop(wasm.Manifold.union(arti)))); if (eksi.length) s = k.cop(s.subtract(k.cop(wasm.Manifold.union(eksi)))); const b = s.boundingBox(); if (s.isEmpty() || (!eksi.length && [0, 1, 2].some(i => b.min[i] < kt.a[i] - .1 || b.max[i] > kt.a[i] + kt.w[i] + .1))) throw new Error(SIGMIYOR); denetle(m, s, cubuk); return s; }
  if (is.t === 'cek') { const d = sayi(is.m); if (!d) return m; const T = topoloji(agAl(m)); let s = m; for (const [p, n] of is.y) { const y = yuzBul(T, geriAl(kt, p), n); if (!y || y.uzak > sinir) throw new Error('İşlemin yüzü artık yok. İşlemi sil ya da yeniden seç'); const { c, mat } = yuzKesit(wasm, k, y), e = k.cop(k.cop(wasm.Manifold.extrude(c, Math.abs(d) + .02)).translate([0, 0, d > 0 ? -.02 : d])), g = eskiyeCevir(k, e, mat); s = k.cop(d > 0 ? s.add(g) : s.subtract(g)); } if (s.isEmpty()) throw new Error('Parçadan geriye bir şey kalmadı'); return s; }
  if (is.t === 'egim') {
    const a = sayi(is.a); if (!a) return m; if (!(a > 0 && a <= 60)) throw new Error('Eğim 0 ile 60 derece arasında olmalı'); const T = topoloji(agAl(m)), l = is.y.map(([p, n]) => { const y = yuzBul(T, geriAl(kt, p), n); if (!y || y.uzak > sinir) throw new Error('İşlemin yüzü artık yok. İşlemi sil ya da yeniden seç'); return egim(wasm, k, m, T, y, a * Math.PI / 180, is.ust); });
    const s = k.cop(m.subtract(k.cop(wasm.Manifold.union(l)))), say = q => { const e = q.decompose(), n = e.length; e.forEach(x => x.delete()); return n; }; if (s.isEmpty() || say(s) !== say(m) || s.genus() !== m.genus()) throw new Error('Bu açı parçayı bozuyor, küçült'); const b = s.boundingBox(); if (Math.abs(b.min[2] - kt.a[2]) > .01 || Math.abs(b.max[2] - kt.a[2] - kt.w[2]) > .01) throw new Error('Bu açıda yüzler birbirine kavuşuyor, parça kısalıyor. Küçült'); return s;
  }
  if (is.t === 'kabuk') { const t = sayi(is.et); if (!(t > 0)) throw new Error('Et kalınlığı sıfırdan büyük olmalı'); return kabuk(wasm, k, m, t, is.y || []); }
  if (is.t === 'kes') { const n = [0, 0, 0], o = Math.max(0, Math.min(100, sayi(is.o))) / 100; n[is.e] = 1; const d = kt.a[is.e] + kt.w[is.e] * o; let s = k.cop(is.ust ? m.trimByPlane(n, d) : m.trimByPlane(n.map(q => -q), -d)); if (s.isEmpty()) throw new Error('Kesim parçanın dışında kaldı'); if (is.pim) { const { x, y } = duzlemEksen(n), mat = [...x, 0, ...y, 0, ...n, 0, ...n.map(q => q * d), 1], dik = k.cop(m.transform(ters3(x, y, n))), c = k.cop(dik.slice(d - 1e-4)), r = sayi(is.pim) / 2, h = 8, l = pimYeri(k, c, r); if (!l.length) throw new Error('Kesit pim için dar'); s = k.cop(s.subtract(k.cop(wasm.Manifold.union(l.map(p => k.cop(k.cop(k.cop(wasm.Manifold.cylinder(2 * h, r + .15, r + .15, 28)).translate([p[0], p[1], -h])).transform(mat))))))); } return s; }
  throw new Error(`Bilinmeyen işlem: ${is.t}`);
}
const ters3 = (x, y, n) => [x[0], y[0], n[0], 0, x[1], y[1], n[1], 0, x[2], y[2], n[2], 0, 0, 0, 0, 1];
