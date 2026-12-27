// Robot, RC ve atölye parçaları. Tutucu çeneleriyle gövdesi, uzuvla çatalı aynı ölçülerle birbirine uyar.
import { f, positive, TAU, gearProfile } from './primitives.js';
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
  rotated,
  rodX,
  rodY,
  teardropRodX,
  aroundCircle,
  roundedBox,
  roundedSection,
  countersink,
} = A;
const R = 'Robot ve RC',
  W = 'Ev ve atölye',
  E = 'Elektronik',
  fail = s => {
    throw new Error(s);
  },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü')),
  number = (v, a, b, name) => {
    const n = Math.round(v);
    if (n < a || n > b) fail(`${name} ${a} ile ${b} arasında olmalı`);
    return n;
  },
  slot = (k, r, a, b) => k.trash(k.C.hull([circleSection(k, r, ...a), circleSection(k, r, ...b)])),
  KS = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ],
  place = (k, c, x, y, a = 0) => k.trash(k.trash(c.rotate(a)).translate([x, y]));
// Servo gövdesi: en, boy, kulak vidası aralığı, mil kaçıklığı, kulak deliği
const SERVO = { sg90: ['SG90, MG90S', 23.2, 12.6, 28, 5.9, 2.2], mg996: ['MG995, MG996R', 41, 20.4, 49.5, 10.2, 4.3] };
export default {
  robotChassis: {
    name: 'Robot şasisi',
    group: R,
    search: 'araba 2wd 4wd arduino araç taban',
    fields: {
      x: f('Boy', 160),
      y: f('En', 110),
      t: f('Kalınlık', 3),
      a: f('Delik adımı', 10),
      tk: f('Teker boşluğu', true),
    },
    make: (k, p) => {
      all(p, 'x y t a');
      if (p.x < 90 || p.y < 70) fail('Şasi en az 90 × 70 mm olmalı');
      if (p.a < 6) fail('Delik adımı en az 6 mm olmalı');
      const l = [],
        tx = -p.x / 4,
        nx = Math.floor((p.x / 2 - 7) / p.a),
        ny = Math.floor((p.y / 2 - 9) / p.a),
        filled = (x, y) => p.tk && Math.abs(x - tx) < 36 && Math.abs(y) > p.y / 2 - 20;
      for (let i = -nx; i <= nx; i++)
        for (let j = -ny; j <= ny; j++) if (!filled(i * p.a, j * p.a)) l.push(circleSection(k, 1.65, i * p.a, j * p.a));
      const wheel = p.tk ? [-1, 1].map(s => place(k, roundedSection(k, 70, 32, 3), tx, s * (p.y / 2 + 1))) : [];
      return extrudeAt(k, subtract2(k, roundedSection(k, p.x, p.y, 10), [...l, ...wheel]), p.t);
    },
  },
  ttMotorMount: {
    name: 'TT motor braketi',
    group: R,
    search: 'sarı motor redüktörlü araba',
    fields: { t: f('Kalınlık', 4), l: f('Taban boyu', 34), h: f('Mil yüksekliği', 16) },
    make: (k, p) => {
      all(p, 't l h');
      if (p.h < 13) fail('Mil yüksekliği en az 13 mm olmalı, motor tabana değer');
      if (p.l < 26) fail('Taban boyu en az 26 mm olmalı');
      const t = p.t,
        H = p.h + 11.5,
        y0 = 12,
        u = x =>
          translated(
            k,
            rotated(
              k,
              extrudeAt(
                k,
                polygonSection(k, [
                  [t - 0.01, t - 0.01],
                  [t + 9, t - 0.01],
                  [t - 0.01, t + 9],
                ]),
                2.4,
              ),
              90,
              0,
              0,
            ),
            x,
            0,
            0,
          ),
        L = translated(k, sideExtrude(k, rectSection(k, 0, 0, t, H), p.l), 0, 0, 0);
      return translated(
        k,
        subtract(
          k,
          union(k, [
            L,
            translated(k, block(k, 22, p.l, t), 11, 0, 0),
            translated(k, u(0), 0, -p.l / 2 + 2.4, 0),
            translated(k, u(0), 0, p.l / 2, 0),
          ]),
          [
            ...[-1, 1].map(s => rodX(k, 1.65, 4 * t, 0, y0 - 5.5, p.h + s * 8.75)),
            teardropRodX(k, 3.6, 4 * t, 0, -5.2, p.h),
            ...[-1, 1].map(s => cylinderAt(k, 1.7, 99, 16, s * (p.l / 2 - 8), -1)),
          ],
        ),
        -11,
        0,
        0,
      );
    },
  },
  n20MotorClamp: {
    name: 'N20 motor kelepçesi',
    group: R,
    search: 'mikro redüktörlü motor',
    fields: { w: f('Motor eni', 12.2), h: f('Motor yüksekliği', 10.2), l: f('Boy', 14), wall: f('Et', 2.4) },
    make: (k, p) => {
      all(p, 'w h l wall');
      const e = p.wall,
        X = p.w + 2 * e,
        kl = 8.5;
      if (p.w < 5 || e > p.w) fail('Motor ölçüsü ete göre küçük');
      return subtract(
        k,
        extrudeAt(
          k,
          subtract2(
            k,
            union2(k, [rectSection(k, -X / 2, 0, X, p.h + e), rectSection(k, -X / 2 - kl, 0, X + 2 * kl, e + 0.6)]),
            rectSection(k, -p.w / 2, -1, p.w, p.h + 1),
          ),
          p.l,
        ),
        [-1, 1].map(s => rodY(k, 1.65, 12, s * (X / 2 + kl / 2), 2, p.l / 2)),
      );
    },
  },
  dShaftHub: {
    name: 'D milli göbek',
    group: R,
    search: 'teker adaptör n20 tt motor hub',
    fields: {
      d: f('Mil çapı', 3),
      dz: f('Düzlük kalınlığı', 2.5),
      D: f('Göbek çapı', 12),
      h: f('Göbek boyu', 12),
      F: f('Flanş çapı', 26),
      v: f('Flanş vida dairesi', 19),
    },
    make: (k, p) => {
      all(p, 'd dz D h F v');
      if (p.dz > p.d) fail('Düzlük kalınlığı mil çapından büyük olamaz');
      if (p.D < p.d + 4 || p.v < p.D + 4 || p.F < p.v + 5) fail('Göbek, vida dairesi ve flanş sırayla büyümeli');
      return subtract(k, union(k, [cylinderAt(k, p.F / 2, 3.2), cylinderAt(k, p.D / 2, p.h)]), [
        extrudeAt(
          k,
          k.trash(
            circleSection(k, p.d / 2 + 0.1).intersect(
              rectSection(k, -p.d, -p.d, 2 * p.d, p.d * 1.5 + (p.dz - p.d) + 0.1),
            ),
          ),
          99,
          0,
          0,
          -1,
        ),
        ...aroundCircle(4, p.v / 2, (x, y) => cylinderAt(k, 1.7, 9, x, y, -1), TAU / 8),
        ...(p.h > 9 ? [translated(k, rodY(k, 1.25, p.D, 0, 0, 0), 0, p.D / 2, p.h - 3.6)] : []),
      ]);
    },
  },
  ballCaster: {
    name: 'Bilyeli serbest teker',
    group: R,
    search: 'caster bilya sarhoş teker',
    fields: { d: f('Bilye çapı', 16), allowance: f('Boşluk', 0.3), h: f('Toplam yükseklik', 22) },
    make: (k, p) => {
      all(p, 'd allowance h');
      const r = p.d / 2 + p.allowance,
        Rr = r + 2.6,
        zm = p.h - p.d * 0.72 + p.d / 2;
      if (p.d < 6 || zm - r < 1.6) fail('Yükseklik bilyeye göre az');
      return subtract(
        k,
        union(k, [
          extrudeAt(
            k,
            k.trash(k.C.hull([circleSection(k, Rr), circleSection(k, 4.5, Rr + 6), circleSection(k, 4.5, -Rr - 6)])),
            3,
          ),
          cylinderAt(k, Rr, p.h - p.d * 0.16),
        ]),
        [
          translated(k, k.trash(k.M.sphere(r, 64)), 0, 0, zm),
          cylinderAt(k, r * 0.6, 99, 0, 0, zm),
          block(k, 3, 4 * Rr, 99, 0, 0, zm - 0.5),
          block(k, 4 * Rr, 3, 99, 0, 0, zm - 0.5),
          ...[-1, 1].map(s => cylinderAt(k, 1.7, 9, s * (Rr + 6), 0, -1)),
        ],
      );
    },
  },
  robotLink: {
    name: 'Robot kolu uzvu',
    group: R,
    search: 'robot kol link eklem',
    fields: {
      l: f('Eksen arası', 100),
      w: f('En', 24),
      t: f('Kalınlık', 6),
      d: f('Mil deliği', 5.2),
      lighten: f('Hafiflet', true),
    },
    make: (k, p) => {
      all(p, 'l w t d');
      const r = p.w / 2;
      if (p.d > p.w - 6) fail('Mil deliği uzva göre büyük');
      if (p.l < p.w) fail('Eksen arası enden kısa olamaz');
      const inner = r * 0.5,
        a = r + inner + 2;
      return extrudeAt(
        k,
        subtract2(k, slot(k, r, [-p.l / 2, 0], [p.l / 2, 0]), [
          circleSection(k, p.d / 2, -p.l / 2),
          circleSection(k, p.d / 2, p.l / 2),
          ...aroundCircle(4, r * 0.66, (x, y) => circleSection(k, 1.05, -p.l / 2 + x, y)),
          ...(p.lighten && p.l > 2 * a + 6 ? [slot(k, inner, [-p.l / 2 + a, 0], [p.l / 2 - a, 0])] : []),
        ]),
        p.t,
      );
    },
  },
  jointFork: {
    name: 'Robot eklem çatalı',
    group: R,
    search: 'robot kol mafsal u braket',
    fields: {
      a: f('Uzuv kalınlığı', 6),
      w: f('En', 24),
      h: f('Eksen yüksekliği', 26),
      t: f('Yanak', 4),
      d: f('Mil deliği', 5.2),
      allowance: f('Boşluk', 0.4),
    },
    make: (k, p) => {
      all(p, 'a w h t d allowance');
      const X = p.a + p.allowance + 2 * p.t,
        r = p.w / 2;
      if (p.h < r + p.t) fail('Eksen yüksekliği uzvun dönmesine yetmiyor');
      if (p.d > p.w - 6) fail('Mil deliği çatala göre büyük');
      const c = union2(k, [circleSection(k, r, 0, p.h), rectSection(k, -r, 0, p.w, p.h)]),
        g = subtract(
          k,
          translated(k, rotated(k, k.trash(k.M.extrude(c, X, 0, 0, 1, true)), 90, 0, 90), 0, 0, 0),
          block(k, p.a + p.allowance, 99, 999, 0, 0, p.t),
        );
      return subtract(k, union(k, [g, roundedBox(k, X + 22, p.w, 4, p.t)]), [
        teardropRodX(k, p.d / 2, 99, 0, 0, p.h),
        ...[-1, 1].map(s => cylinderAt(k, 1.7, 99, s * (X / 2 + 6), 0, -1)),
      ]);
    },
  },
  gripperBase: {
    name: 'Robot tutucu gövdesi',
    group: R,
    search: 'gripper kıskaç servo sg90',
    fields: {
      a: f('Çene eksen arası', 30),
      s: f('Servo', 'sg90', { options: Object.entries(SERVO).map(([x, y]) => [x, y[0]]) }),
      t: f('Kalınlık', 4),
      pd: f('Mil deliği', 3.2),
    },
    make: (k, p) => {
      all(p, 'a t pd');
      const [, L, G, ar, ml, vd] = SERVO[p.s];
      if (p.a < G + 9) fail('Eksen arası servoya göre küçük');
      const x = -p.a / 2,
        y0 = -(L / 2 - ml),
        X = p.a + G + 16,
        Y = ar + 16;
      return extrudeAt(
        k,
        subtract2(k, place(k, roundedSection(k, X, Y, 6), 0, y0), [
          place(k, k.trash(k.C.square([G + 0.3, L + 0.3], true)), x, y0),
          ...[-1, 1].map(s => circleSection(k, vd / 2, x, y0 + (s * ar) / 2)),
          circleSection(k, p.pd / 2, p.a / 2),
          ...[
            [p.a / 2 - 6, y0 - ar / 2],
            [p.a / 2 + 6, y0 - ar / 2],
          ].map(q => circleSection(k, 1.7, ...q)),
        ]),
        p.t,
      );
    },
  },
  gripperJaw: {
    name: 'Robot tutucu çenesi',
    group: R,
    search: 'gripper kıskaç parmak dişli',
    fields: {
      a: f('Çene eksen arası', 30),
      l: f('Parmak boyu', 60),
      t: f('Kalınlık', 6),
      pd: f('Mil deliği', 3.2),
      z: f('Diş sayısı', 20, { whole: true }),
      side: f('Taraf', 'left', {
        options: [
          ['left', 'Sol'],
          ['right', 'Sağ'],
        ],
      }),
      sv: f('Servo kolu delikleri', true),
    },
    make: (k, p) => {
      all(p, 'a l t pd');
      const z = number(p.z, 12, 60, 'Diş sayısı'),
        m = p.a / z,
        r = p.a / 2;
      if (m < 0.8) fail('Dişler çok küçük kalıyor. Diş sayısını azalt');
      if (p.l < r + 15) fail('Parmak dişliye göre kısa');
      const inner = r - 0.3,
        dl = [],
        n = Math.floor((p.l * 0.45) / 4);
      for (let i = 0; i < n; i++) {
        const y = p.l - 3 - i * 4;
        dl.push(
          polygonSection(k, [
            [inner + 0.01, y - 1.6],
            [inner - 1.3, y],
            [inner + 0.01, y + 1.6],
          ]),
        );
      }
      const linkArm = union2(k, [
        k.trash(k.C.hull([circleSection(k, r * 0.55), circleSection(k, 5, -r * 0.3, p.l * 0.42)])),
        k.trash(k.C.hull([circleSection(k, 5, -r * 0.3, p.l * 0.42), circleSection(k, 4, inner - 4, p.l * 0.55)])),
        rectSection(k, inner - 7, p.l * 0.5, 7, p.l * 0.5),
      ]);
      const right = p.side === 'right',
        outer = polygonSection(k, gearProfile(m, z, 20, 0.2)),
        mirrorAxis = c => (right ? k.trash(c.mirror([1, 0])) : c); // sağ çenenin dişi yarım adım kaçıktır: aynalanınca soldakinin arasına girer
      return extrudeAt(
        k,
        mirrorAxis(
          subtract2(k, union2(k, [right ? k.trash(outer.rotate(180 / z)) : outer, linkArm]), [
            ...dl,
            circleSection(k, p.pd / 2),
            ...(p.sv
              ? [-1, 1].flatMap(s => [6, 8.5].filter(q => q < r * 0.8).map(q => circleSection(k, 0.8, s * q, 0)))
              : []),
          ]),
        ),
        p.t,
      );
    },
  },
  servoArm: {
    name: 'Servo kolu uzatması',
    group: R,
    search: 'horn sg90 mg996 adaptör',
    fields: {
      l: f('Kol boyu', 40),
      t: f('Kalınlık', 4),
      kw: f('Servo kolunun eni', 5.2),
      kl: f('Servo kolunun boyu', 17),
      kt: f('Yuva derinliği', 1.8),
      d: f('Uç deliği', 3.2),
    },
    make: (k, p) => {
      all(p, 'l t kw kl kt d');
      if (p.kt > p.t - 1.4) fail('Yuva kolu deliyor');
      if (p.l < p.kl + p.d + 3) fail('Kol servo koluna göre kısa');
      const r = p.kw / 2 + 3.5;
      return subtract(k, extrudeAt(k, k.trash(k.C.hull([circleSection(k, r), circleSection(k, r * 0.8, p.l)])), p.t), [
        extrudeAt(
          k,
          k.trash(k.C.hull([circleSection(k, p.kw / 2 + 0.6), circleSection(k, p.kw * 0.4, p.kl)])),
          9,
          0,
          0,
          p.t - p.kt,
        ),
        cylinderAt(k, 3, 99, 0, 0, -1),
        ...[0.5, 0.75].map(q => cylinderAt(k, 0.9, 99, p.kl * q, 0, -1)),
        cylinderAt(k, p.d / 2, 99, p.l, 0, -1),
      ]);
    },
  },
  rcArm: {
    name: 'RC süspansiyon salıncağı',
    group: R,
    search: 'araba a kolu wishbone',
    fields: { l: f('Boy', 55), w: f('Gövde tarafı en', 36), t: f('Kalınlık', 6), d: f('Pim deliği', 3.1) },
    make: (k, p) => {
      all(p, 'l w t d');
      const r = p.t / 2,
        w = p.w;
      if (p.d > p.t - 1.8) fail('Pim deliği kalınlığa göre büyük');
      if (p.l < 24 || w < 20) fail('Salıncak çok küçük');
      const c = subtract2(
        k,
        k.trash(k.C.hull([rectSection(k, 0, -w / 2, 7, w), rectSection(k, p.l - 7, -w * 0.3, 7, w * 0.6)])),
        [
          k.trash(
            k.C.hull([
              rectSection(k, 11, -w / 2 + 6, 1, w - 12),
              rectSection(k, p.l - 14, -w * 0.3 + 5, 1, Math.max(1, w * 0.6 - 10)),
            ]),
          ),
          rectSection(k, -1, -w / 2 + 8, 9, w - 16),
          rectSection(k, p.l - 8, -w * 0.3 + 5, 9, Math.max(1, w * 0.6 - 10)),
        ],
      );
      return translated(
        k,
        subtract(k, extrudeAt(k, c, p.t), [
          rodY(k, p.d / 2, 2 * w, 3.5, 0, r),
          rodY(k, p.d / 2, 2 * w, p.l - 3.5, 0, r),
          cylinderAt(k, 1.4, 99, p.l * 0.62, w * 0.26 + 1, -1),
        ]),
        -p.l / 2,
        0,
        0,
      );
    },
  },
  trackLink: {
    name: 'Palet baklası',
    group: R,
    search: 'tank paleti zincir track',
    fields: { a: f('Adım', 15), w: f('En', 28), d: f('Pim deliği', 3.1), allowance: f('Boşluk', 0.4) },
    make: (k, p) => {
      all(p, 'a w d allowance');
      const r = p.d / 2 + 1.7,
        a = p.a,
        g = p.w / 5;
      if (a < 2 * r + 2.5 || g < 2.4) fail('Bakla pime göre küçük');
      const c = subtract2(
          k,
          union2(k, [
            circleSection(k, r, 0, r),
            circleSection(k, r, a, r),
            rectSection(k, r + p.allowance, 0, a - 2 * r - 2 * p.allowance, r * 1.4),
            rectSection(k, a / 2 - 1.3, 0, 2.6, r * 2 + 1.6),
          ]),
          [circleSection(k, p.d / 2, 0, r), circleSection(k, p.d / 2, a, r)],
        ),
        link = (x0, x1) => rectSection(k, x0, 0, x1 - x0, r * 1.4),
        G = p.w - 5 * p.allowance;
      const part = (c2, y0, y1) => translated(k, sideExtrude(k, c2, y1 - y0), 0, (y0 + y1) / 2, 0),
        ring = x =>
          subtract2(
            k,
            union2(k, [circleSection(k, r, x, r), rectSection(k, Math.min(x, a / 2), 0, Math.abs(a / 2 - x), r * 1.4)]),
            circleSection(k, p.d / 2, x, r),
          );
      const l = [
        part(
          union2(k, [
            rectSection(k, r + p.allowance, 0, a - 2 * (r + p.allowance), r * 1.4),
            rectSection(k, a / 2 - 1.3, 0, 2.6, r * 2 + 1.6),
          ]),
          -p.w / 2,
          p.w / 2,
        ),
      ];
      for (let i = 0; i < 5; i++) {
        const y = -p.w / 2 + i * g,
          s = i % 2 ? a : 0;
        l.push(part(ring(s), y + (i ? p.allowance / 2 : 0), y + g - (i < 4 ? p.allowance / 2 : 0)));
      }
      return translated(k, union(k, l), -a / 2, 0, 0);
    },
  },

  oledBezel: {
    name: 'OLED ekran çerçevesi',
    group: E,
    search: '0.96 inç ssd1306 gösterge',
    fields: {
      x: f('Kart eni', 27.5),
      y: f('Kart boyu', 27.8),
      px: f('Pencere eni', 24),
      py: f('Pencere boyu', 13),
      offset: f('Pencere kaçıklığı', 1.5, { min: 0 }),
      t: f('Ön kalınlık', 2),
      h: f('Derinlik', 6),
    },
    make: (k, p) => {
      all(p, 'x y px py t h');
      const X = p.x + 5,
        Y = p.y + 5;
      if (p.px > p.x || p.py + 2 * p.offset > p.y) fail('Pencere karttan büyük');
      const ko = KS.map(([a, b]) => [a * (p.x / 2 - 2.2), b * (p.y / 2 - 2.2)]);
      return subtract(
        k,
        union(k, [
          subtract(k, roundedBox(k, X, Y, 3, p.h + p.t), roundedBox(k, p.x + 0.4, p.y + 0.4, 1, 99, 0, 0, p.t)),
          roundedBox(k, X + 14, Math.min(12, Y), 3, p.t),
        ]),
        [
          k.trash(
            k.M.hull([
              block(k, p.px, p.py, 0.1, 0, p.offset, p.t),
              block(k, p.px + 2 * p.t, p.py + 2 * p.t, 0.1, 0, p.offset, -0.1),
            ]),
          ),
          block(k, 11, 9, 99, 0, p.y / 2 + 1, p.t + 1.5),
          ...[-1, 1].map(s => cylinderAt(k, 1.7, 9, s * (X / 2 + 3.5), 0, -1)),
        ],
      );
    },
  },
  screenStand: {
    name: 'Eğik ekran ayağı',
    group: E,
    search: 'tft lcd raspberry dokunmatik masa stand',
    fields: { x: f('En', 90), a: f('Açı', 60), h: f('Yükseklik', 60), t: f('Kalınlık', 4), y: f('Yuva genişliği', 9) },
    make: (k, p) => {
      all(p, 'x a h t y');
      if (p.a < 40 || p.a > 85) fail('Açı 40 ile 85 derece arasında olmalı');
      if (p.h < 20) fail('Yükseklik en az 20 mm olmalı');
      const c = 1 / Math.tan((p.a * TAU) / 360),
        t = p.t / Math.sin((p.a * TAU) / 360),
        L = p.h * c,
        b = L + t;
      const pr = union2(k, [
        rectSection(k, -p.y - p.t, 0, b + p.y + p.t + 6, p.t),
        rectSection(k, -p.y - p.t, 0, p.t, p.t + 8),
        polygonSection(k, [
          [0, 0],
          [t, 0],
          [L + t, p.h],
          [L, p.h],
        ]),
        polygonSection(k, [
          [b + 6 - p.t, 0],
          [b + 6, 0],
          [L + t, p.h],
          [L + t - p.t * 0.8, p.h - 1],
        ]),
      ]);
      return translated(k, sideExtrude(k, pr, p.x), -b / 2, 0, 0);
    },
  },
  batteryPackFrame: {
    name: 'Pil paketi çerçevesi',
    group: E,
    search: '18650 21700 batarya tutucu petek',
    fields: {
      d: f('Pil çapı', 18.6),
      n: f('Sütun', 4, { whole: true }),
      m: f('Sıra', 2, { whole: true }),
      h: f('Yükseklik', 9),
      search: f('Pil arası', 1.6),
    },
    make: (k, p) => {
      all(p, 'd h search');
      const n = number(p.n, 1, 14, 'Sütun'),
        m = number(p.m, 1, 14, 'Sıra'),
        a = p.d + p.search,
        e = 2;
      if (p.h < 3) fail('Yükseklik en az 3 mm olmalı');
      const y = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) y.push([(i - (n - 1) / 2) * a, (j - (m - 1) / 2) * a]);
      const X = n * a + 2 * e,
        Y = m * a + 2 * e,
        link = [];
      if (n > 1)
        for (let j = 0; j < m; j++)
          link.push(rectSection(k, (-(n - 1) / 2) * a, (j - (m - 1) / 2) * a - 3.5, (n - 1) * a, 7));
      if (m > 1)
        for (let i = 0; i < n; i++)
          link.push(rectSection(k, (i - (n - 1) / 2) * a - 3.5, (-(m - 1) / 2) * a, 7, (m - 1) * a));
      return subtract(k, roundedBox(k, X, Y, 4, p.h), [
        extrudeAt(
          k,
          union2(
            k,
            y.map(q => circleSection(k, p.d / 2 + 0.1, ...q)),
          ),
          99,
          0,
          0,
          2,
        ),
        extrudeAt(k, union2(k, [...y.map(q => circleSection(k, p.d / 2 - 2.6, ...q)), ...link]), 3, 0, 0, -1),
      ]);
    },
  }, // olukların üstü kapalı kalır, sıralar birbirinden kopmaz
  boardSlider: {
    name: 'Deliksiz kart kızağı',
    group: E,
    search: 'esp32 cam nano vidasız devre ray',
    fields: {
      x: f('Kart boyu', 45),
      y: f('Kart eni', 18),
      pt: f('Kart kalınlığı', 1.6),
      h: f('Ayak yüksekliği', 5),
      allowance: f('Boşluk', 0.3),
    },
    make: (k, p) => {
      all(p, 'x y pt h allowance');
      const g = p.pt + p.allowance,
        Y = p.y + p.allowance,
        X = p.x + p.allowance,
        e = 2.2,
        H = 2.4 + p.h,
        top = H + g;
      if (p.y < 6 || p.x < 10) fail('Kart çok küçük');
      const ray = union2(k, [
          rectSection(k, 0, 0, e, top + 2.2),
          rectSection(k, -1.3, 0, 1.31, H),
          polygonSection(k, [
            [0.01, top + 0.9 - 0.9],
            [-0.9, top + 0.9],
            [-0.9, top + 2.2],
            [0.01, top + 2.2],
          ]),
        ]),
        r = s =>
          translated(
            k,
            rotated(k, k.trash(k.M.extrude(s > 0 ? ray : k.trash(ray.mirror([1, 0])), X, 0, 0, 1, true)), 90, 0, 90),
            0,
            (s * Y) / 2,
            0,
          );
      return union(k, [
        roundedBox(k, X + 2 * e, Y + 2 * e, 2, 2.4),
        r(1),
        r(-1),
        block(k, e, Y + 2 * e, top + 1, -X / 2 - e / 2),
      ]);
    },
  },
  breadboardTray: {
    name: 'Deney tahtası tablası',
    group: E,
    search: 'breadboard arduino istasyon',
    fields: {
      bx: f('Deney tahtası boyu', 83),
      by: f('Deney tahtası eni', 55),
      kx: f('Kart boyu', 69),
      ky: f('Kart eni', 54),
      t: f('Taban', 2.4),
      h: f('Kenar', 4),
    },
    make: (k, p) => {
      all(p, 'bx by kx ky t h');
      if (Math.min(p.bx, p.by, p.kx, p.ky) < 15) fail('Kart ölçüsü çok küçük');
      const Y = p.by + p.ky + 9,
        X = Math.max(p.bx, p.kx) + 6;
      return subtract(k, roundedBox(k, X, Y, 4, p.t + p.h), [
        roundedBox(k, p.bx + 0.6, p.by + 0.6, 1, 99, 0, -Y / 2 + 3 + p.by / 2, p.t),
        roundedBox(k, p.kx + 0.6, p.ky + 0.6, 1, 99, 0, Y / 2 - 3 - p.ky / 2, p.t),
        block(k, 22, 5, 99, 0, -Y / 2 + p.by + 4.5, p.t),
        block(k, X, 34, 99, X / 2 - 3 + p.kx * 0, Y / 2 - 3 - p.ky / 2, p.t),
      ]);
    },
  },

  spoolStand: {
    name: 'Filament makarası sehpası',
    group: W,
    search: 'spool holder rulman 608',
    fields: {
      a: f('Rulman eksen arası', 76),
      h: f('Eksen yüksekliği', 24),
      t: f('Kalınlık', 7),
      d: f('Vida deliği', 8.2),
    },
    make: (k, p) => {
      all(p, 'a h t d');
      const r = p.d / 2 + 4;
      if (p.a < 2 * r + 12 || p.h < r) fail('Sehpa vidaya göre küçük');
      const c = union2(k, [
        k.trash(k.C.hull([circleSection(k, r, -p.a / 2, p.h), rectSection(k, -p.a / 2 - 14, 0, 28, 5)])),
        k.trash(k.C.hull([circleSection(k, r, p.a / 2, p.h), rectSection(k, p.a / 2 - 14, 0, 28, 5)])),
        rectSection(k, -p.a / 2, 0, p.a, 9),
      ]);
      return extrudeAt(
        k,
        subtract2(
          k,
          c,
          [-1, 1].map(s => circleSection(k, p.d / 2, (s * p.a) / 2, p.h)),
        ),
        p.t,
      );
    },
  },
  solderJig: {
    name: 'Kart lehimleme tutucusu',
    group: W,
    search: 'pcb fikstür üçüncü el',
    fields: { w: f('En', 40), h: f('Yükseklik', 28), y: f('Kart kanalı', 1.9), t: f('Taban', 5) },
    make: (k, p) => {
      all(p, 'w h y t');
      if (p.w < 16 || p.h < p.t + 12) fail('Tutucu çok küçük');
      return subtract(
        k,
        union(k, [
          roundedBox(k, 34, p.w, 3, p.t),
          sideExtrude(
            k,
            polygonSection(k, [
              [-6, 0],
              [6, 0],
              [4, p.h],
              [-4, p.h],
            ]),
            p.w,
          ),
        ]),
        [
          block(k, p.y, p.w + 9, 9, 0, 0, p.h - 5),
          sideExtrude(
            k,
            polygonSection(k, [
              [-p.y / 2, p.h - 1.4],
              [p.y / 2, p.h - 1.4],
              [p.y / 2 + 1.6, p.h + 0.2],
              [-p.y / 2 - 1.6, p.h + 0.2],
            ]),
            p.w + 9,
          ),
          ...[-1, 1].map(s => countersink(k, 4, p.t, s * 11.5, 0, 0)),
        ],
      );
    },
  },
  filamentClip: {
    name: 'Filament ucu klipsi',
    group: W,
    search: 'makara spool tutucu',
    fields: { s: f('Makara kenarı', 4), d: f('Filament çapı', 1.75), l: f('Boy', 16), t: f('Kalınlık', 7) },
    make: (k, p) => {
      all(p, 's d l t');
      const e = 2.4;
      if (p.l < p.d * 3 + 5) fail('Klips filamente göre kısa');
      const X = p.s + 2 * e + p.d + 1.8,
        c = subtract2(k, place(k, roundedSection(k, X, p.l, 1.4), X / 2, p.l / 2), [
          rectSection(k, e, 4, p.s, 99),
          circleSection(k, p.d / 2 + 0.06, X - p.d / 2 - 0.9 + 0.35, p.l * 0.55, 24),
        ]);
      return extrudeAt(k, c, p.t);
    },
  },
  visePad: {
    name: 'Mengene pabucu',
    group: W,
    search: 'yumuşak çene v kanal koruyucu',
    fields: {
      w: f('En', 100),
      h: f('Yükseklik', 40),
      t: f('Kalınlık', 9),
      v: f('V kanal', 5),
      m: f('Mıknatıs çapı', 10.2, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'w h t v');
      if (p.v > p.t - 3) fail('V kanal pabucu deliyor');
      const V = s =>
        polygonSection(k, [
          [-p.v, s * 0.01],
          [p.v, s * 0.01],
          [0, -p.v],
        ]);
      return subtract(k, roundedBox(k, p.w, p.h, 2, p.t), [
        translated(k, rotated(k, k.trash(k.M.extrude(V(1), p.h + 9, 0, 0, 1, true)), 90, 0, 0), 0, 0, p.t),
        translated(k, rotated(k, k.trash(k.M.extrude(V(1), p.w + 9, 0, 0, 1, true)), 90, 0, 90), 0, 0, p.t),
        ...(p.m > 1
          ? [-1, 1].map(s => cylinderAt(k, p.m / 2, 99, s * p.w * 0.33, p.h * 0.5 - p.m / 2 - 2.5, 0.6))
          : []),
      ]);
    },
  },
};
