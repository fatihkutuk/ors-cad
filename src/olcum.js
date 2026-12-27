// Ölçme hesapları: yakalanacak noktalar, iki seçimin ilişkisi, iki gövde arasındaki en kısa aralık. DOM'suz.
import { yuzBul, v3cik as cik, v3nok as nok, v3vek as vek, v3bir as bir, v3boy as boy } from './topoloji.js';
import { daireler } from './vida.js';
const ekle = (a, d, t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t], sik = t => Math.max(0, Math.min(1, t));
// Gövdenin ölçülecek yerleri: köşeler, düz kenarların ortası, daire merkezleri, kenar zincirleri
export function yerler(T) {
  const kose = new Map(), orta = [], kenar = [], D = daireler(T), merkez = [];
  for (const d of D) if (!merkez.some(m => boy(cik(m.p, d.c)) < 1e-3 && Math.abs(m.r - d.r) < 1e-2)) merkez.push({ p: d.c, r: d.r, n: d.n });
  for (const z of T.zincir) {
    const P = z.nokta.map(i => T.P[i]); let uz = 0; for (let i = 1; i < P.length; i++) uz += boy(cik(P[i], P[i - 1])); const duz = !z.kapali && uz - boy(cik(P.at(-1), P[0])) < 1e-3 * uz;
    const o = z.kapali && D.find(d => P.every(q => Math.abs(boy(cik(q, d.c)) - d.r) < d.r * .01 + .02)); kenar.push({ P, uz, duz, ...(duz ? { yon: bir(cik(P.at(-1), P[0])) } : {}), ...(o ? { c: o.c, r: o.r, n: o.n } : {}) });
    if (!z.kapali) for (const i of [z.nokta[0], z.nokta.at(-1)]) kose.set(i, T.P[i]); if (duz && uz > .5) orta.push(ekle(P[0], cik(P.at(-1), P[0]), .5));
  }
  return { kose: [...kose.values()], orta, merkez, kenar };
}
// Tıklanan yüz düz mü: komşusuna yumuşak dönen yüz kavislidir
export function duzMu(T, p, n) { const y = yuzBul(T, p, n); if (!y) return false; const ic = new Set(y.ucgen); return !y.ucgen.some(t => { const u = T.U[t]; return [[0, 1], [1, 2], [2, 0]].some(([i, j]) => { const o = T.yari.get(T.anah(u[j], u[i])); return o !== undefined && !ic.has(o) && nok(T.N[o], y.n) > .9; }); }); }
// İki seçim arasında ne okunur. Seçim: { tur, p, n?, yon?, r?, c? }
export function iliski(a, b) {
  const d = cik(b.p, a.p), s = { uzak: boy(d), d: d.map(Math.abs) }, yz = q => !!q.n && (q.tur === 'yuz' || q.tur === 'tabla');
  if (yz(a) && yz(b)) { const c = Math.abs(nok(a.n, b.n)); if (c > .99999) s.dik = Math.abs(nok(d, a.n)); else s.aci = Math.acos(Math.min(1, c)) * 180 / Math.PI; }
  else if (a.yon && b.yon) { const c = Math.abs(nok(a.yon, b.yon)); if (c > .99999) s.dik = boy(vek(d, a.yon)); else s.aci = Math.acos(Math.min(1, c)) * 180 / Math.PI; }
  else if (yz(a) !== yz(b)) s.dik = Math.abs(nok(d, (yz(a) ? a : b).n));
  if (a.c && b.c) s.merkez = boy(cik(b.c, a.c)); return s;
}

// --- iki gövde arasındaki en kısa aralık: kutu ağacıyla
function agac({ v, u }) {
  const n = u.length / 3, sira = Uint32Array.from({ length: n }, (_, i) => i), orta = new Float64Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) orta[i * 3 + j] = (v[u[i * 3] * 3 + j] + v[u[i * 3 + 1] * 3 + j] + v[u[i * 3 + 2] * 3 + j]) / 3;
  const kur = (a, b) => {
    const k = [1e18, 1e18, 1e18, -1e18, -1e18, -1e18]; for (let i = a; i < b; i++) for (let c = 0; c < 3; c++) for (let j = 0; j < 3; j++) { const q = v[u[sira[i] * 3 + c] * 3 + j]; if (q < k[j]) k[j] = q; if (q > k[j + 3]) k[j + 3] = q; }
    if (b - a <= 4) return { k, a, b }; let e = 0; for (const j of [1, 2]) if (k[j + 3] - k[j] > k[e + 3] - k[e]) e = j; const o = (a + b) >> 1; sira.subarray(a, b).sort((x, y) => orta[x * 3 + e] - orta[y * 3 + e]); return { k, a, b, sol: kur(a, o), sag: kur(o, b) };
  };
  return { kok: kur(0, n), uc: i => [0, 1, 2].map(c => { const q = u[sira[i] * 3 + c] * 3; return [v[q], v[q + 1], v[q + 2]]; }) };
}
const kutuUzak = (a, b) => { let t = 0; for (let j = 0; j < 3; j++) { const d = Math.max(0, a[j] - b[j + 3], b[j] - a[j + 3]); t += d * d; } return t; };
function noktaUcgen(p, [a, b, c]) {
  const n = vek(cik(b, a), cik(c, a)), nn = nok(n, n); if (nn > 1e-18) { const q = ekle(p, n, -nok(cik(p, a), n) / nn); if ([[a, b], [b, c], [c, a]].every(([x, y]) => nok(vek(cik(y, x), cik(q, x)), n) >= 0)) return q; }
  let en = null, e = 1e18; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const d = cik(y, x), q = ekle(x, d, sik(nok(cik(p, x), d) / (nok(d, d) || 1))), t = nok(cik(p, q), cik(p, q)); if (t < e) { e = t; en = q; } } return en;
}
function cizgiCizgi(p, q, r, s) {
  const d1 = cik(q, p), d2 = cik(s, r), w = cik(p, r), a = nok(d1, d1) || 1e-18, e = nok(d2, d2) || 1e-18, f = nok(d2, w), c = nok(d1, w), b = nok(d1, d2), pay = a * e - b * b; let x = pay > 1e-12 * a * e ? sik((b * f - c * e) / pay) : 0, y = (b * x + f) / e; if (y < 0) { y = 0; x = sik(-c / a); } else if (y > 1) { y = 1; x = sik((b - c) / a); } return [ekle(p, d1, x), ekle(r, d2, y)];
}
function delip([a, b], [x, y, z]) { const n = vek(cik(y, x), cik(z, x)), d = cik(b, a), k = nok(n, d); if (Math.abs(k) < 1e-12) return null; const t = nok(cik(x, a), n) / k; if (t < 0 || t > 1) return null; const q = ekle(a, d, t); return [[x, y], [y, z], [z, x]].every(([i, j]) => nok(vek(cik(j, i), cik(q, i)), n) >= 0) ? q : null; }
function ucgenUcgen(A, B) {
  let en = 1e18, s = null; const dene = (p, q) => { const d = cik(p, q), t = nok(d, d); if (t < en) { en = t; s = [p, q]; } }, K = X => [[X[0], X[1]], [X[1], X[2]], [X[2], X[0]]], ka = K(A), kb = K(B);
  for (const p of A) dene(p, noktaUcgen(p, B)); for (const p of B) dene(noktaUcgen(p, A), p); for (const x of ka) for (const y of kb) dene(...cizgiCizgi(...x, ...y));
  if (en > 0) { for (const x of ka) { const q = delip(x, B); if (q) dene(q, q); } for (const x of kb) { const q = delip(x, A); if (q) dene(q, q); } } return [en, s];
}
// Dönen: { uzak, a, b }; yüzeyler kesişiyorsa uzak 0
export function enKisa(A, B) {
  const X = agac(A), Y = agac(B); let en = 1e18, s = null; const bak = (a, b, t) => {
    if (t >= en) return; if (!a.sol && !b.sol) { for (let i = a.a; i < a.b; i++) { const U = X.uc(i); for (let j = b.a; j < b.b; j++) { const [d, q] = ucgenUcgen(U, Y.uc(j)); if (d < en) { en = d; s = q; } } } return; }
    const l = a.sol && (!b.sol || a.b - a.a >= b.b - b.a) ? [[a.sol, b], [a.sag, b]] : [[a, b.sol], [a, b.sag]]; for (const q of l.map(([x, y]) => [x, y, kutuUzak(x.k, y.k)]).sort((x, y) => x[2] - y[2])) { bak(...q); if (en === 0) return; }
  }; bak(X.kok, Y.kok, kutuUzak(X.kok.k, Y.kok.k)); return s && { uzak: Math.sqrt(en), a: s[0], b: s[1] };
}
