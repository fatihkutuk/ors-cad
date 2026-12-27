import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { cekirdekKur } from './cekirdek.js';
import { PARCALAR } from './parcalar.js';
import { stl, obj, ucmf } from './disa.js';
import { eskizKur } from './eskiz.js';

const $ = s => document.querySelector(s), TABLA = [220, 220, 250], RENKLER = ['#d9793f', '#4f7f96', '#7c9a5b', '#b5964a', '#8a6f9e', '#5f8f86', '#b3605c'];
const wasm = await Module({ locateFile: () => wasmUrl }); wasm.setup(); const K = cekirdekKur(wasm);
let belge = { ad: 'Adsız parça', dugum: [], deg: [] }, secili = new Set(), gecmis = [], gelecek = [], sayac = 1, son = new Map(), cikinti = false, kesit = false;
const kopya = x => structuredClone(x), bul = id => belge.dugum.find(d => d.id === id);

// --- sahne
const tuval = $('#tuval'), rn = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, preserveDrawingBuffer: true }); rn.setPixelRatio(Math.min(devicePixelRatio, 2)); rn.localClippingEnabled = true; rn.shadowMap.enabled = true;
const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#dfe2e1'); const kam = new THREE.PerspectiveCamera(38, 1, 1, 4000); kam.up.set(0, 0, 1); kam.position.set(110, -150, 110);
const orb = new OrbitControls(kam, tuval); orb.target.set(0, 0, 10); orb.enableDamping = true; orb.dampingFactor = .15;
sahne.add(new THREE.HemisphereLight('#ffffff', '#8f9698', 1.9)); const gun = new THREE.DirectionalLight('#fff4e6', 2.3); gun.position.set(90, -120, 190); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); Object.assign(gun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, far: 600 }); gun.shadow.bias = -.0005; sahne.add(gun);
const tabla = new THREE.Mesh(new THREE.PlaneGeometry(TABLA[0], TABLA[1]), new THREE.MeshStandardMaterial({ color: '#eceeec', roughness: .95 })); tabla.position.z = -.06; tabla.receiveShadow = true; sahne.add(tabla);
const izgara = new THREE.GridHelper(220, 22, '#8b9598', '#c5cac9'); izgara.rotation.x = Math.PI / 2; izgara.position.z = -.03; sahne.add(izgara);
const parcalar = new THREE.Group(); sahne.add(parcalar); const kesitD = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const tut = new THREE.Object3D(); sahne.add(tut); const giz = new TransformControls(kam, tuval); giz.setSize(.8); giz.setTranslationSnap(1); giz.setRotationSnap(Math.PI / 12); sahne.add(giz.getHelper());
let ilk = null;
giz.addEventListener('dragging-changed', e => { orb.enabled = !e.value; if (e.value) { ilk = { p: tut.position.clone(), q: tut.quaternion.clone(), d: [...secili].map(id => [id, kopya(bul(id))]) }; kaydetGecmis(); } else { ilk = null; guncelle(); } });
giz.addEventListener('objectChange', () => { if (!ilk) return; const dp = tut.position.clone().sub(ilk.p), dq = tut.quaternion.clone().multiply(ilk.q.clone().invert());
  for (const [id, e] of ilk.d) { const d = bul(id), c = son.get(id)?.deger; if (!c) continue;
    if (giz.mode === 'translate') d.kon = c.kon.map((v, i) => yuv(v + dp.getComponent(i)));
    else { const m = new THREE.Quaternion().setFromEuler(new THREE.Euler(...c.don.map(a => a * Math.PI / 180), 'ZYX')).premultiply(dq), u = new THREE.Euler().setFromQuaternion(m, 'ZYX'); d.don = [u.x, u.y, u.z].map(a => yuv(a * 180 / Math.PI)); const k = new THREE.Vector3(...c.kon).sub(ilk.p).applyQuaternion(dq).add(ilk.p); d.kon = k.toArray().map(yuv); } }
  guncelle(true); });
const yuv = v => Math.round(v * 1000) / 1000 || 0;

function agYap(g, d, delik) {
  let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(g.v, 3)); geo.setIndex(new THREE.BufferAttribute(g.u, 1)); const kenar = new THREE.EdgesGeometry(geo, 28); geo = toCreasedNormals(geo, .5);
  const ck = cikinti && !delik; if (ck) { const p = geo.attributes.position, r = new Float32Array(p.count * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), t = new THREE.Color(d.renk), k = new THREE.Color('#d0230f'); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const n = b.cross(c).normalize(), z = Math.min(p.getZ(i), p.getZ(i + 1), p.getZ(i + 2)), q = n.z < -.7072 && z > .15 ? k : t; for (let j = 0; j < 3; j++) r.set([q.r, q.g, q.b], (i + j) * 3); } geo.setAttribute('color', new THREE.BufferAttribute(r, 3)); }
  const mt = new THREE.MeshStandardMaterial({ color: ck ? '#fff' : delik ? '#7d878b' : d.renk, vertexColors: ck, roughness: .62, metalness: .05, transparent: delik, opacity: delik ? .38 : 1, depthWrite: !delik, side: kesit ? THREE.DoubleSide : THREE.FrontSide, clippingPlanes: kesit ? [kesitD] : [], clipShadows: true });
  const m = new THREE.Mesh(geo, mt); m.castShadow = !delik; m.receiveShadow = !delik; m.userData.id = d.id; m.add(new THREE.LineSegments(kenar, new THREE.LineBasicMaterial({ color: secili.has(d.id) ? '#c64f17' : '#2b3236', transparent: true, opacity: kenar.attributes.position.count > 9000 ? .05 : secili.has(d.id) ? 1 : .42, clippingPlanes: kesit ? [kesitD] : [] }))); return m;
}
const birak = o => o.traverse(c => { c.geometry?.dispose(); c.material?.dispose(); });

// --- hesap
let degerler = {};
const sayi = (v, y = 0) => { try { return K.degiskenler([{ ad: '_', ifade: String(v ?? y) }], degerler)._; } catch { return y; } };
function guncelle(hizli) {
  let r; try { r = K.kur(belge.dugum, belge.deg); degerler = r.deg; durum(''); } catch (e) { durum('Değişken hatası: ' + e.message, 1); degCiz(); return; }
  for (const o of [...parcalar.children]) { parcalar.remove(o); birak(o); } son.clear();
  const coz = v => K.degiskenler([...belge.deg, { ad: '__v', ifade: String(v ?? 0) }]).__v;
  for (const s of r.sonuc) { const d = bul(s.id); if (s.hata) { son.set(d.id, { hata: s.hata }); continue; } const olcu = K.olcu(s.m); son.set(d.id, { m: s.m, olcu, deger: { kon: [0, 1, 2].map(i => coz(d.kon?.[i])), don: [0, 1, 2].map(i => coz(d.don?.[i])) } }); if (!d.gizli) parcalar.add(agYap(K.ag(s.m), d, d.islem === 'delik')); }
  const h = r.sonuc.find(s => s.hata); if (h) durum(`${bul(h.id).ad}: ${h.hata}`, 1);
  gizmo(); etiket(); if (!hizli) { agacCiz(); ozellikCiz(); degCiz(); baskiCiz(); sakla(); } else konumYaz();
}
function gizmo() { const l = [...secili].filter(id => son.get(id)?.deger); if (!l.length) { giz.detach(); return; } if (!ilk) { const o = new THREE.Vector3(); l.forEach(id => o.add(new THREE.Vector3(...son.get(id).deger.kon))); tut.position.copy(o.divideScalar(l.length)); tut.quaternion.identity(); } giz.attach(tut); }
function durum(t, kotu) { const d = $('#durum'); d.textContent = t; d.classList.toggle('kotu', !!kotu); }
function kaydetGecmis() { gecmis.push(JSON.stringify(belge)); if (gecmis.length > 100) gecmis.shift(); gelecek = []; }
const degistir = f => { kaydetGecmis(); f(); guncelle(); };
function gerial(a, b) { if (!a.length) return; b.push(JSON.stringify(belge)); belge = JSON.parse(a.pop()); secili = new Set([...secili].filter(bul)); $('#belgeAd').value = belge.ad; guncelle(); }
function sakla() { try { localStorage.setItem('ors-belge', JSON.stringify(belge)); } catch { /* depolama kapalı olabilir */ } }

// --- etiketler
function etiket() { const k = $('#etiketler'); k.replaceChildren(); if (secili.size !== 1 || ilk) return; const s = son.get([...secili][0]); if (!s?.olcu) return; const { min: a, max: b } = s.olcu.kutu, B = s.olcu.boyut; for (const [p, v] of [[[(a[0] + b[0]) / 2, a[1] - 3, a[2]], B[0]], [[b[0] + 3, (a[1] + b[1]) / 2, a[2]], B[1]], [[b[0] + 2, a[1] - 2, (a[2] + b[2]) / 2], B[2]]]) { const e = document.createElement('span'); e.textContent = v.toFixed(1).replace('.', ','); e.p = new THREE.Vector3(...p); k.append(e); } etiketKonum(); }
function etiketKonum() { const w = tuval.clientWidth, h = tuval.clientHeight; for (const e of $('#etiketler').children) { const p = e.p.clone().project(kam); e.style.left = (p.x + 1) / 2 * w + 'px'; e.style.top = (1 - p.y) / 2 * h + 'px'; } }

// --- paneller
const E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
function sec(id, coklu) { if (!coklu) secili = new Set(id ? [id] : []); else if (secili.has(id)) secili.delete(id); else secili.add(id); guncelle(); }
function agacCiz() { const u = $('#agac'); u.replaceChildren(); if (!belge.dugum.length) u.append(E('p', { className: 'bosluk', textContent: 'Soldan bir parça seçerek başla.' }));
  for (const d of belge.dugum) { const li = E('li', { className: [secili.has(d.id) && 'sec', son.get(d.id)?.hata && 'hata'].filter(Boolean).join(' ') }, Object.assign(E('span', { className: 'renk' }), {}), E('span', { className: 'ad', textContent: d.ad + (d.islem === 'delik' ? ' (delik)' : '') }), E('button', { textContent: d.gizli ? 'göster' : 'gizle', onclick: e => { e.stopPropagation(); degistir(() => d.gizli = !d.gizli); } })); li.firstChild.style.background = d.islem === 'delik' ? 'repeating-linear-gradient(45deg,#7d878b 0 3px,#dfe2e1 3px 6px)' : d.renk; li.onclick = e => sec(d.id, e.shiftKey || e.ctrlKey); u.append(li); } }
function girdi(v, yaz, ek = {}) { const i = E('input', { value: String(v).replace('.', '.'), ...ek }); i.onchange = () => yaz(i.value.trim()); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); }; return i; }
const deger = s => /^-?\d+([.,]\d+)?$/.test(s) ? parseFloat(s.replace(',', '.')) : s;
function konumYaz() { const d = bul([...secili][0]); if (!d || secili.size !== 1) return; document.querySelectorAll('[data-kon]').forEach(i => i.value = d.kon[i.dataset.kon]); document.querySelectorAll('[data-don]').forEach(i => i.value = d.don[i.dataset.don]); }
function ozellikCiz() {
  const k = $('#ozellik'); k.replaceChildren(E('h2', { textContent: 'Özellikler' })); if (secili.size !== 1) { k.append(E('p', { className: 'bosluk', textContent: secili.size ? `${secili.size} parça seçili. Birleştir ile tek parça yapabilirsin.` : 'Seçili parça yok.' })); return; }
  const d = bul([...secili][0]), h = son.get(d.id)?.hata; const satir = (ad, g) => { const l = E('label', { className: 'alan' }, E('span', { textContent: ad }), g); k.append(l); };
  satir('Ad', girdi(d.ad, v => degistir(() => d.ad = v || d.ad)));
  const alan = (ad, a) => { const v = d.p?.[ad] ?? a.v, y = n => degistir(() => { d.p = { ...d.p, [ad]: n }; });
    if (typeof a.v === 'boolean') satir(a.e, E('input', { type: 'checkbox', checked: !!v, onchange: e => y(e.target.checked) }));
    else if (a.sec) { const s = E('select', { onchange: e => y(+e.target.value || e.target.value) }, ...a.sec.map(q => E('option', { value: typeof q === 'object' ? q[0] : q, textContent: typeof q === 'object' ? q[1] : 'M' + q }))); s.value = String(v); satir(a.e, s); }
    else satir(a.e, girdi(v, q => y(deger(q)), { className: h?.startsWith(a.e) ? 'kotu' : '' })); };
  if (PARCALAR[d.tur]) Object.entries(PARCALAR[d.tur].alan).forEach(([a, b]) => alan(a, b));
  if (d.tur === 'eskiz') { alan('mod', { e: 'İşlem', v: 'uzat', sec: [['uzat', 'Yükselt'], ['dondur', 'Döndür']] }); if (d.p?.mod === 'dondur') alan('aci', { e: 'Dönüş açısı', v: 360 }); else { alan('h', { e: 'Yükseklik', v: 10 }); alan('burgu', { e: 'Burgu açısı', v: 0 }); alan('incel', { e: 'Üst ölçek', v: 1 }); } alan('yuv', { e: 'Köşe yarıçapı', v: 0 }); }
  const uc = (ad, an) => k.append(E('div', { className: 'uclu' }, E('span', { textContent: ad }), ...[0, 1, 2].map(i => { const g = girdi(d[an]?.[i] ?? 0, v => degistir(() => { d[an] = [...(d[an] || [0, 0, 0])]; d[an][i] = deger(v || '0'); }), { ariaLabel: `${ad} ${'XYZ'[i]}` }); g.dataset[an] = i; return g; })));
  uc('Konum', 'kon'); uc('Dönüş', 'don'); satir('Ölçek', girdi(d.olcek ?? 1, v => degistir(() => d.olcek = deger(v || '1'))));
  if (d.islem !== 'delik') satir('Renk', E('input', { type: 'color', value: d.renk, onchange: e => degistir(() => d.renk = e.target.value) }));
  if (h) k.append(E('p', { className: 'hataY', textContent: h }));
  k.append(E('div', { className: 'sira' }, E('button', { textContent: 'Tablaya indir', onclick: tablayaIndir }), E('button', { textContent: 'Çoğalt', onclick: cogalt }), E('button', { textContent: 'Dizi', onclick: dizi }), E('button', { textContent: 'Aynala', onclick: () => degistir(() => d.ayna = d.ayna ? undefined : 'x') }), ...(d.tur === 'eskiz' ? [E('button', { textContent: 'Eskizi düzenle', onclick: () => eskizle(d) })] : []), E('button', { textContent: 'Sil', onclick: sil })));
}
function degCiz() { const k = $('#degisken'); k.replaceChildren(); if (!belge.deg.length) k.append(E('p', { className: 'bosluk', textContent: 'Ölçüleri isimle bağla: genislik = 60' })); belge.deg.forEach((d, i) => k.append(E('div', { className: 'deg' }, girdi(d.ad, v => { if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(v)) return durum('Değişken adı harfle başlamalı, boşluk içermemeli', 1); if (belge.deg.some((x, j) => j !== i && x.ad === v)) return durum(`${v} zaten var`, 1); degistir(() => d.ad = v); }, { ariaLabel: 'Ad' }), girdi(d.ifade, v => degistir(() => d.ifade = v), { ariaLabel: 'Değer' }), E('output', { textContent: degerler[d.ad] !== undefined ? '= ' + yuv(degerler[d.ad]) : '?' }), E('button', { textContent: '×', ariaLabel: 'Sil', onclick: () => degistir(() => belge.deg.splice(i, 1)) })))); }

// --- baskı
const katilar = () => belge.dugum.filter(d => !d.gizli && d.islem !== 'delik' && son.get(d.id)?.m);
function baskiCiz() {
  const k = $('#baski'); k.replaceChildren(); const l = katilar(); if (!l.length) { k.append(E('p', { className: 'bosluk', textContent: 'Basılacak katı yok.' })); return; }
  const { m, sil: s } = K.birlesim(l.map(d => son.get(d.id).m)), o = K.olcu(m), g = K.ag(m); let ust = 0, taban = 0; for (let i = 0; i < g.u.length; i += 3) { const [a, b, c] = [0, 1, 2].map(j => g.v.subarray(g.u[i + j] * 3, g.u[i + j] * 3 + 3)), n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], L = Math.hypot(...n); if (n[2] / L < -.7072) { if (Math.max(a[2], b[2], c[2]) - o.kutu.min[2] < .02) taban += L / 2; else ust += L / 2; } } const ad = m.decompose(), adet = ad.length; ad.forEach(x => x.delete()); if (s) m.delete();
  const gr = (Math.min(o.hacim, o.alan * .8 + o.hacim * .2) * 1.24 / 1000), sat = (a, b) => [E('dt', { textContent: a }), E('dd', { textContent: b })], y = (n, b = 1) => n.toFixed(b).replace('.', ',');
  k.append(E('dl', {}, ...sat('Boyut', o.boyut.map(v => y(v)).join(' × ') + ' mm'), ...sat('Katı hacim', y(o.hacim / 1000) + ' cm³'), ...sat('PLA, yaklaşık', y(gr) + ' g'), ...sat('Ayrı gövde', adet)));
  const p = (t, c) => k.append(E('p', { className: c, textContent: t })); p('Yüzey kapalı, dilimlenebilir.', 'iyi');
  if (o.boyut.some((v, i) => v > TABLA[i])) p(`Tablaya sığmıyor (${TABLA.join(' × ')} mm).`, 'kotuY'); if (o.kutu.min[2] < -.02) p('Parça tablanın altına giriyor.', 'kotuY'); else if (o.kutu.min[2] > .05) p('Parça havada duruyor. "Tablaya indir" kullan.', 'kotuY');
  if (taban < 20) p('Tablaya değen alan çok az, parça devrilebilir.', 'uyar'); if (ust > 15) p(`Desteksiz çıkıntı: ${y(ust / 100)} cm². "Çıkıntı" ile gör.`, 'uyar'); if (l.some(d => belge.dugum.some(q => q.islem === 'delik' && !q.gizli))) p('Birleştirilmemiş delik var, çıktıya yansımaz.', 'uyar');
}
function indir(v, ad) { const a = E('a', { href: URL.createObjectURL(new Blob([v])), download: ad }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
// Dosya adı sade ASCII: Türkçe harfler bazı sistemlerde ve yazıcı ekranlarında bozuluyor.
const dosyaAd = () => belge.ad.trim().replace(/[ıİşŞğĞüÜöÖçÇ]/g, c => 'iIsSgGuUoOcC'['ıİşŞğĞüÜöÖçÇ'.indexOf(c)]).replace(/[^\w. -]/g, '').replace(/\s+/g, '-') || 'parca';
function disa(t) { const l = katilar(); if (!l.length) return durum('İndirilecek katı yok', 1); if (t === '3mf') indir(ucmf(l.map(d => ({ ad: d.ad, ...K.ag(son.get(d.id).m) }))), dosyaAd() + '.3mf'); else { const { m, sil: s } = K.birlesim(l.map(d => son.get(d.id).m)); indir((t === 'stl' ? stl : obj)(K.ag(m)), `${dosyaAd()}.${t}`); if (s) m.delete(); } durum(`${dosyaAd()}.${t} indirildi`); }

// --- komutlar
const yeniId = () => `n${Date.now().toString(36)}${sayac++}`, ref = d => ({ ...d, id: yeniId(), cocuk: d.cocuk?.map(ref) });
function bosYer(d) { const r = K.kur([d], belge.deg).sonuc[0]; if (r.hata) return; const o = K.olcu(r.m), w = o.boyut[0], kutular = [...son.values()].filter(s => s.olcu).map(s => s.olcu.kutu); for (const x of [0, 1, -1, 2, -2, 3, -3]) for (const yy of [0, -1, 1, -2, 2]) { const X = x * 24, Y = yy * 24, a = [o.kutu.min[0] + X, o.kutu.min[1] + Y], b = [o.kutu.max[0] + X, o.kutu.max[1] + Y]; if (!kutular.some(q => a[0] < q.max[0] + 2 && b[0] > q.min[0] - 2 && a[1] < q.max[1] + 2 && b[1] > q.min[1] - 2)) { d.kon = [X, Y, 0]; return; } } d.kon = [w, 0, 0]; }
function ekle(tur, ek = {}) { const P = PARCALAR[tur], ad = P?.ad || 'Eskiz', n = belge.dugum.filter(d => d.tur === tur).length + 1, d = { id: yeniId(), tur, ad: n > 1 ? `${ad} ${n}` : ad, p: {}, kon: [0, 0, 0], don: [0, 0, 0], renk: RENKLER[belge.dugum.length % RENKLER.length], ...(P?.delik ? { islem: 'delik' } : {}), ...ek }; if (!P?.delik) bosYer(d); degistir(() => { belge.dugum.push(d); secili = new Set([d.id]); }); return d.id; }
function sil() { if (secili.size) degistir(() => { belge.dugum = belge.dugum.filter(d => !secili.has(d.id)); secili.clear(); }); }
function tablayaIndir() { degistir(() => { for (const id of secili) { const d = bul(id), s = son.get(id); if (s?.olcu) d.kon = [d.kon[0], d.kon[1], yuv(s.deger.kon[2] - s.olcu.kutu.min[2])]; } }); }
function cogalt() { degistir(() => { const y = [...secili].map(id => { const d = ref(kopya(bul(id))), s = son.get(id); d.ad += ' kopya'; if (s?.deger) d.kon = [yuv(s.deger.kon[0] + s.olcu.boyut[0] + 5), d.kon[1], d.kon[2]]; return d; }); belge.dugum.push(...y); secili = new Set(y.map(d => d.id)); }); }
function dizi() { const id = [...secili][0], s = son.get(id); if (!s?.deger) return; degistir(() => { const d = bul(id); for (let i = 1; i < 4; i++) { const y = ref(kopya(d)); y.ad = `${d.ad} ${i + 1}`; y.kon = [yuv(s.deger.kon[0] + i * (s.olcu.boyut[0] + 5)), d.kon[1], d.kon[2]]; belge.dugum.push(y); } }); }
function birlestir() { if (secili.size < 2) return durum('Birleştirmek için Shift ile en az iki parça seç', 1); const l = belge.dugum.filter(d => secili.has(d.id)); if (!l.some(d => d.islem !== 'delik')) return durum('Seçimde katı parça yok', 1); degistir(() => { const g = { id: yeniId(), tur: 'grup', ad: 'Parça', cocuk: l, kon: [0, 0, 0], don: [0, 0, 0], renk: l.find(d => d.islem !== 'delik').renk }; belge.dugum = belge.dugum.filter(d => !secili.has(d.id)); belge.dugum.push(g); secili = new Set([g.id]); }); }
function coz() { const g = [...secili].map(bul).filter(d => d.tur === 'grup'); if (!g.length) return durum('Çözülecek birleşik parça seçili değil', 1); degistir(() => { for (const d of g) { const s = son.get(d.id)?.deger, tasindi = !s || s.don.some(Boolean) || (d.olcek ?? 1) !== 1 || d.ayna; if (tasindi && s) { const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...s.don.map(a => a * Math.PI / 180), 'ZYX')), o = sayi(d.olcek, 1), r = K.kur(d.cocuk, belge.deg); void r; for (const c of d.cocuk) { const say = v => K.degiskenler([...belge.deg, { ad: '__v', ifade: String(v ?? 0) }]).__v, p = new THREE.Vector3(...[0, 1, 2].map(i => say(c.kon?.[i]))).multiplyScalar(o).applyQuaternion(Q).add(new THREE.Vector3(...s.kon)), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...[0, 1, 2].map(i => say(c.don?.[i]) * Math.PI / 180), 'ZYX')).premultiply(Q), u = new THREE.Euler().setFromQuaternion(q, 'ZYX'); c.kon = p.toArray().map(yuv); c.don = [u.x, u.y, u.z].map(a => yuv(a * 180 / Math.PI)); if (o !== 1) c.olcek = yuv(say(c.olcek ?? 1) * o); } } else if (s) for (const c of d.cocuk) c.kon = [0, 1, 2].map(i => s.kon[i] ? (typeof (c.kon?.[i] ?? 0) === 'number' ? yuv((c.kon?.[i] ?? 0) + s.kon[i]) : `(${c.kon[i]}) + ${s.kon[i]}`) : c.kon?.[i] ?? 0); belge.dugum = belge.dugum.filter(x => x !== d).concat(d.cocuk); } secili = new Set(g.flatMap(d => d.cocuk.map(c => c.id))); }); }
function delikYap() { if (secili.size) degistir(() => { for (const id of secili) { const d = bul(id); d.islem = d.islem === 'delik' ? undefined : 'delik'; } }); }
const eskizAc = eskizKur(); async function eskizle(d) { const e = await eskizAc(d?.eskiz); if (!e) return; if (d) degistir(() => d.eskiz = e); else ekle('eskiz', { eskiz: e, p: { h: 10 } }); }
function yukle(b) { if (!b || !Array.isArray(b.dugum)) throw new Error('Örs dosyası değil'); belge = { ad: String(b.ad || 'Adsız parça'), dugum: b.dugum, deg: Array.isArray(b.deg) ? b.deg : [] }; secili.clear(); $('#belgeAd').value = belge.ad; guncelle(); }
function bak(g) { const b = new THREE.Box3(); for (const s of son.values()) if (s.olcu) b.union(new THREE.Box3(new THREE.Vector3(...s.olcu.kutu.min), new THREE.Vector3(...s.olcu.kutu.max))); if (b.isEmpty()) b.set(new THREE.Vector3(-30, -30, 0), new THREE.Vector3(30, 30, 30)); const c = b.getCenter(new THREE.Vector3()), r = Math.max(b.getSize(new THREE.Vector3()).length(), 40) * 1.55; const y = { iso: [.55, -.75, .5], ust: [0, -.001, 1], on: [0, -1, .001], sag: [1, 0, .001] }[g]; orb.target.copy(c); kam.position.copy(c).add(new THREE.Vector3(...y).normalize().multiplyScalar(r)); }

// --- olaylar
$('#yeni').onclick = () => { if (belge.dugum.length) kaydetGecmis(); yukle({ dugum: [] }); durum('Yeni belge. Eskisi "Geri al" ile döner.'); };
$('#kaydet').onclick = () => { indir(JSON.stringify({ surum: 1, ...belge }, null, 1), dosyaAd() + '.ors'); durum('Kaydedildi'); }; $('#ac').onclick = () => $('#dosya').click(); $('#dosya').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const y = JSON.stringify(belge); try { const b = JSON.parse(await f.text()); kaydetGecmis(); yukle(b); bak('iso'); } catch (h) { belge = JSON.parse(y); durum('Dosya açılamadı: ' + h.message, 1); } };
$('#geri').onclick = () => gerial(gecmis, gelecek); $('#ileri').onclick = () => gerial(gelecek, gecmis); $('#belgeAd').onchange = e => degistir(() => belge.ad = e.target.value); $('#belgeAd').onkeydown = e => e.stopPropagation();
const mod = m => { giz.setMode(m); $('#mTasi').classList.toggle('acik', m === 'translate'); $('#mDon').classList.toggle('acik', m === 'rotate'); }; $('#mTasi').onclick = () => mod('translate'); $('#mDon').onclick = () => mod('rotate');
$('#bGrup').onclick = birlestir; $('#bCoz').onclick = coz; $('#bDelik').onclick = delikYap; $('#eskizAc').onclick = () => eskizle(); $('#xStl').onclick = () => disa('stl'); $('#x3mf').onclick = () => disa('3mf'); $('#xObj').onclick = () => disa('obj'); $('#degEkle').onclick = () => { let n = 1; while (belge.deg.some(d => d.ad === 'olcu' + n)) n++; degistir(() => belge.deg.push({ ad: 'olcu' + n, ifade: '20' })); };
$('#gorunum').onclick = e => { if (e.target.dataset.g) bak(e.target.dataset.g); }; const kesitAyar = () => { const l = [...son.values()].filter(s => s.olcu).map(s => s.olcu.kutu), a = Math.min(...l.map(q => q.min[1]), 0), b = Math.max(...l.map(q => q.max[1]), 0); kesitD.constant = -(a + (b - a) * $('#kesit').value / 100); }; $('#kesit').oninput = kesitAyar; $('#kesitAc').onclick = e => { kesit = !kesit; e.target.classList.toggle('acik', kesit); $('#kesit').hidden = !kesit; kesitAyar(); guncelle(); }; $('#cikintiAc').onclick = e => { cikinti = !cikinti; e.target.classList.toggle('acik', cikinti); guncelle(); };
let bas = null; const isin = new THREE.Raycaster(); tuval.addEventListener('pointerdown', e => { bas = giz.dragging || giz.axis ? null : [e.clientX, e.clientY]; }); tuval.addEventListener('pointerup', e => { if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 4 || e.button) return; const r = tuval.getBoundingClientRect(); isin.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kam); const v = isin.intersectObjects(parcalar.children, false).filter(q => !kesit || kesitD.distanceToPoint(q.point) >= 0)[0]; if (v) sec(v.object.userData.id, e.shiftKey || e.ctrlKey); else if (secili.size && !e.shiftKey) sec(null); });
addEventListener('keydown', e => { if (e.target.closest('input,select,dialog')) return; const c = e.ctrlKey || e.metaKey, t = e.key.toLocaleLowerCase('en'); const k = c ? { z: () => e.shiftKey ? gerial(gelecek, gecmis) : gerial(gecmis, gelecek), y: () => gerial(gelecek, gecmis), g: () => e.shiftKey ? coz() : birlestir(), d: cogalt, s: () => $('#kaydet').click(), a: () => { secili = new Set(belge.dugum.map(d => d.id)); guncelle(); } }[t] : { delete: sil, backspace: sil, g: () => mod('translate'), r: () => mod('rotate'), h: delikYap, d: tablayaIndir, escape: () => sec(null) }[t]; if (k) { e.preventDefault(); k(); } });
new ResizeObserver(() => { const w = $('#sahne').clientWidth, h = $('#sahne').clientHeight; rn.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }).observe($('#sahne'));
rn.setAnimationLoop(() => { orb.update(); etiketKonum(); rn.render(sahne, kam); });

// --- palet küçük resimleri: her parçanın kendisi çizilir
(function palet() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(112, 100); const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(28, 1.12, .1, 2000); c.up.set(0, 0, 1); s.add(new THREE.HemisphereLight('#fff', '#7d878b', 2.2)); const l = new THREE.DirectionalLight('#fff', 2.6); l.position.set(3, -4, 6); s.add(l); const g = {};
  for (const [t, P] of Object.entries(PARCALAR)) { const q = K.kur([{ id: 'p', tur: t }]).sonuc[0]; if (q.hata) { console.error(t, q.hata); continue; } const m = agYap(K.ag(q.m), { id: 'p', renk: '#c98a62' }, false), o = K.olcu(q.m), M = new THREE.Vector3(...[0, 1, 2].map(i => (o.kutu.min[i] + o.kutu.max[i]) / 2)); s.add(m); c.position.copy(M).add(new THREE.Vector3(.6, -.85, .62).normalize().multiplyScalar(Math.hypot(...o.boyut) * 2.15)); c.lookAt(M); r.render(s, c); (g[P.grup] ??= E('div')).append(E('button', { title: P.ad, onclick: () => ekle(t) }, E('img', { src: r.domElement.toDataURL(), alt: '' }), P.ad)); s.remove(m); birak(m); }
  for (const [a, d] of Object.entries(g)) $('#palet').append(E('h2', { textContent: a }), d); r.dispose();
})();
let eski; try { eski = JSON.parse(localStorage.getItem('ors-belge')); } catch { eski = null; } try { if (eski?.dugum) yukle(eski); else guncelle(); } catch { yukle({ dugum: [] }); } bak('iso');
window.ors = { ekle, sec, birlestir, coz, bak, get belge() { return belge; }, degistir, yukle, son, secili: () => secili };
