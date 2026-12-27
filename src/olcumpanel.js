// Ölçme aracı: köşe, kenar, delik merkezi, yüz, tabla ve boşluktaki noktaları yakalar. Hesap src/olcum.js içindedir.
import { V } from './sahne.js';
import { yerler, iliski, enKisa, duzMu } from './olcum.js';
import { topoloji } from './topoloji.js';
import { agAl } from './islem.js';
const E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; }, yaz = v => String(Math.round(v * 100) / 100 || 0).replace('.', ',');
const AD = { kose: 'Köşe', merkez: 'Delik ya da daire merkezi', orta: 'Kenar ortası', kenar: 'Kenar', yuz: 'Yüz', kavis: 'Kavisli yüz', tabla: 'Tabla', bos: 'Boşluk' };
export function olcumKur({ S, G, T, durum, adim, bitir, ortak }) {
  const p = document.querySelector('#olk'), bellek = new Map(); let sec = [], uzeri = null, son = null, bekle = 0, kisa = null, goster = false;
  const bil = s => { let q = bellek.get(s.no); if (!q) { if (bellek.size > 60) bellek.clear(); q = { ag: agAl(s.m) }; if (s.m.numTri() < 150000) q.y = yerler(q.T = topoloji(q.ag)); bellek.set(s.no, q); } return q; };
  const govdeler = () => S.belge.dugum.filter(d => !d.gizli && S.son.get(d.id)?.m).map(d => ({ id: d.id, s: S.son.get(d.id) }));
  // Farenin altındaki yer. Köşe ve merkez kenardan, kenar yüzden önce gelir
  function hedef(e) {
    const r = G.rn.domElement.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, v = G.vur(e), kam = G.kam.position, ada = [], bak = (P, sinir) => { const [x, y, z] = G.izdusum(V(...P)); const u = Math.hypot(x - mx, y - my); return z < 1 && u <= sinir ? u : null; };
    for (const { id, s } of govdeler()) {
      const y = bil(s).y; if (!y) continue; const K = s.olcu.kutu, kx = [0, 1, 2, 3, 4, 5, 6, 7].map(i => G.izdusum(V(i & 1 ? K.max[0] : K.min[0], i & 2 ? K.max[1] : K.min[1], i & 4 ? K.max[2] : K.min[2]))), X = kx.map(q => q[0]), Y = kx.map(q => q[1]); if (kx.every(q => q[2] < 1) && (mx < Math.min(...X) - 12 || mx > Math.max(...X) + 12 || my < Math.min(...Y) - 12 || my > Math.max(...Y) + 12)) continue;
      for (const q of y.kose) { const u = bak(q, 11); if (u !== null) ada.push({ tur: 'kose', id, p: q, u }); } for (const q of y.merkez) { const u = bak(q.p, 11); if (u !== null) ada.push({ tur: 'merkez', id, p: q.p, r: q.r, c: q.p, u: u + 2 }); } for (const q of y.orta) { const u = bak(q, 8); if (u !== null) ada.push({ tur: 'orta', id, p: q, u: u + 4 }); }
      for (const k of y.kenar) { let a = G.izdusum(V(...k.P[0])); for (let i = 1; i < k.P.length; i++) { const b = G.izdusum(V(...k.P[i])), dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((mx - a[0]) * dx + (my - a[1]) * dy) / (dx * dx + dy * dy || 1))), u = Math.hypot(a[0] + dx * t - mx, a[1] + dy * t - my); if (u < 7 && a[2] < 1 && b[2] < 1) { const A = V(...k.P[i - 1]), B = V(...k.P[i]), wa = A.distanceTo(kam), wb = B.distanceTo(kam), q = t * wa / (wb + t * (wa - wb)); ada.push({ tur: 'kenar', id, p: A.lerp(B, q).toArray(), uz: k.uz, yon: k.yon, c: k.c, r: k.r, u: u + 20 }); } a = b; } }
    }
    ada.sort((a, b) => a.u - b.u); for (const q of ada.slice(0, 12)) { const P = V(...q.p); if (G.ayar.kesit && G.kesitD.distanceToPoint(P) < 0) continue; const [x, y] = G.izdusum(P), o = G.vur({ clientX: r.left + x, clientY: r.top + y }); if (!o || kam.distanceTo(o.nokta) >= kam.distanceTo(P) - Math.max(.05, G.pxmm(P) * 1.5)) return q; }
    if (e.shiftKey && sec.length === 1) { const q = G.duzlem(e, V(0, 0, 1), V(...sec[0].p)); if (q && kam.distanceTo(q) < 4000) return { tur: 'bos', p: q.toArray() }; }
    if (v) { const n = v.normal.toArray().map(x => Math.abs(x) < 1e-5 ? 0 : x); return { tur: 'yuz', id: v.id, p: v.nokta.toArray(), n0: n }; }
    const q = G.duzlem(e, V(0, 0, 1), V()); if (q && kam.z > 0 && kam.distanceTo(q) < 1500) { const a = adim() || 0, y = w => a ? Math.round(w / a) * a : w; return { tur: 'tabla', p: [y(q.x), y(q.y), 0], n: [0, 0, 1] }; }
    const b = G.duzlem(e, kam.clone().sub(G.orb.target).normalize(), sec.length === 1 ? V(...sec[0].p) : G.orb.target); return b && { tur: 'bos', p: b.toArray() };
  }
  const ciz = () => { const iki = goster && kisa ? [kisa.a, kisa.b] : sec.map(q => q.p); T.olcGoster({ nokta: iki.map(q => V(...q)), uzeri: uzeri && { p: V(...uzeri.p), ad: AD[uzeri.tur] + (uzeri.r ? `, Ø${yaz(uzeri.r * 2)}` : '') }, ara: sec.length === 1 && uzeri && !son?.dokun ? V(...uzeri.p) : null }); };
  function gez(e) { son = { clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey, dokun: e.pointerType === 'touch' }; if (bekle) return; bekle = requestAnimationFrame(() => { bekle = 0; if (T.kip !== 'olc' || !son) return; uzeri = hedef(son); ciz(); }); }
  function tikla(e) {
    const q = hedef(e); if (!q) return; if (sec.length === 2) sec = []; if (q.n0) { const T = bil(S.son.get(q.id)).T; if (T && duzMu(T, q.p, q.n0)) q.n = q.n0; else q.tur = 'kavis'; } sec.push(q); uzeri = null; kisa = null; goster = false; if (sec.length === 2 && sec[0].id && sec[1].id && sec[0].id !== sec[1].id) { const [a, b] = sec.map(x => S.son.get(x.id)); if (a.m.numTri() + b.m.numTri() < 400000) kisa = ortak(a.m, b.m) ? { uzak: 0 } : enKisa(bil(a).ag, bil(b).ag); }
    ciz(); kart(); durum(sec.length === 1 ? 'İkinci yere tıkla. Shift basılıyken ilk noktanın yüksekliğinde boşluğu seçer' : `Uzaklık ${yaz(iliski(...sec).uzak)} mm`);
  }
  const adi = q => q.id ? `${S.bul(q.id)?.ad || 'Parça'}: ${AD[q.tur].toLocaleLowerCase('tr')}` : AD[q.tur];
  function kart() {
    const l = [], sat = (a, v, k = '') => l.push(E('div', { className: 'osat ' + k }, E('span', { textContent: a }), E('b', { textContent: v }))); sec.forEach((q, i) => sat(`${i + 1}.`, adi(q), 'oyer'));
    if (sec.length === 1) { const q = sec[0]; if (q.r) sat('Çap', `${yaz(q.r * 2)} mm`); if (q.uz) sat('Kenar uzunluğu', `${yaz(q.uz)} mm`); sat('Tabladan yükseklik', `${yaz(q.p[2])} mm`); }
    if (sec.length === 2) { const s = iliski(...sec); sat('Uzaklık', `${yaz(s.uzak)} mm`, 'oana'); if (s.dik !== undefined && s.dik > .005 && Math.abs(s.dik - s.uzak) > .005) sat('Dik uzaklık', `${yaz(s.dik)} mm`); if (s.merkez !== undefined && Math.abs(s.merkez - s.uzak) > .005) sat('Merkezler arası', `${yaz(s.merkez)} mm`); if (s.aci !== undefined) sat('Açı', `${yaz(s.aci)}°`); ['X', 'Y', 'Z'].forEach((a, i) => sat(`${a} yönünde`, `${yaz(s.d[i])} mm`)); if (kisa) { sat('Parçalar arası en kısa', kisa.uzak < 1e-3 ? 'Değiyor ya da iç içe' : `${yaz(kisa.uzak)} mm`); if (kisa.uzak >= 1e-3) l.push(E('button', { textContent: goster ? 'Seçtiğim noktaları göster' : 'En kısa yeri göster', onclick: () => { goster = !goster; ciz(); kart(); } })); } }
    p.replaceChildren(E('h2', { textContent: 'Ölç' }), ...(sec.length ? l : [E('p', { className: 'vnot', textContent: 'Köşeye, kenara, delik merkezine, yüze, tablaya ya da boşluğa tıkla.' })]), ...(sec.length ? [E('button', { textContent: 'Yeniden ölç', onclick: temizle })] : []), E('button', { className: 'hkapat', textContent: 'Bitti', onclick: bitir }));
  }
  function temizle() { sec = []; uzeri = null; kisa = null; goster = false; ciz(); kart(); }
  // Araç açılıp kapanınca çağrılır
  function kip(k) { const a = k === 'olc'; if (a === !p.hidden) return; p.hidden = !a; sec = []; uzeri = son = kisa = null; goster = false; if (a) kart(); else T.olcGoster(null); }
  S.dinle(sade => { if (!sade && T.kip === 'olc' && sec.length) temizle(); });
  return { gez, tikla, kip, get secim() { return sec; } };
}
