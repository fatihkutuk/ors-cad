// Parça kütüphanesi. Her parça: ad, grup, alanlar (varsayılanlar) ve yap(k, p) → Manifold.
// k = { M: Manifold, C: CrossSection, cop: geçici nesneleri toplayan işlev }
import { spurFields, spurGear, hasSpurOptions, buildSpur } from './gears/spur.js';
export const TAU = Math.PI * 2;
export const seg = r => Math.max(16, Math.min(128, Math.ceil(TAU * Math.abs(r) / 0.7 / 4) * 4));
export const poz = (v, ad) => { if (!(v > 0)) throw new Error(`${ad} sıfırdan büyük olmalı`); return v; };
export const f = (e, v, ek = {}) => ({ e, v, ...ek });

export function yuvarlakDortgen(k, x, y, r) {
  r = Math.max(0, Math.min(r, x / 2 - .01, y / 2 - .01));
  if (r < .01) return k.cop(k.C.square([x, y], true));
  const h = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => k.cop(k.cop(k.C.circle(r, seg(r))).translate([a * (x / 2 - r), b * (y / 2 - r)])));
  return k.cop(k.C.hull(h));
}
export const silindir = (k, r, h, r2 = r) => k.cop(k.M.cylinder(h, r, r2, seg(Math.max(r, r2))));
export const tasi = (k, m, x, y, z) => k.cop(m.translate([x, y, z]));
export const cik = (k, a, b) => k.cop(a.subtract(b));
export const birlestir = (k, l) => k.cop(k.M.union(l));
export const koseler = (x, y) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [a * x, b * y]);

// Metrik dişler (ISO kaba diş): çap → adım, anahtar ağzı, somun yüksekliği, başlık yüksekliği
export const METRIK = { 2: [.4, 4, 1.6, 1.4], 2.5: [.45, 5, 2, 1.7], 3: [.5, 5.5, 2.4, 2], 4: [.7, 7, 3.2, 2.8], 5: [.8, 8, 4.7, 3.5], 6: [1, 10, 5.2, 4], 8: [1.25, 13, 6.8, 5.3], 10: [1.5, 16, 8.4, 6.4], 12: [1.75, 18, 10.8, 7.5], 16: [2, 24, 14.8, 10] };
export const METRIKLER = Object.keys(METRIK).sort((a, b) => a - b); // '2.5' anahtarı sayı sırasında sona düşer
export function metrik(d) { const m = METRIK[d]; if (!m) throw new Error(`M${d} listede yok (${Object.keys(METRIK).map(x => 'M' + x).join(', ')})`); return { adim: m[0], sw: m[1], somun: m[2], bas: m[3] }; }

// Vida dişi: eksenel üçgen profil, kesitte açıya göre değişen yarıçaptır.
// O kesiti döndürerek yükseltince gerçek helis diş çıkar.
export function disCubugu(k, cap, adim, boy, pay = 0) {
  const R = cap / 2 + pay, derin = 0.6134 * adim, n = 48;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / n, u = t < .5 ? t * 2 : 2 - t * 2;      // 0..1..0
    const y = Math.min(1, Math.max(0, (u - .0625) / .8125)); // düz tepe ve düz dip
    const r = R - derin * (1 - y);
    pts.push([r * Math.cos(t * TAU), r * Math.sin(t * TAU)]);
  }
  const bol = Math.max(2, Math.ceil(boy / adim * 14));
  return k.cop(k.M.extrude([pts], boy, bol, 360 * boy / adim));
}
export const altigen = (k, sw, h) => k.cop(k.M.cylinder(h, sw / Math.sqrt(3), sw / Math.sqrt(3), 6));

export function disliProfili(modul, z, basinc = 20, bosluk = 0, ust = 1, alt = 1.25) {
  const rp = modul * z / 2, rb = rp * Math.cos(basinc * Math.PI / 180), ra = rp + ust * modul, rf = Math.max(rp - alt * modul, .2);
  const inv = a => Math.tan(a) - a, aci = r => r <= rb ? 0 : Math.acos(rb / r);
  const yari = Math.PI / (2 * z) - bosluk / (2 * rp) + inv(basinc * Math.PI / 180);
  const pts = [], N = 10, r0 = Math.max(rb, rf);
  for (let i = 0; i < z; i++) {
    const c = i / z * TAU, yan = [];
    for (let j = 0; j <= N; j++) { const r = r0 + (ra - r0) * j / N; yan.push([r, Math.max(.0005, yari - inv(aci(r)))]); }
    const taban = Math.min(yan[0][1], Math.PI / z * .96);
    pts.push([rf, c - taban]);
    for (const [r, a] of yan) pts.push([r, c - a]);
    for (const [r, a] of yan.reverse()) pts.push([r, c + a]);
    pts.push([rf, c + taban]);
  }
  return pts.map(([r, a]) => [r * Math.cos(a), r * Math.sin(a)]);
}

// Rulman ölçüleri: iç çap, dış çap, genişlik (mm)
export const RULMAN = { 608: [8, 22, 7], 623: [3, 10, 4], 625: [5, 16, 5], 626: [6, 19, 6], 688: [8, 16, 5], 6000: [10, 26, 8], 6001: [12, 28, 8], 6002: [15, 32, 9], 6200: [10, 30, 9], 6201: [12, 32, 10], 6202: [15, 35, 11], 6203: [17, 40, 12], 6204: [20, 47, 14] };

// Ortası delik yuvanın tavanı: önce kanal, sonra kare. Her katman iki duvar arasında köprü olur, destek istemez.
export const tavan = (k, kesit, r, z, h = .4) => birlestir(k, [[k.cop(kesit.intersect(k.cop(k.C.square([999, 2 * r], true)))), h], [k.cop(k.C.square([2 * r, 2 * r], true)), 2 * h]].map(([c, y]) => k.cop(k.cop(k.M.extrude(c, y + .02)).translate([0, 0, z - .02]))));
export const TEMEL = {
  kutu: { ad: 'Kutu', grup: 'Temel', boy: ['x', 'y', 'z'], alan: { x: f('En', 40), y: f('Boy', 30), z: f('Yükseklik', 20), r: f('Köşe yarıçapı', 2, { min: 0 }), tum: f('Tüm kenarlar', false) },
    yap(k, p) {
      poz(p.x, 'Genişlik'); poz(p.y, 'Derinlik'); poz(p.z, 'Yükseklik');
      if (p.tum && p.r > .05) {
        const r = Math.min(p.r, p.x / 2 - .01, p.y / 2 - .01, p.z / 2 - .01), s = k.cop(k.M.sphere(r, seg(r)));
        return k.M.hull(koseler(p.x / 2 - r, p.y / 2 - r).flatMap(([a, b]) => [tasi(k, s, a, b, r), tasi(k, s, a, b, p.z - r)]));
      }
      return k.M.extrude(yuvarlakDortgen(k, p.x, p.y, p.r), p.z);
    } },
  silindir: { ad: 'Silindir', grup: 'Temel', boy: ['d', 'd', 'z'], alan: { d: f('Çap', 24), z: f('Yükseklik', 20), pah: f('Pah', 0, { min: 0 }) },
    yap(k, p) { const r = poz(p.d, 'Çap') / 2, h = poz(p.z, 'Yükseklik'), c = Math.min(p.pah, r - .01, h / 2 - .01);
      if (c < .02) return k.M.cylinder(h, r, r, seg(r));
      return k.M.revolve([[[0, 0], [r - c, 0], [r, c], [r, h - c], [r - c, h], [0, h]]], seg(r)); } },
  koni: { ad: 'Koni', grup: 'Temel', boy: ['d1', 'd1', 'z'], alan: { d1: f('Alt çap', 30), d2: f('Üst çap', 10, { min: 0 }), z: f('Yükseklik', 25) }, yap: (k, p) => k.M.cylinder(poz(p.z, 'Yükseklik'), poz(p.d1, 'Alt çap') / 2, Math.max(0, p.d2 / 2), seg(Math.max(p.d1, p.d2) / 2)) },
  kure: { ad: 'Küre', grup: 'Temel', boy: ['d', 'd', 'd'], alan: { d: f('Çap', 24) }, yap: (k, p) => tasi(k, k.cop(k.M.sphere(poz(p.d, 'Çap') / 2, seg(p.d / 2))), 0, 0, p.d / 2) },
  boru: { ad: 'Boru', grup: 'Temel', boy: ['d', 'd', 'z'], alan: { d: f('Dış çap', 30), et: f('Et kalınlığı', 3), z: f('Yükseklik', 25) },
    yap(k, p) { if (p.et * 2 >= p.d) throw new Error('Et kalınlığı çapın yarısından küçük olmalı'); return k.M.extrude(k.cop(k.cop(k.C.circle(p.d / 2, seg(p.d / 2))).subtract(k.cop(k.C.circle(p.d / 2 - poz(p.et, 'Et'), seg(p.d / 2))))), poz(p.z, 'Yükseklik')); } },
  simit: { ad: 'Simit', grup: 'Temel', boy: ['d', 'd', 't'], alan: { d: f('Çap', 40), t: f('Kalınlık', 8) }, yap(k, p) { if (p.t * 2 >= p.d) throw new Error('Kalınlık çapa göre fazla'); const r = poz(p.t, 'Kalınlık') / 2; return tasi(k, k.cop(k.M.revolve(k.cop(k.cop(k.C.circle(r, seg(r))).translate([p.d / 2 - r, 0])), seg(p.d / 2))), 0, 0, r); } },
  prizma: { ad: 'Çokgen', grup: 'Temel', boy: ['sw', 'sw', 'z'], alan: { n: f('Kenar sayısı', 6, { tam: true }), sw: f('Karşılıklı ölçü', 20), z: f('Yükseklik', 10) }, yap(k, p) { const n = Math.round(p.n); if (n < 3 || n > 60) throw new Error('Kenar sayısı 3 ile 60 arasında olmalı'); const r = poz(p.sw, 'Ölçü') / 2 / Math.cos(Math.PI / n); return k.M.cylinder(poz(p.z, 'Yükseklik'), r, r, n); } },
  kama: { ad: 'Kama', grup: 'Temel', boy: ['x', 'y', 'z'], alan: { x: f('Uzunluk', 30), y: f('Genişlik', 20), z: f('Yükseklik', 15) }, yap(k, p) { poz(p.x, 'Uzunluk'); poz(p.y, 'Genişlik'); poz(p.z, 'Yükseklik'); return k.cop(k.cop(k.M.extrude([[[-p.x / 2, 0], [p.x / 2, 0], [-p.x / 2, p.z]]], p.y, 0, 0, 1, true)).rotate([90, 0, 0])); } },

  civata: { ad: 'Cıvata', grup: 'Bağlantı', boy: [0, 0, 'boy'], alan: { m: f('Metrik (M)', 8, { sec: METRIKLER }), boy: f('Boy', 25), pay: f('Baskı payı', .15, { min: 0 }) },
    yap(k, p) { const s = metrik(p.m), g = disCubugu(k, +p.m, s.adim, poz(p.boy, 'Boy'), -p.pay), pah = silindir(k, p.m / 2 + p.boy, p.boy, p.m / 2 - s.adim * .7); return birlestir(k, [altigen(k, s.sw, s.bas), tasi(k, k.cop(g.intersect(pah)), 0, 0, s.bas - .001)]); } },
  somun: { ad: 'Somun', grup: 'Bağlantı', alan: { m: f('Metrik (M)', 8, { sec: METRIKLER }), pay: f('Baskı payı', .2, { min: 0 }) },
    yap(k, p) { const s = metrik(p.m), g = altigen(k, s.sw, s.somun), d = disCubugu(k, +p.m, s.adim, s.somun + 2 * s.adim, p.pay), a = p.m / 2 + p.pay + .3;
      return cik(k, g, birlestir(k, [tasi(k, d, 0, 0, -s.adim), tasi(k, silindir(k, a, a, 0), 0, 0, -.01), tasi(k, silindir(k, 0, a, a), 0, 0, s.somun - a + .01)])); } },
  civatadelik: { ad: 'Cıvata deliği', grup: 'Delikler', boy: [0, 0, 'z'], delik: true, alan: { m: f('Metrik (M)', 4, { sec: METRIKLER }), z: f('Derinlik', 20), hd: f('Baş yuvası', 4, { min: 0 }), pay: f('Boşluk', .4, { min: 0 }) },
    yap(k, p) { const s = metrik(p.m), g = silindir(k, (+p.m + p.pay) / 2, poz(p.z, 'Derinlik')); return p.hd > 0 ? birlestir(k, [g, tasi(k, silindir(k, s.sw / Math.sqrt(3) + p.pay, p.hd), 0, 0, p.z - p.hd)]) : g; } },
  pul: { ad: 'Pul', grup: 'Bağlantı', boy: ['d', 'd', 'z'], alan: { d: f('Dış çap', 16), i: f('İç çap', 8.4), z: f('Kalınlık', 1.6) }, yap(k, p) { if (p.i >= p.d) throw new Error('İç çap dış çaptan küçük olmalı'); return cik(k, silindir(k, p.d / 2, poz(p.z, 'Kalınlık')), tasi(k, silindir(k, poz(p.i, 'İç çap') / 2, p.z + 2), 0, 0, -1)); } },

  disli: { ad: 'Düz dişli', grup: 'Mekanik', boy: [0, 0, 'h'], alan: { mod: f('Modül', 1.5), z: f('Diş sayısı', 20, { tam: true }), h: f('Kalınlık', 8), mil: f('Mil deliği', 5, { min: 0 }), helis: f('Helis açısı', 0), bos: f('Diş boşluğu', .15, { min: 0 }), ...spurFields },
    gear: spurGear, yap(k, p) { const z = Math.round(p.z); if (z < 8 || z > 200) throw new Error('Diş sayısı 8 ile 200 arasında olmalı'); poz(p.mod, 'Modül'); poz(p.h, 'Kalınlık');
      const rp = p.mod * z / 2, burgu = p.h * Math.tan(p.helis * Math.PI / 180) / rp * 180 / Math.PI;
      if (p.mil / 2 >= rp - 1.25 * p.mod - .8) throw new Error('Mil deliği dişliye göre büyük');
      if (hasSpurOptions(p)) return buildSpur(k, p, z, burgu);
      const g = k.cop(k.M.extrude(k.cop(new k.C([disliProfili(p.mod, z, 20, p.bos)])), p.h, Math.ceil(Math.abs(burgu) / 3), burgu));
      return p.mil > 0 ? cik(k, g, tasi(k, silindir(k, p.mil / 2, p.h + 2), 0, 0, -1)) : g; } },
  rulmanyuva: { ad: 'Rulman yuvası', grup: 'Mekanik', boy: [0, 0, 'taban'], alan: { tip: f('Rulman', '608', { sec: Object.entries(RULMAN).map(([a, r]) => [a, `${a} (${r.join('×')})`]) }), et: f('Et kalınlığı', 4), pay: f('Boşluk', .15, { min: 0 }), taban: f('Taban', 3) },
    yap(k, p) { const [di, D, b] = RULMAN[p.tip] || RULMAN['608'], R = D / 2 + p.pay, h = poz(p.taban, 'Taban') + b, ic = (di + (D - di) * .43) / 2; return cik(k, silindir(k, R + poz(p.et, 'Et'), h), birlestir(k, [tasi(k, silindir(k, R, b + 1), 0, 0, p.taban), tasi(k, silindir(k, ic, h + 2), 0, 0, -1)])); } },
  tirtil: { ad: 'Tırtıllı topuz', grup: 'Mekanik', boy: ['d', 'd', 'z'], alan: { d: f('Çap', 30), z: f('Yükseklik', 14), n: f('Tırtıl', 24, { tam: true }), m: f('Somun yuvası M', 5, { sec: METRIKLER }) },
    yap(k, p) { const n = Math.round(p.n), R = poz(p.d, 'Çap') / 2, s = metrik(p.m); if (n < 6 || n > 90) throw new Error('Tırtıl 6 ile 90 arasında olmalı');
      const g = silindir(k, R, poz(p.z, 'Yükseklik')), c = Math.min(TAU * R / n * .32, R * .3), o = k.cop(k.M.cylinder(p.z + 2, c, c, 16));
      const cukur = Array.from({ length: n }, (_, i) => tasi(k, o, (R + c * .35) * Math.cos(i / n * TAU), (R + c * .35) * Math.sin(i / n * TAU), -1));
      return cik(k, g, birlestir(k, [...cukur, tasi(k, altigen(k, s.sw + .3, s.somun + .3), 0, 0, -.01), tavan(k, k.cop(k.C.circle((s.sw + .3) / Math.sqrt(3), 6)), p.m / 2 + .2, s.somun + .29), tasi(k, silindir(k, p.m / 2 + .2, p.z + 2), 0, 0, -1)])); } },
  mentese: { ad: 'Yerinde basılan menteşe', grup: 'Mekanik', boy: ['l', 'w', 0], alan: { w: f('Genişlik', 40), l: f('Kanat boyu', 22), t: f('Kalınlık', 4), pay: f('Hareket boşluğu', .4, { min: .2 }) },
    yap(k, p) { const n = 5, w = poz(p.w, 'Genişlik'), R = Math.max(3.2, poz(p.t, 'Kalınlık')), b = w / n, g = p.pay; if (b < 5) throw new Error('Genişlik en az 25 mm olmalı');
      const yatay = (m, y) => k.cop(k.cop(m.rotate([-90, 0, 0])).translate([0, y, R])); // Z ekseni → Y
      const parca = [[], []], oyuk = [[], []]; const kr = R * .52;
      for (let i = 0; i < n; i++) { const t = i % 2, y0 = -w / 2 + i * b + (i ? g / 2 : 0), y1 = -w / 2 + (i + 1) * b - (i < n - 1 ? g / 2 : 0), yon = t ? 1 : -1;
        parca[t].push(yatay(silindir(k, R, y1 - y0), y0), k.cop(k.cop(k.M.cube([R + 1.2, y1 - y0, p.t])).translate([yon > 0 ? 0 : -R - 1.2, y0, 0])));
        if (i < n - 1) (parca[t]).push(yatay(silindir(k, kr, kr, .3), y1 - .001));
        if (i > 0) oyuk[t].push(yatay(silindir(k, kr + g * .75, kr + g * .75, .1), y0 - .001 - g * .25)); }
      const kanat = yon => k.cop(k.cop(k.M.cube([p.l - R - g, w, p.t])).translate([yon > 0 ? R + g : -p.l, -w / 2, 0]));
      return birlestir(k, [0, 1].map(t => { const govde = birlestir(k, [...parca[t], kanat(t ? 1 : -1)]); return oyuk[t].length ? cik(k, govde, birlestir(k, oyuk[t])) : govde; })); } },

  proje: { ad: 'Elektronik kutusu', grup: 'Kutular ve IO', boy: ['x', 0, 'z'], alan: { x: f('İç X', 70), y: f('İç Y', 45), z: f('İç Z', 25), et: f('Duvar', 2), r: f('Köşe', 4, { min: 0 }), m: f('Vida', 3, { sec: ['3', '4'] }), hava: f('Havalandırma', true) },
    yap(k, p) { const { x, y, z, et } = p; [x, y, z, et].forEach(v => poz(v, 'Ölçü')); const X = x + 2 * et, Y = y + 2 * et, dis = k.cop(k.M.extrude(yuvarlakDortgen(k, X, Y, p.r), z + et)), ic = tasi(k, k.cop(k.M.extrude(yuvarlakDortgen(k, x, y, p.r - et), z + 5)), 0, 0, et);
      const pr = +p.m + 1, kx = x / 2 - pr + .6, ky = y / 2 - pr + .6, dir = birlestir(k, koseler(kx, ky).map(([a, b]) => tasi(k, silindir(k, pr, z), a, b, et - .01))), del = birlestir(k, koseler(kx, ky).map(([a, b]) => tasi(k, silindir(k, p.m * .42, z), a, b, et + 2)));
      let g = cik(k, birlestir(k, [cik(k, dis, ic), k.cop(dir.intersect(dis))]), del);
      if (p.hava) { const nn = Math.floor((x - 4 * pr) / 5), s = Array.from({ length: Math.max(0, nn) }, (_, i) => tasi(k, k.cop(k.M.cube([2, Y + 4, z * .45], true)), (i - (nn - 1) / 2) * 5, 0, et + z * .55)); if (s.length) g = cik(k, g, birlestir(k, s)); }
      const kapak = k.cop(k.M.extrude(yuvarlakDortgen(k, X, Y, p.r), et)), dudak = cik(k, k.cop(k.M.extrude(yuvarlakDortgen(k, x - .4, y - .4, p.r - et), et + 2)), k.cop(k.M.extrude(yuvarlakDortgen(k, x - 3.4, y - 3.4, p.r - et), et + 3)));
      const kd = birlestir(k, koseler(kx, ky).flatMap(([a, b]) => [tasi(k, silindir(k, p.m / 2 + .2, 20), a, b, -1), tasi(k, silindir(k, pr + .3, 20), a, b, et)]));
      return birlestir(k, [tasi(k, g, 0, -Y / 2 - 4, 0), tasi(k, cik(k, birlestir(k, [kapak, dudak]), kd), 0, Y / 2 + 4, 0)]); } },
  braket: { ad: 'L braket', grup: 'Ev ve atölye', boy: ['a', 'w', 'b'], alan: { a: f('Taban boyu', 40), b: f('Dik boy', 40), w: f('Genişlik', 25), t: f('Kalınlık', 4), m: f('Vida', 5, { sec: METRIKLER }), des: f('Destek', true) },
    yap(k, p) { const { a, b, w, t } = p; [a, b, w, t].forEach(v => poz(v, 'Ölçü')); const kutu = (x, y, z, X, Y, Z) => k.cop(k.cop(k.M.cube([X, Y, Z])).translate([x, y, z]));
      const l = [kutu(0, -w / 2, 0, a, w, t), kutu(0, -w / 2, 0, t, w, b)];
      if (p.des) { const s = Math.min(a, b) * .55, u = k.cop(k.cop(k.M.extrude([[[0, 0], [s, 0], [0, s]]], t, 0, 0, 1, true)).rotate([90, 0, 0])); l.push(tasi(k, u, t - .01, 0, t - .01)); }
      const r = p.m / 2 + .25, ys0 = p.des ? w / 4 + t / 4 : 0; if (w / 2 - ys0 - r < 1.2 || (p.des && ys0 - r < t / 2)) throw new Error(`Genişlik M${p.m} vida için dar`); if (a * .28 < r + 1.2 || b * .28 < r + 1.2 || a * .72 - r < t || b * .72 - r < t) throw new Error(`Kollar M${p.m} vida için kısa`);
      const d = silindir(k, r, t + 2), y = p.des ? w / 4 + t / 4 : 0, ys = p.des ? [-y, y] : [0];
      const del = ys.flatMap(q => [tasi(k, d, a * .72, q, -1), k.cop(k.cop(d.rotate([0, 90, 0])).translate([-1, q, b * .72]))]);
      return tasi(k, cik(k, birlestir(k, l), birlestir(k, del)), -a / 2, 0, 0); } },
  kelepce: { ad: 'Boru kelepçesi', grup: 'Su ve boru', boy: [0, 'w', 0], alan: { d: f('Boru çapı', 25), w: f('Genişlik', 15), et: f('Et', 4), m: f('Vida', 4, { sec: METRIKLER }) },
    yap(k, p) { const r = poz(p.d, 'Boru çapı') / 2 + .2, R = r + poz(p.et, 'Et'), w = poz(p.w, 'Genişlik'), kul = +p.m * 2 + 5, C = k.C;
      const dis = k.cop(C.union([k.cop(C.circle(R, seg(R))), k.cop(k.cop(C.square([2 * (R + kul), 2 * p.et], true)))])), ust = k.cop(k.cop(C.square([4 * R + 4 * kul, 2 * R])).translate([-2 * R - 2 * kul, 0]));
      const kes = k.cop(k.cop(dis.intersect(ust)).subtract(k.cop(C.circle(r, seg(r))))), g = k.cop(k.cop(k.M.extrude(kes, w, 0, 0, 1, true)).rotate([90, 0, 0]));
      return cik(k, g, birlestir(k, [-1, 1].map(s => tasi(k, silindir(k, p.m / 2 + .25, p.et + 4), s * (R + kul / 2), 0, -2)))); } },
  kanca: { ad: 'Duvar kancası', grup: 'Ev ve atölye', boy: [0, 0, 'w'], alan: { d: f('Kanca çapı', 30), t: f('Kalınlık', 6), w: f('Genişlik', 14), m: f('Vida', 4, { sec: METRIKLER }) },
    yap(k, p) { const R = poz(p.d, 'Çap') / 2, t = poz(p.t, 'Kalınlık'), w = poz(p.w, 'Genişlik'), C = k.C, H = p.d + 34;
      const halka = k.cop(k.cop(k.cop(C.circle(R + t, seg(R + t))).subtract(k.cop(C.circle(R, seg(R))))).intersect(k.cop(k.cop(C.square([4 * R + 4 * t, 2 * (R + t)])).translate([-2 * R - 2 * t, -2 * (R + t)]))));
      const uc = k.cop(k.cop(C.circle(t / 2, 24)).translate([R + t / 2, 0])), sirt = k.cop(k.cop(C.square([t, H])).translate([-R - t, -t]));
      const g = k.cop(k.M.extrude(k.cop(C.union([halka, uc, sirt])), w)), d = k.cop(silindir(k, p.m / 2 + .25, t + 4).rotate([0, 90, 0])), h = k.cop(silindir(k, p.m / 2 + .2, p.m * .55 + .3, p.m + .5).rotate([0, 90, 0]));
      return cik(k, g, birlestir(k, [H - t - 7, 10 + 1].flatMap(y => [k.cop(d.translate([-R - t - 2, y, w / 2])), k.cop(h.translate([-R - p.m * .55 - .29, y, w / 2]))]))); } },
  telefon: { ad: 'Telefon standı', grup: 'Ev ve atölye', boy: [0, 0, 'w'], alan: { w: f('Genişlik', 70), aci: f('Açı', 65), boy: f('Sırt boyu', 90), yuva: f('Telefon kalınlığı', 12), t: f('Kalınlık', 5) },
    yap(k, p) { const { w, boy, yuva, t } = p; [w, boy, yuva, t].forEach(v => poz(v, 'Ölçü')); if (p.aci < 40 || p.aci > 85) throw new Error('Açı 40 ile 85 arasında olmalı');
      const a = p.aci * Math.PI / 180, C = k.C, cizgi = (x0, y0, x1, y1) => k.cop(C.hull([[x0, y0], [x1, y1]].map(q => k.cop(k.cop(C.circle(t / 2, 20)).translate(q)))));
      const o = [0, t / 2 + 10], u = [o[0] - Math.cos(a) * boy, o[1] + Math.sin(a) * boy], v = [Math.sin(a) * (yuva + t), Math.cos(a) * (yuva + t)], q = [o[0] + v[0], o[1] + v[1]], s = [q[0] - Math.cos(a) * 14, q[1] + Math.sin(a) * 14], arka = -Math.cos(a) * boy * .5 - boy * .42;
      const kes = k.cop(C.union([cizgi(...o, ...u), cizgi(...o, ...q), cizgi(...q, ...s), cizgi(arka, t / 2, q[0], t / 2), cizgi(...o, o[0], t / 2), cizgi(...q, q[0], t / 2), cizgi(arka, t / 2, o[0] - Math.cos(a) * boy * .62, o[1] + Math.sin(a) * boy * .62)]));
      const X = yuva / 2 + t, c = Math.max(.01, Math.min(X - .5, w / 2 - 12)); // kablo ağzının tavanı 45° daralır, desteksiz basılır
      const g = k.cop(k.M.extrude(kes, w)), kablo = tasi(k, k.cop(k.cop(k.M.extrude([[[-X, -7], [X, -7], [X, 7], [X - c, 7 + c], [c - X, 7 + c], [-X, 7]]], 40, 0, 0, 1, true)).rotate([90, 0, 0])), o[0] + v[0] / 2 + t * .2, o[1], w / 2); return cik(k, g, kablo); } },
  petek: { ad: 'Petek ızgara', grup: 'Ev ve atölye', boy: ['x', 'y', 'z'], alan: { x: f('X', 60), y: f('Y', 40), z: f('Kalınlık', 3), h: f('Petek', 8), t: f('Duvar', 1.6), c: f('Çerçeve', 3) },
    yap(k, p) { [p.x, p.y, p.z, p.h, p.t, p.c].forEach(v => poz(v, 'Ölçü')); const C = k.C, s = p.h + p.t, r = p.h / Math.sqrt(3), dx = s, dy = s * Math.sqrt(3) / 2, nx = Math.ceil(p.x / dx) + 1, ny = Math.ceil(p.y / dy) + 1; if (nx * ny > 2500) throw new Error('Petek çok küçük, delik sayısı fazla');
      const hx = k.cop(k.cop(C.circle(r, 6)).rotate(30)), d = []; for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) { const X = (i + (j & 1) / 2) * dx, Y = j * dy; if (Math.abs(X) < p.x / 2 + s && Math.abs(Y) < p.y / 2 + s) d.push(k.cop(hx.translate([X, Y]))); }
      const dis = k.cop(C.square([p.x, p.y], true)), ic = k.cop(C.square([p.x - 2 * p.c, p.y - 2 * p.c], true)); return k.M.extrude(k.cop(dis.subtract(k.cop(k.cop(C.union(d)).intersect(ic)))), p.z); } },
  vazo: { ad: 'Burgulu vazo', grup: 'Ev ve atölye', boy: ['d', 'd', 'z'], alan: { d: f('Çap', 60), z: f('Yükseklik', 90), n: f('Dilim', 8, { tam: true }), burgu: f('Burgu', 90), et: f('Et', 1.6) },
    yap(k, p) { const n = Math.round(p.n), R = poz(p.d, 'Çap') / 2, h = poz(p.z, 'Yükseklik'); poz(p.et, 'Et'); const N = 160, prof = e => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = (R - e) * (1 + .07 * Math.cos(n * a)) / 1.07; return [r * Math.cos(a), r * Math.sin(a)]; });
      const bom = m => k.cop(m.warp(v => { const s = .72 + .28 * Math.sin((v[2] / h) * 2.6 + .35); v[0] *= s; v[1] *= s; })), bol = Math.ceil(h / 1.2), dis = bom(k.cop(k.M.extrude([prof(0)], h, bol, p.burgu)));
      const icH = k.cop(k.M.extrude([prof(p.et)], h, bol, p.burgu)); return cik(k, dis, k.cop(bom(k.cop(icH.trimByPlane([0, 0, 1], p.et * 1.5))).add(tasi(k, silindir(k, R * .8, .02), 0, 0, h * .5)))); } },
};
