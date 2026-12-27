import { f, positive, METRIC, METRIC_SIZES } from './primitives.js';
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
  union,
  subtract,
  translated,
  rodX,
  rodY,
  teardropRodX,
  roundedBox,
} = A;
const E = 'Elektronik',
  KI = 'Kutular ve IO',
  M = { options: METRIC_SIZES },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü'));
export const BOARDS = {
  uno: [
    'Arduino Uno',
    68.6,
    53.4,
    [
      [14, 2.5],
      [15.3, 50.7],
      [66.1, 7.6],
      [66.1, 35.5],
    ],
  ],
  pi: [
    'Raspberry Pi 3/4/5',
    85,
    56,
    [
      [3.5, 3.5],
      [61.5, 3.5],
      [3.5, 52.5],
      [61.5, 52.5],
    ],
  ],
  zero: [
    'Raspberry Pi Zero',
    65,
    30,
    [
      [3.5, 3.5],
      [61.5, 3.5],
      [3.5, 26.5],
      [61.5, 26.5],
    ],
  ],
  mega: [
    'Arduino Mega',
    101.6,
    53.4,
    [
      [14, 2.5],
      [15.3, 50.7],
      [66.1, 7.6],
      [66.1, 35.5],
      [90.2, 50.7],
      [96.5, 2.5],
    ],
  ],
  custom: ['Kendi kartım'],
};
export const boardInfo = p =>
  p.board === 'custom'
    ? [
        p.x,
        p.y,
        [
          [p.o, p.o],
          [p.x - p.o, p.o],
          [p.o, p.y - p.o],
          [p.x - p.o, p.y - p.o],
        ],
      ]
    : BOARDS[p.board].slice(1);
const boardField = {
  board: f('Kart', 'uno', { options: Object.entries(BOARDS).map(([a, b]) => [a, b[0]]) }),
  x: f('Kart X', 60, { showIf: ['board', 'custom'] }),
  y: f('Kart Y', 40, { showIf: ['board', 'custom'] }),
  o: f('Delik kenar payı', 3.5, { showIf: ['board', 'custom'] }),
};
export default {
  board: {
    name: 'Kart tablası',
    group: E,
    search: 'arduino raspberry pi esp32 devre altlık',
    fields: { ...boardField, t: f('Taban', 2.4), h: f('Ayak yüksekliği', 5), v: f('Vida deliği', 2.5) },
    make: (k, p) => {
      all(p, 't h v');
      const [X, Y, d] = boardInfo(p);
      positive(X, 'Kart X');
      positive(Y, 'Kart Y');
      return subtract(
        k,
        union(k, [
          roundedBox(k, X + 6, Y + 6, 3, p.t),
          ...d.map(([x, y]) => cylinderAt(k, p.v / 2 + 1.8, p.h + p.t, x - X / 2, y - Y / 2)),
        ]),
        d.map(([x, y]) => cylinderAt(k, p.v / 2, p.h + p.t, x - X / 2, y - Y / 2, 1)),
      );
    },
  },
  boardBox: {
    name: 'Kart kutusu',
    group: KI,
    search: 'arduino raspberry pi esp32 kasa muhafaza',
    fields: {
      ...boardField,
      h: f('İç yükseklik', 26),
      wall: f('Duvar', 2),
      g: f('Kart çevresi boşluk', 2.5),
      usb: f('Kablo açıklığı', true),
      air: f('Havalandırma', true),
    },
    make: (k, p) => {
      all(p, 'h wall');
      const [X, Y, d] = boardInfo(p);
      positive(X, 'Kart X');
      positive(Y, 'Kart Y');
      const ix = X + 2 * p.g,
        iy = Y + 2 * p.g,
        e = p.wall,
        W = ix + 2 * e,
        D = iy + 2 * e,
        kn = [];
      if (p.usb) kn.push(block(k, 4 * e, iy - 10, p.h - 6, -W / 2, 0, e + 6));
      if (p.air)
        for (let x = -ix / 2 + 10; x <= ix / 2 - 10; x += 5)
          kn.push(block(k, 2, D + 4, p.h * 0.4, x, 0, e + p.h * 0.4));
      const body = subtract(
        k,
        union(k, [
          subtract(k, roundedBox(k, W, D, 3, p.h + e), roundedBox(k, ix, iy, 1, p.h + 9, 0, 0, e)),
          ...d.map(([x, y]) => cylinderAt(k, 3, 4 + e, x - X / 2, y - Y / 2)),
        ]),
        [...kn, ...d.map(([x, y]) => cylinderAt(k, 1.25, 9, x - X / 2, y - Y / 2, 1))],
      );
      const lid = union(k, [
          roundedBox(k, W, D, 3, e),
          subtract(k, roundedBox(k, ix - 0.3, iy - 0.3, 1, 4 + e), roundedBox(k, ix - 3.3, iy - 3.3, 1, 9, 0, 0, e)),
        ]),
        dl = [];
      if (p.air) for (let x = -ix / 4; x <= ix / 4 + 0.01; x += 5) dl.push(roundedBox(k, 2, iy * 0.5, 1, 9, x, 0, -1));
      return union(k, [
        translated(k, body, 0, -D / 2 - 3, 0),
        translated(k, dl.length ? subtract(k, lid, dl) : lid, 0, D / 2 + 3, 0),
      ]);
    },
  },
  dinRailClip: {
    name: 'DIN ray klipsi',
    group: KI,
    search: 'pano 35mm ray montaj plc',
    len: [0, 0, 'w'],
    fields: { w: f('Genişlik', 15), m: f('Bağlantı vidası (M)', 4, M), t: f('Sırt kalınlığı', 6) },
    make: (k, p) => {
      all(p, 'w t');
      if (p.t < 4) throw new Error('Sırt en az 4 mm olmalı');
      const t = p.t,
        H = 35.4,
        c = union2(k, [
          rectSection(k, -7, 0, H + 7, t),
          rectSection(k, -7, 0, 6.9, t + 5.5),
          polygonSection(k, [
            [-0.2, t + 1.5],
            [2.8, t + 1.9],
            [2.8, t + 3.2],
            [-0.2, t + 5.5],
          ]),
          rectSection(k, H + 2, 0, 2.4, t + 6),
          rectSection(k, H - 0.1, 0, 4.5, 2.4),
          polygonSection(k, [
            [H + 2.1, t + 1.6],
            [H - 1.4, t + 2],
            [H - 1.4, t + 2.6],
            [H + 2.1, t + 6],
          ]),
          rectSection(k, H + 4.3, t + 3, 5, 3),
        ]);
      const g = translated(k, extrudeAt(k, subtract2(k, c, rectSection(k, H, 2.4, 2, t - 1)), p.w), -H / 2, -t / 2, 0),
        v = k.trash(k.trash(cylinderAt(k, p.m / 2 + 0.2, 40).rotate([90, 0, 0])).translate([0, 20, p.w / 2]));
      return subtract(k, g, [translated(k, v, -9, 0, 0), translated(k, v, 9, 0, 0)]);
    },
  },
  buttonBox: {
    name: 'Buton kutusu',
    group: KI,
    search: '22mm pano start stop acil durdurma',
    fields: {
      n: f('Buton sayısı', 2, { whole: true }),
      d: f('Delik çapı', 22.3),
      a: f('Buton aralığı', 40),
      h: f('Derinlik', 50),
      wall: f('Duvar', 2.5),
    },
    make: (k, p) => {
      all(p, 'd a h wall');
      const n = Math.round(p.n);
      if (n < 1 || n > 6) throw new Error('Buton sayısı 1 ile 6 arasında olmalı');
      if (p.a < p.d + 6) throw new Error('Buton aralığı küçük');
      const L = n * p.a + 14,
        W = Math.max(p.d + 28, 50),
        e = p.wall,
        kx = L / 2 - 5,
        ky = W / 2 - 5,
        ko = [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([a, b]) => [a * kx, b * ky]);
      const g = subtract(
        k,
        union(k, [
          subtract(k, roundedBox(k, L, W, 4, p.h + e), roundedBox(k, L - 2 * e, W - 2 * e, 2, p.h + 9, 0, 0, e)),
          ...ko.map(([x, y]) => k.trash(cylinderAt(k, 5, p.h + e, x, y).intersect(roundedBox(k, L, W, 4, p.h + e)))),
        ]),
        [
          ...Array.from({ length: n }, (_, i) => cylinderAt(k, p.d / 2, 20, (i - (n - 1) / 2) * p.a, 0, -1)),
          ...ko.map(([x, y]) => cylinderAt(k, 1.4, 14, x, y, p.h + e - 13)),
        ],
      );
      const kp = subtract(
        k,
        roundedBox(k, L, W, 4, e),
        ko.map(([x, y]) => cylinderAt(k, 1.8, 20, x, y, -1)),
      );
      return union(k, [translated(k, g, 0, -W / 2 - 3, 0), translated(k, kp, 0, W / 2 + 3, 0)]);
    },
  },
  sensorBracket: {
    name: 'Sensör braketi',
    group: E,
    search: 'proximity endüktif M12 M18 M30 fotosel',
    len: [0, 0, 'h'],
    fields: {
      d: f('Sensör', '18', {
        options: [
          ['8', 'M8'],
          ['12', 'M12'],
          ['18', 'M18'],
          ['30', 'M30'],
        ],
      }),
      h: f('Yükseklik', 45),
      t: f('Kalınlık', 5),
      m: f('Taban vidası (M)', 5, M),
    },
    make: (k, p) => {
      all(p, 'h t');
      const w = +p.d + 16,
        l = 34,
        t = p.t,
        d = +p.d;
      if (p.h < d + t + 8) throw new Error('Yükseklik sensöre göre az');
      const s = Math.min(l - t, p.h * 0.35),
        u = y =>
          translated(
            k,
            sideExtrude(
              k,
              polygonSection(k, [
                [t - 0.01, t - 0.01],
                [t + s, t - 0.01],
                [t - 0.01, t + s],
              ]),
              3,
            ),
            0,
            y,
            0,
          );
      return translated(
        k,
        subtract(k, union(k, [block(k, l, w, t, l / 2), block(k, t, w, p.h, t / 2), u(w / 2 - 1.5), u(-w / 2 + 1.5)]), [
          teardropRodX(k, d / 2 + 0.25, 40, 0, 0, p.h - d / 2 - 6),
          extrudeAt(
            k,
            k.trash(
              k.C.hull([circleSection(k, p.m / 2 + 0.25, t + p.m + 1), circleSection(k, p.m / 2 + 0.25, l - p.m - 1)]),
            ),
            30,
            0,
            0,
            -1,
          ),
        ]),
        -l / 2,
        0,
        0,
      );
    },
  },
  lcdBezel: {
    name: 'LCD 16×2 çerçevesi',
    group: E,
    search: 'ekran gösterge 1602',
    fields: { t: f('Kalınlık', 3), k: f('Kenar', 6) },
    make: (k, p) => {
      all(p, 't k');
      return subtract(k, roundedBox(k, 80 + 2 * p.k, 36 + 2 * p.k, 4, p.t), [
        k.trash(k.M.hull([block(k, 72, 25, 0.1, 0, 0, -0.1), block(k, 72 + 2 * p.t, 25 + 2 * p.t, 0.1, 0, 0, p.t)])),
        ...[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([a, b]) => cylinderAt(k, 1.7, 20, a * 37.5, b * 15.5, -1)),
      ]);
    },
  },
  batteryHolder: {
    name: 'Pil yuvası',
    group: E,
    search: '18650 AA AAA batarya tutucu',
    fields: {
      kind: f('Pil', '18650', {
        options: [
          ['18650', '18650'],
          ['21700', '21700'],
          ['aa', 'AA'],
          ['aaa', 'AAA'],
        ],
      }),
      n: f('Adet', 2, { whole: true }),
      h: f('Yükseklik', 14),
      wall: f('Duvar', 2),
    },
    make: (k, p) => {
      all(p, 'h wall');
      const [d, L] = { 18650: [18.6, 65.5], 21700: [21.6, 70.5], aa: [14.6, 50.5], aaa: [10.8, 44.8] }[p.kind],
        n = Math.round(p.n);
      if (n < 1 || n > 12) throw new Error('Adet 1 ile 12 arasında olmalı');
      const b = d + p.wall,
        X = n * b + p.wall,
        ly = L + 8;
      return subtract(
        k,
        roundedBox(k, X, ly + 2 * p.wall, 2, p.h),
        Array.from({ length: n }, (_, i) => {
          const x = (i - (n - 1) / 2) * b;
          return union(k, [
            rodY(k, d / 2, L + 1, x, 0, p.wall + d / 2),
            block(k, d, L + 1, 60, x, 0, p.wall + d / 2),
            block(k, d * 0.7, ly, 60, x, 0, p.wall + 1),
          ]);
        }),
      );
    },
  },
  cableDuct: {
    name: 'Kablo kanalı',
    group: E,
    search: 'pano kapaklı oluk',
    len: ['w', 'l', 'h'],
    fields: {
      w: f('Genişlik', 25),
      h: f('Yükseklik', 20),
      l: f('Boy', 80),
      wall: f('Et', 1.6),
      sideSlots: f('Yan yarıklar', true),
    },
    make: (k, p) => {
      all(p, 'w h l wall');
      const { w, h, l, wall } = p;
      if (w < 6 * wall || h < 6 * wall) throw new Error('Kanal ete göre küçük');
      let g = sideExtrude(
        k,
        subtract2(k, rectSection(k, -w / 2, 0, w, h), rectSection(k, -w / 2 + wall, wall, w - 2 * wall, h)),
        l,
      );
      if (p.sideSlots) {
        const s = [];
        for (let y = -l / 2 + 6; y <= l / 2 - 6; y += 8) s.push(block(k, w + 4, 4, h, 0, y, h * 0.35));
        if (s.length) g = subtract(k, g, s);
      }
      const c = union2(k, [
        rectSection(k, -w / 2 - wall - 0.3, 0, w + 2 * wall + 0.6, wall),
        rectSection(k, -w / 2 - wall - 0.3, 0, wall, wall + 5),
        rectSection(k, w / 2 + 0.3, 0, wall, wall + 5),
      ]);
      return union(k, [translated(k, g, -w / 2 - 3, 0, 0), translated(k, sideExtrude(k, c, l), w / 2 + 5, 0, 0)]);
    },
  },
  cableClip: {
    name: 'Kablo klipsi',
    group: E,
    search: 'duvar kablo tutucu',
    len: [0, 'w', 0],
    fields: { d: f('Kablo çapı', 7), w: f('Genişlik', 10), m: f('Vida (M)', 3, M), wall: f('Et', 2.4) },
    make: (k, p) => {
      all(p, 'd w wall');
      const r = p.d / 2 + 0.2,
        R = r + p.wall,
        kl = p.m * 2 + 6;
      const c = subtract2(
        k,
        union2(k, [circleSection(k, R, 0, r), rectSection(k, -R, 0, 2 * R, r), rectSection(k, 0, 0, R + kl, p.wall)]),
        [circleSection(k, r, 0, r), rectSection(k, -r, -9, 2 * r, r + 9), rectSection(k, -99, -99, 198, 99)],
      );
      return subtract(k, sideExtrude(k, c, p.w), cylinderAt(k, p.m / 2 + 0.2, 20, R + kl / 2, 0, -1));
    },
  },
  cableComb: {
    name: 'Kablo tarağı',
    group: E,
    search: 'düzenleyici masa kablo',
    fields: {
      n: f('Kablo sayısı', 5, { whole: true }),
      d: f('Kablo çapı', 5),
      w: f('Genişlik', 16),
      wall: f('Ara duvar', 4),
    },
    make: (k, p) => {
      all(p, 'd w wall');
      const n = Math.round(p.n);
      if (n < 1 || n > 24) throw new Error('Kablo sayısı 1 ile 24 arasında olmalı');
      const b = p.d + p.wall,
        L = n * b + p.wall,
        h = p.d + 5;
      return sideExtrude(
        k,
        subtract2(
          k,
          rectSection(k, -L / 2, 0, L, h),
          Array.from({ length: n }, (_, i) => {
            const x = (i - (n - 1) / 2) * b;
            return union2(k, [
              circleSection(k, p.d / 2 + 0.1, x, h - p.d / 2 - 1),
              rectSection(k, x - p.d * 0.36, h - p.d / 2, p.d * 0.72, p.d),
            ]);
          }),
        ),
        p.w,
      );
    },
  },
  fanGrill: {
    name: 'Fan ızgarası',
    group: E,
    search: 'koruma soğutma',
    fields: {
      b: f('Fan', '80', {
        options: [
          ['40', '40 mm'],
          ['60', '60 mm'],
          ['80', '80 mm'],
          ['120', '120 mm'],
        ],
      }),
      t: f('Kalınlık', 2.4),
      c: f('Çubuk', 2),
    },
    make: (k, p) => {
      all(p, 't c');
      const b = +p.b,
        [a, d, v] = { 40: [32, 38, 3.4], 60: [50, 58, 4.4], 80: [71.5, 77, 4.4], 120: [105, 115, 4.4] }[b],
        h = [];
      for (let r = 8; r < d / 2; r += 7) h.push(subtract2(k, circleSection(k, r), circleSection(k, r - p.c)));
      h.push(rectSection(k, -d / 2 - 0.5, -p.c / 2, d + 1, p.c), rectSection(k, -p.c / 2, -d / 2 - 0.5, p.c, d + 1));
      return extrudeAt(
        k,
        union2(k, [
          subtract2(k, A.roundedSection(k, b, b, 4), [
            circleSection(k, d / 2),
            ...[
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
            ].map(([x, y]) => circleSection(k, v / 2, (x * a) / 2, (y * a) / 2)),
          ]),
          ...h,
        ]),
        p.t,
      );
    },
  },
  label: {
    name: 'Pano etiketi',
    group: E,
    search: 'yazı isim levha tabela',
    fields: {
      caption: f('Metin', 'POMPA 1', { caption: true }),
      kind: f('Yazı tipi', 'poppins', { type: 'kind' }),
      x: f('Genişlik', 70),
      y: f('Yükseklik', 22),
      t: f('Kalınlık', 2),
      h: f('Harf boyu', 9),
      z: f('Harf kabartması', 0.8),
      dl: f('Vida delikleri', true),
    },
    make: (k, p) => {
      all(p, 'x y t h z');
      const c = k.text(p.caption, p.kind, p.h),
        b = c.bounds();
      if (b.max[0] - b.min[0] > p.x - (p.dl ? 16 : 4)) throw new Error('Yazı levhaya sığmıyor, harf boyunu küçült');
      const g = union(k, [
        roundedBox(k, p.x, p.y, 2.5, p.t),
        extrudeAt(k, c, p.z + 0.01, 0, -(b.min[1] + b.max[1]) / 2, p.t - 0.01),
      ]);
      return p.dl
        ? subtract(
            k,
            g,
            [-1, 1].map(s => cylinderAt(k, 1.7, 20, s * (p.x / 2 - 4.5), 0, -1)),
          )
        : g;
    },
  },
};
