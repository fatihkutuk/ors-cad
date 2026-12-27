// Modelin üstündeki tutamaçlar: boyutlandırma, yükseltme, döndürme, ölçü etiketleri, hizalama noktaları, aynalama okları, cetvel.
import { THREE, V, SECIM } from './sahne.js';
import { aciToQ, qToAci, aynaBirlestir } from './agac.js';
import { boyutla, eksenDurumu, tasiDeger } from './boyut.js';
import { simge } from './simge.js';
const yuv = v => Math.round(v * 1000) / 1000 || 0, yaz = v => String(Math.round(v * 100) / 100).replace('.', ',');
const EKSEN = ['x', 'y', 'z'], E3 = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];

export function tutamakKur({ S, G, K, kat, adim, durum }) {
  let kip = 'normal', capaId = null, surer = null, kayma = V(), olcum = [], acik = true;
  const el = (cls, p, html = '', ek = {}) => { const e = Object.assign(document.createElement('div'), { className: cls, innerHTML: html, ...ek }); e.p = p; kat.append(e); return e; };
  const dizi = o => V(...o), kutuTopla = l => { const b = new THREE.Box3(); for (const id of l) { const s = S.son.get(id); if (s?.olcu) b.union(new THREE.Box3(dizi(s.olcu.kutu.min), dizi(s.olcu.kutu.max))); } return b; };
  const secim = () => [...S.secili].filter(id => S.son.get(id)?.olcu), acikSec = () => secim().filter(id => !S.bul(id).kilit);
  const cizgiler = new THREE.Group(); G.ust.add(cizgiler);
  const cizgi = (l, renk, kesik) => { const g = new THREE.BufferGeometry().setFromPoints(l), m = new THREE.LineSegments(g, kesik ? new THREE.LineDashedMaterial({ color: renk, dashSize: 2, gapSize: 1.6, depthTest: false }) : new THREE.LineBasicMaterial({ color: renk, depthTest: false })); if (kesik) m.computeLineDistances(); m.renderOrder = 9; cizgiler.add(m); };
  const cizgiSil = () => { G.birak(cizgiler); cizgiler.clear(); };

  // --- kurulum: seçim ya da kip değişince
  function kur() {
    kat.replaceChildren(); cizgiSil(); G.boya(); olcumCiz(); if (!acik) return; const l = secim(); if (!l.length) { kip = kip === 'olc' ? kip : 'normal'; return; }
    if (kip === 'hizala' && l.length > 1) return hizalaKur(l); if (kip === 'aynala') return aynalaKur(l); if (kip === 'olc') return; kip = 'normal';
    const b = kutuTopla(l), kilit = l.some(id => S.bul(id).kilit); taban(b); if (kilit) { el('tt kilit', V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z), simge('kilit', 16)); return; }
    if (l.length === 1) tekKur(l[0]); else { for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) tut('tt kose', V(x ? b.max.x : b.min.x, y ? b.max.y : b.min.y, b.min.z), 'Birlikte büyüt', e => cokluBoyut(e, l, b, [x, y])); }
    const ust = tut('tt yukselt', V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z), 'Yukarı, aşağı taşı', e => yukselt(e, l)); ust.kay = [0, -34];
    if (b.min.z > .01 || b.min.z < -.01) { const z = etiketEl(V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z), b.min.z, 'Tablaya uzaklık', v => S.degistir(() => tasi(l, V(0, 0, v - b.min.z)))); z.kay = [44, -34]; z.classList.add('zet'); }
    const m = b.getCenter(V()), dondur = (p, i, ad) => { const e = tut('tt don', p, ad, ev => dondurBasla(ev, l, i, m), simge('don', 15)); e.disa = m; return e; };
    dondur(V(b.max.x, b.min.y, b.min.z), 2, 'Yatayda döndür').itme = 26; dondur(V(b.max.x, m.y, m.z), 0, 'X ekseninde döndür').itme = 30; dondur(V(m.x, b.max.y, m.z), 1, 'Y ekseninde döndür').itme = 30;
  }
  function taban(b) { if (b.min.z > .05) { const p = [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.max.x, b.max.y], [b.min.x, b.max.y]], o = []; p.forEach((q, i) => { const r = p[(i + 1) % 4]; o.push(V(...q, 0), V(...r, 0)); }); cizgi(o, SECIM, true); } }
  function tut(cls, p, baslik, bas, html = '') { const e = el(cls, p, html, { title: baslik }); e.addEventListener('pointerdown', ev => { if (ev.button) return; ev.preventDefault(); ev.stopPropagation(); bas(ev); }); return e; }
  function etiketEl(p, v, ad, uygula) {
    const e = el('tt etiket', p, '', { title: `${ad}: tıkla ve yaz` }); e.textContent = yaz(v); e.v = v;
    e.addEventListener('pointerdown', ev => ev.stopPropagation());
    e.onclick = () => { if (e.querySelector('input')) return; const i = Object.assign(document.createElement('input'), { value: yaz(v), ariaLabel: ad }); e.replaceChildren(i); i.focus(); i.select(); let bitti = false; const son = kabul => { if (bitti) return; bitti = true; if (kabul && i.value.trim() && i.value !== yaz(v)) { try { uygula(S.sayi(i.value)); } catch (h) { durum(h.message, 1); kur(); } } else kur(); }; i.onkeydown = k => { k.stopPropagation(); if (k.key === 'Enter') son(true); if (k.key === 'Escape') son(false); }; i.onblur = () => son(true); };
    return e;
  }
  // Yerel kutunun noktalarını dünyaya taşıyan işlev
  function yerel(id) { const s = S.son.get(id), q = new THREE.Quaternion(...aciToQ(s.deger.don)), k = dizi(s.deger.kon); return { s, q, k, w: (x, y, z) => V(x, y, z).applyQuaternion(q).add(k), eks: i => E3[i].clone().applyQuaternion(q) }; }
  function tekKur(id) {
    const d = S.bul(id), { s, w } = yerel(id), { min: a, max: c } = s.yk, dr = [0, 1, 2].map(i => eksenDurumu(d, i)), or = [0, 1, 2].map(i => (a[i] + c[i]) / 2), uy = (i, v) => S.degistir(() => S.koy(boyutla(K, S.belge.deg, S.deg, d, [0, 1, 2].map(j => j === i ? v : null))));
    const B = [0, 1, 2].map(i => c[i] - a[i]);
    if (dr[0] && dr[1]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tut('tt kose', w(x < 0 ? a[0] : c[0], y < 0 ? a[1] : c[1], a[2]), 'Boyutlandır (Shift: oranı koru, Alt: ortadan)', e => boyutBasla(e, id, [x, y, 0]));
    if (dr[0]) for (const x of [-1, 1]) tut('tt kenar', w(x < 0 ? a[0] : c[0], or[1], a[2]), 'Genişlik', e => boyutBasla(e, id, [x, 0, 0]));
    if (dr[1]) for (const y of [-1, 1]) tut('tt kenar', w(or[0], y < 0 ? a[1] : c[1], a[2]), 'Derinlik', e => boyutBasla(e, id, [0, y, 0]));
    if (dr[2]) tut('tt kose tepe', w(or[0], or[1], c[2]), 'Yükseklik', e => boyutBasla(e, id, [0, 0, 1]));
    const et = [[0, [[or[0], a[1], a[2]], [or[0], c[1], a[2]]]], [1, [[a[0], or[1], a[2]], [c[0], or[1], a[2]]]], [2, [[a[0], a[1], or[2]], [c[0], a[1], or[2]], [c[0], c[1], or[2]], [a[0], c[1], or[2]]]]];
    for (const [i, l] of et) { const e = dr[i] ? etiketEl(null, B[i], ['Genişlik (X)', 'Derinlik (Y)', 'Yükseklik (Z)'][i], v => uy(i, v)) : el('tt etiket sabit', null, yaz(B[i]), { title: 'Sağdaki ölçülerden değişir' }); e.aday = l.map(q => w(...q)); e.eksen = i; e.disa = w(...or); e.itme = 26; }
  }

  // --- yerleştirme: her karede
  function yerles() {
    if (!kat.childElementCount) return; const W = kat.clientWidth, H = kat.clientHeight;
    for (const e of kat.children) {
      let p = e.p; if (e.aday) { p = e.eksen === 2 ? e.aday.reduce((x, y) => G.izdusum(x)[0] > G.izdusum(y)[0] ? x : y) : e.aday.reduce((x, y) => x.distanceTo(G.kam.position) < y.distanceTo(G.kam.position) ? x : y); }
      if (!p) continue; let [x, y, z] = G.izdusum(p.clone().add(kayma)); if (e.itme) { const [mx, my] = G.izdusum(e.disa.clone().add(kayma)); const L = Math.hypot(x - mx, y - my) || 1; x += (x - mx) / L * e.itme; y += (y - my) / L * e.itme; }
      if (e.kay) { x += e.kay[0]; y += e.kay[1]; } e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; e.style.visibility = z < 1 && x > -40 && y > -40 && x < W + 40 && y < H + 40 ? '' : 'hidden';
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
  const yalniz = (...cls) => { for (const e of kat.children) if (!cls.some(c => e.classList.contains(c))) e.classList.add('gizli'); };
  const kes = v => { const a = adim(); return a ? Math.round(v / a) * a : v; };

  function boyutBasla(e, id, yon) {
    const d0 = structuredClone(S.bul(id)), { s, w, eks } = yerel(id), a = s.yk.min, c = s.yk.max, B0 = [0, 1, 2].map(i => c[i] - a[i]), p0 = w(...[0, 1, 2].map(i => yon[i] < 0 ? a[i] : yon[i] > 0 ? c[i] : i === 2 ? a[2] : (a[i] + c[i]) / 2)), ey = [0, 1, 2].filter(i => yon[i]), once = S.anlik();
    const oku = ev => { if (ey.length === 1) { const t = G.eksendeki(ev, p0, eks(ey[0])); return t == null ? null : [0, 1, 2].map(i => i === ey[0] ? t : 0); } const q = G.duzlem(ev, eks(2), p0); if (!q) return null; q.sub(p0); return [0, 1, 2].map(i => q.dot(eks(i))); };
    const b0 = oku(e) || [0, 0, 0]; let son = null;
    surukle(e, ev => {
      const o = oku(ev); if (!o) return; const orta = ev.altKey, h = [null, null, null]; for (const i of ey) h[i] = Math.max(adim() || .1, kes(B0[i] + (o[i] - b0[i]) * yon[i] * (orta ? 2 : 1)));
      if (ev.shiftKey) { const j = ey.reduce((x, y) => Math.abs(h[x] / B0[x] - 1) > Math.abs(h[y] / B0[y] - 1) ? x : y), k = h[j] / B0[j]; for (const i of [0, 1, 2]) if (eksenDurumu(d0, i)) h[i] = B0[i] * k; }
      else if (ey.length === 2) { const P = S.parca(d0.tur)?.boy; if (P && P[0] && P[0] === P[1]) { const j = Math.abs(h[0] - B0[0]) > Math.abs(h[1] - B0[1]) ? 0 : 1; h[1 - j] = null; } }
      const imza = h.join(); if (imza === son) return; son = imza;
      try { S.koy(boyutla(K, S.belge.deg, S.deg, d0, h, [0, 1, 2].map(i => orta && i < 2 ? 0 : yon[i] ? -yon[i] : i === 2 ? -1 : 0))); S.hafif([id]); durum(ey.map(i => `${'XYZ'[i]} ${yaz(S.son.get(id).yk.max[i] - S.son.get(id).yk.min[i])} mm`).join('  ')); kur(); } catch (x) { durum(x.message, 1); }
    }, ok => { if (!ok) S.don(once); else S.isle(once); });
  }
  function cokluBoyut(e, l, b, [x, y]) {
    const capa = V(x ? b.min.x : b.max.x, y ? b.min.y : b.max.y, b.min.z), p0 = V(x ? b.max.x : b.min.x, y ? b.max.y : b.min.y, b.min.z), L = p0.distanceTo(capa), once = S.anlik(), d0 = l.map(id => structuredClone(S.bul(id))), yon = p0.clone().sub(capa).normalize();
    surukle(e, ev => { const q = G.duzlem(ev, E3[2], p0); if (!q) return; const k = Math.max(.05, Math.round(q.sub(capa).dot(yon) / L * 100) / 100), D = S.deg; try { for (const d of d0) { const n = structuredClone(d), s = v => S.sayi(v ?? 1, D); n.olcek = Array.isArray(n.olcek) ? n.olcek.map(v => yuv(s(v) * k)) : Math.round(s(n.olcek) * k * 1e6) / 1e6; n.kon = [0, 1, 2].map(i => yuv(capa.getComponent(i) + (S.sayi(d.kon?.[i] ?? 0, D) - capa.getComponent(i)) * k)); S.koy(n); } S.hafif(l); durum(`Ölçek %${Math.round(k * 100)}`); kur(); } catch (h) { durum(h.message, 1); } }, ok => ok ? S.isle(once) : S.don(once));
  }
  const tasi = (l, v) => { for (const id of l) { const d = S.bul(id); d.kon = [0, 1, 2].map(i => tasiDeger(d.kon?.[i] ?? 0, v.getComponent(i))); } };
  const onizleTasi = (l, v) => { kayma.copy(v); const m = new THREE.Matrix4().makeTranslation(v); l.forEach(id => G.onizle(id, m)); };
  function yukselt(e, l) {
    const b = kutuTopla(l), p0 = V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z), t0 = G.eksendeki(e, p0, E3[2]) || 0, v = V(); yalniz('yukselt', 'zet');
    surukle(e, ev => { const t = G.eksendeki(ev, p0, E3[2]); if (t == null) return; let z = kes(t - t0); if (Math.abs(b.min.z + z) < Math.max(.6, (adim() || 1) * .6)) z = -b.min.z; v.set(0, 0, z); onizleTasi(l, v); durum(`Tablaya uzaklık ${yaz(b.min.z + z)} mm`); }, ok => { kayma.set(0, 0, 0); if (ok) S.degistir(() => tasi(l, v)); else S.ciz(); });
  }

  // --- gövdeden taşıma, akıllı kılavuzlarla
  function govdeBasla(e, vurus) {
    let l = acikSec(); if (!l.length) return; let kaynak = null; const once = S.anlik(), eskiSec = [...S.secili]; const p0 = vurus.nokta.clone();
    if (e.altKey) { kaynak = l; }
    const b = kutuTopla(l), h = V(), dg = [...S.son].filter(([id, s]) => s.olcu && !S.secili.has(id) && !S.bul(id)?.gizli).map(([, s]) => s.olcu.kutu);
    yalniz(); let basla = true;
    surukle(e, ev => {
      if (basla) { basla = false; if (kaynak) { S.cogaltYerinde(); l = acikSec(); yalniz(); } }
      const q = G.duzlem(ev, E3[2], p0); if (!q || q.distanceTo(p0) > 3000) return; h.copy(q.sub(p0)); h.z = 0; if (ev.shiftKey) { if (Math.abs(h.x) > Math.abs(h.y)) h.y = 0; else h.x = 0; } h.x = kes(h.x); h.y = kes(h.y);
      cizgiSil(); const es = G.pxmm(p0) * 7; if (!ev.ctrlKey) for (const i of [0, 1]) {
        if (ev.shiftKey && !h.getComponent(i)) continue; const kn = [b.min.getComponent(i), (b.min.getComponent(i) + b.max.getComponent(i)) / 2, b.max.getComponent(i)].map(v => v + h.getComponent(i)); let en = null;
        for (const k of dg) { const o = [k.min[i], (k.min[i] + k.max[i]) / 2, k.max[i]]; for (const [m, n] of [[1, 1], [0, 0], [2, 2], [0, 2], [2, 0]]) { const f = o[n] - kn[m]; if (Math.abs(f) < es && (!en || Math.abs(f) < Math.abs(en.f) - .001)) en = { f, v: o[n], k }; } }
        if (en) { h.setComponent(i, h.getComponent(i) + en.f); en.i = i; const j = 1 - i, u = [Math.min(en.k.min[j], b.min.getComponent(j) + h.getComponent(j)) - 6, Math.max(en.k.max[j], b.max.getComponent(j) + h.getComponent(j)) + 6], z = .1; cizgi(i ? [V(u[0], en.v, z), V(u[1], en.v, z)] : [V(en.v, u[0], z), V(en.v, u[1], z)], '#e0368c'); }
      }
      onizleTasi(l, h); durum(`X ${h.x >= 0 ? '+' : ''}${yaz(h.x)}  Y ${h.y >= 0 ? '+' : ''}${yaz(h.y)} mm`);
    }, ok => { kayma.set(0, 0, 0); cizgiSil(); if (kaynak && !basla) { if (ok) { tasi(l, h); S.isle(once); } else { S.sonCogalt = null; S.don(once); S.secili = new Set(eskiSec); S.ciz(); return; } } else if (ok && h.length() > 1e-6) S.degistir(() => tasi(l, h)); else S.ciz(); S.birakildi(l); });
  }

  // --- döndürme
  function dondurBasla(e, l, i, m) {
    const n = E3[i], bak = G.kam.position.clone().sub(m).normalize(), yatik = Math.abs(bak.dot(n)) < .12, [mx, my] = G.izdusum(m), r = G.rn.domElement.getBoundingClientRect(), u = E3[(i + 1) % 3], v = E3[(i + 2) % 3], yn = Math.sign(bak.dot(n)) || 1;
    const aci = ev => { const q = yatik ? null : G.duzlem(ev, n, m); if (!q) return -Math.atan2(ev.clientY - r.top - my, ev.clientX - r.left - mx) * yn; q.sub(m); return Math.atan2(q.dot(v), q.dot(u)); };
    const a0 = aci(e), b = kutuTopla(l), R = b.getSize(V()).length() / 2 + 6, once = {}; l.forEach(id => { const s = S.son.get(id); once[id] = { q: new THREE.Quaternion(...aciToQ(s.deger.don)), k: dizi(s.deger.kon) }; }); let A = 0; yalniz();
    const hal = []; for (let t = 0; t < 72; t++) { const p = q => m.clone().addScaledVector(u, Math.cos(q) * R).addScaledVector(v, Math.sin(q) * R); hal.push(p(t * Math.PI / 36), p((t + 1) * Math.PI / 36)); if (t % 3 === 0) { const q = p(t * Math.PI / 36); hal.push(q, q.clone().sub(m).multiplyScalar(t % 9 ? .95 : .9).add(m)); } } const et = el('tt etiket aci', m.clone().addScaledVector(E3[2], b.max.z - m.z + 4), '0°');
    surukle(e, ev => { let f = (aci(ev) - a0) * 180 / Math.PI; f = ((f + 540) % 360) - 180; const k = ev.shiftKey ? 1 : 15; A = Math.round(f / k) * k; cizgiSil(); cizgi(hal, '#8fb9cf'); const pr = q => m.clone().addScaledVector(u, Math.cos(q) * R).addScaledVector(v, Math.sin(q) * R); cizgi([m, pr(a0), m, pr(a0 + A * Math.PI / 180)], SECIM);
      const q = new THREE.Quaternion().setFromAxisAngle(n, A * Math.PI / 180), mt = new THREE.Matrix4().makeTranslation(m).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(m.clone().negate())); l.forEach(id => G.onizle(id, mt)); et.textContent = `${A}°`; durum(`${'XYZ'[i]} ekseninde ${A}° (Shift: 1° adım)`); },
    ok => { cizgiSil(); if (ok && A) S.degistir(() => { const q = new THREE.Quaternion().setFromAxisAngle(n, A * Math.PI / 180); for (const id of l) { const d = S.bul(id), o = once[id]; d.don = qToAci(q.clone().multiply(o.q).toArray()).map(yuv); const k = o.k.clone().sub(m).applyQuaternion(q).add(m).sub(o.k); d.kon = [0, 1, 2].map(j => tasiDeger(d.kon?.[j] ?? 0, k.getComponent(j))); } }); else S.ciz(); });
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
