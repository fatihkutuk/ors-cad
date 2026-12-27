// Dışarıdan dosya alma: STL, OBJ, 3MF (üçgen ağı) ve SVG (çizim).
import { unzipSync, strFromU8 } from 'fflate';
function kaynas(p) { // aynı noktaları birleştir
  const m = new Map(), v = [], u = new Uint32Array(p.length / 3); for (let i = 0; i < u.length; i++) { const k = `${Math.round(p[i * 3] * 1e4)},${Math.round(p[i * 3 + 1] * 1e4)},${Math.round(p[i * 3 + 2] * 1e4)}`; let n = m.get(k); if (n === undefined) { n = v.length / 3; m.set(k, n); v.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); } u[i] = n; }
  const t = []; for (let i = 0; i < u.length; i += 3) if (u[i] !== u[i + 1] && u[i + 1] !== u[i + 2] && u[i] !== u[i + 2]) t.push(u[i], u[i + 1], u[i + 2]); return { v: new Float32Array(v), u: new Uint32Array(t) };
}
export function stlOku(tampon) {
  const d = new DataView(tampon), n = tampon.byteLength > 84 ? d.getUint32(80, true) : 0;
  if (n && 84 + n * 50 === tampon.byteLength) { const p = new Float32Array(n * 9); for (let i = 0; i < n; i++) for (let j = 0; j < 9; j++) p[i * 9 + j] = d.getFloat32(84 + i * 50 + 12 + j * 4, true); return kaynas(p); }
  const p = [...new TextDecoder().decode(tampon).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap(m => [+m[1], +m[2], +m[3]]); if (!p.length || p.length % 9 || p.some(x => !Number.isFinite(x))) throw new Error('STL okunamadı'); return kaynas(p);
}
export function objOku(s) { const v = [], u = []; for (const l of s.split('\n')) { const p = l.trim().split(/\s+/); if (p[0] === 'v') v.push(+p[1], +p[2], +p[3]); if (p[0] === 'f') { const q = p.slice(1).map(x => { const i = parseInt(x); return i < 0 ? v.length / 3 + i : i - 1; }); for (let i = 2; i < q.length; i++) u.push(q[0], q[i - 1], q[i]); } } if (!u.length) throw new Error('OBJ içinde yüzey yok'); return kaynas(u.flatMap(i => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]])); }
export function ucmfOku(tampon) {
  const z = unzipSync(new Uint8Array(tampon)), ad = Object.keys(z).filter(k => k.endsWith('.model')), out = []; if (!ad.length) throw new Error('3MF içinde model yok');
  for (const a of ad) for (const m of strFromU8(z[a]).matchAll(/<object\b([^>]*)>([\s\S]*?)<\/object>/g)) { const al = (s, k) => +new RegExp(`\\b${k}="([^"]+)"`).exec(s)?.[1], v = [...m[2].matchAll(/<vertex\b([^>]*)>/g)].flatMap(q => [al(q[1], 'x'), al(q[1], 'y'), al(q[1], 'z')]), u = [...m[2].matchAll(/<triangle\b([^>]*)>/g)].flatMap(q => [al(q[1], 'v1'), al(q[1], 'v2'), al(q[1], 'v3')]); if (u.length) out.push({ ad: /name="([^"]*)"/.exec(m[1])?.[1], ...kaynas(u.flatMap(i => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]])) }); }
  if (!out.length) throw new Error('3MF içinde üçgen ağı yok'); return out;
}
// Modeli tablanın ortasına, sıfır yüksekliğine oturtur
export function otur({ v, u }) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < v.length; i++) { a[i % 3] = Math.min(a[i % 3], v[i]); b[i % 3] = Math.max(b[i % 3], v[i]); } const o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]; return { v: v.map((x, i) => x - o[i % 3]), u }; }
export async function svgOku(metin) {
  const { SVGLoader } = await import('three/addons/loaders/SVGLoader.js'), c = []; for (const p of new SVGLoader().parse(metin).paths) { const st = p.userData?.style || {}; for (const s of p.subPaths) { const n = s.getPoints(10).map(q => [q.x, -q.y]); if (n.length > 1 && Math.hypot(n[0][0] - n.at(-1)[0], n[0][1] - n.at(-1)[1]) < 1e-4) n.pop(); if (n.length > 2 && st.fill !== 'none') c.push(n); } }
  if (!c.length) throw new Error('SVG içinde dolu bir şekil yok. Çizgileri "yola çevir" ile dolu şekle dönüştür'); const h = c.flat(), x = h.map(q => q[0]), y = h.map(q => q[1]), enk = (l, f) => l.reduce((a, b) => f(a, b)), x0 = enk(x, Math.min), x1 = enk(x, Math.max), y0 = enk(y, Math.min), y1 = enk(y, Math.max), k = 50 / Math.max(x1 - x0, y1 - y0); return c.map(n => n.map(q => [(q[0] - (x0 + x1) / 2) * k, (q[1] - (y0 + y1) / 2) * k].map(v => Math.round(v * 1e4) / 1e4)));
}
