// Akıllı vida hesabı, arayüzden bağımsız. Vida, somun ve parçalardaki yuvalar ortak bir "vid" etiketi taşır; ölçü değişince hepsi birlikte değişir.
import { METRIK, metrik } from './parcalar.js';
import { basOlcu, BOYLAR, PIRINC, GECIS, YUVA_BAS, YUVA_UC } from './kitaplik/vida.js';
import { aciToQ, qToAci, quatMultiply, cevir } from './agac.js';
import { hesapla } from './ifade.js';
import { donusum, icice } from './hareket.js';
const nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cik = (a, b) => a.map((v, i) => v - b[i]), top = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), boy = a => Math.hypot(...a), bir = a => { const l = boy(a) || 1; return a.map(v => v / l); };
const yuv = v => Math.round(v * 1e4) / 1e4 || 0, yaz = v => String(Math.round(v * 100) / 100).replace('.', ',');
export const VARSAYILAN = { m: '3', bas: 'havsa', uc: 'somun', boy: 'oto', ekle: true }, METAL = '#a3abb5', PIRINC_RENK = '#c9a24b';

// b: seçimler, kat: vidanın geçtiği katmanların kalınlığı. Yuva ölçüsünü, vidanın ve somunun eksen üstündeki yerini verir
export function hesap(b, kat) {
  const m = +b.m, s = metrik(m), z = kat.reduce((t, v) => t + v, 0), son = kat.at(-1), tek = kat.length === 1, uyari = []; let bas = b.bas;
  const kisa = tek && ['pirinc', 'kilavuz', 'dis'].includes(b.uc); // tek parçada bunlar yalnız deliktir, vida dışarıdan takılacak parçayla girer
  if (kisa) bas = 'ust'; const o = basOlcu(bas, m), tut = kisa ? 0 : z - son;
  if (!kisa && o.h) { const ilk = tek ? z : kat[0]; if (ilk - o.h < .6) throw new Error(`Üstteki parça ${yaz(ilk)} mm, bu baş için ince. ${bas === 'havsa' ? 'Yüzeyde kalan bir baş ya da daha küçük vida seç' : 'Havşa ya da yüzeyde kalan baş seç'}`); }
  if (b.uc === 'pirinc' && !PIRINC[m]) throw new Error(`Pirinç somun M${yaz(m)} ölçüsünde yok`);
  const L0 = bas === 'havsa' ? o.otur : o.otur + o.bas; // boyun ölçülmeye başladığı yer
  const elle = b.boy !== 'oto' && +b.boy > 0 ? +b.boy : 0, sec = (en, cok = 1e9) => elle || BOYLAR.find(L => L0 + L >= en - .01 && L0 + L <= cok + .01) || BOYLAR.find(L => L0 + L >= en - .01) || BOYLAR.at(-1);
  let p = { m: String(b.m), bas, uc: b.uc, tut: Math.max(.05, yuv(tut)), z: yuv(z), h: 0 }, L, somun = null;
  if (b.uc === 'somun') {
    const h = s.somun, dar = bas === 'havsa' ? o.bas : o.h; L = elle || [...BOYLAR].reverse().find(L => L0 + L <= z + .01 && L0 + L - h >= Math.max(dar, z - son) + 1.2); let derin = L ? z - (L0 + L) + h : 0; if (elle && L0 + L > z) derin = Math.min(h, z - dar - 1.2);
    if (!L) { derin = Math.min(h, Math.max(0, son - (tek ? dar : 0) - 1.2)); if (derin < .6) derin = 0; L = sec(z - derin + h); }
    if (derin > son - 1 + .01) derin = Math.max(0, son - 1); p.h = yuv(derin); const zs = z - derin; if (L0 + L < zs + h * .8) uyari.push('Vida somuna yetişmiyor, daha uzun boy seç'); const tasan = L0 + L - Math.max(z, zs + h); if (tasan > .3) uyari.push(`Vidanın ucu ${yaz(tasan)} mm dışarı çıkıyor`); if (derin < .6) uyari.push('Parça ince, somun dışarıda kalıyor'); somun = { tur: 'metalsomun', p: { m: String(b.m) }, z: yuv(zs) };
  } else if (b.uc === 'bos') { L = sec(z); } else {
    const tutunma = b.uc === 'pirinc' ? Math.min(PIRINC[m][1], m * 1.5) : m * 2; L = sec(tut + tutunma); const uc = kisa ? tut + tutunma : L0 + L; let derin = Math.max(b.uc === 'pirinc' ? PIRINC[m][1] + 1 : 0, uc - tut + 1); if (!kisa && uc - tut < tutunma * .7) uyari.push('Vida az tutunuyor, daha uzun boy seç');
    if (derin > son + .01) { derin = son; uyari.push(b.uc === 'pirinc' && PIRINC[m][1] > son ? `Alttaki parça ${yaz(son)} mm. Pirinç somun ${yaz(PIRINC[m][1])} mm, sığmıyor` : 'Delik alttaki parçayı boydan boya geçiyor'); } p.z = yuv(tut + derin); if (b.uc === 'pirinc') somun = { tur: 'pirincsomun', p: { m: String(b.m) }, z: yuv(tut) };
  }
  if (b.uc === 'pirinc') p.h = PIRINC[m][1];
  return { yuva: p, vida: kisa ? null : { tur: o.vida, p: { m: String(b.m), boy: L }, z: yuv(o.otur) }, somun, uyari, r: Math.max(o.r, GECIS[m] / 2), boy: kisa ? 0 : L };
}

// --- ışın: ağın içinde kalan aralıklar [giriş, çıkış]
export function aralik({ v, u }, o, n) {
  const l = []; for (let i = 0; i < u.length; i += 3) { const a = u[i] * 3, b = u[i + 1] * 3, c = u[i + 2] * 3, e1 = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], e2 = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]], h = vek(n, e2), d = nok(e1, h); if (Math.abs(d) < 1e-9) continue; const f = 1 / d, s = [o[0] - v[a], o[1] - v[a + 1], o[2] - v[a + 2]], p = f * nok(s, h); if (p < 0 || p > 1) continue; const q = vek(s, e1), w = f * nok(n, q); if (w < 0 || p + w > 1) continue; l.push([f * nok(e2, q), d > 0 ? 1 : -1]); }
  l.sort((a, b) => a[0] - b[0]); const r = []; let g = null; for (const [t, y] of l) if (y > 0) { if (g === null) g = t; } else if (g !== null) { if (t - g > 1e-3) { if (r.length && g - r.at(-1)[1] < 1e-3) r.at(-1)[1] = t; else r.push([g, t]); } g = null; } return r;
}
const dik = n => { const a = Math.abs(n[0]) < .9 ? [1, 0, 0] : [0, 1, 0], x = bir(top(a, n, -nok(a, n))); return [x, vek(n, x)]; };
const cember = (o, n, r, k) => { const [x, y] = dik(n); return Array.from({ length: k }, (_, i) => { const a = (i + .37) / k * Math.PI * 2; return top(top(o, x, r * Math.cos(a)), y, r * Math.sin(a)); }); };
// o noktasından n yönünde (malzemenin içi) üst üste duran katmanlar. katilar: [{ id, ag }]
export function katmanlar(katilar, ilk, o, n, m) {
  const isin = [o, ...cember(o, n, m * .75, 8)], aral = new Map(), al = k => { if (!aral.has(k.id)) aral.set(k.id, isin.map(q => aralik(k.ag, q, n))); return aral.get(k.id); }, bul = (k, z) => { const c = al(k).flatMap(l => l.filter(a => Math.abs(a[0] - z) < .35 || a[0] < z && a[1] > z + .35 && z === 0).map(a => a[1])); return c.length >= 3 ? Math.max(...c) : 0; };
  const l = [], once = new Set(); let z = 0, k = katilar.find(q => q.id === ilk); while (k && l.length < 8) { const s = bul(k, z); if (s <= z + .2) break; l.push({ id: k.id, t: yuv(s - z) }); once.add(k.id); z = s; k = katilar.filter(q => !once.has(q.id)).find(q => bul(q, z) > z + .2); } return l;
}
// Baş yuvasının yüzden, uç yuvasının yan yüzden taşıp taşmadığı
export function tasma(ag, o, n, r, z = 0) { return cember(o, n, r, 16).some(q => !aralik(ag, q, n).some(a => a[0] < z + .3 && a[1] > z + .3)); }
// Dairesel kenarlar: delik ağzı ya da silindir üstü. n dışarı bakar
export function daireler(T) {
  const l = []; for (const z of T.zincir) { if (!z.kapali || z.nokta.length < 13) continue; const P = z.nokta.slice(1).map(i => T.P[i]), c = P.reduce((t, q) => top(t, q), [0, 0, 0]).map(v => v / P.length), r = boy(cik(P[0], c)); if (r < .4 || P.some(q => Math.abs(boy(cik(q, c)) - r) > r * .01 + .01)) continue;
    for (const j of [0, 1]) { const n = z.parca[0][j]; if (z.parca.some(q => nok(q[j], n) < .9999) || Math.abs(nok(cik(P[0], c), n)) > .01) continue; const d = z.parca[0][1 - j], orta = top(c, top(T.P[z.nokta[0]], T.P[z.nokta[1]], 1).map(v => v / 2), -1).map(v => v); l.push({ c, r, n, delik: nok(d, orta) > .05 }); } } return l;
}

// --- belgeye yazma
export function yon(n) { const [x, y] = Math.abs(n[2]) > 1 - 1e-10 ? [[1, 0, 0], [0, n[2] > 0 ? 1 : -1, 0]] : (() => { const y = bir(top([0, 0, 1], n, -n[2])); return [vek(y, n), y]; })(), m = [...x, ...y, ...n], t = m[0] + m[4] + m[8]; // sütun sütun dönüş → dördey
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(m[5] - m[7]) / s, (m[6] - m[2]) / s, (m[1] - m[3]) / s, s / 4]; } if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[5] - m[7]) / s]; } if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[6] - m[2]) / s]; } const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[1] - m[3]) / s]; }
const aci = q => qToAci(q).map(yuv), dugum = (id, rol, x, ad, renk, vid, o, q) => ({ id, tur: x.tur, ad, p: x.p, kon: top(o, cevir(q, [0, 0, 1]), x.z).map(yuv), don: aci(q), renk, metal: true, vid: { ...vid, rol } });
const adi = b => `M${String(b.m).replace('.', ',')}`;
export function metaller(vid, o, q, kimlik) { const h = hesap(vid.b, vid.kat), l = []; if (!vid.b.ekle) return l; if (h.vida) l.push(dugum(kimlik('vida'), 'vida', h.vida, `${adi(vid.b)}×${h.boy} vida`, METAL, vid, o, q)); if (h.somun) l.push(dugum(kimlik('somun'), 'somun', h.somun, `${adi(vid.b)} ${h.somun.tur === 'pirincsomun' ? 'pirinç somun' : 'somun'}`, h.somun.tur === 'pirincsomun' ? PIRINC_RENK : METAL, vid, o, q)); return l; }
// Yeni vida: katmanlardaki her parçaya yuva açar, vida ve somunu ekler
export function yerlestir(liste, { o, n, kat, b, g, no }, yeniId) {
  const q = yon(n), vid = { g, no, kat: kat.map(k => k.t), b: { ...b } }, h = hesap(b, vid.kat); let y = liste; let derin = 0;
  for (const k of kat) { if (derin > h.yuva.z - .01) break; derin += k.t; y = y.map(d => {
    if (d.id !== k.id) return d; if (d.kilit) throw new Error(`${d.ad} kilitli`); const kes = { id: yeniId(), tur: 'vidayuva', ad: `${adi(b)} vida yuvası`, islem: 'delik', p: h.yuva, kon: o.map(yuv), don: aci(q), renk: METAL, vid: { ...vid, rol: 'yuva' } };
    const duz = d.tur === 'grup' && !d.kip && !d.isl?.length && !d.mat && !d.ayna && (d.olcek === undefined || d.olcek === 1) && [...(d.kon || []), ...(d.don || [])].every(v => typeof v === 'number') && !d.cocuk.some(c => c.islem === 'kesisim'); if (!duz) return { id: yeniId(), tur: 'grup', ad: d.ad, cocuk: [d, kes], kon: [0, 0, 0], don: [0, 0, 0], renk: d.renk };
    const Q = aciToQ(d.don || [0, 0, 0]), T = [-Q[0], -Q[1], -Q[2], Q[3]]; return { ...d, cocuk: [...d.cocuk, { ...kes, kon: cevir(T, cik(o, d.kon || [0, 0, 0])).map(yuv), don: aci(quatMultiply(T, q)) }] }; }); }
  return [...y, ...metaller(vid, o, q, () => yeniId())];
}
export const gruptakiler = (l, g) => l.flatMap(d => [...(d.vid?.g === g ? [d] : []), ...(d.cocuk ? gruptakiler(d.cocuk, g) : [])]);
// Aynı gruptaki vidaları yeni seçime göre yeniler. yalniz: tek vidanın numarası
export function guncelle(liste, g, b, yeniId, deg = {}, yalniz = null) {
  const bu = d => d.vid?.g === g && (yalniz === null || d.vid.no === yalniz);
  const taban = (d, h) => { const q = aciToQ(d.don.map(v => hesapla(v, deg))), k = d.kon.map(v => hesapla(v, deg)); return { q, o: top(k, cevir(q, [0, 0, 1]), -h) }; }, eskiZ = d => { const h = hesap(d.vid.b, d.vid.kat); return (d.vid.rol === 'vida' ? h.vida : h.somun)?.z ?? 0; };
  const yuvalar = new Map(); (function gez(l, T) { for (const d of l) { if (bu(d) && d.vid.rol === 'yuva' && !yuvalar.has(d.vid.no)) { const Y = T ? icice(T, donusum(d, deg)) : donusum(d, deg), n = bir([Y.A[6], Y.A[7], Y.A[8]]); yuvalar.set(d.vid.no, { vid: d.vid, o: Y.t, n }); } if (d.cocuk) gez(d.cocuk, T ? icice(T, donusum(d, deg)) : donusum(d, deg)); } })(liste, null);
  const islendi = new Set(), gez = l => l.flatMap(d => {
    if (d.kilit && gruptakiler([d], g).some(bu)) throw new Error(`${d.ad} kilitli`); if (d.cocuk) d = { ...d, cocuk: gez(d.cocuk) }; if (!bu(d)) return [d]; const vid = { ...d.vid, b: { ...b } }; delete vid.rol; if (d.vid.rol === 'yuva') return [{ ...d, p: hesap(b, vid.kat).yuva, ad: `${adi(b)} vida yuvası`, vid: { ...vid, rol: 'yuva' } }];
    const es = l.some(x => x.vid?.g === g && x.vid.no === vid.no && x.vid.rol === 'vida'); islendi.add(vid.no); if (d.vid.rol === 'somun' && es) return []; const { q, o } = taban(d, eskiZ(d)); return metaller(vid, o, q, r => r === d.vid.rol ? d.id : yeniId()).map(y => ({ ...y, ...(d.gizli ? { gizli: true } : {}) })); });
  const y = gez(liste); if (b.ekle) for (const [no, { vid, o, n }] of yuvalar) if (!islendi.has(no)) { const v = { ...vid, b: { ...b } }; delete v.rol; y.push(...metaller(v, o, yon(n), () => yeniId())); } return y;
}
// Kopyalanan parçalar özgün vidaya bağlı kalmasın: vidasıyla yuvası birlikte kopyalandıysa yeni grup olur, değilse etiketi kalkar. Yerinde değiştirir
export function vidAyir(l, yeniId) {
  const hep = []; (function gez(l) { for (const d of l) { if (d.vid) hep.push(d); if (d.cocuk) gez(d.cocuk); } })(l); const es = new Map(), an = d => `${d.vid.g} ${d.vid.no}`, rol = new Map(); for (const d of hep) rol.set(an(d), (rol.get(an(d)) || new Set()).add(d.vid.rol === 'yuva' ? 'yuva' : 'metal'));
  const tam = new Set([...rol].filter(q => q[1].size === 2).map(q => q[0])); for (const d of hep) if (!tam.has(an(d))) delete d.vid; else { if (!es.has(d.vid.g)) es.set(d.vid.g, 'v' + yeniId()); d.vid = { ...d.vid, g: es.get(d.vid.g) }; } return l;
}
// Baskıya girecek hali: içindeki satın alınan parçalar çıkarılmış düğüm. Hiç katı kalmazsa null
export const metalVar = d => !!d.metal || !!d.cocuk?.some(metalVar);
export function metalsiz(d) { if (d.metal && d.islem !== 'delik') return null; if (!d.cocuk) return d; const c = d.cocuk.map(metalsiz).filter(Boolean); return c.some(q => q.islem !== 'delik') ? { ...d, cocuk: c } : null; }
// Dosyadan gelen etiketi denetler; bozuksa atılır, parça kalır
const ROL = { yuva: d => d.tur === 'vidayuva' && d.islem === 'delik', vida: d => ['imbusvida', 'havsavida', 'bombevida', 'civatavida'].includes(d.tur) && d.metal === true, somun: d => ['metalsomun', 'pirincsomun'].includes(d.tur) && d.metal === true };
export function vidDenetle(v, d) { const b = v?.b; if (!v || d && !ROL[v.rol]?.(d) || typeof v.g !== 'string' || v.g.length > 40 || !Number.isInteger(v.no) || !['vida', 'somun', 'yuva'].includes(v.rol) || !Array.isArray(v.kat) || !v.kat.length || v.kat.length > 8 || !v.kat.every(t => t > 0 && t < 1e4) || !b || !METRIK[b.m] || !YUVA_BAS[b.bas] || !YUVA_UC[b.uc] || b.boy !== 'oto' && !(+b.boy > 0 && +b.boy <= 500)) return null; return { g: v.g, no: v.no, rol: v.rol, kat: v.kat.map(Number), b: { m: String(b.m), bas: b.bas, uc: b.uc, boy: b.boy === 'oto' ? 'oto' : String(+b.boy), ekle: b.ekle !== false } }; }
