// Eskiz şekillerinin kutusu, kutudan boyutlandırılması ve döndürülmesi. Arayüzden bağımsızdır.
import { yolNokta } from './eskizyol.js';
const yv = v => Math.round(v * 1000) / 1000 || 0, D = Math.PI / 180, enAz = .1;
const kanalUc = s => { const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1; return [(s.b[0] - s.a[0]) / L, (s.b[1] - s.a[1]) / L]; };
export function kutu(s) {
  if (s.m) return [s.m[0] - s.r, s.m[1] - s.r, s.m[0] + s.r, s.m[1] + s.r];
  const l = s.tur === 'cokgen' ? yolNokta(s.n, s.acik) : [s.a, s.b], x = l.map(p => p[0]), y = l.map(p => p[1]), r = s.tur === 'kanal' ? s.r : 0; return [Math.min(...x) - r, Math.min(...y) - r, Math.max(...x) + r, Math.max(...y) + r];
}
// Boyutlandırma kareleri: [ad, x, y]. ad, tutulan kenarın yönüdür: "1,0" sağ kenar
export function kareler(s, pay = 0) {
  if (s.tur === 'kanal') { const [x, y] = kanalUc(s), o = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2]; return [['ub', s.b[0] + x * s.r, s.b[1] + y * s.r], ['ua', s.a[0] - x * s.r, s.a[1] - y * s.r], ['ug', o[0] - y * s.r, o[1] + x * s.r], ['uh', o[0] + y * s.r, o[1] - x * s.r]]; }
  const [x0, y0, x1, y1] = kutu(s), X = [x0 - pay, (x0 + x1) / 2, x1 + pay], Y = [y0 - pay, (y0 + y1) / 2, y1 + pay], l = []; for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) if ((i || j) && !(i && x1 - x0 < 1e-6) && !(j && y1 - y0 < 1e-6)) l.push([`${i},${j}`, X[i + 1], Y[j + 1]]); return l;
}
// Şekli bir kutudan ötekine taşır. Daire ve düzgün çokgen her zaman yuvarlak kalır.
export function sigdir(s, e, y) {
  const o = structuredClone(s), kx = (e[2] - e[0]) > 1e-6 ? (y[2] - y[0]) / (e[2] - e[0]) : 1, ky = (e[3] - e[1]) > 1e-6 ? (y[3] - y[1]) / (e[3] - e[1]) : 1, f = p => [yv(y[0] + (p[0] - e[0]) * kx), yv(y[1] + (p[1] - e[1]) * ky)];
  if (o.m) { o.r = yv(Math.min(y[2] - y[0], y[3] - y[1]) / 2); o.m = [yv((y[0] + y[2]) / 2), yv((y[1] + y[3]) / 2)]; } else if (o.n) o.n = o.n.map(p => p[2] ? [...f(p), p[2]] : f(p)); else { o.a = f(o.a); o.b = f(o.b); } return o;
}
// Tutulan kareyi p noktasına götürür; karşı kenar yerinde kalır
export function karele(s, ad, p) {
  if (ad[0] === 'u') { const o = structuredClone(s), [x, y] = kanalUc(s); if (ad === 'ug' || ad === 'uh') { o.r = Math.max(enAz, yv(Math.abs((p[0] - s.a[0]) * -y + (p[1] - s.a[1]) * x))); return o; } const [bir, iki, k] = ad === 'ub' ? ['b', 'a', 1] : ['a', 'b', -1], u = Math.max(enAz, ((p[0] - s[iki][0]) * x + (p[1] - s[iki][1]) * y) * k - s.r); o[bir] = [yv(s[iki][0] + x * u * k), yv(s[iki][1] + y * u * k)]; return o; }
  const [i, j] = ad.split(',').map(Number), e = kutu(s), y = [...e]; if (i > 0) y[2] = Math.max(e[0] + enAz, p[0]); if (i < 0) y[0] = Math.min(e[2] - enAz, p[0]); if (j > 0) y[3] = Math.max(e[1] + enAz, p[1]); if (j < 0) y[1] = Math.min(e[3] - enAz, p[1]);
  if (s.m) { const d = i && j ? Math.max(y[2] - y[0], y[3] - y[1]) : i ? y[2] - y[0] : y[3] - y[1]; if (i) { if (i > 0) y[2] = y[0] + d; else y[0] = y[2] - d; } else { y[0] = s.m[0] - d / 2; y[2] = s.m[0] + d / 2; } if (j) { if (j > 0) y[3] = y[1] + d; else y[1] = y[3] - d; } else { y[1] = s.m[1] - d / 2; y[3] = s.m[1] + d / 2; } }
  return sigdir(s, e, y);
}
// Köşesi yuvarlak olabilen dikdörtgenin çizgi hali: döndürülünce buna çevrilir
export function cizgiYap(s) {
  const [x0, y0, x1, y1] = kutu(s), r = Math.min(s.yr || 0, (x1 - x0) / 2, (y1 - y0) / 2), k = Math.tan(22.5 * D), n = r > .01 ? [[x0 + r, y0], [x1 - r, y0, k], [x1, y0 + r], [x1, y1 - r, k], [x1 - r, y1], [x0 + r, y1, k], [x0, y1 - r], [x0, y0 + r, k]] : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; return { tur: 'cokgen', n, ...(s.delik ? { delik: true } : {}) };
}
export function rotateShape(s, aci) {
  const [x0, y0, x1, y1] = kutu(s), o = [(x0 + x1) / 2, (y0 + y1) / 2], c = Math.cos(aci * D), S = Math.sin(aci * D), f = p => { const x = p[0] - o[0], y = p[1] - o[1], q = [yv(o[0] + x * c - y * S), yv(o[1] + x * S + y * c)]; if (p[2]) q.push(p[2]); return q; };
  if (!aci) return structuredClone(s); if (s.m) return s.k ? { ...structuredClone(s), aci: yv((s.aci || 0) + aci) } : structuredClone(s); if (s.tur === 'kanal') return { ...structuredClone(s), a: f(s.a), b: f(s.b) };
  if (s.tur === 'dortgen') { if (Math.abs(aci % 90) < 1e-6) return { ...structuredClone(s), a: f(s.a), b: f(s.b) }; s = cizgiYap(s); } return { ...structuredClone(s), n: s.n.map(f) };
}
