// Vida, somun ve pullar. Çoğu satın alınır (metal: true): tasarımda yer tutar, çıktıya girmez. Ölçüler: ISO 4762, DIN 7991, ISO 7380, DIN 985, 6923, 1587, 562, 125, 9021, 913.
import { f, poz, TAU, METRIK, METRIKLER, metrik, disCubugu, tavan } from '../parcalar.js';
import * as A from './arac.js';
const { sil, tas, U, F, rev, uz } = A, B = 'Bağlantı', D = 'Delikler', sec = l => ({ sec: l.map(String) }), M = { sec: METRIKLER };
// silindir baş çapı, alyan ağzı · havşa baş çapı, baş yüksekliği · bombe baş çapı, yüksekliği, alyan
export const IMBUS = { 2: [3.8, 1.5], 2.5: [4.5, 2], 3: [5.5, 2.5], 4: [7, 3], 5: [8.5, 4], 6: [10, 5], 8: [13, 6], 10: [16, 8], 12: [18, 10], 16: [24, 14] };
export const HAVSA = { 3: [6, 1.7, 2], 4: [8, 2.3, 2.5], 5: [10, 2.8, 3], 6: [12, 3.3, 4], 8: [16, 4.4, 5], 10: [20, 5.5, 6], 12: [24, 6.5, 8], 16: [30, 7.5, 10] };
export const BOMBE = { 3: [5.7, 1.65, 2], 4: [7.6, 2.2, 2.5], 5: [9.5, 2.75, 3], 6: [10.5, 3.3, 4], 8: [14, 4.4, 5], 10: [17.5, 5.5, 6], 12: [21, 6.6, 8], 16: [28, 8.8, 10] };
export const FIBER = { 3: 4, 4: 5, 5: 5, 6: 6, 8: 8, 10: 10, 12: 12, 16: 16 };
export const GECIS = { 2: 2.4, 2.5: 2.9, 3: 3.4, 4: 4.5, 5: 5.5, 6: 6.6, 8: 9, 10: 11, 12: 13.5, 16: 17.5 }; // ISO 273 orta
export const PIRINC = { 2: [3.2, 4], 3: [4, 6], 4: [5.6, 8.5], 5: [6.4, 10], 6: [8, 13], 8: [9.7, 13] };
const KOR = { 4: [7, 3.2, 8], 5: [8, 4, 10], 6: [10, 5, 12], 8: [13, 6.5, 15], 10: [16, 8, 18], 12: [18, 10, 22] }, FLANS = { 5: [8, 5, 11.8], 6: [10, 6, 14.2], 8: [13, 8, 17.9], 10: [15, 10, 21.8], 12: [18, 12, 26], 16: [24, 16, 34.5] };
const KARE = { 3: [5.5, 1.8], 4: [7, 2.2], 5: [8, 2.7], 6: [10, 3.2], 8: [13, 4] }, SET = { 2: .9, 2.5: 1.3, 3: 1.5, 4: 2, 5: 2.5, 6: 3, 8: 4, 10: 5, 12: 6, 16: 8 };
const PUL = { dar: { 2: [5, .3, 2.2], 2.5: [6, .5, 2.7], 3: [7, .5, 3.2], 4: [9, .8, 4.3], 5: [10, 1, 5.3], 6: [12, 1.6, 6.4], 8: [16, 1.6, 8.4], 10: [20, 2, 10.5], 12: [24, 2.5, 13], 16: [30, 3, 17] }, genis: { 3: [9, .8, 3.2], 4: [12, 1, 4.3], 5: [15, 1.2, 5.3], 6: [18, 1.6, 6.4], 8: [24, 2, 8.4], 10: [30, 2.5, 10.5], 12: [37, 3, 13], 16: [50, 3, 17] } };
export const BOYLAR = [4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 120];
const ger = f('Gerçek diş', false), bul = (t, m, ad) => { if (!t[m]) throw new Error(`${ad} M${String(m).replace('.', ',')} ölçüsünde yok`); return t[m]; };
// Gövde: sade gösterimde dişler halka halka, gerçek dişte sarmal. z0'dan yukarı
export function govde(k, m, boy, z0, gercek) {
  const s = metrik(m), r = m / 2, uc = r - s.adim * .6; if (gercek) return tas(k, k.cop(disCubugu(k, +m, s.adim, boy, -.05).intersect(sil(k, r + boy, boy, 0, 0, 0, uc))), 0, 0, z0);
  const n = Math.floor((boy - s.adim) / s.adim); if (n > 70 || n < 1) return sil(k, r, boy, 0, 0, z0);
  const p = [[0, 0], [r - s.adim * .5, 0]]; for (let i = 0; i < n; i++) { const z = (i + .5) * s.adim + s.adim * .1; p.push([r - s.adim * .5, z], [r, z + s.adim * .4], [r, z + s.adim * .5]); } p.push([uc, boy], [0, boy]);
  return tas(k, k.cop(k.M.revolve([p], 32)), 0, 0, z0);
}
const alyan = (k, s, h) => A.alt(k, s, h + .01, 0, 0, -.01);
export function basCiz(k, tur, m) {
  if (tur === 'havsa') { const [d, h, s] = bul(HAVSA, m, 'Havşa başlı vida'); return [F(k, U(k, [sil(k, d / 2, .25), sil(k, d / 2, h - .24, 0, 0, .24, m / 2)]), alyan(k, s, h * .62)), h]; }
  if (tur === 'bombe') { const [d, h, s] = bul(BOMBE, m, 'Bombe başlı vida'), n = 12, p = [[0, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * TAU / 4; p.push([d / 2 * (.45 + .55 * Math.sin(a)), h * .85 * (1 - Math.cos(a))]); } p.push([d / 2, h], [0, h]); return [F(k, rev(k, p), alyan(k, s, h * .6)), h]; }
  if (tur === 'altigen') { const s = metrik(m); return [A.alt(k, s.sw, s.bas), s.bas]; }
  const [d, s] = IMBUS[m]; return [F(k, U(k, [sil(k, d / 2 - m * .06, m * .06 + .001, 0, 0, 0, d / 2), sil(k, d / 2, m * .94, 0, 0, m * .06)]), alyan(k, s, m * .55)), +m];
}
const vida = (ad, tur, ara, l) => ({ ad, grup: B, metal: true, ara, boy: [0, 0, 'boy'], alan: { m: f('Metrik (M)', 4, sec(l)), boy: f('Boy', 16), gercek: ger }, yap: (k, p) => { poz(p.boy, 'Boy'); const [b, h] = basCiz(k, tur, p.m), n = tur === 'havsa' ? p.boy - h : p.boy; if (n < 1) throw new Error('Boy baş için kısa'); return U(k, [b, govde(k, p.m, n + .01, h - .01, p.gercek)]); } });
const icDelik = (k, m, h, s = 1) => { const r = m / 2, a = Math.min(r * .12, h * .2) * s; return U(k, [sil(k, r * .92, h + 2, 0, 0, -1), sil(k, r + a, a * 2, 0, 0, -.01, r * .92), sil(k, r * .92, a * 2, 0, 0, h - a * 2 + .01, r + a)]); };
const pahli = (k, sw, h) => k.cop(A.alt(k, sw, h).intersect(U(k, [sil(k, sw / 2, sw * .05 + .001, 0, 0, 0, sw / Math.sqrt(3) + .01), sil(k, sw / Math.sqrt(3) + .01, h - sw * .1, 0, 0, sw * .05), sil(k, sw / Math.sqrt(3) + .01, sw * .05 + .001, 0, 0, h - sw * .05 - .001, sw / 2)])));
const anahtarlar = t => Object.keys(t).sort((a, b) => a - b);

// Akıllı vida yuvası: z=0 vidanın girdiği yüz, malzemenin içi yukarı. Baş yuvası, geçiş deliği ve uçtaki tutunma tek kesicidir
export const YUVA_BAS = { imbus: 'Silindir baş, gömülü', havsa: 'Havşa baş, gömülü', altigen: 'Altıgen baş, gömülü', ust: 'Silindir baş, yüzeyde', bombe: 'Bombe baş, yüzeyde' };
export const YUVA_UC = { somun: 'Somun yuvası', pirinc: 'Pirinç somun (ısıyla gömülür)', kilavuz: 'Plastiğe doğrudan', dis: 'Basılı diş', bos: 'Yalnız delik' };
export function basOlcu(bas, m) { if (bas === 'havsa') { const [d, h] = bul(HAVSA, m, 'Havşa başlı vida'); return { r: d / 2 + .2, h: .35 + d / 2 + .2 - GECIS[m] / 2, vida: 'havsavida', otur: .1, bas: h }; } if (bas === 'altigen') { const s = metrik(m); return { r: s.sw / Math.sqrt(3) + .2, h: s.bas + .3, vida: 'civatavida', otur: .3, bas: s.bas }; } if (bas === 'bombe') { const [d, h] = bul(BOMBE, m, 'Bombe başlı vida'); return { r: d / 2, h: 0, vida: 'bombevida', otur: -h, bas: h }; } const [d] = IMBUS[m]; return bas === 'ust' ? { r: d / 2, h: 0, vida: 'imbusvida', otur: -m, bas: +m } : { r: d / 2 + .25, h: +m + .3, vida: 'imbusvida', otur: .3, bas: +m }; }

export default {
  imbusvida: vida('İmbus vida, metal', 'imbus', 'alyan silindir baş metrik m3 m4 cıvata hazır', METRIKLER),
  havsavida: vida('Havşa başlı vida', 'havsa', 'gömme konik baş alyan metrik m3 m4', anahtarlar(HAVSA)),
  bombevida: vida('Bombe başlı vida', 'bombe', 'mercimek yuvarlak baş alyan metrik', anahtarlar(BOMBE)),
  civatavida: vida('Altıgen cıvata, metal', 'altigen', 'anahtar başlı metrik', METRIKLER),
  setskur: { ad: 'Setskur', grup: B, metal: true, ara: 'başsız set vidası kasnak mil sabitleme grub', boy: [0, 0, 'boy'], alan: { m: f('Metrik (M)', 3, M), boy: f('Boy', 6), gercek: ger }, yap: (k, p) => { poz(p.boy, 'Boy'); return F(k, govde(k, p.m, p.boy, 0, p.gercek), alyan(k, SET[p.m], Math.min(p.boy * .5, p.m))); } },
  ahsapvida: { ad: 'Sunta vidası', grup: B, metal: true, ara: 'ahşap ağaç plastik sac vida yıldız', boy: [0, 0, 'boy'], alan: { d: f('Çap', 4), boy: f('Boy', 30) }, yap: (k, p) => { poz(p.d, 'Çap'); poz(p.boy, 'Boy'); const d = p.d, h = d * .55, a = d * .45, n = Math.min(80, Math.floor((p.boy - h - d) / a)); if (n < 2) throw new Error('Boy çapa göre kısa'); const q = [[0, 0], [d, 0], [d, .2], [d * .32, h]]; for (let i = 0; i < n; i++) { const z = h + (i + .3) * a; q.push([d * .32, z], [d / 2, z + a * .45], [d * .32, z + a * .9]); } q.push([d * .3, p.boy - d], [0, p.boy]); const y = [A.kb(k, d * 1.05, d * .22, h, 0, 0, -.01), A.kb(k, d * .22, d * 1.05, h, 0, 0, -.01)]; return F(k, k.cop(k.M.revolve([q], 32)), y); } },
  metalsomun: { ad: 'Somun, metal', grup: B, metal: true, ara: 'altıgen metrik hazır m3 m4', alan: { m: f('Metrik (M)', 4, M) }, yap: (k, p) => { const s = metrik(p.m); return F(k, pahli(k, s.sw, s.somun), icDelik(k, p.m, s.somun)); } },
  fibersomun: { ad: 'Fiberli somun', grup: B, metal: true, ara: 'kilitli nyloc gevşemez', alan: { m: f('Metrik (M)', 4, sec(anahtarlar(FIBER))) }, yap: (k, p) => { const s = metrik(p.m), h = FIBER[p.m]; return F(k, U(k, [pahli(k, s.sw, h * .72), sil(k, s.sw * .44, h * .3, 0, 0, h * .7, s.sw * .38)]), icDelik(k, p.m, h)); } },
  flanssomun: { ad: 'Flanşlı somun', grup: B, metal: true, ara: 'pullu tırtıklı', alan: { m: f('Metrik (M)', 6, sec(anahtarlar(FLANS))) }, yap: (k, p) => { const [sw, h, d] = FLANS[p.m]; return F(k, U(k, [sil(k, d / 2, h * .18), sil(k, d / 2, h * .22, 0, 0, h * .179, sw / 2), pahli(k, sw, h)]), icDelik(k, p.m, h)); } },
  korsomun: { ad: 'Kör somun', grup: B, metal: true, ara: 'kapalı kubbe şapkalı', alan: { m: f('Metrik (M)', 5, sec(anahtarlar(KOR))) }, yap: (k, p) => { const [sw, t, h] = KOR[p.m], r = sw * .47, q = [[0, 0], [r, 0], [r, t]]; for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU / 4; q.push([Math.max(0, r * Math.cos(a)), t + (h - t) * Math.sin(a)]); } return F(k, U(k, [A.alt(k, sw, t), k.cop(k.M.revolve([q], 48))]), sil(k, p.m * .46, h * .68, 0, 0, -.01)); } },
  karesomun: { ad: 'Kare somun', grup: B, metal: true, ara: 'dört köşe ince yan yuva', alan: { m: f('Metrik (M)', 3, sec(anahtarlar(KARE))) }, yap: (k, p) => { const [w, h] = KARE[p.m]; return F(k, A.kb(k, w, w, h), icDelik(k, p.m, h)); } },
  pirincsomun: { ad: 'Pirinç somun', grup: B, metal: true, ara: 'insert ısıl gömme lehim havya', alan: { m: f('Metrik (M)', 3, sec(anahtarlar(PIRINC))) }, yap: (k, p) => { const [d, h] = PIRINC[p.m], n = Math.max(16, Math.round(d * 5)), t = r => uz(k, A.cok(k, Array.from({ length: n * 2 }, (_, i) => { const a = i / n / 2 * TAU, q = i % 2 ? r : r + .28; return [q * Math.cos(a), q * Math.sin(a)]; })), h * .36); return F(k, U(k, [sil(k, d / 2 - .05, h), tas(k, t(d / 2), 0, 0, h * .08), tas(k, t(d / 2), 0, 0, h * .54)]), icDelik(k, p.m, h)); } },
  metalpul: { ad: 'Metrik pul', grup: B, metal: true, ara: 'rondela geniş', alan: { m: f('Metrik (M)', 4, M), tip: f('Biçim', 'dar', { sec: [['dar', 'Normal'], ['genis', 'Geniş']] }) }, yap: (k, p) => { const [d, h, i] = bul(PUL[p.tip], p.m, 'Geniş pul'); return F(k, sil(k, d / 2, h), sil(k, i / 2, h + 2, 0, 0, -1)); } },
  yaylipul: { ad: 'Yaylı pul', grup: B, metal: true, ara: 'rondela gevşemez kesik', alan: { m: f('Metrik (M)', 5, M) }, yap: (k, p) => { const m = +p.m, b = m * .32 + .5, h = m * .25 + .2, i = m + .2; return F(k, sil(k, i / 2 + b, h), [sil(k, i / 2, h + 2, 0, 0, -1), k.cop(A.kb(k, b * 3, h * .35 + .15, h + 2, i / 2 + b, 0, -1).rotate([0, 0, 12]))]); } },
  vidayuva: { ad: 'Vida yuvası', grup: D, delik: true, ters: true, ara: 'akıllı vida gömme baş geçiş somun yuvası pirinç', boy: [0, 0, 'z'], alan: { m: f('Metrik (M)', 4, M), bas: f('Baş', 'imbus', { sec: Object.entries(YUVA_BAS) }), uc: f('Tutunma', 'somun', { sec: Object.entries(YUVA_UC) }), tut: f('Geçiş boyu', 8), z: f('Toplam derinlik', 20), h: f('Uç yuvası', 4, { min: 0 }) },
    yap(k, p) {
      poz(p.z, 'Toplam derinlik'); poz(p.tut, 'Geçiş boyu'); const m = +p.m, s = metrik(m), o = basOlcu(p.bas, m), g = GECIS[m] / 2, l = [], e = .01, tut = p.uc === 'bos' || p.uc === 'somun' ? p.z : Math.min(p.tut, p.z), a = tut > .06 ? tut - e : -e; // geçiş yoksa delik yüzeyden başlar
      if (o.h && o.h > p.z - .4) throw new Error('Baş yuvası derinlikten büyük');
      if (p.uc !== 'kilavuz' && p.uc !== 'dis' && p.uc !== 'pirinc' || p.tut > .05) l.push(sil(k, g, tut + e, 0, 0, -e));
      if (o.h) l.push(p.bas === 'havsa' ? U(k, [sil(k, o.r, .35 + 2 * e, 0, 0, -e), sil(k, o.r, o.r - g, 0, 0, .35, g)]) : sil(k, o.r, o.h + e, 0, 0, -e));
      if (p.uc === 'somun' && p.h > 0) { if (p.h > p.z) throw new Error('Uç yuvası derinlikten büyük'); l.push(A.alt(k, s.sw + .3, p.h + e, 0, 0, p.z - p.h)); if (p.z - p.h > o.h + 1.6) l.push(k.cop(tavan(k, k.cop(k.C.circle((s.sw + .3) / Math.sqrt(3), 6)), g, 0).mirror([0, 0, 1]).translate([0, 0, p.z - p.h]))); } // basamaklı tavan: yuva alta bakınca desteksiz basılır
      if (p.uc === 'kilavuz') l.push(sil(k, (m - s.adim + .1) / 2, p.z - a, 0, 0, a));
      if (p.uc === 'pirinc') { const [d, h] = bul(PIRINC, m, 'Pirinç somun'); l.push(sil(k, d / 2, Math.min(h + .5, p.z - tut) + tut - a, 0, 0, a), sil(k, d / 2 + .4, .5, 0, 0, a, d / 2), sil(k, g, p.z - a, 0, 0, a)); }
      if (p.uc === 'dis') { const h = p.z - tut, c = disCubugu(k, m, s.adim, h + 2 * s.adim, .2); l.push(tas(k, k.cop(c.trimByPlane([0, 0, 1], s.adim)), 0, 0, a - s.adim)); }
      return k.cop(U(k, l).trimByPlane([0, 0, -1], -p.z - e));
    } },
};
