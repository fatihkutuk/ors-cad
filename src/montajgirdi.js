// Belgedeki parçayı montaj hesabının beklediği girdiye çevirir
import { PARCALAR } from './kitaplik/index.js';
import { hesapla } from './ifade.js';
import { aciToQ, cevir } from './agac.js';
import { tasiDugum } from './montaj.js';
import { mekanizma, hizala, donusum } from './hareket.js'; import { hasTeeth } from './gears/links.js';
const olcu = (d, deg) => { const P = PARCALAR[d.tur]; return Object.fromEntries(Object.entries(P.alan).map(([a, q]) => { const v = d.p?.[a] ?? q.v; return [a, typeof q.v === 'boolean' ? !!v : q.sec || q.metin ? String(v) : hesapla(v, deg)]; })); };
export function parcaGirdi(K, d, m, deg) {
  const P = PARCALAR[d.tur], n = a => [0, 1, 2].map(i => hesapla(a?.[i] ?? 0, deg)), yer = { q: aciToQ(n(d.don)), t: n(d.kon) }, duz = (d.olcek === undefined || d.olcek === 1) && !d.mat && !d.ayna, r = { id: d.id, ad: d.ad, tur: d.tur, m, ag: K.ag(m), yer, kilit: !!d.kilit }; if (!P) return r; const p = olcu(d, deg);
  if (P.tahrik) { const { A, t } = donusum(d, deg), q = P.tahrik(p), z = A.slice(6, 9), u = Math.hypot(...z); r.tahrik = { o: t, n: z.map(v => v / u), r: q.r * Math.hypot(A[0], A[1], A[2]), a: q.z * u, b: q.b * u }; } if (P.yumusak) r.yumusak = true; if (['disli', 'balik', 'zincirdisli', 'gt2', 'bevelGear', 'wormWheel', 'crownGear'].includes(d.tur)) r.dis = Math.round(p.z);
  if (!duz) return r; if (P.oturur) r.oturur = { tur: P.oturur.tur, yer: P.oturur.yer }; r.olcu = p; if (P.set) r.fromSet = true; if (P.seats) r.seats = P.seats(p); return r;
}

/** Montaj sonucunu belgeye işler: parçalar taşınır, kavrayan dişler oturtulur, eski yerler belge.montaj içinde saklanır */
export function montajUygula(belge, r, deg) {
  const l = new Map([[r.kok, r.kokT], ...r.adimlar.map(a => [a.id, a.T])]), u3 = v => [0, 1, 2].map(i => hesapla(v?.[i] ?? 0, deg)), eski = { ...belge.montaj }, ay = { deg, parca: t => PARCALAR[t] };
  let dugum = belge.dugum.map(d => { const T = l.get(d.id); if (!T || d.kilit) return d; if (!eski[d.id]) eski[d.id] = { kon: d.kon, don: d.don }; return tasiDugum(d, T, u3(d.kon), u3(d.don)); });
  const ic = () => dugum.filter(d => l.has(d.id)), M = mekanizma(ic(), ay), b = M.bag.find(hasTeeth); if (b) { const y = new Map(hizala(ic(), ay, (M.govde.find(g => g.tip === 'motor') || M.govde.find(g => g.tip === 'dis') || M.govde.find(g => g.id === b.a)).id).map(d => [d.id, d])); dugum = dugum.map(d => y.get(d.id) || d); }
  belge.dugum = dugum; belge.montaj = eski; delete belge.hareket;
}
/** Parçaları montajdan önceki yerlerine döndürür; kilitli olan yerinde kalır, eski yeri saklanır. Dönen: yerinde kalanların sayısı ya da birleşik değilse null */
export function montajDagit(belge) { const m = belge.montaj; if (!m) return null; const kal = belge.dugum.filter(d => m[d.id] && d.kilit); belge.dugum = belge.dugum.map(d => m[d.id] && !d.kilit ? { ...d, ...m[d.id] } : d); if (kal.length) belge.montaj = Object.fromEntries(kal.map(d => [d.id, m[d.id]])); else delete belge.montaj; delete belge.hareket; return kal.length; }
