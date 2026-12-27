// Eskiz şekillerinin kutusu, kutudan boyutlandırılması ve döndürülmesi. Arayüzden bağımsızdır.
import { pathPoint } from './path.js';
const yv = v => Math.round(v * 1000) / 1000 || 0,
  D = Math.PI / 180,
  least = 0.1;
const slotEnd = s => {
  const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1;
  return [(s.b[0] - s.a[0]) / L, (s.b[1] - s.a[1]) / L];
};
export function box(s) {
  if (s.m) return [s.m[0] - s.r, s.m[1] - s.r, s.m[0] + s.r, s.m[1] + s.r];
  const l = s.type === 'polygon' ? pathPoint(s.n, s.isOpen) : [s.a, s.b],
    x = l.map(p => p[0]),
    y = l.map(p => p[1]),
    r = s.type === 'slot' ? s.r : 0;
  return [Math.min(...x) - r, Math.min(...y) - r, Math.max(...x) + r, Math.max(...y) + r];
}
// Boyutlandırma kareleri: [ad, x, y]. ad, tutulan kenarın yönüdür: "1,0" sağ kenar
export function squares(s, allowance = 0) {
  if (s.type === 'slot') {
    const [x, y] = slotEnd(s),
      o = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2];
    return [
      ['ub', s.b[0] + x * s.r, s.b[1] + y * s.r],
      ['ua', s.a[0] - x * s.r, s.a[1] - y * s.r],
      ['ug', o[0] - y * s.r, o[1] + x * s.r],
      ['uh', o[0] + y * s.r, o[1] - x * s.r],
    ];
  }
  const [x0, y0, x1, y1] = box(s),
    X = [x0 - allowance, (x0 + x1) / 2, x1 + allowance],
    Y = [y0 - allowance, (y0 + y1) / 2, y1 + allowance],
    l = [];
  for (const j of [-1, 0, 1])
    for (const i of [-1, 0, 1])
      if ((i || j) && !(i && x1 - x0 < 1e-6) && !(j && y1 - y0 < 1e-6)) l.push([`${i},${j}`, X[i + 1], Y[j + 1]]);
  return l;
}
// Şekli bir kutudan ötekine taşır. Daire ve düzgün çokgen her zaman yuvarlak kalır.
export function fitInto(s, e, y) {
  const o = structuredClone(s),
    kx = e[2] - e[0] > 1e-6 ? (y[2] - y[0]) / (e[2] - e[0]) : 1,
    ky = e[3] - e[1] > 1e-6 ? (y[3] - y[1]) / (e[3] - e[1]) : 1,
    f = p => [yv(y[0] + (p[0] - e[0]) * kx), yv(y[1] + (p[1] - e[1]) * ky)];
  if (o.m) {
    o.r = yv(Math.min(y[2] - y[0], y[3] - y[1]) / 2);
    o.m = [yv((y[0] + y[2]) / 2), yv((y[1] + y[3]) / 2)];
  } else if (o.n) o.n = o.n.map(p => (p[2] ? [...f(p), p[2]] : f(p)));
  else {
    o.a = f(o.a);
    o.b = f(o.b);
  }
  return o;
}
// Tutulan kareyi p noktasına götürür; karşı kenar yerinde kalır
export function squareUp(s, name, p) {
  if (name[0] === 'u') {
    const o = structuredClone(s),
      [x, y] = slotEnd(s);
    if (name === 'ug' || name === 'uh') {
      o.r = Math.max(least, yv(Math.abs((p[0] - s.a[0]) * -y + (p[1] - s.a[1]) * x)));
      return o;
    }
    const [unit3, two, k] = name === 'ub' ? ['b', 'a', 1] : ['a', 'b', -1],
      u = Math.max(least, ((p[0] - s[two][0]) * x + (p[1] - s[two][1]) * y) * k - s.r);
    o[unit3] = [yv(s[two][0] + x * u * k), yv(s[two][1] + y * u * k)];
    return o;
  }
  const [i, j] = name.split(',').map(Number),
    e = box(s),
    y = [...e];
  if (i > 0) y[2] = Math.max(e[0] + least, p[0]);
  if (i < 0) y[0] = Math.min(e[2] - least, p[0]);
  if (j > 0) y[3] = Math.max(e[1] + least, p[1]);
  if (j < 0) y[1] = Math.min(e[3] - least, p[1]);
  if (s.m) {
    const d = i && j ? Math.max(y[2] - y[0], y[3] - y[1]) : i ? y[2] - y[0] : y[3] - y[1];
    if (i) {
      if (i > 0) y[2] = y[0] + d;
      else y[0] = y[2] - d;
    } else {
      y[0] = s.m[0] - d / 2;
      y[2] = s.m[0] + d / 2;
    }
    if (j) {
      if (j > 0) y[3] = y[1] + d;
      else y[1] = y[3] - d;
    } else {
      y[1] = s.m[1] - d / 2;
      y[3] = s.m[1] + d / 2;
    }
  }
  return fitInto(s, e, y);
}
// Köşesi yuvarlak olabilen dikdörtgenin çizgi hali: döndürülünce buna çevrilir
export function makeLine(s) {
  const [x0, y0, x1, y1] = box(s),
    r = Math.min(s.yr || 0, (x1 - x0) / 2, (y1 - y0) / 2),
    k = Math.tan(22.5 * D),
    n =
      r > 0.01
        ? [
            [x0 + r, y0],
            [x1 - r, y0, k],
            [x1, y0 + r],
            [x1, y1 - r, k],
            [x1 - r, y1],
            [x0 + r, y1, k],
            [x0, y1 - r],
            [x0, y0 + r, k],
          ]
        : [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
          ];
  return { type: 'polygon', n, ...(s.hole ? { hole: true } : {}) };
}
export function rotateShape(s, angle) {
  const [x0, y0, x1, y1] = box(s),
    o = [(x0 + x1) / 2, (y0 + y1) / 2],
    c = Math.cos(angle * D),
    S = Math.sin(angle * D),
    f = p => {
      const x = p[0] - o[0],
        y = p[1] - o[1],
        q = [yv(o[0] + x * c - y * S), yv(o[1] + x * S + y * c)];
      if (p[2]) q.push(p[2]);
      return q;
    };
  if (!angle) return structuredClone(s);
  if (s.m) return s.k ? { ...structuredClone(s), angle: yv((s.angle || 0) + angle) } : structuredClone(s);
  if (s.type === 'slot') return { ...structuredClone(s), a: f(s.a), b: f(s.b) };
  if (s.type === 'rect') {
    if (Math.abs(angle % 90) < 1e-6) return { ...structuredClone(s), a: f(s.a), b: f(s.b) };
    s = makeLine(s);
  }
  return { ...structuredClone(s), n: s.n.map(f) };
}
