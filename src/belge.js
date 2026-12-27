// Belgeyle ilgili, arayüze bağlı olmayan işler: kimlik, ad, yeni parça, gruplama, dosya denetimi. Program da MCP sunucusu da bunları kullanır.
import { PARCALAR } from './kitaplik/index.js';
import { hesapla } from './ifade.js';
import { aciToQ, cevir } from './agac.js';
import { oranla } from './islem.js';
import { vidDenetle, metalsiz, metalVar, METAL } from './vida.js';
import { readModes } from './modes/mode-data.js';

export const RENKLER = ['#9aabbb', '#4b86a6', '#e0834a', '#7f9f5c', '#d3a543', '#5a9c92', '#c4605a', '#66737f', '#f2f2ee', '#2f3a41'];
export const yuv = v => Math.round(v * 1000) / 1000 || 0;
let sayac = 1; const KIMLIK = /^[A-Za-z][\w-]{0,39}$/;
export const yeniId = () => `n${Date.now().toString(36)}${(sayac++).toString(36)}`;
export const yeniKimlik = d => ({ ...d, id: yeniId(), ...(d.cocuk ? { cocuk: d.cocuk.map(yeniKimlik) } : {}) });
/** Listede olmayan ad: "Kutu", "Kutu 2", "Kutu 3" */
export function adBul(liste, ad) { const k = ad.replace(/ \d+$/, ''), v = new Set(liste.map(d => d.ad)); if (!v.has(k)) return k; let n = 2; while (v.has(`${k} ${n}`)) n++; return `${k} ${n}`; }
export function yeniDugum(liste, tur, ek = {}) { const P = PARCALAR[tur]; return { id: yeniId(), tur, p: {}, kon: [0, 0, 0], don: [0, 0, 0], renk: RENKLER[liste.filter(d => d.islem !== 'delik').length % 7], ...(P?.delik ? { islem: 'delik' } : {}), ...(P?.metal ? { metal: true, renk: METAL } : {}), ...ek, ad: adBul(liste, ek.ad || P?.ad || 'Eskiz') }; }
export const grupYap = (liste, l, ek = {}) => ({ id: yeniId(), tur: 'grup', ad: adBul(liste, (l.find(d => d.islem !== 'delik') || l[0]).ad), cocuk: l, kon: [0, 0, 0], don: [0, 0, 0], renk: l.find(d => d.islem !== 'delik')?.renk || RENKLER[0], ...ek });
/** Tablada boş yer. a: parçanın kutusu, dolu: ötekilerin kutuları, tabla: [en, boy] */
export function bosYer(a, dolu, [X, Y], yuvarlak) {
  const aday = []; for (let x = -X / 2 + 10; x <= X / 2 - 10; x += 10) for (let y = -Y / 2 + 10; y <= Y / 2 - 10; y += 10) if (!yuvarlak || Math.hypot(x, y) < X / 2 - 10) aday.push([x, y]);
  const uz = ([x, y]) => Math.hypot(x, y) + y * .35 - x * .1; aday.sort((p, q) => uz(p) - uz(q)); aday.unshift([0, 0]);
  const c = [(a.min[0] + a.max[0]) / 2, (a.min[1] + a.max[1]) / 2], w = (a.max[0] - a.min[0]) / 2 + 3, h = (a.max[1] - a.min[1]) / 2 + 3, b = aday.find(([x, y]) => !dolu.some(q => x - w < q.max[0] && x + w > q.min[0] && y - h < q.max[1] && y + h > q.min[1])) || [0, 0];
  return [yuv(b[0] - c[0]), yuv(b[1] - c[1]), yuv(-a.min[2])];
}
/** Baskıya girecek katı: birleşik parçanın içindeki vida ve somun çıkarılır. m: parçanın hesaplanmış katısı */
export function ciktiKati(K, d, degListe, m) { if (!m || !metalVar(d)) return m || null; const y = metalsiz(d); if (!y) return null; try { return K.tek(y, degListe).m; } catch { return m; } }
export function kullanilanAg(K, l, s = {}) { for (const d of l) { if (d.tur === 'ag' && K.aglar.has(d.ag)) { const a = K.aglar.get(d.ag); s[d.ag] = { v: Array.from(a.v), u: Array.from(a.u) }; } if (d.cocuk) kullanilanAg(K, d.cocuk, s); } return s; }
/** Dünyadaki yeri parçanın kendi kutusundaki orana, yönü parçanın kendi yönüne çevirir. İşlemler (isl) kenar ve yüzü böyle saklar */
export function yerele(K, d, degListe, deg, nokta, normal) {
  const n = a => [0, 1, 2].map(i => hesapla(a?.[i] ?? 0, deg)), q = aciToQ(n(d.don)), T = [-q[0], -q[1], -q[2], q[3]], kon = n(d.kon), ay = ['x', 'y', 'z'].map(e => d.ayna === e ? -1 : 1), b = K.tek({ ...d, kon: [0, 0, 0], don: [0, 0, 0], ayna: undefined }, degListe).yk;
  return { o: oranla({ a: b.min, w: [0, 1, 2].map(i => b.max[i] - b.min[i] || 1) }, cevir(T, nokta.map((v, i) => v - kon[i])).map((v, i) => v * ay[i])), n: normal && cevir(T, normal).map((v, i) => Math.round(v * ay[i] * 1e6) / 1e6 || 0) };
}

/** Dosyadan gelen belgeyi baştan sona denetler, eldeki belgeye dokunmaz. Kimlikler korunur; bozuk ya da yinelenen kimlik yenilenir. Ağ numaraları hep yenidir. */
export function denetle(b) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.dugum)) throw new Error('Örs dosyası değil'); const ag = new Map(), agNo = {}, uc = (v, y) => Array.isArray(v) && v.length === 3 && v.every(q => (typeof q === 'number' && Number.isFinite(q)) || (typeof q === 'string' && q.length < 200)) ? v : y;
  for (const [k, a] of Object.entries(b.ag || {})) { if (!a?.v || !a?.u) continue; const v = Float32Array.from(a.v), u = Uint32Array.from(a.u); if (v.length % 3 || u.length % 3 || v.some(q => !Number.isFinite(q)) || u.some(q => q >= v.length / 3)) throw new Error('Dosyadaki model bozuk'); agNo[k] = 'ag' + yeniId(); ag.set(agNo[k], { v, u }); }
  const gorulen = new Set(), kimlik = i => { const y = typeof i === 'string' && KIMLIK.test(i) && !gorulen.has(i) ? i : yeniId(); gorulen.add(y); return y; }; let n = 0;
  const tamam = (d, derin) => {
    if (!d || typeof d !== 'object' || typeof d.tur !== 'string' || derin > 40 || ++n > 20000) throw new Error('Örs dosyası bozuk'); const q = { ...d, id: kimlik(d.id), ad: String(d.ad || PARCALAR[d.tur]?.ad || 'Parça').slice(0, 80), kon: uc(d.kon, [0, 0, 0]), don: uc(d.don, [0, 0, 0]), renk: /^#[0-9a-f]{6}$/i.test(d.renk) ? d.renk : RENKLER[0], p: d.p && typeof d.p === 'object' ? d.p : {} };
    if (q.kit !== undefined && !(typeof q.kit === 'string' && KIMLIK.test(q.kit))) delete q.kit; delete q.vid; const vd = vidDenetle(d.vid, d); if (vd) q.vid = vd; if (d.metal !== true) delete q.metal; if (d.olcek !== undefined && !['number', 'string'].includes(typeof d.olcek)) q.olcek = uc(d.olcek, 1); if (d.mat && !(Array.isArray(d.mat) && d.mat.length === 9 && d.mat.every(Number.isFinite))) delete q.mat;
    if (d.isl) q.isl = Array.isArray(d.isl) ? d.isl.filter(i => i && typeof i.t === 'string') : undefined; if (d.tur === 'grup') { if (!Array.isArray(d.cocuk)) throw new Error('Örs dosyası bozuk'); q.cocuk = d.cocuk.map(c => tamam(c, derin + 1)); } else delete q.cocuk; if (d.tur === 'ag') q.ag = agNo[d.ag] || d.ag; return q;
  };
  const dugum = b.dugum.map(d => tamam(d, 0)), adlar = new Set(), deg = (Array.isArray(b.deg) ? b.deg : []).map(q => ({ ad: String(q?.ad), ifade: String(q?.ifade) })).filter(q => q.ad && !adlar.has(q.ad) && adlar.add(q.ad));
  const h = b.hareket, no = i => dugum[b.dugum.findIndex(d => d.id !== undefined && d.id === i)]?.id, hareket = h && typeof h === 'object' && no(h.motor) ? { motor: no(h.motor), hiz: Math.min(120, Math.max(1, +h.hiz || 20)), ...(h.ters ? { ters: true } : {}), ...(h.bagli && typeof h.bagli === 'object' ? { bagli: Object.fromEntries(Object.entries(h.bagli).map(([k, v]) => [no(k), no(v)]).filter(q => q[0] && q[1])) } : {}) } : null;
  const mn = b.montaj && typeof b.montaj === 'object' ? Object.fromEntries(Object.entries(b.montaj).map(([k, v]) => [no(k), v && typeof v === 'object' ? { kon: uc(v.kon, [0, 0, 0]), don: uc(v.don, [0, 0, 0]) } : null]).filter(q => q[0] && q[1])) : {};
  const modes = readModes(b.modes);
  return { belge: { ad: String(b.ad || 'Adsız tasarım').slice(0, 80), dugum, deg, ...(hareket ? { hareket } : {}), ...(Object.keys(modes).length ? { modes } : {}), ...(Object.keys(mn).length ? { montaj: mn } : {}), ...(typeof b.kaynak?.metin === 'string' && typeof b.kaynak.lisans === 'string' ? { kaynak: { metin: b.kaynak.metin.slice(0, 2000), lisans: b.kaynak.lisans.slice(0, 12) } } : {}) }, ag }; /* kaynak: topluluktan açılan kopyada asıl yapanlar ve lisansı */
}
