// Akıllı vida penceresi: yüze tıklanınca vida, somun ve yuvaları birlikte yerleştirir. Hesap src/vida.js içindedir.
import { THREE, V } from './sahne.js';
import { METRIKLER } from './parcalar.js';
import { BOYLAR, YUVA_BAS, YUVA_UC } from './kitaplik/vida.js';
import { hesap, katmanlar, yerlestir, guncelle, gruptakiler, metaller, daireler, tasma, yon, VARSAYILAN } from './vida.js';
import { aciToQ, qToAci } from './agac.js';
import { topoloji } from './topoloji.js';
import { agAl } from './islem.js';
const E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; }, yaz = v => String(Math.round(v * 100) / 100).replace('.', ',');
export function vidaKur({ S, G, K, durum, adim, tercih, yeniId, bitti, mesgul }) {
  const p = document.querySelector('#vdk'), hayaletG = new THREE.Group(), bellek = new Map(); G.ust.add(hayaletG); let a = null, bekle = 0, sonE = null;
  const ilkB = () => { try { const b = { ...VARSAYILAN, ...JSON.parse(tercih('vida') || '{}') }; return METRIKLER.includes(b.m) && YUVA_BAS[b.bas] && YUVA_UC[b.uc] ? b : { ...VARSAYILAN }; } catch { return { ...VARSAYILAN }; } };
  const bil = d => { const s = S.son.get(d.id); if (!s?.m) return null; let q = bellek.get(s.no); if (!q) { if (bellek.size > 40) bellek.clear(); q = { ag: K.ag(s.m) }; if (s.m.numTri() < 150000) q.daire = daireler(topoloji(agAl(s.m))); bellek.set(s.no, q); } return q; };
  const katilar = () => S.belge.dugum.filter(d => !d.gizli && d.islem !== 'delik' && !d.metal && S.son.get(d.id)?.m).map(d => ({ id: d.id, d, ...bil(d) }));
  const temizle = () => { for (const m of [...hayaletG.children]) G.sok(m); G.boya(); };
  // Farenin altındaki yer: önce delik ağzı ya da silindir ortası, yoksa yüzün kendisi
  function hedef(e) {
    const v = G.vur(e), r = G.rn.domElement.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, k = katilar(), kam = G.kam.position, m = +a.b.m; const ada = [];
    for (const q of k) for (const c of q.daire || []) { const C = V(...c.c), n = V(...c.n), uz = kam.distanceTo(C); if (c.r > m * 4 || n.dot(kam.clone().sub(C)) <= 0 || v && kam.distanceTo(v.nokta) < uz - c.r - 1) continue; const [x, y] = G.izdusum(C); if (Math.hypot(x - mx, y - my) <= (c.delik ? Math.max(9, c.r / G.pxmm(C)) : 11)) ada.push({ id: q.id, o: c.c, n: c.n, uz, orta: true }); }
    ada.sort((x, y) => x.uz - y.uz); const vd = v && S.bul(v.id); if (vd?.metal && !ada.length) return { metal: vd };
    if (vd && k.some(q => q.id === v.id)) { const n = v.normal.clone(); for (const i of [0, 1, 2]) if (Math.abs(n.getComponent(i)) < 1e-4) n.setComponent(i, 0); n.normalize(); const o = v.nokta.toArray(), s = adim(), en = [0, 1, 2].find(i => Math.abs(n.getComponent(i)) > .999); if (s && en !== undefined) for (const i of [0, 1, 2]) if (i !== en) o[i] = Math.round(o[i] / s) * s; ada.push({ id: v.id, o, n: n.toArray() }); }
    for (const q of ada) { const n = q.n.map(x => -x || 0), kat = katmanlar(k, q.id, q.o, n, m); if (kat.length) return { ...q, n, kat, k }; } return null;
  }
  const dene = h => { try { return { ...h, s: hesap(a.b, h.kat.map(k => k.t)) }; } catch (e) { return { ...h, hata: e.message }; } };
  function gez(e) { sonE = { clientX: e.clientX, clientY: e.clientY }; if (bekle) return; bekle = requestAnimationFrame(() => { bekle = 0; if (!a || !sonE) return; const h = hedef(sonE); temizle(); G.rn.domElement.style.cursor = h ? 'pointer' : 'crosshair'; if (!h || h.metal) return bilgi(null); const d = dene(h); if (!d.hata) hayalet(d); bilgi(d); }); }
  function hayalet({ o, n, kat, s }) {
    const q = yon(n), l = [{ d: { id: 'h', tur: 'vidayuva', p: s.yuva, renk: '#888888' }, o, q, delik: true }, ...metaller({ g: '', no: 0, kat: kat.map(k => k.t), b: a.b }, o, q, () => 'h').map(d => ({ d, o: d.kon, q }))];
    for (const x of l) try { const r = K.tek({ ...x.d, kon: [0, 0, 0], don: [0, 0, 0] }), m = G.agYap(G.geoAl(K, r.no, r.m), x.d, { delik: x.delik, gecici: true }); m.material.depthTest = false; m.renderOrder = 14; m.matrix.compose(V(...x.o), new THREE.Quaternion(...x.q), V(1, 1, 1)); m.matrixWorldNeedsUpdate = true; hayaletG.add(m); } catch { } G.boya();
  }
  const adlar = h => h.kat.map(k => `${S.bul(k.id)?.ad || 'Parça'} ${yaz(k.t)} mm`).join(' + ');
  function bilgi(h) { const y = p.querySelector('.vbilgi'); if (!y) return; y.className = 'vbilgi' + (h?.hata ? ' huyari' : ''); y.textContent = !h ? a.sayi ? `${a.sayi} vida yerleşti. Yenisi için yüze tıkla, eskisini değiştirmek için vidaya tıkla` : 'Vidanın gireceği yüze ya da var olan bir deliğe tıkla' : h.hata || `${adlar(h)}${h.s.boy ? `. M${a.b.m.replace('.', ',')}×${h.s.boy}` : ''}`; }
  // Yeni listeyi denetleyip tek adımda belgeye yazar
  function koy(y) { if (S.onizleme || mesgul()) throw new Error('Önce açık aracı kapat'); const eski = new Set(S.belge.dugum); for (const d of y) if (!eski.has(d)) K.tek(d, S.belge.deg); S.degistir(() => { S.belge.dugum = y; S.secili = new Set(); }); say(); bitti(); }
  const nolar = () => new Set(gruptakiler(S.belge.dugum, a.g).map(d => d.vid.no)), say = () => { const n = nolar(); a.sayi = n.size; if (!n.has(a.no)) a.no = null; };
  function tikla(e) {
    const h = hedef(e); if (!h) return durum('Bir parçanın yüzüne tıkla'); if (h.metal) { if (!h.metal.vid) return durum(`${h.metal.ad} akıllı vida ile eklenmemiş, sağdaki karttan değiştir`); return sec(h.metal); } const d = dene(h); if (d.hata) { bilgi(d); return durum(d.hata, 1); }
    const no = Math.max(0, ...nolar()) + 1; try { koy(yerlestir(S.belge.dugum, { o: h.o, n: h.n, kat: h.kat, b: a.b, g: a.g, no }, yeniId)); } catch (x) { return durum(`Vida yerleşmedi: ${x.message}`, 1); }
    a.no = no; a.sor = false; a.uyari = [...d.s.uyari]; const ilk = h.k.find(q => q.id === h.kat[0].id), son = h.k.find(q => q.id === h.kat.at(-1).id); if (tasma(ilk.ag, h.o, h.n, d.s.r + .4)) a.uyari.push('Vida başı parçanın kenarına çok yakın'); else if (tasma(son.ag, h.o, h.n, d.s.r + .4, h.kat.reduce((t, k) => t + k.t, 0) - h.kat.at(-1).t + .1)) a.uyari.push('Alttaki parçada vidanın çevresi ince kalıyor'); temizle(); ciz(); durum(`${adlar(h)}: M${a.b.m.replace('.', ',')} vida yerleşti`);
  }
  function sec(d) { a.g = d.vid.g; a.no = d.vid.no; a.b = { ...d.vid.b }; a.uyari = []; a.sor = false; say(); ciz(); }
  function degis(k, v) {
    const eski = a.b; a.b = { ...a.b, [k]: v }; if (k === 'm' || k === 'uc' || k === 'bas') a.b.boy = 'oto'; a.sor = false; say();
    if (a.no !== null) try { const kat = gruptakiler(S.belge.dugum, a.g).find(d => d.vid.no === a.no).vid.kat; a.uyari = hesap(a.b, kat).uyari; koy(guncelle(S.belge.dugum, a.g, a.b, yeniId, S.deg, a.no)); a.sor = farkli().length > 0; } catch (e) { a.b = eski; durum(e.message, 1); a.uyari = [e.message]; return ciz(); }
    tercih('vida', JSON.stringify({ ...a.b, boy: 'oto' })); ciz();
  }
  const farkli = () => [...new Set(gruptakiler(S.belge.dugum, a.g).filter(d => d.vid.no !== a.no && JSON.stringify(d.vid.b) !== JSON.stringify(a.b)).map(d => d.vid.no))];
  function ciz() {
    const kutu = (ad, l, k) => { const s = E('select', { ariaLabel: ad, onchange: () => degis(k, s.value) }, ...l.map(([v, t]) => new Option(t, v))); s.value = a.b[k]; return E('label', { className: 'alan' }, E('span', { textContent: ad }), s); }, n = a.sor ? farkli().length : 0;
    const soru = n ? [E('div', { className: 'vsor' }, E('p', { textContent: `Öteki ${n} vidayı da böyle değiştireyim mi?` }), E('button', { className: 'ana', textContent: 'Hepsini değiştir', onclick: () => { try { koy(guncelle(S.belge.dugum, a.g, a.b, yeniId, S.deg)); a.sor = false; durum(`${a.sayi} vida birlikte değişti`); } catch (e) { durum(`Hepsi değişmedi: ${e.message}`, 1); } ciz(); } }), E('button', { textContent: 'Yalnız bunu', onclick: () => { a.sor = false; ciz(); } }))] : [];
    p.replaceChildren(E('h2', { textContent: a.no !== null ? 'Vidayı değiştir' : 'Akıllı vida' }), E('p', { className: 'vbilgi' }), kutu('Çap', METRIKLER.map(m => [m, 'M' + m.replace('.', ',')]), 'm'), kutu('Baş', Object.entries(YUVA_BAS), 'bas'), kutu('Tutunma', Object.entries(YUVA_UC), 'uc'), kutu('Boy', [['oto', 'Kendisi seçsin'], ...BOYLAR.map(b => [String(b), `${b} mm`])], 'boy'), E('label', { className: 'alan' }, E('span', { textContent: 'Vida ve somunu göster' }), E('input', { type: 'checkbox', checked: a.b.ekle, onchange: e => degis('ekle', e.target.checked) })), ...soru, ...(a.uyari || []).map(t => E('p', { className: 'huyari', textContent: t })), E('p', { className: 'vnot', textContent: 'Vida ve somun satın alınır, STL çıktısına girmez.' }), E('button', { className: 'hkapat', textContent: 'Bitti', onclick: kapat })); bilgi(null);
  }
  function ac() { if (a) return kapat(); if (S.onizleme || mesgul()) return; const d = S.secili.size === 1 && S.bul([...S.secili][0]); a = { g: 'v' + yeniId(), no: null, b: ilkB(), sayi: 0, uyari: [], sor: false }; if (d?.vid) { a.g = d.vid.g; a.no = d.vid.no; a.b = { ...d.vid.b }; say(); } S.secili = new Set(); S.guncelle(); p.hidden = false; ciz(); bitti(); durum('Vidanın gireceği yüze tıkla. Esc: bitir'); }
  function kapat() { if (!a) return; a = null; sonE = null; temizle(); p.hidden = true; G.rn.domElement.style.cursor = ''; bitti(); }
  S.dinle(() => { if (a) { const n = a.no, s = a.sayi; say(); const v = a.no !== null && gruptakiler(S.belge.dugum, a.g).find(d => d.vid.no === a.no).vid.b, fark = v && JSON.stringify(v) !== JSON.stringify(a.b); if (fark) a.b = { ...v }; if (fark || n !== a.no || s !== a.sayi) { a.sor = false; a.uyari = []; ciz(); } } });
  return { ac, kapat, gez, tikla, acik: () => !!a };
}
