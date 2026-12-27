// Second group of linkages: cam, toggle clamp, pantograph, rack drive, iris, tongs and ratchet.
import { COLORS, choice, count, defineSet, size } from './mechanisms-core.js';
import * as K from './mechanisms-kit.js';
import { gearProfile as gearOutline } from './primitives.js';
import { camLift, camOutline } from '../motion/couplings.js';
import { createLinkage, pointOn } from '../motion/linkage.js';
import { planar } from '../motion/transform.js';

const { move, compose, spinX, TAU } = K;
const TOPIC = 'linkage';
const PLATE = 5;
const LINK = 5;
const gapField = size('Hareket boşluğu', 0.25, 0.15, 0.4);
const lift = poses => Object.fromEntries(Object.entries(poses).map(([body, pose]) => [body, planar(pose)]));

const CAM = { hub: 3.8, thick: 5, z: 6 };
defineSet({
  id: 'camFollower',
  name: 'Kam ve itici',
  topic: TOPIC,
  note: 'Duraklamalı kam, rulmanlı ve yaylı itici',
  search: 'kam eksantrik itici takipçi yay cam follower',
  fields: { lift: size('Kalkma', 8, 4, 12), base: size('Kam taban yarıçapı', 17, 15, 20), gap: gapField },
  plan(p) {
    const roller = 5;
    const front = 8;
    const block = 30;
    const start = p.base + roller; // roller centre with the cam on its low side
    const wall = start + p.lift + front + block + 11;
    const guide = { x0: p.base + p.lift + 2, x1: wall, z: PLATE, width: 20, gap: p.gap };
    const springZ = PLATE + 0.2 + 3.5;
    const drawn = wall + 3 - (start + front + block - 5);
    return {
      roller,
      front,
      block,
      start,
      wall,
      guide,
      springZ,
      drawn,
      half: K.guideOutside(20, p.gap) + 1,
      law: q => camLift(q, p.lift),
    };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const x1 = d.wall + 8;
        const plate = K.unite(k, [
          K.roundedBox(k, x1 + 25, 2 * d.half, 5, PLATE, (x1 - 25) / 2, 0),
          ...K.guideWalls(k, d.guide),
          K.box(k, 8, 2 * d.half - 6, 7.4, d.wall + 4, 0, PLATE - 0.01),
        ]);
        return K.cut(k, plate, [
          ...K.motorOpenings(k, PLATE),
          ...K.guideHoles(k, d.guide, 4),
          K.barX(k, 3.4, 6, d.wall, 0, d.springZ),
        ]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 9) },
    cam: {
      name: 'Kam',
      color: COLORS.main,
      build(k, d, p) {
        const outline = camOutline(d.law, p.base, d.roller).map(([x, y]) => [y, x]); // follower on +x, seen from below
        const solid = K.unite(k, [
          K.extrude(k, K.polygon(k, outline), CAM.thick),
          K.cylinder(k, 9, CAM.hub, 0, 0, CAM.thick - 0.01),
        ]);
        return K.cut(k, solid, k.trash(K.shaftBore(k, 5, 20).mirror([0, 1, 0])));
      },
    },
    follower: {
      name: 'İtici',
      color: COLORS.second,
      build(k, d) {
        const middle = d.front + d.block / 2;
        const nose = K.extrude(k, K.strip(k, [0, 0], [d.front + 6, 0], 6), 3.8);
        const solid = K.unite(k, [
          K.shift(k, K.guideBlock(k, d.block, 20, 6.8), middle, 0, 0),
          nose,
          K.rollerSeat(k, 0, 0, 3.8, 0.9),
        ]);
        return K.cut(k, solid, [
          K.threadHole(k, 3, 9, 0, 0, 0.6),
          K.barX(k, 3.4, 10, d.front + d.block, 0, 3.5),
          ...[-6, 6].map(x => K.threadHole(k, 3, 9, middle - 3 + x, 0, 1.4)),
        ]);
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
  },
  items: d => [
    { part: 'frame' },
    ...K.motorStack(PLATE, 9),
    { part: 'follower', body: 'follower', at: move(0, 0, PLATE + 0.2) },
    ...K.rollerItems(0, 0, PLATE + 4, 0.9, 3, 'follower', { body: 'follower' }),
    K.spring(6, 0.7, d.drawn, 7, { body: 'spring', from: [0, 0, 1] }),
    ...K.guideCoverItems('cover', d.guide, 'frame', 4),
    { part: 'cam', body: 'cam', at: compose(move(0, 0, CAM.z + CAM.hub + CAM.thick), spinX(180)) },
  ],
  motion: d => ({
    pose(q) {
      const shift = d.law(q);
      return {
        cam: planar([0, 0, q]),
        follower: planar([d.start + shift, 0, 0]),
        spring: K.springPose([d.wall + 3, 0, d.springZ], [-1, 0, 0], d.drawn - shift, d.drawn),
      };
    },
  }),
});

const ARM = 8; // thickness of the clamp arm, the spindle screw goes through it
const ARM_TOP = PLATE + 1 + ARM;
defineSet({
  id: 'toggleClamp',
  name: 'Mafsallı bastırma (toggle)',
  topic: 'workshop',
  note: 'Kol ölü noktayı geçince parça sıkılı kalır',
  search: 'toggle clamp mafsallı sıkma kelepçe bastırma fikstür ölü nokta',
  fields: { reach: size('Kol uzunluğu', 60, 48, 75), grip: size('Tutamak boyu', 70, 55, 90), gap: gapField },
  plan(p) {
    const base = [-32, 30]; // link pivot on the plate
    const onArm = [12, 14]; // handle joint on the arm
    const line = Math.atan2(onArm[1] - base[1], onArm[0] - base[0]);
    const span = Math.hypot(onArm[1] - base[1], onArm[0] - base[0]);
    const link = span / 2;
    const over = (3 * Math.PI) / 180;
    const linkage = createLinkage({
      bodies: { arm: [0, 0, 0], link: [...base, line], handle: [...onArm, line + Math.PI] },
      joints: [
        {
          type: 'pin',
          a: 'ground',
          b: 'arm',
          at: [
            [0, 0],
            [0, 0],
          ],
        },
        { type: 'pin', a: 'ground', b: 'link', at: [base, [0, 0]] },
        { type: 'pin', a: 'arm', b: 'handle', at: [onArm, [0, 0]] },
        {
          type: 'pin',
          a: 'link',
          b: 'handle',
          at: [
            [link, 0],
            [link, 0],
          ],
        },
      ],
      drivers: [{ type: 'turn', body: 'handle', start: line + Math.PI }],
    });
    const open = 1;
    const pose = linkage.motion(over, -open, { steps: 120 });
    const stop = pointOn(pose(over).link, [link * 0.5, -11.1]); // the link rests on this pin when closed
    return { base, onArm, line, link, over, open, pose, stop };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const spots = [
          [d.base[0], d.base[1], 13],
          [0, 0, 13],
          [-32, -26, 8],
          [p.reach - 2, -38, 10],
          [p.reach - 2, -28, 10],
        ];
        const outline = K.hullOutline(
          k,
          spots.map(([x, y, r]) => K.circle(k, r, x, y)),
        );
        const pads = [[0, 0], d.base].flatMap(([x, y]) => [
          K.cylinder(k, 7, 0.6, x, y, PLATE - 0.1),
          K.pivotPost(k, x, y, PLATE + 0.5, ARM),
        ]);
        const anvil = K.roundedBox(k, 18, 10, 2, ARM + 3, p.reach - 2, -41, PLATE - 0.01);
        const solid = K.unite(k, [
          K.extrude(k, outline, PLATE),
          ...pads,
          anvil,
          K.cylinder(k, 3, ARM, ...d.stop, PLATE - 0.01),
        ]);
        return K.cut(k, solid, [
          ...[[0, 0], d.base].map(([x, y]) => K.pivotHole(k, x, y, PLATE + 0.5, ARM, 4)),
          ...[
            [-32, -26],
            [20, -26],
          ].map(([x, y]) => K.A.countersink(k, 4, PLATE, x, y, 0)),
        ]);
      },
    },
    arm: {
      name: 'Baskı kolu',
      color: COLORS.main,
      build(k, d, p) {
        const outline = K.uniteOutline(k, [
          K.strip(k, [0, 0], [p.reach, 0], 9.5, 7),
          K.hullOutline(k, [K.circle(k, 9.5), K.circle(k, 8, ...d.onArm), K.circle(k, 7, 24, 0)]),
        ]);
        const solid = K.unite(k, [K.extrude(k, outline, ARM), K.pivotPost(k, ...d.onArm, ARM, LINK)]);
        return K.cut(k, solid, [
          K.pivotBore(k, 0, 0, p.gap),
          K.pivotHole(k, ...d.onArm, ARM, LINK, 6),
          K.barY(k, 2.3, 40, p.reach - 2, 0, ARM / 2),
        ]);
      },
    },
    link: {
      name: 'Bağlantı kolu',
      color: COLORS.second,
      build(k, d, p) {
        const solid = K.unite(k, [
          K.extrude(k, K.strip(k, [0, 0], [d.link, 0], 8), ARM),
          K.pivotPost(k, d.link, 0, ARM, LINK),
        ]);
        return K.cut(k, solid, [K.pivotBore(k, 0, 0, p.gap), K.pivotHole(k, d.link, 0, ARM, LINK, 6)]);
      },
    },
    handle: {
      name: 'Tutamak',
      color: COLORS.third,
      build(k, d, p) {
        const kind = K.polar(p.grip, Math.PI + 1.05);
        const outline = K.uniteOutline(k, [K.strip(k, [0, 0], [d.link, 0], 8), K.strip(k, [0, 0], kind, 8, 9)]);
        return K.cut(k, K.extrude(k, outline, LINK), [K.pivotBore(k, 0, 0, p.gap), K.pivotBore(k, d.link, 0, p.gap)]);
      },
    },
  },
  items: (d, p) => [
    { part: 'frame' },
    { part: 'arm', body: 'arm', at: move(0, 0, PLATE + 1) },
    { part: 'link', body: 'link', at: move(0, 0, PLATE + 1) },
    ...K.pivotScrew(0, 0, PLATE + 0.5, ARM, 4, 'frame'),
    ...K.pivotScrew(...d.base, PLATE + 0.5, ARM, 4, 'frame'),
    { part: 'handle', body: 'handle', at: move(0, 0, ARM_TOP + 0.55), driver: 1 },
    ...K.pivotScrew(...d.onArm, ARM_TOP, LINK, 6, 'arm', { body: 'arm' }),
    ...K.pivotScrew(d.link, 0, ARM_TOP, LINK, 6, 'link', { body: 'link' }),
    {
      type: 'hexBolt',
      p: { m: 5, len: 30 },
      name: 'M5×30 baskı cıvatası',
      body: 'arm',
      at: compose(move(p.reach - 2, -28, PLATE + 1 + ARM / 2), K.pointZ([0, 1, 0]), move(0, 0, -3.5)),
      from: [0, -1, 0],
      threads: 'arm',
    },
  ],
  // The value runs from closed (past the dead centre) to open
  motion: d => ({ range: [0, d.open + d.over], pose: q => lift(d.pose(d.over - q)) }),
});

const PEN = { d: 8, bore: 4.15, wall: 8.15 };
const penScrew = (x, y, z, extra) => K.buttonScrew(3, 4, [x, y - PEN.wall, z], [0, 1, 0], extra);
defineSet({
  id: 'pantograph',
  name: 'Pantograf',
  topic: TOPIC,
  note: 'İzleme ucunun çizdiğini yarı ölçekte çizer, 8 mm kalem',
  search: 'pantograf kopya çizim küçültme kalem ölçek',
  fields: { arm: size('Kısa kol boyu', 45, 42, 54), gap: gapField },
  plan: p => ({ low: PLATE + 1, high: PLATE + 1 + LINK + 0.55 }),
  parts: {
    base: {
      name: 'Taban',
      color: COLORS.base,
      build(k) {
        const outline = K.hullOutline(k, [K.circle(k, 13), K.circle(k, 9, -48, 26), K.circle(k, 9, -48, -26)]);
        const solid = K.unite(k, [
          K.extrude(k, outline, PLATE),
          K.pivotPost(k, 0, 0, PLATE + 0.6, LINK),
          K.cylinder(k, 7, 0.7, 0, 0, PLATE - 0.1),
        ]);
        return K.cut(k, solid, [
          K.pivotHole(k, 0, 0, PLATE + 0.6, LINK, 4),
          ...[-26, 26].map(y => K.A.countersink(k, 4, PLATE, -48, y, 0)),
        ]);
      },
    },
    mainArm: {
      name: 'Ana kol',
      color: COLORS.main,
      build(k, d, p) {
        const solid = K.unite(k, [
          K.extrude(k, K.strip(k, [0, 0], [2 * p.arm, 0], 8), LINK),
          K.pivotPost(k, p.arm, 0, LINK, LINK),
          K.pivotPost(k, 2 * p.arm, 0, LINK, LINK),
        ]);
        return K.cut(k, solid, [
          K.pivotBore(k, 0, 0, p.gap),
          K.pivotHole(k, p.arm, 0, LINK, LINK, 4),
          K.pivotHole(k, 2 * p.arm, 0, LINK, LINK, 4),
        ]);
      },
    },
    traceArm: {
      name: 'İzleme kolu',
      color: COLORS.third,
      build(k, d, p) {
        const solid = K.unite(k, [
          K.extrude(k, K.strip(k, [0, 0], [2 * p.arm, 0], 8), LINK),
          K.cylinder(k, PEN.wall, 14, 2 * p.arm, 0),
        ]);
        return K.cut(k, solid, [
          K.pivotBore(k, 0, 0, p.gap),
          K.pivotBore(k, p.arm, 0, p.gap),
          K.cylinder(k, PEN.bore, 30, 2 * p.arm, 0, -1),
          K.barY(k, 1.3, 10, 2 * p.arm, -8, 10),
        ]);
      },
    },
    sideArm: {
      name: 'Yan kol',
      color: COLORS.second,
      build: (k, d, p) =>
        K.cut(k, K.extrude(k, K.strip(k, [0, 0], [p.arm, 0], 8, 12.5), LINK), [
          K.pivotBore(k, 0, 0, p.gap),
          K.cylinder(k, PEN.wall + p.gap, 9, p.arm, 0, -1),
        ]),
    },
    penArm: {
      name: 'Kalem kolu',
      color: COLORS.light,
      build(k, d, p) {
        const solid = K.unite(k, [
          K.extrude(k, K.strip(k, [0, 0], [p.arm, 0], 8, 11), LINK),
          K.pivotPost(k, 0, 0, LINK, LINK),
          K.cylinder(k, PEN.wall, LINK + 16, p.arm, 0),
        ]);
        return K.cut(k, solid, [
          K.pivotHole(k, 0, 0, LINK, LINK, 4),
          K.cylinder(k, PEN.bore, 40, p.arm, 0, -1),
          K.barY(k, 1.3, 10, p.arm, -8, LINK + 11),
        ]);
      },
    },
  },
  items: (d, p) => [
    { part: 'base' },
    { part: 'mainArm', body: 'main', at: move(0, 0, d.low + 0.1) },
    ...K.pivotScrew(0, 0, PLATE + 0.6, LINK, 4, 'base'),
    { part: 'penArm', body: 'pen', at: move(0, 0, d.low + 0.1) },
    { part: 'traceArm', body: 'trace', at: move(0, 0, d.high + 0.1) },
    { part: 'sideArm', body: 'side', at: move(0, 0, d.high + 0.1) },
    ...K.pivotScrew(p.arm, 0, d.low + 0.1 + LINK, LINK, 4, 'mainArm', { body: 'main' }),
    ...K.pivotScrew(2 * p.arm, 0, d.low + 0.1 + LINK, LINK, 4, 'mainArm', { body: 'main' }),
    ...K.pivotScrew(0, 0, d.low + 0.1 + LINK, LINK, 4, 'penArm', { body: 'pen' }),
    K.bar(8, 60, [2 * p.arm, 0, 0.3], [0, 0, 1], {
      body: 'trace',
      name: 'İzleme ucu (8 mm)',
      color: '#b5514f',
      driver: 1,
    }),
    penScrew(2 * p.arm, 0, d.high + 10.1, { body: 'trace', threads: 'traceArm' }),
    K.bar(8, 60, [p.arm, 0, 0.3], [0, 0, 1], { body: 'pen', name: 'Kalem (8 mm)', color: '#2f6fb0' }),
    penScrew(p.arm, 0, d.low + 0.1 + LINK + 11, { body: 'pen', threads: 'penArm' }),
  ],
  // The tracing pin runs round a circle; the pen draws it at half size
  motion: (d, p) => ({
    pose(q) {
      const x = p.arm * (2.45 + 0.42 * Math.cos(q));
      const y = p.arm * 0.42 * Math.sin(q);
      const reach = Math.hypot(x, y);
      const middle = Math.atan2(y, x);
      const open = Math.acos(reach / (4 * p.arm));
      const a = middle + open;
      const b = middle - open;
      const corner = K.polar(2 * p.arm, a);
      const half = K.polar(p.arm, a);
      const back = K.polar(p.arm, b);
      return lift({
        main: [0, 0, a],
        trace: [...corner, b],
        side: [...half, b],
        pen: [corner[0] + back[0], corner[1] + back[1], a + Math.PI],
      });
    },
  }),
});

const RACK = { m: 1.5, z: 16, height: 12, width: 12, thick: 12 };
defineSet({
  id: 'rackActuator',
  name: 'Kremayerli itici',
  topic: 'robot',
  note: 'NEMA 17 ile kremayer kızak: hızlı doğrusal hareket',
  search: 'kremayer pinyon rack pinion doğrusal lineer aktüatör itici',
  fields: { stroke: size('Kurs', 60, 20, 90), gap: gapField },
  plan(p) {
    const radius = (RACK.m * RACK.z) / 2;
    const length = p.stroke + 34;
    const half = Math.max(length / 2 + 4, 34);
    const guide = { x0: -half, x1: half, z: PLATE, width: RACK.width, gap: p.gap };
    const outside = K.guideOutside(RACK.width, p.gap);
    return {
      radius,
      length,
      half,
      guide,
      outside,
      wall: 4,
      axis: PLATE + K.GUIDE_LIFT + RACK.height - RACK.m + radius,
    };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const y1 = d.outside + d.wall;
        const wallTop = d.axis + 21;
        const plate = K.box(k, 2 * d.half, 2 * d.outside + d.wall, PLATE, 0, d.wall / 2);
        const wall = K.box(k, 46, d.wall, wallTop, 0, d.outside + d.wall / 2);
        const foot = K.box(k, 56, 20, PLATE, 0, y1 + 9);
        const ribs = [-1, 1].map(s =>
          K.hullSolid(k, [
            K.box(k, 5, d.wall, wallTop - 4, s * 25.2, d.outside + d.wall / 2),
            K.box(k, 5, 19, PLATE, s * 25.2, y1 + 9.5),
          ]),
        );
        const holes = K.MOTOR_HOLES.map(([x, z]) =>
          K.shift(k, K.turn(k, K.A.countersink(k, 3, d.wall, 0, 0, 0), 90, 0, 0), x, y1, d.axis + z),
        );
        return K.cut(k, K.unite(k, [plate, foot, wall, ...ribs, ...K.guideWalls(k, d.guide)]), [
          K.shift(k, K.turn(k, K.A.teardropRodX(k, 11.3, 20, 0, 0, 0), 0, 0, 90), 0, y1, d.axis),
          ...holes,
          ...K.guideHoles(k, d.guide, 4),
          ...[-1, 1].map(s => K.A.countersink(k, 4, PLATE, s * (d.half - 9), 0, 0)),
        ]);
      },
    },
    rack: {
      name: 'Kremayer',
      color: COLORS.second,
      build(k, d) {
        const pitch = Math.PI * RACK.m;
        const count = Math.floor((d.length / 2 - 3) / pitch);
        const slope = Math.tan(Math.PI / 9);
        const gaps = Array.from({ length: 2 * count + 1 }, (_, i) => {
          const x = (i - count) * pitch;
          const top = pitch / 4 + slope * (RACK.m + 0.01) + 0.05;
          const low = pitch / 4 - slope * 1.25 * RACK.m + 0.05;
          const outline = K.polygon(k, [
            [x - top, RACK.height + 0.01],
            [x + top, RACK.height + 0.01],
            [x + low, RACK.height - 2.25 * RACK.m],
            [x - low, RACK.height - 2.25 * RACK.m],
          ]);
          return K.shift(k, K.turn(k, k.trash(k.M.extrude(outline, 40)), 90, 0, 0), 0, 20, 0);
        });
        return K.cut(k, K.guideBlock(k, d.length, RACK.width, RACK.height), [
          ...gaps,
          ...[-1, 1].map(s => K.barX(k, 1.3, 12, (s * d.length) / 2, 0, 5)),
        ]);
      },
    },
    pinion: {
      name: 'Pinyon',
      color: COLORS.main,
      build(k, d) {
        const gear = K.extrude(k, K.polygon(k, gearOutline(RACK.m, RACK.z, 20, 0.1)), 9);
        return K.cut(k, K.unite(k, [gear, K.cylinder(k, 8, 13)]), K.shaftBore(k, 5, 20));
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
  },
  items: d => [
    { part: 'frame' },
    { part: 'rack', body: 'rack', at: move(0, 0, PLATE + K.GUIDE_LIFT) },
    ...K.guideCoverItems('cover', d.guide, 'frame', 4),
    K.nema17Mount([0, d.outside + d.wall, d.axis], [0, -1, 0], { driver: 1 }, 180),
    ...K.MOTOR_HOLES.map(([x, z]) =>
      K.flatScrew(3, 8, [x, d.outside, d.axis + z], [0, 1, 0], { threads: 'stepperMotor' }),
    ),
    { part: 'pinion', body: 'pinion', at: compose(move(0, -4.5, 0), spinX(-90)), from: [0, -1, 0] },
  ],
  motion: (d, p) => ({
    range: [-p.stroke / 2 / d.radius, p.stroke / 2 / d.radius],
    pose: q => ({ pinion: compose(move(0, 0, d.axis), K.spin([0, -1, 0], q)), rack: move(q * d.radius, 0, 0) }),
  }),
});

defineSet({
  id: 'iris',
  name: 'İris diyafram',
  topic: TOPIC,
  note: 'Halka dönünce kanatlar açılır, tam kapanır',
  search: 'iris diyafram kapak açıklık damper kanat menfez',
  fields: {
    open: size('Açıklık (iç teğet çap)', 32, 24, 50),
    blades: choice('Kanat sayısı', 6, [6, 8]),
    gap: size('Hareket boşluğu', 0.25, 0.2, 0.4),
  },
  plan(p) {
    const step = Math.PI / p.blades;
    const travel = p.open / 2 / Math.cos(step);
    const hole = travel + 1;
    const reach = Math.max(hole + 6.5, 15.5 / Math.tan(step)); // distance of the guide slots from the centre
    const outer = Math.hypot(travel + 7.5, reach + 4) + 0.5;
    const ringZ = PLATE + 0.2 + 3 + 0.2;
    return {
      step,
      travel,
      hole,
      reach,
      outer,
      ringZ,
      rimTop: ringZ + 4 + 0.3,
      turn: Math.atan(travel / reach),
      window: 1.1,
    };
  },
  parts: {
    base: {
      name: 'Taban',
      color: COLORS.base,
      build(k, d, p) {
        const plate = K.cutOutline(k, K.circle(k, d.outer + 8), K.circle(k, d.hole));
        const rim = K.cutOutline(k, K.circle(k, d.outer + 8), K.circle(k, d.outer));
        const slots = K.around(p.blades, 1, (x, y, a) =>
          k.trash(
            k
              .trash(K.rectangle(k, -7 - p.gap, -d.reach - 3 - p.gap, d.travel + 14 + 2 * p.gap, 6 + 2 * p.gap))
              .rotate((a * 180) / Math.PI),
          ),
        );
        const from = Math.PI / 2 - 0.17;
        const to = from + d.turn + 0.34;
        const far = d.outer + 30;
        const window = K.polygon(k, [
          [0, 0],
          ...[0, 0.25, 0.5, 0.75, 1].map(u => K.polar(far, from + (to - from) * u)),
        ]);
        const solid = K.unite(k, [
          K.extrude(k, K.cutOutline(k, plate, slots), PLATE),
          K.extrude(k, rim, d.rimTop - PLATE + 0.01, 0, 0, PLATE - 0.01),
        ]);
        return K.cut(k, solid, [
          K.extrude(k, window, 30, 0, 0, d.ringZ - 0.2),
          ...irisScrews(d).map(([x, y]) => K.threadHole(k, 3, 20, x, y, d.rimTop - 10)),
        ]);
      },
    },
    blade: {
      name: 'Kanat',
      color: COLORS.main,
      build(k, d, p) {
        // Printed with the rib up. Seen from above in use the blade is a wedge pointing along -y
        const wide = Math.tan(d.step) * 200;
        const wedge = K.polygon(k, [
          [0, 0],
          [-wide, -200],
          [wide, -200],
        ]);
        const clipped = K.meetOutline(
          k,
          K.meetOutline(k, wedge, K.circle(k, d.outer - 0.4, -d.travel, 0)),
          K.circle(k, d.outer - 0.4),
        );
        const outline = k.trash(k.trash(clipped.offset(-p.gap / 2, 'Miter', 2)).mirror([1, 0]));
        const solid = K.unite(k, [K.extrude(k, outline, 3), K.box(k, 14, 6, 4, 0, -d.reach, 2.99)]);
        return K.cut(k, solid, K.threadHole(k, 3, 6.4, 0, -d.reach, -0.01));
      },
    },
    ring: {
      name: 'Ayar halkası',
      color: COLORS.second,
      build(k, d, p) {
        const body = K.cutOutline(k, K.circle(k, d.outer - p.gap), K.circle(k, d.hole + 0.4));
        const handle = K.strip(k, K.polar(d.outer - 4, Math.PI / 2), K.polar(d.outer + 26, Math.PI / 2), 5);
        const slots = K.around(
          p.blades,
          1,
          (x, y) =>
            K.slotOutline(
              k,
              [x * (d.reach - 0.2), y * (d.reach - 0.2)],
              [x * (Math.hypot(d.travel, d.reach) + 0.2), y * (Math.hypot(d.travel, d.reach) + 0.2)],
              6.1,
            ),
          -Math.PI / 2,
        );
        return K.unite(k, [
          K.extrude(k, K.cutOutline(k, K.uniteOutline(k, [body, handle]), slots), 4),
          K.cylinder(k, 4, 14, 0, d.outer + 26),
        ]);
      },
    },
    cover: {
      name: 'Kapak',
      color: COLORS.light,
      build: (k, d) =>
        K.cut(
          k,
          K.extrude(k, K.cutOutline(k, K.circle(k, d.outer + 8), K.circle(k, d.hole)), 3),
          irisScrews(d).map(([x, y]) => K.A.countersink(k, 3, 3, x, y, 0)),
        ),
    },
  },
  items: (d, p) => [
    { part: 'base' },
    ...Array.from({ length: p.blades }, (_, i) => ({
      part: 'blade',
      name: `Kanat ${i + 1}`,
      body: `blade${i}`,
      at: compose(move(0, 0, PLATE + 3.2), K.spin([0, 1, 0], Math.PI)),
    })),
    { part: 'ring', body: 'ring', at: move(0, 0, d.ringZ), driver: 1 },
    ...Array.from({ length: p.blades }, (_, i) =>
      K.buttonScrew(3, 6, [0, -d.reach, PLATE + 3.2], [0, 0, -1], { body: `blade${i}`, threads: 'blade' }),
    ),
    { part: 'cover', at: move(0, 0, d.rimTop) },
    ...irisScrews(d).map(([x, y]) => K.flatScrew(3, 10, [x, y, d.rimTop + 3], [0, 0, -1], { threads: 'base' })),
  ],
  motion: (d, p) => ({
    range: [0, d.turn],
    pose(q) {
      const pose = { ring: compose(K.spin([0, 0, 1], q)) };
      const travel = d.reach * Math.tan(q);
      for (let i = 0; i < p.blades; i++)
        pose[`blade${i}`] = compose(K.spin([0, 0, 1], i * 2 * d.step), move(travel, 0, 0));
      return pose;
    },
  }),
});
function irisScrews(d) {
  return K.around(5, d.outer + 4, (x, y) => [x, y], Math.PI / 2 + d.turn / 2 + Math.PI / 5);
}

const TONGS = { r: 7, open: (24 * Math.PI) / 180, closed: (62 * Math.PI) / 180 };
defineSet({
  id: 'lazyTongs',
  name: 'Makaslı uzanan tutacak',
  topic: TOPIC,
  note: 'Tutamakları sıkınca makaslar uzar, uçtaki çene kapanır',
  search: 'makas makaslı uzatma tutacak lazy tongs scissor kıskaç',
  fields: { half: size('Yarım kol boyu', 30, 26, 38), cells: count('Makas sayısı', 3, 2, 4), gap: gapField },
  plan: p => ({ low: 0, high: LINK + 0.55 }),
  parts: {
    handle: { name: 'Sabit tutamak', color: COLORS.base, build: (k, d, p) => tongsLink(k, p, true, 'handle') },
    grip: { name: 'Oynar tutamak', color: COLORS.main, build: (k, d, p) => tongsLink(k, p, false, 'handle') },
    lower: { name: 'Alt kol', color: COLORS.second, build: (k, d, p) => tongsLink(k, p, true, 'link') },
    upper: { name: 'Üst kol', color: COLORS.light, build: (k, d, p) => tongsLink(k, p, false, 'link') },
    lowerJaw: { name: 'Alt çene', color: COLORS.third, build: (k, d, p) => tongsLink(k, p, true, 'jaw') },
    upperJaw: { name: 'Üst çene', color: COLORS.third, build: (k, d, p) => tongsLink(k, p, false, 'jaw') },
  },
  items(d, p) {
    const list = [{ part: 'handle' }, { part: 'grip', body: 'q0', at: move(0, 0, d.high), driver: 1 }];
    const last = p.cells - 1;
    for (let i = 1; i < p.cells; i++) {
      list.push({
        part: i === last ? 'lowerJaw' : 'lower',
        name: i === last ? 'Alt çene' : `Alt kol ${i}`,
        body: `p${i}`,
      });
      list.push({
        part: i === last ? 'upperJaw' : 'upper',
        name: i === last ? 'Üst çene' : `Üst kol ${i}`,
        body: `q${i}`,
        at: move(0, 0, d.high),
      });
    }
    for (let i = 0; i < p.cells; i++) {
      const extra = i ? { body: `p${i}` } : {};
      const part = i === 0 ? 'handle' : i === last ? 'lowerJaw' : 'lower';
      for (const x of [...(i ? [-p.half] : []), 0, ...(i < last ? [p.half] : [])])
        list.push(...K.pivotScrew(x, 0, LINK, LINK, 4, part, extra));
    }
    return list;
  },
  motion: (d, p) => ({
    range: [0, 2 * (TONGS.closed - TONGS.open)],
    // The fixed handle lies along x. q is how far the handles are squeezed
    pose(q) {
      const half = TONGS.closed - q / 2;
      const axis = -half; // direction of the chain seen from the fixed handle
      const pitch = 2 * p.half * Math.cos(half);
      const pose = {};
      for (let i = 0; i < p.cells; i++) {
        const at = K.polar(pitch * i, axis);
        if (i) pose[`p${i}`] = [...at, 0];
        pose[`q${i}`] = [...at, -2 * half];
      }
      return lift(pose);
    },
  }),
});
/** Link of the tongs drawn around its middle pivot; handles and jaws are longer on one side */
function tongsLink(k, p, posts, kind) {
  const side = posts ? 1 : -1;
  const outline = [K.strip(k, [kind === 'handle' ? 0 : -p.half, 0], [kind === 'jaw' ? 0 : p.half, 0], TONGS.r)];
  if (kind === 'handle') outline.push(K.strip(k, [0, 0], [-p.half - 45, 0], TONGS.r, 8));
  if (kind === 'jaw') {
    const kind = [p.half + 16, -side * -9];
    outline.push(
      K.strip(k, [0, 0], [p.half, side * 8], TONGS.r, 5),
      K.strip(k, [p.half, side * 8], [kind[0] + 8, side * -4], 5, 3.5),
    );
  }
  const spots = [...(kind === 'handle' ? [] : [-p.half]), 0, ...(kind === 'jaw' ? [] : [p.half])];
  const flat = K.extrude(k, K.uniteOutline(k, outline), LINK);
  if (!posts)
    return K.cut(
      k,
      flat,
      spots.map(x => K.pivotBore(k, x, 0, p.gap)),
    );
  return K.cut(
    k,
    K.unite(k, [flat, ...spots.map(x => K.pivotPost(k, x, 0, LINK, LINK))]),
    spots.map(x => K.pivotHole(k, x, 0, LINK, LINK, 4)),
  );
}

const RATCHET = { kind: 1, wheel: 12, arm: 7, pawl: 5 };
/** Radius of the ratchet wheel at an angle; the steep face stands at every multiple of the pitch */
function ratchetRadius(angle, teeth, outer, depth) {
  const pitch = TAU / teeth;
  const u = (((angle % pitch) + pitch) % pitch) / pitch;
  return outer - depth * u;
}
/** Direction from the pawl pivot to its tip when the pawl rests on the wheel */
function pawlRest(pivotAngle, wheelAngle, d, p) {
  // Angle of the tip ahead of the pivot for a given tip radius
  const ahead = r => Math.acos((d.pivot ** 2 + r * r - d.pawl ** 2) / (2 * d.pivot * r));
  let radius = d.outer;
  for (let i = 0; i < 40; i++) {
    const angle = pivotAngle + ahead(radius) - wheelAngle;
    // The round tip touches the slope a little before and after its middle
    const near = Math.max(
      ...[-1, -0.5, 0, 0.5, 1].map(u =>
        ratchetRadius(angle + ((u * RATCHET.kind) / d.outer) * 0.95, p.teeth, d.outer, d.depth),
      ),
    );
    radius = radius * 0.4 + (near + RATCHET.kind + 0.25) * 0.6;
  }
  const kind = K.polar(radius, pivotAngle + ahead(radius));
  const pivot = K.polar(d.pivot, pivotAngle);
  return Math.atan2(kind[1] - pivot[1], kind[0] - pivot[0]);
}
defineSet({
  id: 'ratchetDrive',
  name: 'Cırcır ve mandal',
  topic: TOPIC,
  note: 'Kol gidip gelir, çark tek yöne adım atar. Dik durur, mandallar kendi ağırlığıyla oturur',
  search: 'cırcır mandal ratchet pawl tek yön adım vinç kol',
  fields: { teeth: count('Diş sayısı', 12, 10, 18), handle: size('Kol boyu', 90, 70, 120), gap: gapField },
  plan(p) {
    const d = { outer: 31, depth: 3.6, pivot: 39.5, pawl: 26, wheelZ: PLATE + 0.9, holdAt: 1.62, driveAt: 0.45 };
    d.armZ = d.wheelZ + RATCHET.wheel + 0.3;
    d.pitch = TAU / p.teeth;
    // Shift the wheel so that a tooth face stands in front of both tips
    const root = d.outer - d.depth + RATCHET.kind + 0.25;
    d.ahead = Math.acos((d.pivot ** 2 + root * root - d.pawl ** 2) / (2 * d.pivot * root));
    d.phase = d.driveAt + d.ahead + (RATCHET.kind + 0.35) / root;
    const hold = d.holdAt + d.ahead + (RATCHET.kind + 0.35) / root - d.phase;
    d.hold = d.holdAt + Math.round(hold / d.pitch) * d.pitch - hold;
    return d;
  },
  parts: {
    base: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const hold = K.polar(d.pivot, d.hold);
        const outline = K.uniteOutline(k, [
          K.hullOutline(k, [K.circle(k, 24), K.circle(k, 11, ...hold)]),
          K.hullOutline(k, [K.circle(k, 20), K.circle(k, 7, -30, -34), K.circle(k, 7, 30, -34)]),
        ]);
        const solid = K.unite(k, [
          K.extrude(k, outline, PLATE),
          ...[[0, 0], hold].map(([x, y]) => K.cylinder(k, 7, 0.6, x, y, PLATE - 0.1)),
          K.pivotPost(k, 0, 0, PLATE + 0.5, RATCHET.wheel + 0.3 + RATCHET.arm),
          K.pivotPost(k, ...hold, PLATE + 0.5, RATCHET.pawl),
        ]);
        return K.cut(k, solid, [
          K.threadHole(k, 3, 40, 0, 0, 1),
          K.pivotHole(k, ...hold, PLATE + 0.5, RATCHET.pawl, 4),
          ...[-30, 30].map(x => K.A.countersink(k, 4, PLATE, x, -34, 0)),
        ]);
      },
    },
    wheel: {
      name: 'Cırcır çarkı',
      color: COLORS.main,
      build(k, d, p) {
        const points = Array.from({ length: p.teeth }, (_, i) => {
          const at = i * d.pitch;
          return [
            ...Array.from({ length: 5 }, (_, j) => K.polar(d.outer - (d.depth * j) / 5, at + (d.pitch * j) / 5)),
            K.polar(d.outer - d.depth, at + d.pitch - 1e-4),
          ];
        }).flat();
        return K.cut(k, K.extrude(k, K.polygon(k, points), RATCHET.wheel), [
          K.pivotBore(k, 0, 0, p.gap),
          ...K.around(4, 16, (x, y) => K.threadHole(k, 3, 20, x, y, -1)),
        ]);
      },
    },
    pawl: {
      name: 'Mandal',
      color: COLORS.third,
      build: (k, d, p) =>
        K.cut(
          k,
          K.extrude(
            k,
            K.uniteOutline(k, [
              K.strip(k, [0, 0], [d.pawl * 0.62, -4.6], 7.5, 3),
              K.strip(k, [d.pawl * 0.62, -4.6], [d.pawl, 0], 3, RATCHET.kind),
            ]),
            RATCHET.pawl,
          ),
          K.pivotBore(k, 0, 0, p.gap),
        ),
    },
    arm: {
      name: 'Kol',
      color: COLORS.second,
      build(k, d, p) {
        const spot = K.polar(d.pivot, -d.driveAt); // printed upside down
        const outline = K.uniteOutline(k, [
          K.strip(k, [0, 0], spot, 11, 9),
          K.strip(k, spot, K.polar(p.handle, -d.driveAt), 7.5, 9),
        ]);
        const solid = K.unite(k, [
          K.extrude(k, outline, RATCHET.arm),
          K.pivotPost(k, ...spot, RATCHET.arm, RATCHET.pawl),
        ]);
        return K.cut(k, solid, [K.pivotBore(k, 0, 0, p.gap), K.pivotHole(k, ...spot, RATCHET.arm, RATCHET.pawl, 6)]);
      },
    },
  },
  items(d) {
    const top = PLATE + 0.5 + K.pivotTop(RATCHET.wheel + 0.3 + RATCHET.arm);
    const under = d.armZ - K.pivotTop(RATCHET.pawl);
    const spot = K.polar(d.pivot, d.driveAt);
    return [
      { part: 'base' },
      { part: 'wheel', body: 'wheel', at: move(0, 0, d.wheelZ) },
      { part: 'pawl', name: 'Tutan mandal', body: 'hold', at: move(0, 0, PLATE + 1) },
      ...K.pivotScrew(...K.polar(d.pivot, d.hold), PLATE + 0.5, RATCHET.pawl, 4, 'base'),
      { part: 'arm', body: 'arm', at: compose(move(0, 0, d.armZ + RATCHET.arm), spinX(180)), driver: 1 },
      { part: 'pawl', name: 'İten mandal', body: 'drive', at: move(0, 0, d.armZ - 0.55 - RATCHET.pawl) },
      K.washer(3, [...spot, under], [0, 0, -1], { body: 'arm' }),
      K.buttonScrew(3, 10, [...spot, under - 0.8], [0, 0, 1], { body: 'arm', threads: 'arm' }),
      K.washer(3, [0, 0, top]),
      K.buttonScrew(3, 20, [0, 0, top + 0.8], [0, 0, -1], { threads: 'base' }),
    ];
  },
  motion(d, p) {
    const extra = 0.05;
    return {
      cycles: 2, // every tooth repeats the same step
      pose(q) {
        const turns = Math.floor(q / TAU);
        const s = (1 - Math.cos(q)) / 2;
        const forward = q / TAU - turns < 0.5;
        const arm = -extra + (d.pitch + extra) * s;
        const wheel = turns * d.pitch + (forward ? Math.max(0, arm) : d.pitch);
        const drive = K.polar(d.pivot, d.driveAt + arm);
        const hold = K.polar(d.pivot, d.hold);
        return lift({
          arm: [0, 0, arm],
          wheel: [0, 0, wheel + d.phase],
          drive: [...drive, pawlRest(d.driveAt + arm, wheel + d.phase, d, p)],
          hold: [...hold, pawlRest(d.hold, wheel + d.phase, d, p)],
        });
      },
    };
  },
});
