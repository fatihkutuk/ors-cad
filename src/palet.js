// Parça kitaplığı: türler, tahtaya sürükleme ve yüzeye yerleştirme.
import { PARCALAR, HAZIR, GRUPLAR, coz } from './kitaplik/index.js';
import { PART_GROUP, SETS, SET_GROUP } from './kitaplik/mechanisms-core.js';
import SIRA from './kucuk.json';
import { THREE, V } from './sahne.js';
import { aciToQ, qToAci } from './agac.js';
import { tasiDeger } from './boyut.js';
import { simge } from './simge.js';
const $ = s => document.querySelector(s), SU = 12, yuv = v => Math.round(v * 1000) / 1000 || 0;
export function kucukResim(t) { const i = SIRA.indexOf(t), e = document.createElement('i'); e.className = 'kucukR'; e.style.backgroundPosition = `${-(i % SU) * 80}px ${-Math.floor(i / SU) * 64}px`; return e; }
export function paletKur({ S, G, K, T, durum, ekle, yeniDugum, adim, delikOner, eskizle, yuzBul, yuzeCiz, bitti, tercih }) {
  const ONE = 'Öne çıkanlar', SECKI = [['Hazır takımlar', ['set:vise', 'set:pistonPump', 'set:parallelGripper', 'set:iris', 'set:genevaDrive', 'set:dragChain']], ['Bağlantı', ['civata', 'somun', 'dislidelik', 'civatadelik', 'gecme', 'kirlangic']], ['Hareket', ['disli', 'bevelGear', 'worm', 'planet', 'gt2', 'rulmanyuva', 'kavrama', 'nema17', 'gear:hub']], ['Gövde', ['proje', 'iokutu', 'braket', 'flans', 'lprofil', 'kose2020']], ['Kart kutuları', ['kasa:uno', 'kasa:pi5', 'kasa:esp32', 'io:uno', 'io:sensor', 'io:role4']], ['Hobi', ['kasa', 'perigovde', 'dronkol', 'robotsase', 'robotcene', 'kollektor']], ['Temel katılar', ['kutu', 'silindir', 'boru', 'prizma', 'kama', 'yuvarlakdelik']]];
  let grup = tercih('tur') || ONE, tasinan = null; let sonlar = []; try { sonlar = JSON.parse(tercih('sonlar') || '[]').filter(t => PARCALAR[t] || HAZIR[t]); } catch { /* bozuk kayıt */ }
  if (![ONE, ...GRUPLAR].includes(grup)) grup = ONE; const sec = $('#grupSec');
  function kart(t) { const P = HAZIR[t] || PARCALAR[t], b = document.createElement('button'); b.title = P.ad; b.dataset.t = t; b.append(kucukResim(t), Object.assign(document.createElement('span'), { textContent: P.ad })); b.onpointerdown = e => { if (e.button) return; paletBasla(e, t); }; b.onclick = e => { if (b.surukledi) { b.surukledi = false; return; } ekle(t); if (e.detail) b.blur(); }; return b; }
  // Eskiz de listeden eklenir: tıkla, tablaya çiz; bir yüze bırak, o yüze çiz
  function eskizKart() { const b = document.createElement('button'); b.title = 'Eskiz: tıkla ya da çizeceğin yüze bırak'; b.dataset.t = 'eskiz'; b.innerHTML = `<i class="eskizR">${simge('cizim', 34)}</i><span>Eskiz çiz</span>`; b.onpointerdown = e => { if (!e.button) paletBasla(e, 'eskiz'); }; b.onclick = () => { if (b.surukledi) { b.surukledi = false; return; } b.blur(); eskizle(); }; return b; }
  function ciz() {
    const k = $('#palet'); k.replaceChildren(); sec.value = grup; const bolum = (ad, l) => { if (!l.length) return; const d = document.createElement('div'); d.className = 'kartlar'; d.append(...l.map(kart)); if (ad) k.append(Object.assign(document.createElement('h2'), { textContent: ad })); k.append(d); };
    if (grup === ONE || grup === 'Temel') { const d = document.createElement('div'); d.className = 'kartlar'; d.append(eskizKart()); if (grup === ONE) k.append(Object.assign(document.createElement('h2'), { textContent: 'Çizim' })); k.append(d); } if (grup === ONE) { bolum('Son kullanılanlar', sonlar.slice(0, 3)); for (const [ad, l] of SECKI) bolum(ad, l); } else if (grup === SET_GROUP) { for (const konu of new Set(Object.values(HAZIR).filter(H => H.set).map(H => H.konu))) bolum(konu, Object.keys(HAZIR).filter(t => HAZIR[t].konu === konu)); } else if (grup === PART_GROUP) { bolum('Satın alınanlar', Object.keys(PARCALAR).filter(t => PARCALAR[t].grup === grup && !PARCALAR[t].set)); for (const [id, set] of Object.entries(SETS)) bolum(set.name, Object.keys(PARCALAR).filter(t => PARCALAR[t].set === id)); } else { bolum('', Object.keys(PARCALAR).filter(t => PARCALAR[t].grup === grup)); const h = Object.keys(HAZIR).filter(t => HAZIR[t].grup === grup); bolum('Karta göre hazır', h.filter(t => t.startsWith('kasa:'))); bolum('İşe göre hazır', h.filter(t => !t.startsWith('kasa:'))); }
  }
  const ac = g => { grup = g; tercih('tur', g); ciz(); $('#palet').scrollTop = 0; }; sec.append(...[ONE, ...GRUPLAR].map(g => new Option(g === ONE ? g : `${g} (${Object.values(g === SET_GROUP ? HAZIR : PARCALAR).filter(P => P.grup === g).length})`, g))); sec.onchange = () => ac(sec.value);

  // --- yerleştirme: taslak parça farenin altındaki yüzeye oturur
  function basla(d, ek) { let r; try { r = K.tek({ ...d, kon: [0, 0, 0], don: ek.don || [0, 0, 0] }, S.belge.deg); } catch (e) { durum(e.message, 1); return false; } const m = G.agYap(G.geoAl(K, r.no, r.m), d, { delik: d.islem === 'delik', gecici: true }), b = r.m.boundingBox(); m.visible = false; G.ust.add(m); tasinan = { d, m, b: { min: [...b.min], max: [...b.max] }, don: ek.don || [0, 0, 0], ...ek }; T.acik = false; bitti(); return true; }
  function gez(e) {
    if (!tasinan) return; tasinan.fare = e; const { m, b, d } = tasinan, v = G.vur(e, tasinan.haric), n = v ? v.normal.clone() : V(0, 0, 1), p = v?.nokta || G.duzlem(e, V(0, 0, 1), V()); if (!p || p.length() > 2500) { m.visible = false; tasinan.yer = null; G.boya(); return; }
    for (const i of [0, 1, 2]) if (Math.abs(n.getComponent(i)) < 1e-4) n.setComponent(i, 0); n.normalize(); const a = adim(), delik = d.islem === 'delik', P = PARCALAR[d.tur], ic = delik && v && !P?.ters;
    // delik üstten içeri girer; ters parçalar tabanı yüzeyde olacak şekilde içeri döner
    const y = delik && v && P?.ters ? n.clone().negate() : n, q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), y), eks = [0, 1, 2].map(i => Math.abs(n.getComponent(i)) > .999 ? i : -1).find(i => i >= 0); if (a && (eks !== undefined || !v)) for (const i of [0, 1, 2]) if (i !== (eks ?? 2)) p.setComponent(i, Math.round(p.getComponent(i) / a) * a);
    const c = V((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, ic ? b.max[2] - .01 : b.min[2] + (delik && v ? .01 : 0)), k = p.clone().sub(c.applyQuaternion(q)); m.matrix.compose(k, q, V(1, 1, 1)); m.matrixWorldNeedsUpdate = true; m.visible = true; tasinan.yer = { k, q, v }; G.boya();
  }
  function birak(koy) {
    const t = tasinan; if (!t) return; tasinan = null; G.ust.remove(t.m); t.m.material.dispose(); T.acik = true; G.boya(); if (!koy || !t.yer) { bitti(); return; } if (t.eskiz) { bitti(); const u = t.yer.v && yuzBul(t.fare); return u ? yuzeCiz(u) : eskizle(); }
    const don = qToAci(t.yer.q.clone().multiply(new THREE.Quaternion(...aciToQ(t.don))).toArray()).map(yuv), kon = t.yer.k.toArray().map(yuv); if (t.mevcut) S.degistir(() => { const d = S.bul(t.d.id); d.kon = kon; d.don = don; }); else { S.degistir(() => { S.belge.dugum.push({ ...t.d, kon, don }); S.secili = new Set([t.d.id]); }); kullanildi(t.d.tur); } bitti(); delikOner([t.d.id]);
  }
  // A set has many pieces: it is laid out on the table wherever it is dropped
  function dropSet(e, t) { const r = $('#tuval').getBoundingClientRect(); if (e.type === 'pointerup' && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) ekle(t); }
  function paletBasla(e, t, p, basladi) {
    const x0 = e.clientX, y0 = e.clientY, b = e.currentTarget; let oldu = false; const dok = e.pointerType === 'touch';
    const set = HAZIR[t]?.set; const h = m => { if (set && oldu) return; if (!oldu) { const dx = m.clientX - x0, dy = m.clientY - y0; if (Math.hypot(dx, dy) < 6 || (dok && Math.abs(dy) > Math.abs(dx))) return; oldu = true; b.surukledi = true; basladi?.(); T.kip = 'normal'; if (set) { document.body.classList.add('surukluyor'); return; } if (!(t === 'eskiz' ? basla(yeniDugum('kutu', { p: { x: 40, y: 40, z: .6 } }), { eskiz: true }) : basla(yeniDugum(...coz(t, p ? { p } : {})), {}))) { u(m); return; } document.body.classList.add('surukluyor'); } const r = $('#tuval').getBoundingClientRect(); if (m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom) gez(m); else if (tasinan) { tasinan.m.visible = false; tasinan.yer = null; G.boya(); } };
    const u = m => { removeEventListener('pointermove', h); removeEventListener('pointerup', u); removeEventListener('pointercancel', i); document.body.classList.remove('surukluyor'); if (oldu) { if (set) dropSet(m, t); else birak(m.type === 'pointerup'); setTimeout(() => { b.surukledi = false; }, 50); } }, i = () => u({ type: 'iptal' });
    addEventListener('pointermove', h); addEventListener('pointerup', u); addEventListener('pointercancel', i);
  }
  function yuzeyeKoy() { if (tasinan) return birak(false); const l = [...S.secili]; if (l.length !== 1) return durum('Yüzeye koymak için tek parça seç. Birden çoksa önce birleştir', 1); const d = S.bul(l[0]); if (d.kilit) return durum('Parça kilitli', 1); T.kip = 'normal'; if (basla(d, { mevcut: true, haric: new Set(l), don: [0, 0, 0] })) durum('Oturacağı yüzeye tıkla. Esc: vazgeç'); }
  function kullanildi(t) { if (!PARCALAR[t] && !HAZIR[t]) return; sonlar = [t, ...sonlar.filter(x => x !== t)].slice(0, 6); tercih('sonlar', JSON.stringify(sonlar)); if (grup === ONE) ciz(); }
  ciz(); return { gez, birak: () => birak(false), koyuyor: () => !!tasinan, tikla(e) { if (!tasinan) return false; gez(e); birak(true); return true; }, yuzeyeKoy, kullanildi, ac, paletBasla };
}
