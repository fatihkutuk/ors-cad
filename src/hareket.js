// Hareket hesabı: tasarımdaki dişli, kremayer ve kasnakları bulur, birbirine değenleri bağlar, motor dönünce kimin ne kadar döndüğünü verir.
// Arayüzden bağımsızdır. Açılar radyan, uzunluklar mm; hızlar motorun bir radyanlık dönüşü içindir.
import { hesapla } from './ifade.js';
import { aciToQ, qToAci, quatMultiply, donusMat } from './agac.js';
import { worldElement, idealDistance, sectorRoom, specialLink, specialPhase, cycloidLinks, isCycloid, hasTeeth } from './gears/links.js';
import { solveMotion, contactDirection } from './gears/solve.js';
import { mechanismBodies } from './motion/bodies.js';
const TAU = Math.PI * 2, nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cik = (a, b) => a.map((v, i) => v - b[i]), top = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), boy = a => Math.hypot(...a), birim = a => { const l = boy(a) || 1; return a.map(v => v / l); };
const uyg = (A, v) => [0, 1, 2].map(r => A[r] * v[0] + A[r + 3] * v[1] + A[r + 6] * v[2]), carpM = (a, b) => [0, 3, 6].flatMap(s => uyg(a, b.slice(s, s + 3))), kose = v => [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]];
const ZINCIR = { 25: 6.35, 35: 9.525, 40: 12.7, bis: 12.7 };
export const ADLAR = { dis: 'dişli', ic: 'iç dişli', dogru: 'kremayer', kasnak: 'kasnak', mil: 'mil', planet: 'planet takımı', motor: 'motor', bevel: 'konik dişli', worm: 'sonsuz vida', wormWheel: 'sonsuz vida çarkı', crown: 'taç dişli', ratchet: 'cırcır çarkı', pawl: 'cırcır tırnağı', genevaDriver: 'Cenevre sürücüsü', genevaWheel: 'Cenevre çarkı', cycloidHousing: 'sikloid gövdesi', cycloidDisc: 'sikloid diski', cycloidCam: 'sikloid kamı', cycloidOutput: 'sikloid çıkışı', link: 'mekanizma parçası' };

// Parçanın kendi ölçülerini dünyaya taşıyan dönüşüm: A sütun sütun 3×3, t öteleme
export function donusum(d, deg) {
  const n = (a, i, y) => hesapla(a?.[i] ?? y, deg), O = Array.isArray(d.olcek) ? [0, 1, 2].map(i => n(d.olcek, i, 1)) : Array(3).fill(hesapla(d.olcek ?? 1, deg)), ay = [0, 1, 2].map(i => d.ayna === 'xyz'[i] ? -1 : 1);
  return { A: carpM(donusMat(aciToQ([0, 1, 2].map(i => n(d.don, i, 0)))), carpM(kose(ay), carpM(kose(O), d.mat || kose([1, 1, 1])))), t: [0, 1, 2].map(i => n(d.kon, i, 0)) };
}
export const icice = (a, b) => ({ A: carpM(a.A, b.A), t: top(uyg(a.A, b.t), a.t) });

function oge(d, T, deg, parca) {
  const P = parca(d.tur), p = ad => { const a = P.alan[ad], v = d.p?.[ad] ?? a.v; return typeof a.v === 'boolean' ? !!v : a.sec ? String(v) : hesapla(v, deg); }, ex = uyg(T.A, [1, 0, 0]), ey = uyg(T.A, [0, 1, 0]), ez = uyg(T.A, [0, 0, 1]), s = boy(ex), g = { o: T.t, n: birim(ez), e: birim(ex), a: 0 }, yuv = Math.abs(boy(ey) - s) < 1e-4 * s && Math.abs(nok(ex, ey)) < 1e-4 * s * s && Math.abs(nok(ex, ez)) < 1e-4 * s * boy(ez), h = v => v * boy(ez), el = nok(vek(ex, ey), ez) < 0 ? -1 : 1;
  if (!yuv && d.tur !== 'kremayer') return null;
  if (P.tahrik) { const t = P.tahrik(Object.fromEntries(Object.keys(P.alan).map(a => [a, p(a)]))); return { ...g, tip: 'motor', k: boy(ez), r: t.r * s, a: h(t.z), b: h(t.b) }; }
  if (P.gear && d.tur !== 'kremayer') return worldElement(P.gear(Object.fromEntries(Object.keys(P.alan).map(a => [a, p(a)]))), { o: T.t, n: g.n, e: g.e, el, scale: s, axial: boy(ez) });
  switch (d.tur) {
    case 'balik': { const z = Math.round(p('z')), m = p('mod') * s; return { ...g, tip: 'dis', z, m, r: m * z / 2, b: h(p('h')), helis: 0, balik: true, toothKind: 'external', alphaDeg: 14, shift: 0, backlash: p('bos') * s, spread: p('a') * el, el }; }
    case 'gt2': { const z = Math.round(p('z')), a = p('set') ? 8.2 : 1.2; return { ...g, tip: 'kasnak', z, ad: 'gt2', r: z / Math.PI * s, a: h(a), b: h(a + p('w')) }; }
    case 'zincirdisli': { const z = Math.round(p('z')), P_ = ZINCIR[p('tip')]; return { ...g, tip: 'kasnak', z, ad: p('tip'), r: P_ / 2 / Math.sin(Math.PI / z) * s, b: h(2.5) }; }
    case 'dispmil': return { ...g, tip: 'mil', r: p('d') / 2 * s, b: h(p('boy')) };
    case 'silindir': case 'gijon': return { ...g, tip: 'mil', r: (d.tur === 'gijon' ? +p('m') : p('d')) / 2 * s, b: h(p(d.tur === 'gijon' ? 'boy' : 'z')) };
    case 'planet': { const zs = Math.round(p('g')), zp = Math.round(p('p')); return { ...g, tip: 'planet', zs, zp, zr: zs + 2 * zp, m: p('mod') * s, r: p('mod') * s * (zs + zp) / 2, b: h(p('h')) }; }
    case 'kremayer': { const m = p('mod'), n = Math.round(p('n')); if (Math.abs(boy(ez) - s) > 1e-4 * s) return null; return { tip: 'dogru', toothKind: 'rack', alphaDeg: 20, backlash: p('bos') * s, el, helis: Math.atan(Math.tan(p('helix') * Math.PI / 180) * boy(ey) / s) * 180 / Math.PI * el, e: birim(ex), o: top(uyg(T.A, [0, 0, p('h') + 1.25 * m]), T.t), yon: birim(ex), n: birim(ey), ust: birim(ez), m: m * s, z: n, L: n * Math.PI * m * s, a: -p('w') / 2 * boy(ey), b: p('w') / 2 * boy(ey) }; }
  }
  return null;
}
const TURLER = new Set(['balik', 'gt2', 'zincirdisli', 'planet']);
export function ogeler(d, T, deg, parca, ust = true) {
  if (d.gizli && !ust || d.islem === 'delik') return []; const Y = T ? icice(T, donusum(d, deg)) : donusum(d, deg);
  if (d.tur === 'grup') return d.kip === 'kesisim' ? [] : d.cocuk.flatMap(c => ogeler(c, Y, deg, parca, false)); if (!TURLER.has(d.tur) && !parca(d.tur)?.gear && !(ust && parca(d.tur)?.tahrik) && !(ust && ['silindir', 'gijon', 'dispmil'].includes(d.tur))) return []; const o = oge(d, Y, deg, parca); return o ? [{ ...o, node: d.id }] : [];
}
const motorlu = (l, parca) => l.some(d => !d.gizli && (d.cocuk ? motorlu(d.cocuk, parca) : d.islem !== 'delik' && !!parca(d.tur)?.tahrik));
const ayniEksen = (a, b) => Math.abs(nok(a.n, b.n)) > .99999 && boy(vek(cik(b.o, a.o), a.n)) < .05;
// İki öğenin a ekseni üstünde ortak kalan aralığı; değiyorsa sıfır, ayrıysa eksi
function ortakBoy(a, b) { const k = nok(cik(b.o, a.o), a.n), y = nok(a.n, b.n) < 0 ? -1 : 1, l = [k + y * b.a, k + y * b.b].sort((p, q) => p - q); return Math.min(a.b, l[1]) - Math.max(a.a, l[0]); }

// dugumler: belgedeki parçalar. parca(tur): parça tanımı. Dönen her oğenin ekseni (dönen) ya da yönü (kayan) vardır.
export function mekanizma(dugumler, { deg = {}, parca, bagli = {} } = {}) {
  const g = [], uyari = [];
  for (const d of dugumler) {
    if (d.gizli) continue; if (d.cocuk && motorlu(d.cocuk, parca)) { uyari.push(`${d.ad}: motor birleşik parçanın içinde kaldı, dönemez. Çöz de, sonra yine dene`); continue; } let l; try { l = ogeler(d, null, deg, parca); } catch { continue; } if (!l.length) continue; const a = l[0];
    if (l.length > 1 && (l.some(q => q.tip === 'dogru' || q.tip === 'planet') || !l.every(q => ayniEksen(a, q)))) { uyari.push(`${d.ad}: tek gövdede ayrı eksenli dişliler var, dönemez`); continue; }
    g.push({ id: d.id, ad: d.ad, og: l, tip: a.tip, ...(a.tip === 'dogru' ? { yon: a.yon } : { o: a.o, n: a.n }) });
  }
  const bag = []; for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const b = bagla(g[i], g[j], uyari); if (b) bag.push(b); } if (g.some(q => q.og.some(isCycloid))) bag.push(...cycloidLinks(g, t => uyari.push(t)));
  const sets = mechanismBodies(dugumler, { deg, parca }), moving = new Set(sets.bodies.map(q => q.id)); // pieces of ready-made sets move by their own solver
  for (const body of sets.bodies) { const i = g.findIndex(q => q.id === body.id); if (i >= 0) g.splice(i, 1); g.push(body); }
  const links = [...bag.filter(b => !moving.has(b.a) && !moving.has(b.b)), ...sets.links]; uyari.push(...sets.warnings);
  return { govde: g, bag: links, uyari, still: sets.still, bagli: Object.fromEntries(Object.entries(bagli).filter(([a, b]) => a !== b && !sets.still.has(a) && !g.some(q => q.id === a && q.tip !== 'mil') && g.some(q => q.id === b))) };
}
const diz = (ad, z) => ad.join(' ve ') + z;
function bagla(A, B, uyari) {
  const cyc = q => q.og.some(isCycloid), govdesi = q => q.og.some(o => o.tip === 'cycloidHousing'), oneri = [];
  if (A.tip !== 'dogru' && B.tip !== 'dogru' && !(cyc(A) && cyc(B)) && !govdesi(A) && !govdesi(B) && ayniEksen(A.og[0], B.og[0]) && A.og.some(a => B.og.some(b => !(a.tip === 'ic' ? b.tip !== 'ic' : b.tip === 'ic') && ortakBoy(a, b) > -.05))) return { a: A.id, b: B.id, tip: 'mil', oran: Math.sign(nok(A.n, B.n)) };
  for (const a of A.og) for (const b of B.og) {
    const ozel = specialLink(A, B, a, b); if (ozel) { if (!ozel.warn) return ozel; oneri.push(ozel.warn); continue; }
    if (a.tip === 'dogru' || b.tip === 'dogru') { if (a.tip === b.tip) continue; const k = a.tip === 'dogru' ? a : b, d = k === a ? b : a; if (d.tip !== 'dis' || Math.abs(nok(k.n, d.n)) < .9999 || Math.abs(k.m - d.m) > .01 * k.m || ortakBoy(d, k) < .2) continue; const u = cik(d.o, k.o), y = nok(u, k.ust), x = nok(u, k.yon); if (y <= 0 || Math.abs(y - idealDistance(d, k)) > .4 * k.m || Math.abs(x) > k.L / 2) continue; if (d.balik || Math.abs(d.helis + k.helis) > .5) { uyari.push(diz([A.ad, B.ad], k.helis || d.balik ? ': helisleri birbirine uymuyor. Kremayerin helisi dişlininkinin eksilisi olmalı' : ': helis dişli düz kremayerle çalışmaz')); continue; } if (d.arc && !sectorRoom(d, contactDirection(d, k)).faces) continue;
      return { a: A.id, b: B.id, tip: 'kremayer', oran: d.r * nok(vek(d.n, k.ust.map(v => -v)), k.yon), donen: k === a ? B.id : A.id, x, L: k.L, d, k }; }
    const s = Math.sign(nok(a.n, b.n)); if (Math.abs(nok(a.n, b.n)) < .9999) continue; const w = cik(b.o, a.o), D = boy(vek(w, a.n));
    if (a.tip === 'kasnak' && b.tip === 'kasnak') { if (a.ad === b.ad && ortakBoy(a, b) > Math.min(1, (a.b - a.a) / 2) && D > a.r + b.r + .5) return { a: A.id, b: B.id, tip: 'kayis', oran: s * a.z / b.z, ka: a, kb: b }; continue; }
    const disli = t => t.tip === 'dis' || t.tip === 'ic'; if (!disli(a) || !disli(b) || a.tip === 'ic' && b.tip === 'ic' || ortakBoy(a, b) < .2) continue; const ic = a.tip === 'ic' || b.tip === 'ic', hedef = idealDistance(a, b), m = Math.max(a.m, b.m);
    if (Math.abs(a.m - b.m) > .01 * m) { if (Math.abs(D - hedef) < .6 * m && !ic) uyari.push(`${A.ad} ve ${B.ad}: modülleri farklı, dişleri birbirine uymaz`); continue; }
    if (Math.abs(D - hedef) > .4 * m) { if (!ic && D < hedef && D > .1) uyari.push(`${A.ad} ve ${B.ad} iç içe. Eksen aralığı ${yaz(hedef)} mm olmalı, şu an ${yaz(D)} mm`); else if (!ic && D < hedef + 1.6 * m) uyari.push(`${A.ad} ve ${B.ad} tam kavramıyor. Eksen aralığı ${yaz(hedef)} mm olmalı, şu an ${yaz(D)} mm`); continue; }
    if (!!a.balik !== !!b.balik || Math.abs(a.helis + b.helis * (ic ? -1 : 1)) > .5) { uyari.push(`${A.ad} ve ${B.ad}: helisleri birbirine uymuyor${ic ? '' : '. Birinin helis açısını eksi yap'}`); continue; }
    if ([[a, b], [b, a]].some(([q, r]) => q.arc && !sectorRoom(q, contactDirection(q, r)).faces)) continue;
    return { a: A.id, b: B.id, tip: 'disli', oran: (ic ? 1 : -1) * s * a.z / b.z, da: a, db: b, ic };
  }
  uyari.push(...oneri.slice(0, 1)); return null;
}
const yaz = v => String(Math.round(v * 100) / 100).replace('.', ',');

// Motordan başlayıp bağlardan yürür. hiz: her gövdenin, motorun bir radyanına karşılık açısı (kremayerde mm). kilit: iki yoldan farklı dönmeye zorlanan parça
export const coz = solveMotion;
// Motorun t anındaki açısı: kremayer varsa uçlara gelince yavaşlayıp geri döner
export function motorAcisi(yol, aralik) { if (!aralik) return yol; const [a, b] = aralik, L = b - a; if (!(L > 1e-6)) return 0; const f0 = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * (0 - a) / L))); return a + L * (1 - Math.cos(f0 + yol * 2 / L)) / 2; }

// Rodrigues: n ekseni çevresinde q açısı, o noktasından geçen eksen. 4×4, sütun sütun
export function donMat(o, n, q) { const c = Math.cos(q), s = Math.sin(q), t = 1 - c, [x, y, z] = n, R = [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c], p = cik(o, uyg(R, o)); return [R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, ...p, 1]; }
const kayMat = v => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...v, 1];
/** Gövdenin motor q açısındayken aldığı yer; düzgün dönmeyenler (Cenevre, cırcır, sikloid) kendi eğrisini izler */
export const govdeYeri = (g, C, q) => { const c = C.egri?.get(g.id); return c?.pose ? c.pose(q) : c ? govdeMat(g, 1, c.angle(q)) : govdeMat(g, C.hiz.get(g.id), q); };
export const govdeMat = (g, h, q) => g.mat ? g.mat(h * q) : g.tip === 'dogru' ? kayMat(g.yon.map(v => v * h * q)) : donMat(g.o, g.n, h * q);

// Motorun gövdesi durur, yalnız mili döner. Mil, hacmi mil kadar olan ayrık katıdır
export const motorMili = (o, hacim) => hacim < Math.PI * o.r * o.r * (o.b - o.a + 3 * o.k) * 1.02;

/** Çalışırken yer değiştiren ve duran katılar. katilar: Map(id → Manifold), atla: çarpması aranmayan (ezilen) parçalar */
export function cisimler(M, C, katilar, atla = new Set()) {
  const l = []; for (const [id, m] of katilar) {
    if (atla.has(id)) continue; const g = M.govde.find(q => q.id === id), ev = M.govde.find(q => q.id === M.bagli[id]); if (g?.tip === 'planet') continue;
    if (g?.tip === 'motor') { const h = C.hiz.get(id) ?? 0; for (const k of m.decompose()) l.push(motorMili(g.og[0], k.volume()) && h ? { id, m: k, sil: true, g, h } : { id, m: k, sil: true }); continue; }
    const s = g && C.hiz.has(id) && !M.bagli[id] ? g : ev, h = s && C.hiz.get(s.id); l.push(s && (h || C.egri?.has(s.id)) ? { id, m, g: s, h, C } : { id, m });
  }
  return l;
}
const birlikte = (a, b) => a.g?.rigid || b.g?.rigid ? a.g?.rigid === b.g?.rigid : !a.g && !b.g || a.g && b.g && (a.g === b.g || a.g.tip !== 'dogru' && b.g.tip !== 'dogru' && ayniEksen(a.g, b.g) && Math.abs(a.h - b.h * Math.sign(nok(a.g.n, b.g.n))) < 1e-9 && !a.C?.egri?.has(a.g.id) && !b.C?.egri?.has(b.g.id));
/** Verilen motor açısında birbirine giren parçalar: [{ a, b, hacim }] */
export function carpanlar(l, q, esik = .5) {
  const y = [], s = []; try { for (const c of l) y.push(c.g ? c.m.transform(c.C?.egri?.has(c.g.id) ? govdeYeri(c.g, c.C, q) : govdeMat(c.g, c.h, q)) : c.m); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { if (birlikte(l[i], l[j]) || l[i].id === l[j].id) continue; const k = y[i].intersect(y[j]); let v; try { v = k.volume(); } finally { k.delete(); } if (v > esik + (l[i].g?.bites?.get(l[j].id) || l[j].g?.bites?.get(l[i].id) || 0)) s.push({ a: l[i].id, b: l[j].id, hacim: v }); } } finally { y.forEach((m, i) => { if (l[i].g) m.delete(); }); } return s;
}
/** En yavaş parça da bir tam tur atana dek (en çok 12 motor turu) bakılacak yollar */
export function turYollari(C, n) { if (C.aralik) { n ||= 72; const L = C.aralik[1] - C.aralik[0]; return Array.from({ length: n }, (_, i) => i / n * Math.PI * L); } const h = [...C.hiz.values()].map(Math.abs).filter(v => v > 1e-6), t = Math.min(12, Math.max(1, C.cycles || 1, 1 / Math.min(...h))); n ||= Math.max(72, Math.ceil(t * 36)); return Array.from({ length: n }, (_, i) => i / n * t * TAU * (C.yon || 1)); }

// Planet takımı tek parçadır ama içi ayrı ayrı döner: güneş motorla, gezegenler çevresinde, çember durur. merkez: ayrılmış gövdenin kutu ortası; q: girişin açısı
export function icHareket(o, merkez, boyut) {
  const w = cik(merkez, o.o), ek = nok(w, o.n), d = top(w, o.n, -ek), uz = boy(d), c = top(o.o, d);
  const hc = o.zs / (o.zs + o.zr), hp = hc - (1 - hc) * o.zs / o.zp; if (uz > o.r / 2) return q => { const y = donMat(o.o, o.n, hc * q), k = [0, 1, 2].map(r => y[r] * c[0] + y[r + 4] * c[1] + y[r + 8] * c[2] + y[r + 12]), m = donMat([0, 0, 0], o.n, hp * q), v = uyg([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]], c); return [...m.slice(0, 12), ...cik(k, v), 1]; }; return boyut > o.m * (o.zs + 4) ? () => kayMat([0, 0, 0]) : q => donMat(o.o, o.n, q);
}

// Dişlerin çizildiği açı farkı: tamsa 0; kapanması için b dişlisinin dönmesi gereken açı (radyan)
export function disKaymasi(b) {
  const kalan = (v, p) => { const q = v - Math.round(v / p) * p; return q; }, ac = (d, u) => { const t = vek(d.n, d.e); return Math.atan2(nok(u, t), nok(u, d.e)); };
  if (b.rel || b.orbit || b.housing) return specialPhase(b);
  if (b.tip === 'disli') { const { da, db, ic } = b, w = cik(db.o, da.o), u = birim(cik(w, da.n.map(v => v * nok(w, da.n)))), y = ic && da.r < db.r ? u.map(v => -v) : u, s = Math.sign(nok(da.n, db.n)), k = nok(w, da.n), h = Math.max(da.a, Math.min(k + s * db.a, k + s * db.b)), bur = (d, z) => d.helis ? z * Math.tan(d.helis * Math.PI / 180) / d.r : 0;
    const fa = kalan(bur(da, h) - ac(da, y), TAU / da.z) * da.r, vb = ic ? y : y.map(v => -v), hb = s * (h - k), fb = kalan(bur(db, hb) - ac(db, vb), TAU / db.z) * db.r, P = Math.PI * da.m; // t = n×y yönünde dişin yeri. İç dişlinin 0 açısında diş değil boşluk vardır
    const yb = s * (ic ? 1 : -1); return kalan((fa + (ic ? 0 : P / 2)) * yb - fb, P) / db.r; }
  if (b.tip === 'kremayer') { const { d, k } = b, u = k.ust.map(v => -v), t = vek(d.n, u), y = nok(t, k.yon), P = Math.PI * d.m, fd = kalan((d.helis ? nok(cik(k.o, d.o), d.n) * Math.tan(d.helis * Math.PI / 180) / d.r : 0) - ac(d, u), TAU / d.z) * d.r, x = b.x + k.L / 2 - P / 2; return kalan((kalan(-x, P) + P / 2) * y - fd, P) / d.r; }
  return 0;
}
// Dişleri birbirine oturtur: motordan başlayıp her dişliyi bir öncekine göre döndürür. Dönüş: [{ id, aci }]
export function hizala(dugumler, ayar, motor) {
  const cvr = new Map(), kilitli = new Set(dugumler.filter(d => d.kilit).map(d => d.id)); let l = dugumler; { const M = mekanizma(l, ayar), b = M.bag.find(b => kilitli.has(b.a) || kilitli.has(b.b)); if (b && !kilitli.has(motor)) motor = kilitli.has(b.a) ? b.a : b.b; } // kilitli dişli yerinde kalır, ötekiler ona uyar
  for (let tur = 0; tur < 60; tur++) {
    const M = mekanizma(l, ayar), g = new Map(M.govde.map(q => [q.id, q])), gor = new Set([motor]), sira = [motor]; let is = null;
    while (sira.length && !is) { const id = sira.shift(); for (const b of M.bag) { if (b.a !== id && b.b !== id) continue; const o = b.a === id ? b.b : b.a; if (gor.has(o)) continue; gor.add(o); sira.push(o); if (cvr.has(o) || kilitli.has(o) || !hasTeeth(b)) continue; const q = b.tip === 'kremayer' && b.donen !== o ? -disKaymasi(b) * b.oran : disKaymasi(b.tip === 'kremayer' || b.b === o ? b : ters(b)); cvr.set(o, q); if (Math.abs(q) > 1e-5) { is = [o, q]; break; } } }
    if (!is) break; const o = g.get(is[0]); l = l.map(d => d.id === o.id ? turnNode(d, o, is[1], ayar.deg) : d);
  }
  return l;
}
const ters = b => ({ ...b, a: b.b, b: b.a, da: b.db, db: b.da });
const yuv = v => Math.round(v * 1e4) / 1e4 || 0;
export function turnNode(d, g, q, deg = {}) { const n = a => [0, 1, 2].map(i => hesapla(a?.[i] ?? 0, deg)); if (g.tip === 'dogru') return { ...d, kon: top(n(d.kon), g.yon, q).map(yuv) }; const m = donMat(g.o, g.n, q), k = n(d.kon), Q = [...g.n.map(v => v * Math.sin(q / 2)), Math.cos(q / 2)]; return { ...d, kon: [0, 1, 2].map(r => yuv(m[r] * k[0] + m[r + 4] * k[1] + m[r + 8] * k[2] + m[r + 12])), don: qToAci(quatMultiply(Q, aciToQ(n(d.don)))).map(yuv) }; }
