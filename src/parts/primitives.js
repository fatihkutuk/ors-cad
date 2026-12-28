// Parça kütüphanesi. Her parça: ad, grup, alanlar (varsayılanlar) ve yap(k, p) → Manifold.
// k = { M: Manifold, C: CrossSection, cop: geçici nesneleri toplayan işlev }
import { cornered } from './cornered.js';
import { spurFields, spurGear, hasSpurOptions, buildSpur } from '../gears/spur.js';
export const TAU = Math.PI * 2;
export const seg = r => Math.max(16, Math.min(128, Math.ceil((TAU * Math.abs(r)) / 0.7 / 4) * 4));
export const positive = (v, name) => {
  if (!(v > 0)) throw new Error(`${name} sıfırdan büyük olmalı`);
  return v;
};
export const f = (e, v, extra = {}) => ({ e, v, ...extra });

export function roundedRect(k, x, y, r) {
  r = Math.max(0, Math.min(r, x / 2 - 0.01, y / 2 - 0.01));
  if (r < 0.01) return k.trash(k.C.square([x, y], true));
  const h = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].map(([a, b]) => k.trash(k.trash(k.C.circle(r, seg(r))).translate([a * (x / 2 - r), b * (y / 2 - r)])));
  return k.trash(k.C.hull(h));
}
export const cylinder = (k, r, h, r2 = r) => k.trash(k.M.cylinder(h, r, r2, seg(Math.max(r, r2))));
export const move = (k, m, x, y, z) => k.trash(m.translate([x, y, z]));
export const subtract3 = (k, a, b) => k.trash(a.subtract(b));
export const combine = (k, l) => k.trash(k.M.union(l));
export const corners = (x, y) =>
  [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].map(([a, b]) => [a * x, b * y]);

// Metrik dişler (ISO kaba diş): çap → adım, anahtar ağzı, somun yüksekliği, başlık yüksekliği
export const METRIC = {
  2: [0.4, 4, 1.6, 1.4],
  2.5: [0.45, 5, 2, 1.7],
  3: [0.5, 5.5, 2.4, 2],
  4: [0.7, 7, 3.2, 2.8],
  5: [0.8, 8, 4.7, 3.5],
  6: [1, 10, 5.2, 4],
  8: [1.25, 13, 6.8, 5.3],
  10: [1.5, 16, 8.4, 6.4],
  12: [1.75, 18, 10.8, 7.5],
  16: [2, 24, 14.8, 10],
};
export const METRIC_SIZES = Object.keys(METRIC).sort((a, b) => a - b); // '2.5' anahtarı sayı sırasında sona düşer
export function metricSize(d) {
  const m = METRIC[d];
  if (!m)
    throw new Error(
      `M${d} listede yok (${Object.keys(METRIC)
        .map(x => 'M' + x)
        .join(', ')})`,
    );
  return { step: m[0], sw: m[1], nut: m[2], head: m[3] };
}

// Vida dişi: eksenel üçgen profil, kesitte açıya göre değişen yarıçaptır.
// O kesiti döndürerek yükseltince gerçek helis diş çıkar.
export function threadRod(k, diameter, step, len, allowance = 0) {
  const R = diameter / 2 + allowance,
    depth = 0.6134 * step,
    n = 48;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / n,
      u = t < 0.5 ? t * 2 : 2 - t * 2; // 0..1..0
    const y = Math.min(1, Math.max(0, (u - 0.0625) / 0.8125)); // düz tepe ve düz dip
    const r = R - depth * (1 - y);
    pts.push([r * Math.cos(t * TAU), r * Math.sin(t * TAU)]);
  }
  const split = Math.max(2, Math.ceil((len / step) * 14));
  const rod = k.trash(k.M.extrude([pts], len, split, (360 * len) / step));
  // The exact kernel can cut a true helix with the same measures
  if (!k.M.thread) return rod;
  return k.M.thread(rod.flat, { radius: R, depth, step, length: len, crest: 0.125 * step, root: 0.0625 * step });
}
export const hexagon = (k, sw, h) => k.trash(k.M.cylinder(h, sw / Math.sqrt(3), sw / Math.sqrt(3), 6));

export function gearProfile(moduleSize, z, pressureAngle = 20, clearance = 0, top = 1, bottom = 1.25) {
  const rp = (moduleSize * z) / 2,
    rb = rp * Math.cos((pressureAngle * Math.PI) / 180),
    ra = rp + top * moduleSize,
    rf = Math.max(rp - bottom * moduleSize, 0.2);
  const inv = a => Math.tan(a) - a,
    angle = r => (r <= rb ? 0 : Math.acos(rb / r));
  const half = Math.PI / (2 * z) - clearance / (2 * rp) + inv((pressureAngle * Math.PI) / 180);
  const pts = [],
    N = 10,
    r0 = Math.max(rb, rf);
  for (let i = 0; i < z; i++) {
    const c = (i / z) * TAU,
      side = [];
    for (let j = 0; j <= N; j++) {
      const r = r0 + ((ra - r0) * j) / N;
      side.push([r, Math.max(0.0005, half - inv(angle(r)))]);
    }
    const base = Math.min(side[0][1], (Math.PI / z) * 0.96);
    pts.push([rf, c - base]);
    for (const [r, a] of side) pts.push([r, c - a]);
    for (const [r, a] of side.reverse()) pts.push([r, c + a]);
    pts.push([rf, c + base]);
  }
  return pts.map(([r, a]) => [r * Math.cos(a), r * Math.sin(a)]);
}

// Rulman ölçüleri: iç çap, dış çap, genişlik (mm)
export const BEARINGS = {
  608: [8, 22, 7],
  623: [3, 10, 4],
  625: [5, 16, 5],
  626: [6, 19, 6],
  688: [8, 16, 5],
  6000: [10, 26, 8],
  6001: [12, 28, 8],
  6002: [15, 32, 9],
  6200: [10, 30, 9],
  6201: [12, 32, 10],
  6202: [15, 35, 11],
  6203: [17, 40, 12],
  6204: [20, 47, 14],
};

// Ortası delik yuvanın tavanı: önce kanal, sonra kare. Her katman iki duvar arasında köprü olur, destek istemez.
export const ceiling = (k, section2d, r, z, h = 0.4) =>
  combine(
    k,
    [
      [k.trash(section2d.intersect(k.trash(k.C.square([999, 2 * r], true)))), h],
      [k.trash(k.C.square([2 * r, 2 * r], true)), 2 * h],
    ].map(([c, y]) => k.trash(k.trash(k.M.extrude(c, y + 0.02)).translate([0, 0, z - 0.02]))),
  );
export const BASICS = {
  box: {
    name: 'Kutu',
    group: 'Temel',
    search: 'küp dikdörtgen',
    len: ['x', 'y', 'z'],
    fields: {
      x: f('En', 40),
      y: f('Boy', 30),
      z: f('Yükseklik', 20),
      r: f('Köşe yarıçapı', 2, { min: 0 }),
      every: f('Tüm kenarlar', false),
    },
    make(k, p) {
      positive(p.x, 'Genişlik');
      positive(p.y, 'Derinlik');
      positive(p.z, 'Yükseklik');
      if (p.every && p.r > 0.05) {
        const r = Math.min(p.r, p.x / 2 - 0.01, p.y / 2 - 0.01, p.z / 2 - 0.01),
          s = k.trash(k.M.sphere(r, seg(r)));
        return k.M.hull(
          corners(p.x / 2 - r, p.y / 2 - r).flatMap(([a, b]) => [move(k, s, a, b, r), move(k, s, a, b, p.z - r)]),
        );
      }
      return k.M.extrude(roundedRect(k, p.x, p.y, p.r), p.z);
    },
  },
  cylinder: {
    name: 'Silindir',
    group: 'Temel',
    len: ['d', 'd', 'z'],
    fields: { d: f('Çap', 24), z: f('Yükseklik', 20), chamfer: f('Pah', 0, { min: 0 }) },
    make(k, p) {
      const r = positive(p.d, 'Çap') / 2,
        h = positive(p.z, 'Yükseklik'),
        c = Math.min(p.chamfer, r - 0.01, h / 2 - 0.01);
      if (c < 0.02) return k.M.cylinder(h, r, r, seg(r));
      return k.M.revolve(
        [
          [
            [0, 0],
            [r - c, 0],
            [r, c],
            [r, h - c],
            [r - c, h],
            [0, h],
          ],
        ],
        seg(r),
      );
    },
  },
  cone: {
    name: 'Koni',
    group: 'Temel',
    len: ['d1', 'd1', 'z'],
    fields: { d1: f('Alt çap', 30), d2: f('Üst çap', 10, { min: 0 }), z: f('Yükseklik', 25) },
    make: (k, p) =>
      k.M.cylinder(
        positive(p.z, 'Yükseklik'),
        positive(p.d1, 'Alt çap') / 2,
        Math.max(0, p.d2 / 2),
        seg(Math.max(p.d1, p.d2) / 2),
      ),
  },
  sphere: {
    name: 'Küre',
    group: 'Temel',
    len: ['d', 'd', 'd'],
    fields: { d: f('Çap', 24) },
    make: (k, p) => move(k, k.trash(k.M.sphere(positive(p.d, 'Çap') / 2, seg(p.d / 2))), 0, 0, p.d / 2),
  },
  pipe: {
    name: 'Boru',
    group: 'Temel',
    len: ['d', 'd', 'z'],
    fields: { d: f('Dış çap', 30), wall: f('Et kalınlığı', 3), z: f('Yükseklik', 25) },
    make(k, p) {
      if (p.wall * 2 >= p.d) throw new Error('Et kalınlığı çapın yarısından küçük olmalı');
      return k.M.extrude(
        k.trash(
          k
            .trash(k.C.circle(p.d / 2, seg(p.d / 2)))
            .subtract(k.trash(k.C.circle(p.d / 2 - positive(p.wall, 'Et'), seg(p.d / 2)))),
        ),
        positive(p.z, 'Yükseklik'),
      );
    },
  },
  torus: {
    name: 'Simit',
    group: 'Temel',
    len: ['d', 'd', 't'],
    fields: { d: f('Çap', 40), t: f('Kalınlık', 8) },
    make(k, p) {
      if (p.t * 2 >= p.d) throw new Error('Kalınlık çapa göre fazla');
      const r = positive(p.t, 'Kalınlık') / 2;
      return move(
        k,
        k.trash(k.M.revolve(k.trash(k.trash(k.C.circle(r, seg(r))).translate([p.d / 2 - r, 0])), seg(p.d / 2))),
        0,
        0,
        r,
      );
    },
  },
  prism: {
    name: 'Çokgen',
    group: 'Temel',
    len: ['sw', 'sw', 'z'],
    fields: { n: f('Kenar sayısı', 6, { whole: true }), sw: f('Karşılıklı ölçü', 20), z: f('Yükseklik', 10) },
    make(k, p) {
      const n = Math.round(p.n);
      if (n < 3 || n > 60) throw new Error('Kenar sayısı 3 ile 60 arasında olmalı');
      const r = positive(p.sw, 'Ölçü') / 2 / Math.cos(Math.PI / n);
      return cornered(k, k.trash(k.M.cylinder(positive(p.z, 'Yükseklik'), r, r, n)));
    },
  },
  wedge: {
    name: 'Kama',
    group: 'Temel',
    len: ['x', 'y', 'z'],
    fields: { x: f('Uzunluk', 30), y: f('Genişlik', 20), z: f('Yükseklik', 15) },
    make(k, p) {
      positive(p.x, 'Uzunluk');
      positive(p.y, 'Genişlik');
      positive(p.z, 'Yükseklik');
      return k.trash(
        k
          .trash(
            k.M.extrude(
              [
                [
                  [-p.x / 2, 0],
                  [p.x / 2, 0],
                  [-p.x / 2, p.z],
                ],
              ],
              p.y,
              0,
              0,
              1,
              true,
            ),
          )
          .rotate([90, 0, 0]),
      );
    },
  },

  bolt: {
    name: 'Cıvata',
    group: 'Bağlantı',
    len: [0, 0, 'len'],
    fields: {
      m: f('Metrik (M)', 8, { options: METRIC_SIZES }),
      len: f('Boy', 25),
      allowance: f('Baskı payı', 0.15, { min: 0 }),
    },
    make(k, p) {
      const s = metricSize(p.m),
        g = threadRod(k, +p.m, s.step, positive(p.len, 'Boy'), -p.allowance),
        chamfer = cylinder(k, p.m / 2 + p.len, p.len, p.m / 2 - s.step * 0.7);
      return combine(k, [hexagon(k, s.sw, s.head), move(k, k.trash(g.intersect(chamfer)), 0, 0, s.head - 0.001)]);
    },
  },
  nut: {
    name: 'Somun',
    group: 'Bağlantı',
    fields: { m: f('Metrik (M)', 8, { options: METRIC_SIZES }), allowance: f('Baskı payı', 0.2, { min: 0 }) },
    make(k, p) {
      const s = metricSize(p.m),
        g = hexagon(k, s.sw, s.nut),
        d = threadRod(k, +p.m, s.step, s.nut + 2 * s.step, p.allowance),
        a = p.m / 2 + p.allowance + 0.3;
      return subtract3(
        k,
        g,
        combine(k, [
          move(k, d, 0, 0, -s.step),
          move(k, cylinder(k, a, a, 0), 0, 0, -0.01),
          move(k, cylinder(k, 0, a, a), 0, 0, s.nut - a + 0.01),
        ]),
      );
    },
  },
  boltHole: {
    name: 'Cıvata deliği',
    group: 'Delikler',
    len: [0, 0, 'z'],
    hole: true,
    fields: {
      m: f('Metrik (M)', 4, { options: METRIC_SIZES }),
      z: f('Derinlik', 20),
      hd: f('Baş yuvası', 4, { min: 0 }),
      allowance: f('Boşluk', 0.4, { min: 0 }),
    },
    make(k, p) {
      const s = metricSize(p.m),
        g = cylinder(k, (+p.m + p.allowance) / 2, positive(p.z, 'Derinlik'));
      return p.hd > 0
        ? combine(k, [g, move(k, cylinder(k, s.sw / Math.sqrt(3) + p.allowance, p.hd), 0, 0, p.z - p.hd)])
        : g;
    },
  },
  washer: {
    name: 'Pul',
    group: 'Bağlantı',
    len: ['d', 'd', 'z'],
    fields: { d: f('Dış çap', 16), i: f('İç çap', 8.4), z: f('Kalınlık', 1.6) },
    make(k, p) {
      if (p.i >= p.d) throw new Error('İç çap dış çaptan küçük olmalı');
      return subtract3(
        k,
        cylinder(k, p.d / 2, positive(p.z, 'Kalınlık')),
        move(k, cylinder(k, positive(p.i, 'İç çap') / 2, p.z + 2), 0, 0, -1),
      );
    },
  },

  gear: {
    name: 'Düz dişli',
    group: 'Mekanik',
    len: [0, 0, 'h'],
    fields: {
      module: f('Modül', 1.5),
      z: f('Diş sayısı', 20, { whole: true }),
      h: f('Kalınlık', 8),
      shaft: f('Mil deliği', 5, { min: 0 }),
      helixAngle: f('Helis açısı', 0),
      backlash: f('Diş boşluğu', 0.15, { min: 0 }),
      ...spurFields,
    },
    gear: spurGear,
    make(k, p) {
      const z = Math.round(p.z);
      if (z < 8 || z > 200) throw new Error('Diş sayısı 8 ile 200 arasında olmalı');
      positive(p.module, 'Modül');
      positive(p.h, 'Kalınlık');
      const rp = (p.module * z) / 2,
        twist = (((p.h * Math.tan((p.helixAngle * Math.PI) / 180)) / rp) * 180) / Math.PI;
      if (p.shaft / 2 >= rp - 1.25 * p.module - 0.8) throw new Error('Mil deliği dişliye göre büyük');
      if (hasSpurOptions(p)) return buildSpur(k, p, z, twist);
      const g = k.trash(
        k.M.extrude(
          k.trash(new k.C([gearProfile(p.module, z, 20, p.backlash)])),
          p.h,
          Math.ceil(Math.abs(twist) / 3),
          twist,
        ),
      );
      return p.shaft > 0 ? subtract3(k, g, move(k, cylinder(k, p.shaft / 2, p.h + 2), 0, 0, -1)) : g;
    },
  },
  bearingPocket: {
    name: 'Rulman yuvası',
    group: 'Mekanik',
    len: [0, 0, 'base'],
    fields: {
      kind: f('Rulman', '608', { options: Object.entries(BEARINGS).map(([a, r]) => [a, `${a} (${r.join('×')})`]) }),
      wall: f('Et kalınlığı', 4),
      allowance: f('Boşluk', 0.15, { min: 0 }),
      base: f('Taban', 3),
    },
    make(k, p) {
      const [di, D, b] = BEARINGS[p.kind] || BEARINGS['608'],
        R = D / 2 + p.allowance,
        h = positive(p.base, 'Taban') + b,
        inner = (di + (D - di) * 0.43) / 2;
      return subtract3(
        k,
        cylinder(k, R + positive(p.wall, 'Et'), h),
        combine(k, [move(k, cylinder(k, R, b + 1), 0, 0, p.base), move(k, cylinder(k, inner, h + 2), 0, 0, -1)]),
      );
    },
  },
  knurledKnob: {
    name: 'Tırtıllı topuz',
    group: 'Mekanik',
    len: ['d', 'd', 'z'],
    fields: {
      d: f('Çap', 30),
      z: f('Yükseklik', 14),
      n: f('Tırtıl', 24, { whole: true }),
      m: f('Somun yuvası M', 5, { options: METRIC_SIZES }),
    },
    make(k, p) {
      const n = Math.round(p.n),
        R = positive(p.d, 'Çap') / 2,
        s = metricSize(p.m);
      if (n < 6 || n > 90) throw new Error('Tırtıl 6 ile 90 arasında olmalı');
      const g = cylinder(k, R, positive(p.z, 'Yükseklik')),
        c = Math.min(((TAU * R) / n) * 0.32, R * 0.3),
        o = k.trash(k.M.cylinder(p.z + 2, c, c, 16));
      const pit = Array.from({ length: n }, (_, i) =>
        move(k, o, (R + c * 0.35) * Math.cos((i / n) * TAU), (R + c * 0.35) * Math.sin((i / n) * TAU), -1),
      );
      return subtract3(
        k,
        g,
        combine(k, [
          ...pit,
          move(k, hexagon(k, s.sw + 0.3, s.nut + 0.3), 0, 0, -0.01),
          ceiling(k, k.trash(k.C.circle((s.sw + 0.3) / Math.sqrt(3), 6)), p.m / 2 + 0.2, s.nut + 0.29),
          move(k, cylinder(k, p.m / 2 + 0.2, p.z + 2), 0, 0, -1),
        ]),
      );
    },
  },
  hinge: {
    name: 'Yerinde basılan menteşe',
    group: 'Mekanik',
    len: ['l', 'w', 0],
    fields: {
      w: f('Genişlik', 40),
      l: f('Kanat boyu', 22),
      t: f('Kalınlık', 4),
      allowance: f('Hareket boşluğu', 0.4, { min: 0.2 }),
    },
    make(k, p) {
      const n = 5,
        w = positive(p.w, 'Genişlik'),
        R = Math.max(3.2, positive(p.t, 'Kalınlık')),
        b = w / n,
        g = p.allowance;
      if (b < 5) throw new Error('Genişlik en az 25 mm olmalı');
      const horizontal = (m, y) => k.trash(k.trash(m.rotate([-90, 0, 0])).translate([0, y, R])); // Z ekseni → Y
      const part = [[], []],
        hollow = [[], []];
      const kr = R * 0.52;
      for (let i = 0; i < n; i++) {
        const t = i % 2,
          y0 = -w / 2 + i * b + (i ? g / 2 : 0),
          y1 = -w / 2 + (i + 1) * b - (i < n - 1 ? g / 2 : 0),
          direction = t ? 1 : -1;
        part[t].push(
          horizontal(cylinder(k, R, y1 - y0), y0),
          k.trash(k.trash(k.M.cube([R + 1.2, y1 - y0, p.t])).translate([direction > 0 ? 0 : -R - 1.2, y0, 0])),
        );
        if (i < n - 1) part[t].push(horizontal(cylinder(k, kr, kr, 0.3), y1 - 0.001));
        if (i > 0) hollow[t].push(horizontal(cylinder(k, kr + g * 0.75, kr + g * 0.75, 0.1), y0 - 0.001 - g * 0.25));
      }
      const wing = direction =>
        k.trash(k.trash(k.M.cube([p.l - R - g, w, p.t])).translate([direction > 0 ? R + g : -p.l, -w / 2, 0]));
      return combine(
        k,
        [0, 1].map(t => {
          const body = combine(k, [...part[t], wing(t ? 1 : -1)]);
          return hollow[t].length ? subtract3(k, body, combine(k, hollow[t])) : body;
        }),
      );
    },
  },

  projectBox: {
    name: 'Elektronik kutusu',
    group: 'Kutular ve IO',
    len: ['x', 0, 'z'],
    fields: {
      x: f('İç X', 70),
      y: f('İç Y', 45),
      z: f('İç Z', 25),
      wall: f('Duvar', 2),
      r: f('Köşe', 4, { min: 0 }),
      m: f('Vida', 3, { options: ['3', '4'] }),
      air: f('Havalandırma', true),
    },
    make(k, p) {
      const { x, y, z, wall } = p;
      [x, y, z, wall].forEach(v => positive(v, 'Ölçü'));
      const X = x + 2 * wall,
        Y = y + 2 * wall,
        outer = k.trash(k.M.extrude(roundedRect(k, X, Y, p.r), z + wall)),
        inner = move(k, k.trash(k.M.extrude(roundedRect(k, x, y, p.r - wall), z + 5)), 0, 0, wall);
      const pr = +p.m + 1,
        kx = x / 2 - pr + 0.6,
        ky = y / 2 - pr + 0.6,
        dir = combine(
          k,
          corners(kx, ky).map(([a, b]) => move(k, cylinder(k, pr, z), a, b, wall - 0.01)),
        ),
        del = combine(
          k,
          corners(kx, ky).map(([a, b]) => move(k, cylinder(k, p.m * 0.42, z), a, b, wall + 2)),
        );
      let g = subtract3(k, combine(k, [subtract3(k, outer, inner), k.trash(dir.intersect(outer))]), del);
      if (p.air) {
        const nn = Math.floor((x - 4 * pr) / 5),
          s = Array.from({ length: Math.max(0, nn) }, (_, i) =>
            move(k, k.trash(k.M.cube([2, Y + 4, z * 0.45], true)), (i - (nn - 1) / 2) * 5, 0, wall + z * 0.55),
          );
        if (s.length) g = subtract3(k, g, combine(k, s));
      }
      const lid = k.trash(k.M.extrude(roundedRect(k, X, Y, p.r), wall)),
        lip = subtract3(
          k,
          k.trash(k.M.extrude(roundedRect(k, x - 0.4, y - 0.4, p.r - wall), wall + 2)),
          k.trash(k.M.extrude(roundedRect(k, x - 3.4, y - 3.4, p.r - wall), wall + 3)),
        );
      const kd = combine(
        k,
        corners(kx, ky).flatMap(([a, b]) => [
          move(k, cylinder(k, p.m / 2 + 0.2, 20), a, b, -1),
          move(k, cylinder(k, pr + 0.3, 20), a, b, wall),
        ]),
      );
      return combine(k, [
        move(k, g, 0, -Y / 2 - 4, 0),
        move(k, subtract3(k, combine(k, [lid, lip]), kd), 0, Y / 2 + 4, 0),
      ]);
    },
  },
  bracket: {
    name: 'L braket',
    group: 'Ev ve atölye',
    len: ['a', 'w', 'b'],
    fields: {
      a: f('Taban boyu', 40),
      b: f('Dik boy', 40),
      w: f('Genişlik', 25),
      t: f('Kalınlık', 4),
      m: f('Vida', 5, { options: METRIC_SIZES }),
      support: f('Destek', true),
    },
    make(k, p) {
      const { a, b, w, t } = p;
      [a, b, w, t].forEach(v => positive(v, 'Ölçü'));
      const box = (x, y, z, X, Y, Z) => k.trash(k.trash(k.M.cube([X, Y, Z])).translate([x, y, z]));
      const l = [box(0, -w / 2, 0, a, w, t), box(0, -w / 2, 0, t, w, b)];
      if (p.support) {
        const s = Math.min(a, b) * 0.55,
          u = k.trash(
            k
              .trash(
                k.M.extrude(
                  [
                    [
                      [0, 0],
                      [s, 0],
                      [0, s],
                    ],
                  ],
                  t,
                  0,
                  0,
                  1,
                  true,
                ),
              )
              .rotate([90, 0, 0]),
          );
        l.push(move(k, u, t - 0.01, 0, t - 0.01));
      }
      const r = p.m / 2 + 0.25,
        ys0 = p.support ? w / 4 + t / 4 : 0;
      if (w / 2 - ys0 - r < 1.2 || (p.support && ys0 - r < t / 2)) throw new Error(`Genişlik M${p.m} vida için dar`);
      if (a * 0.28 < r + 1.2 || b * 0.28 < r + 1.2 || a * 0.72 - r < t || b * 0.72 - r < t)
        throw new Error(`Kollar M${p.m} vida için kısa`);
      const d = cylinder(k, r, t + 2),
        y = p.support ? w / 4 + t / 4 : 0,
        ys = p.support ? [-y, y] : [0];
      const del = ys.flatMap(q => [
        move(k, d, a * 0.72, q, -1),
        k.trash(k.trash(d.rotate([0, 90, 0])).translate([-1, q, b * 0.72])),
      ]);
      return move(k, subtract3(k, combine(k, l), combine(k, del)), -a / 2, 0, 0);
    },
  },
  pipeClamp: {
    name: 'Boru kelepçesi',
    group: 'Su ve boru',
    len: [0, 'w', 0],
    fields: {
      d: f('Boru çapı', 25),
      w: f('Genişlik', 15),
      wall: f('Et', 4),
      m: f('Vida', 4, { options: METRIC_SIZES }),
    },
    make(k, p) {
      const r = positive(p.d, 'Boru çapı') / 2 + 0.2,
        R = r + positive(p.wall, 'Et'),
        w = positive(p.w, 'Genişlik'),
        lug = +p.m * 2 + 5,
        C = k.C;
      const outer = k.trash(
          C.union([k.trash(C.circle(R, seg(R))), k.trash(k.trash(C.square([2 * (R + lug), 2 * p.wall], true)))]),
        ),
        top = k.trash(k.trash(C.square([4 * R + 4 * lug, 2 * R])).translate([-2 * R - 2 * lug, 0]));
      const cut = k.trash(k.trash(outer.intersect(top)).subtract(k.trash(C.circle(r, seg(r))))),
        g = k.trash(k.trash(k.M.extrude(cut, w, 0, 0, 1, true)).rotate([90, 0, 0]));
      return subtract3(
        k,
        g,
        combine(
          k,
          [-1, 1].map(s => move(k, cylinder(k, p.m / 2 + 0.25, p.wall + 4), s * (R + lug / 2), 0, -2)),
        ),
      );
    },
  },
  hook: {
    name: 'Duvar kancası',
    group: 'Ev ve atölye',
    len: [0, 0, 'w'],
    fields: {
      d: f('Kanca çapı', 30),
      t: f('Kalınlık', 6),
      w: f('Genişlik', 14),
      m: f('Vida', 4, { options: METRIC_SIZES }),
    },
    make(k, p) {
      const R = positive(p.d, 'Çap') / 2,
        t = positive(p.t, 'Kalınlık'),
        w = positive(p.w, 'Genişlik'),
        C = k.C,
        H = p.d + 34;
      const ring = k.trash(
        k
          .trash(k.trash(C.circle(R + t, seg(R + t))).subtract(k.trash(C.circle(R, seg(R)))))
          .intersect(
            k.trash(k.trash(C.square([4 * R + 4 * t, 2 * (R + t)])).translate([-2 * R - 2 * t, -2 * (R + t)])),
          ),
      );
      const end = k.trash(k.trash(C.circle(t / 2, 24)).translate([R + t / 2, 0])),
        ridge = k.trash(k.trash(C.square([t, H])).translate([-R - t, -t]));
      const g = k.trash(k.M.extrude(k.trash(C.union([ring, end, ridge])), w)),
        d = k.trash(cylinder(k, p.m / 2 + 0.25, t + 4).rotate([0, 90, 0])),
        h = k.trash(cylinder(k, p.m / 2 + 0.2, p.m * 0.55 + 0.3, p.m + 0.5).rotate([0, 90, 0]));
      return subtract3(
        k,
        g,
        combine(
          k,
          [H - t - 7, 10 + 1].flatMap(y => [
            k.trash(d.translate([-R - t - 2, y, w / 2])),
            k.trash(h.translate([-R - p.m * 0.55 - 0.29, y, w / 2])),
          ]),
        ),
      );
    },
  },
  phoneStand: {
    name: 'Telefon standı',
    group: 'Ev ve atölye',
    len: [0, 0, 'w'],
    fields: {
      w: f('Genişlik', 70),
      angle: f('Açı', 65),
      len: f('Sırt boyu', 90),
      socket: f('Telefon kalınlığı', 12),
      t: f('Kalınlık', 5),
    },
    make(k, p) {
      const { w, len, socket, t } = p;
      [w, len, socket, t].forEach(v => positive(v, 'Ölçü'));
      if (p.angle < 40 || p.angle > 85) throw new Error('Açı 40 ile 85 arasında olmalı');
      const a = (p.angle * Math.PI) / 180,
        C = k.C,
        line = (x0, y0, x1, y1) =>
          k.trash(
            C.hull(
              [
                [x0, y0],
                [x1, y1],
              ].map(q => k.trash(k.trash(C.circle(t / 2, 20)).translate(q))),
            ),
          );
      const o = [0, t / 2 + 10],
        u = [o[0] - Math.cos(a) * len, o[1] + Math.sin(a) * len],
        v = [Math.sin(a) * (socket + t), Math.cos(a) * (socket + t)],
        q = [o[0] + v[0], o[1] + v[1]],
        s = [q[0] - Math.cos(a) * 14, q[1] + Math.sin(a) * 14],
        rear = -Math.cos(a) * len * 0.5 - len * 0.42;
      const cut = k.trash(
        C.union([
          line(...o, ...u),
          line(...o, ...q),
          line(...q, ...s),
          line(rear, t / 2, q[0], t / 2),
          line(...o, o[0], t / 2),
          line(...q, q[0], t / 2),
          line(rear, t / 2, o[0] - Math.cos(a) * len * 0.62, o[1] + Math.sin(a) * len * 0.62),
        ]),
      );
      const X = socket / 2 + t,
        c = Math.max(0.01, Math.min(X - 0.5, w / 2 - 12)); // kablo ağzının tavanı 45° daralır, desteksiz basılır
      const g = k.trash(k.M.extrude(cut, w)),
        cable = move(
          k,
          k.trash(
            k
              .trash(
                k.M.extrude(
                  [
                    [
                      [-X, -7],
                      [X, -7],
                      [X, 7],
                      [X - c, 7 + c],
                      [c - X, 7 + c],
                      [-X, 7],
                    ],
                  ],
                  40,
                  0,
                  0,
                  1,
                  true,
                ),
              )
              .rotate([90, 0, 0]),
          ),
          o[0] + v[0] / 2 + t * 0.2,
          o[1],
          w / 2,
        );
      return subtract3(k, g, cable);
    },
  },
  honeycombGrid: {
    name: 'Petek ızgara',
    group: 'Ev ve atölye',
    len: ['x', 'y', 'z'],
    fields: {
      x: f('X', 60),
      y: f('Y', 40),
      z: f('Kalınlık', 3),
      h: f('Petek', 8),
      t: f('Duvar', 1.6),
      c: f('Çerçeve', 3),
    },
    make(k, p) {
      [p.x, p.y, p.z, p.h, p.t, p.c].forEach(v => positive(v, 'Ölçü'));
      const C = k.C,
        s = p.h + p.t,
        r = p.h / Math.sqrt(3),
        dx = s,
        dy = (s * Math.sqrt(3)) / 2,
        nx = Math.ceil(p.x / dx) + 1,
        ny = Math.ceil(p.y / dy) + 1;
      if (nx * ny > 2500) throw new Error('Petek çok küçük, delik sayısı fazla');
      const hx = k.trash(k.trash(C.circle(r, 6)).rotate(30)),
        d = [];
      for (let j = -ny; j <= ny; j++)
        for (let i = -nx; i <= nx; i++) {
          const X = (i + (j & 1) / 2) * dx,
            Y = j * dy;
          if (Math.abs(X) < p.x / 2 + s && Math.abs(Y) < p.y / 2 + s) d.push(k.trash(hx.translate([X, Y])));
        }
      const outer = k.trash(C.square([p.x, p.y], true)),
        inner = k.trash(C.square([p.x - 2 * p.c, p.y - 2 * p.c], true));
      return k.M.extrude(k.trash(outer.subtract(k.trash(k.trash(C.union(d)).intersect(inner)))), p.z);
    },
  },
  twistedVase: {
    name: 'Burgulu vazo',
    group: 'Ev ve atölye',
    len: ['d', 'd', 'z'],
    fields: {
      d: f('Çap', 60),
      z: f('Yükseklik', 90),
      n: f('Dilim', 8, { whole: true }),
      twist: f('Burgu', 90),
      wall: f('Et', 1.6),
    },
    make(k, p) {
      const n = Math.round(p.n),
        R = positive(p.d, 'Çap') / 2,
        h = positive(p.z, 'Yükseklik');
      positive(p.wall, 'Et');
      const N = 160,
        profileAt = e =>
          Array.from({ length: N }, (_, i) => {
            const a = (i / N) * TAU,
              r = ((R - e) * (1 + 0.07 * Math.cos(n * a))) / 1.07;
            return [r * Math.cos(a), r * Math.sin(a)];
          });
      const bom = m =>
          k.trash(
            m.warp(v => {
              const s = 0.72 + 0.28 * Math.sin((v[2] / h) * 2.6 + 0.35);
              v[0] *= s;
              v[1] *= s;
            }),
          ),
        split = Math.ceil(h / 1.2),
        outer = bom(k.trash(k.M.extrude([profileAt(0)], h, split, p.twist)));
      const innerH = k.trash(k.M.extrude([profileAt(p.wall)], h, split, p.twist));
      return subtract3(
        k,
        outer,
        k.trash(
          k
            .trash(bom(innerH).trimByPlane([0, 0, 1], p.wall * 1.5))
            .add(move(k, cylinder(k, R * 0.8, 0.02), 0, 0, h * 0.5)),
        ),
      );
    },
  },
};
