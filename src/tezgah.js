// Arayüzsüz çizim tezgâhı: tasarımı adım adım kurar, her adımı gerçek çekirdekle hesaplar. Hatalı adım belgeyi değiştirmez.
// MCP sunucusu bunu kullanır; belgesi programın kendi belgesidir.
import { toStored } from './core/file-format.js';
import { PARCALAR, GRUPLAR, HAZIR } from './kitaplik/index.js';
import { SETS, setNodes } from './kitaplik/mechanisms-core.js';
import { placeSet } from './assembly/packing.js';
import { hesapla } from './ifade.js';
import { aciToQ, qToAci, cevir, quatMultiply } from './agac.js';
import { topoloji } from './topoloji.js';
import { hesap as vidaHesap, katmanlar, yerlestir, aralik, tasma, vidAyir, VARSAYILAN } from './vida.js';
import { YUVA_BAS, YUVA_UC } from './kitaplik/vida.js';
import { METRIKLER } from './parcalar.js';
import { mekanizma, coz, hizala } from './hareket.js';
import { montajla, donenler } from './montaj.js';
import { parcaGirdi, montajUygula, montajDagit } from './montajgirdi.js';
import { gearCommands, GEAR_HELP } from './gears/commands.js';
import { cikintilar } from './cikinti.js';
import { stl, obj, ucmf } from './disa.js';
import { sade } from './arama.js';
import { yuv, yeniId, yeniKimlik, adBul, yeniDugum, grupYap, bosYer, ciktiKati, kullanilanAg, yerele, denetle } from './belge.js';

export const YON = { ust: [0, 0, 1], alt: [0, 0, -1], sag: [1, 0, 0], sol: [-1, 0, 0], arka: [0, 1, 0], on: [0, -1, 0] };
const nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const kisa = v => Math.round(v * 100) / 100, sayiMi = v => typeof v === 'number' && Number.isFinite(v), olcuMu = v => sayiMi(v) || typeof v === 'string' && v.length < 200;
const uclu = (v, ad) => { if (!Array.isArray(v) || v.length !== 3 || !v.every(olcuMu)) throw new Error(`${ad} üç sayı olmalı: [x, y, z]`); return v.map(q => sayiMi(q) ? yuv(q) : q); }, ikili = (v, ad) => { if (!Array.isArray(v) || v.length < 2 || !v.every(sayiMi)) throw new Error(`${ad} iki sayı olmalı: [x, y]`); return v; }, arti = (v, ad) => { if (!(sayiMi(v) && v > 0)) throw new Error(`${ad} sıfırdan büyük bir sayı olmalı`); return v; };
const readySet = type => Object.hasOwn(HAZIR, type) && HAZIR[type].set ? { ...HAZIR[type], alan: SETS[HAZIR[type].set].fields } : null;
export const parcaBilgi = tur => { const P = readySet(tur) || PARCALAR[tur]; return { tur, ad: P.ad, grup: P.grup, ...(P.set && P.konu ? { takim: `${SETS[P.set].seats({}).length} parça birlikte eklenir, sonra montajla ile birleşir. ${SETS[P.set].note}` } : {}), ...(P.delik ? { kesici: true } : {}), ...(P.metal ? { satinAlinir: true } : {}), olculer: Object.fromEntries(Object.entries(P.alan).map(([k, a]) => [k, { ad: a.e, varsayilan: a.v, ...(a.sec ? { secenek: a.sec.map(q => Array.isArray(q) ? `${q[0]}: ${q[1]}` : q) } : {}), ...(a.min !== undefined ? { enAz: a.min } : {}) }])) }; };
export function parcaAra(sorgu, grup) {
  const k = sade(sorgu || '').split(/\s+/).filter(Boolean); return Object.entries({ ...PARCALAR, ...Object.fromEntries(Object.entries(HAZIR).filter(([, H]) => H.set)) }).filter(([, P]) => !grup || P.grup === grup).map(([t, P]) => { const a = sade(P.ad), e = sade(`${t} ${P.ara || ''} ${P.grup}`); let p = 0; for (const q of k) { const s = a.split(' ').includes(q) ? 5 + (t === q || sade(P.ad) === `duz ${q}`) * 2 : a.includes(q) ? 3 : e.includes(q) ? 1 : 0; if (!s) return null; p += s; } return { t, p: p - a.length * .01 + (P.konu ? .5 : 0) }; }).filter(Boolean).sort((a, b) => b.p - a.p).map(q => q.t);
}

export function tezgahKur(K) {
  let belge = { ad: 'Adsız tasarım', dugum: [], deg: [] }, son = new Map(), deg = {}, gecmis = [], tabla = [220, 220, 250];
  const tum = (l = belge.dugum) => l.flatMap(d => [d, ...(d.cocuk ? tum(d.cocuk) : [])]), govde = () => belge.dugum.filter(d => !d.gizli && d.islem !== 'delik');
  // Parçayı kimliğiyle ya da adıyla bulur; en üsttekiler önce gelir. derin: birleşik parçaların içine de bakar
  function bul(a, derin) { const l = derin ? [...belge.dugum, ...tum()] : belge.dugum, s = sade(a ?? ''), d = l.find(q => q.id === a) || l.find(q => q.ad === a) || l.find(q => sade(q.ad) === s); if (d) return d; const ic = !derin && tum().find(q => q.id === a || sade(q.ad) === s); throw new Error(ic ? `"${a}" birleşik bir parçanın içinde. Bu işlemi birleşik parçanın kendisine uygula` : `"${a}" adlı parça yok. Tasarımdakiler: ${belge.dugum.map(q => q.ad).join(', ') || 'boş'}`); }
  const coklu = l => { if (!Array.isArray(l) || !l.length) throw new Error('En az bir parça adı ver'); return [...new Set(l.map(q => bul(q)))]; };
  function say() { const r = K.kur(belge.dugum, belge.deg); deg = r.deg; son = new Map(r.sonuc.map(s => [s.id, s.hata ? s : { ...s, olcu: K.olcu(s.m) }])); return r; }
  /** Değişikliği dener. Bir parça hesaplanamazsa eski hale döner ve nedenini söyler. */
  function dene(f) {
    const eski = belge, once = new Map(eski.dugum.map(d => [d.id, son.get(d.id)?.hata])); belge = structuredClone(eski);
    try { const r = f() || {}; const { sonuc } = say(), h = sonuc.find(s => s.hata && !once.get(s.id)); if (h) throw new Error(`${belge.dugum.find(d => d.id === h.id).ad}: ${h.hata}`); gecmis.push(eski); if (gecmis.length > 200) gecmis.shift(); return { ...r, idler: (r.idler || []).filter(i => belge.dugum.some(d => d.id === i)) }; } catch (e) { belge = eski; say(); throw e; }
  }
  const degistirIc = (id, f) => { const gez = l => l.map(d => d.id === id ? f(d) : d.cocuk ? { ...d, cocuk: gez(d.cocuk) } : d); belge.dugum = gez(belge.dugum); };
  function olculer(tur, p) {
    const P = PARCALAR[tur]; if (!P) return p; const o = {}; for (const [k, v] of Object.entries(p || {})) { const a = P.alan[k]; if (!a) throw new Error(`${P.ad} parçasında "${k}" ölçüsü yok. Var olanlar: ${Object.entries(P.alan).map(([q, b]) => `${q} (${b.e})`).join(', ')}`); if (typeof a.v === 'boolean' ? typeof v !== 'boolean' : !['number', 'string'].includes(typeof v)) throw new Error(`${a.e} için geçersiz değer`); o[k] = v; } return o;
  }
  const kutular = () => [...son.values()].filter(s => s.olcu).map(s => s.olcu.kutu);
  const koy = (d, konum) => { if (konum) { d.kon = uclu(konum, 'konum'); return; } d.kon = bosYer(K.olcu(K.tek(d, belge.deg).m).kutu, kutular(), tabla); };
  const ortak = ({ ad, donus, renk, kesici }) => ({ ...(ad ? { ad: String(ad).slice(0, 80) } : {}), ...(donus ? { don: uclu(donus, 'donus') } : {}), ...(renk ? { renk: renkOku(renk) } : {}), ...(kesici === undefined ? {} : { islem: kesici ? 'delik' : undefined }) }), renkOku = r => { if (!/^#[0-9a-f]{6}$/i.test(r)) throw new Error('Renk #rrggbb biçiminde olmalı'); return r; };

  // --- eskiz: yapay zekânın kolay yazacağı biçimden programın eskizine
  const SEKIL = {
    dikdortgen: s => { const [x, y] = ikili(s.merkez || [0, 0], 'merkez'), w = arti(s.en, 'en') / 2, h = arti(s.boy, 'boy') / 2; return { tur: 'dortgen', a: [x - w, y - h], b: [x + w, y + h], ...(s.kose > 0 ? { yr: Math.min(s.kose, Math.min(w, h) - .01) } : {}) }; },
    daire: s => ({ tur: 'daire', m: ikili(s.merkez || [0, 0], 'merkez').slice(0, 2), r: arti(s.cap, 'cap') / 2 }),
    kanal: s => ({ tur: 'kanal', a: ikili(s.bas, 'bas').slice(0, 2), b: ikili(s.son, 'son').slice(0, 2), r: arti(s.cap, 'cap') / 2 }),
    duzgun: s => { if (!(Number.isInteger(s.kenar) && s.kenar > 2 && s.kenar < 65)) throw new Error('kenar 3 ile 64 arasında tam sayı olmalı'); return { tur: 'duzgun', m: ikili(s.merkez || [0, 0], 'merkez').slice(0, 2), r: arti(s.cap, 'cap') / 2, k: s.kenar, aci: s.aci || 0 }; },
    cizgi: s => { if (!Array.isArray(s.noktalar) || s.noktalar.length < (s.acik ? 2 : 3) || s.noktalar.length > 2000) throw new Error('noktalar: kapalı çizgide en az üç, açık çizgide en az iki nokta'); return { tur: 'cokgen', n: s.noktalar.map(n => ikili(n, 'nokta').slice(0, 3)), ...(s.acik ? { acik: true } : {}) }; },
  };
  const eskizYap = l => { if (!Array.isArray(l) || !l.length) throw new Error('En az bir şekil ver'); return { sekiller: l.map(s => { if (!SEKIL[s?.tur]) throw new Error(`Şekil türü ${Object.keys(SEKIL).join(', ')} olmalı`); return { ...SEKIL[s.tur](s), ...(s.bosluk ? { delik: true } : {}) }; }) }; };
  const YONTEM = { yukselt: o => ({ h: o.yukseklik ?? 10, ...(o.burgu ? { burgu: o.burgu } : {}), ...(o.incelme != null ? { incel: o.incelme } : {}) }), dondur: o => ({ mod: 'dondur', aci: o.aci ?? 360 }), boru: o => ({ mod: 'boru', cap: o.cap ?? 6, ...(o.icCap ? { ic: o.icCap } : {}) }), gecis: o => ({ mod: 'gecis', h: o.yukseklik ?? 20 }), supur: o => ({ mod: 'supur', ...(o.yukseltme ? { yuk: o.yukseltme } : {}) }) };

  // --- kenar ve yüz seçimi: "ust", "dikey" gibi adla ya da yakınındaki noktayla
  function kenarlar(d, secim) {
    const s = son.get(d.id), T = topoloji(K.ag(s.m)), { min, max } = s.olcu.kutu, l = T.zincir.map(z => { const P = z.nokta.map(i => T.P[i]), j = Math.floor((P.length - 1) / 2), orta = P[j].map((v, i) => (v + P[j + 1][i]) / 2), Z = P.map(q => q[2]); let boy = 0; for (let i = 1; i < P.length; i++) boy += uz(P[i], P[i - 1]); return { P, orta, boy, kapali: z.kapali, ust: Math.min(...Z) > max[2] - .05, alt: Math.max(...Z) < min[2] + .05, dikey: P.length === 2 && Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) < .01, dis: P.some(q => [0, 1].some(i => q[i] < min[i] + .05 || q[i] > max[i] - .05)) }; });
    if (secim === undefined) return l; if (Array.isArray(secim)) return secim.map(p => { const n = uclu(p, 'kenar noktası'); let en = null; for (const k of l) for (let i = 1; i < k.P.length; i++) { const a = k.P[i - 1], b = k.P[i], v = b.map((q, j) => q - a[j]), t = Math.max(0, Math.min(1, nok(n.map((q, j) => q - a[j]), v) / (nok(v, v) || 1))), u = uz(n, a.map((q, j) => q + v[j] * t)); if (!en || u < en.u) en = { u, k }; } if (!en || en.u > 3) throw new Error(`[${n.join(', ')}] noktasına 3 mm'den yakın kenar yok. "incele" ile kenarların ortasını al`); return en.k; });
    const f = { hepsi: () => true, ust: k => k.ust, alt: k => k.alt, dikey: k => k.dikey, ust_dis: k => k.ust && k.dis, alt_dis: k => k.alt && k.dis }[secim]; if (!f) throw new Error('kenarlar: hepsi, ust, alt, dikey, ust_dis, alt_dis ya da nokta listesi'); const r = l.filter(f); if (!r.length) throw new Error(`Bu parçada "${secim}" kenar yok`); return r;
  }
  function yuzler(d, secim) {
    const s = son.get(d.id), g = K.ag(s.m), T = topoloji(g); return secim.map(q => { const n = YON[q] || (Array.isArray(q?.yon) ? q.yon.map(v => v / Math.hypot(...q.yon)) : null); if (!n) throw new Error('yuzler: ust, alt, on, arka, sol, sag ya da { nokta, yon }');
      let en = null; T.U.forEach((u, i) => { if (nok(T.N[i], n) < .999) return; const [A, B, C] = u.map(j => T.P[j]), o = A.map((v, j) => (v + B[j] + C[j]) / 3), e1 = B.map((v, j) => v - A[j]), e2 = C.map((v, j) => v - A[j]), al = Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]), p = q.nokta ? -uz(o, q.nokta) : nok(o, n); if (!en || p > en.p + 1e-3 || Math.abs(p - en.p) <= 1e-3 && al > en.al) en = { p, al, o, n: T.N[i] }; }); /* önce en dıştaki düzlem, aynı düzlemde en büyük üçgen */ if (!en) throw new Error('Bu yöne bakan düz yüz yok'); return en; });
  }

  const gears = gearCommands({ K, doc: () => belge, deg: () => deg, change: dene, find: a => bul(a, true), makeNode: (l, tur, p, ad) => yeniDugum(l, tur, { p, ...(ad ? { ad } : {}) }), makeGroup: (l, c, ad) => grupYap(l, c, { ad: adBul(l, ad) }), freeX: () => { const k = kutular(); return k.length ? Math.max(...k.map(q => q.max[0])) : null; } });
  /** All pieces of a ready set, side by side on the table */
  function addSet(g) {
    const set = readySet(g.tur);
    const values = {};
    for (const [key, value] of Object.entries(g.olculer || {})) {
      if (!set.alan[key]) throw new Error(`${set.ad} takımında "${key}" ölçüsü yok. Var olanlar: ${Object.entries(set.alan).map(([k, a]) => `${k} (${a.e})`).join(', ')}`);
      if (!['number', 'string'].includes(typeof value)) throw new Error(`${set.alan[key].e} için geçersiz değer`);
      values[key] = value;
    }
    const nodes = setNodes(set.set, yeniId, values);
    const boxes = nodes.map(d => K.olcu(K.tek({ ...d, kon: [0, 0, 0] }, belge.deg).m).kutu);
    placeSet(nodes, boxes, [...son.values()].filter(s => s.olcu).map(s => s.olcu.kutu), tabla);
    for (const node of nodes) {
      node.ad = adBul(belge.dugum, node.ad);
      belge.dugum.push(node);
    }
    return { idler: nodes.map(d => d.id) };
  }
  const IS = {
    ...gears.commands,
    parca_ekle: g => dene(() => { if (readySet(g.tur)) return addSet(g); if (!Object.hasOwn(PARCALAR, g.tur)) { const o = parcaAra(g.tur).slice(0, 5); throw new Error(`"${g.tur}" adlı parça türü yok.${o.length ? ` Yakınları: ${o.join(', ')}.` : ''} parca_ara ile bak`); } const d = yeniDugum(belge.dugum, g.tur, { ...ortak(g), p: olculer(g.tur, g.olculer) }); if (d.islem === undefined) delete d.islem; koy(d, g.konum); belge.dugum.push(d); return { idler: [d.id] }; }),
    eskiz_ekle: g => dene(() => { const y = YONTEM[g.yontem || 'yukselt']; if (!y) throw new Error(`yontem: ${Object.keys(YONTEM).join(', ')}`); const d = yeniDugum(belge.dugum, 'eskiz', { ad: 'Eskiz', ...ortak(g), eskiz: eskizYap(g.sekiller), p: y(g) }); if (d.islem === undefined) delete d.islem; koy(d, g.konum || (g.kesici ? [0, 0, 0] : null)); belge.dugum.push(d); return { idler: [d.id] }; }),
    degistir: g => dene(() => { const eskiDugum = structuredClone(belge.dugum);
      const d = bul(g.parca, true); degistirIc(d.id, q => { const y = { ...q, ...ortak(g), ...(g.ad && g.ad !== q.ad ? { ad: adBul(belge.dugum.filter(x => x.id !== q.id), String(g.ad).slice(0, 80)) } : {}), ...(g.konum ? { kon: uclu(g.konum, 'konum') } : {}), ...(g.kaydir ? { kon: uclu(g.kaydir, 'kaydir').map((v, i) => yuv(hesapla(q.kon[i] ?? 0, deg) + hesapla(v, deg))) } : {}), ...(g.gizli === undefined ? {} : { gizli: g.gizli || undefined }) }; if (y.islem === undefined) delete y.islem;
        if (g.olculer) { if (q.tur === 'grup') throw new Error(`${q.ad} birleşik parça. İçindeki parçanın adını ver: ${q.cocuk.map(c => c.ad).join(', ')}`); y.p = { ...q.p, ...(q.tur === 'eskiz' ? Object.fromEntries(Object.entries(g.olculer).map(([k, v]) => [{ yukseklik: 'h', icCap: 'ic', incelme: 'incel', yukseltme: 'yuk' }[k] || k, v])) : olculer(q.tur, g.olculer)) }; } if (g.sekiller) { if (q.tur !== 'eskiz') throw new Error('Yalnız eskizin şekilleri değişir'); y.eskiz = eskizYap(g.sekiller); } return y; });
      const ust = belge.dugum.find(q => tum([q]).some(c => c.id === d.id)), misfit = g.olculer ? gears.misfits(eskiDugum, ust.id) : []; return { idler: [ust.id], ...(misfit.length ? { uyari: [`${misfit.join(', ')} artık kavramıyor. gear_fit ile yerine oturt`] } : {}), ...(g.olculer ? { benzer: tum().filter(q => q.id !== d.id && q.tur === d.tur && JSON.stringify(q.p) === JSON.stringify(d.p)).map(q => q.ad) } : {}) };
    }),
    birlestir: g => dene(() => {
      const l = coklu(g.parcalar), kes = g.kesiciler?.length ? coklu(g.kesiciler) : []; for (const k of kes) if (!l.includes(k)) l.push(k); if (l.length < 2) throw new Error('En az iki parça ver'); const c = l.map(d => kes.includes(d) ? { ...d, islem: 'delik' } : d), kati = c.filter(d => d.islem !== 'delik'); if (!kati.length) throw new Error('En az bir katı parça gerekli, hepsi kesici');
      const once = g.kesisim ? null : c.filter(d => d.islem === 'delik').filter(k => { const m = son.get(k.id)?.m; return m && !kati.some(q => { const x = m.intersect(son.get(q.id).m), v = !x.isEmpty() && x.volume() > 1e-4; x.delete(); return v; }); }); if (once?.length) throw new Error(`${once.map(d => d.ad).join(', ')} hiçbir katıya değmiyor. Önce yerine taşı`);
      belge.dugum = belge.dugum.filter(d => !l.includes(d)); const y = grupYap(belge.dugum, c, { ...(g.ad ? { ad: adBul(belge.dugum, String(g.ad).slice(0, 80)) } : {}), ...(g.kesisim ? { kip: 'kesisim' } : {}) }); belge.dugum.push(y); return { idler: [y.id] };
    }),
    isle: g => dene(() => {
      const d = bul(g.parca); if (d.kilit) throw new Error(`${d.ad} kilitli`); const yer = (p, n) => yerele(K, d, belge.deg, deg, p, n); let is; if (!olcuMu(g.olcu)) throw new Error('olcu gerekli');
      if (g.tur === 'yuvarla' || g.tur === 'pah') is = { t: g.tur, r: g.olcu, k: kenarlar(d, g.kenarlar ?? 'ust_dis').map(k => yer(k.orta).o) };
      else if (['kabuk', 'cek', 'egim'].includes(g.tur)) { const y = yuzler(d, g.yuzler ?? (g.tur === 'kabuk' ? ['ust'] : [])).map(q => { const r = yer(q.o, q.n); return [r.o, r.n]; }); if (!y.length && g.tur !== 'kabuk') throw new Error('yuzler gerekli'); is = g.tur === 'kabuk' ? { t: 'kabuk', et: g.olcu, y } : g.tur === 'cek' ? { t: 'cek', m: g.olcu, y } : { t: 'egim', a: g.olcu, y }; }
      else throw new Error('tur: yuvarla, pah, kabuk, cek, egim'); degistirIc(d.id, q => ({ ...q, isl: [...(q.isl || []), is] })); return { idler: [d.id], adet: (is.k || is.y).length };
    }),
    vida: g => dene(() => {
      const b = { ...VARSAYILAN, m: String(g.cap ?? 3).replace(/^M/i, '').replace(',', '.'), bas: g.bas || 'havsa', uc: g.tutunma || 'somun' }; if (!METRIKLER.includes(b.m)) throw new Error(`cap: ${METRIKLER.map(m => 'M' + m).join(', ')}`); if (!YUVA_BAS[b.bas]) throw new Error(`bas: ${Object.keys(YUVA_BAS).join(', ')}`); if (!YUVA_UC[b.uc]) throw new Error(`tutunma: ${Object.keys(YUVA_UC).join(', ')}`); if (!Array.isArray(g.yerler) || !g.yerler.length || g.yerler.length > 100) throw new Error('yerler: en az bir [x, y, z] noktası'); const n = YON[g.yon || 'alt']; if (!n) throw new Error(`yon: ${Object.keys(YON).join(', ')}`);
      const vg = 'v' + yeniId(), uyari = new Set(), vidalar = []; g.yerler.forEach((p, i) => {
        const o = Array.isArray(p) && p.length === 2 ? [...p, 0] : p, bas = uclu(o, 'yer').map((v, j) => n[j] ? -n[j] * 1e4 : v), k = belge.dugum.filter(d => !d.gizli && d.islem !== 'delik' && !d.metal).map(d => ({ id: d.id, ag: K.ag(K.tek(d, belge.deg).m) })), vur = k.map(q => ({ q, t: aralik(q.ag, bas, n)[0]?.[0] })).filter(q => q.t !== undefined).sort((x, y) => x.t - y.t)[0]; if (!vur) throw new Error(`[${p.join(', ')}] noktasında vidalanacak parça yok`);
        const yuz = bas.map((v, j) => yuv(v + n[j] * vur.t)), kat = katmanlar(k, vur.q.id, yuz, n, +b.m), h = vidaHesap(b, kat.map(q => q.t)); h.uyari.forEach(u => uyari.add(u)); if (tasma(vur.q.ag, yuz, n, h.r + .4)) uyari.add('Vida başı parçanın kenarına çok yakın'); vidalar.push(`M${b.m}×${h.boy}`); belge.dugum = yerlestir(belge.dugum, { o: yuz, n, kat, b, g: vg, no: i + 1 }, yeniId);
      }); return { idler: belge.dugum.filter(d => d.vid?.g === vg).map(d => d.id), uyari: [...uyari], vidalar };
    }),
    cogalt: g => dene(() => {
      const l = coklu(g.parcalar), adet = g.adet; if (!(Number.isInteger(adet) && adet > 1 && adet <= 200)) throw new Error('adet 2 ile 200 arasında olmalı (aslı da sayılır)'); const id = [], ekle = f => vidAyir(l.map(d => { const y = yeniKimlik(structuredClone(d)); y.ad = adBul(belge.dugum, y.ad); f(y, d); belge.dugum.push(y); id.push(y.id); return y; }), yeniId), sy = (d, k) => [0, 1, 2].map(i => hesapla(d[k][i] ?? 0, deg));
      if (g.aralik) { const a = uclu(g.aralik, 'aralik').map(v => hesapla(v, deg)); for (let i = 1; i < adet; i++) ekle((y, d) => { y.kon = sy(d, 'kon').map((v, j) => yuv(v + a[j] * i)); }); }
      else { const m = [...ikili(g.merkez || [0, 0], 'merkez').slice(0, 2), 0], top = g.aci ?? 360, tam = Math.abs(top) >= 359.99; for (let i = 1; i < adet; i++) { const a = top / (tam ? adet : adet - 1) * i * Math.PI / 180, q = [0, 0, Math.sin(a / 2), Math.cos(a / 2)]; ekle((y, d) => { y.kon = cevir(q, sy(d, 'kon').map((v, j) => v - m[j])).map((v, j) => yuv(v + m[j])); y.don = qToAci(quatMultiply(q, aciToQ(sy(d, 'don')))).map(yuv); }); } } return { idler: [...l.map(d => d.id), ...id] };
    }),
    degisken: g => dene(() => { if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(g.ad || '')) throw new Error('Değişken adı harfle başlamalı, boşluk içermemeli'); if (!olcuMu(g.deger)) throw new Error('deger gerekli'); const i = belge.deg.findIndex(d => d.ad === g.ad), y = { ad: g.ad, ifade: String(g.deger) }; if (i < 0) belge.deg.push(y); else belge.deg[i] = y; return { idler: [] }; }),
    sil: g => dene(() => { const l = coklu(g.parcalar); if (l.some(d => d.kilit)) throw new Error('Kilitli parça silinmez'); belge.dugum = belge.dugum.filter(d => !l.includes(d)); return { idler: [] }; }),
    montajla: g => dene(() => {
      if (g.dagit) { const id = Object.keys(belge.montaj || {}); const k = montajDagit(belge); if (k === null) throw new Error('Tasarım birleşik değil, dizilecek parça yok'); return { idler: id, ...(k ? { uyari: [`${k} kilitli parça yerinde kaldı`] } : {}) }; }
      const l = (g.parcalar?.length ? coklu(g.parcalar) : belge.dugum).filter(d => !d.gizli && d.islem !== 'delik'); if (l.length < 2 || l.length > 40) throw new Error('Montaj için 2 ile 40 arası katı parça gerekir'); const r = montajla(l.map(d => parcaGirdi(K, d, K.tek(d, belge.deg).m, deg))), ad = i => belge.dugum.find(d => d.id === i).ad; if (!r.adimlar.length) throw new Error('Birbirine uyan yer bulunamadı: mil çapı delikten biraz küçük, vida deliklerinin aralığı aynı olmalı'); const sira = r.adimlar.map(a => ad(a.id)); montajUygula(belge, r, deg);
      return { idler: [r.kok, ...r.adimlar.map(a => a.id)], taban: ad(r.kok), sira, uyari: r.kalan.map(k => `${ad(k.id)}: ${k.neden}`), not: 'Parçalar birleşik duruyor. Baskı dosyası almadan önce dagit: true ile tablaya diz.' };
    }),
    hareket: g => dene(() => {
      const m = bul(g.motor), a = { deg, parca: t => PARCALAR[t] }; belge.dugum = hizala(belge.dugum, a, m.id); const gor = govde(), bagli = gor.some(d => PARCALAR[d.tur]?.tahrik) && gor.length < 60 ? Object.fromEntries(donenler(gor.map(d => parcaGirdi(K, d, K.tek(d, belge.deg).m, deg)))) : {}, M = mekanizma(belge.dugum, { ...a, bagli }), c = coz(M, m.id); if (!c.hiz.size) throw new Error(`${m.ad} dönebilen bir parça değil: dişli, kasnak ya da mil seç`); if (c.hiz.size + Object.keys(M.bagli).length < 2) throw new Error(M.uyari.length ? M.uyari.join('. ') : `${m.ad} hiçbir dişliye ya da kasnağa değmiyor`); const hiz = Math.min(120, Math.max(1, +g.hiz || 20)); belge.hareket = { motor: m.id, hiz, ...(c.yon < 0 ? { ters: true } : {}), ...(Object.keys(M.bagli).length ? { bagli: M.bagli } : {}) };
      return { idler: [...c.hiz.keys()], uyari: [...M.uyari, ...(c.neden.length ? c.neden : c.kilit.size ? ['Mekanizma kilitli: parçalar farklı hızlarda dönmeye zorlanıyor'] : []), ...(c.yon ? ['Mekanizma tek yöne döner'] : [])], hizlar: Object.fromEntries([...c.hiz].map(([id, h]) => [belge.dugum.find(d => d.id === id).ad, M.govde.find(q => q.id === id).tip === 'dogru' ? 'ileri geri kayar' : `${kisa(h * hiz)} devir/dk`])) };
    }),
  };
  function geriAl() { if (!gecmis.length) throw new Error('Geri alınacak adım yok'); belge = gecmis.pop(); say(); return { idler: [] }; }

  const ozet = d => { const s = son.get(d.id); return { ad: d.ad, id: d.id, ...(d.tur === 'grup' ? { icindekiler: d.cocuk.map(c => c.ad) } : { tur: d.tur }), ...(d.islem === 'delik' ? { kesici: true } : {}), ...(d.metal ? { satinAlinir: true } : {}), ...(d.gizli ? { gizli: true } : {}), konum: d.kon, ...(d.don.some(Boolean) ? { donus: d.don } : {}), ...(s?.olcu ? { en_boy_yukseklik: s.olcu.boyut.map(kisa), kutu: [s.olcu.kutu.min.map(kisa), s.olcu.kutu.max.map(kisa)] } : { hata: s?.hata }) }; };
  /** Tasarımın bütününe bakar: iç içe geçen, havada kalan, tabladan taşan, desteksiz basılmayan yer */
  function kontrol() {
    const l = govde().filter(d => son.get(d.id)?.m), u = [], k = d => son.get(d.id).olcu.kutu, bas = l.filter(d => !d.metal), degen = new Map(l.map(d => [d.id, []]));
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const p = k(l[i]), q = k(l[j]); if ([0, 1, 2].some(n => p.min[n] > q.max[n] + .05 || p.max[n] < q.min[n] - .05)) continue; degen.get(l[i].id).push(l[j].id); degen.get(l[j].id).push(l[i].id); if (l[i].metal || l[j].metal) continue; const x = son.get(l[i].id).m.intersect(son.get(l[j].id).m), v = x.isEmpty() ? 0 : x.volume(); x.delete(); if (v > .5) u.push(`${l[i].ad} ile ${l[j].ad} iç içe (${kisa(v)} mm³)`); }
    const bagli = new Set(l.filter(d => k(d).min[2] < .05).map(d => d.id)), sira = [...bagli]; while (sira.length) for (const o of degen.get(sira.pop())) if (!bagli.has(o)) { bagli.add(o); sira.push(o); } for (const d of l) if (!bagli.has(d.id)) u.push(`${d.ad} havada duruyor`); for (const d of l) if (k(d).min[2] < -.05) u.push(`${d.ad} tablanın altına iniyor`);
    for (const d of bas) { const s = son.get(d.id).olcu.boyut; if (s[0] > tabla[0] || s[1] > tabla[1] || s[2] > tabla[2]) u.push(`${d.ad} ${tabla.join('×')} mm tablaya sığmaz`); const c = ciktiKati(K, d, belge.deg, son.get(d.id).m); if (!c) continue; const a = cikintilar(K.ag(c)).reduce((t, q) => t + q.alan, 0); if (a > 10) u.push(`${d.ad} bu duruşta basılırsa ${kisa(a / 100)} cm² yüzeyi desteksiz kalır`); const n = c.decompose(); if (n.length > 1) u.push(`${d.ad} birbirine değmeyen ${n.length} gövdeden oluşuyor`); n.forEach(q => q.delete()); }
    for (const d of belge.dugum) if (d.islem === 'delik' && !d.gizli) u.push(`${d.ad} kesici olarak duruyor, birlestir ile bir katıdan çıkar`); return u;
  }
  function incele(ad) {
    if (!ad) return { ad: belge.ad, parcalar: belge.dugum.map(ozet), ...(belge.deg.length ? { degiskenler: belge.deg } : {}), uyarilar: kontrol() }; const d = bul(ad, true), P = PARCALAR[d.tur], ust = belge.dugum.includes(d); return { ...(ust ? ozet(d) : { ad: d.ad, tur: d.tur, konum: d.kon }), ...(P ? { olculer: Object.fromEntries(Object.entries(P.alan).map(([k, a]) => [k, d.p[k] ?? a.v])) } : d.p && Object.keys(d.p).length ? { olculer: d.p } : {}), ...(d.isl?.length ? { islemler: d.isl.map(i => i.t) } : {}), ...(ust && son.get(d.id)?.m ? { hacim_cm3: kisa(son.get(d.id).olcu.hacim / 1000), kenarlar: kenarlar(d).sort((a, b) => b.boy - a.boy).slice(0, 40).map(k => ({ orta: k.orta.map(kisa), boy: kisa(k.boy), ...(k.kapali ? { halka: true } : {}), yer: k.ust ? 'ust' : k.alt ? 'alt' : k.dikey ? 'dikey' : 'ara' })) } : {}) };
  }
  function cikti(tur) {
    if (tur === 'ors') return JSON.stringify(toStored({ surum: 2, ...belge, ag: kullanilanAg(K, belge.dugum) })); const l = govde().map(d => ({ d, m: ciktiKati(K, d, belge.deg, son.get(d.id)?.m) })).filter(q => q.m); if (!l.length) throw new Error('Basılacak katı parça yok'); if (tur === '3mf') return ucmf(l.map(({ d, m }) => ({ ad: d.ad, renk: d.renk, ...K.ag(m) }))); const { m, sil } = K.birlesim(l.map(q => q.m)), v = (tur === 'stl' ? stl : obj)(K.ag(m)); if (sil) m.delete(); return v;
  }
  return {
    is: (ad, g) => { if (!Object.hasOwn(IS, ad)) throw new Error(`Bilinmeyen işlem: ${ad}`); return IS[ad](g || {}); }, geriAl, bul, incele, kontrol, cikti, ozet, get belge() { return belge; }, tabla: t => { if (t) tabla = t; return tabla; },
    gearCheck: gears.gearCheck,
    yeni(ad) { belge = { ad: String(ad || 'Adsız tasarım').slice(0, 80), dugum: [], deg: [] }; gecmis = []; say(); },
    yukle(b) { const r = denetle(b); for (const [k, a] of r.ag) K.aglar.set(k, a); belge = r.belge; gecmis = []; say(); },
  };
}

const ARAC_AD = { yuvarla: ['Yuvarla', 'Y', 'kenarlara tıkla'], pah: ['Pah', 'P', 'kenarlara tıkla'], kabuk: ['İçini boşalt', 'K', 'açık kalacak yüze tıkla'], cek: ['Çek', 'Q', 'yüzü tutup sürükle'], egim: ['Eğim', '', 'yan yüzlere tıkla'] };
/** İzleyene aynı adımın elle nasıl yapılacağını söyler. arac: arayüzde vurgulanacak düğme */
export function elle(is, g) {
  if (is === 'parca_ekle' && readySet(g.tur)) return { arac: `palet:${readySet(g.tur).grup}`, metin: `Sağdaki listeden **${readySet(g.tur).grup}** türünü seç, **${readySet(g.tur).ad}** kartına tıkla. Bütün parçaları tablaya dizilir.` };
  if (is === 'parca_ekle') { const P = PARCALAR[g.tur]; return { arac: 'palet:' + P.grup, metin: `Sağdaki listeden **${P.grup}** türünü seç, **${P.ad}** parçasını tablaya sürükle. Ölçülerini kartında yaz.` }; }
  if (is === 'eskiz_ekle') return g.yontem === 'gecis' || g.yontem === 'supur' ? { arac: g.yontem, metin: `**Tüm araçlar › ${g.yontem === 'gecis' ? 'Geçiş' : 'Süpür'}**, şekilleri çiz, **Katı yap**.` } : { arac: 'cizim', metin: `**Eskiz** (E) ile şekli çiz, **Katı yap**.${g.yontem === 'dondur' ? ' Kartında **Döndür** seç.' : ''}` };
  if (is === 'degistir') return { metin: g.konum || g.kaydir ? 'Parçayı tutup sürükle ya da kartında konumunu yaz.' : g.olculer ? 'Parçaya tıkla, kartında ölçüyü değiştir. Uçlarındaki karelerden de çekebilirsin.' : 'Parçaya tıkla, kartından değiştir.' };
  if (is === 'birlestir') return g.kesisim ? { arac: 'kesisim', metin: 'Parçaları **Shift** ile seç, **Kesiştir** (Ctrl+I).' } : g.kesiciler?.length ? { arac: 'delik', metin: 'Kesecek parçayı yerine koy, ikisini **Shift** ile seç, **Delik aç** (O).' } : { arac: 'birlestir', metin: 'Parçaları **Shift** ile seç, **Birleştir** (Ctrl+G).' };
  if (is === 'isle') { const [a, t, n] = ARAC_AD[g.tur]; return { arac: g.tur, metin: `**${a}**${t ? ` (${t})` : ''}, ${n}, ölçüyü yaz.` }; }
  return { ...GEAR_HELP, vida: { arac: 'vida', metin: '**Akıllı vida** (V), vidanın gireceği yüze tıkla. Boyunu kendisi seçer.' }, cogalt: { arac: 'dizi', metin: 'Parçayı seç, **Diz** ile adedi ve aralığı yaz.' }, degisken: { metin: 'Sağda **Tasarım › Değişkenler** bölümünden ekle. Ölçü yerine adını yazabilirsin.' }, sil: { arac: 'sil', metin: 'Parçayı seç, **Delete**.' }, montajla: g.dagit ? { arac: 'dagit', metin: '**Baskıya diz** de.' } : { arac: 'montaj', metin: 'Parçaları seç, **Montajla** de, önizlemeye bak, **Birleştir**.' }, hareket: { arac: 'hareket', metin: '**Hareket** aracını aç, motor olacak dişliye tıkla.' }, geri_al: { arac: 'geri', metin: '**Ctrl+Z**' } }[is] || { metin: '' };
}
export { GRUPLAR };
