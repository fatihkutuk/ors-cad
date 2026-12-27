import { f, positive, seg, TAU, METRIC, METRIC_SIZES, threadRod, ceiling } from './primitives.js';
import * as A from './helpers.js';
const {
  block,
  cylinderAt,
  extrudeAt,
  polygonSection,
  circleSection,
  rectSection,
  subtract2,
  union2,
  sideExtrude,
  revolveAt,
  union,
  subtract,
  translated,
  rotated,
  rodX,
  rodY,
  aroundCircle,
  roundedBox,
  roundedSection,
} = A;
const S = 'Su ve boru',
  V = 'Ev ve atölye',
  D = 'Deneme baskıları',
  M = { options: METRIC_SIZES },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü'));
const DN = {
  15: [95, 65, 4, 14, 21.3],
  20: [105, 75, 4, 14, 26.9],
  25: [115, 85, 4, 14, 33.7],
  32: [140, 100, 4, 18, 42.4],
  40: [150, 110, 4, 18, 48.3],
  50: [165, 125, 4, 18, 60.3],
  80: [200, 160, 8, 18, 88.9],
  100: [220, 180, 8, 18, 114.3],
};
const socketHole = (k, d, wall, l, halt) => [
  cylinderAt(k, d / 2 + 0.15 + wall, l + halt),
  union(k, [cylinderAt(k, d / 2 + 0.15, l + 0.01, 0, 0, halt), cylinderAt(k, d / 2 - 1.8, 2 * halt + 2, 0, 0, -1)]),
];
const line2 = (k, p, t) =>
  union2(
    k,
    p.slice(1).map((b, i) => k.trash(k.C.hull([p[i], b].map(q => circleSection(k, t / 2, ...q, 20))))),
  );
const foot = (k, w, h0) => {
  const q = (s, r, z) => roundedBox(k, s, s, r, 0.01, 0, 0, z);
  return union(k, [
    k.trash(k.M.hull([q(35.6, 0.8, 0), q(37.2, 1.6, 0.8)])),
    k.trash(k.M.hull([q(37.2, 1.6, 0.79), q(37.2, 1.6, 2.6)])),
    k.trash(k.M.hull([q(37.2, 1.6, 2.59), q(41.5, 3.75, 4.75)])),
  ]);
};
export default {
  pipeSleeve: {
    name: 'Boru manşonu',
    group: S,
    search: 'ek bağlantı muf',
    len: [0, 0, 'l'],
    fields: { a: f('Boru 1 dış çapı', 25), b: f('Boru 2 dış çapı', 25), l: f('Geçme boyu', 18), wall: f('Et', 3) },
    make: (k, p) => {
      all(p, 'a b l wall');
      const u = Math.max(4, Math.abs(p.a - p.b) / 2 + 3),
        ra = p.a / 2 + 0.15,
        rb = p.b / 2 + 0.15,
        e = p.wall,
        z1 = p.l,
        z2 = p.l + u,
        z3 = 2 * p.l + u;
      if (Math.min(ra, rb) < 3.5) throw new Error('Boru çapı en az 7 mm olmalı');
      return revolveAt(k, [
        [ra, 0],
        [ra + e, 0],
        [ra + e, z1],
        [rb + e, z2],
        [rb + e, z3],
        [rb, z3],
        [rb, z2],
        [rb - 2, z2],
        [ra - 2, z1 + 2],
        [ra, z1],
      ]);
    },
  },
  elbow: {
    name: 'Boru dirseği',
    group: S,
    search: 'köşe 90 45',
    fields: { d: f('Boru dış çapı', 25), a: f('Açı', 90), l: f('Geçme boyu', 18), wall: f('Et', 3) },
    make: (k, p) => {
      all(p, 'd l wall');
      if (p.a < 15 || p.a > 120) throw new Error('Açı 15 ile 120 arasında olmalı');
      if (p.d < 8) throw new Error('Boru çapı en az 8 mm olmalı');
      const r = p.d / 2 + 0.15,
        R = r + p.wall,
        ri = p.d / 2 - 1.8,
        Q = R + 3;
      const bk = (r2, e) =>
          translated(
            k,
            rotated(k, k.trash(k.M.revolve(circleSection(k, r2, Q, 0), seg(Q + r2), p.a)), 90, 0, 0),
            0,
            0,
            p.l,
          ),
        so = (r2, L, z) => cylinderAt(k, r2, L, Q, 0, z);
      const a = p.a,
        end = (r2, L, z) =>
          translated(k, rotated(k, translated(k, cylinderAt(k, r2, L, 0, 0, z), Q, 0, 0), 0, -a, 0), 0, 0, p.l);
      return translated(
        k,
        subtract(k, union(k, [bk(R), so(R, p.l + 0.01, 0), end(R, p.l + 0.01, -0.01)]), [
          bk(ri),
          so(r, p.l + 1, -1),
          cylinderAt(k, r, r - ri, Q, 0, p.l - 0.001, ri),
          so(ri, 3, p.l - 1),
          end(r, p.l + 1, 0),
          end(ri, 3, -2),
        ]),
        -Q,
        0,
        0,
      );
    },
  },
  pipeTee: {
    name: 'Boru T bağlantısı',
    group: S,
    search: 'te ayrım',
    fields: { d: f('Boru dış çapı', 25), l: f('Geçme boyu', 18), wall: f('Et', 3) },
    make: (k, p) => {
      all(p, 'd l wall');
      if (p.d < 8) throw new Error('Boru çapı en az 8 mm olmalı');
      const r = p.d / 2 + 0.15,
        R = r + p.wall,
        ri = p.d / 2 - 1.8,
        L = 2 * (p.l + r);
      return subtract(k, union(k, [cylinderAt(k, R, L), rodX(k, R, L / 2, L / 4, 0, L / 2)]), [
        cylinderAt(k, ri, L + 2, 0, 0, -1),
        cylinderAt(k, r, p.l + 1, 0, 0, -1),
        cylinderAt(k, r, r - ri, 0, 0, p.l - 0.001, ri),
        cylinderAt(k, r, p.l + 1, 0, 0, L - p.l),
        rodX(k, ri, L, L / 2, 0, L / 2),
        rodX(k, r, p.l + 1, L / 2 - p.l / 2 + 0.5, 0, L / 2),
      ]);
    },
  },
  pipePlug: {
    name: 'Boru tapası',
    group: S,
    search: 'kör kapak',
    fields: { d: f('Boru dış çapı', 25), l: f('Geçme boyu', 15), wall: f('Et', 3) },
    make: (k, p) => {
      all(p, 'd l wall');
      const r = p.d / 2 + 0.15,
        R = r + p.wall;
      return subtract(k, cylinderAt(k, R, p.l + p.wall), [
        cylinderAt(k, r, p.l + 1, 0, 0, p.wall),
        ...aroundCircle(16, R + 0.6, (x, y) => cylinderAt(k, 1.3, 200, x, y, -1)),
      ]);
    },
  },
  hoseFitting: {
    name: 'Hortum rakoru',
    group: S,
    search: 'barb hortum bağlantı ek',
    fields: {
      a: f('Hortum 1 iç çapı', 10),
      b: f('Hortum 2 iç çapı', 13),
      n: f('Diş', 3, { whole: true }),
      wall: f('Et', 1.8),
    },
    make: (k, p) => {
      all(p, 'a b wall');
      const n = Math.round(p.n);
      if (n < 1 || n > 8) throw new Error('Diş 1 ile 8 arasında olmalı');
      const ra = p.a / 2,
        rb = p.b / 2;
      if (Math.min(ra, rb) - p.wall < 1) throw new Error('Et kalınlığı hortuma göre fazla');
      const h = 5,
        L = n * h,
        C = Math.max(ra, rb) + 3,
        d = [[ra - p.wall, 0]];
      for (let i = 0; i < n; i++) d.push([ra - 0.2, i * h], [ra + 0.7, i * h + h - 0.8]);
      d.push([ra - 0.2, L], [C, L + C - ra + 0.25], [C, L + C - ra + 4], [rb - 0.2, L + 2 * C - ra - rb + 4]);
      const z0 = L + 2 * C - ra - rb + 4;
      for (let i = 0; i < n; i++) d.push([rb + 0.7, z0 + i * h + 0.8], [rb - 0.2, z0 + (i + 1) * h]);
      d.push([rb - p.wall, z0 + L], [rb - p.wall, z0], [ra - p.wall, L]);
      return revolveAt(k, d);
    },
  },
  flange: {
    name: 'Flanş',
    group: S,
    search: 'DN PN16 conta şablon kör',
    len: [0, 0, 't'],
    fields: {
      dn: f('Ölçü (PN16)', '50', { options: Object.keys(DN).map(q => [q, 'DN' + q]) }),
      t: f('Kalınlık', 6),
      blind: f('Kör flanş', false),
    },
    make: (k, p) => {
      positive(p.t, 'Kalınlık');
      const [Dd, K, n, v, b] = DN[p.dn];
      return extrudeAt(
        k,
        subtract2(k, circleSection(k, Dd / 2), [
          ...(p.blind ? [] : [circleSection(k, b / 2)]),
          ...aroundCircle(n, K / 2, (x, y) => circleSection(k, v / 2, x, y), Math.PI / n),
        ]),
        p.t,
      );
    },
  },
  pipeSaddle: {
    name: 'Boru sehpası',
    group: S,
    search: 'destek ayak',
    len: [0, 'w', 0],
    fields: {
      d: f('Boru dış çapı', 32),
      h: f('Boru altı yükseklik', 20),
      w: f('Genişlik', 20),
      m: f('Vida (M)', 5, M),
    },
    make: (k, p) => {
      all(p, 'd h w');
      const r = p.d / 2 + 0.3,
        L = p.d + 12,
        kl = p.m * 2 + 8,
        Hh = p.h + r;
      const c = subtract2(
        k,
        union2(k, [rectSection(k, -L / 2, 0, L, Hh), rectSection(k, -L / 2 - kl, 0, L + 2 * kl, 5)]),
        circleSection(k, r, 0, Hh),
      );
      return subtract(
        k,
        sideExtrude(k, c, p.w),
        [-1, 1].map(s => cylinderAt(k, p.m / 2 + 0.25, 20, s * (L / 2 + kl / 2 + 1), 0, -1)),
      );
    },
  },
  strainer: {
    name: 'Süzgeç',
    group: S,
    search: 'filtre elek gider',
    len: ['d', 'd', 'z'],
    fields: { d: f('Çap', 50), z: f('Kalınlık', 2.4), o: f('Delik', 3), a: f('Ara', 1.8) },
    make: (k, p) => {
      all(p, 'd z o a');
      const b = p.o + p.a,
        dl = [],
        n = Math.ceil(p.d / b);
      if (n > 60) throw new Error('Delikler çok küçük');
      for (let j = -n; j <= n; j++)
        for (let i = -n; i <= n; i++) {
          const x = (i + (j & 1) / 2) * b,
            y = j * b * 0.866;
          if (Math.hypot(x, y) + p.o / 2 < p.d / 2 - 2.5) dl.push(circleSection(k, p.o / 2, x, y, 14));
        }
      if (!dl.length) throw new Error('Delik sığmıyor');
      return extrudeAt(k, subtract2(k, circleSection(k, p.d / 2), dl), p.z);
    },
  },
  funnel: {
    name: 'Huni',
    group: S,
    search: 'dolum',
    fields: {
      d: f('Ağız çapı', 90),
      b: f('Boyun çapı', 14),
      h: f('Koni yüksekliği', 50),
      l: f('Boyun boyu', 30),
      wall: f('Et', 1.6),
    },
    make: (k, p) => {
      all(p, 'd b h l wall');
      const R = p.d / 2,
        r = p.b / 2,
        e = p.wall;
      if (r - e < 1.5 || R < r + 5) throw new Error('Boyun ölçüsü uygun değil');
      return revolveAt(k, [
        [R - e, 0],
        [R, 0],
        [R, 4],
        [r, 4 + p.h],
        [r - 0.6, 4 + p.h + p.l],
        [r - 0.6 - e, 4 + p.h + p.l],
        [r - e, 4 + p.h],
        [R - e, 4],
      ]);
    },
  },

  lidBox: {
    name: 'Kapaklı kutu',
    group: V,
    search: 'geçme saklama',
    fields: {
      x: f('İç X', 60),
      y: f('İç Y', 40),
      z: f('İç Z', 25),
      wall: f('Duvar', 2),
      r: f('Köşe', 5, { min: 0 }),
      allowance: f('Kapak boşluğu', 0.15, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'x y z wall');
      const X = p.x + 2 * p.wall,
        Y = p.y + 2 * p.wall,
        e = p.wall,
        w = e / 2,
        g = union(k, [
          subtract(k, roundedBox(k, X, Y, p.r, p.z + e - 5), roundedBox(k, p.x, p.y, p.r - e, 300, 0, 0, e)),
          subtract(k, roundedBox(k, X - e, Y - e, p.r - w, p.z + e), roundedBox(k, p.x, p.y, p.r - e, 300, 0, 0, e)),
        ]),
        kp = subtract(
          k,
          roundedBox(k, X, Y, p.r, e + 5),
          roundedBox(k, X - e + 2 * p.allowance, Y - e + 2 * p.allowance, p.r - w, 99, 0, 0, e),
        );
      if (p.z < 8) throw new Error('İç yükseklik en az 8 mm olmalı');
      return union(k, [translated(k, g, 0, -Y / 2 - 3, 0), translated(k, kp, 0, Y / 2 + 3, 0)]);
    },
  },
  screwJar: {
    name: 'Vidalı kavanoz',
    group: V,
    search: 'kapaklı kutu diş saklama',
    fields: {
      d: f('İç çap', 40),
      h: f('İç yükseklik', 45),
      wall: f('Et', 2.4),
      allowance: f('Diş boşluğu', 0.45, { min: 0.1 }),
    },
    make: (k, p) => {
      all(p, 'd h wall');
      if (p.d < 15) throw new Error('İç çap en az 15 mm olmalı');
      if (p.h < 16) throw new Error('İç yükseklik en az 16 mm olmalı');
      const name = 3,
        dr = 0.6134 * name,
        R = p.d / 2 + p.wall + dr,
        bz = 10,
        e = p.wall;
      const g = subtract(
        k,
        union(k, [
          cylinderAt(k, R, p.h + e - bz),
          translated(
            k,
            k.trash(
              threadRod(k, 2 * R, name, bz, -p.allowance / 2).intersect(cylinderAt(k, R + bz, bz, 0, 0, 0, R - 1.2)),
            ),
            0,
            0,
            p.h + e - bz - 0.01,
          ),
        ]),
        cylinderAt(k, p.d / 2, p.h + 9, 0, 0, e),
      );
      const Rk = R + e,
        kp = subtract(k, cylinderAt(k, Rk, bz + e + 0.5), [
          k.trash(translated(k, threadRod(k, 2 * R, name, bz + 6, p.allowance / 2), 0, 0, e).trimByPlane([0, 0, 1], e)),
          cylinderAt(k, R + 0.2, 1.5, 0, 0, bz + e - 0.9, R + 1),
          ...aroundCircle(24, Rk + 0.8, (x, y) => cylinderAt(k, 1.4, 99, x, y, -1)),
        ]);
      return union(k, [translated(k, g, -Rk - 3, 0, 0), translated(k, kp, Rk + 3, 0, 0)]);
    },
  },
  drawerTray: {
    name: 'Çekmece bölmesi',
    group: V,
    search: 'organizer düzenleyici vida kutusu',
    len: ['x', 'y', 'z'],
    fields: {
      x: f('Dış X', 120),
      y: f('Dış Y', 80),
      z: f('Yükseklik', 25),
      nx: f('X bölme', 3, { whole: true }),
      ny: f('Y bölme', 2, { whole: true }),
      wall: f('Duvar', 1.6),
      r: f('Köşe', 3, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'x y z wall');
      const nx = Math.round(p.nx),
        ny = Math.round(p.ny);
      if (nx < 1 || ny < 1 || nx * ny > 200) throw new Error('Bölme sayısı 1 ile 200 arasında olmalı');
      const gx = (p.x - (nx + 1) * p.wall) / nx,
        gy = (p.y - (ny + 1) * p.wall) / ny;
      if (Math.min(gx, gy) < 4) throw new Error('Bölmeler çok dar');
      const c = [];
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++)
          c.push(
            k.trash(
              roundedSection(k, gx, gy, p.r - p.wall).translate([
                (i - (nx - 1) / 2) * (gx + p.wall),
                (j - (ny - 1) / 2) * (gy + p.wall),
              ]),
            ),
          );
      return subtract(k, roundedBox(k, p.x, p.y, p.r, p.z), extrudeAt(k, union2(k, c), p.z, 0, 0, p.wall));
    },
  },
  gridfinityBin: {
    name: 'Gridfinity kutusu',
    group: V,
    search: 'grid organizer modüler çekmece',
    fields: {
      nx: f('X birim', 2, { whole: true }),
      ny: f('Y birim', 1, { whole: true }),
      h: f('Yükseklik birimi (7 mm)', 4, { whole: true }),
      b: f('Bölme', 2, { whole: true }),
      wall: f('Duvar', 1.2),
    },
    make: (k, p) => {
      positive(p.wall, 'Duvar');
      const nx = Math.round(p.nx),
        ny = Math.round(p.ny),
        h = Math.round(p.h),
        b = Math.round(p.b);
      if (nx < 1 || ny < 1 || nx > 5 || ny > 5) throw new Error('Birim sayısı 1 ile 5 arasında olmalı');
      if (h < 2 || h > 20) throw new Error('Yükseklik 2 ile 20 birim arasında olmalı');
      if (b < 1 || b > 12) throw new Error('Bölme 1 ile 12 arasında olmalı');
      const X = nx * 42 - 0.5,
        Y = ny * 42 - 0.5,
        a = foot(k),
        l = [];
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) l.push(translated(k, a, (i - (nx - 1) / 2) * 42, (j - (ny - 1) / 2) * 42, 0));
      const g = (X - (b + 1) * p.wall) / b;
      return subtract(
        k,
        union(k, [...l, roundedBox(k, X, Y, 3.75, h * 7 - 4.74, 0, 0, 4.74)]),
        Array.from({ length: b }, (_, i) =>
          roundedBox(k, g, Y - 2 * p.wall, 2.55, h * 7, (i - (b - 1) / 2) * (g + p.wall), 0, 6.2),
        ),
      );
    },
  },
  gridfinityBase: {
    name: 'Gridfinity tabanı',
    group: V,
    search: 'grid organizer plaka',
    fields: { nx: f('X birim', 3, { whole: true }), ny: f('Y birim', 2, { whole: true }) },
    make: (k, p) => {
      const nx = Math.round(p.nx),
        ny = Math.round(p.ny);
      if (nx < 1 || ny < 1 || nx > 5 || ny > 5) throw new Error('Birim sayısı 1 ile 5 arasında olmalı');
      const q = (s, r, z) => roundedBox(k, s, s, r, 0.02, 0, 0, z),
        c = union(k, [
          k.trash(k.M.hull([q(36.3, 1.15, -0.02), q(37.7, 1.85, 0.7)])),
          k.trash(k.M.hull([q(37.7, 1.85, 0.69), q(37.7, 1.85, 2.5)])),
          k.trash(k.M.hull([q(37.7, 1.85, 2.49), q(41.8, 3.9, 4.64)])),
        ]),
        l = [];
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) l.push(translated(k, c, (i - (nx - 1) / 2) * 42, (j - (ny - 1) / 2) * 42, 0));
      return subtract(k, roundedBox(k, nx * 42, ny * 42, 4, 4.65), l);
    },
  },
  planter: {
    name: 'Saksı ve tabağı',
    group: V,
    search: 'çiçek bitki',
    fields: {
      d: f('Ağız çapı', 80),
      h: f('Yükseklik', 70),
      n: f('Köşe (0 yuvarlak)', 0, { whole: true, min: 0 }),
      wall: f('Et', 2.4),
    },
    make: (k, p) => {
      all(p, 'd h wall');
      const n = Math.round(p.n),
        R = p.d / 2,
        r = R * 0.72,
        s = n >= 3 ? n : seg(R),
        ko = (h, a, b, z) => translated(k, k.trash(k.M.cylinder(h, a, b, s)), 0, 0, z),
        dl = [
          cylinderAt(k, R * 0.07 + 1.5, 20, 0, 0, -5),
          ...aroundCircle(5, r * 0.55, (x, y) => cylinderAt(k, R * 0.05 + 1, 20, x, y, -5)),
        ];
      if (n && n < 3) throw new Error('Köşe 0 ya da 3 ve üstü olmalı');
      const g = subtract(k, subtract(k, ko(p.h, r, R, 0), ko(p.h, r - p.wall, R - p.wall, p.wall)), dl),
        t = subtract(k, ko(9, r + 5, r + 8, 0), ko(9, r + 5 - p.wall, r + 8 - p.wall, p.wall));
      return union(k, [translated(k, g, -R - 2, 0, 0), translated(k, t, r + 12, 0, 0)]);
    },
  },
  penHolder: {
    name: 'Kalemlik',
    group: V,
    search: 'masa petek fırça',
    len: [0, 0, 'h'],
    fields: {
      n: f('Göz sayısı', 7, {
        options: [
          ['1', '1'],
          ['3', '3'],
          ['7', '7'],
        ],
      }),
      s: f('Göz genişliği', 26),
      h: f('Yükseklik', 80),
      wall: f('Duvar', 2),
    },
    make: (k, p) => {
      all(p, 's h wall');
      const b = p.s + p.wall,
        y = (b * Math.sqrt(3)) / 2,
        q = {
          1: [[0, 0]],
          3: [
            [-b / 2, 0],
            [b / 2, 0],
            [0, y],
          ],
          7: [
            [0, 0],
            [b, 0],
            [-b, 0],
            [b / 2, y],
            [-b / 2, y],
            [b / 2, -y],
            [-b / 2, -y],
          ],
        }[p.n],
        a = (w, x, yy) => k.trash(k.trash(k.trash(k.C.circle(w / Math.sqrt(3), 6)).rotate(30)).translate([x, yy]));
      return subtract(
        k,
        extrudeAt(
          k,
          union2(
            k,
            q.map(c => a(p.s + 2 * p.wall, ...c)),
          ),
          p.h,
        ),
        extrudeAt(
          k,
          union2(
            k,
            q.map(c => a(p.s, ...c)),
          ),
          p.h,
          0,
          0,
          p.wall,
        ),
      );
    },
  },
  coaster: {
    name: 'Bardak altlığı',
    group: V,
    search: 'coaster',
    len: ['d', 'd', 0],
    fields: { d: f('Çap', 95), t: f('Taban', 2), h: f('Kenar', 3), n: f('Kanal', 6, { whole: true }) },
    make: (k, p) => {
      all(p, 'd t h');
      const R = p.d / 2,
        n = Math.max(0, Math.min(20, Math.round(p.n))),
        g = subtract(k, cylinderAt(k, R, p.t + p.h), cylinderAt(k, R - 2.4, p.h + 1, 0, 0, p.t)),
        b = (R - 8) / Math.max(1, n);
      if (n && b < 2.4) throw new Error('Kanal sayısı fazla');
      return n
        ? union(k, [
            g,
            ...Array.from({ length: n }, (_, i) =>
              extrudeAt(
                k,
                subtract2(k, circleSection(k, 4 + i * b + 1.2), circleSection(k, 4 + i * b)),
                1.01,
                0,
                0,
                p.t - 0.01,
              ),
            ),
          ])
        : g;
    },
  },
  handle: {
    name: 'Çekmece kulpu',
    group: V,
    search: 'dolap tutamak',
    fields: { a: f('Vida aralığı', 96), h: f('Yükseklik', 28), t: f('Kalınlık', 11), m: f('Vida (M)', 4, M) },
    make: (k, p) => {
      all(p, 'a h t');
      if (p.t < +p.m + 4) throw new Error('Kalınlık vidaya göre az');
      const w = p.t,
        L = p.a / 2,
        c = union2(k, [
          k.trash(
            k.C.hull([
              rectSection(k, -L - w / 2, 0, w, 0.1),
              circleSection(k, w * 0.32, -L + w * 0.55, p.h - w * 0.32, 24),
            ]),
          ),
          k.trash(
            k.C.hull([
              rectSection(k, L - w / 2, 0, w, 0.1),
              circleSection(k, w * 0.32, L - w * 0.55, p.h - w * 0.32, 24),
            ]),
          ),
          k.trash(
            k.C.hull([
              circleSection(k, w * 0.32, -L + w * 0.55, p.h - w * 0.32, 24),
              circleSection(k, w * 0.32, L - w * 0.55, p.h - w * 0.32, 24),
            ]),
          ),
        ]);
      return subtract(
        k,
        sideExtrude(k, c, w),
        [-L, L].map(x => cylinderAt(k, p.m * 0.43, p.h * 0.6, x, 0, -0.01)),
      );
    },
  },
  button: {
    name: 'Dolap düğmesi',
    group: V,
    search: 'topuz çekmece',
    len: ['d', 'd', 0],
    fields: { d: f('Çap', 32), h: f('Yükseklik', 26), m: f('Vida (M)', 4, M) },
    make: (k, p) => {
      all(p, 'd h');
      const R = p.d / 2,
        b = R * 0.5;
      if (b < p.m / 2 + 2) throw new Error('Çap vidaya göre küçük');
      const s = Array.from({ length: 13 }, (_, i) => {
        const a = ((i / 12) * Math.PI) / 2;
        return [Math.max(0, R * Math.cos(a)), p.h * 0.62 + p.h * 0.38 * Math.sin(a)];
      });
      return subtract(
        k,
        revolveAt(k, [
          [0, 0],
          [b * 1.15, 0],
          [b * 0.85, Math.max(p.h * 0.12, p.h * 0.6 - (R - b * 0.85))],
          [R, p.h * 0.6],
          ...s,
        ]),
        cylinderAt(k, p.m * 0.43, p.h * 0.6, 0, 0, -0.01),
      );
    },
  },
  keychain: {
    name: 'İsimli anahtarlık',
    group: V,
    search: 'yazı hediye keychain',
    fields: {
      caption: f('Metin', 'ELİF', { caption: true }),
      kind: f('Yazı tipi', 'poppins', { type: 'kind' }),
      h: f('Harf boyu', 14),
      t: f('Taban', 2.4),
      z: f('Harf kabartması', 1.6),
      k: f('Kenar payı', 3),
      o: f('Halka deliği', 5),
    },
    make: (k, p) => {
      all(p, 'h t z k o');
      const c = k.text(p.caption, p.kind, p.h),
        b = c.bounds(),
        y = -(b.min[1] + b.max[1]) / 2,
        w = b.max[0] - b.min[0],
        hh = b.max[1] - b.min[1],
        X = w + 2 * p.k,
        Y = hh + 2 * p.k,
        ox = -X / 2 - p.o * 0.35;
      return union(k, [
        extrudeAt(
          k,
          subtract2(
            k,
            union2(k, [
              roundedSection(k, X, Y, Math.min(Y / 2, p.k + 2)),
              k.trash(k.C.hull([circleSection(k, p.o / 2 + 2.6, ox), circleSection(k, p.o / 2 + 2.6, -X / 2 + p.k)])),
            ]),
            circleSection(k, p.o / 2, ox),
          ),
          p.t,
        ),
        extrudeAt(k, c, p.z + 0.01, -(b.min[0] + b.max[0]) / 2, y, p.t - 0.01),
      ]);
    },
  },
  deskNameplate: {
    name: 'Masa isimliği',
    group: V,
    search: 'yazı tabela ofis',
    fields: {
      caption: f('Metin', 'FATİH KÜTÜK', { caption: true }),
      kind: f('Yazı tipi', 'poppins', { type: 'kind' }),
      h: f('Harf boyu', 14),
      z: f('Harf kabartması', 1.4),
      x: f('Genişlik', 140),
    },
    make: (k, p) => {
      all(p, 'h z x');
      const c = k.text(p.caption, p.kind, p.h),
        b = c.bounds();
      if (b.max[0] - b.min[0] > p.x - 6) throw new Error('Yazı sığmıyor, genişliği artır');
      const H = Math.max(26, p.h * 2),
        a = 60,
        D0 = H * 0.85;
      const g = rotated(
        k,
        sideExtrude(
          k,
          polygonSection(
            k,
            [
              [-D0 / 2, 0],
              [D0 / 2, 0],
              [D0 / 2 - H / Math.tan((a * TAU) / 360), H],
              [-D0 / 2 + 3, H],
            ].map(q => q),
          ),
          p.x,
        ),
        0,
        0,
        -90,
      );
      const s = H / Math.sin((a * TAU) / 360);
      return union(k, [
        g,
        translated(
          k,
          rotated(
            k,
            extrudeAt(k, c, p.z + 0.02, -(b.min[0] + b.max[0]) / 2, s / 2 - (b.min[1] + b.max[1]) / 2, -0.02),
            a,
            0,
            0,
          ),
          0,
          -D0 / 2,
          0,
        ),
      ]);
    },
  },
  cookieStamp: {
    name: 'Kurabiye kalıbı',
    group: V,
    search: 'mutfak hamur',
    fields: {
      s: f('Şekil', 'heart', {
        options: [
          ['heart', 'Kalp'],
          ['star', 'Yıldız'],
          ['circle', 'Daire'],
          ['flower', 'Çiçek'],
        ],
      }),
      d: f('Genişlik', 60),
      h: f('Yükseklik', 14),
      wall: f('Kesici et', 0.9),
    },
    make: (k, p) => {
      all(p, 'd h wall');
      const R = p.d / 2,
        c = {
          heart: () => polygonSection(k, A.heartPoints(p.d)),
          star: () => polygonSection(k, A.starPoints(5, R, R * 0.5)),
          circle: () => circleSection(k, R),
          flower: () =>
            union2(k, [
              circleSection(k, R * 0.55),
              ...aroundCircle(6, R * 0.62, (x, y) => circleSection(k, R * 0.38, x, y)),
            ]),
        }[p.s](),
        of = q => k.trash(c.offset(q, 'Round', 2, 32));
      return union(k, [
        extrudeAt(k, subtract2(k, of(p.wall), c), p.h),
        extrudeAt(k, subtract2(k, of(p.wall + 3), c), 2.4),
      ]);
    },
  },
  sHook: {
    name: 'S kanca',
    group: V,
    search: 'askı',
    len: [0, 0, 'w'],
    fields: { d: f('Kanca çapı', 24), t: f('Kalınlık', 5), w: f('Genişlik', 8) },
    make: (k, p) => {
      all(p, 'd t w');
      const r = p.d / 2 + p.t / 2,
        y = (cx, cy, a0, a1) =>
          Array.from({ length: 25 }, (_, i) => {
            const a = ((a0 + ((a1 - a0) * i) / 24) * TAU) / 360;
            return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
          });
      return extrudeAt(k, line2(k, [...y(0, r, -10, 270), ...y(0, -r, 90, -190)], p.t), p.w);
    },
  },
  deskHook: {
    name: 'Masa kenarı askısı',
    group: V,
    search: 'kulaklık çanta',
    len: [0, 0, 'w'],
    fields: { m: f('Masa kalınlığı', 25), d: f('Kanca açıklığı', 35), w: f('Genişlik', 22), t: f('Kalınlık', 6) },
    make: (k, p) => {
      all(p, 'm d w t');
      const t = p.t,
        m = p.m + 0.4,
        L = 40,
        c = line2(
          k,
          [
            [L, m + t / 2],
            [0, m + t / 2],
            [0, -t / 2],
            [0, -p.d * 0.55 - t / 2],
            [p.d * 0.15, -p.d * 0.55 - t * 0.8],
            [p.d, -p.d * 0.55 - t * 0.8],
            [p.d + 3, -p.d * 0.2],
          ],
          t,
        );
      return extrudeAt(
        k,
        union2(k, [
          c,
          line2(
            k,
            [
              [0, -t / 2],
              [L * 0.8, -t / 2],
            ],
            t,
          ),
        ]),
        p.w,
        -L / 2,
        0,
        0,
      );
    },
  },
  toolRack: {
    name: 'Alet askısı',
    group: V,
    search: 'tornavida pense duvar atölye',
    fields: {
      n: f('Delik sayısı', 6, { whole: true }),
      d: f('Delik çapı', 10),
      a: f('Aralık', 24),
      l: f('Derinlik', 32),
      t: f('Kalınlık', 5),
      m: f('Vida (M)', 4, M),
    },
    make: (k, p) => {
      all(p, 'd a l t');
      const n = Math.round(p.n);
      if (n < 1 || n > 12) throw new Error('Delik sayısı 1 ile 12 arasında olmalı');
      if (p.a < p.d + 3 || p.l < p.d + 8) throw new Error('Aralık ya da derinlik deliğe göre az');
      const W = n * p.a + 8,
        H = 34,
        t = p.t,
        u = y =>
          translated(
            k,
            sideExtrude(
              k,
              polygonSection(k, [
                [t - 0.01, t - 0.01],
                [p.l * 0.8, t - 0.01],
                [t - 0.01, H * 0.8],
              ]),
              3,
            ),
            0,
            y,
            0,
          ),
        vy = n > 1 ? [-1, 1].map(s => s * (W / 2 - 12)) : [0];
      return translated(
        k,
        subtract(
          k,
          union(k, [block(k, p.l, W, t, p.l / 2), block(k, t, W, H, t / 2), u(W / 2 - 1.5), u(-W / 2 + 1.5)]),
          [
            ...Array.from({ length: n }, (_, i) =>
              cylinderAt(k, p.d / 2, 20, t + (p.l - t) / 2, (i - (n - 1) / 2) * p.a, -1),
            ),
            ...vy.map(y => rodX(k, p.m / 2 + 0.25, 20, 0, y, H - 8)),
          ],
        ),
        -p.l / 2,
        0,
        0,
      );
    },
  },
  drillBitStand: {
    name: 'Matkap ucu standı',
    group: V,
    search: 'uç atölye düzenleyici',
    fields: {
      a: f('En küçük', 2),
      b: f('En büyük', 10),
      s: f('Adım', 1),
      h: f('Yükseklik', 25),
      allowance: f('Boşluk', 0.4, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'a b s h');
      if (p.b < p.a) throw new Error('En büyük en küçükten az olamaz');
      const d = [];
      for (let q = p.a; q <= p.b + 1e-6; q += p.s) d.push(q);
      if (d.length > 40) throw new Error('Uç sayısı fazla');
      let x = 5;
      const m = d.map(q => {
          const c = x + q / 2;
          x += q + 4;
          return c;
        }),
        L = x + 1,
        W = p.b + 12;
      if (L > 220) throw new Error("Sıra 220 mm'yi geçiyor");
      return subtract(
        k,
        roundedBox(k, L, W, 3, p.h),
        d.map((q, i) => cylinderAt(k, (q + p.allowance) / 2, p.h, m[i] - L / 2, 0, 3)),
      );
    },
  },
  holeBlock: {
    name: 'Delikli blok',
    group: V,
    search: 'pil bit fırça düzenleyici',
    fields: {
      nx: f('X adet', 6, { whole: true }),
      ny: f('Y adet', 3, { whole: true }),
      d: f('Delik', 7),
      g: f('Ara', 4),
      h: f('Yükseklik', 18),
      bottom: f('Altıgen (bit ucu)', true),
    },
    make: (k, p) => {
      all(p, 'd g h');
      const nx = Math.round(p.nx),
        ny = Math.round(p.ny),
        b = p.d + p.g;
      if (nx < 1 || ny < 1 || nx * ny > 300) throw new Error('Adet 1 ile 300 arasında olmalı');
      const c = [];
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) {
          const x = (i - (nx - 1) / 2) * b,
            y = (j - (ny - 1) / 2) * b;
          c.push(
            p.bottom
              ? k.trash(k.trash(k.C.circle(p.d / Math.sqrt(3), 6)).translate([x, y]))
              : circleSection(k, p.d / 2, x, y),
          );
        }
      return subtract(
        k,
        roundedBox(k, nx * b + p.g + 1, ny * b + p.g + 1, 3, p.h),
        extrudeAt(k, union2(k, c), p.h, 0, 0, 2.4),
      );
    },
  },
  foot: {
    name: 'Mobilya ayağı',
    group: V,
    search: 'takoz cihaz ayak',
    len: ['a', 'a', 'h'],
    fields: { a: f('Alt çap', 28), b: f('Üst çap', 36), h: f('Yükseklik', 20), m: f('Vida (M)', 4, M) },
    make: (k, p) => {
      all(p, 'a b h');
      const m = +p.m;
      if (Math.min(p.a, p.b) < m * 2.4 + 4 || p.h < m * 1.5 + 2) throw new Error('Ayak vidaya göre küçük');
      return subtract(k, k.trash(k.M.cylinder(p.h, p.a / 2, p.b / 2, seg(p.b / 2))), [
        cylinderAt(k, m / 2 + 0.25, p.h + 2, 0, 0, -1),
        cylinderAt(k, m * 1.15, p.h - m * 1.2, 0, 0, -0.01),
        ceiling(k, circleSection(k, m * 1.15), m / 2 + 0.25, p.h - m * 1.2 - 0.01),
      ]);
    },
  },
  cornerGuard: {
    name: 'Köşe koruyucu',
    group: V,
    search: 'masa koli nakliye',
    fields: { a: f('Kenar', 35), t: f('Kalınlık', 3) },
    make: (k, p) => {
      all(p, 'a t');
      if (p.a < 3 * p.t) throw new Error('Kenar kalınlığa göre küçük');
      const c = block(k, p.a, p.a, p.a);
      return subtract(k, c, block(k, p.a, p.a, p.a, p.t, p.t, p.t));
    },
  },
  doorStop: {
    name: 'Kapı takozu',
    group: V,
    search: 'stoper kama',
    len: ['x', 'y', 'z'],
    fields: { x: f('Boy', 90), y: f('Genişlik', 30), z: f('Yükseklik', 28) },
    make: (k, p) => {
      all(p, 'x y z');
      if (p.z < 8) throw new Error('Yükseklik en az 8 mm olmalı');
      const n = 24,
        q = Array.from({ length: n + 1 }, (_, i) => {
          const t = i / n;
          return [p.x / 2 - t * p.x, 2 + (p.z - 2) * t ** 1.35];
        }),
        c = polygonSection(k, [[-p.x / 2, 0], [p.x / 2, 0], ...q]);
      const scale3 = [];
      for (let x = -p.x / 2 + 8; x < p.x / 2 - 8; x += 8) scale3.push(block(k, 2, p.y + 2, 0.8, x, 0, -0.01));
      return subtract(k, sideExtrude(k, c, p.y), scale3);
    },
  },
  spool: {
    name: 'Makara',
    group: V,
    search: 'kablo ip tel bobin',
    len: ['d', 'd', 0],
    fields: {
      d: f('Çap', 60),
      g: f('Göbek çapı', 24),
      w: f('Sarım genişliği', 25),
      t: f('Yanak', 2.4),
      o: f('Mil deliği', 10),
    },
    make: (k, p) => {
      all(p, 'd g w t o');
      if (p.g >= p.d - 6 || p.o >= p.g - 3) throw new Error('Göbek ölçüsü uygun değil');
      const e = Math.min((p.d - p.g) / 2, p.w * 0.3),
        R = p.d / 2,
        r = p.g / 2,
        H = p.w + 2 * p.t;
      return revolveAt(k, [
        [p.o / 2, 0],
        [R, 0],
        [R, p.t],
        [r, p.t + 0.01],
        [r, H - p.t - (R - r) > p.t + 1 ? H - p.t - (R - r) : p.t + 1],
        [R, H - p.t],
        [R, H],
        [p.o / 2, H],
      ]);
    },
  },
  die: {
    name: 'Zar',
    group: V,
    search: 'oyun',
    len: ['a', 'a', 'a'],
    fields: { a: f('Kenar', 18) },
    make: (k, p) => {
      all(p, 'a');
      const a = p.a,
        g = k.trash(block(k, a, a, a).intersect(translated(k, k.trash(k.M.sphere(a * 0.71, 64)), 0, 0, a / 2))),
        s = k.trash(k.M.sphere(a * 0.1, 20)),
        o = a * 0.24,
        N = {
          1: [[0, 0]],
          2: [
            [-o, -o],
            [o, o],
          ],
          3: [
            [-o, -o],
            [0, 0],
            [o, o],
          ],
          4: [
            [-o, -o],
            [o, o],
            [-o, o],
            [o, -o],
          ],
          5: [
            [-o, -o],
            [o, o],
            [-o, o],
            [o, -o],
            [0, 0],
          ],
          6: [
            [-o, -o],
            [-o, 0],
            [-o, o],
            [o, -o],
            [o, 0],
            [o, o],
          ],
        },
        h = a / 2,
        d = [];
      for (const [n, fn] of [
        [1, (u, v) => [u, v, a]],
        [6, (u, v) => [u, v, 0]],
        [2, (u, v) => [u, -h, h + v]],
        [5, (u, v) => [u, h, h + v]],
        [3, (u, v) => [h, u, h + v]],
        [4, (u, v) => [-h, u, h + v]],
      ])
        for (const q of N[n]) d.push(translated(k, s, ...fn(...q)));
      return subtract(k, g, d);
    },
  },

  calibrationCube: {
    name: 'Kalibrasyon küpü',
    group: D,
    search: '20mm test xyz',
    fields: { a: f('Kenar', 20) },
    make: (k, p) => {
      all(p, 'a');
      const a = p.a,
        h = a * 0.55,
        y = c => {
          const q = k.text(c, 'poppins', h),
            b = q.bounds();
          return extrudeAt(k, q, 2, -(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2, -1);
        };
      return subtract(k, block(k, a, a, a), [
        translated(k, rotated(k, y('X'), 90, 0, 0), 0, -a / 2, a / 2),
        translated(k, rotated(k, y('Y'), 90, 0, 90), a / 2, 0, a / 2),
        translated(k, y('Z'), 0, 0, a),
      ]);
    },
  },
  toleranceTest: {
    name: 'Geçme payı testi',
    group: D,
    search: 'tolerans boşluk deneme',
    fields: { d: f('Pim çapı', 8), h: f('Kalınlık', 8) },
    make: (k, p) => {
      all(p, 'd h');
      const g = [0.1, 0.15, 0.2, 0.25, 0.3, 0.4],
        b = p.d + 7,
        L = g.length * b + 4,
        W = p.d + 18,
        x = i => (i - (g.length - 1) / 2) * b;
      return union(k, [
        subtract(
          k,
          roundedBox(k, L, W, 3, p.h),
          g.flatMap((q, i) => {
            const c = k.text(String(q).slice(1), 'poppins', 4.5),
              bb = c.bounds();
            return [
              cylinderAt(k, p.d / 2 + q, p.h + 2, x(i), 3.5, -1),
              extrudeAt(k, c, 1, x(i) - (bb.min[0] + bb.max[0]) / 2, -W / 2 + 2.2, p.h - 0.6),
            ];
          }),
        ),
        cylinderAt(k, p.d / 2, p.h * 2.2, 0, -W / 2 - p.d, 0),
      ]);
    },
  },
  overhangTest: {
    name: 'Çıkıntı testi',
    group: D,
    search: 'overhang açı destek',
    fields: { w: f('Genişlik', 12) },
    make: (k, p) => {
      all(p, 'w');
      const a = [30, 40, 50, 60, 70],
        b = 22;
      return union(k, [
        block(k, a.length * b, p.w + 6, 2),
        ...a.map((q, i) => {
          const t = (q * TAU) / 360,
            x = (i - 2) * b - 9,
            L = 13,
            dx = L * Math.sin(t),
            dz = L * Math.cos(t);
          return translated(
            k,
            sideExtrude(
              k,
              polygonSection(k, [
                [x, 0],
                [x + 5, 0],
                [x + 5, 3],
                [x + 5 + dx, 3 + dz],
                [x, 3 + dz],
              ]),
              p.w,
            ),
            0,
            0,
            1.99,
          );
        }),
      ]);
    },
  },
  bridgeTest: {
    name: 'Köprü testi',
    group: D,
    search: 'bridge deneme',
    fields: { w: f('Genişlik', 8), h: f('Yükseklik', 12) },
    make: (k, p) => {
      all(p, 'w h');
      const g = [10, 20, 30, 40],
        L = g.reduce((a, b) => a + b, 0) + 5 * 5,
        l = [block(k, L, p.w, 1.6), block(k, L, p.w, 1.6, 0, 0, p.h)];
      let x = -L / 2;
      for (const q of [...g, 0]) {
        l.push(block(k, 5, p.w, p.h + 1.6, x + 2.5));
        x += 5 + q;
      }
      return union(k, l);
    },
  },
  firstLayerTest: {
    name: 'İlk katman testi',
    group: D,
    search: 'tabla ayar yatak seviye',
    fields: { x: f('Tabla alanı', 160), z: f('Katman', 0.2) },
    make: (k, p) => {
      all(p, 'x z');
      if (p.x < 60) throw new Error('Alan en az 60 mm olmalı');
      const o = p.x / 2 - 12.5;
      return union(
        k,
        [
          [0, 0],
          [o, o],
          [-o, o],
          [o, -o],
          [-o, -o],
        ].map(([x, y]) => block(k, 25, 25, p.z, x, y)),
      );
    },
  },
};
