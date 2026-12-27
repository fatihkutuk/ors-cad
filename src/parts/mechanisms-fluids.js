// Pumps, valves and water sets. Hoses are pushed into plain holes; joints between faces need liquid gasket.
import { COLORS, choice, count, defineSet, size } from './mechanisms-core.js';
import * as K from './mechanisms-kit.js';
import { SERVOS, servoHoles } from './mechanisms-hardware.js';
import { sliderCrank } from './mechanisms-linkages.js';
import { planar } from '../motion/transform.js';

const { move, compose, spin, spinX, spinZ, frame, TAU } = K;
const TOPIC = 'fluid';
const PLATE = 5;
const gapField = size('Hareket boşluğu', 0.25, 0.15, 0.4);
const square = (a, b = a) => [
  [a, b],
  [-a, b],
  [-a, -b],
  [a, -b],
];
const ring = (d, w, at, extra = {}) => ({
  type: 'oRing',
  p: { d, w },
  name: `O-ring ${String(d).replace('.', ',')}×${String(w).replace('.', ',')}`,
  color: '#2b3138',
  at,
  ...extra,
});
const hose = (d, id, start, direction, L = 40, extra = {}) =>
  K.lyingAt('siliconeTube', { d, id, L }, d / 2, start, direction, { name: `Hortum ${d} mm`, ...extra });

// The chamber is wide enough to reach all four motor screws from inside
const VANE = { r: 28.5, rotor: 24.6, off: 3.6, t: 2.5, long: 19.1, lid: 5, outside: 39.5 };
defineSet({
  id: 'vanePump',
  name: 'Paletli pompa',
  topic: TOPIC,
  note: 'Eksantrik rotorda kayan paletler. Yağ ve boya için; mil tarafında keçe yok',
  search: 'paletli pompa vane pump kanatlı yağ hidrolik vakum rotor',
  flowPart: 'rotor',
  flow: (d, p) => (2 * p.high * VANE.off * (TAU * VANE.r - p.vanes * VANE.t)) / 1000,
  fields: {
    vanes: count('Palet sayısı', 4, 3, 5),
    high: size('Rotor yüksekliği', 14, 10, 14),
    gap: size('Hareket boşluğu', 0.2, 0.15, 0.35),
  },
  // The spacer keeps the end of the 24 mm motor shaft below the lid
  plan: p => ({
    spacer: 19.5 - p.high,
    lidZ: PLATE + p.high + 0.4,
    ports: [65, -65].map(a => K.polar(27, (a * Math.PI) / 180)),
    screws: K.around(6, VANE.r + 6.6, (x, y) => [x + VANE.off, y], Math.PI / 6),
  }),
  parts: {
    body: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const solid = K.cylinder(k, VANE.outside, d.lidZ, VANE.off, 0);
        const groove = K.extrude(
          k,
          K.cutOutline(k, K.circle(k, VANE.r + 3.7, VANE.off, 0), K.circle(k, VANE.r + 1.4, VANE.off, 0)),
          9,
          0,
          0,
          d.lidZ - 1.5,
        );
        return K.cut(k, solid, [
          K.cylinder(k, VANE.r, 60, VANE.off, 0, PLATE),
          ...K.motorOpenings(k, PLATE),
          groove,
          ...d.screws.map(([x, y]) => K.threadHole(k, 3, 20, x, y, d.lidZ - 11)),
        ]);
      },
    },
    spacer: { ...K.SPACER_PART, build: (k, d) => K.motorSpacer(k, d.spacer) },
    rotor: {
      name: 'Rotor',
      color: COLORS.main,
      build(k, d, p) {
        const slots = K.around(p.vanes, 1, (x, y) =>
          K.slotOutline(k, [x * 6.2, y * 6.2], [x * 40, y * 40], VANE.t + 2 * p.gap),
        );
        return K.cut(k, K.extrude(k, K.cutOutline(k, K.circle(k, VANE.rotor), slots), p.high), K.shaftBore(k, 5, 30));
      },
    },
    vane: {
      name: 'Palet',
      color: COLORS.third,
      build: (k, d, p) =>
        K.extrude(
          k,
          K.uniteOutline(k, [
            K.rectangle(k, 0, -VANE.t / 2, VANE.long - VANE.t / 2, VANE.t),
            K.circle(k, VANE.t / 2, VANE.long - VANE.t / 2, 0),
          ]),
          p.high,
        ),
    },
    lid: {
      name: 'Kapak',
      color: COLORS.light,
      build(k, d) {
        const solid = K.unite(k, [
          K.cylinder(k, VANE.outside, VANE.lid, VANE.off, 0),
          ...d.ports.map(([x, y]) => barb(k, x, y, VANE.lid, 6)),
        ]);
        return K.cut(k, solid, [
          ...d.ports.map(([x, y]) => K.cylinder(k, 2, 60, x, y, -1)),
          ...d.screws.map(([x, y]) => K.A.countersink(k, 3, VANE.lid, x, y, 0)),
        ]);
      },
    },
  },
  items: (d, p) => [
    { part: 'body' },
    ...K.motorStack(PLATE, d.spacer),
    { part: 'rotor', body: 'rotor', at: move(0, 0, PLATE + 0.2) },
    ...Array.from({ length: p.vanes }, (_, i) => ({
      part: 'vane',
      name: `Palet ${i + 1}`,
      body: `vane${i}`,
      at: move(0, 0, PLATE + 0.2),
    })),
    ring(60, 1.8, move(VANE.off, 0, d.lidZ - 1.5)),
    { part: 'lid', at: move(0, 0, d.lidZ) },
    ...d.screws.map(([x, y]) => K.flatScrew(3, 12, [x, y, d.lidZ + VANE.lid], [0, 0, -1], { threads: 'body' })),
  ],
  motion: (d, p) => ({
    pose(q) {
      const pose = { rotor: spin([0, 0, 1], q) };
      for (let i = 0; i < p.vanes; i++) {
        const a = q + (i / p.vanes) * TAU;
        // Round tip of the vane touching the bore, seen from the rotor axis
        const r = VANE.r - VANE.t / 2 - 0.08;
        const reach = VANE.off * Math.cos(a) + Math.sqrt(r * r - (VANE.off * Math.sin(a)) ** 2) + VANE.t / 2;
        pose[`vane${i}`] = compose(spin([0, 0, 1], a), move(reach - VANE.long, 0, 0));
      }
      return pose;
    },
  }),
});
/** Upright hose barb on z for a hose of inside diameter d */
function barb(k, x, y, z, d) {
  const r = d / 2;
  const steps = [0, 1, 2].flatMap(i => [
    [r, 3 + i * 4],
    [r + 0.6, 3.6 + i * 4],
    [r, 6.4 + i * 4],
  ]);
  return K.shift(k, K.revolve(k, [[0, -0.01], [r + 1.5, -0.01], [r + 1.5, 1.5], ...steps, [r, 15], [0, 15]]), x, y, z);
}

const PISTON = {
  r: 11.8,
  bore: 12.1,
  long: 14,
  axis: 22,
  half: 21,
  screw: 15.5,
  wall: 10,
  head: 22,
  split: 28,
  top: 46,
  cover: 6,
  ball: 8,
  chamber: 5,
};
defineSet({
  id: 'pistonPump',
  name: 'Pistonlu pompa',
  topic: TOPIC,
  note: 'Krank biyelli tek etkili pompa, bilyeli emme ve basma çek valfleri',
  search: 'piston pompa plunger pump basınç su çekvalf krank biyel',
  flowPart: 'piston',
  flow: (d, p) => (Math.PI * PISTON.bore ** 2 * p.stroke) / 1000,
  fields: { stroke: size('Kurs', 24, 16, 32), gap: gapField },
  plan(p) {
    const radius = p.stroke / 2;
    const rod = 58 + radius;
    const wall = rod + radius + 22;
    const guide = { x0: rod - radius - 20, x1: wall - 2, z: PLATE, width: 24, gap: p.gap };
    const cylinder = p.stroke + 16.5;
    const headX = wall + PISTON.wall + cylinder;
    return {
      radius,
      rod,
      wall,
      guide,
      cylinder,
      headX,
      stem: 2 * radius + 3 + PISTON.wall,
      half: K.guideOutside(24, p.gap) + 1,
      bolt: K.screwLength(PISTON.head + cylinder + 9),
    };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const x1 = d.wall + PISTON.wall;
        const wall = K.box(k, PISTON.wall, 2 * PISTON.half, PISTON.axis + PISTON.half, d.wall + PISTON.wall / 2, 0);
        const solid = K.unite(k, [
          K.roundedBox(k, x1 + 25, 2 * d.half, 5, PLATE, (x1 - 25) / 2, 0),
          wall,
          ...K.guideWalls(k, d.guide),
        ]);
        return K.cut(k, solid, [
          ...K.motorOpenings(k, PLATE),
          ...K.guideHoles(k, d.guide, 4),
          K.teeX(k, PISTON.bore, 40, d.wall, 0, PISTON.axis),
          ...square(PISTON.screw).map(([y, z]) => K.barX(k, 1.8, 40, d.wall, y, PISTON.axis + z)),
        ]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 12) },
    crank: {
      name: 'Krank',
      color: COLORS.main,
      build: (k, d) => K.motorCrank(k, { radius: d.radius, thickness: 6, link: 5 }),
    },
    rod: { name: 'Biyel', color: COLORS.third, build: (k, d, p) => K.pivotLink(k, d.rod, 5, p.gap) },
    crosshead: {
      name: 'Kızak',
      color: COLORS.second,
      build(k, d) {
        const height = 12 - PLATE - K.GUIDE_LIFT;
        const riser = K.box(k, 6, 20, PISTON.axis + 9 - PLATE - K.GUIDE_LIFT, 17, 0);
        const solid = K.unite(k, [
          K.shift(k, K.guideBlock(k, 36, 24, height), 2, 0, 0),
          K.pivotPost(k, 0, 0, height, 5),
          riser,
        ]);
        return K.cut(k, solid, [
          K.pivotHole(k, 0, 0, height, 5, 5),
          K.barX(k, 2.2, 30, 17, 0, PISTON.axis - PLATE - K.GUIDE_LIFT),
        ]);
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
    piston: {
      name: 'Piston',
      color: COLORS.main,
      build(k, d) {
        // Stands on its face; the grooves have a sloped upper side
        const { r, long } = PISTON;
        const groove = z => [
          [r, z],
          [r - 2, z],
          [r - 2, z + 2.1],
          [r, z + 4.1],
        ];
        const profile = [
          [0, 0],
          [r, 0],
          ...groove(1.6),
          ...groove(7.4),
          [r, long],
          [7, long + r - 7],
          [7, long + d.stem],
          [0, long + d.stem],
        ];
        return K.cut(k, K.revolve(k, profile), K.threadHole(k, 4, 20, 0, 0, long + d.stem - 15));
      },
    },
    cylinder: {
      name: 'Silindir',
      color: COLORS.light,
      build: (k, d) =>
        K.cut(k, K.roundedBox(k, 2 * PISTON.half, 2 * PISTON.half, 4, d.cylinder), [
          K.cylinder(k, PISTON.bore, 200, 0, 0, -1),
          ...square(PISTON.screw).map(([x, y]) => K.cylinder(k, 2.2, 200, x, y, -1)),
        ]),
    },
    lowerHead: {
      name: 'Emme valfi',
      color: COLORS.dark,
      build(k) {
        const z0 = PISTON.axis - PISTON.half;
        const solid = K.box(k, PISTON.head, 2 * PISTON.half, PISTON.split - z0);
        const x = 1;
        return K.cut(k, solid, [
          K.cylinder(k, 3.05, 9, x, 0, -1),
          K.cylinder(k, 2.4, 20, x, 0, 0),
          K.cylinder(k, 2.4, 2.61, x, 0, 9.4, PISTON.chamber),
          K.cylinder(k, PISTON.chamber, 40, x, 0, 12),
          K.teeX(k, 3, 13, -5.5, 0, PISTON.axis - z0),
          ...[-1, 1].flatMap(s => [
            K.barX(k, 2.2, 60, 0, s * PISTON.screw, PISTON.axis - PISTON.screw - z0),
            K.threadHole(k, 3, 20, x, s * 9.6, PISTON.split - z0 - 12),
          ]),
        ]);
      },
    },
    upperHead: {
      name: 'Basma valfi',
      color: COLORS.dark,
      build(k) {
        const solid = K.box(k, PISTON.head, 2 * PISTON.half, PISTON.top - PISTON.split);
        const x = 1;
        return K.cut(k, solid, [
          K.box(k, 12, 3, 3, x, 0, -1),
          K.box(k, 3, 9, 3, x, 0, -1),
          K.cylinder(k, 2.4, 20, x, 0, -1),
          K.cylinder(k, 2.4, 2.61, x, 0, 4, PISTON.chamber),
          K.cylinder(k, PISTON.chamber, 40, x, 0, 6.6),
          ...[-1, 1].flatMap(s => [
            K.barX(k, 2.2, 60, 0, s * PISTON.screw, PISTON.axis + PISTON.screw - PISTON.split),
            K.freeHole(k, 3, x, s * 9.6),
          ]),
        ]);
      },
    },
    outletCap: {
      name: 'Çıkış kapağı',
      color: COLORS.light,
      build: k =>
        K.cut(k, K.box(k, PISTON.head, 28, PISTON.cover), [
          K.box(k, 12, 3, 3, 1, 0, -1),
          K.box(k, 3, 9, 3, 1, 0, -1),
          K.cylinder(k, 2.4, 20, 1, 0, -1),
          K.cylinder(k, 3.05, 9, 1, 0, 2.5),
          ...[-1, 1].map(s => K.A.countersink(k, 3, PISTON.cover, 1, s * 9.6, 0)),
        ]),
    },
  },
  items(d) {
    const middle = d.headX + PISTON.head / 2;
    const z0 = PISTON.axis - PISTON.half;
    const valve = middle + 1;
    return [
      { part: 'frame' },
      ...K.motorStack(PLATE, 12),
      { part: 'crank', body: 'crank', at: move(0, 0, PLATE + 1) },
      { part: 'crosshead', body: 'slider', at: move(0, 0, PLATE + K.GUIDE_LIFT) },
      ...K.guideCoverItems('cover', d.guide, 'frame', 4),
      { part: 'rod', body: 'rod', at: move(0, 0, 12.55) },
      ...K.pivotScrew(d.radius, 0, 12, 5, 5, 'crank', { body: 'crank' }),
      ...K.pivotScrew(0, 0, 12, 5, 5, 'crosshead', { body: 'slider' }),
      {
        part: 'piston',
        body: 'slider',
        at: frame([20 + d.stem + PISTON.long, 0, PISTON.axis], [-1, 0, 0], [0, 1, 0]),
        from: [1, 0, 0],
      },
      K.headScrew(4, 16, [14, 0, PISTON.axis], [1, 0, 0], { body: 'slider', threads: 'piston' }),
      ...[1.6, 7.4].map(z =>
        ring(20, 2, frame([20 + d.stem + PISTON.long - z, 0, PISTON.axis], [-1, 0, 0], [0, 1, 0]), {
          body: 'slider',
          from: [1, 0, 0],
        }),
      ),
      { part: 'cylinder', at: frame([d.wall + PISTON.wall, 0, PISTON.axis], [1, 0, 0], [0, 0, 1]), from: [1, 0, 0] },
      { part: 'lowerHead', at: move(middle, 0, z0), from: [1, 0, 0] },
      K.ball(PISTON.ball, [0, 0, 0], { body: 'inlet', name: 'Emme bilyesi' }),
      { part: 'upperHead', at: move(middle, 0, PISTON.split) },
      K.ball(PISTON.ball, [0, 0, 0], { body: 'outlet', name: 'Basma bilyesi' }),
      { part: 'outletCap', at: move(middle, 0, PISTON.top) },
      ...[-1, 1].map(s =>
        K.flatScrew(3, 30, [valve, s * 9.6, PISTON.top + PISTON.cover], [0, 0, -1], { threads: 'lowerHead' }),
      ),
      ...square(PISTON.screw).map(([y, z]) =>
        K.headScrew(4, d.bolt, [d.headX + PISTON.head, y, PISTON.axis + z], [-1, 0, 0], { threads: 'frame' }),
      ),
      hose(6, 4, [valve, 0, z0 + 8], [0, 0, -1], 40),
      hose(6, 4, [valve, 0, PISTON.top + 2.5], [0, 0, 1], 40),
    ];
  },
  motion(d) {
    const pose = sliderCrank(d.radius, d.rod);
    const valve = d.headX + PISTON.head / 2 + 1;
    // A ball of radius 4 rests on the 45 degree seat 5.66 above its tip
    const seat = kind => kind + (PISTON.ball / 2) * Math.SQRT2 + 0.05;
    const low = seat(PISTON.axis - PISTON.half + 9.4 - 2.4);
    const high = seat(PISTON.split + 4 - 2.4);
    return {
      pose(q) {
        const now = pose(q);
        // The piston draws in while it moves back (first half turn) and delivers on the way forward
        const suck = Math.max(0, Math.sin(q)) ** 0.5;
        const push = Math.max(0, -Math.sin(q)) ** 0.5;
        return {
          ...Object.fromEntries(Object.entries(now).map(([body, value]) => [body, planar(value)])),
          inlet: move(valve, 0, low + 2.5 * suck),
          outlet: move(valve, 0, high + 2.5 * push),
        };
      },
    };
  },
});

const DOSE = { z: 22, syringe: 41, first: 34, block: 30, travel: 48, start: 51, long: 80, plunger: 85, d: 17 };
defineSet({
  id: 'syringePump',
  name: 'Enjektör pompası',
  topic: TOPIC,
  note: 'NEMA 17 ve T8 vida 10 ml enjektörü iter; hassas dozlama',
  search: 'şırınga enjektör pompa syringe dozaj laboratuvar t8 infüzyon',
  fields: { lead: choice('Vida ilerlemesi (tur başına mm)', 2, [2, 4, 8]), gap: gapField },
  plan(p) {
    const flange = DOSE.first + 26.3 + DOSE.start + DOSE.plunger - DOSE.long;
    const guide = { x0: 31, x1: flange - 3.4, z: PLATE, width: 30, gap: p.gap };
    return { flange, guide, screwX: 1 + K.COUPLING.step + 0.2, half: K.guideOutside(30, p.gap) + 1, end: flange + 50 };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const plate = K.box(k, d.end + 8, 2 * d.half, PLATE, (d.end - 8) / 2, 0);
        const wall = K.box(k, 8, 50, DOSE.z + 22, -4, 0);
        const holder = K.box(k, 9.4, 38, DOSE.syringe + 4, d.flange + 1.4, 0);
        const front = K.box(k, 8, 30, DOSE.syringe + 2, d.end - 4, 0);
        const trough = (x, length, r) =>
          K.unite(k, [K.barX(k, r, length, x, 0, DOSE.syringe), K.box(k, length, 2 * r, 40, x, 0, DOSE.syringe)]);
        const holes = K.MOTOR_HOLES.map(([y, z]) => K.flatHole(k, 3, 8, [0, y, DOSE.z + z], [-1, 0, 0]));
        const solid = K.unite(k, [plate, wall, holder, front, ...K.guideWalls(k, d.guide)]);
        const mounts = [-1, 1].flatMap(s =>
          [15, d.end - 20].map(x => K.A.countersink(k, 4, PLATE, x, s * (d.half - 7), 0)),
        );
        return K.cut(k, solid, [
          K.teeX(k, 11.3, 30, 0, 0, DOSE.z),
          ...holes,
          ...K.guideHoles(k, d.guide, 4),
          trough(d.flange, 40, 8.7),
          trough(d.flange + 1, 2.5, 13.4),
          trough(d.end, 40, 8.7),
          K.teeX(k, 4.2, 40, d.flange, 0, DOSE.z),
          ...mounts,
        ]);
      },
    },
    coupling: { name: 'Kaplin 5-8 mm', color: COLORS.third, build: k => K.shaftCoupling(k) },
    pusher: {
      name: 'İtici',
      color: COLORS.main,
      build(k) {
        const lift = PLATE + K.GUIDE_LIFT;
        const z = DOSE.z - lift;
        const top = DOSE.syringe - lift;
        const solid = K.unite(k, [
          K.shift(k, K.guideBlock(k, DOSE.block, 30, z + 12.5), DOSE.block / 2, 0, 0),
          K.box(k, 10, 30, top + 5, 25, 0),
        ]);
        const slot = (x0, x1, r) =>
          K.unite(k, [
            K.barX(k, r, x1 - x0, (x0 + x1) / 2, 0, top),
            K.box(k, x1 - x0, 2 * r, 40, (x0 + x1) / 2, 0, top),
          ]);
        return K.cut(k, solid, [
          K.teeX(k, 4.6, 90, 15, 0, z),
          K.teeX(k, 5.4, 22, 0, 0, z),
          slot(24, 26.6, 10.4),
          slot(26.5, 31, 7.7),
          ...K.LEAD_NUT.screws.map(([y, h]) => K.barX(k, 1.3, 20, 0, y, z + h)),
        ]);
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
  },
  items(d) {
    const coupling = compose(frame([1, 0, DOSE.z], [1, 0, 0], [0, 0, 1]), spinZ(90));
    return [
      { part: 'frame' },
      K.nema17Mount([-8, 0, DOSE.z], [1, 0, 0], { driver: 1 }, 90),
      ...K.MOTOR_HOLES.map(([y, z]) => K.flatScrew(3, 12, [0, y, DOSE.z + z], [-1, 0, 0], { threads: 'stepperMotor' })),
      { part: 'coupling', body: 'screw', at: coupling },
      ...K.couplingScrews(coupling, 'coupling', 'screw'),
      K.lyingAt('leadScrew', { d: 8, pitch: 2, L: d.flange + 4 - d.screwX }, 4, [d.screwX, 0, DOSE.z], [1, 0, 0], {
        name: 'T8 vidalı mil',
        body: 'screw',
      }),
      { part: 'pusher', body: 'pusher', at: move(0, 0, PLATE + K.GUIDE_LIFT) },
      ...K.guideCoverItems('cover', d.guide, 'frame', 4),
      {
        type: 'leadNut',
        p: { d: 8 },
        name: 'T8 flanşlı somun',
        body: 'pusher',
        at: frame([-K.LEAD_NUT.flangeTop, 0, DOSE.z], [1, 0, 0], [0, 0, 1]),
        from: [-1, 0, 0],
      },
      ...K.LEAD_NUT.screws.map(([y, z]) =>
        K.buttonScrew(3, 10, [-3.5, y, DOSE.z + z], [1, 0, 0], { body: 'pusher', threads: 'pusher' }),
      ),
      {
        type: 'syringeBarrel',
        p: { d: DOSE.d, id: 15, L: DOSE.long, flange: 26 },
        name: 'Enjektör gövdesi (10 ml)',
        color: '#d9e2ea',
        at: compose(move(d.flange + DOSE.long, 0, DOSE.syringe - 13), spinZ(180)),
      },
      {
        type: 'syringePlunger',
        p: { id: 15, L: DOSE.plunger, head: 20 },
        name: 'Enjektör pistonu',
        body: 'pusher',
        at: compose(move(24.3 + DOSE.plunger, 0, DOSE.syringe - 10), spinZ(180)),
      },
    ];
  },
  motion: (d, p) => ({
    range: [0, (DOSE.travel / p.lead) * TAU],
    pose: q => ({
      screw: compose(move(0, 0, DOSE.z), spin([1, 0, 0], q), move(0, 0, -DOSE.z)),
      pusher: move(DOSE.first + (q / TAU) * p.lead, 0, 0),
    }),
  }),
});

const HELIX = { core: 7, depth: 7.5, pitch: 18 };
defineSet({
  id: 'archimedesPump',
  name: 'Arşimet vidası',
  topic: TOPIC,
  note: 'Yaklaşık 30° eğik konur, alt ucu suya girer; kolla çevrilir',
  search: 'arşimet vidası su burgu helezon pompa sulama archimedes screw',
  flowPart: 'screw',
  flow: () => (Math.PI * ((HELIX.core + HELIX.depth) ** 2 - HELIX.core ** 2) * HELIX.pitch * 0.25) / 1000,
  fields: {
    turns: count('Helis turu', 7, 4, 10),
    crank: size('Kol boyu', 34, 24, 45),
    gap: size('Hareket boşluğu', 0.4, 0.25, 0.6),
  },
  plan(p) {
    const height = HELIX.pitch * p.turns;
    const inside = HELIX.core + HELIX.depth + p.gap;
    return { height, inside, screwZ: 12, tube: height + 12 + 1, rod: height + 12 + 1 + 6 + 13 };
  },
  parts: {
    tube: {
      name: 'Boru',
      color: COLORS.base,
      build(k, d) {
        const r = d.inside + 2.4;
        const spout = K.hullSolid(k, [
          K.box(k, 3, 20, 26, r + 10, 0, d.tube - 26),
          K.box(k, 2, 20, 1, r - 3, 0, d.tube - 42),
        ]);
        const solid = K.unite(k, [
          K.cylinder(k, r, d.tube),
          K.cylinder(k, r + 9, 4),
          K.shift(k, K.cylinder(k, r, 9.1, 0, 0, 0, r + 9), 0, 0, d.tube - 13.1),
          K.cylinder(k, r + 9, 4, 0, 0, d.tube - 4),
          spout,
        ]);
        const inlets = K.around(
          3,
          1,
          (x, y, a) => K.turn(k, K.teeX(k, 3.6, 60, 30, 0, 8.4), 0, 0, (a * 180) / Math.PI),
          Math.PI / 3,
        );
        // Outlet with a gable roof, falling outwards
        const gable = (x, z) => [K.box(k, 1, 14, 9, x, 0, z), K.box(k, 1, 0.02, 16, x, 0, z)];
        const outlet = K.hullSolid(k, [...gable(r + 12, d.tube - 23), ...gable(r - 6, d.tube - 21)]);
        return K.cut(k, solid, [
          K.cylinder(k, d.inside, 300, 0, 0, -1),
          ...inlets,
          outlet,
          ...tubeScrews(d).flatMap(([x, y]) => [
            K.threadHole(k, 3, 5, x, y, -1),
            K.threadHole(k, 3, 20, x, y, d.tube - 10),
          ]),
        ]);
      },
    },
    screw: {
      name: 'Helis',
      color: COLORS.main,
      build(k, d) {
        const radius = (a, z) => {
          const u = z / HELIX.pitch - a / TAU;
          return HELIX.core + HELIX.depth * Math.min(0.96, Math.abs(2 * (u - Math.floor(u)) - 1));
        };
        return K.cut(k, K.helicalSolid(k, radius, d.height), [
          K.barBore(k, 0, 0, -1, 400),
          K.barX(k, 1.3, 20, 0, 0, d.height - 4),
        ]);
      },
    },
    foot: { name: 'Alt yatak', color: COLORS.light, build: (k, d, p) => tubeEnd(k, d, p, 4) },
    head: { name: 'Üst yatak', color: COLORS.light, build: (k, d, p) => tubeEnd(k, d, p, 6) },
    crank: { name: 'Çevirme kolu', color: COLORS.third, build: (k, d, p) => K.handCrank(k, p.crank) },
  },
  items(d) {
    const crank = move(0, 0, d.tube + 6.4);
    return [
      { part: 'tube' },
      { part: 'foot', at: compose(move(0, 0, 0), spinX(180)), from: [0, 0, -1] },
      ...tubeScrews(d).map(([x, y]) => K.flatScrew(3, 8, [x, y, -4], [0, 0, 1], { threads: 'tube' })),
      { part: 'screw', body: 'screw', at: move(0, 0, d.screwZ) },
      K.bar(8, d.rod + 3, [0, 0, -3.2], [0, 0, 1], { body: 'screw' }),
      { part: 'head', at: move(0, 0, d.tube) },
      ...tubeScrews(d).map(([x, y]) => K.flatScrew(3, 12, [x, y, d.tube + 6], [0, 0, -1], { threads: 'tube' })),
      { part: 'crank', body: 'screw', at: crank, driver: 1 },
      K.hubScrew(crank, 9, 'crank', { body: 'screw' }),
    ];
  },
  motion: () => ({ pose: q => ({ screw: spin([0, 0, 1], -q) }) }),
});
function tubeScrews(d) {
  return K.around(4, d.inside + 7, (x, y) => [x, y], Math.PI / 4);
}
function tubeEnd(k, d, p, t) {
  return K.cut(k, K.cylinder(k, d.inside + 11.4, t), [
    K.cylinder(k, 4 + p.gap / 2, 20, 0, 0, -1),
    ...tubeScrews(d).map(([x, y]) => K.A.countersink(k, 3, t, x, y, 0)),
  ]);
}

const BALL = { r: 10.5, flat: 7.4, half: 20, floor: 14, ringR: 8.5, ringW: 2, rim: 9.6, stem: 4 };
BALL.centre = BALL.floor + 1 + Math.sqrt((BALL.r + 1) ** 2 - BALL.ringR ** 2);
defineSet({
  id: 'ballValve',
  name: 'Küresel vana',
  topic: TOPIC,
  note: 'Çeyrek turda açılır kapanır; küre iki O-ring arasında döner',
  search: 'küresel vana ball valve musluk kapama su hortum çeyrek tur',
  fields: { bore: size('Geçiş çapı', 10, 6, 12), lever: size('Kol boyu', 45, 32, 60), gap: gapField },
  plan: p => ({ top: 2 * BALL.centre - BALL.floor, wall: BALL.half, socket: p.bore / 2 + 1.05, seat: BALL.r + 0.4 }),
  parts: {
    body: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const solid = K.roundedBox(k, 2 * BALL.half, 2 * BALL.half, 4, d.top);
        return K.cut(k, solid, [
          K.cylinder(k, d.socket, 9, 0, 0, -1),
          K.cylinder(k, p.bore / 2, 40, 0, 0, -1),
          ...seatCones(k, d, p, BALL.floor),
          K.cylinder(k, BALL.rim, 9, 0, 0, BALL.floor),
          K.cylinder(k, d.seat, 60, 0, 0, BALL.floor + 1.5),
          K.barX(k, BALL.stem + 0.15, 40, 20, 0, BALL.centre),
          stemCone(k, 0.15),
          ...square(15.5).map(([x, y]) => K.threadHole(k, 3, 20, x, y, d.top - 10)),
        ]);
      },
    },
    ball: {
      name: 'Küre',
      color: COLORS.main,
      build(k, d, p) {
        const sphere = K.shift(k, k.trash(k.M.sphere(BALL.r, 72)), 0, 0, BALL.flat);
        const flat = K.meet(k, sphere, K.box(k, 40, 40, 2 * BALL.flat));
        return K.cut(k, flat, [K.cylinder(k, p.bore / 2, 40, 0, 0, -1), K.box(k, 10, 3.3, 40, 7.5 + 5, 0, -1)]);
      },
    },
    stem: {
      name: 'Mil',
      color: COLORS.third,
      build(k) {
        // Stands on its outer end; the tongue on top enters the slot of the ball
        const length = BALL.half + 9 - 10.7;
        const round = K.meet(
          k,
          K.cylinder(k, BALL.stem, length),
          K.unite(k, [K.box(k, 40, 40, 60, 0, 0, 8.5), K.box(k, 40, 2 * BALL.stem, 40, 20 - 2.6, 0, -1)]),
        );
        const cone = K.cylinder(k, BALL.stem, 1.6, 0, 0, length - 1.6, BALL.stem + 1.55);
        const tongue = K.meet(k, K.box(k, 2.9, 7, 2.9, 0, 0, length - 0.01), K.cylinder(k, 4, 40));
        return K.cut(k, K.unite(k, [round, cone, tongue]), K.threadHole(k, 3, 9, 0, 0, -1));
      },
    },
    cover: {
      name: 'Kapak',
      color: COLORS.light,
      build(k, d, p) {
        // The rim holds the ring and centres the cap in the body
        const rim = K.extrude(k, K.cutOutline(k, K.circle(k, d.seat - 0.2), K.circle(k, BALL.rim)), 1.51, 0, 0, 11.99);
        const solid = K.unite(k, [K.roundedBox(k, 2 * BALL.half, 2 * BALL.half, 4, 12), rim]);
        return K.cut(k, solid, [
          K.cylinder(k, d.socket, 9, 0, 0, -1),
          K.cylinder(k, p.bore / 2, 40, 0, 0, -1),
          ...seatCones(k, d, p, 12),
          ...square(15.5).map(([x, y]) =>
            K.placed(k, K.A.countersink(k, 3, 12, 0, 0, 0), compose(move(x, y, 12), spinX(180))),
          ),
        ]);
      },
    },
    lever: {
      name: 'Kol',
      color: COLORS.dark,
      build(k, d, p) {
        const outline = K.strip(k, [0, 0], [0, p.lever], 8, 5.5);
        const hole = K.meetOutline(k, K.circle(k, BALL.stem + 0.12), K.rectangle(k, -2.72, -9, 20, 18));
        return K.cut(k, K.unite(k, [K.extrude(k, outline, 5), K.cylinder(k, 8, 8)]), [
          K.extrude(k, hole, 20, 0, 0, -1),
        ]);
      },
    },
  },
  items(d, p) {
    const stem = compose(move(BALL.half + 9, 0, 0), frame([0, 0, 0], [-1, 0, 0], [0, 0, -1]));
    return [
      { part: 'body' },
      ring(BALL.ringR * 2 - 2, BALL.ringW, move(0, 0, BALL.floor)),
      { part: 'stem', body: 'valve', at: stem, from: [1, 0, 0] },
      { part: 'ball', body: 'valve', at: move(0, 0, -BALL.flat) },
      ring(BALL.ringR * 2 - 2, BALL.ringW, move(0, 0, d.top - 2)),
      { part: 'cover', at: compose(move(0, 0, d.top + 12), spinX(180)) },
      ...square(15.5).map(([x, y]) => K.flatScrew(3, 20, [x, y, d.top + 12], [0, 0, -1], { threads: 'body' })),
      {
        part: 'lever',
        body: 'valve',
        at: frame([BALL.half + 0.6, 0, 0], [1, 0, 0], [0, 0, 1]),
        from: [1, 0, 0],
        driver: 1,
      },
      K.buttonScrew(3, 8, [BALL.half + 9.8, 0, 0], [-1, 0, 0], { body: 'valve', threads: 'stem' }),
      K.washer(3, [BALL.half + 9, 0, 0], [1, 0, 0], { body: 'valve' }),
      hose(2 * d.socket - 0.1, p.bore, [0, 0, 8], [0, 0, -1], 40),
      hose(2 * d.socket - 0.1, p.bore, [0, 0, d.top + 4], [0, 0, 1], 40),
    ];
  },
  motion: () => ({
    range: [0, Math.PI / 2],
    pose: q => ({ valve: compose(move(0, 0, BALL.centre), spin([1, 0, 0], q)) }),
  }),
});
/** Funnel under the hose stop, and room for the ball that dips into the passage */
function seatCones(k, d, p, face) {
  const b = p.bore / 2;
  const high = (6.6 - b) * 0.5;
  return [K.cylinder(k, d.socket, 1.2, 0, 0, 7.99, b), K.cylinder(k, b, high + 0.01, 0, 0, face - high, 6.6)];
}
/** Cone that keeps the stem from being pushed out of the body */
function stemCone(k, gap) {
  const T = frame([10.7 + 1.6, 0, BALL.centre], [-1, 0, 0], [0, 0, 1]);
  return K.placed(k, K.cylinder(k, BALL.stem + gap, 1.6 + 3, 0, 0, 0, BALL.stem + gap + 4.6), T);
}

const FLAP = { high: 26, shaft: 4, hub: 8.05 };
defineSet({
  id: 'butterflyValve',
  name: 'Kelebek vana',
  topic: TOPIC,
  note: 'Hava kanalı, toz emme ve kalın hortum için çeyrek turluk klape',
  search: 'kelebek vana klape damper butterfly valve hava kanal toz emme blast gate',
  fields: {
    bore: size('Geçiş çapı', 40, 30, 80),
    lever: size('Kol boyu', 45, 35, 70),
    gap: size('Hareket boşluğu', 0.4, 0.25, 0.6),
  },
  plan(p) {
    const r = p.bore / 2;
    // Edge corners of the turning disc stay inside the bore
    const disc = Math.sqrt((r - p.gap) ** 2 - 2.5 ** 2);
    const wall = r + 9;
    return { r, disc, wall, hubX: wall + 0.8, length: Math.ceil(wall + r + 5 + 0.8 + 11) };
  },
  parts: {
    body: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const outline = K.uniteOutline(k, [K.circle(k, d.r + 4), K.rectangle(k, -d.wall, -7, 2 * d.wall, 14)]);
        const flange = K.hullOutline(
          k,
          square(d.r + 1).map(([x, y]) => K.circle(k, 7, x, y)),
        );
        const solid = K.unite(k, [K.extrude(k, outline, FLAP.high), K.extrude(k, flange, 4)]);
        return K.cut(k, solid, [
          K.cylinder(k, d.r, 60, 0, 0, -1),
          K.barX(k, FLAP.shaft / 2 + 0.15, 300, 150 - d.wall + 3, 0, FLAP.high / 2),
          ...square(d.r + 1).map(([x, y]) => K.freeHole(k, 4, x, y)),
        ]);
      },
    },
    disc: {
      name: 'Klape',
      color: COLORS.main,
      build(k, d) {
        const solid = K.unite(k, [K.cylinder(k, d.disc, 5), K.cylinder(k, 5, 8.5)]);
        return K.cut(k, solid, [K.barX(k, FLAP.shaft / 2 + 0.06, 200, 0, 0, 2.5), K.threadHole(k, 3, 9, 0, 0, 2.5)]);
      },
    },
    lever: {
      name: 'Kol',
      color: COLORS.dark,
      build: (k, d, p) =>
        K.cut(
          k,
          K.unite(k, [K.extrude(k, K.strip(k, [0, 0], [0, p.lever], FLAP.hub, 5.5), 5), K.cylinder(k, FLAP.hub, 11)]),
          [K.cylinder(k, FLAP.shaft / 2 + 0.06, 40, 0, 0, -1), K.hubScrewHole(k, 8, FLAP.hub)],
        ),
    },
  },
  items(d) {
    const lever = frame([d.hubX, 0, 0], [1, 0, 0], [0, 1, 0]);
    return [
      { part: 'body' },
      { part: 'disc', body: 'flap', at: move(0, 0, -2.5) },
      K.bar(FLAP.shaft, d.length, [-d.wall + 3.4, 0, 0], [1, 0, 0], { body: 'flap' }),
      {
        type: 'setScrew',
        p: { m: 3, len: 4 },
        name: 'M3×4 setskur',
        body: 'flap',
        at: compose(move(0, 0, 6), spinX(180)),
        threads: 'disc',
      },
      { part: 'lever', body: 'flap', at: lever, from: [1, 0, 0], driver: 1 },
      K.hubScrew(lever, 8, 'lever', { body: 'flap' }, FLAP.hub),
    ];
  },
  motion: () => ({
    range: [0, Math.PI / 2],
    pose: q => ({ flap: compose(move(0, 0, FLAP.high / 2), spin([1, 0, 0], q)) }),
  }),
});

defineSet({
  id: 'checkValve',
  name: 'Yaylı çek valf',
  topic: TOPIC,
  note: 'Akış bilyeyi kaldırır, ters akışta yay kapatır',
  search: 'çek valf check valve tek yön klape bilye yay hortum geri akış',
  fields: { hose: choice('Hortum iç çapı', 8, [6, 8, 10]) },
  plan(p) {
    const bore = p.hose / 2 - 1.2;
    const chamber = 6.6;
    const ball = 5;
    // Seat cone in the lower body, chamber in the upper body
    return {
      bore,
      chamber,
      ball,
      low: chamber - bore,
      high: 15,
      screws: K.around(4, 13.2, (x, y) => [x, y], Math.PI / 4),
    };
  },
  parts: {
    outlet: {
      name: 'Çıkış gövdesi',
      color: COLORS.base,
      build(k, d, p) {
        const roof = d.chamber - d.bore;
        const solid = K.unite(k, [
          K.cylinder(k, 17.5, 5),
          K.cylinder(k, d.chamber + 2.6, d.high + roof + 1),
          barb(k, 0, 0, d.high + roof + 0.99, p.hose),
        ]);
        return K.cut(k, solid, [
          K.cylinder(k, d.chamber, d.high + 1, 0, 0, -1),
          K.cylinder(k, d.chamber, roof, 0, 0, d.high - 0.01, d.bore),
          K.cylinder(k, d.bore, 90),
          ...d.screws.map(([x, y]) => K.threadHole(k, 3, 4.6, x, y, -1)),
        ]);
      },
    },
    inlet: {
      name: 'Giriş gövdesi',
      color: COLORS.main,
      build(k, d, p) {
        const solid = K.unite(k, [
          K.cylinder(k, 17.5, 5),
          K.cylinder(k, d.chamber + 2.6, d.low + 4),
          barb(k, 0, 0, d.low + 3.99, p.hose),
        ]);
        return K.cut(k, solid, [
          K.cylinder(k, d.chamber, d.low, 0, 0, -0.01, d.bore),
          K.cylinder(k, d.bore, 90, 0, 0, 0),
          ...d.screws.map(([x, y]) => K.placed(k, K.A.countersink(k, 3, 5, 0, 0, 0), move(x, y, 0))),
        ]);
      },
    },
  },
  items: d => [
    { part: 'outlet' },
    K.ball(2 * d.ball, [0, 0, 0], { body: 'ball', driver: 1 }),
    { ...K.spring(8, 0.6, springRoom(d, 0), 5), body: 'spring' },
    { part: 'inlet', at: spinX(180), from: [0, 0, -1] },
    ...d.screws.map(([x, y]) => K.flatScrew(3, 8, [x, y, -5], [0, 0, 1], { threads: 'outlet' })),
  ],
  motion: d => ({
    range: [0, 3],
    pose: q => ({
      ball: move(0, 0, ballRest(d) + q),
      spring: K.springPose([0, 0, d.high + 2], [0, 0, -1], springRoom(d, q), springRoom(d, 0)),
    }),
  }),
});
/** Height of the ball centre when it rests on the 45 degree seat */
function ballRest(d) {
  return d.ball * Math.SQRT2 - d.chamber + 0.05;
}
/** Space of the spring between the roof of the chamber and the ball */
function springRoom(d, lift) {
  return d.high + 2 - ballRest(d) - lift - d.ball * 0.72;
}

const PINCH = { cam: 10, off: 2.3, closed: 1.5, z: 8.6, high: 8 };
defineSet({
  id: 'pinchValve',
  name: 'Servolu hortum kısma vanası',
  topic: TOPIC,
  note: 'Kam silikon hortumu ezip keser; sıvı yalnız hortuma değer',
  search: 'pinch valve hortum kısma solenoid vana servo sg90 silikon steril',
  fields: { hose: choice('Hortum dış çapı', 6, [5, 6]), gap: gapField },
  plan(p) {
    const anvil = PINCH.cam + PINCH.off + PINCH.closed;
    return {
      anvil,
      off: (p.hose - PINCH.closed) / 2 + 0.05,
      tubeZ: PINCH.z + PINCH.high / 2 + 0.2,
      top: PINCH.z + PINCH.high + 1.2,
    };
  },
  parts: {
    body: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const s = SERVOS.sg90;
        const y = pinchWall(d, p);
        const anvil = K.box(k, 60, 8, d.top - PLATE + 0.01, 0, y + 4, PLATE - 0.01);
        const blocks = [-1, 1].map(side =>
          K.box(k, 9, 34, d.top - PLATE + 0.01, side * 25.5, y - 17 + 0.01, PLATE - 0.01),
        );
        const solid = K.unite(k, [
          K.shift(k, K.roundedBox(k, 60, y + 8 + 21, 3, PLATE), 0, (y + 8 - 21) / 2, 0),
          anvil,
          ...blocks,
        ]);
        const groove = K.box(k, 90, p.hose + 0.3, 40, 0, y - p.hose / 2, d.tubeZ - p.hose / 2 - 0.1);
        return K.cut(k, solid, [
          K.box(k, s.length + 0.6, s.width + 0.5, 20, -s.offset, 0, -1),
          ...servoHoles('sg90').map(([x, yy]) => K.cylinder(k, 0.8, 5, x, yy, -1)),
          groove,
          ...pinchScrews(d, p).map(([x, yy]) => K.threadHole(k, 3, 20, x, yy, d.top - 9)),
        ]);
      },
    },
    cam: {
      name: 'Kam',
      color: COLORS.main,
      build: (k, d) =>
        K.cut(k, K.cylinder(k, PINCH.cam, PINCH.high, 0, -d.off), [
          K.cylinder(k, 2.42, 4.2, 0, 0, -1),
          K.cylinder(k, 1.2, 20),
          K.cylinder(k, 2.42, 1.5, 0, 0, 3.19, 1.1),
        ]),
    },
    lid: {
      name: 'Kapak',
      color: COLORS.light,
      build(k, d, p) {
        const y = pinchWall(d, p);
        return K.cut(k, K.shift(k, K.roundedBox(k, 60, y + 8 + 21, 3, 3), 0, (y + 8 - 21) / 2, 0), [
          K.cylinder(k, 4, 9, 0, 0, -1),
          ...pinchScrews(d, p).map(([x, yy]) => K.A.countersink(k, 3, 3, x, yy, 0)),
        ]);
      },
    },
  },
  items(d, p) {
    const s = SERVOS.sg90;
    return [
      { part: 'body' },
      K.servo('sg90', s, move(0, 0, s.earTop - s.height), { driver: 1 }),
      ...servoHoles('sg90').map(([x, y]) => K.headScrew(2, 6, [x, y, -2.5], [0, 0, 1], { threads: 'body' })),
      { part: 'cam', body: 'cam', at: move(0, 0, PINCH.z) },
      {
        type: 'siliconeTube',
        p: { d: p.hose, id: p.hose - 2, L: 90 },
        name: `Silikon hortum ${p.hose} mm`,
        body: 'hose',
        at: move(-45, -p.hose / 2, -p.hose / 2),
      },
      { part: 'lid', at: move(0, 0, d.top) },
      ...pinchScrews(d, p).map(([x, y]) => K.flatScrew(3, 10, [x, y, d.top + 3], [0, 0, -1], { threads: 'body' })),
    ];
  },
  motion(d, p) {
    const wall = pinchWall(d, p);
    return {
      range: [0, Math.PI],
      pose(q) {
        // Room left between the cam and the wall
        const room = wall - (PINCH.cam - d.off * Math.cos(q));
        return {
          cam: spin([0, 0, 1], q),
          hose: { ...move(0, wall, d.tubeZ), stretch: [1, Math.min(1, room / p.hose), 1] },
        };
      },
    };
  },
});
/** Inner face of the wall the hose is pressed against */
function pinchWall(d, p) {
  return PINCH.cam - d.off + p.hose + 0.1;
}
function pinchScrews(d, p) {
  const y = pinchWall(d, p);
  return [
    [-25.5, y + 4],
    [25.5, y + 4],
    [-25.5, -11],
    [25.5, -11],
  ];
}

const PLUG = { r: 9, floor: 6, high: 26, axis: 13, passage: 3, hose: 4.05, half: 18, lid: 4, stem: 5 };
/** Turning plug with two O-ring grooves. openings: angles of the radial passages in degrees */
function valvePlug(k, p, openings) {
  const r = PLUG.r;
  const groove = z => [
    [r, z],
    [r - 1.4, z],
    [r - 1.4, z + 1.9],
    [r, z + 3.3],
  ];
  const profile = [
    [0, 0],
    [r, 0],
    ...groove(1.4),
    ...groove(PLUG.high - 5.6),
    [r, PLUG.high],
    [PLUG.stem, PLUG.high],
    [PLUG.stem, PLUG.high + PLUG.lid + 9],
    [0, PLUG.high + PLUG.lid + 9],
  ];
  const stem = K.meet(
    k,
    K.revolve(k, profile),
    K.unite(k, [K.cylinder(k, 40, PLUG.high + PLUG.lid + 0.5), K.box(k, 7.4, 40, 90)]),
  );
  // Pointed roof: the joined passages have no flat ceiling
  const drop = K.hullOutline(k, [K.circle(k, PLUG.passage), K.circle(k, 0.05, 0, PLUG.passage * 1.4)]);
  const bores = openings.map(a =>
    K.placed(k, K.extrude(k, drop, 20), frame([0, 0, PLUG.axis], [...K.polar(1, (a * Math.PI) / 180), 0], [0, 0, 1])),
  );
  const elbow = K.unite(k, [
    K.shift(k, k.trash(k.M.sphere(PLUG.passage, 32)), 0, 0, PLUG.axis),
    K.cylinder(k, 2.1, 2.1, 0, 0, PLUG.axis + 2.1, 0.05),
  ]);
  return K.cut(k, stem, [...bores, elbow, K.threadHole(k, 3, 20, 0, 0, PLUG.high + 2)]);
}
/** Lever with the slot for the flat plug stem; points along +x of the plug, or along +y when it is turned */
function plugLever(k, length, turned = false) {
  const end = turned ? [0, length] : [length, 0];
  const solid = K.unite(k, [K.extrude(k, K.strip(k, [0, 0], end, 9, 5), 5), K.cylinder(k, 9, 8)]);
  const slot = K.meetOutline(k, K.circle(k, PLUG.stem + 0.12), K.rectangle(k, -3.82, -20, 7.64, 40));
  return K.cut(k, solid, K.extrude(k, slot, 20, 0, 0, -1));
}
/** Plug, rings, lever and screw of one valve */
function plugItems(body, name, driver) {
  const place = { body };
  const top = PLUG.high + PLUG.lid + 0.8;
  return [
    { part: 'plug', name, at: move(0, 0, 0), ...place },
    ...[1.4, PLUG.high - 5.6].map(z => ring(15, 1.8, move(0, 0, z), place)),
    { part: 'lever', at: move(0, 0, top), ...place, ...(driver ? { driver: 1 } : {}) },
    K.washer(3, [0, 0, top + 8.2], [0, 0, 1], place),
    K.buttonScrew(3, 12, [0, 0, top + 9], [0, 0, -1], { ...place, threads: 'plug' }),
  ];
}
defineSet({
  id: 'threeWayValve',
  name: 'Üç yollu vana',
  topic: TOPIC,
  note: 'L geçişli tapa akışı iki çıkıştan birine yönlendirir. 8 mm hortum',
  search: 'üç yollu vana three way valve yönlendirme tapa musluk L port',
  fields: { lever: size('Kol boyu', 36, 25, 50), gap: size('Hareket boşluğu', 0.15, 0.1, 0.3) },
  plan: () => ({ z: PLUG.floor + 0.2, top: PLUG.floor + PLUG.high + 0.4 }),
  parts: {
    body: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const solid = K.roundedBox(k, 2 * PLUG.half, 2 * PLUG.half, 4, d.top);
        const port = a =>
          K.turn(
            k,
            K.unite(k, [
              K.barX(k, PLUG.passage, 30, 15, 0, d.z + PLUG.axis),
              K.barX(k, PLUG.hose, 20, 11.5 + 10, 0, d.z + PLUG.axis),
            ]),
            0,
            0,
            a,
          );
        return K.cut(k, solid, [
          K.cylinder(k, PLUG.r + p.gap, 60, 0, 0, PLUG.floor),
          port(0),
          port(90),
          port(180),
          ...square(14).map(([x, y]) => K.threadHole(k, 3, 20, x, y, d.top - 9)),
        ]);
      },
    },
    plug: { name: 'Tapa', color: COLORS.main, build: (k, d, p) => valvePlug(k, p, [0, 90]) },
    lid: {
      name: 'Kapak',
      color: COLORS.light,
      build: (k, d, p) =>
        K.cut(k, K.roundedBox(k, 2 * PLUG.half, 2 * PLUG.half, 4, PLUG.lid), [
          K.cylinder(k, PLUG.stem + p.gap, 20, 0, 0, -1),
          ...square(14).map(([x, y]) => K.A.countersink(k, 3, PLUG.lid, x, y, 0)),
        ]),
    },
    lever: { name: 'Kol', color: COLORS.dark, build: (k, d, p) => plugLever(k, p.lever) },
  },
  items: d => [
    { part: 'body' },
    ...plugItems('plug', 'Tapa', true).slice(0, 3),
    { part: 'lid', at: move(0, 0, d.top) },
    ...square(14).map(([x, y]) => K.flatScrew(3, 10, [x, y, d.top + PLUG.lid], [0, 0, -1], { threads: 'body' })),
    ...plugItems('plug', 'Tapa', true).slice(3),
    ...[0, 90, 180].map(a =>
      hose(8, 6, [...K.polar(12, (a * Math.PI) / 180), d.z + PLUG.axis], [...K.polar(1, (a * Math.PI) / 180), 0], 40),
    ),
  ],
  motion: d => ({ range: [0, Math.PI / 2], pose: q => ({ plug: compose(move(0, 0, d.z), spin([0, 0, 1], q)) }) }),
});

defineSet({
  id: 'valveManifold',
  name: 'Vanalı dağıtıcı',
  topic: TOPIC,
  note: 'Tek girişten her çıkışı ayrı açılan sulama dağıtıcısı. 8 mm hortum',
  search: 'manifold dağıtıcı vana sulama damla kolektör musluk çoklu',
  fields: {
    outlets: count('Çıkış sayısı', 3, 2, 4),
    pitch: size('Vana aralığı', 32, 30, 40),
    gap: size('Hareket boşluğu', 0.15, 0.1, 0.3),
  },
  plan(p) {
    const spots = Array.from({ length: p.outlets }, (_, i) => (i - (p.outlets - 1) / 2) * p.pitch);
    return { spots, z: PLUG.floor + 0.2, top: PLUG.floor + PLUG.high + 0.4, length: p.outlets * p.pitch + 6 };
  },
  parts: {
    body: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const solid = K.shift(k, K.roundedBox(k, d.length, 2 * PLUG.half + 12, 4, d.top), 0, 6, 0);
        const z = d.z + PLUG.axis;
        const feed = [
          K.teeX(k, 3.5, d.length - 14, 8, PLUG.half + 2, z),
          K.barX(k, PLUG.hose, 14, d.length / 2 - 2, PLUG.half + 2, z),
        ];
        const ways = d.spots.flatMap(x => [
          K.teeY(k, PLUG.passage, 40, x, 0, z),
          K.barY(k, PLUG.hose, 10, x, -PLUG.half + 1.5, z),
        ]);
        return K.cut(k, solid, [
          ...feed,
          ...ways,
          ...d.spots.map(x => K.cylinder(k, PLUG.r + p.gap, 60, x, 0, PLUG.floor)),
          ...manifoldScrews(d).map(([x, y]) => K.threadHole(k, 3, 20, x, y, d.top - 9)),
        ]);
      },
    },
    plug: { name: 'Tapa', color: COLORS.main, build: (k, d, p) => valvePlug(k, p, [90, -90]) },
    lid: {
      name: 'Kapak',
      color: COLORS.light,
      build: (k, d, p) =>
        K.cut(k, K.shift(k, K.roundedBox(k, d.length, 2 * PLUG.half + 12, 4, PLUG.lid), 0, 6, 0), [
          ...d.spots.map(x => K.cylinder(k, PLUG.stem + p.gap, 20, x, 0, -1)),
          ...manifoldScrews(d).map(([x, y]) => K.A.countersink(k, 3, PLUG.lid, x, y, 0)),
        ]),
    },
    lever: { name: 'Kol', color: COLORS.dark, build: k => plugLever(k, 15, true) },
  },
  items(d) {
    const valves = d.spots.map((x, i) => plugItems(`plug${i}`, `Tapa ${i + 1}`, i === 0));
    return [
      { part: 'body' },
      ...valves.flatMap(list => list.slice(0, 3)),
      { part: 'lid', at: move(0, 0, d.top) },
      ...manifoldScrews(d).map(([x, y]) =>
        K.flatScrew(3, 10, [x, y, d.top + PLUG.lid], [0, 0, -1], { threads: 'body' }),
      ),
      ...valves.flatMap(list => list.slice(3)),
      hose(8, 6, [d.length / 2 - 8.5, PLUG.half + 2, d.z + PLUG.axis], [1, 0, 0], 40, { name: 'Giriş hortumu 8 mm' }),
      ...d.spots.map(x => hose(8, 6, [x, -PLUG.half + 6, d.z + PLUG.axis], [0, -1, 0], 35)),
    ];
  },
  motion: (d, p) => ({
    // The valves open one after the other
    range: [0, (p.outlets * Math.PI) / 2],
    pose: q =>
      Object.fromEntries(
        d.spots.map((x, i) => [
          `plug${i}`,
          compose(
            move(x, 0, d.z),
            spin([0, 0, 1], -Math.PI / 2 + Math.min(Math.PI / 2, Math.max(0, q - (i * Math.PI) / 2))),
          ),
        ]),
      ),
  }),
});
function manifoldScrews(d) {
  const x = d.length / 2 - 5;
  return [
    ...square(x, 1).map(([a, b]) => [a, 6 + b * 18]),
    ...d.spots.slice(1).map((s, i) => [(s + d.spots[i]) / 2, -12]),
  ];
}

const WHEEL = { wall: 8, plate: 3 };
defineSet({
  id: 'waterWheel',
  name: 'Su çarkı',
  topic: TOPIC,
  note: 'Dere, musluk ya da oluk suyuyla döner; mil ucundan iş alınır',
  search: 'su çarkı değirmen water wheel türbin dere mini hidro kanat 608',
  fields: {
    r: size('Çark yarıçapı', 50, 40, 80),
    width: size('Kanat genişliği', 30, 20, 50),
    blades: count('Kanat sayısı', 10, 6, 16),
  },
  plan(p) {
    const wheel = p.width + 2 * WHEEL.plate;
    const axis = p.r + 12;
    const wall = wheel / 2 + 2;
    return { wheel, axis, wall, rod: 2 * (wall + WHEEL.wall) + 16, inner: 24 };
  },
  parts: {
    stand: {
      name: 'Sehpa',
      color: COLORS.base,
      build(k, d, p) {
        const outline = K.hullOutline(k, [K.circle(k, 15, 0, d.axis), K.rectangle(k, -p.r * 0.7, 0, p.r * 1.4, PLATE)]);
        const wall = side => {
          const y0 = side > 0 ? d.wall : -d.wall - WHEEL.wall;
          return K.shift(k, K.turn(k, K.extrude(k, outline, WHEEL.wall), 90, 0, 0), 0, y0 + WHEEL.wall, 0);
        };
        const plate = K.box(k, p.r * 1.4, 2 * (d.wall + WHEEL.wall), PLATE);
        const pockets = [-1, 1].map(s => K.teeY(k, 11.1, 7.2, 0, s * (d.wall + 3.6), d.axis));
        return K.cut(k, K.unite(k, [plate, wall(1), wall(-1)]), [
          ...pockets,
          K.teeY(k, 6, 300, 0, 0, d.axis),
          K.box(k, p.r * 0.9, 2 * d.wall - 12, 20, 0, 0, -1),
          ...[-1, 1].map(s => K.A.countersink(k, 4, PLATE, s * p.r * 0.58, 0, 0)),
        ]);
      },
    },
    wheel: {
      name: 'Çark',
      color: COLORS.main,
      build(k, d, p) {
        const blades = wheelBlades(k, d, p);
        const tall = p.width + WHEEL.plate;
        const solid = K.unite(k, [
          K.cylinder(k, p.r, WHEEL.plate),
          K.extrude(k, blades, p.width, 0, 0, WHEEL.plate - 0.01),
          K.extrude(
            k,
            K.cutOutline(k, K.circle(k, d.inner), K.circle(k, d.inner - 2.4)),
            p.width,
            0,
            0,
            WHEEL.plate - 0.01,
          ),
          K.cylinder(k, K.HUB, tall),
          ...wheelScrews().map(([x, y]) => K.cylinder(k, 3.8, tall, x, y)),
        ]);
        return K.cut(k, solid, [
          K.barBore(k),
          ...wheelScrews().map(([x, y]) => K.threadHole(k, 3, 20, x, y, tall - 12)),
        ]);
      },
    },
    side: {
      name: 'Yan disk',
      color: COLORS.main,
      build: (k, d, p) =>
        K.cut(k, K.unite(k, [K.cylinder(k, p.r, WHEEL.plate)]), [
          K.barBore(k),
          ...wheelScrews().map(([x, y]) => K.A.countersink(k, 3, WHEEL.plate, x, y, 0)),
        ]),
    },
    flange: { name: 'Çıkış flanşı', color: COLORS.light, build: k => K.outputFlange(k) },
    stop: {
      name: 'Bilezik',
      color: COLORS.third,
      build: k => K.cut(k, K.cylinder(k, K.HUB, 7), [K.barBore(k), K.hubScrewHole(k, 3.5)]),
    },
  },
  items(d, p) {
    const along = (y, side) => frame([0, y, 0], [0, side, 0], [0, 0, 1]);
    const out = d.wall + WHEEL.wall;
    const flange = along(out + 0.8, 1);
    const stop = along(-out - 0.8, -1);
    const half = d.wheel / 2;
    return [
      { part: 'stand' },
      ...[-1, 1].map(s => K.bearing(608, [0, s * d.wall, d.axis], [0, s, 0], { from: [0, -s, 0] })),
      { part: 'wheel', body: 'wheel', at: along(-half, 1) },
      { part: 'side', body: 'wheel', at: along(half - WHEEL.plate, 1) },
      ...wheelScrews().map(([x, y]) => {
        const T = compose(along(half, 1), move(x, y, 0));
        return {
          type: 'countersunkScrew',
          p: { m: 3, len: 10 },
          name: 'M3×10 havşa vida',
          body: 'wheel',
          at: compose(T, spinX(180), move(0, 0, 0.05)),
          from: [0, 1, 0],
          threads: 'wheel',
        };
      }),
      K.bar(8, d.rod + 3, [0, -out - 7.4, 0], [0, 1, 0], { body: 'wheel' }),
      { part: 'flange', body: 'wheel', at: flange, from: [0, 1, 0], driver: 1 },
      K.hubScrew(flange, 8.5, 'flange', { body: 'wheel' }),
      { part: 'stop', body: 'wheel', at: stop, from: [0, -1, 0] },
      K.hubScrew(stop, 3.5, 'stop', { body: 'wheel' }),
    ];
  },
  motion: d => ({ pose: q => ({ wheel: compose(move(0, 0, d.axis), spin([0, 1, 0], q)) }) }),
});
function wheelScrews() {
  return K.around(4, 16, (x, y) => [x, y], Math.PI / 4);
}
/** Curved buckets between the inner drum and the rim */
function wheelBlades(k, d, p) {
  const span = p.r - d.inner;
  return K.uniteOutline(
    k,
    K.around(p.blades, 1, (x, y, a) => {
      const points = [0, 0.25, 0.5, 0.75, 1].map(u =>
        K.polar(d.inner - 1 + (span + 0.6) * u, a + (0.45 * u * u * span) / p.r),
      );
      return K.uniteOutline(
        k,
        points.slice(1).map((q, i) => K.strip(k, points[i], q, 0.95)),
      );
    }),
  );
}
