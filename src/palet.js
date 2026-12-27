// Sol kütüphane: arama, gruplar, tahtaya sürükleme ve yüzeye yerleştirme.
import { PARCALAR, GRUPLAR } from './kitaplik/index.js';
import SIRA from './kucuk.json';
import { THREE, V } from './sahne.js';
import { aciToQ, qToAci } from './agac.js';
import { tasiDeger } from './boyut.js';
import { simge } from './simge.js';
const $ = s => document.querySelector(s), W = 160, H = 128, SU = 12, sade = s => s.toLocaleLowerCase('tr').replace(/[ıİşğüöç]/g, c => 'iisguoc'['ıİşğüöç'.indexOf(c)]).normalize('NFD').replace(/[\u0300-\u036f]/g, ''), yuv = v => Math.round(v * 1000) / 1000 || 0;
export function paletKur({ S, G, K, T, durum, ekle, yeniDugum, adim, delikOner, eskizle, bitti, tercih }) {
  let grup = tercih('grup') || 'Temel', tasinan = null; let sonlar = []; try { sonlar = JSON.parse(tercih('sonlar') || '[]').filter(t => PARCALAR[t]); } catch { /* bozuk kayıt */ }
  const dizin = Object.entries(PARCALAR).map(([t, P]) => [t, P, sade(`${P.ad} ${P.grup} ${P.ara || ''}`)]);
  if (grup !== 'Tümü' && !GRUPLAR.includes(grup)) grup = 'Temel';
  function kart(t) { const P = PARCALAR[t], i = SIRA.indexOf(t), b = document.createElement('button'); b.title = P.ad; b.dataset.t = t; b.className = P.delik ? 'dl' : ''; b.innerHTML = `<i style="background-position:${-(i % SU) * 80}px ${-Math.floor(i / SU) * 64}px"></i><span>${P.ad}</span>`; b.onpointerdown = e => { if (e.button) return; paletBasla(e, t); }; b.onclick = e => { if (b.surukledi) { b.surukledi = false; return; } ekle(t); if (e.detail) b.blur(); }; return b; }
  function ciz() {
    const q = sade($('#ara').value.trim()), k = $('#palet'); k.replaceChildren(); document.querySelectorAll('#gruplar button').forEach(b => b.classList.toggle('acik', !q && b.textContent === grup));
    const bolum = (ad, l) => { if (!l.length) return; const d = document.createElement('div'); d.className = 'kartlar'; d.append(...l.map(kart)); k.append(Object.assign(document.createElement('h2'), { textContent: ad }), d); };
    if (q) { const l = dizin.filter(([, , a]) => q.split(/\s+/).every(p => a.includes(p))).sort((a, b) => sade(b[1].ad).startsWith(q) - sade(a[1].ad).startsWith(q)).map(a => a[0]); if (l.length) bolum(`${l.length} sonuç`, l); else k.append(Object.assign(document.createElement('p'), { className: 'bosluk', textContent: 'Böyle bir parça yok. Temel şekillerle ya da Eskiz ile çizebilirsin.' })); return; }
    if (grup === 'Temel') bolum('Son kullanılanlar', sonlar.slice(0, 3)); for (const g of grup === 'Tümü' ? GRUPLAR : [grup]) bolum(g, dizin.filter(a => a[1].grup === g).map(a => a[0]));
  }
  $('#gruplar').append(...GRUPLAR.map(g => { const b = document.createElement('button'); b.textContent = g; b.onclick = () => { grup = g; $('#ara').value = ''; tercih('grup', g); ciz(); $('#palet').scrollTop = 0; }; return b; })); $('#ara').oninput = ciz; $('#ara').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.target.value = ''; ciz(); e.target.blur(); } if (e.key === 'Enter') $('#palet button')?.click(); };

  // --- yerleştirme: taslak parça farenin altındaki yüzeye oturur
  function basla(d, ek) { let r; try { r = K.tek({ ...d, kon: [0, 0, 0], don: ek.don || [0, 0, 0] }, S.belge.deg); } catch (e) { durum(e.message, 1); return false; } const m = G.agYap(G.geoAl(K, r.no, r.m), d, { delik: d.islem === 'delik', gecici: true }), b = r.m.boundingBox(); m.visible = false; G.ust.add(m); tasinan = { d, m, b: { min: [...b.min], max: [...b.max] }, don: ek.don || [0, 0, 0], ...ek }; T.acik = false; bitti(); return true; }
  function gez(e) {
    if (!tasinan) return; const { m, b, d } = tasinan, v = G.vur(e, tasinan.haric), n = v ? v.normal.clone() : V(0, 0, 1), p = v?.nokta || G.duzlem(e, V(0, 0, 1), V()); if (!p || p.length() > 2500) { m.visible = false; tasinan.yer = null; G.boya(); return; }
    for (const i of [0, 1, 2]) if (Math.abs(n.getComponent(i)) < 1e-4) n.setComponent(i, 0); n.normalize(); const a = adim(), delik = d.islem === 'delik', P = PARCALAR[d.tur], ic = delik && v && !P?.ters;
    // delik üstten içeri girer; ters parçalar tabanı yüzeyde olacak şekilde içeri döner
    const y = delik && v && P?.ters ? n.clone().negate() : n, q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), y), eks = [0, 1, 2].map(i => Math.abs(n.getComponent(i)) > .999 ? i : -1).find(i => i >= 0); if (a && (eks !== undefined || !v)) for (const i of [0, 1, 2]) if (i !== (eks ?? 2)) p.setComponent(i, Math.round(p.getComponent(i) / a) * a);
    const c = V((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, ic ? b.max[2] - .01 : b.min[2] + (delik && v ? .01 : 0)), k = p.clone().sub(c.applyQuaternion(q)); m.matrix.compose(k, q, V(1, 1, 1)); m.matrixWorldNeedsUpdate = true; m.visible = true; tasinan.yer = { k, q, v }; G.boya();
  }
  function birak(koy) {
    const t = tasinan; if (!t) return; tasinan = null; G.ust.remove(t.m); t.m.material.dispose(); T.acik = true; G.boya(); if (!koy || !t.yer) { bitti(); return; }
    const don = qToAci(t.yer.q.clone().multiply(new THREE.Quaternion(...aciToQ(t.don))).toArray()).map(yuv), kon = t.yer.k.toArray().map(yuv); if (t.mevcut) S.degistir(() => { const d = S.bul(t.d.id); d.kon = kon; d.don = don; }); else { S.degistir(() => { S.belge.dugum.push({ ...t.d, kon, don }); S.secili = new Set([t.d.id]); }); kullanildi(t.d.tur); } bitti(); delikOner([t.d.id]);
  }
  function paletBasla(e, t) {
    const x0 = e.clientX, y0 = e.clientY, b = e.currentTarget; let oldu = false; const dok = e.pointerType === 'touch';
    const h = m => { if (!oldu) { const dx = m.clientX - x0, dy = m.clientY - y0; if (Math.hypot(dx, dy) < 6 || (dok && Math.abs(dy) > Math.abs(dx))) return; oldu = true; b.surukledi = true; T.kip = 'normal'; if (!basla(yeniDugum(t), {})) { u(m); return; } document.body.classList.add('surukluyor'); } const r = $('#tuval').getBoundingClientRect(); if (m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom) gez(m); else if (tasinan) { tasinan.m.visible = false; tasinan.yer = null; G.boya(); } };
    const u = m => { removeEventListener('pointermove', h); removeEventListener('pointerup', u); removeEventListener('pointercancel', i); document.body.classList.remove('surukluyor'); if (oldu) { birak(m.type === 'pointerup'); setTimeout(() => { b.surukledi = false; }, 50); } }, i = () => u({ type: 'iptal' });
    addEventListener('pointermove', h); addEventListener('pointerup', u); addEventListener('pointercancel', i);
  }
  function yuzeyeKoy() { if (tasinan) return birak(false); const l = [...S.secili]; if (l.length !== 1) return durum('Yüzeye koymak için tek parça seç. Birden çoksa önce birleştir', 1); const d = S.bul(l[0]); if (d.kilit) return durum('Parça kilitli', 1); T.kip = 'normal'; if (basla(d, { mevcut: true, haric: new Set(l), don: [0, 0, 0] })) durum('Oturacağı yüzeye tıkla. Esc: vazgeç'); }
  function kullanildi(t) { if (!PARCALAR[t]) return; sonlar = [t, ...sonlar.filter(x => x !== t)].slice(0, 6); tercih('sonlar', JSON.stringify(sonlar)); if (grup === 'Temel' && !$('#ara').value) ciz(); }
  ciz(); return { gez, birak: () => birak(false), koyuyor: () => !!tasinan, tikla(e) { if (!tasinan) return false; gez(e); birak(true); return true; }, yuzeyeKoy, kullanildi };
}
