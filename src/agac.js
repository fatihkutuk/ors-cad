// Birleşik parçayı çözerken grubun ölçek, ayna, dönüş ve konumunu çocuklara aktarır.
import { hesapla } from './ifade.js';
const D = Math.PI / 180, yuv = v => Math.round(v * 1e4) / 1e4 || 0;
const quatMultiply = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const eksen = (i, a) => { const q = [0, 0, 0, Math.cos(a * D / 2)]; q[i] = Math.sin(a * D / 2); return q; };
export const aciToQ = ([x, y, z]) => quatMultiply(eksen(2, z), quatMultiply(eksen(1, y), eksen(0, x)));
export function qToAci([x, y, z, w]) { const s = Math.max(-1, Math.min(1, 2 * (w * y - z * x))); if (Math.abs(s) > .9999999) return [0, Math.sign(s) * 90, -Math.sign(s) * 2 * Math.atan2(x, w) / D]; return [Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) / D, Math.asin(s) / D, Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) / D]; }
const cevir = (q, v) => { const t = quatMultiply(quatMultiply(q, [...v, 0]), [-q[0], -q[1], -q[2], q[3]]); return t.slice(0, 3); };
const EK = { x: 0, y: 1, z: 2 };
// Dünya ekseninde aynalama: konum hariç, dönüş (quaternion) ve yerel ayna eksenini birlikte günceller.
export function aynaBirlestir(q, ayna, eksenAd) {
  const e = EK[eksenAd]; q = q.map((v, i) => i === 3 || i === e ? v : -v);
  if (!ayna) return { q, ayna: eksenAd }; if (ayna === eksenAd) return { q, ayna: undefined };
  return { q: quatMultiply(q, eksen(3 - e - EK[ayna], 180)), ayna: undefined };
}
export const donusMat = q => { const k = [0, 1, 2].map(i => cevir(q, [0, 1, 2].map(j => +(i === j)))); return k.flat(); }; // sütun sütun 3×3
const mc = (a, b) => { const o = []; for (let s = 0; s < 3; s++) for (let r = 0; r < 3; r++) o.push(a[r] * b[s * 3] + a[r + 3] * b[s * 3 + 1] + a[r + 6] * b[s * 3 + 2]); return o; };
const kosegen = v => [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]];
const olc = (o, deg) => Array.isArray(o) ? [0, 1, 2].map(i => hesapla(o[i] ?? 1, deg)) : Array(3).fill(hesapla(o ?? 1, deg));
export function grubuCoz(g, deg) {
  const n = (v, y) => hesapla(v ?? y, deg), uc = a => [0, 1, 2].map(i => n(a?.[i], 0));
  const kon = uc(g.kon), don = uc(g.don), O = olc(g.olcek, deg), esit = O.every(v => v === O[0]), ol = O[0], Q = aciToQ(don), sade = !don.some(Boolean) && esit && ol === 1 && !g.ayna && !g.mat;
  return g.cocuk.map(c => {
    if (sade) return { ...c, kon: [0, 1, 2].map(i => !kon[i] ? c.kon?.[i] ?? 0 : typeof (c.kon?.[i] ?? 0) === 'number' ? yuv((c.kon?.[i] ?? 0) + kon[i]) : `(${c.kon[i]}) + ${yuv(kon[i])}`) };
    // İşlemli çocuğa dıştan ölçek gelirse yarıçaplar da büyümeli: çocuk, ölçeği taşıyan bir kabın içinde kalır
    if (c.isl?.length && (!esit || ol !== 1 || g.mat)) return { ...g, id: c.id, ad: c.ad, renk: c.renk, islem: c.islem, gizli: c.gizli, isl: undefined, kip: undefined, cocuk: [{ ...c, id: c.id + 'i', islem: undefined, gizli: undefined }] };
    let p = uc(c.kon), q = aciToQ(uc(c.don)), ayna = c.ayna;
    if (!esit || g.mat) { // eğilme olabilir: çocuğun bütün doğrusal dönüşümü serbest matrise yazılır
      const ay = a => kosegen([0, 1, 2].map(i => a && EK[a] === i ? -1 : 1));
      const G = mc(donusMat(Q), mc(ay(g.ayna), mc(kosegen(O), g.mat || kosegen([1, 1, 1])))), T = mc(G, mc(donusMat(q), mc(ay(c.ayna), mc(kosegen(olc(c.olcek, deg)), c.mat || kosegen([1, 1, 1])))));
      const P = [0, 1, 2].map(r => G[r] * p[0] + G[r + 3] * p[1] + G[r + 6] * p[2] + kon[r]);
      return { ...c, mat: T.map(v => Math.round(v * 1e9) / 1e9), ayna: undefined, olcek: undefined, don: [0, 0, 0], kon: P.map(yuv) };
    }
    if (g.ayna) { p[EK[g.ayna]] *= -1; ({ q, ayna } = aynaBirlestir(q, ayna, g.ayna)); }
    const co = c.olcek;
    return { ...c, ayna, kon: cevir(Q, p.map(v => v * ol)).map((v, i) => yuv(v + kon[i])), don: qToAci(quatMultiply(Q, q)).map(yuv), olcek: ol === 1 ? co : Array.isArray(co) ? olc(co, deg).map(v => yuv(v * ol)) : yuv(n(co, 1) * ol) };
  });
}
export { cevir, quatMultiply };
