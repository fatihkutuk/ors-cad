// Bought parts used by the mechanism sets. They hold their place in the design and are never printed.
// Long bars lie along +x on the table; everything else stands on z = 0 with its axis along z.
import { f, seg } from './primitives.js';
import * as A from './helpers.js';
import { wire } from './springs.js';

const cylinder = A.cylinderAt;
const extrude = A.extrudeAt;
const unite = A.union;
const cut = A.subtract;
const shift = A.translated;
const turn = A.rotated;
const circle = A.circleSection;
const cutOutline = A.subtract2;
const roundedBox = A.roundedBox;
const revolve = A.revolveAt;
const MECHANICS = 'Mekanik';
const WATER = 'Su ve pompa';
const ROBOT = 'Robot ve RC';

const need = (valid, message) => {
  if (!valid) throw new Error(message);
};
const positive = (p, keys) => keys.split(' ').forEach(key => need(p[key] > 0, 'Ölçü sıfırdan büyük olmalı'));

/** Bar along +x lying on the table */
const lying = (k, solid, radius) => shift(k, turn(k, solid, 0, 90, 0), 0, 0, radius);

// Case length and width, case height, shaft offset from the case centre, dome radius and height,
// shaft radius and height, ear length, ear top below the case top, ear thickness, screw spacing along and across, hole
export const SERVOS = {
  sg90: {
    label: 'SG90, MG90S',
    length: 22.8,
    width: 12.2,
    height: 22.7,
    offset: 5.9,
    dome: 5.9,
    domeHeight: 4,
    shaft: 2.35,
    shaftHeight: 3.2,
    ears: 32.4,
    earTop: 4.3,
    earThickness: 2.5,
    holes: 28,
    across: 0,
    hole: 1,
  },
  mg996: {
    label: 'MG995, MG996R',
    length: 40.7,
    width: 19.7,
    height: 37,
    offset: 10.1,
    dome: 7,
    domeHeight: 1.6,
    shaft: 2.95,
    shaftHeight: 4.3,
    ears: 54,
    earTop: 7,
    earThickness: 2.8,
    holes: 49.5,
    across: 10,
    hole: 2.2,
  },
};

/** Screw hole centres of a servo, measured from the shaft axis */
export function servoHoles(kind) {
  const s = SERVOS[kind];
  const across = s.across ? [-s.across / 2, s.across / 2] : [0];
  return [-1, 1].flatMap(side => across.map(y => [(side * s.holes) / 2 - s.offset, y]));
}

// Linear ball bearings: bore, outside diameter, length
export const LINEAR = { lm6uu: [6, 12, 19], lm8uu: [8, 15, 24], lm10uu: [10, 19, 29], lm12uu: [12, 21, 30] };

export default {
  roundBar: {
    name: 'Krom mil',
    group: MECHANICS,
    metal: true,
    search: 'çelik mil çubuk pim 8 mm lineer şaft',
    len: ['L', 0, 0],
    fields: { d: f('Çap', 8), L: f('Boy', 100) },
    make(k, p) {
      positive(p, 'd L');
      return lying(k, cylinder(k, p.d / 2, p.L), p.d / 2);
    },
  },
  linearBearing: {
    name: 'Lineer rulman',
    group: MECHANICS,
    metal: true,
    search: 'lm8uu lm6uu lm10uu bilyeli kızak',
    fields: {
      kind: f('Rulman', 'lm8uu', {
        options: Object.entries(LINEAR).map(([key, r]) => [key, `${key.toUpperCase()} (${r.join('×')})`]),
      }),
    },
    make(k, p) {
      const [bore, outside, length] = LINEAR[p.kind];
      const r = outside / 2;
      const groove = z => cutOutlineRing(k, r, z);
      return cut(k, cylinder(k, r, length), [
        cylinder(k, bore / 2 + 0.02, length + 2, 0, 0, -1),
        groove(length * 0.17),
        groove(length * 0.78),
      ]);
    },
  },
  leadScrew: {
    name: 'T8 vidalı mil',
    group: MECHANICS,
    metal: true,
    search: 'trapez vida lead screw tr8 kurşun mil',
    len: ['L', 0, 0],
    fields: { d: f('Çap', 8), pitch: f('Diş adımı', 2), L: f('Boy', 100) },
    make(k, p) {
      positive(p, 'd pitch L');
      const n = Math.floor(p.L / p.pitch) - 1;
      need(n >= 1 && n < 260, 'Boy diş adımına uymuyor');
      const r = p.d / 2;
      const depth = p.pitch * 0.3;
      const profile = [
        [0, 0],
        [r, 0],
      ];
      for (let i = 0; i < n; i++) {
        const z = (i + 0.7) * p.pitch;
        profile.push([r, z], [r - depth, z + p.pitch * 0.15], [r - depth, z + p.pitch * 0.45], [r, z + p.pitch * 0.6]);
      }
      profile.push([r, p.L], [0, p.L]);
      return lying(k, k.trash(k.M.revolve([profile], 28)), r);
    },
  },
  leadNut: {
    name: 'T8 flanşlı somun',
    group: MECHANICS,
    metal: true,
    search: 'trapez vida somunu pirinç lead screw nut',
    fields: { d: f('Vida çapı', 8) },
    make(k, p) {
      need(p.d >= 6 && p.d <= 10, 'Vida çapı 6 ile 10 mm arasında olmalı');
      const holes = A.aroundCircle(4, 8, (x, y) => cylinder(k, 1.75, 9, x, y, -1), Math.PI / 4);
      return cut(k, unite(k, [cylinder(k, 5.1, 15), cylinder(k, 11, 3.5, 0, 0, 1.5)]), [
        cylinder(k, p.d / 2 + 0.05, 20, 0, 0, -1),
        ...holes,
      ]);
    },
  },
  servoMotor: {
    name: 'Servo motor',
    group: ROBOT,
    metal: true,
    search: 'sg90 mg90s mg996r mg995 rc servo',
    drive: p => ({
      r: SERVOS[p.kind].shaft,
      z: SERVOS[p.kind].height + SERVOS[p.kind].domeHeight,
      b: SERVOS[p.kind].height + SERVOS[p.kind].domeHeight + SERVOS[p.kind].shaftHeight,
    }),
    fields: { kind: f('Servo', 'sg90', { options: Object.entries(SERVOS).map(([key, s]) => [key, s.label]) }) },
    make(k, p) {
      const s = SERVOS[p.kind];
      const ears = shift(
        k,
        k.trash(k.M.cube([s.ears, s.width, s.earThickness], true)),
        -s.offset,
        0,
        s.height - s.earTop - s.earThickness / 2,
      );
      const body = unite(k, [
        roundedBox(k, s.length, s.width, 1, s.height, -s.offset, 0),
        ears,
        cylinder(k, s.dome, s.domeHeight + 0.01, 0, 0, s.height - 0.01),
      ]);
      const holes = servoHoles(p.kind).map(([x, y]) => cylinder(k, s.hole, 9, x, y, s.height - s.earTop - 6));
      const top = s.height + s.domeHeight;
      // The shaft stands free inside the case so that it can turn on its own
      const well = cylinder(k, s.shaft + 0.2, 9, 0, 0, top - 1.5);
      return unite(k, [cut(k, body, [...holes, well]), cylinder(k, s.shaft, s.shaftHeight + 1.3, 0, 0, top - 1.3)]);
    },
  },
  steelBall: {
    name: 'Çelik bilye',
    group: MECHANICS,
    metal: true,
    search: 'bilya misket top',
    fields: { d: f('Çap', 8) },
    make(k, p) {
      positive(p, 'd');
      return shift(k, k.trash(k.M.sphere(p.d / 2, Math.min(48, seg(p.d / 2)))), 0, 0, p.d / 2);
    },
  },
  oRing: {
    name: 'O-ring',
    group: WATER,
    metal: true,
    soft: true,
    search: 'conta sızdırmazlık lastik halka',
    fields: { d: f('İç çap', 12), w: f('Kesit çapı', 2) },
    make(k, p) {
      positive(p, 'd w');
      const r = p.w / 2;
      return shift(k, k.trash(k.M.revolve(circle(k, r, p.d / 2 + r, 0, 16), seg(p.d / 2 + r))), 0, 0, r);
    },
  },
  siliconeTube: {
    name: 'Silikon hortum',
    group: WATER,
    metal: true,
    soft: true,
    search: 'boru hortum düz esnek',
    len: ['L', 0, 0],
    fields: { d: f('Dış çap', 6), id: f('İç çap', 4), L: f('Boy', 60) },
    make(k, p) {
      positive(p, 'd id L');
      need(p.id < p.d - 0.3, 'İç çap dış çaptan küçük olmalı');
      return lying(k, cut(k, cylinder(k, p.d / 2, p.L), cylinder(k, p.id / 2, p.L + 2, 0, 0, -1)), p.d / 2);
    },
  },
  loopBelt: {
    name: 'Düz bant',
    group: MECHANICS,
    metal: true,
    soft: true,
    search: 'konveyör bandı kayış lastik',
    fields: { C: f('Merkez aralığı', 100), d: f('Silindir çapı', 24), w: f('Genişlik', 50), t: f('Kalınlık', 1.2) },
    make(k, p) {
      positive(p, 'C d w t');
      const loop = r => k.trash(k.C.hull([circle(k, r, -p.C / 2), circle(k, r, p.C / 2)]));
      return extrude(k, cutOutline(k, loop(p.d / 2 + p.t), loop(p.d / 2)), p.w);
    },
  },
  coilSpring: {
    name: 'Kısa basma yayı',
    group: MECHANICS,
    metal: true,
    soft: true,
    search: 'yay baskı spiral',
    fields: { d: f('Dış çap', 6), t: f('Tel', 0.6), L: f('Takılı boy', 12), n: f('Sarım', 6, { whole: true }) },
    make(k, p) {
      positive(p, 'd t L n');
      need(p.L > p.n * p.t * 1.05, 'Yay bu boya sığmaz');
      const r = (p.d - p.t) / 2;
      const steps = Math.round(p.n) * 20;
      const points = Array.from({ length: steps + 1 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2;
        return [r * Math.cos(a), r * Math.sin(a), p.t / 2 + ((p.L - p.t) * i) / steps];
      });
      return wire(k, points, p.t / 2);
    },
  },
  syringeBarrel: {
    name: 'Enjektör gövdesi',
    group: WATER,
    metal: true,
    search: 'şırınga hazne 10 ml',
    len: ['L', 0, 0],
    fields: { d: f('Dış çap', 17), id: f('İç çap', 15), L: f('Boy', 80), flange: f('Kulak çapı', 26) },
    make(k, p) {
      positive(p, 'd id L flange');
      need(p.id < p.d - 0.8 && p.flange > p.d + 2, 'Enjektör çapları uyumsuz');
      const outside = [
        [0, -10],
        [2, -10],
        [2.2, 0],
        [p.d / 2, 0],
        [p.d / 2, p.L - 2],
        [p.flange / 2, p.L - 2],
        [p.flange / 2, p.L],
        [0, p.L],
      ];
      const solid = cut(k, revolve(k, outside, 360), [
        cylinder(k, p.id / 2, p.L, 0, 0, 1.5),
        cylinder(k, 1, 14, 0, 0, -11),
      ]);
      return lying(k, solid, p.flange / 2);
    },
  },
  syringePlunger: {
    name: 'Enjektör pistonu',
    group: WATER,
    metal: true,
    search: 'şırınga itici 10 ml',
    len: ['L', 0, 0],
    fields: { id: f('Gövde iç çapı', 15), L: f('Boy', 85), head: f('Baş çapı', 20) },
    make(k, p) {
      positive(p, 'id L head');
      const r = p.id / 2;
      const rod = unite(k, [A.block(k, r * 1.7, 1.6, p.L), A.block(k, 1.6, r * 1.7, p.L)]);
      const solid = unite(k, [
        rod,
        cylinder(k, r - 0.15, 6),
        cylinder(k, r - 0.3, 1.5, 0, 0, p.L * 0.5),
        cylinder(k, p.head / 2, 2, 0, 0, p.L - 2),
      ]);
      return lying(k, solid, Math.max(p.head / 2, r));
    },
  },
};

function cutOutlineRing(k, r, z) {
  return shift(k, extrude(k, cutOutline(k, circle(k, r + 1), circle(k, r - 0.35)), 1.1), 0, 0, z);
}
