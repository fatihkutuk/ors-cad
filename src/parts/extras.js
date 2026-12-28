// Bağlantı plakaları, ek mekanizmalar, elektronik tutucular, ofis ve ev eşyası, oyun ve model parçaları.
import { f, positive, TAU, METRIC, METRIC_SIZES, BEARINGS, gearProfile } from './primitives.js';
import { cornered } from './cornered.js';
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
  countersink,
} = A;
const B = 'Bağlantı',
  D = 'Delikler',
  ME = 'Mekanik',
  E = 'Elektronik',
  S = 'Su ve boru',
  T = 'Temel',
  V = 'Ev ve atölye',
  O = 'Ofis ve masa',
  R_ = 'Oyun ve model',
  M = { options: METRIC_SIZES };
const all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü')),
  fail = (k, m) => {
    if (k) throw new Error(m);
  },
  wholeS = (v, a, b, name) => {
    const n = Math.round(v);
    fail(n < a || n > b, `${name} ${a} ile ${b} arasında olmalı`);
    return n;
  };
const envelope = (k, l) => k.trash(k.C.hull(l)),
  middle = (n, a) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * a),
  vd = m => m / 2 + 0.25;
const SERVO = {
  sg90: ['SG90, MG90S', 22.8, 12.5, 32.6, 27.8, 0, 1, 16.5],
  mg996: ['MG996R, standart', 41, 20.3, 55, 49.5, 5, 2.2, 28.5],
};
const CHAIN = {
  25: ['#25 (6,35 mm)', 6.35, 3.3, 2.8],
  35: ['#35 (9,525 mm)', 9.525, 5.08, 4.3],
  40: ['#40 (12,7 mm)', 12.7, 7.92, 7.2],
  bicycle: ['Bisiklet 1/2×1/8', 12.7, 7.75, 2.9],
};
const LM = { 6: [12, 19], 8: [15, 24], 10: [19, 29], 12: [21, 30] };
// Tabanı aşağıda, ekseni yukarıda duran gövde kesiti; yan yatık basılır
const body = (k, r, h, L, t) =>
  union2(k, [circleSection(k, r, 0, h), rectSection(k, -r, 0, 2 * r, h), rectSection(k, -L / 2, 0, L, t)]);
const sphere = (r, z, a0, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((Math.PI / 2 - a0) * i) / n;
    return [Math.max(0, r * Math.cos(a)), z + r * Math.sin(a)];
  });
const CARRIERS = {
  // yarıçap ve yükseklik taban yarıçapına oranlı; aşağı bakan her yüz 45 dereceden diktir
  pawn: [
    [1, 0],
    [1, 0.18],
    [0.85, 0.35],
    [0.85, 0.45],
    [0.46, 1],
    [0.38, 1.55],
    [0.62, 1.8],
    [0.62, 1.9],
    [0.4, 2.06],
    ...sphere(0.54, 2.44, -0.74),
  ],
  castle: [
    [1, 0],
    [1, 0.2],
    [0.86, 0.36],
    [0.86, 0.5],
    [0.56, 1],
    [0.52, 1.9],
    [0.76, 2.16],
    [0.76, 2.72],
    [0.5, 2.72],
    [0.5, 2.45],
    [0, 2.45],
  ],
  bishop: [
    [1, 0],
    [1, 0.2],
    [0.86, 0.36],
    [0.86, 0.5],
    [0.46, 1.1],
    [0.36, 2.1],
    [0.62, 2.37],
    [0.62, 2.47],
    [0.4, 2.65],
    [0.52, 2.95],
    [0.46, 3.25],
    [0.24, 3.6],
    [0.13, 3.72],
    [0.13, 3.8],
    [0, 3.88],
  ],
  queen: [
    [1, 0],
    [1, 0.2],
    [0.86, 0.36],
    [0.86, 0.5],
    [0.46, 1.2],
    [0.36, 2.5],
    [0.62, 2.77],
    [0.62, 2.87],
    [0.42, 3.05],
    [0.68, 3.6],
    [0.5, 3.6],
    [0.36, 3.48],
    [0, 3.72],
  ],
  king: [
    [1, 0],
    [1, 0.2],
    [0.86, 0.36],
    [0.86, 0.5],
    [0.48, 1.2],
    [0.38, 2.7],
    [0.64, 2.97],
    [0.64, 3.07],
    [0.44, 3.25],
    [0.66, 3.8],
    [0.5, 3.92],
    [0, 4.02],
  ],
};
const PHI = (1 + Math.sqrt(5)) / 2,
  orientation = [1, -1];
const MANY = {
  four: [
    'Dört yüzlü',
    [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ],
    [1, 1, 1],
  ],
  eight: [
    'Sekiz yüzlü',
    [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ],
    [1, 1, 1],
  ],
  twelve: [
    'On iki yüzlü',
    [
      ...orientation.flatMap(a => orientation.flatMap(b => orientation.map(c => [a, b, c]))),
      ...orientation.flatMap(a =>
        orientation.flatMap(b => [
          [0, a / PHI, b * PHI],
          [a / PHI, b * PHI, 0],
          [a * PHI, 0, b / PHI],
        ]),
      ),
    ],
    [0, PHI, 1],
  ],
  twenty: [
    'Yirmi yüzlü',
    orientation.flatMap(a =>
      orientation.flatMap(b => [
        [0, a, b * PHI],
        [a, b * PHI, 0],
        [b * PHI, 0, a],
      ]),
    ),
    [1, 1, 1],
  ],
};
const seatOnFace = (l, n) => {
  const L = Math.hypot(...n),
    e = n.map(v => v / L),
    y = Math.abs(e[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0],
    c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    x0 = c(y, e),
    q = Math.hypot(...x0),
    x = x0.map(v => v / q),
    z = c(e, x),
    n_ = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return l.map(v => [n_(v, x), n_(v, z), n_(v, e)]);
};
const textSolid = (k, m, kind, h, wide) => {
  fail(!String(m).trim(), 'Metin boş');
  const c = k.text(String(m), kind, h),
    b = c.bounds(),
    w = b.max[0] - b.min[0];
  fail(wide && w > wide, 'Yazı sığmıyor, harf boyunu küçült');
  return {
    c: k.trash(c.translate([-(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2])),
    w,
    h: b.max[1] - b.min[1],
  };
};

export default {
  // --- bağlantı
  flatPlate: {
    name: 'Düz bağlantı plakası',
    group: B,
    search: 'lama ek birleştirme sac',
    len: ['l', 'w', 't'],
    fields: {
      l: f('Boy', 80),
      w: f('Genişlik', 20),
      t: f('Kalınlık', 4),
      n: f('Delik sayısı', 4, { whole: true }),
      m: f('Vida (M)', 5, M),
    },
    make: (k, p) => {
      all(p, 'l w t');
      const n = wholeS(p.n, 1, 40, 'Delik sayısı'),
        r = vd(+p.m),
        k0 = Math.max(p.w / 2, r + 2),
        a = n > 1 ? (p.l - 2 * k0) / (n - 1) : 0;
      fail(p.w < 2 * r + 3 || (n > 1 && a < 2 * r + 1.5) || p.l < 2 * r + 3, 'Delikler plakaya sığmıyor');
      return subtract(
        k,
        roundedBox(k, p.l, p.w, Math.min(4, p.w * 0.3), p.t),
        middle(n, a).map(x => cylinderAt(k, r, p.t + 2, x, 0, -1)),
      );
    },
  },
  lPlate: {
    name: 'L bağlantı plakası',
    group: B,
    search: 'köşe gönye sac',
    len: ['a', 'b', 't'],
    fields: {
      a: f('Kol 1', 60),
      b: f('Kol 2', 60),
      w: f('Kol genişliği', 20),
      t: f('Kalınlık', 4),
      m: f('Vida (M)', 5, M),
    },
    make: (k, p) => {
      all(p, 'a b w t');
      const { a, b, w } = p,
        r = vd(+p.m);
      fail(w < 2 * r + 3 || Math.min(a, b) < 1.6 * w, 'Kollar vidaya göre dar ya da kısa');
      return translated(
        k,
        subtract(
          k,
          extrudeAt(
            k,
            polygonSection(k, [
              [0, 0],
              [a, 0],
              [a, w],
              [w, w],
              [w, b],
              [0, b],
            ]),
            p.t,
          ),
          [
            [w / 2, w / 2],
            [a - w / 2, w / 2],
            [w / 2, b - w / 2],
          ].map(([x, y]) => cylinderAt(k, r, p.t + 2, x, y, -1)),
        ),
        -a / 2,
        -b / 2,
        0,
      );
    },
  },
  tPlate: {
    name: 'T bağlantı plakası',
    group: B,
    search: 'sac birleştirme',
    len: ['a', 'b', 't'],
    fields: {
      a: f('Üst boy', 80),
      b: f('Toplam yükseklik', 60),
      w: f('Kol genişliği', 20),
      t: f('Kalınlık', 4),
      m: f('Vida (M)', 5, M),
    },
    make: (k, p) => {
      all(p, 'a b w t');
      const { a, b, w } = p,
        r = vd(+p.m);
      fail(w < 2 * r + 3 || b < 1.6 * w || a < 2 * w, 'Kollar vidaya göre dar ya da kısa');
      return subtract(
        k,
        extrudeAt(k, union2(k, [rectSection(k, -a / 2, b / 2 - w, a, w), rectSection(k, -w / 2, -b / 2, w, b)]), p.t),
        [
          [0, b / 2 - w / 2],
          [a / 2 - w / 2, b / 2 - w / 2],
          [w / 2 - a / 2, b / 2 - w / 2],
          [0, w / 2 - b / 2],
        ].map(([x, y]) => cylinderAt(k, r, p.t + 2, x, y, -1)),
      );
    },
  },
  corner3: {
    name: 'Üç yönlü köşe',
    group: B,
    search: 'kasa sandık köşebent',
    len: ['l', 'l', 'l'],
    fields: { l: f('Kenar', 40), t: f('Kalınlık', 4), m: f('Vida (M)', 5, M) },
    make: (k, p) => {
      all(p, 'l t');
      const { l, t } = p,
        r = vd(+p.m),
        q = t + (l - t) * 0.55;
      fail(l - q < r + 1.5 || q - r < t + 1, 'Kenar vidaya göre kısa');
      return translated(
        k,
        subtract(
          k,
          union(k, [block(k, l, l, t, l / 2, l / 2), block(k, t, l, l, t / 2, l / 2), block(k, l, t, l, l / 2, t / 2)]),
          [cylinderAt(k, r, t + 2, q, q, -1), rodX(k, r, 2 * t + 4, 0, q, q), rodY(k, r, 2 * t + 4, q, 0, q)],
        ),
        -l / 2,
        -l / 2,
        0,
      );
    },
  },
  dowelPin: {
    name: 'Merkezleme pimi',
    group: B,
    search: 'kavela dübel ahşap pin',
    len: ['d', 'd', 'l'],
    fields: { d: f('Çap', 8), l: f('Boy', 30), groove: f('Tutkal yivleri', true) },
    make: (k, p) => {
      all(p, 'd l');
      const r = p.d / 2,
        c = Math.min(r * 0.35, p.l * 0.2),
        g = revolveAt(k, [
          [0, 0],
          [r - c, 0],
          [r, c],
          [r, p.l - c],
          [r - c, p.l],
          [0, p.l],
        ]);
      return p.groove
        ? subtract(
            k,
            g,
            aroundCircle(8, r + r * 0.02, (x, y) => cylinderAt(k, r * 0.13, p.l + 2, x, y, -1), Math.PI / 8),
          )
        : g;
    },
  },
  snapFit: {
    name: 'Tırnaklı geçme',
    group: B,
    search: 'snap fit klips esnek',
    fields: {
      l: f('Kol boyu', 16),
      t: f('Kol kalınlığı', 2),
      c: f('Tırnak çıkıntısı', 1.2),
      w: f('Genişlik', 8),
      allowance: f('Boşluk', 0.25, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'l t c w');
      fail(p.l < p.t * 4, 'Kol esneyemez, boyunu artır');
      fail(p.c > p.t * 1.2, 'Tırnak kola göre büyük');
      const { l, t, c } = p,
        h = l + 3,
        y = 3;
      const linkArm = extrudeAt(
          k,
          polygonSection(k, [
            [-8, 0],
            [8, 0],
            [8, y],
            [t / 2, y],
            [t / 2, h],
            [t / 2 + c, h],
            [t / 2 + c * 0.3, h + c * 2.5],
            [-t / 2, h + c * 2.5],
            [-t / 2, y],
            [-8, y],
          ]),
          p.w,
        ),
        G = p.w + 2 * p.allowance;
      return union(k, [
        translated(k, linkArm, 0, 4, 0),
        subtract(
          k,
          block(k, 24, G + 8, l - 0.3, 0, -G / 2 - 6),
          block(k, t + c + 2 * p.allowance, G, l + 2, c / 2, -G / 2 - 6, -1),
        ),
      ]);
    },
  },
  screwCap: {
    name: 'Vida kapağı',
    group: B,
    search: 'tapa örtü mobilya',
    len: ['d', 'd', 0],
    fields: { d: f('Çap', 13), t: f('Kalınlık', 2.4), a: f('Pim çapı', 5), l: f('Pim boyu', 5) },
    make: (k, p) => {
      all(p, 'd t a l');
      const R = p.d / 2,
        r = p.a / 2,
        c = Math.min(p.t * 0.5, R * 0.3);
      fail(r > R - 1, 'Pim kapağa göre kalın');
      return revolveAt(k, [
        [0, 0],
        [R - c, 0],
        [R, c],
        [R, p.t],
        [r, p.t],
        [r, p.t + p.l * 0.8],
        [r * 0.8, p.t + p.l],
        [0, p.t + p.l],
      ]);
    },
  },
  tSlotNut: {
    name: 'Kanal somunu',
    group: B,
    search: 't somun sigma profil 2020 6 mm kanal',
    len: [0, 'l', 0],
    fields: {
      l: f('Boy', 12),
      channelWidth: f('Kanal genişliği', 6),
      m: f('Vida (M)', 4, { options: ['3', '4', '5'] }),
    },
    make: (k, p) => {
      all(p, 'l channelWidth');
      fail(p.l < +p.m + 4, 'Boy vidaya göre kısa');
      fail(p.channelWidth < 4.5 || p.channelWidth > 8.5, 'Kanal genişliği 4,5 ile 8,5 mm arasında olmalı');
      fail(p.channelWidth < p.m * 0.86 + 1, 'Vida bu kanala göre büyük');
      return subtract(
        k,
        union(k, [
          sideExtrude(
            k,
            polygonSection(k, [
              [-4, 0],
              [4, 0],
              [5.2, 1.2],
              [5.2, 2.4],
              [-5.2, 2.4],
              [-5.2, 1.2],
            ]),
            p.l,
          ),
          block(k, p.channelWidth - 0.2, p.l, 1.6, 0, 0, 2.39),
        ]),
        cylinderAt(k, p.m * 0.43, 9, 0, 0, -1),
      );
    },
  },
  // --- delikler
  hexHole: {
    name: 'Altıgen delik',
    group: D,
    search: 'alyan anahtar uç',
    hole: true,
    len: [0, 0, 'z'],
    fields: { s: f('Anahtar ağzı', 8), z: f('Derinlik', 15) },
    make: (k, p) => {
      all(p, 's z');
      return A.hexPrism(k, p.s, p.z);
    },
  },
  servoCutout: {
    name: 'Servo kesimi',
    group: D,
    search: 'motor sg90 mg996',
    hole: true,
    len: [0, 0, 'z'],
    fields: {
      kind: f('Servo', 'sg90', { options: Object.entries(SERVO).map(([a, s]) => [a, s[0]]) }),
      z: f('Derinlik', 10),
    },
    make: (k, p) => {
      all(p, 'z');
      const [, L, W, , a, b, r] = SERVO[p.kind];
      return union(k, [
        block(k, L, W, p.z),
        ...orientation.flatMap(x => (b ? orientation : [0]).map(y => cylinderAt(k, r, p.z, (x * a) / 2, y * b))),
      ]);
    },
  },
  ledHole: {
    name: 'LED yuvası',
    group: D,
    search: 'ışık lamba gösterge',
    hole: true,
    inverse: true,
    len: [0, 0, 'z'],
    fields: {
      d: f('LED', '5', {
        options: [
          ['3', '3 mm'],
          ['5', '5 mm'],
          ['10', '10 mm'],
        ],
      }),
      z: f('Derinlik', 8),
      allowance: f('Boşluk', 0.1, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'z');
      const [d, y, h] = { 3: [3, 3.9, 1.2], 5: [5, 5.9, 1.2], 10: [10, 11.2, 1.8] }[p.d];
      fail(p.z < h + 0.5, 'Derinlik az');
      return union(k, [cylinderAt(k, d / 2 + p.allowance, p.z), cylinderAt(k, y / 2 + p.allowance, h)]);
    },
  },
  speakerGrill: {
    name: 'Hoparlör ızgarası',
    group: D,
    search: 'ses kolon mikrofon delikli',
    hole: true,
    len: [0, 0, 'z'],
    fields: { d: f('Alan çapı', 40), o: f('Delik', 2.5), a: f('Ara', 1.8), z: f('Derinlik', 6) },
    make: (k, p) => {
      all(p, 'd o a z');
      const b = p.o + p.a,
        n = Math.ceil(p.d / b),
        l = [];
      fail(n > 45, 'Delikler çok küçük');
      fail(p.o > p.d, 'Delik alandan büyük');
      for (let j = -n; j <= n; j++)
        for (let i = -n; i <= n; i++) {
          const x = (i + (j & 1) / 2) * b,
            y = j * b * 0.866;
          if (Math.hypot(x, y) <= (p.d - p.o) / 2 + 0.001) l.push(circleSection(k, p.o / 2, x, y, 16));
        }
      return extrudeAt(k, union2(k, l), p.z);
    },
  },
  iecCutout: {
    name: 'Güç girişi kesimi',
    group: D,
    search: 'iec c14 220v fiş soket besleme',
    hole: true,
    len: [0, 0, 'z'],
    fields: {
      type: f('Soket', 'vidali', {
        options: [
          ['vidali', 'Vidalı (40 mm)'],
          ['heatsetHole', 'Geçmeli'],
        ],
      }),
      z: f('Derinlik', 6),
      allowance: f('Boşluk', 0.2, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'z');
      const x = 13.75 + p.allowance,
        y = 10 + p.allowance;
      return union(k, [
        extrudeAt(
          k,
          polygonSection(k, [
            [-x, -y],
            [x, -y],
            [x, y - 5],
            [x - 5, y],
            [5 - x, y],
            [-x, y - 5],
          ]),
          p.z,
        ),
        ...(p.type === 'heatsetHole' ? [] : orientation.map(s => cylinderAt(k, 1.75, p.z, s * 20))),
      ]);
    },
  },
  // --- mekanik
  herringboneGear: {
    name: 'Balıksırtı dişli',
    group: ME,
    search: 'herringbone çift helis sessiz',
    len: [0, 0, 'h'],
    fields: {
      module: f('Modül', 1.5),
      z: f('Diş sayısı', 20, { whole: true }),
      h: f('Kalınlık', 14),
      a: f('Helis açısı', 25),
      shaft: f('Mil deliği', 5, { min: 0 }),
      backlash: f('Diş boşluğu', 0.15, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'module h');
      const z = wholeS(p.z, 8, 200, 'Diş sayısı'),
        rp = (p.module * z) / 2;
      fail(Math.abs(p.a) > 40, 'Helis açısı en çok 40 olabilir');
      fail(p.shaft / 2 >= rp - 1.25 * p.module - 0.8, 'Mil deliği dişliye göre büyük');
      const b = ((((p.h / 2) * Math.tan((p.a * Math.PI) / 180)) / rp) * 180) / Math.PI,
        n = Math.max(1, Math.ceil(Math.abs(b) / 3)),
        c = k.trash(new k.C([gearProfile(p.module, z, 14, p.backlash)])),
        g = union(k, [
          k.trash(k.M.extrude(c, p.h / 2, n, b)),
          translated(k, k.trash(k.M.extrude(k.trash(c.rotate(b)), p.h / 2, n, -b)), 0, 0, p.h / 2),
        ]);
      return p.shaft > 0 ? subtract(k, g, cylinderAt(k, p.shaft / 2, p.h + 2, 0, 0, -1)) : g;
    },
  },
  sprocket: {
    name: 'Zincir dişlisi',
    group: ME,
    search: 'sprocket bisiklet motor',
    fields: {
      kind: f('Zincir', '25', { options: Object.entries(CHAIN).map(([a, z]) => [a, z[0]]) }),
      z: f('Diş sayısı', 18, { whole: true }),
      shaft: f('Mil', 8),
      g: f('Göbek yüksekliği', 8, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'shaft');
      const [, P, rl, w] = CHAIN[p.kind],
        z = wholeS(p.z, 8, 120, 'Diş sayısı'),
        R = P / 2 / Math.sin(Math.PI / z),
        Ro = (P * (0.6 + 1 / Math.tan(Math.PI / z))) / 2,
        r = rl / 2 + 0.12,
        inner = R - r - 1.5;
      fail(p.shaft / 2 + 2 > inner, 'Mil dişliye göre büyük');
      const c = subtract2(
          k,
          circleSection(k, Ro),
          aroundCircle(z, 1, (x, y) =>
            envelope(k, [
              circleSection(k, r, x * R, y * R, 20),
              ...orientation.map(s =>
                circleSection(
                  k,
                  0.05,
                  x * (Ro + 0.5) - s * y * (r + (Ro - R) * 0.55),
                  y * (Ro + 0.5) + s * x * (r + (Ro - R) * 0.55),
                  6,
                ),
              ),
            ]),
          ),
        ),
        gr = Math.min(inner, p.shaft / 2 + 5, R * Math.cos(Math.PI / z) - 0.475 * P - 0.3);
      fail(
        p.g > 0 && gr < p.shaft / 2 + 1.5,
        'Göbek zincire değer: göbek yüksekliğini 0 yap, mili küçült ya da diş sayısını artır',
      );
      return subtract(
        k,
        union(k, [extrudeAt(k, c, w), ...(p.g > 0 ? [cylinderAt(k, gr, w + p.g)] : [])]),
        cylinderAt(k, p.shaft / 2 + 0.1, 500, 0, 0, -1),
      );
    },
  },
  ratchet: {
    name: 'Cırcır çarkı ve tırnağı',
    group: ME,
    search: 'ratchet tek yön',
    fields: { d: f('Çap', 40), n: f('Diş sayısı', 16, { whole: true }), h: f('Kalınlık', 6), shaft: f('Mil', 8) },
    make: (k, p) => {
      all(p, 'd h shaft');
      const n = wholeS(p.n, 6, 60, 'Diş sayısı'),
        R = p.d / 2,
        r = R - Math.min(R * 0.16, ((TAU * R) / n) * 0.6);
      fail(p.shaft / 2 + 2 > r, 'Mil çarka göre büyük');
      const c = Array.from({ length: n }, (_, i) =>
          [
            [R, i],
            [r, i + 0.06],
          ].map(([q, a]) => [q * Math.cos((a / n) * TAU), q * Math.sin((a / n) * TAU)]),
        ).flat(),
        L = R * 0.9,
        e = Math.max(5, p.shaft * 0.7);
      return union(k, [
        subtract(k, extrudeAt(k, polygonSection(k, c), p.h), cylinderAt(k, p.shaft / 2 + 0.15, p.h + 2, 0, 0, -1)),
        translated(
          k,
          subtract(
            k,
            extrudeAt(k, envelope(k, [circleSection(k, e), circleSection(k, 0.6, L, -e * 0.4, 12)]), p.h),
            cylinderAt(k, e * 0.45, p.h + 2, 0, 0, -1),
          ),
          -R * 0.4,
          R + e + 3,
          0,
        ),
      ]);
    },
  },
  genevaDrive: {
    name: 'Cenevre mekanizması',
    group: ME,
    search: 'geneva adımlı dönüş malta haçı',
    fields: {
      n: f('Durak sayısı', 6, { whole: true }),
      a: f('Eksen aralığı', 40),
      h: f('Kalınlık', 5),
      d: f('Pim çapı', 4),
      shaft: f('Mil', 5),
      allowance: f('Boşluk', 0.25, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'a h d shaft');
      const n = wholeS(p.n, 4, 12, 'Durak sayısı'),
        b = p.a * Math.sin(Math.PI / n),
        Rw = p.a * Math.cos(Math.PI / n),
        dip = p.a - b - p.d / 2 - p.allowance,
        Rs = b - p.d / 2 - 1.5;
      fail(dip < p.shaft / 2 + 1.5 || Rs < p.shaft / 2 + 1.5, 'Eksen aralığı pime ve mile göre az');
      fail(
        2 * dip * Math.sin(Math.PI / n) - p.d - 2 * p.allowance < 0.8,
        'Pim yuvaları birbirine giriyor. Pimi küçült ya da eksen aralığını artır',
      );
      const c = subtract2(k, circleSection(k, Rw), [
        circleSection(k, p.shaft / 2 + 0.1),
        ...aroundCircle(n, 1, (x, y) =>
          envelope(k, [
            circleSection(
              k,
              p.d / 2 + p.allowance,
              x * (dip + p.d / 2 + p.allowance),
              y * (dip + p.d / 2 + p.allowance),
              24,
            ),
            circleSection(k, p.d / 2 + p.allowance, x * (Rw + p.d), y * (Rw + p.d), 24),
          ]),
        ),
        ...aroundCircle(n, p.a, (x, y) => circleSection(k, Rs + p.allowance, x, y), Math.PI / n),
      ]);
      const Rd = b + p.d / 2 + 2,
        halt = subtract2(k, circleSection(k, Rs), [circleSection(k, Rw + 0.4, p.a, 0)]);
      return union(k, [
        translated(k, extrudeAt(k, c, p.h), Rw + 3, 0, 0),
        translated(
          k,
          subtract(
            k,
            union(k, [
              cylinderAt(k, Rd, 3),
              extrudeAt(k, halt, p.h + 0.3, 0, 0, 2.99),
              cylinderAt(k, p.d / 2, p.h + 0.3, b, 0, 2.99),
            ]),
            cylinderAt(k, p.shaft / 2 + 0.1, p.h + 9, 0, 0, -1),
          ),
          -Rd - 3,
          0,
          0,
        ),
      ]);
    },
  },
  ropeSheave: {
    name: 'Halat makarası',
    group: ME,
    search: 'ip kasnak palanga yuvarlak kayış',
    len: ['d', 'd', 'w'],
    fields: { d: f('Çap', 50), ip: f('İp çapı', 5), w: f('Genişlik', 12), shaft: f('Mil', 8) },
    make: (k, p) => {
      all(p, 'd ip w shaft');
      const R = p.d / 2,
        g = p.ip * 0.9;
      fail(p.w < 2 * g + 1.6, 'Genişlik ipe göre az');
      fail(R - g < p.shaft / 2 + 2, 'Çap ipe ve mile göre az');
      const e = p.w / 2 - g;
      return revolveAt(k, [
        [p.shaft / 2 + 0.1, 0],
        [R, 0],
        [R, e],
        [R - g, p.w / 2],
        [R, p.w - e],
        [R, p.w],
        [p.shaft / 2 + 0.1, p.w],
      ]);
    },
  },
  shaftHolder: {
    name: 'Mil tutucu',
    group: ME,
    search: 'shf sk8 lineer mil kelepçe',
    len: [0, 0, 'w'],
    fields: { d: f('Mil', 8), h: f('Eksen yüksekliği', 20), w: f('Genişlik', 14), m: f('Taban vidası (M)', 5, M) },
    make: (k, p) => {
      all(p, 'd h w');
      const R = p.d / 2 + 5,
        L = 2 * R + p.m * 4 + 10,
        x = R + p.m + 2.5;
      fail(p.h < p.d / 2 + 8, 'Eksen yüksekliği az');
      fail(p.w < p.m + 5, 'Genişlik vidaya göre az');
      const c = subtract2(k, union2(k, [body(k, R, p.h, L, 6), rectSection(k, -8, p.h, 16, R + 8)]), [
        circleSection(k, p.d / 2 + 0.1, 0, p.h),
        rectSection(k, -0.8, p.h, 1.6, 99),
      ]);
      return translated(
        k,
        subtract(k, extrudeAt(k, c, p.w), [
          ...orientation.map(s => rodY(k, vd(+p.m), 20, s * x, 3, p.w / 2)),
          rodX(k, 1.7, 30, 0, p.h + R + 4, p.w / 2),
        ]),
        0,
        -p.h / 2,
        0,
      );
    },
  },
  linearBearingHolder: {
    name: 'Lineer rulman tutucu',
    group: ME,
    search: 'lm8uu lm10uu mil yatak',
    fields: {
      kind: f('Rulman', '8', { options: Object.keys(LM).map(a => [a, `LM${a}UU`]) }),
      wall: f('Et', 3),
      m: f('Vida (M)', 4, M),
    },
    make: (k, p) => {
      all(p, 'wall');
      const [D_, b] = LM[p.kind],
        r = D_ / 2 + 0.1,
        R = r + p.wall,
        h = R + 1,
        L = 2 * R + p.m * 4 + 8,
        x = R + p.m + 2;
      const c = subtract2(k, body(k, R, h, L, 5), [
        circleSection(k, r, 0, h),
        rectSection(k, -r * 0.72, h, 1.44 * r, 99),
      ]);
      return translated(
        k,
        subtract(
          k,
          extrudeAt(k, c, b),
          orientation.flatMap(s =>
            (vd(+p.m) * 2 + 2 > b / 2 ? [0.5] : [0.25, 0.75]).map(q => rodY(k, vd(+p.m), 20, s * x, 3, b * q)),
          ),
        ),
        0,
        -h / 2,
        0,
      );
    },
  },
  bearingFlange: {
    name: 'Rulman flanşı',
    group: ME,
    search: 'yatak flange kfl',
    fields: {
      kind: f('Rulman', '608', { options: Object.entries(BEARINGS).map(([a, r]) => [a, `${a} (${r.join('×')})`]) }),
      wall: f('Et', 4),
      t: f('Taban kalınlığı', 4),
      m: f('Vida (M)', 4, M),
      allowance: f('Boşluk', 0.15, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'wall t');
      const [di, D_, b] = BEARINGS[p.kind],
        R = D_ / 2 + p.wall,
        Rf = R + p.m * 2 + 5;
      return subtract(k, union(k, [cylinderAt(k, Rf, p.t), cylinderAt(k, R, b + 2)]), [
        cylinderAt(k, D_ / 2 + p.allowance, b + 9, 0, 0, 2),
        cylinderAt(k, (di + (D_ - di) * 0.43) / 2, 9, 0, 0, -1),
        ...aroundCircle(4, R + p.m + 2.5, (x, y) => cylinderAt(k, vd(+p.m), p.t + 40, x, y, -1)),
      ]);
    },
  },
  crankHandle: {
    name: 'Çevirme kolu',
    group: ME,
    search: 'krank manivela el kolu',
    fields: {
      r: f('Kol boyu', 60),
      shaft: f('Mil', 8),
      kind: f('Mil biçimi', 'rounded', {
        options: [
          ['rounded', 'Yuvarlak'],
          ['square', 'Kare'],
          ['alti', 'Altıgen'],
        ],
      }),
      t: f('Kalınlık', 8),
      d: f('Tutamak çapı', 14),
      l: f('Tutamak boyu', 35),
    },
    make: (k, p) => {
      all(p, 'r shaft t d l');
      const g = p.shaft * 0.75 + 4;
      fail(p.r < g + p.d / 2, 'Kol kısa');
      const y =
          p.kind === 'square'
            ? block(k, p.shaft + 0.2, p.shaft + 0.2, p.t + 9, 0, 0, -1)
            : p.kind === 'alti'
              ? A.hexPrism(k, p.shaft + 0.2, p.t + 9, 0, 0, -1)
              : cylinderAt(k, p.shaft / 2 + 0.1, p.t + 9, 0, 0, -1),
        c = Math.min(1.5, p.d * 0.2);
      return translated(
        k,
        subtract(
          k,
          union(k, [
            extrudeAt(k, envelope(k, [circleSection(k, g), circleSection(k, p.d / 2 + 1.5, p.r, 0)]), p.t),
            translated(
              k,
              revolveAt(k, [
                [0, 0],
                [p.d / 2, 0],
                [p.d / 2, p.t + p.l - c],
                [p.d / 2 - c, p.t + p.l],
                [0, p.t + p.l],
              ]),
              p.r,
              0,
              0,
            ),
          ]),
          y,
        ),
        -p.r / 2,
        0,
        0,
      );
    },
  },
  idlerPulley: {
    name: 'Kayış gergi makarası',
    group: ME,
    search: 'avara idler 608 rulmanlı',
    fields: {
      kind: f('Rulman', '608', { options: Object.entries(BEARINGS).map(([a, r]) => [a, `${a} (${r.join('×')})`]) }),
      w: f('Kayış genişliği', 8),
      wall: f('Et', 3),
      allowance: f('Boşluk', 0.1, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'w wall');
      const [di, D_, b] = BEARINGS[p.kind],
        r = D_ / 2 + p.allowance,
        R = r + p.wall,
        W = Math.max(p.w + 5, b + 1.6),
        c = (di + (D_ - di) * 0.5) / 2 + 0.5;
      return revolveAt(k, [
        [c, 0],
        [R + 1.5, 0],
        [R + 1.5, 1],
        [R, 1.4],
        [R, W - 2.5],
        [R + 1.5, W - 1],
        [R + 1.5, W],
        [r, W],
        [r, 1.6],
        [c, 1.6],
      ]);
    },
  },
  ballJoint: {
    name: 'Küresel mafsal',
    group: ME,
    search: 'oynak bilye top ball joint',
    fields: { d: f('Küre çapı', 14), wall: f('Yuva eti', 2.4), allowance: f('Boşluk', 0.15, { min: 0 }) },
    make: (k, p) => {
      all(p, 'd wall');
      fail(p.d < 7, 'Küre çapı en az 7 mm olmalı');
      const r = p.d / 2,
        s = r * 0.66,
        z = 3 + r * 1.1 + r * 0.75,
        press = -Math.acos(0.66),
        top = revolveAt(k, [
          [0, 0],
          [r * 1.3, 0],
          [r * 1.3, 3],
          [s, 3],
          [s, z + r * Math.sin(press)],
          ...sphere(r, z, press, 20),
        ]),
        q = r + p.allowance,
        R = q + p.wall,
        zc = 2.4 + q,
        H = zc + q * 0.55;
      const socket = subtract(k, union(k, [cylinderAt(k, R + 2, 2.4), cylinderAt(k, R, H)]), [
        translated(k, k.trash(k.M.sphere(q, 48)), 0, 0, zc),
        ...[0, 90].map(a => rotated(k, block(k, 2 * R + 6, Math.max(1.2, r * 0.16), 99, 0, 0, zc - q * 0.2), 0, 0, a)),
      ]);
      return union(k, [translated(k, top, -R - 4, 0, 0), translated(k, socket, R + 4, 0, 0)]);
    },
  },
  // --- elektronik
  servoMount: {
    name: 'Servo ayağı',
    group: E,
    search: 'motor sg90 mg996 robot',
    fields: {
      kind: f('Servo', 'sg90', { options: Object.entries(SERVO).map(([a, s]) => [a, s[0]]) }),
      h: f('Yükseklik (0: servoya göre)', 0, { min: 0 }),
      t: f('Taban kalınlığı', 4),
      m: f('Taban vidası (M)', 3, M),
    },
    make: (k, p) => {
      all(p, 't');
      const [, L, W, G, a, b, r, bottom] = SERVO[p.kind],
        H = p.h || p.t + bottom + 1,
        X = G + 3,
        w = (X - L - 0.4) / 2,
        kn = p.m * 2 + 6;
      fail(
        H < p.t + bottom,
        `Servonun gövdesi tabana değer, yükseklik en az ${String(p.t + bottom).replace('.', ',')} mm olmalı`,
      );
      return subtract(
        k,
        union(k, [
          block(k, X + 2 * kn, W + 4, p.t),
          ...orientation.map(s => block(k, w, W + 4, H, s * (X / 2 - w / 2))),
        ]),
        [
          ...orientation.flatMap(x =>
            (b ? orientation : [0]).map(y => cylinderAt(k, r * 0.8, 12, (x * a) / 2, y * b, H - 8)),
          ),
          ...orientation
            .map(s => cylinderAt(k, vd(+p.m), 40, s * (X / 2 + kn / 2), 0, -1).trimByPlane([0, 0, -1], -p.t - 1))
            .map(m => k.trash(m)),
        ],
      );
    },
  },
  ultrasonicFace: {
    name: 'Mesafe sensörü yüzü',
    group: E,
    search: 'hc-sr04 ultrasonik robot göz',
    fields: { t: f('Kalınlık', 3), h: f('Ayak boyu', 16), m: f('Ayak vidası (M)', 3, M) },
    make: (k, p) => {
      all(p, 't h');
      fail(p.h < p.t + p.m + 4, 'Ayak vidaya göre kısa');
      return subtract(k, union(k, [roundedBox(k, 52, 27, 2, p.t), block(k, 52, p.t, p.h, 0, 13.5 - p.t / 2)]), [
        ...orientation
          .map(s => cylinderAt(k, 8.3, 40, s * 13, -1.5, -1).trimByPlane([0, 0, -1], -p.t - 1))
          .map(m => k.trash(m)),
        ...orientation.flatMap(x => orientation.map(y => cylinderAt(k, 0.9, p.t + 2, x * 21.3, y * 8.6 - 1.5, -1))),
        ...orientation.map(s => rodY(k, vd(+p.m), 20, s * 15, 13.5, p.t + (p.h - p.t) / 2)),
      ]);
    },
  },
  deskGrommet: {
    name: 'Masa kablo geçişi',
    group: E,
    search: 'grommet halka delik kapağı',
    fields: { d: f('Masa deliği', 60), h: f('Boy', 20), a: f('Kablo ağzı', 18) },
    make: (k, p) => {
      all(p, 'd h a');
      const R = p.d / 2 - 0.3,
        r = R - 2;
      fail(R < 12 || p.a > r, 'Kablo ağzı deliğe göre büyük');
      fail(p.h < 9, 'Boy en az 9 mm olmalı');
      const h = revolveAt(k, [
          [r, 0],
          [R + 5, 0],
          [R + 6, 1],
          [R + 6, 2.6],
          [R, 2.6],
          [R, p.h],
          [r, p.h],
          [r, 8],
          [r - 1.6, 6.4],
          [r - 1.6, 4.4],
          [r, 2.8],
        ]),
        kp = subtract(
          k,
          revolveAt(k, [
            [0, 0],
            [r - 0.25, 0],
            [r - 0.25, 2.6],
            [r - 1.85, 4.2],
            [0, 4.2],
          ]),
          extrudeAt(
            k,
            envelope(k, [circleSection(k, p.a / 2, r - p.a * 0.4, 0), circleSection(k, p.a / 2, r + p.a, 0)]),
            9,
            0,
            0,
            -1,
          ),
        );
      return union(k, [translated(k, h, -R - 8, 0, 0), translated(k, kp, r + 1, 0, 0)]);
    },
  },
  cableWrap: {
    name: 'Kablo sarma parçası',
    group: E,
    search: 'kulaklık kablosu toplayıcı',
    len: ['x', 'y', 't'],
    fields: { x: f('Boy', 60), y: f('En', 28), t: f('Kalınlık', 4), k: f('Kablo çapı', 3.5) },
    make: (k, p) => {
      all(p, 'x y t k');
      const r = p.y * 0.3;
      fail(p.x < p.y * 1.4, 'Boy ene göre kısa');
      fail(p.k > p.y * 0.4, 'Kablo ene göre kalın');
      const c = subtract2(k, A.roundedSection(k, p.x, p.y, p.y * 0.3), [
        ...orientation.map(s => circleSection(k, r, s * (p.x / 2 + r * 0.15), 0)),
        ...orientation.map(s =>
          union2(k, [
            circleSection(k, p.k * 0.55, 0, s * (p.y / 2 - p.k * 1.3), 24),
            rectSection(k, -p.k * 0.4, s > 0 ? p.y / 2 - p.k * 1.3 : -p.y / 2 - 1, p.k * 0.8, p.k * 1.3 + 1),
          ]),
        ),
      ]);
      return extrudeAt(k, c, p.t);
    },
  },
  ledChannel: {
    name: 'LED şerit kanalı',
    group: E,
    search: 'aydınlatma profil difüzör kapak',
    fields: {
      l: f('Boy', 100),
      w: f('Şerit genişliği', 10),
      h: f('İç yükseklik', 8),
      wall: f('Et', 1.6),
      allowance: f('Kapak boşluğu', 0.2, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'l w h wall');
      const i = p.w / 2 + 0.5,
        o = i + p.wall,
        H = p.h + p.wall,
        g = sideExtrude(
          k,
          polygonSection(k, [
            [-o, 0],
            [o, 0],
            [o, H],
            [i, H],
            [i, p.wall],
            [-i, p.wall],
            [-i, H],
            [-o, H],
          ]),
          p.l,
        ),
        a = i - p.allowance,
        e = Math.min(1.2, a * 0.4),
        d = Math.min(3, p.h * 0.5),
        kp = sideExtrude(
          k,
          polygonSection(k, [
            [-o, 0],
            [o, 0],
            [o, 1],
            [a, 1],
            [a, 1 + d],
            [a - e, 1 + d],
            [a - e, 1],
            [e - a, 1],
            [e - a, 1 + d],
            [-a, 1 + d],
            [-a, 1],
            [-o, 1],
          ]),
          p.l,
        );
      return union(k, [translated(k, g, -o - 2, 0, 0), translated(k, kp, o + 2, 0, 0)]);
    },
  },
  // --- su ve boru
  pipeClip: {
    name: 'Boru klipsi',
    group: S,
    search: 'çoklu duvar tutucu geçmeli',
    len: [0, 0, 'w'],
    fields: {
      d: f('Boru dış çapı', 20),
      n: f('Boru sayısı', 2, { whole: true }),
      w: f('Genişlik', 12),
      wall: f('Et', 2.6),
      m: f('Vida (M)', 4, M),
    },
    make: (k, p) => {
      all(p, 'd w wall');
      const n = wholeS(p.n, 1, 10, 'Boru sayısı'),
        r = p.d / 2 + 0.15,
        R = r + p.wall,
        a = 2 * R + 2,
        y = 3 + R;
      fail(p.w < p.m + 5, 'Genişlik vidaya göre az');
      fail(r < p.m * 0.9, 'Boru vidaya göre ince');
      const xs = middle(n, a),
        c = subtract2(
          k,
          union2(k, [
            rectSection(k, (-n * a) / 2, 0, n * a, 4),
            ...xs.map(x =>
              union2(k, [circleSection(k, R, x, y), rectSection(k, x - R * 0.6, 0, 1.2 * R, y - r * 0.8)]),
            ),
          ]),
          xs.flatMap(x => [
            circleSection(k, r, x, y),
            polygonSection(k, [
              [x - r * 0.72, y + r * 0.3],
              [x + r * 0.72, y + r * 0.3],
              [x + R * 1.1, y + 2 * R],
              [x - R * 1.1, y + 2 * R],
            ]),
          ]),
        );
      return subtract(
        k,
        extrudeAt(k, c, p.w),
        xs.map(x => rodY(k, vd(+p.m), 12, x, 1, p.w / 2)),
      );
    },
  },
  gasket: {
    name: 'Düz conta',
    group: S,
    search: 'sızdırmazlık tpu lastik',
    len: ['D', 'D', 't'],
    fields: {
      D: f('Dış çap', 60),
      d: f('İç çap', 40),
      t: f('Kalınlık', 2),
      n: f('Cıvata deliği', 0, { whole: true, min: 0 }),
      o: f('Delik çapı', 5),
    },
    make: (k, p) => {
      all(p, 'D d t o');
      fail(p.d > p.D - 2, 'İç çap dış çaptan küçük olmalı');
      const n = wholeS(p.n, 0, 24, 'Cıvata deliği');
      fail(n && p.o > (p.D - p.d) / 2 - 1.6, 'Cıvata deliği contaya sığmıyor');
      return extrudeAt(
        k,
        subtract2(k, circleSection(k, p.D / 2), [
          circleSection(k, p.d / 2),
          ...aroundCircle(n, (p.D + p.d) / 4, (x, y) => circleSection(k, p.o / 2, x, y)),
        ]),
        p.t,
      );
    },
  },
  pipeFlange: {
    name: 'Boru taban flanşı',
    group: S,
    search: 'boru ayağı zemin dikme',
    fields: {
      d: f('Boru dış çapı', 25),
      l: f('Geçme boyu', 25),
      wall: f('Et', 3),
      t: f('Taban kalınlığı', 5),
      n: f('Vida sayısı', 4, { whole: true }),
      m: f('Vida (M)', 5, M),
    },
    make: (k, p) => {
      all(p, 'd l wall t');
      const n = wholeS(p.n, 2, 12, 'Vida sayısı'),
        r = p.d / 2 + 0.15,
        R = r + p.wall,
        K = R + p.m * 1.2 + 4,
        y = Math.min(p.l * 0.4, 6),
        Rf = K + p.m + 3;
      fail((TAU * K) / n < p.m * 2.4 + 2, 'Vida sayısı fazla');
      return subtract(
        k,
        union(k, [
          cylinderAt(k, Rf, p.t),
          cylinderAt(k, R, p.t + p.l),
          cylinderAt(k, R + Math.min(y, K - R - p.m * 1.1), Math.min(y, K - R - p.m * 1.1), 0, 0, p.t - 0.01, R),
        ]),
        [cylinderAt(k, r, p.l + 1, 0, 0, p.t), ...aroundCircle(n, K, (x, y2) => countersink(k, +p.m, p.t, x, y2, 0))],
      );
    },
  },
  planterSaucer: {
    name: 'Saksı tabağı',
    group: S,
    search: 'altlık su tepsi',
    len: ['d', 'd', 'h'],
    fields: { d: f('Çap', 120), h: f('Yükseklik', 18), wall: f('Et', 2), n: f('Alt çıta', 6, { whole: true, min: 0 }) },
    make: (k, p) => {
      all(p, 'd h wall');
      const R = p.d / 2,
        e = p.wall,
        n = wholeS(p.n, 0, 24, 'Alt çıta');
      fail(p.h < e + 3 || R < e + 8, 'Ölçüler ete göre küçük');
      return union(k, [
        revolveAt(k, [
          [0, 0],
          [R - 2, 0],
          [R, 2],
          [R, p.h],
          [R - e, p.h],
          [R - e, e],
          [0, e],
        ]),
        ...aroundCircle(n, R * 0.52, (x, y, a) =>
          translated(k, rotated(k, block(k, R * 0.6, 2, 2, 0, 0, e - 0.01), 0, 0, (a / TAU) * 360), x, y, 0),
        ),
      ]);
    },
  },
  // --- temel
  polyhedron: {
    name: 'Düzgün çok yüzlü',
    group: T,
    search: 'tetrahedron oktahedron dodekahedron ikosahedron zar',
    fields: {
      kind: f('Biçim', 'twelve', { options: Object.entries(MANY).map(([a, c]) => [a, c[0]]) }),
      d: f('Dış küre çapı', 40),
    },
    make: (k, p) => {
      all(p, 'd');
      const [, l, n] = MANY[p.kind],
        q = p.d / 2 / Math.hypot(...l[0]),
        v = seatOnFace(
          l,
          n.map(a => (p.kind === 'four' ? -a : a)),
        ).map(a => a.map(b => b * q)),
        z = Math.min(...v.map(a => a[2]));
      return translated(k, k.trash(k.M.hull(v)), 0, 0, -z);
    },
  },
  twistedTower: {
    name: 'Burgulu kule',
    group: T,
    search: 'twist sarmal vazo',
    len: [0, 0, 'h'],
    fields: {
      n: f('Kenar sayısı', 5, { whole: true }),
      d: f('Çap', 40),
      h: f('Yükseklik', 80),
      b: f('Burgu', 90),
      u: f('Üst oranı', 0.6),
    },
    make: (k, p) => {
      all(p, 'd h u');
      const n = wholeS(p.n, 3, 24, 'Kenar sayısı');
      fail(p.u > 1.5, 'Üst oranı en çok 1,5 olabilir');
      fail(Math.abs(p.b) > 1080, 'Burgu en çok 1080 derece olabilir');
      return k.trash(
        k.M.extrude(
          cornered(k, k.trash(k.C.circle(p.d / 2, n))),
          p.h,
          Math.min(240, Math.max(1, Math.ceil(Math.abs(p.b) / 4))),
          p.b,
          [p.u, p.u],
        ),
      );
    },
  },
  ellipse: {
    name: 'Elips',
    group: T,
    search: 'oval silindir',
    len: ['x', 'y', 'z'],
    fields: { x: f('X', 50), y: f('Y', 30), z: f('Yükseklik', 10) },
    make: (k, p) => {
      all(p, 'x y z');
      return extrudeAt(k, k.trash(k.trash(k.C.circle(1, 96)).scale([p.x / 2, p.y / 2])), p.z);
    },
  },
  crossProfile: {
    name: 'Artı',
    group: T,
    search: 'haç çarpı profil',
    len: ['x', 'y', 'z'],
    fields: { x: f('X', 40), y: f('Y', 40), t: f('Kol kalınlığı', 12), z: f('Yükseklik', 10) },
    make: (k, p) => {
      all(p, 'x y t z');
      fail(p.t > Math.min(p.x, p.y), 'Kol kalınlığı fazla');
      return extrudeAt(
        k,
        union2(k, [rectSection(k, -p.x / 2, -p.t / 2, p.x, p.t), rectSection(k, -p.t / 2, -p.y / 2, p.t, p.y)]),
        p.z,
      );
    },
  },
  ok: {
    name: 'Ok işareti',
    group: T,
    search: 'yön levha',
    len: ['x', 'y', 'z'],
    fields: { x: f('Boy', 50), y: f('Uç genişliği', 30), t: f('Gövde genişliği', 12), z: f('Yükseklik', 5) },
    make: (k, p) => {
      all(p, 'x y t z');
      fail(p.t >= p.y, 'Gövde uçtan dar olmalı');
      const u = Math.min(p.x * 0.6, p.y * 0.7),
        x = p.x / 2;
      return extrudeAt(
        k,
        polygonSection(k, [
          [-x, -p.t / 2],
          [x - u, -p.t / 2],
          [x - u, -p.y / 2],
          [x, 0],
          [x - u, p.y / 2],
          [x - u, p.t / 2],
          [-x, p.t / 2],
        ]),
        p.z,
      );
    },
  },
  crescent: {
    name: 'Hilal',
    group: T,
    search: 'ay yarım ay',
    fields: { d: f('Çap', 40), a: f('Kalınlık oranı', 0.35), z: f('Yükseklik', 5) },
    make: (k, p) => {
      all(p, 'd a z');
      fail(p.a > 0.9, 'Kalınlık oranı en çok 0,9 olabilir');
      const r = p.d / 2;
      return extrudeAt(k, subtract2(k, circleSection(k, r), circleSection(k, r * 0.86, r * (0.14 + p.a), 0)), p.z);
    },
  },
  ringSector: {
    name: 'Halka dilimi',
    group: T,
    search: 'yay kavis ark parçası',
    len: [0, 0, 'z'],
    fields: { D: f('Dış çap', 80), d: f('İç çap', 56), a: f('Açı', 120), z: f('Yükseklik', 10) },
    make: (k, p) => {
      all(p, 'D d z');
      fail(p.d >= p.D, 'İç çap dış çaptan küçük olmalı');
      fail(p.a < 1 || p.a > 360, 'Açı 1 ile 360 arasında olmalı');
      return revolveAt(
        k,
        [
          [p.d / 2, 0],
          [p.D / 2, 0],
          [p.D / 2, p.z],
          [p.d / 2, p.z],
        ],
        p.a,
      );
    },
  },
  // --- ofis ve masa
  bookend: {
    name: 'Kitap desteği',
    group: O,
    search: 'kitaplık raf bookend',
    len: ['x', 'y', 'h'],
    fields: { x: f('Derinlik', 90), y: f('Genişlik', 90), h: f('Yükseklik', 120), t: f('Kalınlık', 4) },
    make: (k, p) => {
      all(p, 'x y h t');
      fail(p.t * 4 > Math.min(p.x, p.y, p.h), 'Kalınlık fazla');
      const g = p.t - 0.01,
        u = Math.min(p.x, p.h) * 0.45;
      return union(k, [
        block(k, p.x, p.y, p.t),
        block(k, p.t, p.y, p.h, p.t / 2 - p.x / 2),
        ...orientation.map(s =>
          translated(
            k,
            sideExtrude(
              k,
              polygonSection(k, [
                [g, g],
                [g + u, g],
                [g, g + u],
              ]),
              p.t,
            ),
            -p.x / 2,
            (s * (p.y - p.t)) / 2,
            0,
          ),
        ),
      ]);
    },
  },
  headphoneHook: {
    name: 'Kulaklık askısı',
    group: O,
    search: 'masa altı kanca',
    len: [0, 0, 'w'],
    fields: {
      a: f('Kol boyu', 50),
      h: f('İniş', 55),
      w: f('Genişlik', 30),
      t: f('Kalınlık', 6),
      m: f('Vida (M)', 4, M),
    },
    make: (k, p) => {
      all(p, 'a h w t');
      const { a, h, t } = p,
        top = Math.max(34, a * 0.8),
        q = (x0, y0, x1, y1) => envelope(k, [circleSection(k, t / 2, x0, y0, 24), circleSection(k, t / 2, x1, y1, 24)]);
      fail(a < 3 * t || h < 3 * t, 'Kol kalınlığa göre kısa');
      fail(p.w < p.m * 2 + 5, 'Genişlik vidaya göre az');
      const c = union2(k, [
        rectSection(k, 0, h, top, t),
        q(t / 2, t / 2, t / 2, h + t / 2),
        q(t / 2, t / 2, a, t / 2),
        q(a, t / 2, a + t, t * 2),
      ]);
      return translated(
        k,
        subtract(
          k,
          extrudeAt(k, c, p.w),
          [0.45, 0.82].map(s => rodY(k, vd(+p.m), t + 4, top * s, h + t / 2, p.w / 2)),
        ),
        -top / 2,
        -h / 2,
        0,
      );
    },
  },
  cardHolder: {
    name: 'Kartvizitlik',
    group: O,
    search: 'kart tutucu masa',
    fields: { x: f('Kart boyu', 87), y: f('Kart kalınlığı toplamı', 25), z: f('Yükseklik', 32), wall: f('Et', 2.4) },
    make: (k, p) => {
      all(p, 'x y z wall');
      const X = p.x + 1 + 2 * p.wall,
        Y = p.y + 2 * p.wall;
      fail(p.z < p.wall + 10 || p.x < 30, 'Ölçüler küçük');
      return subtract(k, roundedBox(k, X, Y, 3, p.z), [
        block(k, p.x + 1, p.y, p.z, 0, 0, p.wall),
        roundedBox(k, X * 0.62, Y, 6, p.z, 0, -Y / 2, p.wall + (p.z - p.wall) * 0.35),
      ]);
    },
  },
  ruler: {
    name: 'Cetvel',
    group: O,
    search: 'ölçü milimetre',
    fields: { l: f('Uzunluk', 100), w: f('Genişlik', 28), t: f('Kalınlık', 2.4) },
    make: (k, p) => {
      all(p, 'l w t');
      const l = Math.round(p.l);
      fail(l < 20 || l > 300, 'Uzunluk 20 ile 300 arasında olmalı');
      fail(p.w < 18, 'Genişlik en az 18 mm olmalı');
      const X = l + 10,
        d = Math.min(0.6, p.t * 0.4),
        c = [];
      for (let i = 0; i <= l; i++)
        c.push(rectSection(k, i - l / 2 - 0.2, p.w / 2 - (i % 10 ? (i % 5 ? 4 : 6) : 8), 0.4, 20));
      for (let i = 0; i <= l; i += 10)
        c.push(k.trash(textSolid(k, i / 10, 'poppins', 4).c.translate([i - l / 2, p.w / 2 - 11.5])));
      return subtract(k, roundedBox(k, X, p.w, 2, p.t), extrudeAt(k, union2(k, c), 5, 0, 0, p.t - d));
    },
  },
  setSquare: {
    name: 'Gönye',
    group: O,
    search: '45 90 derece üçgen ölçü',
    fields: { a: f('Kenar', 90), w: f('Çerçeve', 16), t: f('Kalınlık', 3), h: f('Dayama yüksekliği', 6, { min: 0 }) },
    make: (k, p) => {
      all(p, 'a w t');
      const { a, w } = p,
        q = a - w * (2 + Math.SQRT2);
      fail(q < 4, 'Çerçeve kenara göre geniş');
      return translated(
        k,
        union(k, [
          extrudeAt(
            k,
            subtract2(
              k,
              polygonSection(k, [
                [0, 0],
                [a, 0],
                [0, a],
              ]),
              polygonSection(k, [
                [w, w],
                [w + q, w],
                [w, w + q],
              ]),
            ),
            p.t,
          ),
          ...(p.h > 0 ? [block(k, a, Math.min(4, w * 0.4), p.h, a / 2, Math.min(4, w * 0.4) / 2, p.t - 0.01)] : []),
        ]),
        -a / 3,
        -a / 3,
        0,
      );
    },
  },
  photoFrame: {
    name: 'Fotoğraf çerçevesi',
    group: O,
    search: 'resim tablo',
    fields: { x: f('Resim eni', 100), y: f('Resim boyu', 150), k: f('Çerçeve genişliği', 14), z: f('Kalınlık', 9) },
    make: (k, p) => {
      all(p, 'x y k z');
      fail(p.k < 8, 'Çerçeve genişliği en az 8 mm olmalı');
      fail(p.z < 5 || Math.min(p.x, p.y) < 25, 'Ölçüler küçük');
      const X = p.x + 2 * p.k - 8,
        Y = p.y + 2 * p.k - 8,
        g = (x, y, r, z) => roundedBox(k, x, y, r, 0.01, 0, 0, z);
      return subtract(
        k,
        union(k, [
          k.trash(k.M.hull([g(X - 3, Y - 3, 2, 0), g(X, Y, 3.5, 1.5)])),
          roundedBox(k, X, Y, 3.5, p.z - 1.5, 0, 0, 1.5),
        ]),
        [block(k, p.x - 8, p.y - 8, 99, 0, 0, -1), block(k, p.x + 1, p.y + 1, 99, 0, 0, 2.4)],
      );
    },
  },
  doorNumber: {
    name: 'Kapı numarası',
    group: O,
    search: 'levha tabela daire',
    fields: {
      caption: f('Metin', '12', { caption: true }),
      kind: f('Yazı tipi', 'poppins', { type: 'kind' }),
      h: f('Harf boyu', 50),
      t: f('Levha kalınlığı', 3),
      z: f('Harf kabartması', 2),
      m: f('Vida (M)', 4, M),
    },
    make: (k, p) => {
      all(p, 'h t z');
      const y = textSolid(k, p.caption, p.kind, p.h, 260),
        kn = p.m * 2 + 8,
        X = y.w + 2 * kn + 8,
        Y = y.h + 20;
      return subtract(
        k,
        union(k, [roundedBox(k, X, Y, 5, p.t), extrudeAt(k, y.c, p.z + 0.01, 0, 0, p.t - 0.01)]),
        orientation.map(s => countersink(k, +p.m, p.t, s * (X / 2 - kn / 2 - 1), 0, 0)),
      );
    },
  },
  // --- ev ve atölye
  wallHooks: {
    name: 'Duvar askılığı',
    group: V,
    search: 'anahtar mont çubuk kanca sıra',
    fields: {
      n: f('Çubuk sayısı', 4, { whole: true }),
      a: f('Aralık', 40),
      l: f('Çubuk boyu', 32),
      d: f('Çubuk çapı', 10),
      t: f('Levha kalınlığı', 5),
      m: f('Vida (M)', 4, M),
    },
    make: (k, p) => {
      all(p, 'a l d t');
      const n = wholeS(p.n, 1, 12, 'Çubuk sayısı'),
        r = p.d / 2,
        b = Math.min(3, r * 0.7),
        Y = Math.max(p.d * 2, p.m * 2 + 12),
        X = n * p.a + p.m * 4 + 8;
      fail(p.a < p.d + 2 * b + 6, 'Aralık çubuğa göre az');
      fail(p.l < 3 * b + 4, 'Çubuk kısa');
      return subtract(
        k,
        union(k, [
          roundedBox(k, X, Y, 5, p.t),
          ...middle(n, p.a).map(x =>
            translated(
              k,
              revolveAt(k, [
                [0, p.t - 0.01],
                [r + b, p.t - 0.01],
                [r, p.t + b],
                [r, p.t + p.l - 2 * b],
                [r + b, p.t + p.l - b],
                [r + b, p.t + p.l - b * 0.4],
                [r + b * 0.6, p.t + p.l],
                [0, p.t + p.l],
              ]),
              x,
              0,
              0,
            ),
          ),
        ]),
        orientation.map(s => countersink(k, +p.m, p.t, s * (X / 2 - p.m - 3.5), 0, 0)),
      );
    },
  },
  shelfBracket: {
    name: 'Raf konsolu',
    group: V,
    search: 'raf ayağı destek üçgen',
    len: ['a', 'b', 'w'],
    fields: {
      a: f('Raf derinliği', 120),
      b: f('Duvar boyu', 90),
      w: f('Genişlik', 20),
      t: f('Kalınlık', 8),
      m: f('Vida (M)', 5, M),
    },
    make: (k, p) => {
      all(p, 'a b w t');
      const { a, b, t } = p;
      fail(Math.min(a, b) < 5 * t + p.m * 4, 'Kollar kalınlığa göre kısa');
      fail(p.w < p.m * 2 + 5, 'Genişlik vidaya göre az');
      const q = t * 0.7,
        r = vd(+p.m),
        c = union2(k, [
          rectSection(k, 0, 0, a, t),
          rectSection(k, 0, 0, t, b),
          envelope(k, [circleSection(k, q / 2, t / 2, b * 0.8, 20), circleSection(k, q / 2, a * 0.8, t / 2, 20)]),
        ]);
      return translated(
        k,
        subtract(k, extrudeAt(k, c, p.w), [
          rodY(k, r, t + 4, a * 0.92 - r, t / 2, p.w / 2),
          rodY(k, r, t + 4, a * 0.35, t / 2, p.w / 2),
          rodX(k, r, t + 4, t / 2, b * 0.93 - r, p.w / 2),
          rodX(k, r, t + 4, t / 2, b * 0.4, p.w / 2),
        ]),
        -a / 2,
        -b / 2,
        0,
      );
    },
  },
  curtainRing: {
    name: 'Perde halkası',
    group: V,
    search: 'korniş duş askı',
    len: [0, 0, 'z'],
    fields: { d: f('Çubuk çapı', 28), wall: f('Et', 3.5), z: f('Kalınlık', 6), o: f('Alt delik', 5) },
    make: (k, p) => {
      all(p, 'd wall z o');
      const r = p.d / 2 + 2,
        R = r + p.wall,
        q = p.o / 2 + p.wall * 0.8;
      return extrudeAt(
        k,
        subtract2(k, union2(k, [circleSection(k, R), circleSection(k, q, 0, -R - p.o / 2)]), [
          circleSection(k, r),
          circleSection(k, p.o / 2, 0, -R - p.o / 2),
        ]),
        p.z,
      );
    },
  },
  soapDish: {
    name: 'Sabunluk',
    group: V,
    search: 'banyo lavabo süzgeçli',
    len: ['x', 'y', 'z'],
    fields: { x: f('Boy', 110), y: f('En', 75), z: f('Yükseklik', 22), wall: f('Et', 2.4) },
    make: (k, p) => {
      all(p, 'x y z wall');
      fail(Math.min(p.x, p.y) < 40 || p.z < p.wall + 8, 'Ölçüler küçük');
      const n = Math.floor((p.x - 24) / 9),
        Y = p.y - 24;
      return subtract(k, roundedBox(k, p.x, p.y, 14, p.z), [
        roundedBox(k, p.x - 2 * p.wall, p.y - 2 * p.wall, 14 - p.wall, 99, 0, 0, p.wall + 1),
        ...middle(n, 9).map(x => roundedBox(k, 4, Y, 2, 99, x, 0, -1)),
      ]);
    },
  },
  candleHolder: {
    name: 'Mumluk',
    group: V,
    search: 'tealight çay mumu',
    len: ['D', 'D', 'h'],
    fields: {
      d: f('Mum çapı', 39),
      g: f('Yuva derinliği', 14),
      D: f('Dış çap', 62),
      h: f('Yükseklik', 24),
      n: f('Dilim', 16, { whole: true }),
    },
    make: (k, p) => {
      all(p, 'd g D h');
      const n = wholeS(p.n, 3, 64, 'Dilim');
      fail(p.D < p.d + 8 || p.h < p.g + 2, 'Mum gövdeye sığmıyor');
      const q = Math.PI / n,
        R = p.D / 2,
        g = k.trash(
          k.M.hull([
            k.trash(k.M.cylinder(0.01, R * 0.84, R * 0.84, n)),
            translated(
              k,
              rotated(k, k.trash(k.M.cylinder(0.01, R, R, n)), 0, 0, (q * 180) / Math.PI),
              0,
              0,
              p.h * 0.55,
            ),
            translated(k, k.trash(k.M.cylinder(0.01, R * 0.86, R * 0.86, n)), 0, 0, p.h - 0.01),
          ]),
        );
      fail(R * 0.86 * Math.cos(q) < p.d / 2 + 1, 'Dış çap muma göre az');
      return subtract(k, g, cylinderAt(k, p.d / 2 + 0.4, p.g + 1, 0, 0, p.h - p.g));
    },
  },
  batteryOrganizer: {
    name: 'Pil düzenleyici',
    group: V,
    search: 'aa aaa 18650 pil kutusu',
    fields: {
      kind: f('Pil', 'aa', {
        options: [
          ['aa', 'AA'],
          ['aaa', 'AAA'],
          ['l18', '18650'],
          ['c', 'C'],
          ['v9', '9 V'],
        ],
      }),
      a: f('Sıra', 5, { whole: true }),
      b: f('Sütun', 2, { whole: true }),
      h: f('Yükseklik', 25),
      wall: f('Ara', 2),
    },
    make: (k, p) => {
      all(p, 'h wall');
      const [x, y] = { aa: [14.9, 0], aaa: [10.9, 0], l18: [18.9, 0], c: [26.7, 0], v9: [27, 18] }[p.kind],
        Y = y || x,
        a = wholeS(p.a, 1, 12, 'Sıra'),
        b = wholeS(p.b, 1, 12, 'Sütun'),
        X_ = x + p.wall,
        Y_ = Y + p.wall;
      fail(p.h < 5, 'Yükseklik en az 5 mm olmalı');
      fail(a * X_ > 295 || b * Y_ > 295, 'Çok büyük, sıra ya da sütunu azalt');
      return subtract(
        k,
        roundedBox(k, a * X_ + p.wall, b * Y_ + p.wall, 3, p.h),
        middle(a, X_).flatMap(u =>
          middle(b, Y_).map(v => (y ? block(k, x, Y, 99, u, v, 2) : cylinderAt(k, x / 2, 99, u, v, 2))),
        ),
      );
    },
  },
  sdCardBox: {
    name: 'Hafıza kartı kutusu',
    group: V,
    search: 'sd microsd flash bellek',
    fields: {
      n: f('SD yuvası', 5, { whole: true, min: 0 }),
      m: f('microSD yuvası', 6, { whole: true, min: 0 }),
      h: f('Yükseklik', 18),
    },
    make: (k, p) => {
      all(p, 'h');
      const n = wholeS(p.n, 0, 30, 'SD yuvası'),
        m = wholeS(p.m, 0, 60, 'microSD yuvası'),
        s = Math.ceil(m / 2),
        Y = n * 5 + s * 4 + 6;
      fail(!n && !m, 'En az bir yuva olmalı');
      fail(p.h < 8, 'Yükseklik en az 8 mm olmalı');
      let y = -Y / 2 + 3;
      const c = [];
      for (let i = 0; i < n; i++, y += 5) c.push(block(k, 24.6, 2.6, 99, 0, y + 2.5, 2));
      for (let i = 0; i < m; i++)
        c.push(block(k, 11.5, 1.2, 99, i % 2 ? 7.5 : -7.5, y + 2 + 4 * Math.floor(i / 2), Math.max(2, p.h - 10)));
      return subtract(k, roundedBox(k, 32, Y, 3, p.h), c);
    },
  },
  drillTemplate: {
    name: 'Delme şablonu',
    group: V,
    search: 'matkap kılavuz mobilya kavela',
    fields: {
      n: f('Delik sayısı', 3, { whole: true }),
      a: f('Aralık', 32),
      d: f('Delik çapı', 5),
      k: f('Kenara uzaklık', 20),
      h: f('Kılavuz yüksekliği', 12),
    },
    make: (k, p) => {
      all(p, 'a d k h');
      const n = wholeS(p.n, 1, 20, 'Delik sayısı'),
        r = p.d / 2 + 0.1;
      fail(p.a < 2 * r + 2 || p.k < r + 2, 'Delikler çok yakın');
      const X = (n - 1) * p.a + 30 + p.d,
        Y = p.k + r + 10;
      return translated(
        k,
        subtract(
          k,
          union(k, [block(k, X, Y, p.h, 0, Y / 2), block(k, X, 5, p.h + 10, 0, -2.49)]),
          middle(n, p.a).map(x => cylinderAt(k, r, p.h + 2, x, p.k, -1)),
        ),
        0,
        -Y / 2,
        0,
      );
    },
  },
  sandingBlock: {
    name: 'Zımpara takozu',
    group: V,
    search: 'zımparalama el tutma',
    len: ['x', 'y', 'z'],
    fields: { x: f('Boy', 110), y: f('En', 65), z: f('Yükseklik', 28) },
    make: (k, p) => {
      all(p, 'x y z');
      fail(p.y < 25 || p.z < 12, 'Ölçüler küçük');
      const g = Math.min(p.z * 0.22, p.y * 0.18),
        o = p.z * 0.55,
        c = polygonSection(k, [
          [-p.y / 2, 0],
          [p.y / 2, 0],
          [p.y / 2, o - g],
          [p.y / 2 - g, o],
          [p.y / 2, o + g],
          [p.y / 2, p.z - 2],
          [p.y / 2 - 2, p.z],
          [2 - p.y / 2, p.z],
          [-p.y / 2, p.z - 2],
          [-p.y / 2, o + g],
          [g - p.y / 2, o],
          [-p.y / 2, o - g],
        ]);
      return rotated(k, sideExtrude(k, c, p.x), 0, 0, 90);
    },
  },
  plantLabel: {
    name: 'Bitki etiketi',
    group: V,
    search: 'bahçe fide saksı isim',
    fields: {
      caption: f('Metin', 'Domates', { caption: true }),
      kind: f('Yazı tipi', 'poppins', { type: 'kind' }),
      h: f('Harf boyu', 9),
      l: f('Kazık boyu', 70),
      t: f('Kalınlık', 2.4),
    },
    make: (k, p) => {
      all(p, 'h l t');
      const y = textSolid(k, p.caption, p.kind, p.h, 200),
        X = y.w + 12,
        Y = y.h + 9,
        w = Math.min(12, X * 0.5);
      return union(k, [
        extrudeAt(
          k,
          union2(k, [
            A.roundedSection(k, X, Y, 3),
            polygonSection(k, [
              [-w / 2, -Y / 2 + 1],
              [w / 2, -Y / 2 + 1],
              [w / 2, -Y / 2 - p.l * 0.8],
              [0, -Y / 2 - p.l],
              [-w / 2, -Y / 2 - p.l * 0.8],
            ]),
          ]),
          p.t,
        ),
        extrudeAt(k, y.c, 1.01, 0, 0, p.t - 0.01),
      ]);
    },
  },
  // --- oyun ve model
  chessPiece: {
    name: 'Satranç taşı',
    group: R_,
    search: 'piyon kale fil vezir şah oyun',
    fields: {
      kind: f('Taş', 'pawn', {
        options: [
          ['pawn', 'Piyon'],
          ['castle', 'Kale'],
          ['bishop', 'Fil'],
          ['queen', 'Vezir'],
          ['king', 'Şah'],
        ],
      }),
      d: f('Taban çapı', 28),
    },
    make: (k, p) => {
      all(p, 'd');
      fail(p.d < 10, 'Taban çapı en az 10 mm olmalı');
      const R = p.d / 2,
        q = CARRIERS[p.kind],
        g = revolveAt(
          k,
          [[0, 0], ...q.map(([a, b]) => [a * R, b * R])]
            .filter(([a, b], i, l) => i === l.length - 1 || a || !b)
            .concat(q.at(-1)[0] ? [[0, q.at(-1)[1] * R]] : []),
        );
      if (p.kind === 'castle')
        return subtract(
          k,
          g,
          [0, 60, 120].map(a => rotated(k, block(k, 3 * R, 0.24 * R, R, 0, 0, 2.5 * R), 0, 0, a)),
        );
      if (p.kind === 'bishop')
        return subtract(k, g, translated(k, rotated(k, block(k, R, 2 * R, 0.12 * R), 0, -50, 0), 0.45 * R, 0, 3.1 * R));
      if (p.kind === 'queen')
        return subtract(
          k,
          g,
          aroundCircle(8, 0.72 * R, (x, y) => cylinderAt(k, 0.15 * R, R, x, y, 3.42 * R)),
        );
      if (p.kind === 'king')
        return union(k, [
          g,
          block(k, 0.16 * R, 0.16 * R, 0.62 * R, 0, 0, 3.95 * R),
          block(k, 0.44 * R, 0.16 * R, 0.16 * R, 0, 0, 4.25 * R),
        ]);
      return g;
    },
  },
  checkerPiece: {
    name: 'Dama taşı',
    group: R_,
    search: 'tavla pul oyun',
    len: ['d', 'd', 'h'],
    fields: { d: f('Çap', 30), h: f('Kalınlık', 8) },
    make: (k, p) => {
      all(p, 'd h');
      const R = p.d / 2,
        c = Math.min(1, p.h * 0.15),
        o = p.h * 0.2;
      return revolveAt(k, [
        [0, 0],
        [R - c, 0],
        [R, c],
        [R, p.h - c],
        [R - c, p.h],
        [R * 0.8, p.h],
        [R * 0.74, p.h - o],
        [R * 0.5, p.h - o],
        [R * 0.44, p.h],
        [0, p.h],
      ]);
    },
  },
  domino: {
    name: 'Domino taşı',
    group: R_,
    search: 'oyun nokta',
    len: ['x', 0, 'z'],
    fields: {
      a: f('Üst sayı', 5, { whole: true, min: 0 }),
      b: f('Alt sayı', 3, { whole: true, min: 0 }),
      x: f('En', 24),
      z: f('Kalınlık', 7),
    },
    make: (k, p) => {
      all(p, 'x z');
      const N = [
          [],
          [[0, 0]],
          [
            [-1, 1],
            [1, -1],
          ],
          [
            [-1, 1],
            [0, 0],
            [1, -1],
          ],
          [
            [-1, 1],
            [1, 1],
            [-1, -1],
            [1, -1],
          ],
          [
            [-1, 1],
            [1, 1],
            [0, 0],
            [-1, -1],
            [1, -1],
          ],
          [
            [-1, 1],
            [1, 1],
            [-1, 0],
            [1, 0],
            [-1, -1],
            [1, -1],
          ],
        ],
        X = p.x,
        r = X * 0.085,
        d = Math.min(1, p.z * 0.2),
        n = (s, y) =>
          N[wholeS(s, 0, 6, 'Sayı')].map(([u, v]) => cylinderAt(k, r, 9, u * X * 0.27, y + v * X * 0.27, p.z - d));
      return subtract(k, roundedBox(k, X, 2 * X, X * 0.1, p.z), [
        ...n(p.a, X / 2),
        ...n(p.b, -X / 2),
        block(k, X * 0.8, X * 0.04, 9, 0, 0, p.z - d),
      ]);
    },
  },
  fidgetWheel: {
    name: 'Stres çarkı',
    group: R_,
    search: 'fidget spinner rulman 608',
    fields: {
      n: f('Kol sayısı', 3, { whole: true }),
      r: f('Kol boyu', 28),
      h: f('Kalınlık', 7),
      allowance: f('Rulman boşluğu', 0.1, { min: 0 }),
      a: f('Kollarda rulman yuvası', true),
    },
    make: (k, p) => {
      all(p, 'r h');
      const n = wholeS(p.n, 2, 6, 'Kol sayısı'),
        q = 11 + p.allowance,
        R = q + 3;
      fail(p.r < 2 * q + 1.5, 'Kol rulmana göre kısa');
      fail(2 * p.r * Math.sin(Math.PI / n) < 2 * q + 1.5, 'Kollar birbirine giriyor, boyu artır');
      const y = aroundCircle(n, p.r, (x, z) => [x, z]);
      return extrudeAt(
        k,
        subtract2(
          k,
          union2(
            k,
            y.map(e => envelope(k, [circleSection(k, R), circleSection(k, R, ...e)])),
          ),
          [circleSection(k, q), ...(p.a ? y.map(e => circleSection(k, q, ...e)) : [])],
        ),
        p.h,
      );
    },
  },
  figureBase: {
    name: 'Figür altlığı',
    group: R_,
    search: 'minyatür taban mıknatıs warhammer',
    len: ['d', 'd', 'h'],
    fields: {
      d: f('Çap', 32),
      h: f('Yükseklik', 4),
      n: f('Kenar (0: yuvarlak)', 0, { whole: true, min: 0 }),
      m: f('Mıknatıs çapı', 5, { min: 0 }),
      z: f('Mıknatıs kalınlığı', 2),
    },
    make: (k, p) => {
      all(p, 'd h z');
      const n = Math.round(p.n);
      fail(n === 1 || n === 2 || n > 12, 'Kenar 0 ya da 3 ile 12 arasında olmalı');
      fail(p.m > 0 && (p.z + 0.8 > p.h || p.m > p.d * 0.6 || p.m > 10), 'Mıknatıs altlığa sığmıyor');
      const c = Math.min(p.h * 0.5, p.d * 0.08),
        g = k.trash(k.M.cylinder(p.h, p.d / 2, p.d / 2 - c, n || 96));
      return p.m > 0 ? subtract(k, g, cylinderAt(k, p.m / 2 + 0.12, p.z + 0.11, 0, 0, -0.01)) : g;
    },
  },
  medal: {
    name: 'Madalya',
    group: R_,
    search: 'ödül kupa rozet',
    fields: {
      caption: f('Metin', '1', { caption: true }),
      kind: f('Yazı tipi', 'poppins', { type: 'kind' }),
      d: f('Çap', 50),
      h: f('Harf boyu', 22),
      t: f('Kalınlık', 3),
    },
    make: (k, p) => {
      all(p, 'd h t');
      const R = p.d / 2,
        y = textSolid(k, p.caption, p.kind, p.h, R * 1.6),
        g = Math.max(4, R * 0.2);
      fail(p.h > R * 1.6, 'Harf boyu çapa göre büyük');
      return union(k, [
        extrudeAt(
          k,
          subtract2(
            k,
            union2(k, [circleSection(k, R), circleSection(k, g + 2, 0, R + g * 0.6)]),
            circleSection(k, g * 0.75, 0, R + g * 0.75),
          ),
          p.t,
        ),
        extrudeAt(k, subtract2(k, circleSection(k, R), circleSection(k, R - 2)), 1.2, 0, 0, p.t - 0.01),
        extrudeAt(k, y.c, 1.2, 0, 0, p.t - 0.01),
      ]);
    },
  },
  rocket: {
    name: 'Roket',
    group: R_,
    search: 'uzay oyuncak model',
    len: [0, 0, 'h'],
    fields: { h: f('Yükseklik', 90), d: f('Gövde çapı', 24), n: f('Kanat sayısı', 3, { whole: true }) },
    make: (k, p) => {
      all(p, 'h d');
      const n = wholeS(p.n, 2, 8, 'Kanat sayısı'),
        R = p.d / 2,
        H = p.h;
      fail(H < p.d * 2, 'Yükseklik gövdeye göre az');
      const a = Array.from({ length: 13 }, (_, i) => {
          const t = i / 12;
          return [R * Math.sqrt(Math.max(0, 1 - t ** 1.7)), H * 0.55 + H * 0.45 * t];
        }),
        g = revolveAt(k, [[0, 0], [R * 0.7, 0], [R, H * 0.14], ...a]),
        t = Math.max(1.6, R * 0.16),
        u = sideExtrude(
          k,
          polygonSection(k, [
            [0, 0],
            [R * 1.9, 0],
            [R * 1.9, H * 0.1],
            [R * 0.6, H * 0.36],
            [0, H * 0.36],
          ]),
          t,
        );
      return union(k, [g, ...Array.from({ length: n }, (_, i) => rotated(k, u, 0, 0, (i * 360) / n))]);
    },
  },
  barrel: {
    name: 'Varil',
    group: R_,
    search: 'fıçı oyun modeli',
    len: [0, 0, 'h'],
    fields: { d: f('Orta çap', 36), h: f('Yükseklik', 46), n: f('Tahta sayısı', 14, { whole: true }) },
    make: (k, p) => {
      all(p, 'd h');
      const n = wholeS(p.n, 8, 40, 'Tahta sayısı'),
        R = p.d / 2,
        H = p.h,
        r = z => R * (1 - 0.2 * ((2 * z) / H - 1) ** 2),
        pr = Array.from({ length: 13 }, (_, i) => [r((i * H) / 12), (i * H) / 12]),
        e = R * 0.06,
        c = z => {
          const w = H * 0.035;
          return revolveAt(k, [
            [R * 0.5, z - w - e],
            [r(z), z - w - e],
            [r(z) + e, z - w],
            [r(z) + e, z + w],
            [r(z), z + w + e],
            [R * 0.5, z + w + e],
          ]);
        };
      fail(H < R, 'Yükseklik çapa göre az');
      return union(k, [
        subtract(k, revolveAt(k, [[0, 0], ...pr, [0, H]]), [
          cylinderAt(k, R * 0.7, 9, 0, 0, H - R * 0.08),
          ...aroundCircle(n, R * 1.02, (x, y, a) =>
            translated(k, rotated(k, block(k, R * 0.16, R * 0.05, H + 2, 0, 0, -1), 0, 0, (a / TAU) * 360), x, y, 0),
          ),
        ]),
        c(H * 0.22),
        c(H * 0.78),
      ]);
    },
  },
  column: {
    name: 'Sütun',
    group: R_,
    search: 'kolon antik bina oyun modeli',
    len: ['a', 'a', 'h'],
    fields: { a: f('Taban kenarı', 30), h: f('Yükseklik', 90), n: f('Yiv sayısı', 12, { whole: true, min: 0 }) },
    make: (k, p) => {
      all(p, 'a h');
      const n = wholeS(p.n, 0, 32, 'Yiv sayısı'),
        a = p.a,
        R = a * 0.33,
        b = a * 0.16,
        H = p.h;
      fail(H < a * 1.6, 'Yükseklik tabana göre az');
      const g = subtract(
        k,
        cylinderAt(k, R, H - 2 * b - 0.02, 0, 0, b + 0.01, R * 0.86),
        aroundCircle(n, R * 1.03, (x, y) =>
          cylinderAt(k, Math.min(R * 0.13, ((TAU * R) / Math.max(n, 1)) * 0.3), H, x, y, b * 2.2).trimByPlane(
            [0, 0, -1],
            -(H - b * 3),
          ),
        ).map(m => k.trash(m)),
      );
      const u = a / 2 - R * 0.86;
      return union(k, [
        g,
        block(k, a, a, b),
        cylinderAt(k, R + b * 0.8, b * 0.8, 0, 0, b - 0.01, R),
        cylinderAt(k, R * 0.86, a / 2 - R * 0.86, 0, 0, H - b - u, a / 2),
        k.trash(k.M.hull([block(k, a * 0.4, a * 0.4, 0.01, 0, 0, H - b - a * 0.3), block(k, a, a, 0.01, 0, 0, H - b)])),
        block(k, a, a, b + 0.01, 0, 0, H - b - 0.01),
      ]);
    },
  },
  pineTree: {
    name: 'Çam ağacı',
    group: R_,
    search: 'orman yılbaşı low poly oyun',
    len: [0, 0, 'h'],
    fields: {
      h: f('Yükseklik', 70),
      d: f('Alt çap', 40),
      n: f('Kat', 3, { whole: true }),
      k: f('Köşe', 8, { whole: true }),
    },
    make: (k, p) => {
      all(p, 'h d');
      const n = wholeS(p.n, 1, 8, 'Kat'),
        s = wholeS(p.k, 5, 48, 'Köşe'),
        H = p.h,
        g = p.d * 0.09,
        z0 = H * 0.14,
        layer = (H - z0) / n;
      const l = [
        [0, 0],
        [g, 0],
        [g, z0],
      ];
      for (let i = 0; i < n; i++) {
        const R = (p.d / 2) * (1 - (i / n) * 0.75),
          inner = i ? l.at(-1)[0] : g,
          y = i ? l.at(-1)[1] : z0,
          dr = Math.max(0, R - inner),
          c = Math.cos(Math.PI / s);
        l.push([inner + dr, y + dr * c * 1.02]);
        const top = i === n - 1 ? H : z0 + layer * (i + 1);
        l.push([i === n - 1 ? 0 : R * 0.38, top]);
        fail(y + dr * c * 1.02 > top - 1, 'Yükseklik çapa göre az, katı azalt');
      }
      return k.trash(k.M.revolve([l], s));
    },
  },
  houseModel: {
    name: 'Ev',
    group: R_,
    search: 'bina kulübe köy oyun modeli',
    len: ['x', 'y', 0],
    fields: { x: f('En', 40), y: f('Boy', 50), h: f('Duvar yüksekliği', 28), c: f('Çatı yüksekliği', 20) },
    make: (k, p) => {
      all(p, 'x y h c');
      const { x, y, h } = p,
        d = Math.min(1, x * 0.03),
        kw = Math.min(9, x * 0.24),
        kh = Math.min(h * 0.68, 18),
        g = sideExtrude(
          k,
          polygonSection(k, [
            [-x / 2, 0],
            [x / 2, 0],
            [x / 2, h],
            [0, h + p.c],
            [-x / 2, h],
          ]),
          y,
        ),
        w = Math.min(8, y * 0.2),
        b = Math.min(5, x * 0.14);
      return subtract(
        k,
        union(k, [g, block(k, b, b, p.c * 0.75, x * 0.24, y * 0.22, h + p.c * 0.3)]),
        [
          sideExtrude(
            k,
            polygonSection(k, [
              [-kw / 2, -1],
              [kw / 2, -1],
              [kw / 2, kh - kw / 2],
              [0, kh],
              [-kw / 2, kh - kw / 2],
            ]),
            2 * d,
          ).translate([0, -y / 2, 0]),
          ...orientation.flatMap(s => orientation.map(q => block(k, 2 * d, w, w, (s * x) / 2, q * y * 0.24, h * 0.42))),
        ].map((m, i) => (i ? m : k.trash(m))),
      );
    },
  },
  fence: {
    name: 'Çit',
    group: R_,
    search: 'bahçe tahta oyun modeli',
    fields: {
      n: f('Tahta sayısı', 7, { whole: true }),
      h: f('Yükseklik', 36),
      w: f('Tahta genişliği', 7),
      a: f('Ara', 4),
      t: f('Kalınlık', 2.4),
    },
    make: (k, p) => {
      all(p, 'h w a t');
      const n = wholeS(p.n, 2, 30, 'Tahta sayısı'),
        { h, w } = p,
        b = w + p.a,
        X = (n - 1) * b + w;
      fail(h < 2 * w, 'Yükseklik tahtaya göre az');
      fail(X > 295, 'Çit çok uzun');
      return translated(
        k,
        union(k, [
          extrudeAt(
            k,
            union2(
              k,
              [0.22, 0.66].map(q => rectSection(k, -X / 2, h * q, X, h * 0.1)),
            ),
            p.t * 0.7,
          ),
          ...middle(n, b).map(x =>
            extrudeAt(
              k,
              polygonSection(k, [
                [x - w / 2, 0],
                [x + w / 2, 0],
                [x + w / 2, h - w * 0.6],
                [x, h],
                [x - w / 2, h - w * 0.6],
              ]),
              p.t * 1.4,
            ),
          ),
        ]),
        0,
        -h / 2,
        0,
      );
    },
  },
  castleTower: {
    name: 'Kale kulesi',
    group: R_,
    search: 'burç hisar oyun modeli',
    len: [0, 0, 'h'],
    fields: { d: f('Çap', 40), h: f('Yükseklik', 80), n: f('Mazgal', 8, { whole: true }) },
    make: (k, p) => {
      all(p, 'd h');
      const n = wholeS(p.n, 4, 20, 'Mazgal'),
        R = p.d / 2,
        H = p.h,
        e = R * 0.22,
        u = R * 0.5;
      fail(H < p.d * 1.2, 'Yükseklik çapa göre az');
      const kw = R * 0.5,
        kh = Math.min(H * 0.28, R * 1.1);
      return subtract(
        k,
        revolveAt(k, [
          [0, 0],
          [R * 1.1, 0],
          [R, R * 0.12],
          [R, H - u - e * 1.5],
          [R + e, H - u - e * 0.45],
          [R + e, H],
          [R * 0.85, H],
          [R * 0.85, H - u],
          [0, H - u],
        ]),
        [
          ...aroundCircle(n, R + e * 0.3, (x, y, a) =>
            translated(
              k,
              rotated(k, block(k, R, ((TAU * R) / n) * 0.42, u, 0, 0, H - u * 0.55), 0, 0, (a / TAU) * 360),
              x,
              y,
              0,
            ),
          ),
          k.trash(
            sideExtrude(
              k,
              polygonSection(k, [
                [-kw / 2, -1],
                [kw / 2, -1],
                [kw / 2, kh - kw / 2],
                [0, kh],
                [-kw / 2, kh - kw / 2],
              ]),
              R * 0.5,
            ).translate([0, -R, 0]),
          ),
          k.trash(
            sideExtrude(
              k,
              polygonSection(k, [
                [-R * 0.08, H * 0.5],
                [R * 0.08, H * 0.5],
                [R * 0.08, H * 0.62],
                [0, H * 0.62 + R * 0.08],
                [-R * 0.08, H * 0.62],
              ]),
              R * 0.5,
            ).translate([0, -R, 0]),
          ),
        ],
      );
    },
  },
  sword: {
    name: 'Kılıç',
    group: R_,
    search: 'silah aksesuar oyun modeli',
    fields: { l: f('Boy', 120), w: f('Namlu genişliği', 11), t: f('Kalınlık', 4) },
    make: (k, p) => {
      all(p, 'l w t');
      const { l, w, t } = p,
        s = l * 0.24,
        q = (e, z) =>
          extrudeAt(
            k,
            polygonSection(k, [
              [s, -w / 2 + e],
              [l - w, -w / 2 + e],
              [l - e * 1.4, 0],
              [l - w, w / 2 - e],
              [s, w / 2 - e],
            ]),
            0.01,
            0,
            0,
            z,
          );
      fail(l < w * 5, 'Boy genişliğe göre az');
      return translated(
        k,
        union(k, [
          k.trash(k.M.hull([q(0, 0), q(0, t * 0.3), q(w * 0.36, t - 0.01)])),
          extrudeAt(k, rectSection(k, s - w * 0.3, -w * 1.5, w * 0.6, 3 * w), t * 1.25),
          extrudeAt(k, rectSection(k, w * 0.5, -w * 0.26, s, w * 0.52), t),
          cylinderAt(k, w * 0.55, t * 1.25, w * 0.5, 0, 0),
        ]),
        -l / 2,
        0,
        0,
      );
    },
  },
  shield: {
    name: 'Kalkan',
    group: R_,
    search: 'arma zırh oyun modeli',
    len: ['x', 0, 0],
    fields: { x: f('En', 60), y: f('Boy', 75), t: f('Kalınlık', 4), k: f('Kenar', 4) },
    make: (k, p) => {
      all(p, 'x y t k');
      fail(p.y < p.x * 0.8, 'Boy ene göre kısa');
      fail(p.k > p.x * 0.2, 'Kenar fazla');
      const s = e => {
        const a = p.x / 2 - e,
          u = p.y / 2 - e,
          b = p.y * 0.82 - e * 1.2,
          l = Array.from({ length: 13 }, (_, i) => {
            const q = ((i / 12) * Math.PI) / 2;
            return [a * Math.cos(q), p.y * 0.32 - b * Math.sin(q)];
          });
        return polygonSection(k, [
          [-a, u],
          [a, u],
          ...l,
          ...l
            .slice(0, -1)
            .reverse()
            .map(([x, y]) => [-x, y]),
        ]);
      };
      return union(k, [
        extrudeAt(k, s(0), p.t),
        extrudeAt(k, subtract2(k, s(0), s(p.k)), p.t * 0.5, 0, 0, p.t - 0.01),
        cylinderAt(k, p.x * 0.13, p.t * 0.9, 0, p.y * 0.06, p.t - 0.01, p.x * 0.07),
      ]);
    },
  },
};
