// Drone parçaları. Gövde, kol ve plakalar aynı delik düzenini kullanır; 3, 5 ve 7 inç için hazır ölçü seçilir.
import { f, positive } from './primitives.js';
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
  rodY,
  roundedBox,
  roundedSection,
} = A;
const D = 'Drone',
  fail = s => {
    throw new Error(s);
  },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü')),
  slot = (k, r, a, b) => k.trash(k.C.hull([circleSection(k, r, ...a), circleSection(k, r, ...b)])),
  KS = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ],
  square = (k, a, r) => KS.map(([x, y]) => circleSection(k, r, (x * a) / 2, (y * a) / 2));
const CLASSES = f('Pervane', '5', {
    options: [
      ['3', '3 inç'],
      ['5', '5 inç'],
      ['7', '7 inç'],
    ],
  }),
  DIN = { 3: 145, 5: 225, 7: 330 },
  INCH = { 3: 76.2, 5: 127, 7: 177.8 },
  MOTORS = { 3: [12, 2.3, 12], 5: [16, 3.4, 14.5], 7: [19, 3.4, 17] }; // motor delik aralığı, delik, tabla yarıçapı
const ARM = [13, 15.25 * Math.SQRT2, 30],
  COLUMN = [
    [21, 38],
    [-21, 38],
    [-21, -38],
    [21, -38],
  ]; // kol delikleri merkezden, üst plaka direkleri
const batteryHolder = k =>
  [-1, 1].flatMap(s => [-1, 1].map(q => k.trash(roundedSection(k, 3, 22, 1.4).translate([s * 13, q * 26]))));
export default {
  droneBottomPlate: {
    name: 'Drone alt plakası',
    group: D,
    search: 'fpv gövde frame karkas quadcopter',
    fields: { x: f('En', 56), y: f('Boy', 92), t: f('Kalınlık', 3) },
    make: (k, p) => {
      all(p, 'x y t');
      if (p.x < 52 || p.y < 86) fail('Plaka kollara göre küçük. En az 52 × 86 mm olmalı');
      const q = Math.SQRT1_2;
      return extrudeAt(
        k,
        subtract2(k, roundedSection(k, p.x, p.y, 9), [
          ...KS.flatMap(([a, b]) => ARM.map(r => circleSection(k, 1.7, a * r * q, b * r * q))),
          ...COLUMN.map(c => circleSection(k, 1.7, ...c)),
          circleSection(k, 5),
          slot(k, 4, [-7, 34], [7, 34]),
          slot(k, 4, [-7, -34], [7, -34]),
        ]),
        p.t,
      );
    },
  },
  droneTopPlate: {
    name: 'Drone üst plakası',
    group: D,
    search: 'fpv gövde frame pil',
    fields: { x: f('En', 52), y: f('Boy', 92), t: f('Kalınlık', 2.5) },
    make: (k, p) => {
      all(p, 'x y t');
      if (p.x < 50 || p.y < 86) fail('Plaka direklere göre küçük. En az 50 × 86 mm olmalı');
      return extrudeAt(
        k,
        subtract2(k, roundedSection(k, p.x, p.y, 9), [
          ...COLUMN.map(c => circleSection(k, 1.7, ...c)),
          ...batteryHolder(k),
          slot(k, 5.5, [0, -14], [0, 14]),
          slot(k, 3, [-6, 39], [6, 39]),
          slot(k, 3, [-6, -39], [6, -39]),
        ]),
        p.t,
      );
    },
  },
  droneArm: {
    name: 'Drone kolu',
    group: D,
    search: 'fpv arm motor kolu',
    fields: { s: CLASSES, w: f('Kol genişliği', 16), t: f('Kalınlık', 6) },
    make: (k, p) => {
      all(p, 'w t');
      const L = DIN[p.s] / 2,
        [a, d, R] = MOTORS[p.s],
        w = p.w / 2;
      if (p.w < 10 || p.w > 24) fail('Kol genişliği 10 ile 24 mm arasında olmalı');
      return translated(
        k,
        extrudeAt(
          k,
          subtract2(
            k,
            union2(k, [
              polygonSection(k, [
                [0.25, 0],
                [w + 0.25, -w],
                [L, -w],
                [L, w],
                [w + 0.25, w],
              ]),
              circleSection(k, R, L),
            ]),
            [
              ...ARM.map(r => circleSection(k, 1.7, r)),
              ...[45, 135, 225, 315].map(g => {
                const c = Math.cos((g * Math.PI) / 180),
                  q = Math.sin((g * Math.PI) / 180),
                  r = a / 2;
                return slot(k, d / 2, [L + c * (r - 0.8), q * (r - 0.8)], [L + c * (r + 0.4), q * (r + 0.4)]);
              }),
              circleSection(k, p.s === '3' ? 2.8 : 4, L),
              ...(L > 75 ? [slot(k, w * 0.36, [42, 0], [L - R - 9, 0])] : []),
            ],
          ),
          p.t,
        ),
        -L / 2,
        0,
        0,
      );
    },
  },
  flightAdapter: {
    name: 'Uçuş kartı adaptörü',
    group: D,
    search: 'flight controller 30.5 20 delik',
    fields: {
      a: f('Dış delik aralığı', 30.5),
      b: f('İç delik aralığı', 20),
      t: f('Kalınlık', 2.5),
      da: f('Dış delik', 3.3),
      db: f('İç delik', 2.2),
    },
    make: (k, p) => {
      all(p, 'a b t da db');
      if (p.a < p.b + (p.da + p.db) * 0.75 + 2) fail('Dış delikler içtekilere çok yakın');
      return extrudeAt(
        k,
        subtract2(k, roundedSection(k, p.a + p.da + 5, p.a + p.da + 5, 4), [
          ...square(k, p.a, p.da / 2),
          ...square(k, p.b, p.db / 2),
          circleSection(k, Math.max(1, p.b / 2 - p.db - 0.5)),
        ]),
        p.t,
      );
    },
  },
  motorGuard: {
    name: 'Motor koruması',
    group: D,
    search: 'fpv tampon bumper tpu',
    fields: { s: CLASSES, md: f('Motor çapı', 28), h: f('Yükseklik', 9), wall: f('Duvar', 2.4), t: f('Taban', 1.6) },
    make: (k, p) => {
      all(p, 'md h wall t');
      const [a, d] = MOTORS[p.s],
        r = p.md / 2 + 0.8,
        R = r + p.wall;
      if (r < a / 2 + 2) fail('Motor çapı vida aralığına göre küçük');
      const cut = polygonSection(k, [
        [0, 0],
        [-3 * R, 2.2 * R],
        [-3 * R, -2.2 * R],
      ]);
      return union(k, [
        extrudeAt(
          k,
          subtract2(k, union2(k, [circleSection(k, R), rectSection(k, -a / 2 - 4, -a / 2 - 3, a / 2 + 4, a + 6)]), [
            circleSection(k, p.s === '3' ? 3 : 4.2),
            ...[45, 135, 225, 315].map(g =>
              circleSection(
                k,
                d / 2 + 0.1,
                (a / 2) * Math.cos((g * Math.PI) / 180),
                (a / 2) * Math.sin((g * Math.PI) / 180),
              ),
            ),
            k.trash(k.trash(subtract2(k, circleSection(k, R + 1), circleSection(k, a / 2 + 4)).intersect(cut))),
          ]),
          p.t,
        ),
        extrudeAt(k, subtract2(k, circleSection(k, R), [circleSection(k, r), cut]), p.h),
      ]);
    },
  },
  propGuard: {
    name: 'Pervane koruma halkası',
    group: D,
    search: 'prop guard kafes',
    fields: {
      s: f('Pervane', '3', { options: CLASSES.options }),
      allowance: f('Uç payı', 4),
      h: f('Halka yüksekliği', 10),
      wall: f('Duvar', 1.8),
    },
    make: (k, p) => {
      all(p, 'allowance h wall');
      const r = INCH[p.s] / 2 + p.allowance,
        [a, d, R] = MOTORS[p.s],
        ko = [90, 210, 330].map(g => {
          const c = Math.cos((g * Math.PI) / 180),
            q = Math.sin((g * Math.PI) / 180);
          return slot(k, 2.6, [c * R * 0.7, q * R * 0.7], [c * (r + p.wall / 2), q * (r + p.wall / 2)]);
        });
      return union(k, [
        extrudeAt(k, subtract2(k, circleSection(k, r + p.wall), circleSection(k, r)), p.h),
        extrudeAt(
          k,
          subtract2(
            k,
            union2(k, [k.trash(union2(k, ko).intersect(circleSection(k, r + p.wall))), circleSection(k, R)]),
            [
              circleSection(k, p.s === '3' ? 3 : 4.2),
              ...[45, 135, 225, 315].map(g =>
                circleSection(
                  k,
                  d / 2 + 0.1,
                  (a / 2) * Math.cos((g * Math.PI) / 180),
                  (a / 2) * Math.sin((g * Math.PI) / 180),
                ),
              ),
            ],
          ),
          2.4,
        ),
      ]);
    },
  },
  fpvCameraCheek: {
    name: 'FPV kamera yanağı',
    group: D,
    search: 'kamera tutucu açı',
    fields: {
      h: f('Yükseklik', 28),
      l: f('Boy', 26),
      t: f('Kalınlık', 2.5),
      kv: f('Kamera vidası', 2.2),
      angle: f('En büyük açı', 45),
    },
    make: (k, p) => {
      all(p, 'h l t kv angle');
      if (p.angle > 80) fail('Açı en çok 80 derece olmalı');
      if (p.h < 18 || p.l < 18) fail('Yanak çok küçük');
      const m = [6, p.h * 0.55],
        R = Math.min(p.l - 11, p.h * 0.4),
        spring = Array.from({ length: 13 }, (_, i) => {
          const a = ((i / 12) * p.angle * Math.PI) / 180;
          return circleSection(k, p.kv / 2, m[0] + R * Math.cos(a), m[1] + R * Math.sin(a) - R * 0.3);
        });
      const c = subtract2(k, roundedSection(k, p.l, p.h, 4).translate([p.l / 2, p.h / 2]), [
        circleSection(k, p.kv / 2, ...m),
        ...spring.slice(1).map((b, i) => k.trash(k.C.hull([spring[i], b]))),
      ]);
      k.trash(c);
      return translated(
        k,
        union(k, [
          extrudeAt(k, c, p.t),
          subtract(k, block(k, p.l - 6, 6, 9, p.l / 2, 3), rodY(k, 1.25, 9, p.l / 2, 0, 5.4)),
        ]),
        -p.l / 2,
        -p.h / 2,
        0,
      );
    },
  },
  actionCameraMount: {
    name: 'Aksiyon kamerası yatağı',
    group: D,
    search: 'gopro açılı takoz kayış',
    fields: { x: f('Kamera eni', 60), l: f('Boy', 38), a: f('Açı', 25), kw: f('Kayış genişliği', 20) },
    make: (k, p) => {
      all(p, 'x l a kw');
      if (p.a > 50) fail('Açı en çok 50 derece olmalı');
      if (p.x < p.kw + 12 || p.x < 20 || p.l < 20) fail('Yatak kayışa göre küçük');
      const y = Math.tan((p.a * Math.PI) / 180) * p.l,
        c = polygonSection(k, [
          [-p.l / 2, 0],
          [p.l / 2, 0],
          [p.l / 2, 6 + y],
          [-p.l / 2, 6],
        ]),
        g = translated(k, sideExtrude(k, c, p.x), 0, 0, 0),
        dg = polygonSection(k, [
          [p.l / 2 - 4, 5 + y],
          [p.l / 2, 5 + y],
          [p.l / 2, 14 + y],
          [p.l / 2 - 4, 14 + y],
        ]);
      return subtract(
        k,
        union(k, [
          g,
          sideExtrude(k, dg, p.x),
          ...[-1, 1].map(s =>
            translated(
              k,
              sideExtrude(
                k,
                polygonSection(k, [
                  [-p.l / 2, 5],
                  [p.l / 2, 5 + y],
                  [p.l / 2, 12 + y],
                  [-p.l / 2, 12],
                ]),
                2.4,
              ),
              0,
              s * (p.x / 2 - 1.2),
              0,
            ),
          ),
        ]),
        [
          ...[-1, 1].map(s => roundedBox(k, 3.4, p.kw + 0.6, 1, 99, s * (p.l / 2 - 6), 0, -1)),
          ...[-1, 1].map(s => cylinderAt(k, 1.7, 99, 0, s * (p.kw / 2 + 4), -1)),
        ],
      );
    },
  },
  lipoTray: {
    name: 'LiPo pil tablası',
    group: D,
    search: 'batarya kayış tepsi',
    fields: { x: f('Pil eni', 35), y: f('Pil boyu', 76), t: f('Taban', 2.5), h: f('Kenar yüksekliği', 6) },
    make: (k, p) => {
      all(p, 'x y t h');
      if (p.x < 26 || p.y < 50) fail('Pil ölçüsü çok küçük');
      const X = p.x + 4.4,
        Y = p.y + 4.4;
      return subtract(
        k,
        union(k, [
          roundedBox(k, X, Y, 4, p.t),
          subtract(k, roundedBox(k, X, Y, 4, p.t + p.h), [
            roundedBox(k, X - 4, Y - 4, 2.5, 99, 0, 0, p.t),
            block(k, 99, Y - 30, 99, 0, 0, p.t),
            block(k, X - 20, 999, 99, 0, 0, p.t),
          ]),
        ]),
        [
          ...KS.map(([a, b]) => cylinderAt(k, 1.7, 99, a * 8, b * 15, -1)),
          ...[-1, 1].map(s => roundedBox(k, 3, 22, 1.4, 99, s * (X / 2 - 4), 0, -1)),
        ],
      );
    },
  },
  antennaTail: {
    name: 'Anten kuyruğu',
    group: D,
    search: 'v anten elrs crossfire tüp',
    fields: {
      d: f('Anten tüpü çapı', 3.2),
      angle: f('Tüpler arası açı', 90),
      l: f('Tüp yuvası boyu', 22),
      t: f('Kalınlık', 7),
    },
    make: (k, p) => {
      all(p, 'd angle l t');
      if (p.angle < 40 || p.angle > 150) fail('Açı 40 ile 150 derece arasında olmalı');
      if (p.t < p.d + 2.5) fail('Kalınlık tüpe göre az');
      const R = p.d / 2 + 2,
        a = ((p.angle / 2) * Math.PI) / 180,
        u = s => [s * Math.sin(a) * p.l, 8 + Math.cos(a) * p.l];
      const direction = s =>
        k.trash(
          k
            .trash(
              k.trash(k.M.cylinder(p.l + 20, p.d / 2 + 0.1, p.d / 2 + 0.1, 24)).rotate([-90, 0, (-s * p.angle) / 2]),
            )
            .translate([s * Math.sin(a) * 7, 8 + Math.cos(a) * 7, p.t / 2]),
        );
      return subtract(
        k,
        extrudeAt(
          k,
          union2(k, [
            k.trash(roundedSection(k, 42, 12, 4).translate([0, 0])),
            slot(k, R, [0, 6], u(1)),
            slot(k, R, [0, 6], u(-1)),
          ]),
          p.t,
        ),
        [direction(1), direction(-1), ...[-1, 1].map(s => cylinderAt(k, 1.7, 99, s * 16, 0, -1))],
      );
    },
  },
  gpsMast: {
    name: 'GPS direği',
    group: D,
    search: 'm8n bn220 modül yükseltici',
    fields: { x: f('Modül eni', 25), h: f('Yükseklik', 35), wall: f('Duvar', 2) },
    make: (k, p) => {
      all(p, 'x h wall');
      const a = p.x / 2 + 0.3 + p.wall;
      const tr = p.h - 1.2 * (a - 4.5);
      if (p.x < 12 || tr < 5) fail('Direk modüle göre kısa');
      return subtract(
        k,
        union(k, [
          roundedBox(k, 32, 18, 4, 3),
          cylinderAt(k, 5, p.h),
          k.trash(k.M.hull([roundedBox(k, 9, 9, 2, 0.2, 0, 0, tr), roundedBox(k, 2 * a, 2 * a, 3, 0.2, 0, 0, p.h)])),
          roundedBox(k, 2 * a, 2 * a, 3, 7, 0, 0, p.h),
        ]),
        [
          roundedBox(k, p.x + 0.6, p.x + 0.6, 1, 99, 0, 0, p.h + 2),
          roundedBox(k, 6, 99, 1, 99, 0, 50, p.h + 2),
          ...[-1, 1].map(s => cylinderAt(k, 1.7, 9, s * 11.5, 0, -1)),
        ],
      );
    },
  },
  droneSkid: {
    name: 'Drone iniş ayağı',
    group: D,
    search: 'landing gear ayak',
    fields: { h: f('Yükseklik', 24), l: f('Boy', 56), w: f('Genişlik', 9), wall: f('Et', 3) },
    make: (k, p) => {
      all(p, 'h l w wall');
      const { h, l, wall: e } = p;
      if (h < 4 * e || l < 34) fail('Ayak ete göre küçük');
      const outer = polygonSection(k, [
          [-l / 2, 0],
          [l / 2, 0],
          [l / 2 - h * 0.5, h],
          [-l / 2 + h * 0.5, h],
        ]),
        inner = polygonSection(k, [
          [-l / 2 + e * 1.8, e],
          [l / 2 - e * 1.8, e],
          [l / 2 - h * 0.5 - e * 0.8, h - e],
          [-l / 2 + h * 0.5 + e * 0.8, h - e],
        ]);
      return subtract(
        k,
        extrudeAt(k, subtract2(k, outer, inner), p.w),
        [-1, 1].map(s =>
          translated(k, rodY(k, 1.7, 3 * e, 0, 0, 0), s * Math.min(8, l / 2 - h * 0.5 - 4), h - e / 2, p.w / 2),
        ),
      );
    },
  },
};
