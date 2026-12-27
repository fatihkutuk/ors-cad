// Modelin üstündeki tutamaçlar: boyutlandırma, kaldırma, döndürme, ölçü çizgileri, hizalama noktaları, aynalama okları, cetvel.
// Kareler ve ok birer HTML öğesidir; yaylar, ölçü çizgileri ve açıölçer aynı katmandaki SVG'ye çizilir ve her karede yeniden izdüşürülür.
import { THREE, V } from './sahne.js';
import { aciToQ, qToAci, aynaBirlestir } from './agac.js';
import { boyutla, eksenDurumu, tasiDeger } from './boyut.js';
import { simge } from './simge.js';
import { temas, cevir, agBirles, SIRA, enYakin } from './yapis.js';
const yuv = v => Math.round(v * 1000) / 1000 || 0, yaz = v => String(Math.round(v * 100) / 100 || 0).replace('.', ','), mm = v => yaz(v) + ' mm', farkli = v => (v > 0 ? '+' : '') + yaz(v);
const EKSEN = ['x', 'y', 'z'], E3 = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)], NS = 'http://www.w3.org/2000/svg', OLCU = ['En', 'Boy', 'Yükseklik'], DON = ['Öne, arkaya yatır', 'Sağa, sola yatır', 'Döndür'];
const yol = (l, kapali) => 'M' + l.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L') + (kapali ? 'Z' : ''), sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
// Çizginin ucuna ok başı: a noktasından b'ye doğru
const okBasi = (a, b, N = 13, W = 8.5) => { const u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / u, y = (b[1] - a[1]) / u; return yol([[b[0] + x * 7, b[1] + y * 7], [b[0] - x * (N - 7) - y * W, b[1] - y * (N - 7) + x * W], [b[0] - x * (N - 7) + y * W, b[1] - y * (N - 7) - x * W]], true); };
const OK = '<svg width="32" height="72" viewBox="0 0 32 72" aria-hidden="true"><path d="M12 69V24H3L16 4l13 20h-9v45z"/></svg>';

export function tutamakKur({ S, G, K, kat, adim, durum, tercih = () => null }) {
  let kip = 'normal', capaId = null, surer = null, kayma = V(), olcum = [], acik = true, aktif = null, cz = null, guncel = [];
  const el = (cls, p, html = '', ek = {}) => { const e = Object.assign(document.createElement('div'), { className: cls, innerHTML: html, ...ek }); e.p = p; kat.append(e); return e; };
  const sv = (t, a = {}, ust = cz) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); ust.append(e); return e; };
  const iz = p => G.izdusum(p.clone().add(kayma)), izS = p => G.izdusum(p); // izS: sürüklemeyle birlikte kaymayan nokta
  const dizi = o => V(...o), kutuTopla = l => { const b = new THREE.Box3(); for (const id of l) { const s = S.son.get(id); if (s?.olcu) b.union(new THREE.Box3(dizi(s.olcu.kutu.min), dizi(s.olcu.kutu.max))); } return b; };
  const secim = () => [...S.secili].filter(id => S.son.get(id)?.olcu), acikSec = () => secim().filter(id => !S.bul(id).kilit);
  const cizgiler = new THREE.Group(); G.ust.add(cizgiler);
  const cizgi = (l, renk) => { const g = new THREE.BufferGeometry().setFromPoints(l), m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: renk, depthTest: false })); m.renderOrder = 9; cizgiler.add(m); };
  const cizgiSil = () => { G.birak(cizgiler); cizgiler.clear(); };

  // --- adlar: ilk kullanımlarda yazılı durur, iki kez kullanılınca yalnız fareyle üstüne gelince görünür
  const bilinen = k => +(tercih('tut-' + k) || 0), ogrenildi = k => { const n = bilinen(k); if (n < 2) tercih('tut-' + k, String(n + 1)); };
  function adKoy(e, anahtar, ad, yer) { const t = el('tt tad' + (anahtar && bilinen(anahtar) < 2 && !aktif ? ' yazili' : ''), yer, ad); e.addEventListener('pointerenter', () => { if (!surer) t.classList.add('ustte'); }); e.addEventListener('pointerleave', () => t.classList.remove('ustte')); return t; }

  // --- kurulum: seçim ya da kip değişince
  function kur() {
    kat.replaceChildren(); guncel = []; cz = document.createElementNS(NS, 'svg'); cz.setAttribute('aria-hidden', 'true'); kat.append(cz); cizgiSil(); G.boya(); olcumCiz(); if (!acik) return; const l = secim(); if (!l.length) { kip = kip === 'olc' ? kip : 'normal'; return; }
    if (kip === 'hizala' && l.length > 1) return hizalaKur(l); if (kip === 'aynala') return aynalaKur(l); if (kip === 'olc') return; kip = 'normal';
    const b = kutuTopla(l), kilit = l.some(id => S.bul(id).kilit), ust = V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z); if (!aktif) taban(b); if (kilit) { el('tt kilit', ust, simge('kilit', 16), { title: 'Kilitli. Sağdaki karttan aç' }); return; }
    if (l.length === 1) tekKur(l[0]); else cokKur(l, b); if (aktif) return;
    const ok = tut('tt yukselt', ust, 'Yukarı, aşağı taşı', e => yukselt(e, l), OK); ok.kay = [0, -62]; adKoy(ok, 'kaldir', 'Tabladan kaldır', ust).kay = [0, -112];
    if (Math.abs(b.min.z) > .01) { const z = etiketEl(ust, b.min.z, 'Tabladan yükseklik', v => S.degistir(() => tasi(l, V(0, 0, v - b.min.z)))); z.kay = [22, -74, 0]; z.classList.add('zet'); }
    for (const i of [2, 1, 0]) yayKur(l, b, i);
  }
  // Havadaki parçanın tabladaki izi. sutun: sürüklerken köşelerden inen çizgiler
  function taban(b, sutun) {
    const g = sv('g', { class: 'iz' }), a = sv('path', {}, g), c = sutun && sv('path', { class: 'inen' }, g); guncel.push(() => {
      const z = b.min.z + kayma.z; if (z < .05) { g.setAttribute('visibility', 'hidden'); return; } g.setAttribute('visibility', 'visible'); const k = [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.max.x, b.max.y], [b.min.x, b.max.y]].map(([x, y]) => [izS(V(x, y, 0)), izS(V(x, y, z))]); a.setAttribute('d', yol(k.map(q => q[0]), true)); c?.setAttribute('d', k.map(q => yol(q)).join(''));
    });
  }
  function tut(cls, p, baslik, bas, html = '') { const e = el(cls, p, html, { title: baslik }); basla(e, bas); return e; }
  const basla = (e, bas) => e.addEventListener('pointerdown', ev => { if (ev.button) return; ev.preventDefault(); ev.stopPropagation(); bas(ev); });
  function etiketEl(p, v, ad, uygula) {
    const e = el('tt etiket', p, '', { title: `${ad}: tıkla ve yaz` }); e.textContent = mm(v); e.v = v;
    e.addEventListener('pointerdown', ev => ev.stopPropagation());
    e.onclick = () => { if (e.querySelector('input')) return; const i = Object.assign(document.createElement('input'), { value: yaz(v), ariaLabel: ad }); e.replaceChildren(i); i.focus(); i.select(); let bitti = false; const son = kabul => { if (bitti) return; bitti = true; if (kabul && i.value.trim() && i.value !== yaz(v)) { try { uygula(S.sayi(i.value)); } catch (h) { durum(h.message, 1); kur(); } } else kur(); }; i.onkeydown = k => { k.stopPropagation(); if (k.key === 'Enter') son(true); if (k.key === 'Escape') son(false); }; i.onblur = () => son(true); };
    return e;
  }
  // Ölçü çizgisi: kenardan dışarı kaydırılmış çizgi, uzatmaları ve üstünde sayısı. uclar() her karede [a, b, dışarı yönü] verir
  function olcuCiz(uclar, et, ana, dik) {
    const g = sv('g', { class: 'olcuC' + (ana ? ' ana' : '') }), u = sv('path', { class: 'uz' }, g), c = sv('path', {}, g), n = [0, 1].map(() => sv('circle', { r: ana ? 4 : 2.5 }, g)); et.p = () => et.yer || [0, 0, 2];
    guncel.push(() => { const [a, b, d] = uclar(), k = d.clone().multiplyScalar(G.pxmm(a.clone().lerp(b, .5)) * (dik ? 34 : 42)), A = iz(a), B = iz(b), A1 = iz(a.clone().add(k)), B1 = iz(b.clone().add(k)), var_ = Math.hypot(A1[0] - B1[0], A1[1] - B1[1]) > 18 && A1[2] < 1 && B1[2] < 1;
      g.setAttribute('visibility', var_ ? 'visible' : 'hidden'); et.yer = [(A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2, var_ || ana ? 0 : 2]; if (dik) et.kay = [9, 0, 0]; if (!var_) return; u.setAttribute('d', yol([A, A1]) + yol([B, B1])); c.setAttribute('d', yol([A1, B1])); [A1, B1].forEach((q, i) => { n[i].setAttribute('cx', q[0]); n[i].setAttribute('cy', q[1]); }); });
  }
  // Yerel kutunun noktalarını dünyaya taşıyan işlev
  function yerel(id) { const s = S.son.get(id), q = new THREE.Quaternion(...aciToQ(s.deger.don)), k = dizi(s.deger.kon); return { s, q, k, w: (x, y, z) => V(x, y, z).applyQuaternion(q).add(k), eks: i => E3[i].clone().applyQuaternion(q), ters: p => p.clone().sub(k).applyQuaternion(q.clone().invert()) }; }
  // Kameraya bakan yan yüzler. Üstten bakışta hiçbiri görünmez, o zaman hepsi sayılır
  const bakan = (p, a, c) => { const o = [[p.x < a[0], p.x > c[0]], [p.y < a[1], p.y > c[1]]]; return o.flat().some(Boolean) ? o : [[true, true], [true, true]]; };
  function tekKur(id) {
    const d = S.bul(id), { s, w, eks, ters } = yerel(id), { min: a, max: c } = s.yk, dr = [0, 1, 2].map(i => eksenDurumu(d, i)), or = [0, 1, 2].map(i => (a[i] + c[i]) / 2), uy = (i, v) => S.degistir(() => S.koy(boyutla(K, S.belge.deg, S.deg, d, [0, 1, 2].map(j => j === i ? v : null))));
    const B = [0, 1, 2].map(i => c[i] - a[i]), bk = () => bakan(ters(G.kam.position), a, c), su = (...y) => !aktif || y.every((v, i) => v === aktif.yon[i]), kos = (x, y) => [x < 0 ? a[0] : c[0], y < 0 ? a[1] : c[1], a[2]];
    if (dr[0] && dr[1]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) if (su(x, y, 0)) { const e = tut('tt kose' + (aktif ? ' tutulan' : ''), w(...kos(x, y)), 'Boyutlandır. Shift: oranı koru, Alt: ortadan', e => boyutBasla(e, id, [x, y, 0])); e.gor = () => { const o = bk(); return aktif || o[0][x > 0 ? 1 : 0] || o[1][y > 0 ? 1 : 0]; }; if (!aktif) { const t = adKoy(e, null, 'En ve boy', w(...kos(x, y))); t.kay = [0, 30]; } }
    if (!aktif && dr[0] && dr[1] && bilinen('boyut') < 2) { const t = el('tt tad yazili', () => { let en = null; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = iz(w(...kos(x, y))); if (!en || q[1] > en[1]) en = q; } return en; }, 'En ve boy'); t.kay = [0, 46]; }
    for (const i of [0, 1]) if (dr[i]) for (const y of [-1, 1]) { const yon = i ? [0, y, 0] : [y, 0, 0]; if (!su(...yon)) continue; const j = 1 - i, uc = [-1, 1].map(q => w(...(i ? kos(q, y) : kos(y, q)))), o = [...or]; o[2] = a[2]; o[i] = y < 0 ? a[i] : c[i]; const e = tut('tt kenar' + (aktif ? ' tutulan' : ''), w(...o), OLCU[i], e => boyutBasla(e, id, yon), '<i></i>'); e.cubuk = uc; e.gor = () => aktif || bk()[i][y > 0 ? 1 : 0]; if (!aktif) adKoy(e, null, OLCU[i], w(...o)).kay = [0, 28]; }
    if (dr[2] && su(0, 0, 1)) { const p = w(or[0], or[1], c[2]), e = tut('tt kose tepe' + (aktif ? ' tutulan' : ''), p, 'Yükseklik', e => boyutBasla(e, id, [0, 0, 1])); if (!aktif) adKoy(e, 'yukseklik', 'Yükseklik', p).kay = [-18, 0, 1]; }
    for (const i of [0, 1, 2]) {
      if (aktif && !aktif.yon[i]) continue; const e = dr[i] && !aktif ? etiketEl(null, B[i], OLCU[i], v => uy(i, v)) : el('tt etiket ' + (aktif ? 'ana' : 'sabit'), null, mm(B[i]) + (aktif ? `<small>${farkli(B[i] - aktif.B0[i])} mm</small>` : ''), { title: 'Bu ölçü sağdaki karttan değişir' });
      if (i === 2) olcuCiz(() => { const sag = V(1, 0, 0).applyQuaternion(G.kam.quaternion); let en = null; for (const [x, y] of [[a[0], a[1]], [c[0], a[1]], [c[0], c[1]], [a[0], c[1]]]) { const p = w(x, y, or[2]), q = iz(p)[0]; if (!en || q > en.q) en = { q, x, y }; } return [w(en.x, en.y, a[2]), w(en.x, en.y, c[2]), sag]; }, e, !!aktif, true);
      else olcuCiz(() => { const j = 1 - i, P = v => { const o = [...or]; o[2] = a[2]; o[j] = v; return o; }, on = w(...P(a[j])).distanceTo(G.kam.position) < w(...P(c[j])).distanceTo(G.kam.position), o = P(on ? a[j] : c[j]), p = [...o], r = [...o]; p[i] = a[i]; r[i] = c[i]; return [w(...p), w(...r), eks(j).multiplyScalar(on ? -1 : 1)]; }, e, !!aktif);
    }
    if (aktif?.eski) { const p = sv('path', { class: 'eskiK' }); guncel.push(() => p.setAttribute('d', aktif ? aktif.eski.map(q => yol(q.map(izS))).join('') : '')); }
  }
  function cokKur(l, b) { const a = b.min.toArray(), c = b.max.toArray(); for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = V(x ? c[0] : a[0], y ? c[1] : a[1], a[2]), e = tut('tt kose', p, 'Birlikte büyüt', e => cokluBoyut(e, l, b, [x, y])); e.gor = () => { const o = bakan(G.kam.position, a, c); return o[0][x] || o[1][y]; }; adKoy(e, null, 'Birlikte büyüt', p).kay = [0, 30]; } }

  // --- döndürme yayları. Tabladaki yay solda, ötekiler parçanın üstünde ve arkasında durur
  function halka(b, i, bosluk) { const m = b.getCenter(V()), o = b.getSize(V()).multiplyScalar(.5), j = (i + 1) % 3, k = (i + 2) % 3; if (i === 2) m.z = b.min.z; const R = Math.hypot(o.getComponent(j), o.getComponent(k)) + bosluk * G.pxmm(m); return { m, R, p: t => m.clone().addScaledVector(E3[j], Math.cos(t) * R).addScaledVector(E3[k], Math.sin(t) * R) }; }
  function yayKur(l, b, i) {
    const g = sv('g', { class: 'yay' }), hl = sv('path', { class: 'hl' }, g), vur = sv('path', { class: 'vur' }, g), hale = sv('path', { class: 'hale' }, g), hu = sv('path', { class: 'hale' }, g), c = sv('path', { class: 'cz' + (i === 2 ? ' kalin' : '') }, g), uc = sv('path', { class: 'uc' }, g); sv('title', {}, g).textContent = DON[i] + '. Shift: 1 derece adım'; let yer = [0, 0, 2]; const ad = adKoy(g, i === 2 ? 'don' : null, DON[i], () => yer);
    basla(vur, e => dondurBasla(e, l, i, b)); guncel.push(() => {
      const h = halka(b, i, i === 2 ? 52 : 44), bak = G.kam.position.clone().sub(h.m).normalize(), gor = Math.abs(bak.dot(E3[i])) > .13; g.setAttribute('visibility', gor ? 'visible' : 'hidden'); if (!gor) { yer = [0, 0, 2]; return; }
      let t0; if (i === 2) { let en = null; for (const [x, y] of [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.max.x, b.max.y], [b.min.x, b.max.y]]) { const q = G.izdusum(V(x, y, b.min.z))[0]; if (!en || q < en.q) en = { q, t: Math.atan2(y - h.m.y, x - h.m.x) }; } t0 = en.t; }
      else { const z = bak.z < -.05 ? -1 : 1, y = bak.getComponent(1 - i) > 0 ? -1 : 1; t0 = i ? Math.atan2(y * .68, z * .82) : Math.atan2(z * .82, y * .68); }
      const r = sinirla((i === 2 ? 110 : 130) * G.pxmm(h.m) / h.R, .3, 1.15) / 2, n = Array.from({ length: 17 }, (_, q) => iz(h.p(t0 + (q / 8 - 1) * r))), D = yol(n), U = okBasi(n[3], n[0]) + okBasi(n[13], n[16]), O = iz(h.m), M = n[8], L = Math.hypot(M[0] - O[0], M[1] - O[1]) || 1, x = (M[0] - O[0]) / L;
      for (const q of [vur, hale, c]) q.setAttribute('d', D); hu.setAttribute('d', U); uc.setAttribute('d', U); hl.setAttribute('d', yol(Array.from({ length: 72 }, (_, q) => iz(h.p(q * Math.PI / 36))), true)); yer = M; ad.kay = Math.abs(x) < .3 ? [0, (M[1] - O[1]) / L * 26] : [x * 20, (M[1] - O[1]) / L * 14, x < 0 ? 1 : 0];
    });
  }

  // --- yerleştirme: her karede
  function yerles() {
    if (!kat.childElementCount) return; for (const f of guncel) f(); const W = kat.clientWidth, H = kat.clientHeight;
    for (const e of kat.children) {
      if (e === cz || !e.p) continue; let [x, y, z] = typeof e.p === 'function' ? e.p() : iz(e.p); if (e.gor && !e.gor()) z = 2; if (e.itme) { const [mx, my] = iz(e.disa); const L = Math.hypot(x - mx, y - my) || 1; x += (x - mx) / L * e.itme; y += (y - my) / L * e.itme; }
      if (e.cubuk) { const [A, B] = e.cubuk.map(iz), dx = B[0] - A[0], dy = B[1] - A[1]; e.firstChild.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`; if (Math.hypot(dx, dy) < 56 && !aktif) z = 2; }
      const hz = e.kay?.[2] === 1 ? '-100%' : e.kay?.[2] === 0 ? '0' : '-50%'; if (e.kay) { x += e.kay[0]; y += e.kay[1]; } e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${hz},-50%)`; e.style.visibility = z < 1 && x > -40 && y > -40 && x < W + 40 && y < H + 40 ? '' : 'hidden';
    }
  }

  // --- ortak sürükleme
  function surukle(e, hareket, bitir) {
    const id = e.pointerId, r0 = [e.clientX, e.clientY]; let oldu = false, son = e, sira = 0; surer = true; document.body.classList.add('surukluyor');
    const h = ev => { if (ev.pointerId !== id) return; if (!oldu && Math.hypot(ev.clientX - r0[0], ev.clientY - r0[1]) < 3) return; oldu = true; son = ev; if (!sira) sira = requestAnimationFrame(() => { sira = 0; if (surer) hareket(son); }); };
    const kapat = iptal => { cancelAnimationFrame(sira); if (sira && !iptal) hareket(son); surer = null; document.body.classList.remove('surukluyor'); removeEventListener('pointermove', h); removeEventListener('pointerup', u); removeEventListener('pointercancel', c); removeEventListener('keydown', k, true); bitir(oldu && !iptal); };
    const u = ev => ev.pointerId === id && kapat(false), c = ev => ev.pointerId === id && kapat(true), k = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); kapat(true); } };
    addEventListener('pointermove', h); addEventListener('pointerup', u); addEventListener('pointercancel', c); addEventListener('keydown', k, true);
  }
  const yalniz = (...cls) => { for (const e of kat.children) if (e !== cz && !cls.some(c => e.classList.contains(c))) e.classList.add('gizli'); for (const e of cz.children) e.classList.add('gizli'); };
  const kes = v => { const a = adim(); return a ? Math.round(v / a) * a : v; };

  function boyutBasla(e, id, yon) {
    const d0 = structuredClone(S.bul(id)), { s, w, eks } = yerel(id), a = s.yk.min, c = s.yk.max, B0 = [0, 1, 2].map(i => c[i] - a[i]), p0 = w(...[0, 1, 2].map(i => yon[i] < 0 ? a[i] : yon[i] > 0 ? c[i] : i === 2 ? a[2] : (a[i] + c[i]) / 2)), ey = [0, 1, 2].filter(i => yon[i]), once = S.anlik();
    const oku = ev => { if (ey.length === 1) { const t = G.eksendeki(ev, p0, eks(ey[0])); return t == null ? null : [0, 1, 2].map(i => i === ey[0] ? t : 0); } const q = G.duzlem(ev, eks(2), p0); if (!q) return null; q.sub(p0); return [0, 1, 2].map(i => q.dot(eks(i))); };
    const b0 = oku(e) || [0, 0, 0]; let son = null; const eski = ey.filter(i => i < 2).map(i => { const o = [0, 1].map(() => [0, 0, a[2]]), v = yon[i] < 0 ? a[i] : c[i]; o[0][i] = o[1][i] = v; o[0][1 - i] = a[1 - i]; o[1][1 - i] = c[1 - i]; return o.map(q => w(...q)); });
    surukle(e, ev => {
      const o = oku(ev); if (!o) return; const orta = ev.altKey, h = [null, null, null]; for (const i of ey) h[i] = Math.max(adim() || .1, kes(B0[i] + (o[i] - b0[i]) * yon[i] * (orta ? 2 : 1)));
      if (ev.shiftKey) { const j = ey.reduce((x, y) => Math.abs(h[x] / B0[x] - 1) > Math.abs(h[y] / B0[y] - 1) ? x : y), k = h[j] / B0[j]; for (const i of [0, 1, 2]) if (eksenDurumu(d0, i)) h[i] = B0[i] * k; }
      else if (ey.length === 2) { const P = S.parca(d0.tur)?.boy; if (P && P[0] && P[0] === P[1]) { const j = Math.abs(h[0] - B0[0]) > Math.abs(h[1] - B0[1]) ? 0 : 1; h[1 - j] = null; } }
      const imza = h.join(); if (imza === son) return; son = imza; aktif = { yon, B0, eski };
      try { S.koy(boyutla(K, S.belge.deg, S.deg, d0, h, [0, 1, 2].map(i => orta && i < 2 ? 0 : yon[i] ? -yon[i] : i === 2 ? -1 : 0))); S.hafif([id]); durum(ey.map(i => `${'XYZ'[i]} ${yaz(S.son.get(id).yk.max[i] - S.son.get(id).yk.min[i])} mm`).join('  ')); kur(); } catch (x) { durum(x.message, 1); }
    }, ok => { aktif = null; if (!ok) S.don(once); else { ogrenildi(yon[2] ? 'yukseklik' : 'boyut'); S.isle(once); } });
  }
  function cokluBoyut(e, l, b, [x, y]) {
    const capa = V(x ? b.min.x : b.max.x, y ? b.min.y : b.max.y, b.min.z), p0 = V(x ? b.max.x : b.min.x, y ? b.max.y : b.min.y, b.min.z), L = p0.distanceTo(capa), once = S.anlik(), d0 = l.map(id => structuredClone(S.bul(id))), yon = p0.clone().sub(capa).normalize();
    surukle(e, ev => { const q = G.duzlem(ev, E3[2], p0); if (!q) return; const k = Math.max(.05, Math.round(q.sub(capa).dot(yon) / L * 100) / 100), D = S.deg; try { for (const d of d0) { const n = structuredClone(d), s = v => S.sayi(v ?? 1, D); n.olcek = Array.isArray(n.olcek) ? n.olcek.map(v => yuv(s(v) * k)) : Math.round(s(n.olcek) * k * 1e6) / 1e6; n.kon = [0, 1, 2].map(i => yuv(capa.getComponent(i) + (S.sayi(d.kon?.[i] ?? 0, D) - capa.getComponent(i)) * k)); S.koy(n); } S.hafif(l); durum(`Ölçek %${Math.round(k * 100)}`); kur(); } catch (h) { durum(h.message, 1); } }, ok => ok ? S.isle(once) : S.don(once));
  }
  const tasi = (l, v) => { for (const id of l) { const d = S.bul(id); d.kon = [0, 1, 2].map(i => tasiDeger(d.kon?.[i] ?? 0, v.getComponent(i))); } };
  const onizleTasi = (l, v) => { kayma.copy(v); const m = new THREE.Matrix4().makeTranslation(v); l.forEach(id => G.onizle(id, m)); };
  function yukselt(e, l) {
    const b = kutuTopla(l), p0 = V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z), t0 = G.eksendeki(e, p0, E3[2]) || 0, v = V(), Y = yapisKur(l); yalniz('yukselt'); taban(b, true); const et = el('tt etiket ana', p0, mm(b.min.z)); et.kay = [24, -74, 0];
    surukle(e, ev => { const t = G.eksendeki(ev, p0, E3[2]); if (t == null) return; let z = kes(t - t0); cizgiSil(); const sz = Math.max(.6, Math.min(4, G.pxmm(p0) * 10)), y = ev.ctrlKey ? null : enYakin([{ f: -b.min.z - z }, ...Y.bak(2, v.set(0, 0, z), sz)], 0, sz); if (y) { z += y.f; if (y.tip) Y.ciz(y); } v.set(0, 0, z); onizleTasi(l, v); et.textContent = mm(b.min.z + z); durum(y ? (y.tip ? `${S.bul(y.id).ad} parçasına değiyor. Ctrl: yapışmadan taşı` : 'Tablaya oturdu') : `Tabladan yükseklik ${mm(b.min.z + z)}`); }, ok => { kayma.set(0, 0, 0); cizgiSil(); if (ok) { ogrenildi('kaldir'); S.degistir(() => tasi(l, v)); } else S.ciz(); });
  }

  // --- yapışma: taşınan katılar yakındaki katının gerçek yüzüne kendiliğinden değer. Kesiciler yapışmaz, Ctrl kapatır
  function yapisKur(l) {
    const agi = new Map(), al = id => { let a = agi.get(id); if (a === undefined) { const m = S.son.get(id)?.m; agi.set(id, a = m && m.numTri() < 60000 ? [K.ag(m)] : null); } return a; }, ekseni = (a, i) => a[i + 1] ||= cevir(a[0], i);
    const kati = id => { const d = S.bul(id); return d && !d.gizli && d.islem !== 'delik'; }, ben = l.filter(kati).map(al), A = ben.length && ben.every(Boolean) ? [agBirles(ben.map(a => a[0]))] : null, b = kutuTopla(l), komsu = A ? [...S.son.keys()].filter(id => !l.includes(id) && S.son.get(id).olcu && kati(id)) : [];
    const bak = (i, h, sinir, uygun) => { const c = [], s = SIRA[i], g = j => h.getComponent(j); for (const id of komsu) { if (uygun && !uygun(id)) continue; const k = S.son.get(id).olcu.kutu; if ([0, 1, 2].some(j => { const e = j === i ? -sinir : .01; return b.min.getComponent(j) + g(j) > k.max[j] - e || b.max.getComponent(j) + g(j) < k.min[j] + e; })) continue; const a = al(id); if (!a) continue;
      for (const t of temas(ekseni(A, i), ekseni(a, i), s.map(g), sinir)) { const q = t.tip === 'ust' ? k.max[i] - b.min.getComponent(i) - g(i) : k.min[i] - b.max.getComponent(i) - g(i); if (Math.abs(q - t.f) < .05) t.f = q; c.push({ ...t, i, id }); } } return c; };
    const ciz = t => { const s = SIRA[t.i], [x0, y0, x1, y1] = t.r, n = (x, y) => { const q = V(); q.setComponent(s[0], x); q.setComponent(s[1], y); q.setComponent(s[2], t.z); return q; }, k = [n(x0, y0), n(x1, y0), n(x1, y1), n(x0, y1)]; cizgi(k.flatMap((q, j) => [q, k[(j + 1) % 4]]), '#1f9d55'); };
    return { bak, ciz, bas: A ? new Set(bak(2, V(), 1e9).map(t => t.id)) : new Set(), var: !!A };
  }

  // --- gövdeden taşıma, akıllı kılavuzlarla
  function govdeBasla(e, vurus) {
    let l = acikSec(); if (!l.length) return; let kaynak = null; const once = S.anlik(), eskiSec = [...S.secili]; const p0 = vurus.nokta.clone();
    if (e.altKey) { kaynak = l; }
    const b = kutuTopla(l), h = V(), dg = [...S.son].filter(([id, s]) => s.olcu && !S.secili.has(id) && !S.bul(id)?.gizli).map(([, s]) => s.olcu.kutu);
    let Y = null, oturuyor = false; yalniz(); let ilk = true, et = null; const etKur = () => { yalniz(); et = el('tt etiket ana', V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z), ''); et.kay = [0, -26]; };
    surukle(e, ev => {
      if (ilk) { ilk = false; if (kaynak) { S.cogaltYerinde(); l = acikSec(); } etKur(); Y = yapisKur(l); oturuyor = Y.var && (Math.abs(b.min.z) < .01 || Y.bak(2, V(), .1).some(t => t.tip === 'ust' && Math.abs(t.f) < .01)); }
      const q = G.duzlem(ev, E3[2], p0); if (!q || q.distanceTo(p0) > 3000) return; h.copy(q.sub(p0)); h.z = 0; if (ev.shiftKey) { if (Math.abs(h.x) > Math.abs(h.y)) h.y = 0; else h.x = 0; } h.x = kes(h.x); h.y = kes(h.y);
      cizgiSil(); const es = G.pxmm(p0) * 7, degen = []; if (!ev.ctrlKey) for (const i of [0, 1]) {
        if (ev.shiftKey && !h.getComponent(i)) continue; const y = Y.var && enYakin(Y.bak(i, h, es * 1.6), 0, Math.min(6, es * 1.6)); if (y) { h.setComponent(i, h.getComponent(i) + y.f); degen.push(y); continue; } const kn = [b.min.getComponent(i), (b.min.getComponent(i) + b.max.getComponent(i)) / 2, b.max.getComponent(i)].map(v => v + h.getComponent(i)); let en = null;
        for (const k of dg) { const o = [k.min[i], (k.min[i] + k.max[i]) / 2, k.max[i]]; for (const [m, n] of [[1, 1], [0, 0], [2, 2], [0, 2], [2, 0]]) { const f = o[n] - kn[m]; if (Math.abs(f) < es && (!en || Math.abs(f) < Math.abs(en.f) - .001)) en = { f, v: o[n], k }; } }
        if (en) { h.setComponent(i, h.getComponent(i) + en.f); en.i = i; const j = 1 - i, u = [Math.min(en.k.min[j], b.min.getComponent(j) + h.getComponent(j)) - 6, Math.max(en.k.max[j], b.max.getComponent(j) + h.getComponent(j)) + 6], z = .1; cizgi(i ? [V(u[0], en.v, z), V(u[1], en.v, z)] : [V(en.v, u[0], z), V(en.v, u[1], z)], '#e0368c'); }
      }
      // Yeni bir parçanın üstüne gelince azıcık yukarıda ya da aşağıda kaldıysa yüzüne oturur. Baştan üst üste duranlara dokunmaz: bırakılan boşluk bozulmasın
      if (!ev.ctrlKey && Y.var) { const sz = Math.min(3, es), c = Y.bak(2, h, sz, id => !Y.bas.has(id)).filter(t => t.tip === 'ust'), y = enYakin(c, 0, sz); if (y) { h.z = y.f; degen.push(y); } else if (oturuyor && b.min.z > .01 && b.min.z < sz && !Y.bak(2, h, .1).some(t => t.tip === 'ust' && Math.abs(t.f) < .01)) h.z = -b.min.z; }
      for (const y of degen) Y.ciz(y);
      onizleTasi(l, h); et.textContent = `X ${farkli(h.x)}   Y ${farkli(h.y)}${h.z ? `   Z ${farkli(h.z)}` : ''} mm`; durum(degen.length ? `${S.bul(degen[0].id).ad} parçasına değiyor. Ctrl: yapışmadan taşı` : et.textContent);
    }, ok => { kayma.set(0, 0, 0); cizgiSil(); if (kaynak && !ilk) { if (ok) { tasi(l, h); S.isle(once); } else { S.sonCogalt = null; S.don(once); S.secili = new Set(eskiSec); S.ciz(); return; } } else if (ok && h.length() > 1e-6) S.degistir(() => tasi(l, h)); else S.ciz(); S.birakildi(l); });
  }

  // --- döndürme
  function dondurBasla(e, l, i, b) {
    const m = b.getCenter(V()), h = halka(b, i, 34), n = E3[i], bak = G.kam.position.clone().sub(h.m).normalize(), yatik = Math.abs(bak.dot(n)) < .12, [mx, my] = G.izdusum(h.m), r = G.rn.domElement.getBoundingClientRect(), u = E3[(i + 1) % 3], v = E3[(i + 2) % 3], yn = Math.sign(bak.dot(n)) || 1;
    const aci = ev => { const q = yatik ? null : G.duzlem(ev, n, h.m); if (!q) return -Math.atan2(ev.clientY - r.top - my, ev.clientX - r.left - mx) * yn; q.sub(h.m); return Math.atan2(q.dot(v), q.dot(u)); };
    const a0 = aci(e), once = {}; l.forEach(id => { const s = S.son.get(id); once[id] = { q: new THREE.Quaternion(...aciToQ(s.deger.don)), k: dizi(s.deger.kon) }; }); let A = 0; yalniz();
    const g = sv('g', { class: 'aciolcer' }), cember = sv('path', { class: 'cember' }, g), cent = sv('path', { class: 'cent' }, g), dilim = sv('path', { class: 'dilim' }, g), top = sv('circle', { r: 10 }, g), et = el('tt etiket ana', () => { const q = izS(h.p(a0 + A * Math.PI / 180)), L = Math.hypot(q[0] - mx, q[1] - my) || 1; return [q[0] + (q[0] - mx) / L * 44, q[1] + (q[1] - my) / L * 30, q[2]]; }, '0°');
    guncel.push(() => { const c = q => izS(h.p(q)); cember.setAttribute('d', yol(Array.from({ length: 96 }, (_, q) => c(q * Math.PI / 48)), true)); cent.setAttribute('d', Array.from({ length: 72 }, (_, q) => { const t = a0 + q * Math.PI / 36, p = h.p(t), y = p.clone().sub(h.m).multiplyScalar(q % 3 ? .035 : .075); return yol([izS(p), izS(p.clone().add(y))]); }).join('')); const s = A * Math.PI / 180, N = Math.max(2, Math.ceil(Math.abs(A) / 4)); dilim.setAttribute('d', yol([izS(h.m), ...Array.from({ length: N + 1 }, (_, q) => c(a0 + s * q / N))], true)); const q = c(a0 + s); top.setAttribute('cx', q[0]); top.setAttribute('cy', q[1]); }); G.boya();
    surukle(e, ev => { let f = (aci(ev) - a0) * 180 / Math.PI; f = ((f + 540) % 360) - 180; const k = ev.shiftKey ? 1 : 15; A = Math.round(f / k) * k || 0;
      const q = new THREE.Quaternion().setFromAxisAngle(n, A * Math.PI / 180), mt = new THREE.Matrix4().makeTranslation(m).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(m.clone().negate())); l.forEach(id => G.onizle(id, mt)); et.textContent = `${A}°`; G.boya(); durum(`${DON[i]}: ${A}° (Shift: 1° adım)`); },
    ok => { if (ok && A) { ogrenildi('don'); S.degistir(() => { const q = new THREE.Quaternion().setFromAxisAngle(n, A * Math.PI / 180); for (const id of l) { const d = S.bul(id), o = once[id]; d.don = qToAci(q.clone().multiply(o.q).toArray()).map(yuv); const k = o.k.clone().sub(m).applyQuaternion(q).add(m).sub(o.k); d.kon = [0, 1, 2].map(j => tasiDeger(d.kon?.[j] ?? 0, k.getComponent(j))); } }); } else S.ciz(); });
  }

  // --- hizalama
  function hizalaKur(l) {
    const ref = capaId && S.secili.has(capaId) ? kutuTopla([capaId]) : kutuTopla(l), b = kutuTopla(l), al = (q, i, n) => n === 1 ? (q.min.getComponent(i) + q.max.getComponent(i)) / 2 : n ? q.max.getComponent(i) : q.min.getComponent(i);
    const fark = (i, n) => l.filter(id => id !== capaId && !S.bul(id).kilit).map(id => { const v = V(); v.setComponent(i, al(ref, i, n) - al(kutuTopla([id]), i, n)); return [id, v]; });
    const g = G.pxmm(b.getCenter(V())) * 30, P = [n => V(al(ref, 0, n), b.min.y - g, 0), n => V(b.max.x + g, al(ref, 1, n), 0), n => V(b.min.x - g * .7, b.max.y + g * .7, al(ref, 2, n))], ad = [['Sola', 'Ortaya', 'Sağa'], ['Öne', 'Ortaya', 'Arkaya'], ['Alta', 'Ortaya', 'Üste']];
    P.forEach((f, i) => [0, 1, 2].forEach(n => { const e = el('tt nokta', f(n), '', { title: `${ad[i][n]} hizala` }), geri = () => { l.forEach(id => G.onizle(id, new THREE.Matrix4())); }; if (fark(i, n).every(([, v]) => v.length() < .001)) e.classList.add('tamam');
      e.onpointerenter = () => { fark(i, n).forEach(([id, v]) => G.onizle(id, new THREE.Matrix4().makeTranslation(v))); durum(`${ad[i][n]} hizala`); }; e.onpointerleave = geri; e.onpointerdown = ev => ev.stopPropagation(); e.onclick = () => { const q = fark(i, n); S.degistir(() => q.forEach(([id, v]) => tasi([id], v))); }; }));
    durum(capaId ? `${S.bul(capaId).ad} yerinde kalır, ötekiler ona hizalanır` : 'Bir noktaya tıkla. Sabit kalacak parçayı seçmek için parçaya tıkla');
  }
  // --- aynalama
  function aynalaKur(l) {
    const b = kutuTopla(l), m = b.getCenter(V());
    [['x', V(b.max.x, m.y, b.min.z), '⟷'], ['y', V(m.x, b.min.y, b.min.z), '⟷'], ['z', V(b.min.x, b.min.y, m.z), '↕']].forEach(([a, p, ok], i) => { const e = el('tt ayna', p, `${ok} ${a.toUpperCase()}`, { title: `${a.toUpperCase()} ekseninde aynala` }); e.disa = m; e.itme = 34; e.onpointerdown = ev => ev.stopPropagation(); e.onclick = () => S.degistir(() => aynala(l, a, m.getComponent(i))); });
    durum('Yönü seç');
  }
  function aynala(l, a, c) { const i = EKSEN.indexOf(a); for (const id of l) { const d = S.bul(id), s = S.son.get(id), y = aynaBirlestir(aciToQ(s.deger.don), d.ayna, a); d.don = qToAci(y.q).map(yuv); d.ayna = y.ayna; if (!d.ayna) delete d.ayna; d.kon = [0, 1, 2].map(j => tasiDeger(d.kon?.[j] ?? 0, j === i ? 2 * (c - s.deger.kon[i]) : 0)); } }

  // --- cetvel
  function olcTikla(e) { const q = G.vur(e); let p = q?.nokta || G.duzlem(e, E3[2], V()); if (!p) return; if (q) { let en = 11; const [fx, fy] = G.izdusum(p); for (const k of q.ucgen) { const [x, y] = G.izdusum(k), u = Math.hypot(x - fx, y - fy); if (u < en) { en = u; p = k; } } } if (olcum.length === 2) olcum = []; olcum.push(p.clone()); durum(olcum.length === 1 ? 'İkinci noktaya tıkla' : `Uzaklık ${yaz(olcum[0].distanceTo(olcum[1]))} mm`); kur(); }
  function olcumCiz() { if (!olcum.length) return; for (const p of olcum) el('tt olcun', p); if (olcum.length === 2) { const [a, b] = olcum, m = a.clone().add(b).multiplyScalar(.5); cizgi([a, b], '#e0368c'); const f = b.clone().sub(a); el('tt etiket olcu', m, `${yaz(f.length())} mm<small>X ${yaz(Math.abs(f.x))} · Y ${yaz(Math.abs(f.y))} · Z ${yaz(Math.abs(f.z))}</small>`); } }

  G.sonra.push(yerles);
  return { kur, yerles, govdeBasla, olcTikla, kutuTopla, tasi, aynala, get kip() { return kip; }, set kip(k) { if (kip === 'olc' && k !== 'olc') olcum = []; kip = k; capaId = null; kur(); }, capa(id) { capaId = capaId === id ? null : id; kur(); }, get surer() { return !!surer; }, set acik(v) { acik = v; kur(); } };
}
