import { f, positive, seg, TAU, METRIC, METRIC_SIZES, metricSize } from './primitives.js';
import { FONTS } from '../io/fonts.js';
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
} = A;
const T = 'Temel',
  D = 'Delikler',
  M = { options: METRIC_SIZES },
  chooseKind = { options: Object.entries(FONTS) };
const all = p =>
  Object.entries(p).forEach(
    ([a, v]) => typeof v === 'number' && ['x', 'y', 'z', 'd', 't', 'h', 'wall'].includes(a) && positive(v, 'Ölçü'),
  );

export default {
  text: {
    name: 'Yazı',
    group: T,
    search: 'metin harf isim text',
    len: [0, 0, 'z'],
    stretchable: true,
    fields: {
      caption: f('Metin', 'Örs', { caption: true }),
      kind: f('Yazı tipi', 'poppins', chooseKind),
      h: f('Harf boyu', 14),
      z: f('Kalınlık', 4),
      search: f('Harf aralığı', 0),
    },
    make: (k, p) => {
      all(p);
      const c = k.text(p.caption, p.kind, p.h, p.search),
        b = c.bounds();
      return extrudeAt(k, c, p.z, 0, -(b.min[1] + b.max[1]) / 2);
    },
  },
  pyramid: {
    name: 'Piramit',
    group: T,
    len: ['x', 'y', 'z'],
    stretchable: true,
    fields: { x: f('En', 30), y: f('Boy', 30), z: f('Yükseklik', 25), n: f('Taban kenarı', 4, { whole: true }) },
    make: (k, p) => {
      all(p);
      const n = Math.round(p.n);
      if (n < 3 || n > 40) throw new Error('Taban kenarı 3 ile 40 arasında olmalı');
      const a0 = Math.PI / n - Math.PI / 2,
        c = Array.from({ length: n }, (_, i) => [Math.cos(a0 + (i / n) * TAU), Math.sin(a0 + (i / n) * TAU)]),
        mx = i => Math.max(...c.map(q => q[i])) - Math.min(...c.map(q => q[i]));
      return k.M.hull([...c.map(q => [(q[0] / mx(0)) * p.x, (q[1] / mx(1)) * p.y, 0]), [0, 0, p.z]]);
    },
  },
  hemisphere: {
    name: 'Yarım küre',
    group: T,
    search: 'kubbe',
    len: ['d', 'd', 0],
    stretchable: true,
    fields: { d: f('Çap', 30) },
    make: (k, p) => {
      all(p);
      return k.trash(k.M.sphere(p.d / 2, seg(p.d / 2))).trimByPlane([0, 0, 1], 0);
    },
  },
  halfCylinder: {
    name: 'Yarım silindir',
    group: T,
    search: 'kemer çatı',
    len: ['d', 'y', 0],
    stretchable: true,
    fields: { d: f('Çap', 30), y: f('Uzunluk', 30) },
    make: (k, p) => {
      all(p);
      return sideExtrude(k, k.trash(circleSection(k, p.d / 2).intersect(rectSection(k, -p.d, 0, 2 * p.d, p.d))), p.y);
    },
  },
  capsule: {
    name: 'Kapsül',
    group: T,
    len: ['d', 'd', 'z'],
    stretchable: true,
    fields: { d: f('Çap', 16), z: f('Boy', 36) },
    make: (k, p) => {
      all(p);
      if (p.z < p.d) throw new Error('Boy çaptan küçük olamaz');
      const s = k.trash(k.M.sphere(p.d / 2, seg(p.d / 2)));
      return k.M.hull([A.translated(k, s, 0, 0, p.d / 2), A.translated(k, s, 0, 0, p.z - p.d / 2)]);
    },
  },
  star: {
    name: 'Yıldız',
    group: 'Ev ve atölye',
    len: ['d', 'd', 'z'],
    stretchable: true,
    fields: { d: f('Çap', 34), z: f('Kalınlık', 6), n: f('Kol sayısı', 5, { whole: true }), o: f('İç oran', 0.45) },
    make: (k, p) => {
      all(p);
      const n = Math.round(p.n);
      if (n < 3 || n > 40) throw new Error('Kol sayısı 3 ile 40 arasında olmalı');
      if (p.o <= 0.05 || p.o >= 1) throw new Error('İç oran 0,05 ile 1 arasında olmalı');
      return extrudeAt(k, polygonSection(k, A.starPoints(n, p.d / 2, (p.d / 2) * p.o)), p.z);
    },
  },
  heart: {
    name: 'Kalp',
    group: 'Ev ve atölye',
    len: ['d', 'd', 'z'],
    stretchable: true,
    fields: { d: f('Genişlik', 32), z: f('Kalınlık', 6) },
    make: (k, p) => {
      all(p);
      return extrudeAt(k, polygonSection(k, A.heartPoints(p.d)), p.z);
    },
  },
  sector: {
    name: 'Daire dilimi',
    group: T,
    search: 'pasta yay açı',
    len: [0, 0, 'z'],
    stretchable: true,
    fields: { d: f('Dış çap', 40), i: f('İç çap', 0, { min: 0 }), a: f('Açı', 90), z: f('Yükseklik', 8) },
    make: (k, p) => {
      all(p);
      if (p.a <= 0 || p.a > 360) throw new Error('Açı 0 ile 360 arasında olmalı');
      if (p.i >= p.d) throw new Error('İç çap dış çaptan küçük olmalı');
      return revolveAt(
        k,
        [
          [p.i / 2, 0],
          [p.d / 2, 0],
          [p.d / 2, p.z],
          [p.i / 2, p.z],
        ],
        p.a,
      );
    },
  },
  teardrop: {
    name: 'Damla çubuk',
    group: T,
    search: 'gözyaşı destek yatay',
    len: [0, 'y', 0],
    stretchable: true,
    fields: { d: f('Çap', 14), y: f('Uzunluk', 30) },
    make: (k, p) => {
      all(p);
      const r = p.d / 2;
      return A.translated(
        k,
        sideExtrude(
          k,
          k.trash(
            k.C.hull([
              circleSection(k, r),
              polygonSection(k, [
                [-0.01, r * Math.SQRT2 - 0.01],
                [0.01, r * Math.SQRT2 - 0.01],
                [0, r * Math.SQRT2],
              ]),
            ]),
          ),
          p.y,
        ),
        0,
        0,
        r,
      );
    },
  },
  frame: {
    name: 'Çerçeve',
    group: T,
    search: 'kare boru içi boş',
    len: ['x', 'y', 'z'],
    stretchable: true,
    fields: {
      x: f('En', 40),
      y: f('Boy', 30),
      z: f('Yükseklik', 10),
      wall: f('Et kalınlığı', 3),
      r: f('Köşe', 3, { min: 0 }),
    },
    make: (k, p) => {
      all(p);
      if (2 * p.wall >= Math.min(p.x, p.y)) throw new Error('Et kalınlığı fazla');
      return extrudeAt(
        k,
        subtract2(
          k,
          A.roundedSection(k, p.x, p.y, p.r),
          A.roundedSection(k, p.x - 2 * p.wall, p.y - 2 * p.wall, p.r - p.wall),
        ),
        p.z,
      );
    },
  },
  lProfile: {
    name: 'L profil',
    group: T,
    search: 'köşebent',
    len: ['x', 'y', 'z'],
    stretchable: true,
    fields: { x: f('Kol X', 25), y: f('Uzunluk', 40), z: f('Kol Z', 25), t: f('Et', 3) },
    make: (k, p) => {
      all(p);
      return sideExtrude(
        k,
        union2(k, [rectSection(k, -p.x / 2, 0, p.x, p.t), rectSection(k, -p.x / 2, 0, p.t, p.z)]),
        p.y,
      );
    },
  },
  uProfile: {
    name: 'U profil',
    group: T,
    search: 'kanal',
    len: ['x', 'y', 'z'],
    stretchable: true,
    fields: { x: f('Genişlik', 30), y: f('Uzunluk', 40), z: f('Yükseklik', 20), t: f('Et', 3) },
    make: (k, p) => {
      all(p);
      return sideExtrude(
        k,
        union2(k, [
          rectSection(k, -p.x / 2, 0, p.x, p.t),
          rectSection(k, -p.x / 2, 0, p.t, p.z),
          rectSection(k, p.x / 2 - p.t, 0, p.t, p.z),
        ]),
        p.y,
      );
    },
  },
  tProfile: {
    name: 'T profil',
    group: T,
    len: ['x', 'y', 'z'],
    stretchable: true,
    fields: { x: f('Taban', 30), y: f('Uzunluk', 40), z: f('Yükseklik', 25), t: f('Et', 3) },
    make: (k, p) => {
      all(p);
      return sideExtrude(
        k,
        union2(k, [rectSection(k, -p.x / 2, 0, p.x, p.t), rectSection(k, -p.t / 2, 0, p.t, p.z)]),
        p.y,
      );
    },
  },
  stairs: {
    name: 'Basamak',
    group: T,
    search: 'merdiven',
    len: ['x', 'y', 'z'],
    stretchable: true,
    fields: { x: f('Uzunluk', 40), y: f('Genişlik', 25), z: f('Yükseklik', 30), n: f('Basamak', 5, { whole: true }) },
    make: (k, p) => {
      all(p);
      const n = Math.max(1, Math.min(60, Math.round(p.n)));
      return sideExtrude(
        k,
        union2(
          k,
          Array.from({ length: n }, (_, i) =>
            rectSection(k, -p.x / 2 + (i * p.x) / n, 0, p.x - (i * p.x) / n, ((i + 1) * p.z) / n),
          ),
        ),
        p.y,
      );
    },
  },
  spring: {
    name: 'Yay',
    group: T,
    search: 'spiral helezon',
    len: ['d', 'd', 0],
    fields: { d: f('Dış çap', 24), t: f('Tel çapı', 3), h: f('Hatve', 6), n: f('Sarım', 6) },
    make: (k, p) => {
      all(p);
      if (p.n <= 0 || p.n > 40) throw new Error('Sarım 0 ile 40 arasında olmalı');
      if (p.h < p.t + 0.4) throw new Error('Hatve tel çapından en az 0,4 mm büyük olmalı');
      const R = p.d / 2 - p.t / 2;
      if (R < p.t) throw new Error('Çap tele göre küçük');
      const e = Math.atan2(p.h, TAU * R),
        g = k.trash(
          k.trash(k.M.extrude(k.trash(k.C.circle(p.t / 2, 20)), 1, Math.ceil(p.n * 40))).warp(v => {
            const a = v[2] * p.n * TAU,
              r = R + v[0],
              w = -v[1];
            v[0] = r * Math.cos(a) + w * Math.sin(e) * Math.sin(a);
            const z = v[2];
            v[1] = r * Math.sin(a) - w * Math.sin(e) * Math.cos(a);
            v[2] = z * p.n * p.h + w * Math.cos(e) + p.t / 2;
          }),
        );
      return g;
    },
  },

  roundHole: {
    name: 'Yuvarlak delik',
    group: D,
    hole: true,
    len: ['d', 'd', 'z'],
    fields: { d: f('Çap', 8), z: f('Derinlik', 20) },
    make: (k, p) => {
      all(p);
      return cylinderAt(k, p.d / 2, p.z);
    },
  },
  rectHole: {
    name: 'Dikdörtgen delik',
    group: D,
    hole: true,
    len: ['x', 'y', 'z'],
    fields: { x: f('X', 15), y: f('Y', 10), z: f('Derinlik', 20), r: f('Köşe', 0, { min: 0 }) },
    make: (k, p) => {
      all(p);
      return A.roundedBox(k, p.x, p.y, p.r, p.z);
    },
  },
  slotHole: {
    name: 'Kanal delik',
    group: D,
    search: 'slot oval ayar',
    hole: true,
    len: ['x', 'd', 'z'],
    fields: { x: f('Boy', 20), d: f('Genişlik', 5), z: f('Derinlik', 20) },
    make: (k, p) => {
      all(p);
      if (p.x < p.d) throw new Error('Boy genişlikten küçük olamaz');
      return A.roundedBox(k, p.x, p.d, p.d / 2, p.z);
    },
  },
  countersunkHole: {
    name: 'Havşa başlı delik',
    group: D,
    search: 'konik gömme vida',
    hole: true,
    len: [0, 0, 'z'],
    fields: { m: f('Metrik (M)', 4, M), z: f('Derinlik', 10) },
    make: (k, p) => {
      all(p);
      const m = +p.m;
      return union(k, [
        cylinderAt(k, m / 2 + 0.25, p.z),
        cylinderAt(k, m / 2 + 0.2, Math.min(p.z, m * 0.55), 0, 0, p.z - Math.min(p.z, m * 0.55), m * 1.05 + 0.2),
      ]);
    },
  },
  nutPocket: {
    name: 'Somun yuvası',
    group: D,
    inverse: true,
    search: 'altıgen cep',
    hole: true,
    len: [0, 0, 'z'],
    fields: {
      m: f('Metrik (M)', 4, M),
      h: f('Somun derinliği', 4),
      z: f('Toplam derinlik', 15),
      allowance: f('Boşluk', 0.3, { min: 0 }),
    },
    make: (k, p) => {
      all(p);
      if (p.h > p.z) throw new Error('Somun derinliği toplam derinlikten büyük');
      return union(k, [A.hexPrism(k, metricSize(p.m).sw + p.allowance, p.h), cylinderAt(k, p.m / 2 + 0.25, p.z)]);
    },
  },
  heatsetHole: {
    name: 'Pirinç somun deliği',
    group: D,
    search: 'ısıl gömme insert',
    hole: true,
    fields: { m: f('Metrik (M)', 3, { options: ['2', '3', '4', '5', '6', '8'] }) },
    make: (k, p) => {
      const [d, h] = { 2: [3.2, 4], 3: [4, 6], 4: [5.6, 8.5], 5: [6.4, 10], 6: [8, 13], 8: [9.7, 13] }[p.m];
      return union(k, [cylinderAt(k, d / 2, h + 1), cylinderAt(k, d / 2, 0.6, 0, 0, h + 0.41, d / 2 + 0.5)]);
    },
  },
  magnetPocket: {
    name: 'Mıknatıs yuvası',
    group: D,
    hole: true,
    fields: { d: f('Mıknatıs çapı', 8), h: f('Mıknatıs kalınlığı', 3), allowance: f('Boşluk', 0.15, { min: 0 }) },
    make: (k, p) => {
      positive(p.d, 'Çap');
      positive(p.h, 'Kalınlık');
      return cylinderAt(k, p.d / 2 + p.allowance, p.h + 0.2);
    },
  },
  keyhole: {
    name: 'Askı deliği',
    group: D,
    inverse: true,
    search: 'keyhole duvar vida',
    hole: true,
    fields: {
      b: f('Vida başı', 8),
      v: f('Vida gövdesi', 4),
      l: f('Kanal boyu', 10),
      z: f('Derinlik', 6),
      t: f('Ön et', 2),
    },
    make: (k, p) => {
      ['b', 'v', 'l', 'z', 't'].forEach(q => positive(p[q], 'Ölçü'));
      if (p.t >= p.z) throw new Error('Ön et derinlikten küçük olmalı');
      return union(k, [
        cylinderAt(k, p.b / 2 + 0.4, p.z),
        extrudeAt(
          k,
          k.trash(k.C.hull([circleSection(k, p.v / 2 + 0.3), circleSection(k, p.v / 2 + 0.3, 0, p.l)])),
          p.z,
        ),
        extrudeAt(
          k,
          k.trash(k.C.hull([circleSection(k, p.b / 2 + 0.4), circleSection(k, p.b / 2 + 0.4, 0, p.l)])),
          p.z - p.t,
        ),
      ]);
    },
  },
  panel: {
    name: 'Panel kesimi',
    group: D,
    search: 'usb hdmi buton gösterge şalter soket rakor pano',
    hole: true,
    len: [0, 0, 'z'],
    fields: {
      kind: f('Kesim', 'usbc', {
        options: [
          ['usbc', 'USB-C soket'],
          ['usba', 'USB-A soket'],
          ['hdmi', 'HDMI soket'],
          ['rj45', 'RJ45 (Ethernet)'],
          ['dc', 'DC jak (8 mm)'],
          ['keyName', 'Işıklı anahtar 19×13'],
          ['b12', 'Buton 12 mm'],
          ['b16', 'Buton 16 mm'],
          ['b22', 'Pano butonu 22 mm'],
          ['g48', 'Gösterge 48×48'],
          ['g96', 'Gösterge 96×48'],
          ['g9696', 'Gösterge 96×96'],
          ['pg7', 'Rakor PG7'],
          ['pg9', 'Rakor PG9'],
          ['pg11', 'Rakor PG11'],
          ['m16', 'Rakor M16'],
          ['m20', 'Rakor M20'],
          ['pg135', 'Rakor PG13,5'],
          ['m25', 'Rakor M25'],
          ['m12', 'Sensör soketi M12'],
          ['gx12', 'Havacı tipi GX12'],
          ['gx16', 'Havacı tipi GX16'],
          ['xt60', 'XT60'],
          ['sma', 'SMA anten'],
          ['voice', '3,5 mm jak'],
        ],
      }),
      z: f('Derinlik', 10),
      allowance: f('Boşluk', 0.2, { min: 0 }),
    },
    make: (k, p) => {
      all(p);
      const q = {
        usbc: [9, 3.2, 1.6],
        usba: [13.2, 5.8, 0.5],
        hdmi: [15.2, 6, 1],
        rj45: [16, 13.6, 0.5],
        dc: 8,
        keyName: [19.2, 13, 0.5],
        b12: 12,
        b16: 16,
        b22: 22.3,
        g48: [45, 45, 0.5],
        g96: [92, 45, 0.5],
        g9696: [92, 92, 0.5],
        pg7: 12.5,
        pg9: 15.2,
        pg11: 18.6,
        m16: 16,
        m20: 20,
        pg135: 20.4,
        m25: 25,
        m12: 12,
        gx12: 12,
        gx16: 16,
        xt60: [16.2, 8.4, 1.5],
        sma: 6.4,
        voice: 6.1,
      }[p.kind];
      return typeof q === 'number'
        ? cylinderAt(k, q / 2 + p.allowance / 2, p.z)
        : A.roundedBox(k, q[0] + p.allowance, q[1] + p.allowance, q[2], p.z);
    },
  },
  fanCutout: {
    name: 'Fan kesimi',
    group: D,
    search: 'soğutma havalandırma',
    hole: true,
    len: [0, 0, 'z'],
    fields: {
      b: f('Fan', '40', {
        options: [
          ['40', '40 mm'],
          ['60', '60 mm'],
          ['80', '80 mm'],
          ['120', '120 mm'],
        ],
      }),
      z: f('Derinlik', 10),
    },
    make: (k, p) => {
      all(p);
      const [a, d, v] = { 40: [32, 38, 3.4], 60: [50, 58, 4.4], 80: [71.5, 77, 4.4], 120: [105, 115, 4.4] }[p.b];
      return union(k, [
        cylinderAt(k, d / 2, p.z),
        ...[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([x, y]) => cylinderAt(k, v / 2, p.z, (x * a) / 2, (y * a) / 2)),
      ]);
    },
  },
  vent: {
    name: 'Havalandırma',
    group: D,
    search: 'menfez ızgara yarık',
    hole: true,
    len: ['x', 'y', 'z'],
    fields: { x: f('X', 40), y: f('Y', 20), z: f('Derinlik', 10), s: f('Yarık', 2), a: f('Ara', 2) },
    make: (k, p) => {
      all(p);
      positive(p.s, 'Yarık');
      positive(p.a, 'Ara');
      const n = Math.floor((p.x + p.a) / (p.s + p.a));
      if (n < 1) throw new Error('Yarık sığmıyor');
      if (n > 200) throw new Error('Yarık sayısı fazla');
      const name = n > 1 ? (p.x - p.s) / (n - 1) : 0;
      return union(
        k,
        Array.from({ length: n }, (_, i) => A.roundedBox(k, p.s, p.y, p.s / 2, p.z, (i - (n - 1) / 2) * name)),
      );
    },
  },
};
