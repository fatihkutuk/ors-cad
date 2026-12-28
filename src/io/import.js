// Dışarıdan dosya alma: STL, OBJ, 3MF (üçgen ağı) ve SVG (çizim).
import { unzipSync, strFromU8 } from 'fflate';
function weldTogether(p) {
  // aynı noktaları birleştir
  const m = new Map(),
    v = [],
    u = new Uint32Array(p.length / 3);
  for (let i = 0; i < u.length; i++) {
    const k = `${Math.round(p[i * 3] * 1e4)},${Math.round(p[i * 3 + 1] * 1e4)},${Math.round(p[i * 3 + 2] * 1e4)}`;
    let n = m.get(k);
    if (n === undefined) {
      n = v.length / 3;
      m.set(k, n);
      v.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    }
    u[i] = n;
  }
  const t = [];
  for (let i = 0; i < u.length; i += 3)
    if (u[i] !== u[i + 1] && u[i + 1] !== u[i + 2] && u[i] !== u[i + 2]) t.push(u[i], u[i + 1], u[i + 2]);
  return { v: new Float32Array(v), u: new Uint32Array(t) };
}
export function stlOku(buffer) {
  const d = new DataView(buffer),
    n = buffer.byteLength > 84 ? d.getUint32(80, true) : 0;
  if (n && 84 + n * 50 === buffer.byteLength) {
    const p = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) for (let j = 0; j < 9; j++) p[i * 9 + j] = d.getFloat32(84 + i * 50 + 12 + j * 4, true);
    return weldTogether(p);
  }
  const p = [...new TextDecoder().decode(buffer).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap(m => [
    +m[1],
    +m[2],
    +m[3],
  ]);
  if (!p.length || p.length % 9 || p.some(x => !Number.isFinite(x))) throw new Error('STL okunamadı');
  return weldTogether(p);
}
export function objOku(s) {
  const v = [],
    u = [];
  for (const l of s.split('\n')) {
    const p = l.trim().split(/\s+/);
    if (p[0] === 'v') v.push(+p[1], +p[2], +p[3]);
    if (p[0] === 'f') {
      const q = p.slice(1).map(x => {
        const i = parseInt(x);
        return i < 0 ? v.length / 3 + i : i - 1;
      });
      for (let i = 2; i < q.length; i++) u.push(q[0], q[i - 1], q[i]);
    }
  }
  if (!u.length) throw new Error('OBJ içinde yüzey yok');
  return weldTogether(u.flatMap(i => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]]));
}
const UNIT = { micron: 0.001, millimeter: 1, centimeter: 10, inch: 25.4, foot: 304.8, meter: 1000 };
const BM = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  multiplyMatrix = (a, b) => {
    const o = [];
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3; c++)
        o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c] + (r === 3 ? b[9 + c] : 0));
    return o;
  }; // satır vektörü: önce a, sonra b
export function readThreeMf(buffer) {
  const z = unzipSync(new Uint8Array(buffer)),
    file = new Map(),
    take = (s, k) =>
      new RegExp(`(?:^|\\s)(?:\\w+:)?${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)
        .exec(s)
        ?.slice(1)
        .find(q => q !== undefined),
    matrix = s => {
      const m = take(s, 'transform')?.trim().split(/\s+/).map(Number);
      return m?.length === 12 && m.every(Number.isFinite) ? m : BM;
    },
    path = p => p.replace(/^\//, '');
  for (const [name, content] of Object.entries(z))
    if (name.endsWith('.model')) {
      const s = strFromU8(content),
        n = new Map();
      for (const m of s.matchAll(/<(?:\w+:)?object\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?object>/g))
        n.set(take(m[1], 'id'), { name: take(m[1], 'name'), kind: take(m[1], 'type'), inner: m[2] });
      file.set(name, {
        n,
        s,
        b: UNIT[take(/<(?:\w+:)?model\b([^>]*)>/.exec(s)?.[1] || '', 'unit') || 'millimeter'] || 1,
      });
    }
  const main = [...file].find(([, d]) => /<(?:\w+:)?item\b/.test(d.s)) || [...file][0];
  if (!main) throw new Error('3MF içinde model yok');
  const out = [];
  function walk(d, no, M, name, depth) {
    const o = file.get(d)?.n.get(no);
    if (!o || depth > 20 || o.kind === 'support') return;
    if (out.length >= 1000) throw new Error("dosyada 1000'den fazla parça var");
    const v = [...o.inner.matchAll(/<(?:\w+:)?vertex\b([^>]*)>/g)].map(q => ['x', 'y', 'z'].map(k => +take(q[1], k))),
      u = [...o.inner.matchAll(/<(?:\w+:)?triangle\b([^>]*)>/g)].flatMap(q =>
        ['v1', 'v2', 'v3'].map(k => +take(q[1], k)),
      );
    if (u.length) {
      if (u.some(i => !v[i])) throw new Error('3MF üçgenleri bozuk');
      const t = v.map(p =>
          [0, 1, 2].map(c => (p[0] * M[c] + p[1] * M[3 + c] + p[2] * M[6 + c] + M[9 + c]) * main[1].b),
        ),
        inverse =
          M[0] * (M[4] * M[8] - M[5] * M[7]) - M[1] * (M[3] * M[8] - M[5] * M[6]) + M[2] * (M[3] * M[7] - M[4] * M[6]) <
          0;
      if (inverse) for (let i = 0; i < u.length; i += 3) [u[i + 1], u[i + 2]] = [u[i + 2], u[i + 1]];
      out.push({ name: o.name || name, ...weldTogether(u.flatMap(i => t[i])) });
    }
    for (const c of o.inner.matchAll(/<(?:\w+:)?component\b([^>]*)>/g))
      walk(
        take(c[1], 'path') ? path(take(c[1], 'path')) : d,
        take(c[1], 'objectid'),
        multiplyMatrix(matrix(c[1]), M),
        o.name || name,
        depth + 1,
      );
  }
  for (const m of main[1].s.matchAll(/<(?:\w+:)?item\b([^>]*)>/g))
    walk(take(m[1], 'path') ? path(take(m[1], 'path')) : main[0], take(m[1], 'objectid'), matrix(m[1]), undefined, 0);
  if (!out.length) for (const no of main[1].n.keys()) walk(main[0], no, BM, undefined, 0);
  if (!out.length) throw new Error('3MF içinde üçgen ağı yok');
  return out;
}
// Çok parçalı modeli bütün olarak ortalar, parçaların birbirine göre yeri değişmez
export function sitAll(l) {
  const s = l.map(q => {
      const a = [1e9, 1e9, 1e9],
        b = [-1e9, -1e9, -1e9];
      for (let i = 0; i < q.v.length; i++) {
        a[i % 3] = Math.min(a[i % 3], q.v[i]);
        b[i % 3] = Math.max(b[i % 3], q.v[i]);
      }
      return { a, b };
    }),
    A = [0, 1, 2].map(i => Math.min(...s.map(q => q.a[i]))),
    B = [0, 1].map(i => Math.max(...s.map(q => q.b[i]))),
    o = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[2]];
  return l.map((q, i) => ({
    name: q.name,
    ...(q.color ? { color: q.color } : {}),
    ...sit(q),
    position: [(s[i].a[0] + s[i].b[0]) / 2 - o[0], (s[i].a[1] + s[i].b[1]) / 2 - o[1], s[i].a[2] - o[2]].map(
      v => Math.round(v * 1e4) / 1e4,
    ),
  }));
}
// Modeli tablanın ortasına, sıfır yüksekliğine oturtur
export function sit({ v, u }) {
  const a = [1e9, 1e9, 1e9],
    b = [-1e9, -1e9, -1e9];
  for (let i = 0; i < v.length; i++) {
    a[i % 3] = Math.min(a[i % 3], v[i]);
    b[i % 3] = Math.max(b[i % 3], v[i]);
  }
  const o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]];
  return { v: v.map((x, i) => x - o[i % 3]), u };
}
export async function readSvg(caption) {
  const { SVGLoader } = await import('three/addons/loaders/SVGLoader.js'),
    g = [];
  for (const p of new SVGLoader().parse(caption).paths) {
    const st = p.userData?.style || {},
      c = [];
    g.push({ rule: st.fillRule || 'nonzero', c });
    for (const s of p.subPaths) {
      const n = s.getPoints(10).map(q => [q.x, -q.y]);
      if (n.length > 1 && Math.hypot(n[0][0] - n.at(-1)[0], n[0][1] - n.at(-1)[1]) < 1e-4) n.pop();
      if (n.length > 2 && st.fill !== 'none') c.push(n);
    }
  }
  const c = g.flatMap(q => q.c);
  if (!c.length) throw new Error('SVG içinde dolu bir şekil yok. Çizgileri "yola çevir" ile dolu şekle dönüştür');
  const h = c.flat(),
    x = h.map(q => q[0]),
    y = h.map(q => q[1]),
    nearestK = (l, f) => l.reduce((a, b) => f(a, b)),
    x0 = nearestK(x, Math.min),
    x1 = nearestK(x, Math.max),
    y0 = nearestK(y, Math.min),
    y1 = nearestK(y, Math.max),
    k = 50 / Math.max(x1 - x0, y1 - y0);
  return g
    .filter(q => q.c.length)
    .map(({ rule, c }) => ({
      rule,
      c: c.map(n =>
        n.map(q => [(q[0] - (x0 + x1) / 2) * k, (q[1] - (y0 + y1) / 2) * k].map(v => Math.round(v * 1e4) / 1e4)),
      ),
    }));
}
