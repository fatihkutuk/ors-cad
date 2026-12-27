// Birleşik parçayı çözerken grubun ölçek, ayna, dönüş ve konumunu çocuklara aktarır.
import { hesapla } from './ifade.js';
const D = Math.PI / 180, yuv = v => Math.round(v * 1e4) / 1e4 || 0;
const carp = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const eksen = (i, a) => { const q = [0, 0, 0, Math.cos(a * D / 2)]; q[i] = Math.sin(a * D / 2); return q; };
export const aciToQ = ([x, y, z]) => carp(eksen(2, z), carp(eksen(1, y), eksen(0, x)));
export function qToAci([x, y, z, w]) { const s = Math.max(-1, Math.min(1, 2 * (w * y - z * x))); if (Math.abs(s) > .9999999) return [0, Math.sign(s) * 90, -Math.sign(s) * 2 * Math.atan2(x, w) / D]; return [Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) / D, Math.asin(s) / D, Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) / D]; }
const cevir = (q, v) => { const t = carp(carp(q, [...v, 0]), [-q[0], -q[1], -q[2], q[3]]); return t.slice(0, 3); };
const EK = { x: 0, y: 1, z: 2 };
export function grubuCoz(g, deg) {
  const n = (v, y) => hesapla(v ?? y, deg), uc = a => [0, 1, 2].map(i => n(a?.[i], 0));
  const kon = uc(g.kon), don = uc(g.don), ol = n(g.olcek, 1), Q = aciToQ(don), sade = !don.some(Boolean) && ol === 1 && !g.ayna;
  return g.cocuk.map(c => {
    if (sade) return { ...c, kon: [0, 1, 2].map(i => !kon[i] ? c.kon?.[i] ?? 0 : typeof (c.kon?.[i] ?? 0) === 'number' ? yuv((c.kon?.[i] ?? 0) + kon[i]) : `(${c.kon[i]}) + ${yuv(kon[i])}`) };
    let p = uc(c.kon), q = aciToQ(uc(c.don)), ayna = c.ayna;
    if (g.ayna) {
      const e = EK[g.ayna]; p[e] = -p[e]; q = q.map((v, i) => i === 3 || i === e ? v : -v);
      if (!ayna) ayna = g.ayna; else if (ayna === g.ayna) ayna = undefined; else { q = carp(q, eksen(3 - e - EK[ayna], 180)); ayna = undefined; }
    }
    return { ...c, ayna, kon: cevir(Q, p.map(v => v * ol)).map((v, i) => yuv(v + kon[i])), don: qToAci(carp(Q, q)).map(yuv), olcek: ol === 1 ? c.olcek : yuv(n(c.olcek, 1) * ol) };
  });
}
