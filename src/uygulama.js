import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { cekirdekKur } from './cekirdek.js';
import { PARCALAR, HAZIR, coz as hazirCoz } from './kitaplik/index.js';
import { resizeSet, setNodes, splitKits } from './kitaplik/mechanisms-core.js';
import { placeSet } from './assembly/packing.js';
import { hesapla } from './ifade.js';
import { tipleriYukle } from './yazi.js';
import { sahneKur, THREE, V } from './sahne.js';
import { tutamakKur } from './tutamak.js';
import { aciToQ, qToAci, grubuCoz } from './agac.js';
import { tasiDeger } from './boyut.js';
import { duzlemEksen, topoloji } from './topoloji.js';
import { agAl } from './islem.js';
import { panelKur } from './panel.js';
import { yaziciOku, yaziciSakla, olcuYaz, yaziciPencere } from './yazicilar.js';
import { enIyiDurus, durusAday } from './cikinti.js';
import { paletKur } from './palet.js';
import { galeriKur } from './galeri.js';
import { toplulukKur } from './topluluk.js';
import * as depo from './depo.js';
import { bulutKur } from './bulut.js';
import { hesapKur } from './hesap.js';
import { aletKur } from './aletler.js';
import { hareketKur } from './hareketpanel.js';
import { montajKur } from './montajpanel.js';
import { olcumKur } from './olcumpanel.js';
import { vidaKur } from './vidapanel.js';
import { gearPanel } from './gearpanel.js';
import { vidAyir } from './vida.js';
import * as B from './belge.js';
import { stl, obj, ucmf } from './disa.js';
import * as ice from './ice.js';
import { preference } from './core/preferences.js';
import { fromStored, toStored } from './core/file-format.js';
import { createModeHost } from './modes/mode-host.js';
import { MODES } from './modes/registry.js';
import { solidsToNodes } from './modes/cad-bridge.js';
import { setupSketchEditor } from './sketch/editor.js';
import { yolBul, yolBol } from './eskizyol.js';
import { simge } from './simge.js';
import { yardimKur, KONULAR, ACIKLAMA } from './yardim.js';
import { komutKur } from './komut.js';
import { canliKur, canliAnahtar } from './canli.js';

const $ = s => document.querySelector(s), kopya = x => structuredClone(x), { RENKLER, yuv, yeniId, yeniKimlik, denetle } = B;
const wasm = await Module({ locateFile: () => wasmUrl }); wasm.setup(); const K = cekirdekKur(wasm);
await tipleriYukle(async ad => { const r = await fetch(`./yazi/${ad}.ttf`); if (!r.ok) throw new Error('Yazı tipi yüklenemedi'); return r.arrayBuffer(); }).catch(e => console.error(e));

// --- belge durumu
const gecmis = [], gelecek = [], dinleyen = [];
const S = {
  belge: { ad: 'Adsız tasarım', dugum: [], deg: [] }, secili: new Set(), son: new Map(), deg: {}, hata: '', pano: null, sonCogalt: null,
  bul: id => S.belge.dugum.find(d => d.id === id), parca: t => PARCALAR[t], dinle: f => dinleyen.push(f),
  sayi: (v, deg = S.deg) => hesapla(v, deg), anlik: () => JSON.stringify(S.belge),
  koy(d) { const i = S.belge.dugum.findIndex(x => x.id === d.id); if (i >= 0) S.belge.dugum[i] = d; },
  // Bir değişikliği uygular, geçmişe yazar. sessiz: geçmiş zaten yazıldı
  degistir(f, sessiz) { const o = S.anlik(); f(); if (!sessiz) S.gecmiseYaz(o); S.guncelle(); },
  gecmiseYaz(o) { if (o === S.anlik()) return; gecmis.push(o); if (gecmis.length > 150) gecmis.shift(); gelecek.length = 0; },
  isle(once) { S.gecmiseYaz(once); S.guncelle(); }, don(once) { S.belge = JSON.parse(once); S.guncelle(); },
  geri() { if (alet.aktif()) return alet.kapat(false); if (gecmis.length) { gelecek.push(S.anlik()); geriYukle(gecmis.pop()); } }, ileri() { if (gelecek.length) { gecmis.push(S.anlik()); geriYukle(gelecek.pop()); } },
  geriVar: () => gecmis.length, ileriVar: () => gelecek.length, gecmisSil() { gecmis.length = gelecek.length = 0; },
  hesap(idler) {
    const cz = v => hesapla(v ?? 0, S.deg), yaz = (d, r) => S.son.set(d.id, { m: r.m, yk: r.yk, no: r.no, olcu: K.olcu(r.m), deger: { kon: [0, 1, 2].map(i => cz(d.kon?.[i])), don: [0, 1, 2].map(i => cz(d.don?.[i])) } });
    if (idler) { for (const id of idler) yaz(S.bul(id), K.tek(S.bul(id), S.belge.deg)); return; }
    let r; try { r = K.kur(S.belge.dugum, S.belge.deg); } catch (e) { S.hata = e.message; durum('Değişken hatası: ' + e.message, 1); return; }
    S.hata = ''; S.deg = r.deg; S.son.clear(); for (const s of r.sonuc) { const d = S.bul(s.id); if (s.hata) S.son.set(d.id, { hata: s.hata }); else yaz(d, s); }
  },
  ciz() { G.parcaCiz(K, S.belge.dugum.filter(d => !d.gizli && S.son.get(d.id)?.m).map(d => { const s = S.son.get(d.id); return { d, m: s.m, no: s.no, secili: S.secili.has(d.id) }; })); T.kur(); },
  hafif(idler) { S.hesap(idler); G.parcaCiz(K, S.belge.dugum.filter(d => !d.gizli && S.son.get(d.id)?.m).map(d => { const s = S.son.get(d.id); return { d, m: s.m, no: s.no, secili: S.secili.has(d.id) }; })); panel.sayilar(); },
  guncelle() { S.hesap(); S.ciz(); const h = S.belge.dugum.find(d => S.son.get(d.id)?.hata); if (h && !S.hata) durum(`${h.ad}: ${S.son.get(h.id).hata}`, 1); else if (!S.hata) ipucu(); $('#baslangic').hidden = !!S.belge.dugum.length; for (const f of dinleyen) f(); },
  sec(id, coklu) { if (alet.aktif()) return; oneriKapat(); if (!coklu) S.secili = new Set(id ? [id] : []); else if (S.secili.has(id)) S.secili.delete(id); else S.secili.add(id); S.ciz(); ipucu(); for (const f of dinleyen) f(true); },
  cogaltYerinde() { const y = [...S.secili].map(id => { const d = yeniKimlik(kopya(S.bul(id))); d.ad = adBul(d.ad); return d; }); vidAyir(y, yeniId); splitKits(y, yeniId); S.sonCogalt = [...S.secili].map((id, i) => [id, y[i].id]); S.belge.dugum.push(...y); S.secili = new Set(y.map(d => d.id)); S.hesap(); S.ciz(); },
  birakildi: l => delikOner(l),
  // Baskıya girecek katı: birleşik parçanın içindeki vida ve somun çıkarılır
  cikti: d => B.ciktiKati(K, d, S.belge.deg, S.son.get(d.id)?.m),
};
function geriYukle(j) { S.belge = JSON.parse(j); S.secili = new Set([...S.secili].filter(S.bul)); $('#belgeAd').value = S.belge.ad; oneriKapat(); S.guncelle(); }
const adBul = ad => B.adBul(S.belge.dugum, ad), grupYap = (l, ek) => B.grupYap(S.belge.dugum, l, ek), yeniDugum = (tur, ek) => B.yeniDugum(S.belge.dugum, tur, ek), kullanilanAg = (l, s) => B.kullanilanAg(K, l, s); S.kullanilanAg = kullanilanAg;

// --- durum satırı ve öneri
let ipucuZ, vida = null, gear = null, hareket = null, montaj = null, canli = null, modes = null; function durum(t, kotu) { if (t && modes?.isOpen()) modes.toast(t, !!kotu); const d = $('#durum'); d.textContent = t; d.classList.toggle('kotu', !!kotu); clearTimeout(ipucuZ); if (t) ipucuZ = setTimeout(ipucu, kotu ? 9000 : 5000); if (kotu) d.title = ''; }
function ipucu() { if (S.hata || T.surer || T.kip === 'delik') return; if (canli?.izliyor()) { $('#durum').classList.remove('kotu'); $('#durum').textContent = 'Yapay zekâ çiziyor. Sağ tuşla sürükle: çevir. Tekerlek: yaklaş'; return; } if (hareket?.acik() || montaj?.acik() || vida?.acik() || gear?.isOpen() || T.kip === 'olc') { $('#durum').classList.remove('kotu'); $('#durum').textContent = montaj.acik() ? 'Parçalar yerine oturuyor. Beğenirsen Birleştir. Esc: vazgeç' : hareket.acik() ? 'Motor olacak dişliye tıkla. Esc: bitir' : gear.isOpen() ? 'Bir dişliye tıkla: eş ekle. İkinciye tıkla: uyuyor mu gör. Esc: bitir' : vida.acik() ? 'Vidanın gireceği yüze ya da deliğe tıkla. Esc: bitir' : 'Ölçmek için iki yere tıkla. Esc: bitir'; return; } const n = S.secili.size, d = $('#durum'); d.classList.remove('kotu'); clearTimeout(ipucuZ); const h = S.belge.dugum.find(q => S.secili.has(q.id) && S.son.get(q.id)?.hata); if (h) { d.textContent = `${h.ad}: ${S.son.get(h.id).hata}`; d.classList.add('kotu'); return; }
  d.textContent = !S.belge.dugum.length ? '' : !n ? 'Parçaya tıkla: seç. Boşlukta sürükle: çoklu seçim. Sağ tuş: çevir' : n === 1 ? 'Sürükle: taşı. Kareler: boyutlandır. Ölçüye tıkla: değer yaz' : `${n} parça seçili. Birleştir: Ctrl+G. Hizala: L`; }
let oneriAn = 0; // aynı anda gelen ikinci öneri ilkinin yanına yazılır
function oner(metin, dugme, is, yanina) { const o = $('#oneri'), yan = yanina && !o.hidden && performance.now() - oneriAn < 200; oneriAn = performance.now(); if (yan) o.append(metin + ' '); else o.replaceChildren(metin + ' '); const b = Object.assign(document.createElement('button'), { className: 'ana', textContent: dugme }); b.onclick = () => { oneriKapat(); if (S.onizleme || alet.aktif()) return durum('Önce açık aracı kapat', 1); is(); }; o.append(b); o.hidden = false; }
function oneriKapat() { $('#oneri').hidden = true; }
// Kesicinin gerçekten değdiği karşıt parçalar
function degenler(d) { const m = S.son.get(d.id)?.m; if (!m) return []; const a = S.son.get(d.id).olcu.kutu; return S.belge.dugum.filter(q => q !== d && !q.gizli && (q.islem === 'delik') !== (d.islem === 'delik')).filter(q => { const s = S.son.get(q.id); if (!s?.m) return false; const b = s.olcu.kutu; if ([0, 1, 2].some(i => a.min[i] >= b.max[i] || a.max[i] <= b.min[i])) return false; return ortakMi(m, s.m); }); }
const ortakMi = (a, b) => { const x = a.intersect(b), v = !x.isEmpty() && x.volume() >= 1e-4; x.delete(); return v; };
// Kesicileri katılardan çıkarır. Birden çok katı varsa her birine kesicinin kopyası girer.
function delikAcIs(kati, kesici) {
  if ([...kati, ...kesici].some(d => d.kilit)) return durum('Parça kilitli', 1); const K0 = kesici.map(d => ({ ...d, islem: 'delik' })), y = kati.map((x, i) => grupYap([x, ...(i ? vidAyir(K0.map(kopya).map(yeniKimlik), yeniId) : K0)])); try { for (const g of y) K.tek(g, S.belge.deg); } catch (e) { return durum(`Delik açılamadı: ${e.message}`, 1); }
  S.degistir(() => { S.belge.dugum = S.belge.dugum.filter(x => !kati.includes(x) && !kesici.includes(x)); for (const g of y) { g.ad = adBul(g.cocuk[0].ad); S.belge.dugum.push(g); } S.secili = new Set(y.map(x => x.id)); }); if (T.kip !== 'normal') T.kip = 'normal'; oneriKapat(); durum('Delik açıldı. Çöz ile geri ayırabilirsin'); return true;
}
function delikOner(l) {
  oneriKapat(); for (const d of [...l].map(S.bul).filter(Boolean)) { const q = degenler(d); if (!q.length) continue; const kati = d.islem === 'delik' ? q : [d], kesici = d.islem === 'delik' ? [d] : q; oner(kati.length === 1 ? `${kesici[0].ad}, ${kati[0].ad} içinde.` : `${kesici[0].ad} ${kati.length} parçaya değiyor.`, 'Deliği aç', () => delikAcIs(kati, kesici)); return; }
}
// "Delik aç" aracı: seçime bakar, eksik olanı kullanıcıdan ister
function delikAc() {
  if (T.kip === 'delik') return kipDegis('normal'); const l = secimler(); if (!l.length) return durum('Önce delik açılacak parçayı seç', 1); const kesici = l.filter(d => d.islem === 'delik'), kati = l.filter(d => d.islem !== 'delik');
  if (l.length > 1 && kati.length) { if (kesici.length) return delikAcIs(kati, kesici); const son = kati.at(-1), h = kati.slice(0, -1).filter(d => ortakMi(S.son.get(d.id).m, S.son.get(son.id).m)); return h.length ? delikAcIs(h, [son]) : durum(`${son.ad} öteki parçaya değmiyor. Önce içine taşı`, 1); }
  if (!kati.length) { const h = new Set(kesici.flatMap(degenler)); return h.size ? delikAcIs([...h], kesici) : durum('Kesici hiçbir parçaya değmiyor. Parçanın içine taşı', 1); }
  const d = kati[0], q = degenler(d); if (q.length) return delikAcIs([d], q); if (!S.belge.dugum.some(x => x !== d && !x.gizli)) { yanAc('ekle'); palet.ac('Delikler'); return durum('Sağdaki deliklerden birini parçanın üstüne bırak'); }
  alet.aktif() && alet.kapat(true); T.kip = 'delik'; delikHedef = d.id; cubukCiz(); durum(`${d.ad} parçasını kesecek parçaya tıkla. Esc: vazgeç`); clearTimeout(ipucuZ);
}
let delikHedef = null;
function delikSec(v) { const d = S.bul(delikHedef), k = v && S.bul(v.id); if (!d || !k || k === d) return durum('Kesecek öteki parçaya tıkla. Esc: vazgeç'); if (!ortakMi(S.son.get(d.id).m, S.son.get(k.id).m)) return durum(`${k.ad}, ${d.ad} parçasına değmiyor. Önce içine taşı`, 1); delikAcIs([d], [k]); }
// Aynı ölçüdeki eşlerinden biri değişince ötekileri de sorar
function benzerSor(tur, once, alan, deger, d) { if (d?.kit && PARCALAR[tur]?.set) return offerSetResize(d, once); const k = JSON.stringify(once || {}), l = []; (function gez(d) { for (const q of d) { if (q.tur === tur && !q.kilit && !q.vid && JSON.stringify(q.p || {}) === k) l.push(q.id); if (q.cocuk && !q.kilit) gez(q.cocuk); } })(S.belge.dugum); if (!l.length) return; const s = new Set(l), P = PARCALAR[tur]; oner(`Aynı ölçüde ${l.length} ${P?.ad || 'parça'} daha var.`, 'Onları da değiştir', () => { const yap = d => { if (d.kilit) return d; const q = d.cocuk ? { ...d, cocuk: d.cocuk.map(yap) } : d; return s.has(d.id) ? { ...q, p: { ...q.p, [alan]: deger } } : q; }; S.degistir(() => { S.belge.dugum = S.belge.dugum.map(yap); }); oneriKapat(); durum(`${l.length + 1} parça birlikte değişti`); }); }
const turDegis = id => S.degistir(() => { const d = S.bul(id); if (d.islem === 'delik') delete d.islem; else d.islem = 'delik'; });

// --- görünüm
const G = sahneKur($('#tuval'));
const tercih = preference;
if (tercih('adim')) $('#adimSec').value = tercih('adim');
let yazici = yaziciOku(tercih('tabla')); S.tabla = () => Object.assign([...yazici.o], { yuvarlak: yazici.yuvarlak });
const tablaAyar = () => { G.tablaKur(yazici.o[0], yazici.o[1], yazici.yuvarlak); $('#tablaAc span').textContent = yazici.ad; $('#tablaAc small').textContent = olcuYaz(yazici); }; tablaAyar();
const yaziciAc = yaziciPencere({ simdiki: () => yazici, sec: y => { yazici = y; tercih('tabla', yaziciSakla(y)); tablaAyar(); S.ciz(); for (const f of dinleyen) f(); durum(`Tabla: ${y.ad}, ${olcuYaz(y)} mm`); } }); $('#tablaAc').onclick = () => yaziciAc(); $('#adimSec').onchange = e => tercih('adim', e.target.value);
const adim = () => +$('#adimSec').value;
const kokTema = document.documentElement; function temaKoy(t, yaz) { kokTema.dataset.tema = t; if (yaz) tercih('tema', t); G.tema(t); modes?.refreshTheme(); $('#temaAc').innerHTML = simge(t === 'koyu' ? 'gunes' : 'ay', 16) + `<span>${t === 'koyu' ? 'Açık' : 'Koyu'} tema</span>`; }
temaKoy(kokTema.dataset.tema === 'koyu' ? 'koyu' : 'acik'); $('#temaAc').onclick = () => { temaKoy(kokTema.dataset.tema === 'koyu' ? 'acik' : 'koyu', true); S.ciz(); };
const T = tutamakKur({ S, G, K, kat: $('#tutamak'), adim, durum, tercih, kipOldu: k => olcum.kip(k) }), olcum = olcumKur({ S, G, T, durum, adim, bitir: () => kipDegis('normal'), ortak: (a, b) => ortakMi(a, b) });
function kutuHepsi(l) { const b = T.kutuTopla(l?.length ? l : S.belge.dugum.filter(d => !d.gizli).map(d => d.id)); if (b.isEmpty()) b.set(V(-55, -55, 0), V(55, 55, 25)); return b; }
const bak = (g, sure) => G.bak(g, kutuHepsi([...S.secili]), sure);
document.querySelectorAll('#gorunum [data-c]').forEach(b => { b.innerHTML = simge(b.dataset.c, 18); b.onclick = () => ({ ev: () => G.bak('iso', kutuHepsi()), sigdir: () => bak(), arti: () => G.olcekle(.75), eksi: () => G.olcekle(1.33) })[b.dataset.c](); });
// Küp iki yönlüdür: tutup sürükleyince sahne döner, sahne dönünce küp de döner. Yüzüne tıklayınca o görünüşe geçer
{ const kup = $('#kup'); let bas = null, cevrildi = false; kup.onpointerdown = e => { if (e.button && e.button !== 2) return; e.preventDefault(); bas = [e.clientX, e.clientY]; cevrildi = false; kup.setPointerCapture(e.pointerId); }; kup.onpointermove = e => { if (!bas) return; const x = e.clientX - bas[0], y = e.clientY - bas[1]; if (!cevrildi && Math.hypot(x, y) < 4) return; cevrildi = true; kup.classList.add('tut'); G.cevir(-x * .016, -y * .016); bas = [e.clientX, e.clientY]; };
  kup.onpointerup = e => { const t = bas; bas = null; kup.classList.remove('tut'); if (!t || cevrildi || e.button) return; const g = document.elementsFromPoint(e.clientX, e.clientY).find(q => q.dataset?.g)?.dataset.g; if (g) bak(g); }; kup.onpointercancel = () => { bas = null; kup.classList.remove('tut'); }; kup.oncontextmenu = e => e.preventDefault(); }
for (const [g, r, u, n] of [['on', [1, 0, 0], [0, 0, 1], [0, -1, 0]], ['arka', [-1, 0, 0], [0, 0, 1], [0, 1, 0]], ['sag', [0, 1, 0], [0, 0, 1], [1, 0, 0]], ['sol', [0, -1, 0], [0, 0, 1], [-1, 0, 0]], ['ust', [1, 0, 0], [0, 1, 0], [0, 0, 1]], ['alt', [1, 0, 0], [0, -1, 0], [0, 0, -1]]]) $(`#kup [data-g=${g}]`).style.transform = `matrix3d(${[...r, 0, ...u.map(v => -v), 0, ...n, 0, ...n.map(v => v * 25), 1].join()})`;
G.sonra.push(() => { const m = G.kam.matrixWorldInverse.elements, e = v => Math.abs(v) < 1e-6 ? 0 : v; $('#kup .ic').style.transform = `matrix3d(${[m[0], -m[1], m[2], 0, m[4], -m[5], m[6], 0, m[8], -m[9], m[10], 0, 0, 0, 0, 1].map(e).join()})`; });

// --- komutlar
const secimler = () => [...S.secili].map(S.bul).filter(Boolean), acikSecim = () => secimler().filter(d => !d.kilit);
function bosYer(d, r) { d.kon = B.bosYer(r.olcu.kutu, [...S.son.values()].filter(s => s.olcu).map(s => s.olcu.kutu), S.tabla(), S.tabla().yuvarlak); }
function ekle(tur, ek = {}) { if (tur === 'eskiz' && !ek.eskiz) return eskizBasla(); if (HAZIR[tur]?.set) return addSet(tur); const ist = tur; [tur, ek] = hazirCoz(tur, ek); const d = yeniDugum(tur, ek); if (!ek.kon) { try { const r = K.tek(d, S.belge.deg); bosYer(d, { olcu: K.olcu(r.m) }); } catch (e) { durum(e.message, 1); if (!S.belge.dugum.length && !PARCALAR[tur]) return null; } } S.degistir(() => { S.belge.dugum.push(d); S.secili = new Set([d.id]); }); palet.kullanildi(ist); const b = S.son.get(d.id)?.olcu?.kutu; if (b) gorunurYap(b); return d.id; }
/** Lays the pieces of a set side by side, clear of everything else in the document */
function laySet(nodes, busy) {
  const boxes = nodes.map(d => K.olcu(K.tek({ ...d, kon: [0, 0, 0], don: [0, 0, 0] }, S.belge.deg).m).kutu);
  return placeSet(nodes, boxes, busy, S.tabla());
}
const otherBoxes = kit => S.belge.dugum.filter(d => !kit || d.kit !== kit).map(d => S.son.get(d.id)?.olcu?.kutu).filter(Boolean);
/** Puts all pieces of a ready set on the table and selects them, so that Montajla works on this set */
function addSet(key) {
  const set = HAZIR[key];
  let nodes;
  let box;
  try {
    nodes = setNodes(set.set, yeniId);
    box = laySet(nodes, otherBoxes());
  } catch (e) {
    durum(e.message, 1);
    return null;
  }
  S.degistir(() => { S.belge.dugum.push(...nodes); S.secili = new Set(nodes.map(d => d.id)); });
  palet.kullanildi(key);
  gorunurYap(box);
  oner(`${set.ad}: ${nodes.length} parça eklendi.`, 'Montajla', montajAc);
  return nodes[0].id;
}
/** A size of one set part changed: the other pieces, screws and rods included, can follow */
function offerSetResize(d, before) {
  const kit = d.kit;
  oner('Takımın öteki parçaları eski ölçüde kaldı.', 'Takımı da uydur', () => {
    const now = S.bul(d.id);
    let result;
    try {
      result = now && resizeSet(S.belge.dugum, kit, before || {}, now.p, yeniId);
      if (!result) return;
      const ids = new Set(result.changed.map(q => q.id));
      laySet(result.changed, otherBoxes(kit));
      const placed = new Map(result.changed.map(q => [q.id, q]));
      S.degistir(() => {
        S.belge.dugum = result.nodes.map(q => placed.get(q.id) || q);
        if (S.belge.montaj) for (const id of Object.keys(S.belge.montaj)) if (placed.has(id) || !S.bul(id)) delete S.belge.montaj[id];
        if (S.belge.montaj && !Object.keys(S.belge.montaj).length) delete S.belge.montaj;
        S.secili = ids;
      });
    } catch (e) {
      return durum(e.message, 1);
    }
    oneriKapat();
    durum(`${result.changed.length} parça yeni ölçüye uydu. Montajla yeniden birleştirir`);
  });
}
function gorunurYap(b) { const k = [[b.min[0], b.min[1], 0], [b.max[0], b.max[1], b.max[2]]].map(p => G.izdusum(V(...p))), w = $('#tuval').clientWidth, h = $('#tuval').clientHeight, sag = $('#ozellik').hidden || w < 700 ? 20 : 296; if (k.some(([x, y]) => x < 20 || y < 20 || x > w - sag || y > h - 20)) G.bak(null, kutuHepsi()); }
function sil() { if (alet.aktif()) alet.kapat(false); const l = acikSecim(); if (!l.length) return; S.degistir(() => { S.belge.dugum = S.belge.dugum.filter(d => !l.includes(d)); S.secili.clear(); }); durum(`${l.length === 1 ? l[0].ad : l.length + ' parça'} silindi. Ctrl+Z geri getirir`); }
function tablayaIndir() { S.degistir(() => { for (const d of acikSecim()) { const s = S.son.get(d.id); if (s?.olcu) d.kon = [d.kon[0], d.kon[1], tasiDeger(d.kon[2], -s.olcu.kutu.min[2])]; } }); }
// Seçili parçaları en az desteksiz yüzey kalacak yöne çevirip tablaya oturtur. Seçim yoksa hepsine bakar.
function yatir() {
  if (S.onizleme || alet.aktif()) return; const l = (S.secili.size ? secimler() : S.belge.dugum).filter(d => !d.kilit && !d.gizli && d.islem !== 'delik' && S.son.get(d.id)?.m && S.son.get(d.id).deger), is = []; if (!l.length) return durum('Çevrilecek parça yok', 1);
  for (const d of l) { const s = S.son.get(d.id), ag = K.ag(s.m), z = s.m.hull(), sonuc = enIyiDurus(ag, durusAday(K.ag(z), ag.u.length > 3e5 ? 6 : 18)); z.delete(); if (!sonuc) continue; const q = new THREE.Quaternion().setFromUnitVectors(V(...sonuc.n), V(0, 0, -1)), m = V(...[0, 1, 2].map(i => (s.olcu.kutu.min[i] + s.olcu.kutu.max[i]) / 2)), p = V(); let alt = Infinity; for (let i = 0; i < ag.v.length; i += 3) alt = Math.min(alt, p.set(ag.v[i], ag.v[i + 1], ag.v[i + 2]).sub(m).applyQuaternion(q).z + m.z); is.push({ id: d.id, q, m, alt, q0: new THREE.Quaternion(...aciToQ(s.deger.don)), k0: V(...s.deger.kon), sonuc }); }
  if (!is.length) return durum(l.length > 1 ? 'Parçalar zaten en uygun duruşta' : 'Parça zaten en uygun duruşta. Kalan yer için pah ya da destek gerekir');
  S.degistir(() => { for (const { id, q, m, alt, q0, k0 } of is) { const d = S.bul(id); d.don = qToAci(q.clone().multiply(q0).toArray()).map(yuv); const f = k0.clone().sub(m).applyQuaternion(q).add(m).sub(k0); f.z -= alt; d.kon = [0, 1, 2].map(j => tasiDeger(d.kon?.[j] ?? 0, f.getComponent(j))); } });
  const o = is.reduce((t, e) => t + e.sonuc.once, 0), s = is.reduce((t, e) => t + e.sonuc.sonra, 0), cm = v => (v / 100).toFixed(1).replace('.', ','); durum(`${is.length > 1 ? is.length + ' parça' : 'Parça'} çevrildi. Desteksiz yüzey ${cm(o)} → ${cm(s)} cm²`);
}
const cikintiGit = k => { goruntuAyar('cikinti', true); const b = new THREE.Box3(V(...k.min), V(...k.max)), y = G.kam.position.clone().sub(G.orb.target).setZ(0); if (y.length() < 1) y.set(.55, -.8, 0); y.normalize(); b.expandByScalar(Math.max(6, b.getSize(V()).length() * .35)); G.bak([y.x, y.y, .32], b); };
// İlk çoğaltma yana koyar; kopyayı taşıyıp yine çoğaltınca aynı hareketi tekrarlar.
function cogalt() {
  const l = secimler(); if (!l.length) return; const cift = S.sonCogalt, tekrar = cift && cift.length === l.length && l.every(d => cift.some(c => c[1] === d.id && S.bul(c[0]) && S.son.get(c[0])?.deger)); const b = T.kutuTopla(l.map(d => d.id)), yeni = [], es = [];
  S.degistir(() => { for (const d of l) { const y = yeniKimlik(kopya(d)); y.ad = adBul(y.ad); y.kilit = undefined; const s = S.son.get(d.id);
    if (tekrar && s?.deger) { const o = S.son.get(cift.find(c => c[1] === d.id)[0]).deger, q0 = new THREE.Quaternion(...aciToQ(o.don)), q1 = new THREE.Quaternion(...aciToQ(s.deger.don)), dq = q1.clone().multiply(q0.clone().invert()), k0 = V(...o.kon), k1 = V(...s.deger.kon); if (Math.abs(dq.w) > .999999) y.kon = [0, 1, 2].map(i => tasiDeger(d.kon[i], s.deger.kon[i] - o.kon[i])); else { const f = k1.clone().sub(k0).applyQuaternion(dq); y.don = qToAci(dq.clone().multiply(q1).toArray()).map(yuv); y.kon = k1.add(f).toArray().map(yuv); } }
    else y.kon = [tasiDeger(d.kon[0], Math.round(b.max.x - b.min.x + 5)), d.kon[1], d.kon[2]];
    S.belge.dugum.push(y); yeni.push(y.id); es.push([d.id, y.id]); } S.secili = new Set(yeni); vidAyir(yeni.map(S.bul), yeniId); }); S.sonCogalt = es; durum(tekrar ? 'Aynı aralıkla çoğaltıldı' : 'Kopyayı yerine taşı, yine Ctrl+D: aynı hareketi tekrarlar');
}
function birlestir(kip) { const l = S.belge.dugum.filter(d => S.secili.has(d.id)); if (l.length < 2) return durum('Önce en az iki parça seç (Shift ile ya da boşlukta sürükleyerek)', 1); if (!l.some(d => d.islem !== 'delik')) return durum('Seçimde katı parça yok, hepsi kesici', 1); if (kip === 'kesisim' && l.filter(d => d.islem !== 'delik').length < 2) return durum('Kesişim için iki katı parça seç', 1);
  const g = grupYap(l, kip === 'kesisim' ? { kip } : {}); try { K.tek(g, S.belge.deg); } catch (e) { return durum(kip === 'kesisim' ? 'Bu parçaların ortak bölgesi yok' : `Birleştirilemedi: ${e.message}`, 1); } S.degistir(() => { S.belge.dugum = S.belge.dugum.filter(d => !S.secili.has(d.id)); g.ad = adBul(g.ad); S.belge.dugum.push(g); S.secili = new Set([g.id]); }); oneriKapat(); }
function coz(zorla) { const g = secimler().filter(d => d.tur === 'grup'); if (!g.length) return durum('Seçili birleşik parça yok', 1); const is = g.reduce((a, d) => a + (d.isl?.filter(q => !q.kapali).length || 0), 0); if (is && zorla !== true) return oner(`Birleşik parçada ${is} işlem var. Çözersen bu işlemler kalkar.`, 'Yine de çöz', () => coz(true)); let y; try { y = g.map(d => grubuCoz(d, S.deg)); } catch (e) { return durum('Çözülemedi: ' + e.message, 1); } S.degistir(() => { S.belge.dugum = S.belge.dugum.filter(d => !g.includes(d)).concat(y.flat()); S.secili = new Set(y.flat().map(c => c.id)); }); oneriKapat(); }
function delikYap(v) { const l = acikSecim(); if (!l.length) return; const h = typeof v === 'boolean' ? v : !l.every(d => d.islem === 'delik'); S.degistir(() => l.forEach(d => { if (h) d.islem = 'delik'; else delete d.islem; })); delikOner(S.secili); }
const delikKisa = () => delikYap(); // H: katı ile kesici arasında geçiş
function kopyala() { if (!S.secili.size) return; S.pano = kopya(secimler()); durum(`${S.pano.length} parça kopyalandı`); cubukCiz(); }
function yapistir() { if (!S.pano) return; S.degistir(() => { const y = S.pano.map(d => { const q = yeniKimlik(kopya(d)); q.ad = adBul(q.ad); q.kon = [tasiDeger(q.kon[0], 10), tasiDeger(q.kon[1], -10), q.kon[2]]; S.belge.dugum.push(q); return q; }); vidAyir(y, yeniId); splitKits(y, yeniId); S.pano = kopya(y); S.secili = new Set(y.map(d => d.id)); }); }
function kilitle() { const l = secimler(); if (!l.length) return; const h = !l.every(d => d.kilit); S.degistir(() => l.forEach(d => { d.kilit = h || undefined; })); durum(h ? 'Kilitlendi, yanlışlıkla taşınmaz' : 'Kilit açıldı'); }
function gizle() { if (S.secili.size) S.degistir(() => { secimler().forEach(d => { d.gizli = true; }); S.secili.clear(); }); }
const gosterHepsi = () => S.degistir(() => S.belge.dugum.forEach(d => { delete d.gizli; }));
function oynat(dx, dy, dz) { const l = acikSecim(); if (l.length) S.degistir(() => T.tasi(l.map(d => d.id), V(dx, dy, dz))); }
function okYon(t) { const a = Math.atan2(G.kam.position.y - G.orb.target.y, G.kam.position.x - G.orb.target.x), k = Math.round((a + Math.PI / 2) / (Math.PI / 2)), y = { arrowright: 0, arrowup: 1, arrowleft: 2, arrowdown: 3 }[t] + k; return [[1, 0], [0, 1], [-1, 0], [0, -1]][((y % 4) + 4) % 4]; }
const kipDegis = k => { if (alet.aktif()) alet.kapat(true); if (k === 'normal') delikHedef = null; if (k !== 'normal' && k !== 'olc') { if (!S.secili.size) return durum('Önce bir parça seç', 1); if (k === 'hizala' && S.secili.size < 2) return durum('Hizalamak için en az iki parça seç', 1); } palet.birak(); T.kip = T.kip === k ? 'normal' : k; if (T.kip === 'olc') durum('Ölçmek için iki yere tıkla: parça, tabla ya da boşluk'); else if (T.kip === 'normal') ipucu(); cubukCiz(); };
const goruntuAyar = (k, b) => { G.ayar[k] = b ?? !G.ayar[k]; $('#kesitCubuk').hidden = !G.ayar.kesit; kesitKonum(); S.ciz(); cubukCiz(); };
const kesitKonum = () => { const b = kutuHepsi(); G.kesitD.constant = -(b.min.y + (b.max.y - b.min.y) * $('#kesit').value / 100); G.boya(); }; $('#kesit').oninput = kesitKonum;
const eskizAc = setupSketchEditor({ G }), TABLA = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], n: [0, 0, 1], tabla: true };
// Çizim düzleminde yakalanacak yerler: öteki parçaların köşeleri ve daire merkezleri
const koseler = new WeakMap(); function komsular(dz, haric) {
  const l = [], g = new Set(); for (const d of S.belge.dugum) { const m = S.son.get(d.id)?.m; if (d.gizli || d.id === haric || !m || m.numTri() > 12000) continue; let k = koseler.get(m); if (!k) { const t = topoloji(agAl(m)); k = t.zincir.flatMap(z => z.kapali ? [[0, 1, 2].map(i => { const q = z.nokta.map(n => t.P[n][i]); return (Math.min(...q) + Math.max(...q)) / 2; })] : [t.P[z.nokta[0]], t.P[z.nokta.at(-1)]]); koseler.set(m, k); }
    for (const p of k) { const f = [0, 1, 2].map(i => p[i] - dz.o[i]), q = [dz.x, dz.y].map(e => yuv(e[0] * f[0] + e[1] * f[1] + e[2] * f[2])), a = q.join(); if (!g.has(a) && l.length < 1500) { g.add(a); l.push(q); } } } return l;
}
// Eskiz sahnenin üstünde açılır; seçim kalkar, düzenlenen parça gizlenir, ötekiler yerinde görünür
async function cizimAc(eskiz, dz, ek = {}) {
  S.sec(null); const ag = ek.haric && G.parcalar.children.find(m => m.userData.id === ek.haric), h = G.orb.target, f = [h.x, h.y, h.z]; if (ag) ag.visible = false; const p = e => e[0] * (f[0] - dz.o[0]) + e[1] * (f[1] - dz.o[1]) + e[2] * (f[2] - dz.o[2]);
  try { return await eskizAc(eskiz, dz ? { duzlem: dz, yakin: komsular(dz, ek.haric), bakis: { m: [Math.round(p(dz.x)), Math.round(p(dz.y))], g: G.pxmm(h) * $('#tuval').clientWidth }, ...ek } : ek); } finally { if (ag) ag.visible = true; G.boya(); }
}
// Var olan eskizin düzlemi. Aynalı, ölçekli ya da serbest matrisli eskiz düz zeminde açılır
function eskizDuzlemi(d) { const s = S.son.get(d.id)?.deger; if (!s || d.ayna || d.mat || (d.olcek != null && [].concat(d.olcek).some(o => o !== 1))) return null; const q = new THREE.Quaternion(...aciToQ(s.don)), e = (...v) => V(...v).applyQuaternion(q).toArray(); return { o: s.kon, x: e(1, 0, 0), y: e(0, 1, 0), n: e(0, 0, 1), tabla: s.don.every(v => !v) && !s.kon[2] && !(s.kon[0] % 10) && !(s.kon[1] % 10) }; }
// Geçiş ve süpürme aynı eskizle çizilir; alttaki satır sırada ne çizileceğini söyler
const ESKIZ_IS = {
  gecis: { baslik: 'Geçiş', p: { mod: 'gecis', h: 20 }, yolGoster: l => { const n = l.filter(s => !s.acik && !s.delik).length; return n ? n === 1 ? 'Şimdi üst kesiti çiz. Yeri önemli değil, ortaları üst üste gelir' : 'Katı yap ya da daha yukarıya bir kesit ekle. Sıra çizim sırasıdır' : 'Önce alttaki kesiti çiz: kapalı bir şekil'; } },
  supur: { baslik: 'Süpür', p: { mod: 'supur' }, yolGoster: l => l.some(s => s.acik) ? l.some(s => !s.acik && !s.delik) ? 'Katı yap ya da yolu, kesiti düzelt' : 'Şimdi kesiti boş bir yere çiz: dikdörtgen, daire ya da kapalı çizgi' : 'Önce yolu çizgiyle çiz, bitirmek için Enter' },
};
const eskizP = (e, h, cap) => acikMi(e) ? { mod: 'boru', cap } : e.sekiller.some(s => s.acik) ? { mod: 'supur' } : { h };
async function eskizle(d, is) {
  if (d) { const e = await cizimAc(d.eskiz, eskizDuzlemi(d), { dugme: 'Güncelle', haric: d.id, yolGoster: ESKIZ_IS[d.p?.mod]?.yolGoster }); if (e) S.degistir(() => { S.bul(d.id).eskiz = e; }); S.sec(d.id); return; }
  const e = await cizimAc(null, TABLA, is ? { baslik: ESKIZ_IS[is].baslik, yolGoster: ESKIZ_IS[is].yolGoster } : { yuzSec: S.belge.dugum.some(q => !q.gizli) }); if (e?.yuzSec) return alet.baslat('yuzciz'); if (e) ekle('eskiz', { eskiz: e, ...(is ? { ad: adBul(is === 'gecis' ? 'Geçiş' : 'Süpürme') } : {}), p: is ? ESKIZ_IS[is].p : eskizP(e, 10, 6), kon: [0, 0, 0] });
}
const acikMi = e => e.sekiller.every(s => s.acik), eskizBasla = is => { if (alet.aktif()) alet.kapat(true); palet.birak(); T.kip = 'normal'; eskizle(null, is); };
// Seçilen yüzün düzleminde çizim: sonuç yüze oturur, "Kes" seçilirse içeri oyulur
async function yuzeCiz(u) {
  if (!u) return eskizle(); const { x, y } = duzlemEksen(u.y.n), n = u.y.n, h = u.y.halka, t = h.reduce((a, b) => a.length > b.length ? a : b), k = [0, 1, 2].map(i => { const l = t.map(q => q[i]); return Math.round((Math.min(...l) + Math.max(...l)) / 2 * 100) / 100; }), o = V(...k); o.addScaledVector(V(...n), V(...t[0]).sub(o).dot(V(...n)));
  const zemin = h.map(l => l.map(p => { const q = V(...p).sub(o); return [q.dot(V(...x)), q.dot(V(...y))]; })), e = await cizimAc(null, { o: o.toArray(), x, y, n }, { zemin, baslik: 'Yüze çizim' }); if (!e) return; const don = qToAci(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(...x), V(...y), V(...n))).toArray()).map(yuv), id = ekle('eskiz', { eskiz: e, p: eskizP(e, 5, 4), don, kon: o.toArray().map(yuv) });
  oner('Çizim yüzün üstüne kondu.', 'İçeri oy', () => { S.degistir(() => { const d = S.bul(id); if (!d) return; d.islem = 'delik'; d.kon = o.clone().addScaledVector(V(...n), -(S.sayi(d.p.h ?? 5)) + .01).toArray().map(yuv); }); delikOner([id]); });
}

// --- dizme penceresi
const diziP = $('#diziP'); let diziOnce, diziTur = 'sira'; const DZ = { sira: [['n', 'Adet', 4], ['x', 'X aralığı', 0], ['y', 'Y aralığı', 0], ['z', 'Z aralığı', 0]], izgara: [['n', 'X adet', 3], ['m', 'Y adet', 3], ['x', 'X aralığı', 0], ['y', 'Y aralığı', 0]], daire: [['n', 'Adet', 6], ['r', 'Yarıçap', 30], ['a', 'Toplam açı', 360], ['c', 'Parçalar da dönsün', true]], yol: [['n', 'Adet', 6], ['c', 'Yolun yönüne dönsün', true], ['o', 'Yolun üstüne taşı', true]] };
// Yol boyunca dizmede yol, tasarımdaki bir eskizin çizgisidir
let diziYol = null; const yolluEskizler = () => S.belge.dugum.filter(d => d.tur === 'eskiz' && !d.gizli && eskizDuzlemi(d) && yolBul(d.eskiz));
function diziAc() { if (alet.aktif()) alet.kapat(true); if (S.onizleme) return; if (!S.secili.size) return durum('Önce dizilecek parçayı seç', 1); oneriKapat(); diziOnce = { b: S.anlik(), s: [...S.secili] }; const b = T.kutuTopla(diziOnce.s), w = b.getSize(V()); DZ.sira[1][2] = DZ.izgara[2][2] = Math.ceil(w.x + 3); DZ.izgara[3][2] = Math.ceil(w.y + 3); DZ.daire[1][2] = Math.ceil(Math.max(w.x, w.y) * 1.3 + 5); T.acik = false; diziKilit(true); diziCiz(); diziP.show(); }
const diziKilit = v => { S.onizleme = v; for (const e of ['header', '#cubuk', '#yan', '#ozellik', '#alt']) $(e).inert = v; $('#ozellik').style.visibility = v ? 'hidden' : ''; }; // önizleme sürerken belge başka yerden değişmesin, kaydedilmesin
function diziCiz() { diziP.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('acik', b.dataset.t === diziTur)); const k = $('#diziIc'); k.replaceChildren(...DZ[diziTur].map(([a, t, v]) => { const l = document.createElement('label'); l.className = 'alan'; const i = Object.assign(document.createElement('input'), typeof v === 'boolean' ? { type: 'checkbox', checked: v } : { value: v, inputMode: 'decimal' }); i.name = a; i.oninput = diziUygula; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') $('#diziTamam').click(); if (e.key === 'Escape') $('#diziIptal').click(); }; l.append(Object.assign(document.createElement('span'), { textContent: t }), i); return l; })); if (diziTur === 'yol') { const e = yolluEskizler(); if (!e.some(d => d.id === diziYol)) diziYol = (e.find(d => diziOnce.s.includes(d.id)) || e.at(-1))?.id ?? null; if (e.length) { const l = document.createElement('label'), s = document.createElement('select'); l.className = 'alan'; s.append(...e.map(d => new Option(d.ad, d.id))); s.value = diziYol; s.onchange = () => { diziYol = e.find(d => String(d.id) === s.value).id; diziUygula(); }; l.append(Object.assign(document.createElement('span'), { textContent: 'Yol' }), s); k.prepend(l); } } diziUygula(); }
function diziUygula() {
  const g = {}; for (const i of $('#diziIc').querySelectorAll('input')) g[i.name] = i.type === 'checkbox' ? i.checked : parseFloat(i.value.replace(',', '.')); S.belge = JSON.parse(diziOnce.b); S.secili = new Set(diziOnce.s); if (Object.values(g).some(v => typeof v === 'number' && !Number.isFinite(v))) { durum('Sayı gir', 1); S.guncelle(); return; }
  S.hesap(); const b = T.kutuTopla(diziOnce.s), c = b.getCenter(V()), l = diziOnce.s.map(S.bul), yeni = [], koy = f => vidAyir(l.map(d => { const y = yeniKimlik(kopya(d)); y.ad = adBul(y.ad); f(y, S.son.get(d.id)); S.belge.dugum.push(y); yeni.push(y.id); return y; }), yeniId), kay = (x, y, z) => koy(q => { q.kon = [x, y, z].map((v, i) => tasiDeger(q.kon[i], v)); }), top = diziTur === 'izgara' ? g.n * g.m : g.n; if (!(top >= 1 && top <= 200)) { durum('Adet 1 ile 200 arasında olmalı', 1); S.guncelle(); return; }
  if (diziTur === 'yol') {
    const e = yolluEskizler().find(d => d.id === diziYol); if (!e) { durum('Yol için önce bir eskiz çiz: çizgi, daire ya da başka bir şekil', 1); S.guncelle(); return; } const p = l.filter(d => d.id !== e.id); if (!p.length) { durum('Dizilecek parçayı da seç', 1); S.guncelle(); return; } l.length = 0; l.push(...p);
    const dz = eskizDuzlemi(e), y = yolBul(e.eskiz), dun = q => V(...dz.o).addScaledVector(V(...dz.x), q[0]).addScaledVector(V(...dz.y), q[1]), N = V(...dz.n), n = Math.round(g.n), yer = yolBol(y.n, y.kapali, n), p0 = dun(yer[0].p), it = g.o ? p0.clone().sub(T.kutuTopla(p.map(d => d.id)).getCenter(V())) : V(); it.addScaledVector(N, -it.dot(N)); if (g.o) { const u = T.kutuTopla(p.map(d => d.id)); it.addScaledVector(N, p0.dot(N) - ['x', 'y', 'z'].reduce((t, j) => t + (N[j] > 0 ? u.min[j] : u.max[j]) * N[j], 0)); } // parça yolun düzlemine oturur
    if (g.o) for (const d of l) { const k = S.son.get(d.id).deger.kon; d.kon = [0, 1, 2].map(j => tasiDeger(d.kon[j], yuv(it.getComponent(j)))); S.son.get(d.id).yolKon = [0, 1, 2].map(j => k[j] + it.getComponent(j)); }
    for (let i = 1; i < n; i++) { const q = new THREE.Quaternion().setFromAxisAngle(N, g.c ? yer[i].a - yer[0].a : 0), pi = dun(yer[i].p); koy((y_, s) => { const k = V(...(s.yolKon || s.deger.kon)).sub(p0).applyQuaternion(q).add(pi); y_.kon = k.toArray().map(yuv); if (g.c) y_.don = qToAci(q.clone().multiply(new THREE.Quaternion(...aciToQ(s.deger.don))).toArray()).map(yuv); }); } for (const d of l) delete S.son.get(d.id).yolKon;
  }
  if (diziTur === 'sira') for (let i = 1; i < Math.round(g.n); i++) kay(g.x * i, g.y * i, g.z * i);
  if (diziTur === 'izgara') for (let i = 0; i < Math.round(g.n); i++) for (let j = 0; j < Math.round(g.m); j++) if (i || j) kay(g.x * i, g.y * j, 0);
  if (diziTur === 'daire') { const m = V(c.x - g.r, c.y, 0), n = Math.round(g.n), tam = Math.abs(g.a) >= 359.99; for (let i = 1; i < n; i++) { const a = g.a / (tam ? n : Math.max(1, n - 1)) * i, q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a * Math.PI / 180); koy((y, s) => { const k = V(...s.deger.kon); if (g.c) { k.sub(m).applyQuaternion(q).add(m); y.don = qToAci(q.clone().multiply(new THREE.Quaternion(...aciToQ(s.deger.don))).toArray()).map(yuv); y.kon = k.toArray().map(yuv); } else { const o = c.clone().sub(m), f = o.clone().applyQuaternion(q).sub(o); y.kon = [0, 1, 2].map(j => tasiDeger(y.kon[j], f.getComponent(j))); } }); } }
  S.secili = new Set([...diziOnce.s, ...yeni]); S.guncelle();
}
diziP.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { diziTur = b.dataset.t; diziCiz(); }; }); const diziKapat = () => { diziP.close(); T.acik = true; diziKilit(false); };
$('#diziIptal').onclick = () => { S.belge = JSON.parse(diziOnce.b); S.secili = new Set(diziOnce.s); diziKapat(); S.guncelle(); }; $('#diziTamam').onclick = () => { S.gecmiseYaz(diziOnce.b); diziKapat(); S.guncelle(); };

// --- araçlar: her araç bir kez tanımlanır; şerit, "Tüm araçlar", arama ve kısayol listesi buradan beslenir
const varMi = () => S.belge.dugum.length, grupVar = () => secimler().some(d => d.tur === 'grup'), n_ = n => () => S.secili.size >= n;
const ARAC = {
  kaydet: ['Kaydet', 'Ctrl+S', () => kaydet(), varMi, 'bulut hesap sakla'],
  kopya: ['Kopyala', 'Ctrl+C', kopyala, n_(1), ''], yapistir: ['Yapıştır', 'Ctrl+V', yapistir, () => !!S.pano, ''], cogalt: ['Çoğalt', 'Ctrl+D', cogalt, n_(1), 'kopya'], sil: ['Sil', 'Delete', sil, n_(1), 'kaldır'], geri: ['Geri al', 'Ctrl+Z', () => S.geri(), () => S.geriVar(), 'undo'], ileri: ['Yinele', 'Ctrl+Y', () => S.ileri(), () => S.ileriVar(), 'redo'],
  cizim: ['Eskiz', 'E', () => eskizBasla(), () => true, 'çiz çizim 2b sketch'], gecis: ['Geçiş', '', () => eskizBasla('gecis'), () => true, 'loft kesitler arası koni kare daire birleştir'], supur: ['Süpür', '', () => eskizBasla('supur'), () => true, 'sweep süpürme yol boyunca kesit ray profil'], olc: ['Ölç', 'R', () => kipDegis('olc'), () => true, 'ölçü mesafe uzunluk açı çap aralık cetvel'],
  yuvarla: ['Yuvarla', 'Y', v => alet.baslat('yuvarla', v), varMi, 'kenar köşe radius fillet kavis', 1], pah: ['Pah', 'P', v => alet.baslat('pah', v), varMi, 'kenar eğik chamfer', 1], cek: ['Çek', 'Q', () => alet.baslat('cek'), varMi, 'yüz uzat kısalt extrude'], kabuk: ['İçini boşalt', 'K', v => alet.baslat('kabuk', v), varMi, 'kabuk oyuk et kalınlığı shell', 1], egim: ['Eğim', '', v => alet.baslat('egim', v), varMi, 'draft kalıp açısı yan yüz konik eğ', '°'], bol: ['Böl', 'B', () => alet.baslat('bol'), n_(1), 'kes ikiye pim'],
  ...Object.fromEntries(MODES.map(mode => [`mode-${mode.id}`, [`${mode.title} tasarla`, '', () => modes.open(mode.id), () => true, mode.search]])),
  gear: ['Dişli', 'G', gearOpen, () => true, 'eş dişli ekle kavrama modül oran redüktör dizi diş sayısı eksen aralığı konik sonsuz vida kremayer helis gear'],
  vida: ['Akıllı vida', 'V', vidaAc, varMi, 'cıvata somun metrik m3 m4 m5 havşa imbus alyan yuva delik bağlantı pirinç insert'], delik: ['Delik aç', 'O', delikAc, n_(1), 'kes çıkar oy boşluk'], birlestir: ['Birleştir', 'Ctrl+G', () => birlestir(), n_(2), 'grup topla'], kesisim: ['Kesiştir', 'Ctrl+I', () => birlestir('kesisim'), n_(2), 'ortak'], coz: ['Çöz', 'Ctrl+Shift+G', () => coz(), grupVar, 'ayır grup'], kesici: ['Katı / kesici', 'H', delikKisa, n_(1), 'delik yap'],
  hizala: ['Hizala', 'L', () => kipDegis('hizala'), n_(2), 'ortala'], aynala: ['Aynala', 'M', () => kipDegis('aynala'), n_(1), 'simetri ters'], dizi: ['Diz', '', diziAc, n_(1), 'ızgara sıra daire tekrar'], yuzey: ['Yüzeye koy', 'C', () => palet.yuzeyeKoy(), n_(1), 'oturt'], indir: ['Tablaya', 'D', tablayaIndir, n_(1), 'indir düşür'], yatir: ['Baskıya göre çevir', '', yatir, varMi, 'yatır destek desteksiz çıkıntı yön duruş otomatik'],
  montaj: ['Montajla', '', montajAc, () => S.belge.dugum.length > 1, 'birleştir otomatik yerine oturt montaj assembly tak geçir set pompa kendiliğinden'], dagit: ['Baskıya diz', '', () => { geciciKapat(); oneriKapat(); montaj.dagit(); }, () => !!S.belge.montaj, 'montajı dağıt sök tabla yerleştir ayır'],
  hareket: ['Hareket', '', hareketAc, varMi, 'dişli döndür çalıştır animasyon mekanizma motor simülasyon oynat'], cakisma: ['Çakışma', '', () => alet.cakisma(), () => varMi() > 1, 'iç içe kontrol'], kesit: ['Kesit', '', () => goruntuAyar('kesit'), varMi, 'içini gör'], cikinti: ['Çıkıntı', '', () => goruntuAyar('cikinti'), varMi, 'destek overhang'],
};
const GRUPLU = [['Düzen', ['kaydet', 'kopya', 'yapistir', 'cogalt', 'dizi', 'sil']], ['Çizim', ['cizim', 'gecis', 'supur']], ['Biçim', ['yuvarla', 'pah', 'cek', 'egim', 'kabuk', 'bol']], ['Birleşim', ['montaj', 'dagit', 'gear', 'vida', 'delik', 'birlestir', 'kesisim', 'coz', 'kesici']], ['Yer', ['hizala', 'aynala', 'yuzey', 'indir', 'yatir']], ['Kontrol', ['olc', 'hareket', 'kesit', 'cakisma', 'cikinti']]];
function aracDugme(a, { sade, kimlik = true } = {}) { const [ad, tus, is] = ARAC[a], b = document.createElement('button'); if (kimlik) b.id = 'a-' + a; if (sade) { b.className = 'ik'; b.ariaLabel = ad; } b.dataset.arac = a; b.dataset.ad = `${ad}|${tus}`; b.innerHTML = simge(a) + (sade ? '' : `<span>${ad}</span>`); b.onclick = () => { $('#tumP').hidden = true; if (a !== 'vida') vida.kapat(); if (a !== 'gear') gear.close(); is(); }; return b; }
for (const mode of MODES) {
  const button = Object.assign(document.createElement('button'), { id: `mode-${mode.id}`, title: mode.hint, onclick: () => modes.open(mode.id) });
  button.innerHTML = `${simge(mode.icon, 18)}<span>${mode.title}</span>`; $('#modes').append(button);
}
const cizgiA = () => document.createElement('hr');
$('#sabitA').append(...['kopya', 'yapistir', 'cogalt', 'sil'].map(a => aracDugme(a, { sade: 1 })), cizgiA(), ...['geri', 'ileri'].map(a => aracDugme(a, { sade: 1 })), cizgiA(), aracDugme('cizim'), aracDugme('olc'), cizgiA());
$('#tumP').append(...GRUPLU.map(([t, l]) => { const d = document.createElement('div'); d.append(Object.assign(document.createElement('h2'), { textContent: t }), ...l.map(a => aracDugme(a, { kimlik: false }))); return d; }));
let seritImza = '';
function cubukCiz() {
  const n = S.secili.size, l = !varMi() ? [] : !n ? ['yuvarla', 'pah', 'cek', 'kabuk', 'vida', ...(S.belge.dugum.length > 1 ? ['', 'montaj'] : []), ...(S.belge.montaj ? ['dagit'] : []), ...(!S.belge.montaj && gear.any() ? ['gear'] : []), ...(hareket.var() ? ['hareket'] : [])] : n === 1 ? [...(secimler().some(gear.isGear) ? ['gear', '', 'yuvarla', 'pah', 'cek'] : ['yuvarla', 'pah', 'cek', 'kabuk']), 'delik', ...(grupVar() ? ['coz'] : []), '', 'aynala', 'dizi', 'indir'] : [...(n === 2 && secimler().every(gear.isGear) ? ['gear', ''] : []), 'montaj', 'delik', 'birlestir', 'kesisim', '', 'hizala', 'aynala', 'cakisma'], im = l.join();
  if (im !== seritImza) { seritImza = im; $('#baglamA').replaceChildren(...l.map(a => a ? aracDugme(a) : cizgiA())); }
  const ac = { hizala: T.kip === 'hizala', aynala: T.kip === 'aynala', olc: T.kip === 'olc', delik: T.kip === 'delik', kesit: G.ayar.kesit, cikinti: G.ayar.cikinti, yuzey: palet.koyuyor(), vida: vida.acik(), gear: gear.isOpen(), hareket: hareket.acik(), montaj: montaj.acik(), [alet.aktif()]: true };
  document.querySelectorAll('[data-arac]').forEach(b => { const a = b.dataset.arac; b.disabled = !ARAC[a][3](); b.classList.toggle('acik', !!ac[a]); if (a === 'kesici') b.lastChild.textContent = n && secimler().every(d => d.islem === 'delik') ? 'Katıya çevir' : 'Kesiciye çevir'; });
}
document.querySelectorAll('[data-s]').forEach(b => { if (b.tagName === 'I') { b.innerHTML = simge(b.dataset.s, 22); return; } const t = [...b.childNodes].find(c => c.nodeType === 3 && c.textContent.trim()); if (t) { const y = document.createElement('span'); y.textContent = t.textContent; t.replaceWith(y); } b.insertAdjacentHTML('afterbegin', simge(b.dataset.s, 18)); });
// Sağ panelin iki sekmesi
function yanAc(y) { document.querySelectorAll('.ysekme button').forEach(b => b.setAttribute('aria-selected', b.dataset.y === y)); $('#sol').hidden = y !== 'ekle'; $('#sag').hidden = y !== 'liste'; } document.querySelectorAll('.ysekme button').forEach(b => { b.onclick = () => yanAc(b.dataset.y); });
const acilir = (d, p) => { $(d).setAttribute('aria-expanded', 'false'); $(d).onclick = () => { const h = $(p).hidden; kapatMenuler(); $(p).hidden = !h; $(d).setAttribute('aria-expanded', h); }; }; acilir('#tumAc', '#tumP'); acilir('#baskiAc', '#baskiP');

// --- paneller
const panel = panelKur({ S, K, RENKLER, durum, tercih, komut: { benzerSor, vida: vidaAc, yatir, cikintiGit, cikintiVer: p => G.cikintiCiz(p), cikintiAcik: () => G.ayar.cikinti, cikintiKapat: () => goruntuAyar('cikinti', false), delikYap, eskizle, kilitle, coz, turDegis } });
const palet = paletKur({ yuzBul: e => alet.yuz(e), yuzeCiz, S, G, K, T, durum, ekle, yeniDugum, adim, delikOner, eskizle, bitti: () => cubukCiz(), tercih });
vida = vidaKur({ S, G, K, durum, adim, tercih, yeniId, bitti: () => cubukCiz(), mesgul: () => !!alet.aktif() });
gear = gearPanel({ S, G, K, T, status: durum, suggest: (m, d, is) => oner(m, d, is, true), makeNode: (tur, ek, liste) => B.yeniDugum(liste, tur, ek), makeGroup: (l, ad, liste) => B.grupYap(liste, l, { ad: B.adBul(liste, ad) }), addPart: ekle, play: hareketAc, done: () => { cubukCiz(); ipucu(); }, busy: () => !!alet.aktif() || S.onizleme || !!canli?.izliyor(), watching: () => !!canli?.izliyor() });
function gearOpen() { if (alet.aktif()) alet.kapat(true); if (alet.aktif() || S.onizleme) return; palet.birak(); vida.kapat(); if (T.kip !== 'normal') T.kip = 'normal'; oneriKapat(); gear.open(); }
function hareketAc() { gear.close(); if (alet.aktif()) alet.kapat(true); if (alet.aktif()) return; palet.birak(); oneriKapat(); hareket.ac(); if (hareket.acik()) ipucu(); }
function montajAc() { gear.close(); if (alet.aktif()) alet.kapat(true); if (alet.aktif()) return; palet.birak(); hareket.kapat(); if (T.kip !== 'normal') T.kip = 'normal'; oneriKapat(); montaj.ac(); }
function vidaAc() { gear.close(); if (alet.aktif()) alet.kapat(true); if (alet.aktif() || S.onizleme) return; palet.birak(); if (T.kip !== 'normal') T.kip = 'normal'; oneriKapat(); vida.ac(); }
hareket = hareketKur({ S, G, K, T, kilit: v => diziKilit(v || !!canli?.izliyor()), durum });
montaj = montajKur({ S, G, K, T, kilit: v => diziKilit(v || !!canli?.izliyor()), durum, bitti: kalan => { bak(null, 1); const m = kalan ? `Parçalar birleşti, ${kalan} parça olduğu yerde kaldı.` : 'Parçalar birleşti.'; cubukCiz(); if (hareket.var()) oner(m, 'Çalıştır', hareketAc); else durum(m + ' Basmadan önce: Baskıya diz'); } });
const alet = aletKur({ yuzeCiz, S, G, K, T, durum, adim, bitti: () => cubukCiz(), yeniKimlik, adBul });
const hesap = hesapKur({ durum, async cikmadan() { await galeri.simdi(); try { await bulut.hemen(); } catch { throw new Error('son değişiklik hesabına kaydedilemedi, bağlantını denetle'); } bulut.dur(); }, silindi: id => bulut.unut(id), girildi: () => kilavuz.ilk(), degisti(k) { if (!k) bulut.dur(); else bulut.gecikenler().catch(() => {}); galeri.tazele(); } });
const bulut = bulutKur({ depo, api: hesap.api, hesap: hesap.kim, tasindi: (...a) => galeri.tasindi(...a), haber(n, m, id, z) { if (n === 'gitti') galeri.bulutKayit(id, z, 'Hesabına kaydedildi'); else if (n === 'silinmis') durum(`${m} hesabından silinmiş. Bu bilgisayardaki hali duruyor, istersen Tasarımlarım'dan yeniden ekle`, 1); else if (n === 'cakisma') durum(`${m} başka bir cihazda da değişmiş. İki hali de duruyor: buradaki "(bu bilgisayar)" adıyla ayrıldı`, 1); else if (n === 'hata') { galeri.bulutKayit(id, null, 'Yalnız burada kayıtlı'); durum(`Hesabına kaydedilemedi: ${m}. Bu bilgisayarda kayıtlı`, 1); } } });
addEventListener('online', () => { bulut.gecikenler().catch(() => {}); });
// Modes such as the drone designer cover the CAD screen. Their data lives beside the document, outside its undo history.
modes = createModeHost({
  save: () => galeri.sakla(),
  status: durum,
  theme: () => (kokTema.dataset.tema === 'koyu' ? 'dark' : 'light'),
  beforeOpen() { if (S.onizleme || canli?.izliyor()) { durum('Önce açık olan işi bitir', 1); return false; } geciciKapat(); kapatMenuler(); return true; },
  suggestName(name) { if (S.belge.ad === 'Adsız tasarım') $('#belgeAd').value = S.belge.ad = name; },
  changed() { $('#baslangic').hidden = !!S.belge.dugum.length || modes?.isOpen(); },
  addSolids({ name, solids }) {
    const nodes = solidsToNodes(solids, {
      makeNode: yeniDugum, makeGroup: grupYap,
      registerMesh({ positions, indices }) { const id = 'ag' + yeniId(); K.aglar.set(id, { v: Float32Array.from(positions), u: Uint32Array.from(indices) }); return id; },
    });
    const node = nodes.length === 1 ? nodes[0] : grupYap(nodes); node.ad = adBul(name);
    bosYer(node, { olcu: K.olcu(K.tek(node, S.belge.deg).m) });
    S.degistir(() => { S.belge.dugum.push(node); S.secili = new Set([node.id]); }); G.bak('iso', kutuHepsi(), 0);
  },
});
const galeri = galeriKur({ modes, geciciKapat, denetle, S, K, G, durum, yukle, kutuHepsi, tercih, bulut, girisli: hesap.kim, topluluk: { acik: hesap.topluluk, ...toplulukKur({ api: hesap.api, durum, tercih, ac: b => galeri.yeni(b) }) } });
S.dinle(sade => { cubukCiz(); panel.ciz(sade); if (!sade) galeri.sakla(); if (G.ayar.kesit) kesitKonum(); });

// --- tuval etkileşimi
const tuval = $('#tuval'), secKutu = $('#secKutu'); let sagBas = null, uzeri = null;
tuval.addEventListener('pointerdown', e => {
  tuval.focus({ preventScroll: true }); kapatMenuler(); if (e.button === 2) { sagBas = [e.clientX, e.clientY]; return; } if (e.button) return; if (hareket.acik()) return hareket.tikla(G.vur(e)); if (S.onizleme) return; if (vida.acik()) return vida.tikla(e); if (palet.tikla(e)) { G.orb.enabled = false; return; } if (gear.isOpen()) { if (gear.click(e)) G.orb.enabled = false; return; } if (alet.aktif()) { if (alet.bas(e)) G.orb.enabled = false; return; }
  if (T.kip === 'olc') { olcum.tikla(e); return; } const v = G.vur(e); if (T.kip === 'delik') { G.orb.enabled = false; delikSec(v); return; }
  if (e.pointerType === 'touch' && !v) return; if (T.kip === 'hizala' && v && S.secili.has(v.id)) return T.capa(v.id); if (T.kip !== 'normal') { T.kip = 'normal'; cubukCiz(); if (!v) return; }
  if (v) { G.orb.enabled = false; const cok = e.shiftKey || e.ctrlKey || e.metaKey; if (cok) return S.sec(v.id, true); if (!S.secili.has(v.id)) S.sec(v.id); T.govdeBasla(e, v); return; }
  // boşluk: kutu seçimi
  const r = tuval.getBoundingClientRect(), a = [e.clientX - r.left, e.clientY - r.top], once = e.shiftKey ? [...S.secili] : []; let cizildi = false;
  const h = m => { const b = [m.clientX - r.left, m.clientY - r.top]; if (!cizildi && Math.hypot(b[0] - a[0], b[1] - a[1]) < 5) return; cizildi = true; secKutu.hidden = false; Object.assign(secKutu.style, { left: Math.min(a[0], b[0]) + 'px', top: Math.min(a[1], b[1]) + 'px', width: Math.abs(a[0] - b[0]) + 'px', height: Math.abs(a[1] - b[1]) + 'px' }); secKutu.b = b; };
  const u = () => { removeEventListener('pointermove', h); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); secKutu.hidden = true; if (!cizildi) { if (S.secili.size && !e.shiftKey) S.sec(null); return; } const b = secKutu.b, x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); const l = S.belge.dugum.filter(d => { const s = S.son.get(d.id); if (d.gizli || !s?.olcu) return false; const { min: p, max: q } = s.olcu.kutu, k = []; for (let i = 0; i < 8; i++) k.push(G.izdusum(V(i & 1 ? q[0] : p[0], i & 2 ? q[1] : p[1], i & 4 ? q[2] : p[2]))); const X = k.map(o => o[0]), Y = k.map(o => o[1]); return Math.min(...X) < x1 && Math.max(...X) > x0 && Math.min(...Y) < y1 && Math.max(...Y) > y0; }); S.secili = new Set([...once, ...l.map(d => d.id)]); S.ciz(); ipucu(); for (const f of dinleyen) f(true); };
  addEventListener('pointermove', h); addEventListener('pointerup', u); addEventListener('pointercancel', u);
}, true);
G.orb.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }; addEventListener('pointerup', () => { G.orb.enabled = true; }); addEventListener('pointercancel', () => { G.orb.enabled = true; });
tuval.addEventListener('pointermove', e => { if (vida.acik()) { if (!e.buttons) vida.gez(e); return; } palet.gez(e); if (gear.isOpen()) { if (!e.buttons) gear.hover(e); return; } if (T.kip === 'olc') { tuval.style.cursor = 'crosshair'; if (!e.buttons) olcum.gez(e); return; } if (alet.aktif()) { if (!e.buttons) alet.gez(e); return; } if (e.buttons || T.surer) return; const v = G.vur(e)?.id || null; if (v !== uzeri) { uzeri = v; tuval.style.cursor = T.kip === 'olc' || T.kip === 'delik' || palet.koyuyor() ? 'crosshair' : v ? 'move' : ''; } });
tuval.addEventListener('dblclick', e => { if (vida.acik() || gear.isOpen()) return; const v = G.vur(e); if (v && T.kip === 'normal') { S.sec(v.id); bak(); } });
tuval.addEventListener('contextmenu', e => { e.preventDefault(); if (S.onizleme) return; if (sagBas && Math.hypot(e.clientX - sagBas[0], e.clientY - sagBas[1]) > 5) return; const v = G.vur(e); if (v && !S.secili.has(v.id)) S.sec(v.id); sagTik(e.clientX, e.clientY, !!v); });
const kapatMenuler = () => { document.querySelectorAll('.menu,.acilirP').forEach(m => { m.hidden = true; }); document.querySelectorAll('[aria-haspopup][aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false')); }; addEventListener('pointerdown', e => { if (!e.target.closest('.menu,.acilirP,[aria-haspopup]')) kapatMenuler(); });
function menu(m, l) { m.replaceChildren(...l.map(q => { if (!q) return document.createElement('hr'); const b = document.createElement('button'); b.innerHTML = `<span>${q[0]}</span>${q[2] ? `<small>${q[2]}</small>` : ''}`; b.disabled = q[3] === false; b.onclick = () => { m.hidden = true; q[1](); }; return b; })); m.hidden = false; }
function sagTik(x, y, var_) { const m = $('#sagtik'), l = secimler(); menu(m, var_ ? [['Çoğalt', cogalt, 'Ctrl+D'], ['Kopyala', kopyala, 'Ctrl+C'], [l.every(d => d.islem === 'delik') ? 'Katıya çevir' : 'Kesiciye çevir', () => delikYap(), 'H'], ['Delik aç', delikAc, 'O'], null, ['Birleştir', () => birlestir(), 'Ctrl+G', l.length > 1], ['Çöz', coz, 'Ctrl+Shift+G', l.some(d => d.tur === 'grup')], ['Hizala', () => kipDegis('hizala'), 'L', l.length > 1], null, ['Tablaya indir', tablayaIndir, 'D'], ['Yüzeye koy', () => palet.yuzeyeKoy(), 'C'], ['Diz', diziAc], null, [l.every(d => d.kilit) ? 'Kilidi aç' : 'Kilitle', kilitle, 'Ctrl+L'], ['Gizle', gizle, 'Ctrl+H'], ['Sil', sil, 'Delete']] : [['Yapıştır', yapistir, 'Ctrl+V', !!S.pano], ['Tümünü seç', tumu, 'Ctrl+A'], ['Gizlenenleri göster', gosterHepsi, 'Ctrl+Shift+H', S.belge.dugum.some(d => d.gizli)], null, ['Sığdır', () => G.bak(null, kutuHepsi()), 'F']]); m.style.left = Math.min(x, innerWidth - 230) + 'px'; m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + 'px'; }
// Yazılmakta olan ölçü önce işlenir, sonra kaydedilir. Pencere ya da alet açıkken belge yarımdır.
function kaydet() { const a = document.activeElement; if (a?.matches?.('input,textarea') && !a.closest('dialog')) a.blur(); if (document.querySelector('#sketchDialog[open]')) return durum('Önce eskizi bitir, sonra kaydet', 1); if (S.onizleme || alet.aktif()) return durum('Önce açık aracı uygula ya da kapat, sonra kaydet', 1); if (!document.querySelector('dialog[open]')) galeri.kaydet(); }
const tumu = () => { S.secili = new Set(S.belge.dugum.filter(d => !d.gizli).map(d => d.id)); S.ciz(); ipucu(); for (const f of dinleyen) f(true); };
// Yakalama aşamasında: ölçü alanları ve eskiz tuşları kendinde tutar, tarayıcının "sayfayı kaydet" penceresi hiç açılmasın
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) kaydet(); } }, true);
addEventListener('keydown', e => {
  const c = e.ctrlKey || e.metaKey, t = e.key.toLowerCase(); if (c && t === 'k' && !S.onizleme && !document.querySelector('dialog[open]:not(#araP)')) { e.preventDefault(); return komut.ac(); } if (S.onizleme || modes.isOpen() || e.target.closest?.('input,select,textarea,dialog[open]')) return; const a = (adim() || .1) * (e.shiftKey ? 10 : 1);
  if (vida.acik() && t.length === 1 && !c && !'vf+-'.includes(t) || c && t === 'v') vida.kapat();
  if (gear.isOpen() && t.length === 1 && !c && !'gf+-?'.includes(t) || c && t === 'v') gear.close();
  if (t.startsWith('arrow')) { if (!S.secili.size) return; e.preventDefault(); if (c) return t === 'arrowup' ? oynat(0, 0, a) : t === 'arrowdown' ? oynat(0, 0, -a) : 0; const y = okYon(t); return oynat(y[0] * a, y[1] * a, 0); }
  const k = c ? { z: () => e.shiftKey ? S.ileri() : S.geri(), y: S.ileri, g: () => e.shiftKey ? coz() : birlestir(), i: () => birlestir('kesisim'), d: cogalt, c: kopyala, v: yapistir, x: () => { kopyala(); sil(); }, a: tumu, l: kilitle, h: () => e.shiftKey ? gosterHepsi() : gizle() }[t]
    : { delete: sil, backspace: sil, h: () => delikYap(), o: delikAc, v: vidaAc, g: gearOpen, s: () => delikYap(false), d: tablayaIndir, l: () => kipDegis('hizala'), m: () => kipDegis('aynala'), c: () => palet.yuzeyeKoy(), r: () => kipDegis('olc'), e: () => eskizBasla(), f: () => bak(), '+': () => G.olcekle(.8), '-': () => G.olcekle(1.25), '?': yardim, y: () => alet.baslat('yuvarla'), p: () => alet.baslat('pah'), q: () => alet.baslat('cek'), k: () => alet.baslat('kabuk'), b: () => alet.baslat('bol'), enter: () => alet.aktif() && alet.kapat(true), escape: () => { alet.cakSil(); if (vida.acik()) vida.kapat(); else if (gear.isOpen()) gear.close(); else if (alet.aktif()) alet.kapat(false); else if (palet.koyuyor()) palet.birak(); else if (T.kip !== 'normal') kipDegis('normal'); else S.sec(null); } }[t];
  if (k) { e.preventDefault(); k(); }
});

// --- dosyalar
const dosyaAd = () => S.belge.ad.trim().replace(/[ıİşŞğĞüÜöÖçÇ]/g, c => 'iIsSgGuUoOcC'['ıİşŞğĞüÜöÖçÇ'.indexOf(c)]).replace(/[^\w. -]/g, '').replace(/\s+/g, '-') || 'tasarim';
function indir(v, ad) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([v])), download: ad }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
function disa(t, yalniz) {
  if (t === 'ors') { indir(JSON.stringify(toStored({ surum: 2, ...S.belge, ...modes.toDocument(), ag: kullanilanAg(S.belge.dugum) })), dosyaAd() + '.ors'); return durum(`${dosyaAd()}.ors indirildi`); } if (t === 'png') { const s = S.secili; S.secili = new Set(); S.ciz(); G.rn.render(G.sahne, G.kam); G.rn.domElement.toBlob(b => { indir(b, dosyaAd() + '.png'); S.secili = s; S.ciz(); }); return; }
  if (S.hata) return durum('İndirilmedi. Önce değişken hatasını düzelt: ' + S.hata, 1); const aday = S.belge.dugum.filter(d => !d.gizli && (!yalniz || S.secili.has(d.id))), bozuk = aday.find(d => S.son.get(d.id)?.hata); if (bozuk) return durum(`İndirilmedi. Önce düzelt: ${bozuk.ad}, ${S.son.get(bozuk.id).hata}`, 1);
  const kati = aday.filter(d => d.islem !== 'delik'), cikti = new Map(); let mt = 0; for (const d of kati) { const m = S.cikti(d); if (m) cikti.set(d.id, m); if (m !== S.son.get(d.id).m) mt++; } const l = kati.filter(d => cikti.has(d.id)); if (!l.length) return durum(mt ? (yalniz ? 'Seçili parça satın alınır, çıktıya girmez. Yine de basacaksan sağ panelde "Çıktıya girmesin" işaretini kaldır' : 'Tasarımda yalnız satın alınan parçalar var, basılacak parça yok') : 'İndirilecek katı parça yok', 1); const bos = aday.length - kati.length;
  if (t === '3mf') indir(ucmf(l.map(d => ({ ad: d.ad, renk: d.renk, ...K.ag(cikti.get(d.id)) }))), dosyaAd() + '.3mf'); else { const { m, sil: s } = K.birlesim(l.map(d => cikti.get(d.id))); indir((t === 'stl' ? stl : obj)(K.ag(m)), `${dosyaAd()}.${t}`); if (s) m.delete(); } durum(`${dosyaAd()}.${t} indirildi` + (mt ? '. Satın alınan parçalar (vida, yay gibi) çıktıya girmedi' : '') + (bos ? `. ${bos} açılmamış delik çıktıya girmedi` : '') + (S.belge.montaj && !yalniz ? '. Parçalar birleşik duruyor: basmak için önce Baskıya diz' : ''), !!bos || !!S.belge.montaj && !yalniz);
}
$('#disaAc').onclick = () => { const m = $('#disaMenu'); if (!m.hidden) { m.hidden = true; return; } const n = S.secili.size; menu(m, [['STL <em>her dilimleyicide açılır</em>', () => disa('stl')], ['3MF <em>parçalar ayrı ve renkli</em>', () => disa('3mf')], ['OBJ', () => disa('obj')], ['Yalnız seçiliyi STL olarak', () => disa('stl', true), '', n > 0], null, ['Örs dosyası <em>sonra düzenlemek için</em>', () => disa('ors')], ['Resim (PNG)', () => disa('png')]]); };
$('#iceAl').onclick = () => $('#dosya').click(); $('#dosya').onchange = async e => { const l = [...e.target.files]; e.target.value = ''; for (const f of l) await dosyaAl(f); };
async function dosyaAl(f) {
  if (S.onizleme) return durum('Önce açık olan işi bitir', 1); if (alet.aktif()) alet.kapat(true);
  const u = f.name.split('.').pop().toLowerCase(), ad = f.name.replace(/\.[^.]+$/, '').slice(0, 40); if (f.size > 80e6) return durum('Dosya 80 MB sınırını aşıyor', 1); durum(`${f.name} açılıyor`);
  try {
    if (u === 'ors' || u === 'json') { await galeri.yeni(fromStored(JSON.parse(await f.text()))); return; } if (u === 'svg') { const c = K.dolgu(await ice.svgOku(await f.text())); if (!c.length) throw new Error('SVG içinde dolu alan yok'); ekle('cizim', { cizim: c, p: { h: 3 }, ad }); return durum(`${f.name} 50 mm genişlikte eklendi`); }
    const l = u === 'stl' ? [ice.stlOku(await f.arrayBuffer())] : u === 'obj' ? [ice.objOku(await f.text())] : u === '3mf' ? ice.ucmfOku(await f.arrayBuffer()) : null; if (!l) throw new Error('Bu dosya türü desteklenmiyor. STL, OBJ, 3MF, SVG ya da .ors seç');
    const hz = ice.oturHep(l), dugum = []; for (const a of hz) { const no = 'ag' + yeniId(); K.aglar.set(no, a); try { K.tek({ tur: 'ag', ag: no }); } catch (h) { K.aglar.delete(no); throw h; } dugum.push(yeniDugum('ag', { ag: no, ad: a.ad || ad, kon: a.kon })); }
    if (hz.length === 1) { ekle('ag', { ag: dugum[0].ag, ad: l[0].ad || ad }); } else { S.degistir(() => { S.belge.dugum.push(...dugum); S.secili = new Set(dugum.map(d => d.id)); }); G.bak(null, kutuHepsi()); } durum(`${f.name} eklendi`);
  } catch (h) { durum(`${f.name} açılamadı: ${h.message}`, 1); }
}
addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); }); addEventListener('drop', async e => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); for (const f of e.dataTransfer.files) await dosyaAl(f); });

function geciciKapat() { hareket.kapat(); montaj.kapat(); vida.kapat(); gear.close(); if (alet.aktif()) alet.kapat(false); alet.cakSil(); palet.birak(); if (S.onizleme && diziP.open) $('#diziIptal').click(); if (T.kip !== 'normal') T.kip = 'normal'; }
function yukle(b) {
  const { belge: { modes: modeData, ...belge }, ag } = denetle(b); geciciKapat(); modes.load(modeData); for (const [k, a] of ag) K.aglar.set(k, a); S.belge = belge; S.secili = new Set(); S.sonCogalt = null; S.gecmisSil();
  const kul = new Set([...Object.keys(kullanilanAg(belge.dugum)), ...Object.keys(kullanilanAg(S.pano || []))]); for (const k of [...K.aglar.keys()]) if (!kul.has(k)) K.aglar.delete(k); $('#belgeAd').value = belge.ad; S.guncelle(); G.bak('iso', kutuHepsi(), 0);
}
const ad = $('#belgeAd'); ad.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') ad.blur(); }; ad.onchange = () => S.degistir(() => { S.belge.ad = ad.value.trim() || 'Adsız tasarım'; ad.value = S.belge.ad; });
$('#tasarimlar').onclick = $('#ana').onclick = e => { e.preventDefault(); galeri.ac('benim'); }; $('#projeAc').onclick = () => galeri.ac('hazir'); $('#degEkle').onclick = () => { let n = 1; while (S.belge.deg.some(d => d.ad === 'olcu' + n)) n++; S.degistir(() => S.belge.deg.push({ ad: 'olcu' + n, ifade: '20' })); };
document.querySelectorAll('[data-kapat]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
const bakAc = { fare: [['Shift + tık', 'Seçime ekle, çıkar'], ['Boşlukta sürükle', 'Kutu içindekileri seç'], ['Sağ tuşla sürükle', 'Görünümü çevir'], ['Orta tuşla sürükle', 'Görünümü kaydır'], ['Tekerlek', 'Yaklaş, uzaklaş'], ['Ok tuşları', 'Adım kadar taşı. Shift: 10 kat. Ctrl: yukarı, aşağı']], tus: [['Ctrl+K', 'Ara'], ['Ctrl+L', 'Kilitle'], ['Ctrl+H', 'Gizle'], ['Ctrl+A', 'Tümünü seç'], ['Ctrl+S', 'Kaydet'], ['F', 'Seçime yaklaş'], ['Esc', 'Vazgeç, seçimi bırak']] };
const kilavuz = yardimKur({ kisayollar: [...bakAc.fare, ...bakAc.tus, ...Object.values(ARAC).filter(a => a[1]).map(a => [a[1], a[0]])], tercih }), yardim = () => kilavuz.ac(); $('#yardimAc').onclick = yardim;
const komut = komutKur({ araclar: () => Object.entries(ARAC).map(([id, a]) => ({ id, ad: a[0], ara: `${a[4]} ${ACIKLAMA[id] || ''}`, olcu: a[5] })), parcalar: PARCALAR, hazir: HAZIR, konular: KONULAR, acik: id => !!ARAC[id][3](), calistir: (id, v) => ARAC[id][3]() ? ARAC[id][2](v) : durum('Önce bir parça seç', 1), ekle: (t, p) => ekle(t, p && Object.keys(p).length ? { p } : {}), konuAc: kilavuz.ac, surukle: (e, t, p, kapat) => palet.paletBasla(e, t, p, kapat) }); $('#araAc').onclick = () => komut.ac();
$('#basDosya').onclick = () => $('#dosya').click();

await galeri.baslat();
if (!await hesap.baslat() && !canliAnahtar()) kilavuz.ilk();
if (!canliAnahtar() && !S.belge.dugum.length) modes.openOnly();
canli = canliKur({ S, G, K, T, kilit: diziKilit, durum, galeri, hareket, palet, denetle, kutuHepsi, mesgul: () => alet.aktif() || S.onizleme || vida.acik() || gear.isOpen() || modes.isOpen() || !!document.querySelector('dialog[open]') });
window.ors = { modes, alet, canli, hareket, montaj, vida, gear, kilavuz, komut, temaKoy, delikAc, S, G, T, K, orb: G.orb, kam: G.kam, ekle, birlestir, coz, yukle, bak, disa, sec: S.sec, degistir: S.degistir, guncelle: S.guncelle, dosyaAl, get belge() { return S.belge; }, son: S.son, secili: () => S.secili };
