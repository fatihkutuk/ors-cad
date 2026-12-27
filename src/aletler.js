// Kenar ve yüz seçerek çalışan aletler: yuvarla, pah, çek, içini boşalt, böl, çakışma.
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { THREE, V, SECIM } from './sahne.js';
import { topoloji, yuzBul } from './topoloji.js';
import { oranla, agAl } from './islem.js';
import { aciToQ } from './agac.js';
import { tasiDeger } from './boyut.js';
const $ = s => document.querySelector(s), yuv = v => Math.round(v * 1000) / 1000 || 0, metin = v => String(yuv(v)).replace('.', ',');
const HAZIR = { yuvarla: [1, 2, 3, 5, 8], pah: [.5, 1, 2, 3, 5], kabuk: [1.2, 1.6, 2, 3, 4] };
const AD = { yuvarla: 'Kenar yuvarla', pah: 'Pah kır', cek: 'Yüzü çek', kabuk: 'İçini boşalt', bol: 'Parçayı böl', yuzciz: 'Yüze çiz' }, SOR = { yuzciz: 'Üstüne çizilecek yüze tıkla. Boşluğa tıkla: tablaya çiz', yuvarla: 'Yuvarlanacak kenarlara tıkla', pah: 'Pah kırılacak kenarlara tıkla', cek: 'Yüzü tutup sürükle ya da tıklayıp ölçü yaz', kabuk: 'Açık kalacak yüzlere tıkla' };
export function aletKur({ yuzeCiz, S, G, K, T, durum, adim, bitti, yeniKimlik, adBul }) {
  let a = null; const son = { yuvarla: 2, pah: 1, kabuk: 2, cek: 5 }, onbellek = new Map(), p = $('#alet'), cizgiG = new THREE.Group(); G.ust.add(cizgiG);
  function topo(id) { const s = S.son.get(id); if (!s?.m) return null; const k = a?.id === id && a.taban ? a.taban : s; if (!onbellek.has(k.no)) { if (onbellek.size > 12) onbellek.clear(); if (k.m.numTri() > 150000) return null; onbellek.set(k.no, topoloji(agAl(k.m))); } return onbellek.get(k.no); }
  const sil = () => { for (const c of [...cizgiG.children]) { c.geometry.dispose(); c.material.dispose(); cizgiG.remove(c); } };
  function kalin(l, renk, w = 4) { const g = new LineSegmentsGeometry().setPositions(l.flat()), m = new LineSegments2(g, new LineMaterial({ color: renk, linewidth: w, depthTest: false, transparent: true })); m.material.resolution.set(G.rn.domElement.clientWidth, G.rn.domElement.clientHeight); m.renderOrder = 12; cizgiG.add(m); }
  const zincirCizgi = (t, z) => z.nokta.slice(1).flatMap((n, i) => [t.P[z.nokta[i]], t.P[n]]), halkaCizgi = y => y.halka.flatMap(h => h.flatMap((q, i) => [q, h[(i + 1) % h.length]]));
  function ciz(uzeri) { sil(); if (!a) return; const l = a.secim; for (const s of l) kalin(s.z ? zincirCizgi(a.t, s.z) : halkaCizgi(s.y), '#e4672b', 4); if (uzeri) kalin(uzeri.z ? zincirCizgi(uzeri.t, uzeri.z) : halkaCizgi(uzeri.y), SECIM, 5); G.boya(); }

  // Fareye en yakın kenar zinciri (ekranda 13 piksel içinde, kameraya yakın olan)
  function kenarBul(e) {
    const r = G.rn.domElement.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, v = G.vur(e), id = a.id || v?.id || (S.secili.size === 1 ? [...S.secili][0] : null); if (!id || S.bul(id)?.kilit) return null; const t = topo(id); if (!t) return null; let en = null; const E = new Map(), iz = i => { let q = E.get(i); if (!q) { q = G.izdusum(V(...t.P[i])); E.set(i, q); } return q; };
    t.zincir.forEach(z => { for (let j = 1; j < z.nokta.length; j++) { const A = iz(z.nokta[j - 1]), B = iz(z.nokta[j]), dx = B[0] - A[0], dy = B[1] - A[1], q = Math.max(0, Math.min(1, ((mx - A[0]) * dx + (my - A[1]) * dy) / (dx * dx + dy * dy || 1))), u = Math.hypot(mx - A[0] - dx * q, my - A[1] - dy * q); if (u > 13) continue; const d = G.kam.position.distanceTo(V(...t.P[z.nokta[j - 1]]).lerp(V(...t.P[z.nokta[j]]), q)), puan = u + d * .25; if (!en || puan < en.puan) en = { puan, z, t, id, nokta: V(...t.P[z.nokta[j - 1]]).lerp(V(...t.P[z.nokta[j]]), .5) }; } }); return en;
  }
  function yuzSec(e) { const v = G.vur(e); if (!v || (a.id && v.id !== a.id && a.tip !== 'cek') || S.bul(v.id)?.kilit) return null; const s = S.son.get(v.id); if (!s) return null; if (!onbellek.has(s.no)) { if (s.m.numTri() > 150000) return null; onbellek.set(s.no, topoloji(agAl(s.m))); } const t = onbellek.get(s.no), y = yuzBul(t, v.nokta.toArray(), v.normal.toArray()); return y && y.ucgen.length ? { y, t, id: v.id, nokta: v.nokta, normal: V(...y.n) } : null; }

  // Dünya noktasını parçanın kendi kutusundaki orana çevirir
  function yerele(d, nokta, normal) {
    const s = S.son.get(d.id), ay = ['x', 'y', 'z'].map(q => d.ayna === q ? -1 : 1), M = new THREE.Matrix4().makeTranslation(...s.deger.kon).multiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...aciToQ(s.deger.don)))).multiply(new THREE.Matrix4().makeScale(...ay));
    const b = K.tek({ ...d, kon: [0, 0, 0], don: [0, 0, 0], ayna: undefined }, S.belge.deg).yk, kt = { a: b.min, w: [0, 1, 2].map(i => b.max[i] - b.min[i] || 1) }, l = nokta.clone().applyMatrix4(M.clone().invert()), n = normal && new THREE.Vector3(...normal).applyMatrix3(new THREE.Matrix3().setFromMatrix4(M).transpose()).normalize().toArray().map(v => Math.round(v * 1e6) / 1e6);
    return { o: oranla(kt, l.toArray()), n };
  }
  function kilitle(id) { a.id = id; a.d0 = structuredClone(S.bul(id)); const s = S.son.get(id); a.taban = { m: s.m, no: s.no }; a.t = topo(id); if (!S.secili.has(id) || S.secili.size > 1) { S.secili = new Set([id]); S.ciz(); } }
  function uygula(is) { try { S.koy({ ...structuredClone(a.d0), isl: [...(a.d0.isl || []), is] }); S.hafif([a.id]); a.hata = null; durum(''); return true; } catch (e) { a.hata = e.message; S.koy(structuredClone(a.d0)); S.hafif([a.id]); durum(e.message, 1); return false; } }
  function yenile() { if (!a.id || a.tip === 'bol') return; const v = S.sayi(a.deger); const is = a.tip === 'cek' ? { t: 'cek', m: a.deger, y: a.secim.map(s => [s.yer.o, s.yer.n]) } : a.tip === 'kabuk' ? { t: 'kabuk', et: a.deger, y: a.secim.map(s => [s.yer.o, s.yer.n]) } : { t: a.tip, r: a.deger, k: a.secim.map(s => s.yer.o) }; if (!a.secim.length && a.tip !== 'kabuk' || !Number.isFinite(v)) { S.koy(structuredClone(a.d0)); S.hafif([a.id]); a.is = null; } else a.is = uygula(is) ? is : null; ciz(); say(); }
  const say = () => { const e = p.querySelector('.say'); if (e) e.textContent = a.tip === 'kabuk' ? (a.secim.length ? `${a.secim.length} yüz açık` : 'Kapalı boşluk') : a.secim.length ? `${a.secim.length} ${a.tip === 'cek' ? 'yüz' : 'kenar'} seçili` : SOR[a.tip]; const i = p.querySelector('input'); if (i && document.activeElement !== i && a.deger != null) i.value = metin(a.deger); p.querySelectorAll('.hizli button').forEach(b => b.classList.toggle('acik', +b.dataset.v === a.deger)); };

  function baslat(tip, olcu) {
    if (a?.tip === tip && olcu == null) return kapat(false); if (a) kapat(a.is ? true : false); T.kip = 'normal'; if (tip === 'bol' && S.secili.size !== 1) return durum('Bölmek için tek parça seç', 1);
    a = { tip, secim: [], once: S.anlik(), deger: olcu > 0 ? olcu : son[tip], id: null, is: null }; T.acik = false; pencere(); if (tip === 'bol') { kilitle([...S.secili][0]); a.e = 0; a.o = 50; a.pim = 0; bolCiz(); } else if (tip === 'kabuk' && S.secili.size === 1) { kilitle([...S.secili][0]); yenile(); } durum(tip === 'bol' ? 'Kesme yönünü ve yerini seç' : SOR[tip]); bitti();
  }
  function pencere() {
    p.hidden = false; p.replaceChildren(); const E = (t, o, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; }; p.append(E('div', { className: 'kbas' }, E('h2', { textContent: AD[a.tip] })));
    if (a.tip === 'yuzciz') { p.append(E('p', { className: 'say', textContent: 'Çizeceğin yüze tıkla.' }), E('button', { className: 'ana', textContent: 'Tablaya çiz', onclick: () => { kapat(false); yuzeCiz(null); } }), E('button', { textContent: 'Vazgeç', onclick: () => kapat(false) })); return; }
    if (a.tip === 'bol') { const g = E('div', { className: 'grup' }, ...'XYZ'.split('').map((x, i) => E('button', { textContent: x, className: i === 0 ? 'acik' : '', onclick: e => { a.e = i; [...g.children].forEach(b => b.classList.toggle('acik', b === e.target)); bolCiz(); } }))); p.append(E('p', { className: 'say', textContent: 'Kesme yönünü ve yerini seç.' }), g, E('label', {}, 'Yer', E('input', { type: 'range', min: 2, max: 98, value: 50, oninput: e => { a.o = +e.target.value; bolCiz(); } })), E('label', { className: 'alan' }, E('span', { textContent: 'Geçme pimi' }), E('select', { onchange: e => { a.pim = +e.target.value; } }, ...[[0, 'Yok'], [3, '3 mm'], [4, '4 mm'], [5, '5 mm'], [6, '6 mm']].map(([v, t]) => new Option(t, v))))); }
    else { const i = E('input', { value: metin(a.deger), inputMode: 'decimal', ariaLabel: AD[a.tip] + ' ölçüsü' }); i.oninput = () => { const t = i.value.trim().replace(',', '.'); if (t && Number.isFinite(+t)) { a.bos = false; a.deger = +t; if (a.tip !== 'cek') son[a.tip] = a.deger; yenile(); } else a.bos = true; }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') onay(); if (e.key === 'Escape') kapat(false); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); a.bos = false; a.deger = yuv(a.deger + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 5 : .5)); if (a.tip !== 'cek') a.deger = Math.max(.1, a.deger); i.value = metin(a.deger); yenile(); } }; const bi = E('span', { className: 'birim' }, i); bi.dataset.b = 'mm'; p.append(E('p', { className: 'say' }), E('label', { className: 'alan' }, E('span', { textContent: { yuvarla: 'Yarıçap', pah: 'Pah', cek: 'Uzaklık', kabuk: 'Et kalınlığı' }[a.tip] }), bi)); if (HAZIR[a.tip]) p.append(E('div', { className: 'hizli' }, ...HAZIR[a.tip].map(v => { const b = E('button', { textContent: metin(v), title: `${metin(v)} mm`, onclick: () => { a.bos = false; a.deger = son[a.tip] = v; i.value = metin(v); yenile(); say(); } }); b.dataset.v = v; return b; }))); say(); }
    p.append(E('button', { className: 'ana', textContent: a.tip === 'bol' ? 'Böl' : 'Uygula', onclick: onay }), E('button', { textContent: 'Vazgeç', onclick: () => kapat(false) }));
  }
  function onay() { if (a?.bos) return durum('Ölçü alanına bir sayı yaz', 1); kapat(true); }
  function kapat(kabul) {
    if (!a) return; a.temizle?.(); const q = a, bol = q.tip === 'bol' && kabul; a = null; sil(); p.hidden = true; T.acik = true; G.boya(); if (bol) { a = null; bolUygula(q); } else if (kabul && q.is) S.isle(q.once); else if (q.id) { S.don(q.once); if (kabul && q.hata) durum(q.hata, 1); } else S.ciz(); bitti();
  }
  function gez(e) { if (!a || a.tip === 'bol' || a.surer) return; const u = a.tip === 'yuvarla' || a.tip === 'pah' ? kenarBul(e) : yuzSec(e); G.rn.domElement.style.cursor = u ? 'pointer' : 'crosshair'; ciz(u); }
  function bas(e) {
    if (!a) return false; if (a.tip === 'bol') return false; if (a.tip === 'yuzciz') { const u = yuzSec(e); kapat(false); yuzeCiz(u); return true; } const kenar = a.tip === 'yuvarla' || a.tip === 'pah', u = kenar ? kenarBul(e) : yuzSec(e); if (!u) return false;
    if (a.tip === 'cek') return cekBas(e, u); if (!a.id) kilitle(u.id); const d = a.d0;
    if (kenar) { const i = a.secim.findIndex(s => s.z === u.z); if (i >= 0) a.secim.splice(i, 1); else { u.yer = yerele(d, u.nokta); a.secim.push(u); } }
    else { const i = a.secim.findIndex(s => s.y.n.every((n, j) => Math.abs(n - u.y.n[j]) < .001) && Math.abs(V(...s.y.halka[0][0]).sub(V(...u.y.halka[0][0])).dot(V(...u.y.n))) < 2 * Math.abs(S.sayi(a.deger)) + .1); if (i >= 0) a.secim.splice(i, 1); else { u.yer = yerele(d, u.nokta, u.y.n); a.secim.push(u); } }
    yenile(); return true;
  }
  function cekBas(e, u) {
    if (a.is) { const o = a.once; S.isle(o); a.once = S.anlik(); a.secim = []; a.is = null; a.id = null; const y = yuzSec(e); if (!y) return true; u = y; }
    a.id = null; kilitle(u.id); u.yer = yerele(a.d0, u.nokta, u.y.n); a.secim = [u]; a.deger = 0; const n = V(...u.y.n), t0 = G.eksendeki(e, u.nokta, n) || 0, id = e.pointerId; a.surer = true; ciz(); let sira = 0, sonE = e; const o = a;
    const h = ev => { if (ev.pointerId !== id) return; sonE = ev; if (!sira) sira = requestAnimationFrame(() => { sira = 0; if (a !== o || !o.surer) return; const t = G.eksendeki(sonE, u.nokta, n); if (t == null) return; const k = adim() || .1, m = yuv(Math.round((t - t0) / k) * k); if (m !== a.deger) { a.deger = m; yenile(); durum(`${m > 0 ? 'Uzat' : 'Kısalt'} ${metin(Math.abs(m))} mm`); } }); };
    const son_ = () => { cancelAnimationFrame(sira); removeEventListener('pointermove', h); removeEventListener('pointerup', b); removeEventListener('pointercancel', c); o.surer = false; o.temizle = null; }, c = ev => { if (ev.pointerId === id) { son_(); if (a === o) kapat(false); } }, b = ev => { if (ev.pointerId !== id) return; son_(); if (a !== o) return; if (!a.deger) { a.deger = son.cek; yenile(); } const i = p.querySelector('input'); i.value = metin(a.deger); i.focus(); i.select(); };
    a.temizle = son_; addEventListener('pointermove', h); addEventListener('pointerup', b); addEventListener('pointercancel', c); return true;
  }
  // --- bölme
  function bolCiz() { sil(); const s = S.son.get(a.id); if (!s) return kapat(false); const { min, max } = s.olcu.kutu, i = a.e, c = min[i] + (max[i] - min[i]) * a.o / 100, j = (i + 1) % 3, k = (i + 2) % 3, q = [[min[j] - 5, min[k] - 5], [max[j] + 5, min[k] - 5], [max[j] + 5, max[k] + 5], [min[j] - 5, max[k] + 5]].map(([x, y]) => { const v = [0, 0, 0]; v[i] = c; v[j] = x; v[k] = y; return v; }); kalin(q.flatMap((v, n) => [v, q[(n + 1) % 4]]), SECIM, 3); const g = new THREE.BufferGeometry().setFromPoints([q[0], q[1], q[2], q[0], q[2], q[3]].map(v => V(...v))), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: SECIM, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 11; cizgiG.add(m); G.boya(); }
  function bolUygula(q) {
    const d = S.bul(q.id), b = S.son.get(q.id)?.olcu.kutu; if (!d || !b) return durum('Bölünecek parça artık yok', 1); let adet = 0; const dun = [0, 1, 2].map(i => (b.min[i] + b.max[i]) / 2); dun[q.e] = b.min[q.e] + (b.max[q.e] - b.min[q.e]) * q.o / 100; const nw = [0, 0, 0]; nw[q.e] = 1; const y = yerele(d, V(...dun), nw), e = [0, 1, 2].find(i => Math.abs(y.n[i]) > .9999); if (e === undefined) return durum('Döndürülmüş parça bu yönde bölünemiyor. Önce başka bir parçayla birleştir ya da dönüşü 90°\'nin katı yap', 1);
    const f = y.n[e] > 0, is = u => ({ t: 'kes', e, o: Math.round(y.o[e] * 1e5) / 1e3, ...(q.pim ? { pim: q.pim } : {}), ...(u ? { ust: true } : {}) }), A = { ...structuredClone(d), isl: [...(d.isl || []), is(!f)] }, B = yeniKimlik({ ...structuredClone(d), isl: [...(d.isl || []), is(f)] }); try { const m = K.tek(A, S.belge.deg).m; K.tek(B, S.belge.deg); if (q.pim) { const h = K.olcu(m).hacim, A0 = structuredClone(A); delete A0.isl.at(-1).pim; adet = Math.max(1, Math.min(2, Math.round((K.olcu(K.tek(A0, S.belge.deg).m).hacim - h) / (Math.PI * (q.pim / 2 + .15) ** 2 * 8)))); } } catch (h) { return durum(h.message, 1); }
    B.ad = adBul(d.ad); B.kon[q.e] = tasiDeger(B.kon[q.e], 6); S.degistir(() => { S.koy(A); S.belge.dugum.push(B); S.secili = new Set([A.id, B.id]); for (let i = 0; i < adet; i++) S.belge.dugum.push(yeniKimlik({ tur: 'silindir', ad: adBul('Pim'), p: { d: q.pim, z: 15, pah: .5 }, kon: [b.min[0] + 8 + i * (q.pim + 6), b.min[1] - 10, 0], don: [0, 0, 0], renk: '#8d97a0' })); }); durum(q.pim ? 'Bölündü. Pim yuvaları açıldı, ' + (adet > 1 ? 'iki pim' : 'bir pim') + ' eklendi' : 'İki parçaya bölündü');
  }
  // --- çakışma
  let cakG = null; const cakSil = () => { if (cakG) { G.ust.remove(cakG); G.birak(cakG); cakG = null; G.boya(); } };
  function cakisma() {
    cakSil(); const l = S.belge.dugum.filter(d => !d.gizli && d.islem !== 'delik' && S.son.get(d.id)?.m && (S.secili.size < 2 || S.secili.has(d.id))), b = []; if (l.length < 2) return durum('Çakışma için en az iki katı parça gerekir', 1); cakG = new THREE.Group();
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const A = S.son.get(l[i].id), B = S.son.get(l[j].id), p = A.olcu.kutu, q = B.olcu.kutu; if ([0, 1, 2].some(n => p.min[n] >= q.max[n] || p.max[n] <= q.min[n])) continue; const x = A.m.intersect(B.m), v = x.isEmpty() ? 0 : x.volume(); if (v > .01) { b.push(`${l[i].ad} ve ${l[j].ad}: ${metin(Math.round(v * 100) / 100)} mm³`); const { v: P, u } = K.ag(x), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(u, 1)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#e01e1e', depthTest: false, transparent: true, opacity: .75 })); m.renderOrder = 10; cakG.add(m); } x.delete(); }
    G.ust.add(cakG); G.boya(); if (!b.length) { cakSil(); return durum('Çakışan parça yok'); } durum(`${b.length} çakışma, kırmızıyla işaretli. ${b.slice(0, 2).join(' · ')}`, 1);
  }
  return { baslat, kapat, gez, bas, cakisma, cakSil, aktif: () => a?.tip };
}
