import { rackGear, ringGear, helicalRack, twistedRing } from '../gears/rackring.js';
import {
  f,
  positive,
  seg,
  TAU,
  METRIC,
  METRIC_SIZES,
  BEARINGS,
  metricSize,
  threadRod,
  gearProfile,
} from './primitives.js';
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
  teardropRodX,
  aroundCircle,
} = A;
const B = 'Bağlantı',
  ME = 'Mekanik',
  M = { options: METRIC_SIZES },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü'));
const SOCKET_HEAD = {
  2: [3.8, 1.5],
  2.5: [4.5, 2],
  3: [5.5, 2.5],
  4: [7, 3],
  5: [8.5, 4],
  6: [10, 5],
  8: [13, 6],
  10: [16, 8],
  12: [18, 10],
  16: [24, 14],
};
const outerHole = (k, m, h, allowance, z = 0) => {
  const s = metricSize(m),
    a = m / 2 + allowance + 0.3;
  return union(k, [
    translated(k, threadRod(k, +m, s.step, h + 2 * s.step, allowance), 0, 0, z - s.step),
    cylinderAt(k, a, a, 0, 0, z - 0.01, 0.01),
    cylinderAt(k, 0.01, a, 0, 0, z + h - a + 0.01, a),
  ]);
};
const outerEnd = (k, m, len, allowance) => {
  const s = metricSize(m);
  return k.trash(
    threadRod(k, +m, s.step, len, -allowance).intersect(cylinderAt(k, m / 2 + len, len, 0, 0, 0, m / 2 - s.step * 0.7)),
  );
};

export default {
  socketHead: {
    name: 'İmbus cıvata',
    group: B,
    search: 'vida alyan silindir baş',
    len: [0, 0, 'len'],
    fields: { m: f('Metrik (M)', 8, M), len: f('Boy', 25), allowance: f('Baskı payı', 0.15, { min: 0 }) },
    make: (k, p) => {
      positive(p.len, 'Boy');
      const m = +p.m,
        [d, s] = SOCKET_HEAD[m];
      return subtract(
        k,
        union(k, [cylinderAt(k, d / 2, m), translated(k, outerEnd(k, m, p.len, p.allowance), 0, 0, m - 0.001)]),
        A.hexPrism(k, s + 0.3, m * 0.55, 0, 0, -0.01),
      );
    },
  },
  thumbScrew: {
    name: 'Elle sıkma vidası',
    group: B,
    search: 'topuz tırtıl kelebek',
    len: [0, 0, 'len'],
    fields: {
      m: f('Metrik (M)', 6, M),
      len: f('Boy', 20),
      d: f('Baş çapı', 22),
      h: f('Baş kalınlığı', 7),
      allowance: f('Baskı payı', 0.15, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'len d h');
      if (p.d < +p.m + 4) throw new Error('Baş çapı vidaya göre küçük');
      const c = p.d * 0.09;
      return union(k, [
        subtract(
          k,
          cylinderAt(k, p.d / 2, p.h),
          aroundCircle(8, p.d / 2 + c * 0.4, (x, y) => cylinderAt(k, c, p.h + 2, x, y, -1)),
        ),
        translated(k, outerEnd(k, +p.m, p.len, p.allowance), 0, 0, p.h - 0.001),
      ]);
    },
  },
  wingNut: {
    name: 'Kelebek somun',
    group: B,
    search: 'elle sıkma',
    fields: { m: f('Metrik (M)', 6, M), w: f('Kanat açıklığı', 34), allowance: f('Baskı payı', 0.2, { min: 0 }) },
    make: (k, p) => {
      const s = metricSize(p.m),
        h = s.nut + 3,
        R = p.m / 2 + 3,
        e = Math.max(3, p.m * 0.5);
      if (p.w < 2 * R + 6) throw new Error('Kanat açıklığı küçük');
      const kn = q =>
        k.trash(k.M.hull([block(k, 1, e, h, q * (R - 1.5)), block(k, 5, e, h * 1.7, q * (p.w / 2 - 2.5))]));
      return subtract(
        k,
        union(k, [cylinderAt(k, R, h), kn(1), kn(-1)]),
        union(k, [outerHole(k, +p.m, h, p.allowance), cylinderAt(k, p.m / 2 + p.allowance + 0.3, h, 0, 0, h - 0.3)]),
      );
    },
  },
  threadedRod: {
    name: 'Dişli çubuk',
    group: B,
    search: 'gijon saplama',
    len: [0, 0, 'len'],
    fields: { m: f('Metrik (M)', 8, M), len: f('Boy', 50), allowance: f('Baskı payı', 0.15, { min: 0 }) },
    make: (k, p) => {
      positive(p.len, 'Boy');
      return outerEnd(k, +p.m, p.len, p.allowance);
    },
  },
  threadedHole: {
    name: 'Dişli delik',
    group: B,
    search: 'kılavuz iç diş',
    hole: true,
    len: [0, 0, 'z'],
    fields: { m: f('Metrik (M)', 8, M), z: f('Derinlik', 15), allowance: f('Baskı payı', 0.2, { min: 0 }) },
    make: (k, p) => {
      positive(p.z, 'Derinlik');
      return outerHole(k, +p.m, p.z, p.allowance).trimByPlane([0, 0, 1], -0.01);
    },
  },
  spacer: {
    name: 'Ara parça',
    group: B,
    search: 'spacer mesafe burcu ayak yükseltme',
    len: [0, 0, 'z'],
    fields: { m: f('Metrik (M)', 3, M), z: f('Yükseklik', 10), wall: f('Et', 2), bottom: f('Altıgen', false) },
    make: (k, p) => {
      all(p, 'z wall');
      const r = p.m / 2 + 0.2;
      return subtract(
        k,
        p.bottom ? A.hexPrism(k, 2 * (r + p.wall), p.z) : cylinderAt(k, r + p.wall, p.z),
        cylinderAt(k, r, p.z + 2, 0, 0, -1),
      );
    },
  },
  dovetail: {
    name: 'Kırlangıç geçme',
    group: B,
    search: 'dovetail sürgü ray',
    len: [0, 'l', 0],
    fields: { w: f('Genişlik', 14), l: f('Boy', 30), h: f('Derinlik', 6), allowance: f('Boşluk', 0.2, { min: 0 }) },
    make: (k, p) => {
      all(p, 'w l h');
      const e = p.h * 0.35,
        tz = (g, h0, h1) =>
          polygonSection(k, [
            [-p.w / 2 + e - g, h0],
            [p.w / 2 - e + g, h0],
            [p.w / 2 + g, h1],
            [-p.w / 2 - g, h1],
          ]),
        W = p.w + 12,
        t = 4;
      if (p.w < 2 * e + 3) throw new Error('Genişlik derinliğe göre az');
      const male = union2(k, [rectSection(k, -W / 2, 0, W, t), tz(0, t - 0.01, t + p.h - 0.3)]),
        di = subtract2(k, rectSection(k, -W / 2, 0, W, p.h + t), tz(p.allowance, -0.01, p.h));
      return union(k, [
        translated(k, sideExtrude(k, male, p.l), -W / 2 - 3, 0, 0),
        translated(
          k,
          sideExtrude(k, k.trash(k.trash(di.mirror([0, 1])).translate([0, p.h + t])), p.l),
          W / 2 + 3,
          0,
          0,
        ),
      ]);
    },
  },
  cableTieMount: {
    name: 'Kablo bağı ayağı',
    group: B,
    search: 'cırt kelepçe',
    fields: { m: f('Vida (M)', 4, M), g: f('Bağ genişliği', 5) },
    make: (k, p) => {
      positive(p.g, 'Genişlik');
      const w = p.g + 10,
        L = w + p.m * 2 + 12,
        x = -w / 2;
      return subtract(k, union(k, [A.roundedBox(k, L, w, 4, 3), block(k, 10, w, 6, L / 2 - 10)]), [
        block(k, 14, p.g, 2.4, L / 2 - 10, 0, 1.6),
        A.countersink(k, +p.m, 3, -L / 2 + p.m + 4, 0, 0),
      ]);
    },
  },

  rack: {
    name: 'Kremayer',
    group: ME,
    search: 'rack düz dişli çubuk',
    len: [0, 'w', 0],
    fields: {
      module: f('Modül', 1.5),
      n: f('Diş sayısı', 16, { whole: true }),
      w: f('Genişlik', 8),
      h: f('Sırt', 4),
      backlash: f('Diş boşluğu', 0.15, { min: 0 }),
      helix: f('Helis açısı', 0),
    },
    gear: rackGear,
    make: (k, p) => {
      all(p, 'module w h');
      if (p.helix) return helicalRack(k, p);
      const n = Math.round(p.n),
        m = p.module,
        P = Math.PI * m,
        t = Math.tan((20 * TAU) / 360),
        y0 = p.h,
        yp = y0 + 1.25 * m;
      if (n < 2 || n > 200) throw new Error('Diş sayısı 2 ile 200 arasında olmalı');
      const L = n * P,
        d = [
          [-L / 2, 0],
          [L / 2, 0],
          [L / 2, y0],
        ];
      for (let i = n - 1; i >= 0; i--) {
        const c = -L / 2 + (i + 0.5) * P,
          g = P / 4 - p.backlash / 2;
        d.push(
          [c + g + 1.25 * m * t, y0],
          [c + g - m * t, yp + m],
          [c - g + m * t, yp + m],
          [c - g - 1.25 * m * t, y0],
        );
      }
      d.push([-L / 2, y0]);
      return sideExtrude(k, polygonSection(k, d), p.w);
    },
  },
  ringGear: {
    name: 'İç dişli',
    group: ME,
    search: 'çember ring',
    len: [0, 0, 'h'],
    fields: {
      module: f('Modül', 1.5),
      z: f('Diş sayısı', 40, { whole: true }),
      h: f('Kalınlık', 8),
      wall: f('Çember eti', 4),
      backlash: f('Diş boşluğu', 0.15, { min: 0 }),
      helix: f('Helis açısı', 0),
    },
    gear: ringGear,
    make: (k, p) => {
      all(p, 'module h wall');
      const z = Math.round(p.z);
      if (z < 20 || z > 200) throw new Error('Diş sayısı 20 ile 200 arasında olmalı');
      const section = subtract2(
        k,
        circleSection(k, (p.module * z) / 2 + 1.25 * p.module + p.wall),
        polygonSection(k, gearProfile(p.module, z, 20, -p.backlash, 1.25, 1)),
      );
      return p.helix ? twistedRing(k, p, section) : extrudeAt(k, section, p.h);
    },
  },
  planetarySet: {
    name: 'Planet dişli takımı',
    group: ME,
    search: 'redüktör gezegen yerinde basılan',
    len: [0, 0, 'h'],
    fields: {
      module: f('Modül', 1.5),
      g: f('Güneş dişi', 12, { whole: true }),
      p: f('Gezegen dişi', 12, { whole: true }),
      h: f('Kalınlık', 10),
      shaft: f('Mil deliği', 6, { min: 0 }),
      backlash: f('Diş boşluğu', 0.3, { min: 0.1 }),
    },
    make: (k, p) => {
      all(p, 'module h');
      const zs = Math.round(p.g),
        zp = Math.round(p.p),
        zr = zs + 2 * zp,
        m = p.module;
      if (zs < 9 || zp < 9 || zr > 140) throw new Error('Diş sayıları 9 ve üstü olmalı, çember 140 dişi geçmemeli');
      if ((zs + zr) % 3)
        throw new Error("Güneş + çember diş sayısı 3'e bölünmeli. Güneş ya da gezegen dişini değiştir");
      if (p.shaft >= m * zs - 2.5 * m - 2) throw new Error('Mil deliği güneş dişliye göre büyük');
      const R = (m * (zs + zp)) / 2,
        dn = (c, a) => k.trash(c.rotate((a * 360) / TAU)),
        pr = (z, ...e) => polygonSection(k, gearProfile(m, z, 20, p.backlash, ...e)),
        gz = pr(zp, 0.92),
        l = [subtract2(k, pr(zs, 0.92), p.shaft > 0 ? circleSection(k, p.shaft / 2) : circleSection(k, 0.01))];
      if (p.shaft > 0 && 0) l.push();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU,
          fi = a + Math.PI + (a * zs - Math.PI) / zp;
        l.push(k.trash(k.trash(dn(gz, fi)).translate([R * Math.cos(a), R * Math.sin(a)])));
      }
      l.push(
        subtract2(
          k,
          circleSection(k, (m * zr) / 2 + 1.25 * m + 4),
          dn(polygonSection(k, gearProfile(m, zr, 20, -p.backlash, 1.25, 0.92)), (Math.PI * (zp - 1)) / zr),
        ),
      );
      return union(
        k,
        l.map(c => extrudeAt(k, c, p.h)),
      );
    },
  },
  gt2Pulley: {
    name: 'GT2 kasnak',
    group: ME,
    search: 'kayış triger motor',
    len: [0, 0, 'w'],
    fields: {
      z: f('Diş sayısı', 20, { whole: true }),
      w: f('Kayış genişliği', 7),
      shaft: f('Mil', 5),
      set: f('Set vidası', true),
    },
    make: (k, p) => {
      all(p, 'w shaft');
      const z = Math.round(p.z);
      if (z < 14 || z > 200) throw new Error('Diş sayısı 14 ile 200 arasında olmalı');
      const R = z / Math.PI - 0.254,
        g = p.set ? 7 : 0,
        h = 1.2,
        Rb = Math.max(R, p.shaft / 2 + 3.5);
      if (p.shaft / 2 + 1.5 > R - 0.76) throw new Error('Mil kasnağa göre büyük');
      const outer = subtract2(
        k,
        circleSection(k, R),
        aroundCircle(z, R - 0.2, (x, y) => circleSection(k, 0.56, x, y, 12)),
      );
      let t = union(k, [
        cylinderAt(k, Rb, g + 0.01),
        ...(p.set && R + 1.5 > Rb ? [cylinderAt(k, Rb, R + 1.5 - Rb, 0, 0, g - (R + 1.5 - Rb), R + 1.5)] : []),
        cylinderAt(k, R + 1.5, h, 0, 0, g),
        extrudeAt(k, outer, p.w, 0, 0, g + h - 0.01),
        cylinderAt(k, R - 0.3, 1.12, 0, 0, g + h + p.w - 0.02, R + 0.8),
        cylinderAt(k, R + 0.8, 0.5, 0, 0, g + h + p.w + 1.09),
      ]);
      const d = [cylinderAt(k, p.shaft / 2 + 0.1, 100, 0, 0, -1)];
      if (p.set) d.push(rodX(k, 1.25, Rb + 2, (Rb + 2) / 2, 0, g / 2));
      return subtract(k, t, d);
    },
  },
  shaftCoupler: {
    name: 'Mil kavraması',
    group: ME,
    search: 'coupler kaplin motor',
    len: [0, 0, 'l'],
    fields: {
      a: f('Alt mil', 5),
      b: f('Üst mil', 8),
      d: f('Dış çap', 20),
      l: f('Boy', 28),
      m: f('Set vidası (M)', 3, M),
    },
    make: (k, p) => {
      all(p, 'a b d l');
      if (Math.max(p.a, p.b) + 5 > p.d) throw new Error('Dış çap millere göre küçük');
      const d = [
        cylinderAt(k, p.a / 2 + 0.1, p.l / 2 + 0.5, 0, 0, -0.5),
        cylinderAt(k, p.b / 2 + 0.1, p.l / 2 + 1, 0, 0, p.l / 2),
      ];
      for (const z of [p.l * 0.22, p.l * 0.78])
        d.push(rodX(k, p.m * 0.42, p.d, p.d / 2, 0, z), rodY(k, p.m * 0.42, p.d, 0, p.d / 2, z));
      return subtract(k, cylinderAt(k, p.d / 2, p.l), d);
    },
  },
  potKnob: {
    name: 'Potansiyometre düğmesi',
    group: ME,
    search: 'knob ses ayar düğme mil',
    len: ['d', 'd', 'h'],
    fields: { d: f('Çap', 26), h: f('Yükseklik', 16), shaft: f('Mil', 6), flat: f('D kesim', true) },
    make: (k, p) => {
      all(p, 'd h shaft');
      if (p.shaft + 5 > p.d || p.h < 6) throw new Error('Düğme mile göre küçük');
      const r = p.d / 2,
        md = k.trash(
          circleSection(k, p.shaft / 2 + 0.1).intersect(
            rectSection(k, -p.shaft, -p.shaft, 2 * p.shaft, p.shaft + (p.flat ? p.shaft * 0.25 + 0.1 : p.shaft)),
          ),
        ),
        g = subtract(
          k,
          revolveAt(k, [
            [0, 0],
            [r, 0],
            [r - 0.8, p.h - 1.5],
            [r - 2.3, p.h],
            [0, p.h],
          ]),
          aroundCircle(18, r + 0.5, (x, y) => cylinderAt(k, 1.3, p.h * 0.8, x, y, -1)),
        );
      return subtract(k, g, [
        extrudeAt(k, md, p.h - 3, 0, 0, -0.01),
        block(k, 1.4, r - 2, 2, 0, r / 2 + 0.5, p.h - 0.8),
      ]);
    },
  },
  wheel: {
    name: 'Tekerlek',
    group: ME,
    search: 'jant robot araba',
    len: ['d', 'd', 'w'],
    fields: { d: f('Çap', 60), w: f('Genişlik', 16), shaft: f('Mil', 5), n: f('Kol', 5, { whole: true }) },
    make: (k, p) => {
      all(p, 'd w shaft');
      const R = p.d / 2,
        inner = R - Math.max(5, R * 0.18),
        g = p.shaft / 2 + 4,
        n = Math.round(p.n);
      if (inner < g + 4) throw new Error('Mil tekerleğe göre büyük');
      if (n < 3 || n > 12) throw new Error('Kol 3 ile 12 arasında olmalı');
      const ka = Math.min(p.w, 6),
        a = TAU / n;
      return subtract(
        k,
        union(k, [
          subtract(
            k,
            subtract(
              k,
              cylinderAt(k, R, p.w),
              revolveAt(k, [
                [inner, -1],
                [inner, p.w + 1],
                [0, p.w + 1],
                [0, -1],
              ]),
            ),
            aroundCircle(Math.round(R), R + 0.5, (x, y, q) =>
              translated(k, rotated(k, block(k, 2, 1.6, p.w + 2), 0, 0, (q * 360) / TAU), x, y, -1),
            ),
          ),
          cylinderAt(k, g, p.w),
          ...aroundCircle(n, 0, (x, y, q) =>
            rotated(k, block(k, inner - g + 4, 5, ka, (inner + g) / 2), 0, 0, (q * 360) / TAU),
          ),
        ]),
        cylinderAt(k, p.shaft / 2 + 0.1, p.w + 2, 0, 0, -1),
      );
    },
  },
  cam: {
    name: 'Eksantrik kam',
    group: ME,
    search: 'cam',
    len: [0, 0, 'h'],
    fields: { d: f('Çap', 26), e: f('Kaçıklık', 5), h: f('Kalınlık', 8), shaft: f('Mil', 6) },
    make: (k, p) => {
      all(p, 'd h shaft');
      if (Math.abs(p.e) + p.shaft / 2 + 2 > p.d / 2) throw new Error('Kaçıklık çapa göre fazla');
      return subtract(k, cylinderAt(k, p.d / 2, p.h), cylinderAt(k, p.shaft / 2 + 0.1, p.h + 2, p.e, 0, -1));
    },
  },
  linkArm: {
    name: 'Bağlantı kolu',
    group: ME,
    search: 'biyel link levye',
    len: [0, 0, 'h'],
    fields: { l: f('Merkez arası', 50), a: f('Delik 1', 6), b: f('Delik 2', 6), wall: f('Et', 4), h: f('Kalınlık', 6) },
    make: (k, p) => {
      all(p, 'l a b wall h');
      if (p.l < (p.a + p.b) / 2 + 2) throw new Error('Merkez arası kısa');
      const c = [circleSection(k, p.a / 2 + p.wall, -p.l / 2), circleSection(k, p.b / 2 + p.wall, p.l / 2)],
        dl = [circleSection(k, p.a / 2 + 0.1, -p.l / 2), circleSection(k, p.b / 2 + 0.1, p.l / 2)];
      return extrudeAt(k, subtract2(k, k.trash(k.C.hull(c)), dl), p.h);
    },
  },
  valveWheel: {
    name: 'Vana volanı',
    group: ME,
    search: 'el çarkı su vana kol',
    len: ['d', 'd', 0],
    fields: {
      d: f('Çap', 90),
      t: f('Simit kalınlığı', 11),
      n: f('Kol', 4, { whole: true }),
      square: f('Kare mil', 9),
      allowance: f('Boşluk', 0.25, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'd t square');
      const n = Math.round(p.n),
        R = p.d / 2 - p.t / 2,
        G = p.square * 0.71 + 5,
        h = p.t;
      if (n < 3 || n > 8) throw new Error('Kol 3 ile 8 arasında olmalı');
      if (R < G + 6) throw new Error('Çap mile göre küçük');
      const pr = k.trash(
          k
            .trash(circleSection(k, p.t / 2, R, p.t / 2, 32))
            .intersect(rectSection(k, R - p.t, p.t * 0.12, 2 * p.t, p.t)),
        ),
        smt = translated(k, k.trash(k.M.revolve(pr, seg(R))), 0, 0, -p.t * 0.12);
      return subtract(
        k,
        union(k, [
          smt,
          cylinderAt(k, G, h + 3),
          ...aroundCircle(n, 0, (x, y, q) =>
            rotated(k, block(k, R - G + 3, 8, h * 0.55, (R + G) / 2), 0, 0, (q * 360) / TAU),
          ),
        ]),
        block(k, p.square + p.allowance, p.square + p.allowance, h + 9, 0, 0, -1),
      );
    },
  },
  pillowBlock: {
    name: 'Yataklı rulman gövdesi',
    group: ME,
    search: 'pillow block rulman ayak',
    len: [0, 0, 0],
    fields: {
      kind: f('Rulman', '608', { options: Object.entries(BEARINGS).map(([a, r]) => [a, `${a} (${r.join('×')})`]) }),
      wall: f('Et', 5),
      m: f('Vida (M)', 5, M),
      allowance: f('Boşluk', 0.15, { min: 0 }),
    },
    make: (k, p) => {
      positive(p.wall, 'Et');
      const [di, D, b] = BEARINGS[p.kind],
        R = D / 2 + p.wall,
        w = Math.max(b + 3, p.m * 2 + 5),
        c = R,
        L = 2 * R + p.m * 4 + 14,
        x = R + p.m + 4;
      const g = union(k, [
        sideExtrude(k, union2(k, [circleSection(k, R, 0, c), rectSection(k, -R, 0, 2 * R, c)]), w),
        block(k, L, w, 6),
      ]);
      return subtract(k, g, [
        translated(k, rotated(k, cylinderAt(k, D / 2 + p.allowance, b + 1), 90, 0, 0), 0, -w / 2 + b, c),
        rodY(k, (di + (D - di) * 0.43) / 2, w + 2, 0, 0, c),
        cylinderAt(k, p.m / 2 + 0.25, 9, x, 0, -1),
        cylinderAt(k, p.m / 2 + 0.25, 9, -x, 0, -1),
      ]);
    },
  },
  nema17Mount: {
    name: 'NEMA 17 motor braketi',
    group: ME,
    search: 'step motor',
    fields: {
      h: f('Merkez yüksekliği', 24),
      t: f('Kalınlık', 4),
      l: f('Taban boyu', 38),
      m: f('Taban vidası (M)', 4, M),
    },
    make: (k, p) => {
      all(p, 'h t l');
      if (p.h < 21.2 + p.t * 0.2) throw new Error('Merkez yüksekliği en az 22 mm olmalı');
      const W = 52,
        t = p.t,
        H = p.h + 22;
      const u = x =>
        translated(
          k,
          sideExtrude2(
            k,
            [
              [t - 0.01, t - 0.01],
              [p.l, t - 0.01],
              [t - 0.01, H * 0.8],
            ],
            3,
          ),
          0,
          x,
          0,
        );
      return translated(
        k,
        subtract(
          k,
          union(k, [block(k, p.l, W, t, p.l / 2), block(k, t, W, H, t / 2), u(W / 2 - 1.5), u(-W / 2 + 1.5)]),
          [
            teardropRodX(k, 11.3, 20, 0, 0, p.h),
            ...[
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
            ].map(([a, b]) => rodX(k, 1.7, 20, 0, a * 15.5, p.h + b * 15.5)),
            ...[-1, 1].map(s => cylinderAt(k, p.m / 2 + 0.25, 20, p.l * 0.65, s * 13, -1)),
          ],
        ),
        -p.l / 2,
        0,
        0,
      );
    },
  },
  cap2020: {
    name: '2020 profil tapası',
    group: ME,
    search: 'sigma alüminyum kapak',
    fields: { t: f('Kapak', 2.5), l: f('Geçme boyu', 8), allowance: f('Boşluk', 0.15, { min: 0 }) },
    make: (k, p) => {
      all(p, 't l');
      return union(k, [
        A.roundedBox(k, 20, 20, 1.5, p.t),
        ...aroundCircle(4, 7.6, (x, y, a) =>
          translated(k, rotated(k, block(k, 3.2, 5.8 - 2 * p.allowance, p.l), 0, 0, (a * 360) / TAU), x, y, p.t - 0.01),
        ),
      ]);
    },
  },
  corner2020: {
    name: '2020 köşe bağlantısı',
    group: ME,
    search: 'sigma alüminyum braket',
    fields: { a: f('Kol', 28), t: f('Kalınlık', 5), m: f('Vida (M)', 5, M) },
    make: (k, p) => {
      all(p, 'a t');
      if (p.a < p.t + p.m * 2 + 4) throw new Error('Kol vidaya göre kısa');
      const t = p.t,
        u = y =>
          translated(
            k,
            sideExtrude2(
              k,
              [
                [t - 0.01, t - 0.01],
                [p.a, t - 0.01],
                [t - 0.01, p.a],
              ],
              3,
            ),
            0,
            y,
            0,
          ),
        o = (p.a + t) / 2 + 1;
      return translated(
        k,
        subtract(k, union(k, [block(k, p.a, 20, t, p.a / 2), block(k, t, 20, p.a, t / 2), u(8.5), u(-8.5)]), [
          cylinderAt(k, p.m / 2 + 0.25, 40, o, 0, -1),
          rodX(k, p.m / 2 + 0.25, 40, 0, 0, o),
        ]),
        -p.a / 2,
        0,
        0,
      );
    },
  },
};
const sideExtrude2 = (k, n, w) => sideExtrude(k, polygonSection(k, n), w);
