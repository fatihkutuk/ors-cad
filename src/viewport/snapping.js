// Taşırken yapışma: iki gövdenin bir eksende tam değeceği kaymalar. Arayüzden bağımsızdır; hesap z boyuncadır, x ve y için ağın eksenleri çevrilir.
const N = 48;
// Bölgeyi N×N noktada tarar. yon 1: yukarı bakan yüzlerin en yükseği, -1: aşağı bakanların en alçağı. olur(z, i) dışarıda bırakılacak katları eler
export function scan({ v, u }, [x0, y0, x1, y1], direction, possible) {
  const h = new Float64Array(N * N).fill(NaN),
    dx = (x1 - x0) / N,
    dy = (y1 - y0) / N;
  for (let t = 0; t < u.length; t += 3) {
    const a = u[t] * 3,
      b = u[t + 1] * 3,
      c = u[t + 2] * 3,
      ax = v[a],
      leg = v[a + 1],
      bx = v[b] - ax,
      by = v[b + 1] - leg,
      cx = v[c] - ax,
      cy = v[c + 1] - leg,
      d = bx * cy - by * cx;
    if (d * direction <= 1e-9) continue; // iz düşüm alanının işareti yüzün baktığı yöndür
    const i0 = Math.max(0, Math.ceil((ax + Math.min(0, bx, cx) - x0) / dx - 0.5)),
      i1 = Math.min(N - 1, Math.floor((ax + Math.max(0, bx, cx) - x0) / dx - 0.5)),
      j0 = Math.max(0, Math.ceil((leg + Math.min(0, by, cy) - y0) / dy - 0.5)),
      j1 = Math.min(N - 1, Math.floor((leg + Math.max(0, by, cy) - y0) / dy - 0.5));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const px = x0 + (i + 0.5) * dx - ax,
          py = y0 + (j + 0.5) * dy - leg,
          p = (px * cy - py * cx) / d,
          q = (bx * py - by * px) / d;
        if (p < -1e-6 || q < -1e-6 || p + q > 1 + 1e-6) continue;
        const z = v[a + 2] + (v[b + 2] - v[a + 2]) * p + (v[c + 2] - v[a + 2]) * q,
          k = j * N + i;
        if ((possible && !possible(z, k)) || (z - h[k]) * direction <= 0) continue;
        h[k] = z;
      }
  }
  return h;
}
const boxes = new WeakMap();
export const largestSize = mesh => {
  let k = boxes.get(mesh);
  if (!k) boxes.set(mesh, (k = findLargest(mesh)));
  return k;
};
const findLargest = ({ v }) => {
  const k = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < v.length; i += 3) {
    k[0] = Math.min(k[0], v[i]);
    k[1] = Math.min(k[1], v[i + 1]);
    k[2] = Math.max(k[2], v[i]);
    k[3] = Math.max(k[3], v[i + 1]);
  }
  return k;
};
// i ekseni z olacak biçimde çevrilmiş ağ. Çevrim döngüsel olduğundan yüzlerin yönü bozulmaz
export const ORDER = [
  [1, 2, 0],
  [2, 0, 1],
  [0, 1, 2],
];
export function rotateVector({ v, u }, i) {
  if (i === 2) return { v, u };
  const s = ORDER[i],
    w = new Float64Array(v.length);
  for (let k = 0; k < v.length; k += 3) for (let j = 0; j < 3; j++) w[k + j] = v[k + s[j]];
  return { v: w, u };
}
export function weldMesh(l) {
  if (l.length === 1) return l[0];
  const v = [],
    u = [];
  for (const a of l) {
    const n = v.length / 3;
    for (const q of a.v) v.push(q);
    for (const q of a.u) u.push(q + n);
  }
  return { v, u };
}
// Taşınan ağ (kay kadar kaymışken) z boyunca giderken komşuya değeceği ek kaymalar: [{ f, tip, r, z }]. 'ust': komşunun üstüne oturur, 'alt': altına dayanır. r ve z değme yeri. pay: bu kadar iç içe girmişken de yakındaki yüz sayılır
export function contact(A, B, offset = [0, 0, 0], allowance = 0.01) {
  const a0 = largestSize(A),
    p = a0.map((v, i) => v + offset[i % 2]),
    q = largestSize(B),
    r = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])],
    l = [];
  if (r[2] - r[0] < 0.05 || r[3] - r[1] < 0.05) return l;
  const ra = r.map((v, i) => v - offset[i % 2]),
    take = direction => scan(A, ra, direction).map(z => z + offset[2]),
    bottom = take(-1),
    top = take(1),
    add = (a, b, direction, kind) => {
      let f = null,
        z = 0;
      for (let i = 0; i < N * N; i++) {
        const d = b[i] - a[i];
        if (Number.isNaN(d)) continue;
        if (f === null || (d - f) * direction > 0) {
          f = d;
          z = b[i];
        }
      }
      if (f !== null && !l.some(x => x.kind === kind && Math.abs(x.f - f) < 0.01))
        l.push({ f: Math.round(f * 1e4) / 1e4 || 0, kind, r, z });
    };
  // Önce şu anki yerin hemen altındaki ve üstündeki yüzler (dolabın rafı gibi), sonra en dıştakiler
  add(
    bottom,
    scan(B, r, 1, (z, i) => z <= bottom[i] + allowance),
    1,
    'top',
  );
  add(bottom, scan(B, r, 1), 1, 'top');
  add(
    top,
    scan(B, r, -1, (z, i) => z >= top[i] - allowance),
    -1,
    'bottom',
  );
  add(top, scan(B, r, -1), -1, 'bottom');
  return l;
}
// Kayma z iken en yakın aday; sınırdan uzaksa null
export const nearest = (l, z, limit) =>
  l.reduce((e, a) => {
    const d = Math.abs(a.f - z);
    return d < limit && (!e || d < Math.abs(e.f - z)) ? a : e;
  }, null);
