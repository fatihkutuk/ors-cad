// Yazıyı 2B çokgenlere çevirir. Yazı tipleri açılışta bir kez yüklenir.
import * as opentype from 'opentype.js/dist/opentype.mjs';
export const FONTS = {
  poppins: 'Düz kalın',
  anton: 'Dar kalın',
  comicrelief: 'El yazısı',
  cardo: 'Klasik',
  anonymous: 'Eş aralıklı',
};
const loaded = new Map();
export function addFont(name, buffer) {
  loaded.set(name, opentype.parse(buffer));
}
export async function loadFonts(read) {
  await Promise.all(Object.keys(FONTS).map(async name => addFont(name, await read(name))));
}
function curve(p, n, f) {
  for (let i = 1; i <= n; i++) p.push(f(i / n));
}
export function textPolygons(caption, kind, len, spacing = 0) {
  const t = loaded.get(kind) || loaded.values().next().value;
  if (!t) throw new Error('Yazı tipi yüklenmedi');
  const rows = String(caption).split('\n'),
    out = [];
  rows.forEach((rowOf, s) => {
    let x = 0;
    const scale3 = (len / t.unitsPerEm) * 1.4,
      row = [];
    for (const g of t.stringToGlyphs(rowOf)) {
      let c = [],
        path = g.getPath(0, 0, t.unitsPerEm).commands,
        u = [0, 0];
      const N = 7,
        k = q => [x + q[0] * scale3, -q[1] * scale3];
      const finish = () => {
        if (c.length > 2) {
          const a = c[0],
            b = c.at(-1);
          if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) c.pop();
          if (c.length > 2) row.push(c);
        }
        c = [];
      };
      for (const e of path) {
        if (e.type === 'M') {
          finish();
          u = [e.x, e.y];
          c.push(k(u));
        } else if (e.type === 'L') {
          u = [e.x, e.y];
          c.push(k(u));
        } else if (e.type === 'Q') {
          const a = u,
            b = [e.x1, e.y1],
            d = [e.x, e.y];
          curve(c, N, q => k([0, 1].map(i => (1 - q) ** 2 * a[i] + 2 * q * (1 - q) * b[i] + q * q * d[i])));
          u = d;
        } else if (e.type === 'C') {
          const a = u,
            b = [e.x1, e.y1],
            b2 = [e.x2, e.y2],
            d = [e.x, e.y];
          curve(c, N, q =>
            k(
              [0, 1].map(
                i => (1 - q) ** 3 * a[i] + 3 * q * (1 - q) ** 2 * b[i] + 3 * q * q * (1 - q) * b2[i] + q ** 3 * d[i],
              ),
            ),
          );
          u = d;
        } else finish();
      }
      finish();
      x += (g.advanceWidth || t.unitsPerEm / 2) * scale3 + spacing;
    }
    const w = x - spacing;
    for (const c of row) out.push(c.map(q => [q[0] - w / 2, q[1] - s * len * 1.45]));
  });
  if (!out.length) throw new Error('Yazı boş');
  // Çekirdek dış çizgiyi saat yönünün tersine bekler; yazı tipleri iki yönde de olabilir.
  return out.reduce((a, c) => a + signedArea(c), 0) < 0 ? out.map(c => c.reverse()) : out;
}
export const signedArea = p =>
  p.reduce((a, q, i) => {
    const r = p[(i + 1) % p.length];
    return a + q[0] * r[1] - r[0] * q[1];
  }, 0) / 2;
