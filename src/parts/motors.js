// Satın alınan hareket parçaları: motor, rulman, hortum. Tasarımda yer tutar, çıktıya girmez.
// debi: bir turda en çok ne kadar sıvı geçer (ml) ve hangi parçanın turu sayılır. Kaçak ve direnç hesapta yoktur
// tahrik: motorun dönen mili (parçanın kendi ekseninde). oturur: parçanın takımda duracağı yer. yumusak: ezilen parça, çarpışma aranmaz
import { f, positive, BEARINGS } from './primitives.js';
import * as A from './helpers.js';
import { wire } from './springs.js';
const { cylinderAt, extrudeAt, circleSection, rectSection, roundedBox, revolveAt, union, subtract, translated, block } =
    A,
  G = 'Mekanik',
  S = 'Su ve pompa',
  fail = (k, s) => {
    if (k) throw new Error(s);
  },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü')),
  CORNERS = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
// Mil gövdeye değmez, 0,2 mm aralıklıdır: çalışırken ayrı gösterilip döner
const shaft = (k, r, z0, len, flat) => {
  const g = cylinderAt(k, r, len, 0, 0, z0);
  return flat > 0 ? subtract(k, g, block(k, 4 * r, 2 * r, len, 0, 2 * r - flat, z0 + Math.min(4, len * 0.3))) : g;
};
export default {
  stepperMotor: {
    name: 'NEMA 17 step motor',
    group: G,
    metal: true,
    search: 'adım motoru 17hs stepper pompa yazıcı',
    drive: p => ({ r: 2.5, z: p.L, b: p.L + 24 }),
    fields: { L: f('Gövde boyu', 40) },
    make: (k, p) => {
      fail(p.L < 18 || p.L > 80, 'Gövde boyu 18 ile 80 mm arasında olmalı');
      const g = subtract(k, union(k, [roundedBox(k, 42.3, 42.3, 5, p.L), cylinderAt(k, 11, 2, 0, 0, p.L)]), [
        cylinderAt(k, 2.7, 9, 0, 0, p.L - 2),
        ...CORNERS.map(([a, b]) => cylinderAt(k, 1.25, 9, a * 15.5, b * 15.5, p.L - 4.5)),
      ]);
      return union(k, [g, shaft(k, 2.5, p.L - 1.8, 25.8, 0.5)]);
    },
  },
  dcMotor: {
    name: 'DC motor',
    group: G,
    metal: true,
    search: '775 555 550 elektrik motoru pompa matkap',
    drive: p => ({ r: p.shaft / 2, z: p.L, b: p.L + p.mb }),
    fields: {
      D: f('Çap', 42),
      L: f('Gövde boyu', 66),
      shaft: f('Mil çapı', 5),
      mb: f('Mil boyu', 20),
      flat: f('Mil düzlüklü (D)', false),
      gd: f('Göbek çapı', 17.5),
      gh: f('Göbek yüksekliği', 4.5),
      mv: f('Vida aralığı', 29),
      vm: f('Vida çapı (M)', 4),
    },
    make: (k, p) => {
      all(p, 'D L shaft mb gd gh mv vm');
      fail(p.gd < p.shaft + 3 || p.gd > p.D - 4, 'Göbek çapı mil ile gövde arasında olmalı');
      fail(p.mv > p.D - p.vm - 2 || p.mv < p.gd + p.vm, 'Vida aralığı göbekle gövde kenarı arasında kalmalı');
      fail(p.mb < p.gh + 2, 'Mil göbekten kısa kalıyor');
      const r = p.shaft / 2,
        g = subtract(
          k,
          union(k, [
            revolveAt(k, [
              [0, 0],
              [p.D / 2 - 1, 0],
              [p.D / 2, 1],
              [p.D / 2, p.L - 1],
              [p.D / 2 - 1, p.L],
              [0, p.L],
            ]),
            cylinderAt(k, p.gd / 2, p.gh, 0, 0, p.L),
          ]),
          [
            cylinderAt(k, r + 0.2, 99, 0, 0, p.L - 2),
            ...[-1, 1].map(s => cylinderAt(k, p.vm / 2 - 0.25, 9, (s * p.mv) / 2, 0, p.L - 5)),
          ],
        );
      return union(k, [g, shaft(k, r, p.L - 1.8, p.mb + 1.8, p.flat ? r * 0.2 : 0)]);
    },
  },
  bearing: {
    name: 'Bilyeli rulman',
    group: G,
    metal: true,
    search: 'bearing 608 625 623 688 yatak makara',
    fields: { kind: f('Rulman', '608', { options: Object.keys(BEARINGS) }) },
    make: (k, p) => {
      const [d, D, w] = BEARINGS[p.kind],
        a = d / 2,
        b = D / 2,
        e = (b - a) * 0.3,
        c = Math.min(0.5, w * 0.12);
      return revolveAt(k, [
        [a, 0],
        [a + e, 0],
        [a + e, c],
        [b - e, c],
        [b - e, 0],
        [b, 0],
        [b, w],
        [b - e, w],
        [b - e, w - c],
        [a + e, w - c],
        [a + e, w],
        [a, w],
      ]);
    },
  },
  gearPumpShaft: {
    name: 'Dişli pompa mili',
    group: S,
    metal: true,
    search: 'şaft mil çubuk 5 mm',
    fitsInto: {
      type: 'gearPumpBody',
      place: (q, p) =>
        p.longShaft
          ? [(-q.module * q.z) / 2, 0, q.t + q.h + 2.4 - p.len]
          : [(q.module * q.z) / 2, 0, Math.max(1.5, q.t - 4) + 0.1],
    },
    fields: { d: f('Çap', 5), len: f('Boy', 40), longShaft: f('Döndüren mil (dışarı çıkar)', true) },
    make: (k, p) => {
      all(p, 'd len');
      fail(p.len < p.d, 'Mil çapından kısa olamaz');
      return cylinderAt(k, p.d / 2, p.len, 0, 0, 0);
    },
  },
  peristalticHose: {
    name: 'Peristaltik pompa hortumu',
    group: S,
    metal: true,
    soft: true,
    flowRate: { ml: p => (Math.PI * (p.hd / 2 - p.he) ** 2 * Math.PI * (p.D - p.hd)) / 1000, type: 'peristalticRotor' },
    fitsInto: { type: 'peristalticBody', place: q => [0, 0, q.t + 4.5] },
    search: 'silikon hortum boru',
    fields: {
      D: f('Gövde iç çapı', 58),
      hd: f('Hortum dış çapı', 6),
      he: f('Hortum et kalınlığı', 1),
      u: f('Uç boyu', 60),
    },
    make: (k, p) => {
      all(p, 'D hd he u');
      fail(p.he > p.hd * 0.4, 'Et hortuma göre kalın');
      const R = p.D / 2 - p.hd / 2,
        y = [
          [-R, -p.u],
          [-R, -p.u / 2],
          ...Array.from({ length: 49 }, (_, i) => {
            const a = Math.PI * (1 - i / 48);
            return [R * Math.cos(a), R * Math.sin(a)];
          }),
          [R, -p.u / 2],
          [R, -p.u],
        ].map(q => [...q, 0]),
        extend = [[-R, -p.u - 1, 0], ...y.slice(1, -1), [R, -p.u - 1, 0]];
      return translated(k, subtract(k, wire(k, y, p.hd / 2), wire(k, extend, p.hd / 2 - p.he)), 0, 0, p.hd / 2);
    },
  },
};
