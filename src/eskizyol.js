// Eskiz yolları: çizgi noktası [x, y] ya da [x, y, kavis]. kavis, o noktadan sonrakine giden yayın tan(açı/4) değeridir.
export function yayNokta(a, b, k, n) { if (!k) return []; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (!L) return []; const t = 4 * Math.atan(k), r = L / 2 / Math.sin(t / 2), h = L / 2 / Math.tan(t / 2), mx = (a[0] + b[0]) / 2 - dy / L * h, my = (a[1] + b[1]) / 2 + dx / L * h, a0 = Math.atan2(a[1] - my, a[0] - mx), N = n || Math.max(4, Math.ceil(Math.abs(t) * Math.max(Math.abs(r), 3) / .8), Math.ceil(Math.abs(t) / .16)); return Array.from({ length: Math.min(N, 180) - 1 }, (_, i) => { const q = a0 + t * (i + 1) / Math.min(N, 180); return [mx + Math.abs(r) * Math.cos(q), my + Math.abs(r) * Math.sin(q)]; }); }
export function yolNokta(n, acik) { const o = []; n.forEach((p, i) => { o.push([p[0], p[1]]); if (p[2] && (i < n.length - 1 || !acik)) o.push(...yayNokta(p, n[(i + 1) % n.length], p[2])); }); return o; }
export const duzgunNokta = s => Array.from({ length: s.k }, (_, i) => { const a = (s.aci || 0) * Math.PI / 180 + i / s.k * 2 * Math.PI; return [s.m[0] + s.r * Math.cos(a), s.m[1] + s.r * Math.sin(a)]; });
// Dizmede kullanılacak yol: önce açık çizgi, yoksa en uzun kapalı şekil
const yay = (m, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [m[0] + r * Math.cos(q), m[1] + r * Math.sin(q)]; });
function sekilYolu(s) {
  if (s.tur === 'daire') return typeof s.r === 'number' ? yay(s.m, s.r, 0, 2 * Math.PI, 96).slice(0, -1) : null; if (s.tur === 'duzgun') return duzgunNokta(s);
  if (s.tur === 'dortgen') return [[s.a[0], s.a[1]], [s.b[0], s.a[1]], [s.b[0], s.b[1]], [s.a[0], s.b[1]]];
  if (s.tur === 'kanal') { const a = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]); return [...yay(s.a, s.r, a + Math.PI / 2, a + 1.5 * Math.PI, 32), ...yay(s.b, s.r, a - Math.PI / 2, a + Math.PI / 2, 32)]; }
  return s.n?.length > 1 ? yolNokta(s.n, s.acik) : null;
}
const boylar = (n, kapali) => { const L = [0], p = kapali ? [...n, n[0]] : n; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { L, p }; };
export function yolBul(eskiz) { const l = (eskiz?.sekiller || []).map(s => ({ n: sekilYolu(s), kapali: !s.acik })).filter(q => q.n), a = l.filter(q => !q.kapali), h = a.length ? a : l; return h.length ? h.reduce((x, y) => boylar(y.n, y.kapali).L.at(-1) > boylar(x.n, x.kapali).L.at(-1) ? y : x) : null; }
// Yol üstünde eşit aralıklı adet yer: nokta ve o yerdeki yön açısı
export function yolBol(n, kapali, adet) {
  const { L, p } = boylar(n, kapali), top = L.at(-1); return Array.from({ length: adet }, (_, i) => { const h = adet > 1 ? top * i / (kapali ? adet : adet - 1) : 0; let j = 0; while (j < L.length - 2 && L[j + 1] <= h + 1e-9) j++; const t = (h - L[j]) / (L[j + 1] - L[j] || 1), a = p[j], b = p[j + 1]; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; });
}
