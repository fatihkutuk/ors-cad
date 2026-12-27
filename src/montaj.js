// Montaj hesabı, arayüzden bağımsız. Parçaların ağından mil ve delikleri bulur, uyanları eşler, parçayı ekseni boyunca değene kadar kaydırır.
// Parçanın türüne bakmaz: içe aktarılan ya da çizilen parçada da çalışır. Bir yer ancak parça oraya kayarak girebiliyorsa ve hiçbir şeye girmiyorsa kabul edilir.
import { topoloji, v3cik as cik, v3nok as nok, v3vek as vek, v3bir as bir, v3boy as boy } from './topoloji.js';
import { tara, enBoy } from './yapis.js';
import { yon } from './vida.js';
import { aciToQ, qToAci, quatMultiply, cevir as qUyg } from './agac.js';
import { seatPlan, threadAllowance } from './assembly/seats.js';
const top = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], ters = q => [-q[0], -q[1], -q[2], q[3]], TAU = Math.PI * 2, yuv = v => Math.round(v * 1e4) / 1e4 || 0;
const tabanlar = n => { const x = bir(Math.abs(n[2]) > .9 ? vek([0, 1, 0], n) : vek([0, 0, 1], n)); return [x, vek(n, x)]; };

/** Ağdaki mil ve delikler: { c: eksende nokta, n, r, a, b: c'den eksen boyunca uçlar, delik, duz: D düzlüğünün yönü } */
export function silindirler(ag) {
  const T = topoloji(ag), { P, U, N, yari, anah } = T, komsu = U.map((t, i) => [0, 1, 2].map(j => { const a = t[j], b = t[(j + 1) % 3], o = yari.get(anah(b, a)); return o === undefined ? null : [o, a, b, nok(N[i], N[o])]; })), gor = new Set(), l = [];
  const DUZ = .999999, YAKIN = Math.cos(47 * Math.PI / 180);
  for (let i = 0; i < U.length; i++) for (const k of komsu[i]) {
    if (!k || k[3] > DUZ || k[3] < YAKIN || gor.has(i) || k[0] < i && gor.has(k[0])) continue; const d0 = cik(P[k[2]], P[k[1]]); if (boy(d0) < .15) continue; const d = bir(d0);
    // Aynı eksene dik bakan komşu yüzler: silindirin yan yüzü ve ona teğet düzlükler
    const ic = new Map([[i, 0]]), s = [i], cizgi = []; let yuz = 1; const yuzler = [0];
    while (s.length) { const t = s.pop(); for (const q of komsu[t]) { if (!q || Math.abs(nok(N[q[0]], d)) > 2e-3) continue; const duz = q[3] > DUZ, e = cik(P[q[2]], P[q[1]]), y = !duz && q[3] >= YAKIN && Math.abs(nok(e, d)) > .9999 * boy(e); if (!duz && !y) continue; if (!ic.has(q[0])) { ic.set(q[0], duz ? ic.get(t) : yuz++); s.push(q[0]); } else if (duz && yuzler) { const a = ic.get(t), b = ic.get(q[0]); if (a !== b) for (const [m, v] of ic) if (v === b) ic.set(m, a); } if (y) cizgi.push([t, q[0], q[1]]); } }
    for (const t of ic.keys()) gor.add(t); if (cizgi.length < 10) continue;
    const [x, y] = tabanlar(d), iki = p => [nok(p, x), nok(p, y)], dug = new Map(), yz = new Map(); for (const [a, b, p] of cizgi) { const q = iki(P[p]), an = `${Math.round(q[0] * 200)},${Math.round(q[1] * 200)}`, D = dug.get(an) || dug.set(an, { q, y: new Set() }).get(an); for (const t of [a, b]) { const f = ic.get(t); D.y.add(f); (yz.get(f) || yz.set(f, new Set()).get(f)).add(an); } }
    // Komşu üç çizgiden geçen çemberler; aynı çemberi verenler bir silindirdir
    const kum = []; for (const [an, D] of dug) { const k2 = new Set(); for (const f of D.y) for (const o of yz.get(f)) if (o !== an) k2.add(o); const kk = [...k2].map(o => dug.get(o).q).sort((p, q) => Math.hypot(p[0] - D.q[0], p[1] - D.q[1]) - Math.hypot(q[0] - D.q[0], q[1] - D.q[1])).slice(0, 2); if (kk.length < 2) continue; const c = cember(D.q, ...kk); if (!c || c[2] > 400 || c[2] < .3) continue; const h = kum.find(q => Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) < .03 + c[2] * .004 && Math.abs(q.c[2] - c[2]) < .03 + c[2] * .004); if (h) h.n++; else kum.push({ c, n: 1 }); }
    for (const { c, n } of kum) {
      if (n < 7) continue; const uz = q => Math.abs(Math.hypot(q[0] - c[0], q[1] - c[1]) - c[2]) < .02 + c[2] * .004; let kap = 0, bos = 0, bosY = 0, a = 1e9, b = -1e9, isr = 0; const say = new Set();
      for (const [t, f] of ic) { const an = yz.get(f); if (!an) continue; const uc = [...an].map(o => dug.get(o).q).filter(uz); if (uc.length < 2) continue; const aci = uc.map(q => Math.atan2(q[1] - c[1], q[0] - c[0])); let en = 0, o = 0; for (let p = 0; p < aci.length; p++) for (let q = p + 1; q < aci.length; q++) { const f0 = Math.abs(((aci[p] - aci[q] + 3 * Math.PI) % TAU) - Math.PI); if (f0 > en) { en = f0; o = Math.atan2(uc[p][1] + uc[q][1] - 2 * c[1], uc[p][0] + uc[q][0] - 2 * c[0]); } }
        const nn = iki(N[t]), g = nn[0] * Math.cos(o) + nn[1] * Math.sin(o); if (Math.abs(g) < .9) continue; if (en > .84) { if (en > bos) { bos = en; bosY = o; } continue; } isr += Math.sign(g); for (const p of U[t]) { const z = nok(P[p], d); a = Math.min(a, z); b = Math.max(b, z); } if (!say.has(f)) { say.add(f); kap += en; } }
      if (kap < 3.5 || b - a < .4) continue; const C = top([x[0] * c[0] + y[0] * c[1], x[1] * c[0] + y[1] * c[1], x[2] * c[0] + y[2] * c[1]], d, a);
      l.push({ c: C, n: d, r: c[2], a: 0, b: b - a, delik: isr < 0, ...(bos > .84 ? { duz: top([0, 0, 0], [0, 1, 2].map(j => x[j] * Math.cos(bosY) + y[j] * Math.sin(bosY))) } : {}) });
    }
  }
  return l;
}
function cember(a, b, c) { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1e-9) return null; const A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2, x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / d, y = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / d; return [x, y, Math.hypot(a[0] - x, a[1] - y)]; }

// --- yerleşim: { q: dördey, t: öteleme }
const BIRIM = { q: [0, 0, 0, 1], t: [0, 0, 0] };
export const uygula = (T, p) => top(qUyg(T.q, p), T.t);
export const ardarda = (B, A) => ({ q: quatMultiply(B.q, A.q), t: uygula(B, A.t) });
const uygS = (T, s) => ({ ...s, c: uygula(T, s.c), n: qUyg(T.q, s.n), ...(s.duz ? { duz: qUyg(T.q, s.duz) } : {}) });
export const matris = T => { const x = qUyg(T.q, [1, 0, 0]), y = qUyg(T.q, [0, 1, 0]), z = qUyg(T.q, [0, 0, 1]); return [...x, 0, ...y, 0, ...z, 0, ...T.t, 1]; };
/** Belgedeki parçayı yerleşime göre taşır */
export const tasiDugum = (d, T, kon, don) => ({ ...d, kon: uygula(T, kon).map(yuv), don: qToAci(quatMultiply(T.q, aciToQ(don))).map(yuv) });
// a yönünü b yönüne en kısa yoldan götüren dönüş
function kisa(a, b) { const c = nok(a, b); if (c > .9999999) return [0, 0, 0, 1]; if (c < -.9999999) { const [x] = tabanlar(a); return [...x, 0]; } const v = vek(a, b), w = 1 + c, u = Math.hypot(...v, w); return [...v, w].map(q => q / u); }
const eksendeDon = (n, a) => [...n.map(v => v * Math.sin(a / 2)), Math.cos(a / 2)], dikey = (v, n) => top(v, n, -nok(v, n)), aci = (u, v, n) => Math.atan2(nok(vek(u, v), n), nok(u, v));
/** Mil deliğe, vida deliği vida deliğine uyar mı: 'pim', 'vida' ya da null */
export function uyar(f, m) { if (f.delik && m.delik) return Math.min(f.r, m.r) <= 4.5 && Math.abs(f.r - m.r) <= .75 ? 'vida' : null; if (!f.delik && !m.delik) return null; const h = f.delik ? f : m, p = f.delik ? m : f, b = h.r - p.r; return b > -.03 && b <= Math.max(.3, Math.min(.75, h.r * .09)) ? 'pim' : null; }

// Sabit parçaların silindirleri F, taşınanınki M: olabilecek yerleşimler (eksen boyunca kayma henüz belli değil)
function adaylar(F, M) {
  const es = []; for (const f of F) for (const m of M) { const t = uyar(f, m); if (t) es.push({ f, m, t }); } const l = new Map();
  const ekle = (q, f, m) => { const n = f.n, c = qUyg(q, m.c), t = dikey(cik(f.c, c), n), k = [...q.map(v => v * (q[3] < 0 || q[3] === 0 && q[0] < 0 ? -1 : 1)), ...dikey(t, n)].map(v => Math.round(v * 20)).join(); if (l.has(k)) return; const T = { q, t }; let puan = 0; const mm = M.map(s => uygS(T, s)); for (const s of mm) { let e = 0; for (const g of F) { if (Math.abs(nok(g.n, s.n)) < .9999 || boy(dikey(cik(g.c, s.c), g.n)) > .3) continue; const u = uyar(g, s); e = Math.max(e, u === 'pim' ? 3 : u ? 1.2 : 0); } puan += e; } l.set(k, { T, n, puan }); };
  const iki = es.length > 260 ? es.filter(e => e.t === 'pim' || e.f.r < 3).slice(0, 260) : es;
  for (let i = 0; i < iki.length; i++) { const e = iki[i]; for (const s of [1, -1]) {
    const q0 = kisa(e.m.n, e.f.n.map(v => v * s)); if (e.t === 'pim') { const a = e.f.duz && e.m.duz ? aci(qUyg(q0, e.m.duz), e.f.duz, e.f.n) : 0; ekle(a ? quatMultiply(eksendeDon(e.f.n, a), q0) : q0, e.f, e.m); }
    for (let j = i + 1; j < iki.length; j++) { const g = iki[j]; if (g.f === e.f || g.m === e.m || Math.abs(nok(g.f.n, e.f.n)) < .9999 || Math.abs(nok(g.m.n, e.m.n)) < .9999) continue; const u = dikey(cik(g.f.c, e.f.c), e.f.n), v = dikey(cik(g.m.c, e.m.c), e.m.n), D = boy(u); if (D < 1.5 || Math.abs(D - boy(v)) > .25) continue; if (l.size > 4000) break; ekle(quatMultiply(eksendeDon(e.f.n, aci(qUyg(q0, v), u, e.f.n)), q0), e.f, e.m); }
  } }
  return [...l.values()].sort((a, b) => b.puan - a.puan);
}
// Eksen z olacak biçimde çevrilmiş ağ
const donAg = ({ v, u }, T) => { const m = matris(T), w = new Float64Array(v.length); for (let i = 0; i < v.length; i += 3) for (let j = 0; j < 3; j++) w[i + j] = m[j] * v[i] + m[j + 4] * v[i + 1] + m[j + 8] * v[i + 2] + m[j + 12]; return { v: w, u }; };
// Taşınan parça uzaktan eksen boyunca gelirken ilk değdiği yer. yonu 1: üstten iner, -1: alttan çıkar. Değme alanını da verir
function ilkDeg(A, sabit, yonu) {
  const p = enBoy(A); let f = null; const l = []; for (const B of sabit) { const q = enBoy(B), r = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])]; if (r[2] - r[0] < .05 || r[3] - r[1] < .05) continue; const a = tara(A, r, -yonu), b = tara(B, r, yonu), hucre = (r[2] - r[0]) * (r[3] - r[1]) / a.length; for (let i = 0; i < a.length; i++) { const d = b[i] - a[i]; if (Number.isNaN(d)) continue; l.push(d, hucre); if (f === null || (d - f) * yonu > 0) f = d; } }
  if (f === null) return null; let alan = 0; for (let i = 0; i < l.length; i += 2) if (Math.abs(l[i] - f) < .06) alan += l[i + 1]; return { f, alan };
}

/**
 * parcalar: [{ id, ad, m: Manifold (dünyada), ag, kilit, tahrik, oturur, yumusak, dis }]. Dönen adimlar sırayla takılır: { id, T, n: takılma yönü, bag: [{ ile, tip, bosluk }] }
 */
export function montajla(parcalar, { sure = 9000, saat = () => Date.now() } = {}) {
  const bas = saat(), plan = seatPlan(parcalar), known = plan && plan.roots.length + plan.steps.length === parcalar.length, P = parcalar.map(p => { const s = known ? [] : silindirler(p.ag), k = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < p.ag.v.length; i++) { const j = i % 3; k[j] = Math.min(k[j], p.ag.v[i]); k[j + 3] = Math.max(k[j + 3], p.ag.v[i]); } const hac = p.m.volume(); return { ...p, s, hac, orta: [0, 1, 2].map(j => (k[j] + k[j + 3]) / 2), cap: s.map(q => (q.delik ? -1 : 1) * q.r).sort((a, b) => a - b) }; });
  P.forEach((p, i) => { p.imza = P.slice(0, i).find(o => Math.abs(o.hac - p.hac) < .05 + p.hac * 1e-3 && o.cap.length === p.cap.length && o.cap.every((r, j) => Math.abs(r - p.cap[j]) < .02))?.imza ?? i; }); // eş parçalar
  const es = new Map(); for (const p of P) es.set(p.imza, (es.get(p.imza) || 0) + 1);
  const bagSay = p => P.reduce((t, o) => t + (o === p ? 0 : p.s.reduce((n, a) => n + (o.s.some(b => uyar(a, b)) ? 1 : 0), 0)), 0);
  const kok = P.find(p => p.kilit) || plan && P.find(p => p.id === plan.roots[0].id) || [...P].sort((a, b) => (!!a.oturur - !!b.oturur) || (!!a.tahrik - !!b.tahrik) || (es.get(a.imza) - es.get(b.imza)) || (bagSay(b) > 0) - (bagSay(a) > 0) || b.hac - a.hac)[0];
  let oncelik = [], en = null;
  for (let tur = 0; tur < P.length + 2; tur++) {
    const r = dene(P, kok, oncelik, es, () => saat() - bas > sure, plan); if (!en || r.adim.length > en.adim.length || r.adim.length === en.adim.length && r.puan > en.puan) en = r; if (!r.kalan.length || saat() - bas > sure) break;
    const y = r.kalan.filter(p => !oncelik.includes(p.id)).map(p => p.id); if (!y.length) break; oncelik = [y[0], ...oncelik];
  }
  // Takım tablanın altına inmesin
  let alt = 0; for (const [id, T] of en.yer) { const p = P.find(q => q.id === id), m = matris(T); for (let i = 0; i < p.ag.v.length; i += 3) alt = Math.min(alt, m[2] * p.ag.v[i] + m[6] * p.ag.v[i + 1] + m[10] * p.ag.v[i + 2] + m[14]); } const kilitli = P.some(p => p.kilit), kald = kilitli ? 0 : -alt, K = { q: [0, 0, 0, 1], t: [0, 0, kald] };
  return { kok: kok.id, adimlar: en.adim.map(a => ({ ...a, T: ardarda(K, a.T) })), kokT: K, kalan: en.kalan.map(p => ({ id: p.id, neden: plan?.wrong.includes(p.id) ? 'ölçüleri takımın öteki parçalarıyla aynı değil' : p.s.length ? 'uyan mil ya da delik yok, ya da oraya giremiyor' : 'üstünde mil ya da delik yok' })) };
}
function dene(P, kok, oncelik, es, bitti, plan) {
  const konan = P.filter(p => p === kok || p.kilit).map(p => ({ p, T: BIRIM, m: p.m })), yer = new Map(konan.map(k => [k.p.id, BIRIM])), adim = [], sil = []; let puan = 0; es.kul = new Set(); let kalan = P.filter(p => !yer.has(p.id)); const dolu = new Set();
  const koy = (p, e) => { const m = p.m.transform(matris(e.T)); sil.push(m); yer.set(p.id, e.T); konan.push({ p, T: e.T, m }); puan += e.puan; adim.push({ id: p.id, T: e.T, n: e.n, bag: e.bag }); for (const k of e.dolu || []) dolu.add(k); for (const k of e.kul || []) es.kul.add(k + '/' + p.imza); kalan = kalan.filter(q => q !== p); };
  try { for (const s of plan ? [...plan.roots.map(r => ({ ...r, n: [0, 0, 1], bag: [{ ile: kok.id, tip: 'yuva' }] })), ...plan.steps] : []) { const p = kalan.find(q => q.id === s.id); if (p && !iceGirer(p, s.T, konan, k => threadAllowance(s.seat, k) + threadAllowance(plan.steps.find(q => q.id === k.id)?.seat, p))) koy(p, { ...s, puan: 9 }); } while (kalan.length && !bitti()) {
    let en = null; const on = kalan.filter(p => oncelik.includes(p.id)), kat = p => on.includes(p) ? 0 : on.some(o => o.s.some(a => p.s.some(b => uyar(a, b) === 'pim'))) ? 1 : 2, sira = [...kalan].sort((a, b) => kat(a) - kat(b)); // giremeyen parça önce, onu taşıyacak parça sonra, ötekiler en son
    for (const p of sira) { if (en && kat(en.p) < kat(p)) break; if (sira.some(o => o !== p && o.imza === p.imza && sira.indexOf(o) < sira.indexOf(p))) continue; const e = enIyi(p, konan, dolu, es); if (e && (!en || e.sinif < en.e.sinif || e.sinif === en.e.sinif && e.puan > en.e.puan)) en = { p, e }; if (bitti()) break; }
    if (!en) break; koy(en.p, en.e);
  } } finally { for (const m of sil) m.delete(); }
  return { yer, adim, kalan, puan };
}
// Parça bu yerde bir başkasının içine giriyor mu
function iceGirer(p, T, konan, pay = () => 0) {
  if (p.yumusak) return false; const m = p.m.transform(matris(T)); try { return konan.some(k => { if (k.p.yumusak) return false; const i = m.intersect(k.m); try { return i.volume() > Math.max(.4, Math.min(p.hac, k.p.hac) * 2e-4) + pay(k.p); } finally { i.delete(); } }); } finally { m.delete(); }
}
function enIyi(p, konan, dolu, es) {
  if (p.oturur) { const h = konan.find(k => k.p.tur === p.oturur.tur && k.p.olcu); if (h) { const Y = { q: BIRIM.q, t: p.oturur.yer(h.p.olcu, p.olcu) }, T = ardarda(h.T, ardarda(h.p.yer, ardarda(Y, tersT(p.yer)))); if (iceGirer(p, T, konan)) return null; return { T, n: qUyg(T.q, qUyg(p.yer.q, [0, 0, 1])), puan: 9, sinif: 0, bag: [{ ile: h.p.id, tip: 'yuva' }] }; } return null; }
  const F = konan.flatMap(k => k.p.s.map((s, i) => ({ ...uygS(k.T, s), ait: k.p, no: `${k.p.id}:${i}` }))).filter(f => !dolu.has(f.no)), l = adaylar(F, p.s).slice(0, 14); let en = null;
  for (const a of l) {
    if (en && a.puan + 3.2 < en.puan) break; const C = { q: kisa(a.n, [0, 0, 1]), t: [0, 0, 0] }, cv = new Map(), sb = konan.filter(k => !k.p.yumusak).map(k => { if (!k.cv) k.cv = new Map(); const an = a.n.map(v => Math.round(v * 1e4)).join(); if (!k.cv.has(an)) k.cv.set(an, donAg(k.p.ag, ardarda(C, k.T))); return k.cv.get(an); }), A = donAg(p.ag, ardarda(C, a.T));
    for (const y of [1, -1]) {
      let d = ilkDeg(A, sb, y), T0 = a.T; if (!d) continue;
      // Dişli, ötekinin üstünde kalmasın: dişleri kavrayan açıda en derine iner
      if (p.dis && konan.some(k => k.p.dis)) for (let i = 1; i < 64; i++) { const q = eksendeDon(a.n, i / 64 * TAU / p.dis), s = p.s.find(s => Math.abs(nok(qUyg(a.T.q, s.n), a.n)) > .999); if (!s) break; const o = uygula(a.T, s.c), Y = ardarda({ q, t: cik(o, qUyg(q, o)) }, a.T), e = ilkDeg(donAg(p.ag, ardarda(C, Y)), sb, y); if (e && (d.f - e.f) * y > .05) { d = e; T0 = Y; } }
      let T = { q: T0.q, t: top(T0.t, a.n, d.f) }; const kon = p.s.map(s => uygS(T, s)), bag = [], bu = []; let puan = 0;
      const kul = new Set(); for (const s of kon) { let e = null; for (const f of F) { if (kul.has(f.no) || Math.abs(nok(f.n, s.n)) < .9999 || boy(dikey(cik(f.c, s.c), f.n)) > .3) continue; const u = uyar(f, s); if (!u) continue; const k0 = nok(cik(s.c, f.c), f.n), yn = Math.sign(nok(f.n, s.n)), z = [k0, k0 + yn * s.b].sort((q, w) => q - w), ort = Math.min(f.b, z[1]) - Math.max(0, z[0]);
          if (u === 'pim' ? ort < Math.max(.7, Math.min(f.b, s.b) * .2) : ort < -2) continue; const bos = Math.abs(f.r - s.r), v = u === 'pim' ? 3 + Math.max(0, .5 - bos) : 1.2 - Math.max(0, -ort) * .08; if (!e || v > e.v) e = { v, f, tip: u, bos, s, ort }; } if (e) { kul.add(e.f.no); puan += e.v; bag.push({ ile: e.f.ait.id, tip: e.tip, bosluk: yuv(e.bos), o: e.f.c, n: e.f.n, r: e.f.r, f: e.f, disi: e.f.delik }); bu.push(e); } }
      if (!bu.length || !bu.some(e => e.tip === 'pim') && bu.length < 2) continue;
      // Eş parçalar eş yerlere gider: üç rulman üç pime, tek pime değil
      const pim = bu.filter(e => e.tip === 'pim'), kac = es.get(p.imza); let sinif = pim.length ? 0 : 1; /* mile geçenler önce, vidayla kapananlar sonra, yeri kuşkulu olan en son */ if (pim.length === 1) { const g = pim[0].f, n = konan.reduce((t, k) => t + k.p.s.filter(s => s.delik === g.delik && Math.abs(s.r - g.r) < .02).length, 0); if (es.kul.has(g.no + '/' + p.imza)) puan -= 1.5;  puan += n === kac ? .8 : kac > 1 ? -1.2 : 0; if (n !== kac && kac > 1) sinif = 2; } if (!sinif && !p.tahrik && bu.length - pim.length > 1) sinif = 1;
      const tah = pim.find(e => e.f.ait.tahrik && !e.f.delik); if (tah) T = { q: T.q, t: top(T.t, a.n, .4 * y) }; // dönen parça tabana sürtmesin
      puan += (a.n[2] * y > .9 ? .4 : 0) + Math.min(1, d.alan / 60) - Math.min(1, 2 * Math.acos(Math.min(1, Math.abs(T.q[3]))) / Math.PI) * .5; if (en && puan <= en.puan) continue;
      const siki = pim.filter(e => e.bos < .06); // aynı çaptaki mil ile delik köşeli ağda kıl payı kesişir, çarpma sayılmaz
      const carpar = T => iceGirer(p, T, konan, k => siki.reduce((t, e) => t + (e.f.ait === k ? Math.PI * e.f.r ** 2 * e.ort * .012 : 0), 0));
      let tamam = !carpar(T); if (!tamam && pim.length && bu.length === pim.length && p.dis && pim.length === 1) for (let i = 1; i < 16 && !tamam; i++) { const q = eksendeDon(a.n, i / 16 * TAU / p.dis), o = pim[0].f.c, D = { q, t: cik(o, qUyg(q, o)) }, Y = ardarda(D, T); if (!carpar(Y)) { T = Y; tamam = true; } }
      if (!tamam) continue; en = { kul: pim.map(e => e.f.no), T, n: a.n.map(v => v * y), puan, sinif, bag: bag.map(({ f, ...b }) => b), dolu: bu.filter(e => e.tip === 'pim' && !e.f.ait.tahrik && (e.f.ort ?? e.ort) > e.f.b * .3).map(e => e.f.no) };
    }
  }
  return en;
}
export const tersT = T => { const q = ters(T.q); return { q, t: qUyg(q, T.t).map(v => -v) }; };

/** Takılı durumda mil üstünde duran parçalar: motor miline sıkı oturanlar ve onların taşıdıkları birlikte döner. Dönen: Map(id → motor kimliği) */
export function donenler(parcalar) {
  const l = parcalar.map(p => ({ ...p, s: silindirler(p.ag) })), es = new Map(), tut = (a, b, sinir) => a.s.some(x => b.s.some(y => { if (x.delik === y.delik || Math.abs(nok(x.n, y.n)) < .9999 || boy(dikey(cik(x.c, y.c), x.n)) > .15) return false; const h = x.delik ? x : y, p = x.delik ? y : x, bo = h.r - p.r, k = nok(cik(y.c, x.c), x.n), yn = Math.sign(nok(x.n, y.n)), z = [k, k + yn * y.b].sort((q, w) => q - w); return bo > -.03 && bo <= sinir && Math.min(x.b, z[1]) - Math.max(0, z[0]) > .7; }));
  for (const m of l.filter(p => p.tahrik)) { const s = l.filter(p => p !== m && !p.tahrik && !es.has(p.id) && tutMil(m, p, tut)).map(p => (es.set(p.id, m.id), p)); while (s.length) { const a = s.pop(); if (a.tur === 'rulman') continue; /* rulmanın dışı içiyle birlikte dönmez */ for (const p of l) if (p !== a && !p.tahrik && !es.has(p.id) && tut(a, p, .16)) { es.set(p.id, m.id); s.push(p); } } }
  return es;
}
// Motorun yalnız mili: gövdesindeki göbek de silindirdir, ona oturan parça dönmez
const tutMil = (m, p, tut) => { const { o, n, r } = m.tahrik; return tut({ s: m.s.filter(s => !s.delik && Math.abs(s.r - r) < .05 && Math.abs(nok(s.n, n)) > .9999 && boy(dikey(cik(s.c, o), n)) < .1) }, p, .2); };

// --- önizleme: parça önce takılacağı eksenin ucuna gider, sonra yerine kayar. f: 0–1, orta: parçanın başlangıçtaki ortası
const yumus = f => f * f * (3 - 2 * f);
export function poz(a, orta, f, uzak = 45) {
  if (f <= 0) return BIRIM; if (f >= 1) return a.T; const son = uygula(a.T, orta), uc = a.n ? top(son, a.n, uzak) : son; if (f >= .6) { const c = top(uc, cik(son, uc), yumus((f - .6) / .4)); return { q: a.T.q, t: cik(c, qUyg(a.T.q, orta)) }; }
  const e = yumus(f / .6), w = a.T.q[3] < 0 ? a.T.q.map(v => -v) : a.T.q, q0 = [0, 1, 2].map(i => w[i] * e).concat(1 - e + w[3] * e), u = Math.hypot(...q0), q = q0.map(v => v / u), c = top(top(orta, cik(uc, orta), e), [0, 0, 1], Math.sin(e * Math.PI) * 12); return { q, t: cik(c, qUyg(q, orta)) };
}
