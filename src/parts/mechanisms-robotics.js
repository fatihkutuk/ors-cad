// Robot and automation sets: linear axes, conveyor, gripper, pan-tilt head, feeder, turntable and omni wheel.
import { COLORS, choice, count, defineSet, size } from './mechanisms-core.js';
import * as K from './mechanisms-kit.js';
import { gearProfile as gearOutline } from './primitives.js';
import { SERVOS, servoHoles } from './mechanisms-hardware.js';
import { planar } from '../motion/transform.js';

const { move, compose, spin, spinX, spinZ, frame, TAU } = K;
const TOPIC = 'robot';
const PLATE = 5;
const gapField = size('Hareket boşluğu', 0.25, 0.15, 0.4);
const leadField = choice('Vida ilerlemesi (tur başına mm)', 8, [2, 4, 8]);

const TENSION = { block: 34, height: 12, travel: 10, screwZ: 5, pitch: 0.7, roller: -9 };
defineSet({
  id: 'beltTensioner',
  name: 'Kayış gergisi',
  topic: TOPIC,
  note: 'M4 vida döndükçe rulmanlı avare kızakta ilerler',
  search: 'kayış gergi avare rulman idler tensioner gt2 kızak',
  fields: { gap: gapField },
  plan(p) {
    const wall = 34;
    const guide = { x0: -30, x1: wall, z: PLATE, width: 24, gap: p.gap };
    const start = wall - TENSION.travel - 2 - TENSION.block / 2; // block centre when loose
    return { wall, guide, start, half: K.guideOutside(24, p.gap) + 1, z: PLATE + K.GUIDE_LIFT };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const x1 = d.wall + 8;
        const solid = K.unite(k, [
          K.roundedBox(k, x1 + 50, 2 * d.half, 5, PLATE, (x1 - 50) / 2, 0),
          ...K.guideWalls(k, d.guide),
          K.box(k, 8, 2 * d.half - 6, 10, d.wall + 4, 0, PLATE - 0.01),
        ]);
        return K.cut(k, solid, [
          ...K.guideHoles(k, d.guide, 4),
          K.barX(k, 2.25, 30, d.wall, 0, d.z + TENSION.screwZ),
          ...[-14, 14].map(y => K.A.countersink(k, 4, PLATE, -40, y, 0)),
        ]);
      },
    },
    block: {
      name: 'Avare kızağı',
      color: COLORS.main,
      build(k) {
        const end = TENSION.block / 2;
        const solid = K.unite(k, [
          K.guideBlock(k, TENSION.block, 24, TENSION.height),
          K.cylinder(k, 4, 1, TENSION.roller, 0, TENSION.height - 0.01),
        ]);
        return K.cut(k, solid, [
          K.threadHole(k, 5, 20, TENSION.roller, 0, 2),
          K.barX(k, 2.25, 22, end - 10.5, 0, TENSION.screwZ),
          K.box(k, 3.5, 7.2, 20, end - 6, 0, TENSION.screwZ - 4.2),
        ]);
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
  },
  items: d => [
    { part: 'frame' },
    { part: 'block', body: 'block', at: move(0, 0, d.z) },
    ...K.guideCoverItems('cover', d.guide, 'frame', 4),
    K.nut(4, [TENSION.block / 2 - 7.6, 0, d.z + TENSION.screwZ], [1, 0, 0], { body: 'block', from: [0, 0, 1] }),
    ...[0, 5].map(z =>
      K.bearing(625, [TENSION.roller, 0, d.z + TENSION.height + 1 + z - 0.01], [0, 0, 1], { body: 'block' }),
    ),
    K.headScrew(5, 20, [TENSION.roller, 0, d.z + TENSION.height + 11], [0, 0, -1], { body: 'block', threads: 'block' }),
    K.headScrew(4, 30, [d.wall + 8, 0, d.z + TENSION.screwZ], [-1, 0, 0], {
      body: 'screw',
      driver: 1,
      name: 'M4×30 gergi vidası',
      threads: 'nutMetal',
    }),
  ],
  motion: d => ({
    range: [0, (TENSION.travel / TENSION.pitch) * TAU],
    pose: q => ({
      block: move(d.start + (q / TAU) * TENSION.pitch, 0, 0),
      screw: compose(move(0, 0, d.z + TENSION.screwZ), spin([1, 0, 0], q), move(0, 0, -d.z - TENSION.screwZ)),
    }),
  }),
});

const ACT = { flange: 8, square: 24, inner: 25, column: 42, base: 60 };
defineSet({
  id: 'screwActuator',
  name: 'Vidalı itici (lineer aktüatör)',
  topic: TOPIC,
  note: 'NEMA 17 ve T8 vida; mil dönmeden uzar, yük bırakınca kaymaz',
  search: 'lineer aktüatör trapez vida t8 itici silindir linear actuator',
  fields: { stroke: size('Kurs', 50, 20, 80), lead: leadField, gap: gapField },
  plan(p) {
    const coupling = ACT.flange;
    const screwZ = coupling + K.COUPLING.step + 0.2;
    const nutZ = coupling + K.COUPLING.length + 2;
    const rodZ = nutZ + K.LEAD_NUT.flangeTop;
    const top = rodZ + p.stroke + 26;
    return { coupling, screwZ, nutZ, rodZ, top, screw: nutZ + 15 + p.stroke + 2 - screwZ, rod: p.stroke + 38 };
  },
  parts: {
    flange: {
      name: 'Motor flanşı',
      color: COLORS.base,
      build: k =>
        K.cut(k, K.roundedBox(k, ACT.base, ACT.base, 5, ACT.flange), [
          ...K.motorOpenings(k, ACT.flange),
          ...corners(24.5).map(([x, y]) =>
            K.placed(k, K.A.countersink(k, 3, ACT.flange, 0, 0, 0), compose(move(x, y, ACT.flange), spinX(180))),
          ),
        ]),
    },
    body: {
      name: 'Gövde',
      color: COLORS.dark,
      build(k, d, p) {
        const height = d.top - ACT.flange;
        const solid = K.unite(k, [
          K.roundedBox(k, ACT.base, ACT.base, 5, 9),
          K.roundedBox(k, ACT.column, ACT.column, 4, height),
        ]);
        const inner = ACT.square + 2 * p.gap + 0.5;
        const windows = [K.COUPLING.low, K.COUPLING.high].map(z =>
          K.teeY(k, 2.5, 30, 0, 20, d.coupling - ACT.flange + z),
        );
        return K.cut(k, solid, [
          K.roundedBox(k, inner, inner, 2, height + 2, 0, 0, -1),
          ...windows,
          ...corners(24.5).map(([x, y]) => K.threadHole(k, 3, 9.5, x, y, -1)),
          ...corners(17).map(([x, y]) => K.threadHole(k, 3, 12, x, y, height - 11)),
        ]);
      },
    },
    coupling: { name: 'Kaplin 5-8 mm', color: COLORS.third, build: k => K.shaftCoupling(k) },
    rod: {
      name: 'İtici kol',
      color: COLORS.main,
      build(k, d, p) {
        const deep = p.stroke + 14;
        const solid = K.roundedBox(k, ACT.square, ACT.square, 2, d.rod);
        const cone = K.cylinder(k, 4.6, 4.6, 0, 0, deep - 0.01, 0.1);
        return K.cut(k, solid, [
          K.cylinder(k, 5.4, 12, 0, 0, -1),
          K.cylinder(k, 4.6, deep + 1, 0, 0, -1),
          cone,
          K.barX(k, 2.6, 40, 0, 0, d.rod - 7),
          ...K.LEAD_NUT.screws.map(([x, y]) => K.threadHole(k, 3, 9, x, y, -1)),
        ]);
      },
    },
    cover: {
      name: 'Ön kapak',
      color: COLORS.light,
      build: (k, d, p) =>
        K.cut(k, K.roundedBox(k, ACT.column, ACT.column, 4, 4), [
          K.roundedBox(k, ACT.square + 2 * p.gap, ACT.square + 2 * p.gap, 2, 9, 0, 0, -1),
          ...corners(17).map(([x, y]) => K.A.countersink(k, 3, 4, x, y, 0)),
        ]),
    },
  },
  items(d) {
    const coupling = compose(move(0, 0, d.coupling), spinZ(90));
    return [
      { part: 'flange' },
      ...K.motorStack(ACT.flange, 0),
      { part: 'coupling', body: 'screw', at: coupling },
      ...K.couplingScrews(coupling, 'coupling', 'screw'),
      K.lyingAt('leadScrew', { d: 8, pitch: 2, L: d.screw }, 4, [0, 0, d.screwZ], [0, 0, 1], {
        name: 'T8 vidalı mil',
        body: 'screw',
      }),
      { type: 'leadNut', p: { d: 8 }, name: 'T8 flanşlı somun', body: 'rod', at: move(0, 0, d.nutZ) },
      { part: 'rod', body: 'rod', at: move(0, 0, d.rodZ) },
      ...K.LEAD_NUT.screws.map(([x, y]) =>
        K.buttonScrew(3, 10, [x, y, d.nutZ + K.LEAD_NUT.flangeLow], [0, 0, 1], { body: 'rod', threads: 'rod' }),
      ),
      { part: 'body', at: move(0, 0, ACT.flange) },
      ...corners(24.5).map(([x, y]) => K.flatScrew(3, 16, [x, y, 0], [0, 0, 1], { threads: 'body' })),
      { part: 'cover', at: move(0, 0, d.top) },
      ...corners(17).map(([x, y]) => K.flatScrew(3, 12, [x, y, d.top + 4], [0, 0, -1], { threads: 'body' })),
    ];
  },
  motion: (d, p) => ({
    range: [0, (p.stroke / p.lead) * TAU],
    pose: q => ({ screw: spin([0, 0, 1], q), rod: move(0, 0, (q / TAU) * p.lead) }),
  }),
});
function corners(a, b = a) {
  return [
    [a, b],
    [-a, b],
    [-a, -b],
    [a, -b],
  ];
}

const STAGE = { z: 28, rods: 32, wall: 8, carriage: 60, first: 29, half: 42 };
/** Carriage body standing on its end: own z runs along the rods, own y is up. Rod bores at x = ±rods */
function carriageBody(k, { rods, half, low, high, length }) {
  const bores = [-1, 1].flatMap(s => [
    K.cylinder(k, 7.56, 25.1, s * rods, 0, -1),
    K.cylinder(k, 7.56, 2.5, s * rods, 0, 24.09, 5.06),
    K.cylinder(k, 5.06, length, s * rods, 0, 1),
    K.cylinder(k, 7.56, 26, s * rods, 0, length - 24.1),
  ]);
  const holes = [-1, 1].flatMap(s =>
    [0, length].map(z => K.cylinder(k, 1.3, 20, s * (rods - 9.8), 0, z ? length - 9 : -11)),
  );
  return K.cut(k, K.shift(k, K.roundedBox(k, 2 * half, high - low, 3, length), 0, (high + low) / 2, 0), [
    ...bores,
    ...holes,
  ]);
}
/** Four linear bearings with their washers and screws */
function carriageBearings(T, rods, length, body, part) {
  const list = [];
  for (const s of [-1, 1]) {
    for (const end of [0, 1]) {
      const z = end ? length : 0;
      const out = end ? 1 : -1;
      const direction = [out, 0, 0];
      list.push({
        type: 'linearBearing',
        p: { kind: 'lm8uu' },
        name: 'LM8UU lineer rulman',
        body,
        at: compose(T, move(s * rods, 0, end ? length - 24 : 0)),
        from: direction,
      });
      const seat = compose(T, move(s * (rods - 9.8), 0, z));
      list.push({
        type: 'washerMetal',
        p: { m: 3, kind: 'wideFit' },
        name: 'M3 geniş pul',
        body,
        at: compose(seat, end ? move() : spinX(180)),
        from: direction,
      });
      list.push({
        type: 'buttonHeadScrew',
        p: { m: 3, len: 8 },
        name: 'M3×8 bombe vida',
        body,
        at: compose(seat, end ? move(0, 0, 0.8) : move(0, 0, -0.8), end ? spinX(180) : move(), move(0, 0, -1.65)),
        from: direction,
        threads: part,
      });
    }
  }
  return list;
}
defineSet({
  id: 'linearStage',
  name: 'Vidalı doğrusal eksen',
  topic: TOPIC,
  note: 'İki 8 mm mil, dört LM8UU, T8 vida ve NEMA 17',
  search: 'lineer eksen kızak cnc linear stage t8 lm8uu mil arabası',
  fields: { stroke: size('Kurs', 70, 40, 110), lead: leadField, gap: gapField },
  plan(p) {
    const end = STAGE.first + STAGE.carriage + 7 + p.stroke;
    return { end, screwX: 1 + K.COUPLING.step + 0.2, rod: end + 15.6 };
  },
  parts: {
    motorBlock: {
      name: 'Motor ayağı',
      color: COLORS.base,
      build(k) {
        const wall = K.box(k, STAGE.wall, 2 * STAGE.half, STAGE.z + 22, -STAGE.wall / 2, 0);
        const columns = [-1, 1].map(s => K.box(k, 20, 20, STAGE.z + 12, 2, s * STAGE.rods));
        const foot = K.box(k, 34, 2 * STAGE.half, PLATE, 9, 0);
        const holes = K.MOTOR_HOLES.map(([y, z]) => K.flatHole(k, 3, STAGE.wall, [0, y, STAGE.z + z], [-1, 0, 0]));
        return K.cut(k, K.unite(k, [wall, foot, ...columns]), [
          K.teeX(k, 11.3, 30, 0, 0, STAGE.z),
          ...holes,
          ...[-1, 1].flatMap(s => [
            K.teeX(k, 4.1, 40, 14.1, s * STAGE.rods, STAGE.z),
            K.threadHole(k, 3, 9, 4, s * STAGE.rods, STAGE.z + 4),
            K.A.countersink(k, 4, PLATE, 19, s * STAGE.rods, 0),
          ]),
        ]);
      },
    },
    endBlock: {
      name: 'Uç ayağı',
      color: COLORS.base,
      build(k) {
        const wall = K.box(k, 12, 2 * STAGE.half, STAGE.z + 12, 6, 0);
        const foot = K.box(k, 30, 2 * STAGE.half, PLATE, 15, 0);
        return K.cut(k, K.unite(k, [wall, foot]), [
          K.teeX(k, 11.1, 7.2, 3.6, 0, STAGE.z),
          K.barX(k, 5, 40, 0, 0, STAGE.z),
          ...[-1, 1].flatMap(s => [
            K.teeX(k, 4.1, 20.2, 0, s * STAGE.rods, STAGE.z),
            K.threadHole(k, 3, 9, 5, s * STAGE.rods, STAGE.z + 4),
            K.A.countersink(k, 4, PLATE, 22, s * 28, 0),
          ]),
        ]);
      },
    },
    carriage: {
      name: 'Araba',
      color: COLORS.main,
      build(k) {
        const solid = carriageBody(k, {
          rods: STAGE.rods,
          half: STAGE.half,
          low: -14,
          high: 14,
          length: STAGE.carriage,
        });
        const table = [15, 45].flatMap(z => [-14, 14].map(x => K.barY(k, 1.8, 10, x, 11, z)));
        return K.cut(k, solid, [
          K.cylinder(k, 5.4, 99, 0, 0, -1),
          ...table,
          ...K.LEAD_NUT.screws.map(([x, y]) => K.threadHole(k, 3, 12, x, y, STAGE.carriage - 10)),
        ]);
      },
    },
    coupling: { name: 'Kaplin 5-8 mm', color: COLORS.third, build: k => K.shaftCoupling(k) },
  },
  items(d) {
    const T = frame([0, 0, STAGE.z], [1, 0, 0], [0, 0, 1]);
    const coupling = compose(frame([1, 0, STAGE.z], [1, 0, 0], [0, 0, 1]), spinZ(90));
    const nutAt = compose(T, move(0, 0, STAGE.carriage + K.LEAD_NUT.flangeTop), spinX(180));
    const rodScrews = (x, part) =>
      [-1, 1].map(s => ({ ...K.headScrew(3, 8, [x, s * STAGE.rods, STAGE.z + 12], [0, 0, -1], { threads: part }) }));
    return [
      { part: 'motorBlock' },
      K.nema17Mount([-STAGE.wall, 0, STAGE.z], [1, 0, 0], { driver: 1 }, 90),
      ...K.MOTOR_HOLES.map(([y, z]) =>
        K.flatScrew(3, 12, [0, y, STAGE.z + z], [-1, 0, 0], { threads: 'stepperMotor' }),
      ),
      { part: 'coupling', body: 'screw', at: compose(coupling, spinZ(0)), from: [1, 0, 0] },
      ...K.couplingScrews(coupling, 'coupling', 'screw'),
      K.lyingAt('leadScrew', { d: 8, pitch: 2, L: d.end + 8 - d.screwX }, 4, [d.screwX, 0, STAGE.z], [1, 0, 0], {
        name: 'T8 vidalı mil',
        body: 'screw',
      }),
      ...[-1, 1].map(s => K.bar(8, d.rod, [-5.8, s * STAGE.rods, STAGE.z], [1, 0, 0])),
      { part: 'carriage', body: 'carriage', at: T },
      ...carriageBearings(T, STAGE.rods, STAGE.carriage, 'carriage', 'carriage'),
      { type: 'leadNut', p: { d: 8 }, name: 'T8 flanşlı somun', body: 'carriage', at: nutAt, from: [1, 0, 0] },
      ...K.LEAD_NUT.screws.map(([y, z]) =>
        K.buttonScrew(3, 10, [STAGE.carriage + 3.5, y, STAGE.z + z], [-1, 0, 0], {
          body: 'carriage',
          threads: 'carriage',
        }),
      ),
      K.bearing(608, [d.end, 0, STAGE.z], [1, 0, 0]),
      { part: 'endBlock', at: move(d.end, 0, 0), from: [1, 0, 0] },
      ...rodScrews(4, 'motorBlock'),
      ...rodScrews(d.end + 5, 'endBlock'),
    ];
  },
  motion: (d, p) => ({
    range: [0, (p.stroke / p.lead) * TAU],
    pose: q => ({
      screw: compose(move(0, 0, STAGE.z), spin([1, 0, 0], q), move(0, 0, -STAGE.z)),
      carriage: move(STAGE.first + (q / TAU) * p.lead, 0, 0),
    }),
  }),
});

const SLIDER = { z: 15, rods: 24, half: 34, pulley: 8, beltLow: 9, beltWide: 6, thick: 1.2, carriage: 60 };
defineSet({
  id: 'cameraSlider',
  name: 'Kayışlı kamera kaydırağı',
  topic: TOPIC,
  note: '8 mm miller, LM8UU, kayış ve NEMA 17; 1/4" kamera vidası deliği',
  search: 'kamera slider kaydırak kayış gt2 lm8uu timelapse çekim ray',
  fields: { stroke: size('Kurs', 60, 40, 120), gap: gapField },
  plan(p) {
    const end = 5 + SLIDER.carriage + p.stroke + 5;
    return { end, drive: -34, ids: end + 26, centre: end + 60, rod: end + 24 };
  },
  parts: {
    motorEnd: { name: 'Motor ucu', color: COLORS.base, build: (k, d) => sliderEnd(k, d.drive, true) },
    idlerEnd: { name: 'Avare ucu', color: COLORS.base, build: k => sliderEnd(k, -26, false) },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 5) },
    pulley: {
      name: 'Kasnak',
      color: COLORS.third,
      build: k =>
        K.cut(
          k,
          K.unite(k, [
            K.cylinder(k, 10, 1.6),
            K.cylinder(k, SLIDER.pulley, 9),
            K.cylinder(k, SLIDER.pulley, 2, 0, 0, 8.4, 10),
            K.cylinder(k, 10, 1, 0, 0, 10.39),
          ]),
          K.shaftBore(k, 5, 20),
        ),
    },
    carriage: {
      name: 'Kamera arabası',
      color: COLORS.main,
      build(k, d, p) {
        const solid = carriageBody(k, {
          rods: SLIDER.rods,
          half: SLIDER.half,
          low: -11,
          high: 13,
          length: SLIDER.carriage,
        });
        const floor = SLIDER.beltLow - SLIDER.z;
        const channel = K.box(k, 14, 16, 99, -5.5, floor + 0, -1);
        const slit = K.box(
          k,
          SLIDER.thick,
          SLIDER.beltWide + 9,
          99,
          SLIDER.pulley + SLIDER.thick / 2,
          floor + SLIDER.beltWide - (SLIDER.beltWide + 9) / 2 + 0.2,
          -1,
        );
        return K.cut(k, solid, [
          channel,
          slit,
          K.teeY(k, 3.3, 40, 0, 10, SLIDER.carriage / 2),
          ...[12, 48].map(z => K.barY(k, 1.8, 10, 0, 12, z)),
        ]);
      },
    },
  },
  items(d) {
    const T = frame([0, 0, SLIDER.z], [1, 0, 0], [0, 0, 1]);
    const flip = compose(move(d.end, 0, 0), spinZ(180));
    const ids = d.end + 26;
    return [
      { part: 'motorEnd' },
      ...K.motorStack(PLATE, 5, { x: d.drive, driver: -1 }),
      { part: 'pulley', body: 'pulley', at: move(0, 0, PLATE + 1) },
      { part: 'idlerEnd', at: flip, from: [1, 0, 0] },
      ...[0, 5].map(z => K.bearing(625, [0, 0, PLATE + 2 + z], [0, 0, 1], { body: 'ids' })),
      K.headScrew(5, 16, [ids, 0, PLATE + 12], [0, 0, -1], { threads: 'idlerEnd' }),
      ...[-1, 1].map(s => K.bar(8, d.rod, [-12, s * SLIDER.rods, SLIDER.z], [1, 0, 0])),
      { part: 'carriage', body: 'carriage', at: T },
      ...carriageBearings(T, SLIDER.rods, SLIDER.carriage, 'carriage', 'carriage'),
      {
        type: 'loopBelt',
        p: { C: ids - d.drive, d: 2 * SLIDER.pulley, w: SLIDER.beltWide, t: SLIDER.thick },
        name: 'Kapalı kayış (6 mm)',
        color: '#2b3138',
        at: move((ids + d.drive) / 2, 0, SLIDER.beltLow),
      },
      ...[-1, 1].flatMap(s => [
        K.headScrew(3, 8, [-6, s * SLIDER.rods, SLIDER.z + 12], [0, 0, -1], { threads: 'motorEnd' }),
        K.headScrew(3, 8, [d.end + 6, s * SLIDER.rods, SLIDER.z + 12], [0, 0, -1], { threads: 'idlerEnd' }),
      ]),
    ];
  },
  motion(d, p) {
    const r = SLIDER.pulley + SLIDER.thick / 2;
    return {
      range: [0, p.stroke / r],
      // The belt run on the +y side is held by the carriage and goes to +x when the pulley turns clockwise
      pose: q => ({
        pulley: planar([d.drive, 0, -q]),
        ids: planar([d.end + 26, 0, -q]),
        carriage: move(5 + q * r, 0, 0),
      }),
    };
  },
});
/** End of the slider: rods enter from +x at x = 0 */
function sliderEnd(k, pulleyX, motor) {
  const back = pulleyX - (motor ? 23 : 13);
  const plate = K.roundedBox(k, -back, 2 * SLIDER.half, 4, PLATE, back / 2, 0);
  const columns = [-1, 1].map(s => K.box(k, 14, 18, SLIDER.z + 12, -7, s * (SLIDER.rods + 1)));
  const post = motor ? [] : [K.cylinder(k, 5, 2, pulleyX, 0, PLATE - 0.01)];
  const cuts = motor ? K.motorOpenings(k, PLATE, pulleyX, 0) : [K.threadHole(k, 5, 20, pulleyX, 0, -1)];
  return K.cut(k, K.unite(k, [plate, ...columns, ...post]), [
    ...cuts,
    ...[-1, 1].flatMap(s => [
      K.teeX(k, 4.1, 24.2, 0, s * SLIDER.rods, SLIDER.z),
      K.threadHole(k, 3, 9, -6, s * SLIDER.rods, SLIDER.z + 4),
      K.A.countersink(k, 4, PLATE, back + 7, s * 27, 0),
    ]),
  ]);
}

const BELT = { r: 12, axis: 9, side: 9, thick: 1.2, low: 23, high: 16 };
defineSet({
  id: 'conveyor',
  name: 'Konveyör modülü',
  topic: TOPIC,
  note: 'NEMA 17 tahrikli bant, 608 rulmanlı silindirler',
  search: 'konveyör bant taşıyıcı conveyor silindir makara',
  fields: { length: size('Silindir aralığı', 130, 90, 180), width: size('Bant genişliği', 50, 30, 90), gap: gapField },
  plan: p => ({ x: p.length / 2, inside: p.width / 2 + 2, screws: [-1, 1].map(s => s * (p.length / 2 - 34)) }),
  parts: {
    bed: {
      name: 'Bant yatağı',
      color: COLORS.base,
      build(k, d) {
        const bed = K.roundedBox(k, 2 * d.x - 30, 2 * d.inside, 1, BELT.axis + BELT.r - 0.2);
        return K.cut(
          k,
          bed,
          d.screws.flatMap(x => [-1, 1].map(s => K.barY(k, 1.8, 16, x, s * (d.inside - 7), BELT.axis))),
        );
      },
    },
    motorSide: { name: 'Motor tarafı yan plaka', color: COLORS.dark, build: (k, d) => conveyorSide(k, d, -1) },
    farSide: { name: 'Karşı yan plaka', color: COLORS.dark, build: (k, d) => conveyorSide(k, d, 1) },
    drive: {
      name: 'Tahrik silindiri',
      color: COLORS.main,
      build: (k, d, p) =>
        K.cut(k, K.cylinder(k, BELT.r, p.width + 2), [K.shaftBore(k, 5, 17), K.barBore(k, 0, 0, p.width + 2 - 18)]),
    },
    tail: {
      name: 'Avare silindir',
      color: COLORS.main,
      build: (k, d, p) => K.cut(k, K.cylinder(k, BELT.r, p.width + 2), K.barBore(k)),
    },
  },
  items(d, p) {
    const w = p.width + 2;
    const y0 = -w / 2;
    const along = (x, y) => frame([x, y, 0], [0, 1, 0], [0, 0, -1]);
    const wall = d.inside + BELT.side;
    return [
      { part: 'bed' },
      { part: 'motorSide', at: frame([0, -wall, BELT.axis], [0, 1, 0], [0, 0, -1]), from: [0, -1, 0] },
      { part: 'farSide', at: frame([0, wall, BELT.axis], [0, -1, 0], [0, 0, 1]), from: [0, 1, 0] },
      ...d.screws.flatMap(x =>
        [-1, 1].map(s => K.flatScrew(4, 20, [x, s * wall, BELT.axis], [0, -s, 0], { threads: 'bed' })),
      ),
      K.nema17Mount([-d.x, -wall, BELT.axis], [0, 1, 0], { driver: 1 }),
      ...K.MOTOR_HOLES.map(([x, z]) =>
        K.flatScrew(3, 12, [-d.x + x, -d.inside, BELT.axis + z], [0, -1, 0], { threads: 'stepperMotor' }),
      ),
      { part: 'drive', body: 'drive', at: along(0, y0), from: [0, 0, 1] },
      { part: 'tail', body: 'tail', at: along(0, y0), from: [0, 0, 1] },
      K.bar(8, 25, [0, w / 2 - 17.5, 0], [0, 1, 0], { body: 'drive' }),
      K.bar(8, w + 15.4, [0, y0 - 7.7, 0], [0, 1, 0], { body: 'tail' }),
      K.bearing(608, [-d.x, d.inside, BELT.axis], [0, 1, 0]),
      K.bearing(608, [d.x, d.inside, BELT.axis], [0, 1, 0]),
      K.bearing(608, [d.x, -d.inside, BELT.axis], [0, -1, 0]),
      {
        type: 'loopBelt',
        p: { C: p.length, d: 2 * BELT.r, w: p.width, t: BELT.thick },
        name: 'Bant',
        color: '#2b3138',
        at: frame([0, -p.width / 2, BELT.axis], [0, 1, 0], [0, 0, -1]),
      },
    ];
  },
  motion: d => ({
    pose: q => ({
      drive: compose(move(-d.x, 0, BELT.axis), spin([0, 1, 0], q)),
      tail: compose(move(d.x, 0, BELT.axis), spin([0, 1, 0], q)),
    }),
  }),
});
/** Side plate lying on its outer face. side -1: motor side, own y points down in use */
function conveyorSide(k, d, side) {
  const up = side;
  const x1 = d.x + 23;
  const outline = K.hullOutline(
    k,
    [
      [-x1 + 4, BELT.high - 4],
      [x1 - 4, BELT.high - 4],
      [x1 - 4, 4 - BELT.low],
      [-x1 + 4, 4 - BELT.low],
    ].map(([x, y]) => K.circle(k, 4, x, y * up)),
  );
  const seat = x => [K.cylinder(k, 11.1, 9, x, 0, BELT.side - 7.2), K.cylinder(k, 6, 20, x, 0, -1)];
  const motor = [
    K.cylinder(k, 11.3, 20, -d.x, 0, -1),
    ...K.MOTOR_HOLES.map(([x, y]) => K.A.countersink(k, 3, BELT.side, x - d.x, y, 0)),
  ];
  const ties = d.screws.map(x =>
    K.placed(k, K.A.countersink(k, 4, BELT.side, 0, 0, 0), compose(move(x, 0, BELT.side), spinX(180))),
  );
  return K.cut(k, K.extrude(k, outline, BELT.side), [...(side < 0 ? motor : seat(-d.x)), ...seat(d.x), ...ties]);
}

const GRIP = {
  m: 1,
  z: 20,
  r: 10,
  half: 33,
  wide: 26,
  rackOut: 19,
  rackLow: 5.2,
  rackTop: 14.4,
  back: -24,
  reach: 36,
  thick: 30,
};
defineSet({
  id: 'parallelGripper',
  name: 'Paralel tutucu',
  topic: TOPIC,
  note: 'Bir servo iki kremayer çeneyi birlikte açıp kapar. Pinyonu servonun kendi vidası tutar',
  search: 'gripper paralel tutucu kıskaç servo sg90 kremayer robot el çene',
  fields: { open: size('Çene açıklığı', 26, 12, 28), finger: size('Parmak yüksekliği', 74, 62, 95), gap: gapField },
  plan: p => ({ shift: p.open / 2, servoZ: 4.3 - SERVOS.sg90.height, pinionZ: 8.6 }),
  parts: {
    body: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const s = SERVOS.sg90;
        const walls = [-1, 1].map(side =>
          K.box(
            k,
            2 * GRIP.half,
            GRIP.wide - GRIP.rackOut - 0.3,
            GRIP.rackTop + 0.3 - PLATE + 0.01,
            0,
            (side * (GRIP.wide + GRIP.rackOut + 0.3)) / 2,
            PLATE - 0.01,
          ),
        );
        const islands = [-1, 1].map(side =>
          K.box(k, 14, 17, GRIP.rackTop + 0.3 - PLATE + 0.01, side * 24, 0, PLATE - 0.01),
        );
        const solid = K.unite(k, [K.box(k, 2 * GRIP.half, 2 * GRIP.wide, PLATE), ...walls, ...islands]);
        return K.cut(k, solid, [
          K.box(k, s.length + 0.6, s.width + 0.5, 20, -s.offset, 0, -1),
          ...servoHoles('sg90').map(([x, y]) => K.cylinder(k, 0.8, 5, x, y, -1)),
          ...corners(28, 22.7).map(([x, y]) => K.threadHole(k, 3, 20, x, y, 2)),
        ]);
      },
    },
    pinion: {
      name: 'Pinyon',
      color: COLORS.main,
      build: k =>
        K.cut(k, K.extrude(k, K.polygon(k, gearOutline(GRIP.m, GRIP.z, 20, 0.1)), 5.8), [
          K.cylinder(k, 2.42, 4.2, 0, 0, -1),
          K.cylinder(k, 1.2, 20, 0, 0, -1),
          K.cylinder(k, 2.42, 1.5, 0, 0, 3.19, 1.1),
        ]),
    },
    jaw: {
      name: 'Kremayer çene',
      color: COLORS.second,
      build(k, d, p) {
        // Lies on its outer side: own x = travel, own y = height in use, own z = towards the pinion
        const deep = GRIP.rackOut - GRIP.r; // pitch line
        const bar = K.box(
          k,
          GRIP.reach + 2 - GRIP.back,
          GRIP.rackTop - GRIP.rackLow,
          deep + GRIP.m,
          (GRIP.reach + 2 + GRIP.back) / 2,
          (GRIP.rackTop + GRIP.rackLow) / 2,
        );
        const pitch = Math.PI * GRIP.m;
        const slope = Math.tan(Math.PI / 9);
        const teeth = Array.from({ length: 13 }, (_, i) => {
          const x = (i - 6) * pitch;
          const top = pitch / 4 + slope * GRIP.m + 0.05;
          const low = pitch / 4 - slope * 1.25 * GRIP.m + 0.05;
          return K.shift(
            k,
            K.turn(
              k,
              K.extrude(
                k,
                K.polygon(k, [
                  [x - top, deep + GRIP.m + 0.01],
                  [x + top, deep + GRIP.m + 0.01],
                  [x + low, deep - 1.25 * GRIP.m],
                  [x - low, deep - 1.25 * GRIP.m],
                ]),
                40,
              ),
              90,
              0,
              0,
            ),
            0,
            30,
            0,
          );
        });
        const top = p.finger;
        const finger = K.polygon(k, [
          [GRIP.reach, GRIP.rackLow],
          [GRIP.reach + 8, GRIP.rackLow],
          [GRIP.reach + 8, 24],
          [10, 52],
          [10, top],
          [0.15, top],
          [0.15, 48],
          [GRIP.reach, 19],
        ]);
        return K.unite(k, [K.cut(k, bar, teeth), K.extrude(k, finger, GRIP.thick)]);
      },
    },
    cover: {
      name: 'Kapak',
      color: COLORS.light,
      build: k =>
        K.cut(k, K.box(k, 2 * GRIP.half, 2 * GRIP.wide, 3), [
          K.cylinder(k, 4, 9, 0, 0, -1),
          ...corners(28, 22.7).map(([x, y]) => K.A.countersink(k, 3, 3, x, y, 0)),
        ]),
    },
  },
  items(d) {
    const jaw = frame([0, GRIP.rackOut, 0], [0, -1, 0], [0, 0, 1]);
    return [
      { part: 'body' },
      { ...K.servo('sg90', SERVOS.sg90, move(0, 0, d.servoZ), { driver: -1 }) },
      ...servoHoles('sg90').map(([x, y]) => K.headScrew(2, 6, [x, y, -2.5], [0, 0, 1], { threads: 'body' })),
      { part: 'pinion', body: 'pinion', at: move(0, 0, d.pinionZ) },
      { part: 'jaw', name: 'Çene 1', body: 'left', at: jaw },
      { part: 'jaw', name: 'Çene 2', body: 'right', at: compose(spinZ(180), jaw) },
      { part: 'cover', at: move(0, 0, GRIP.rackTop + 0.3) },
      ...corners(28, 22.7).map(([x, y]) =>
        K.flatScrew(3, 12, [x, y, GRIP.rackTop + 3.3], [0, 0, -1], { threads: 'body' }),
      ),
    ];
  },
  motion: d => ({
    range: [0, d.shift / GRIP.r],
    // The rack on the +y side goes to +x when the pinion turns clockwise
    pose: q => ({ pinion: spin([0, 0, 1], -q), left: move(q * GRIP.r, 0, 0), right: move(-q * GRIP.r, 0, 0) }),
  }),
});

const HEAD = { block: 18, plate: 28.95, axis: 42, wall: -10 };
defineSet({
  id: 'panTilt',
  name: 'Pan-tilt başlık',
  topic: TOPIC,
  note: 'İki SG90 ile sağa sola ve yukarı aşağı döner',
  search: 'pan tilt kamera başlık servo sg90 döner taret sensör',
  fields: {
    table: size('Tabla genişliği', 40, 30, 60),
    pan: size('Dönme açısı', 60, 20, 85),
    tilt: size('Eğilme açısı', 30, 10, 40),
  },
  plan: () => ({ servoZ: HEAD.block - (SERVOS.sg90.height - SERVOS.sg90.earTop - SERVOS.sg90.earThickness) }),
  parts: {
    base: {
      name: 'Taban',
      color: COLORS.base,
      build(k) {
        const s = SERVOS.sg90;
        const solid = K.unite(k, [
          K.roundedBox(k, 64, 46, 5, 4, -s.offset, 0),
          K.roundedBox(k, 40, 26, 3, HEAD.block, -s.offset, 0),
        ]);
        return K.cut(k, solid, [
          K.box(k, s.length + 0.6, s.width + 0.5, 40, -s.offset, 0, 2.05),
          ...servoHoles('sg90').map(([x, y]) => K.cylinder(k, 0.8, 9, x, y, HEAD.block - 8)),
          K.box(k, 8, 5, 6, -s.offset - 16, 0, 2.05),
          ...corners(26, 17.5).map(([x, y]) => K.freeHole(k, 4, x - s.offset, y)),
        ]);
      },
    },
    bracket: {
      name: 'Döner taşıyıcı',
      color: COLORS.main,
      build(k) {
        const s = SERVOS.sg90;
        const height = HEAD.axis + 7 - HEAD.plate;
        const plate = K.hullSolid(k, [K.cylinder(k, 12, PLATE), K.box(k, 42, 6, PLATE, -s.offset, HEAD.wall + 3)]);
        const wall = K.box(k, 42, 4, height, -s.offset, HEAD.wall + 2);
        const axis = HEAD.axis - HEAD.plate;
        return K.cut(k, K.unite(k, [plate, wall]), [
          K.cylinder(k, 2.42, 4.2, 0, 0, -1),
          K.cylinder(k, 1.2, 20),
          K.cylinder(k, 2.42, 1.5, 0, 0, 3.19, 1.1),
          K.box(k, s.length + 0.6, 20, 40, -s.offset, HEAD.wall, axis - s.width / 2 - 0.3),
          ...servoHoles('sg90').map(([x]) => K.barY(k, 0.8, 20, x, HEAD.wall, axis)),
        ]);
      },
    },
    head: {
      name: 'Baş',
      color: COLORS.second,
      build(k, d, p) {
        // Lies on the hub plate: own z = away from the servo, own y = up in use
        const plate = K.hullSolid(k, [K.cylinder(k, 8, PLATE), K.box(k, p.table, 4, PLATE, 0, 14)]);
        const table = K.box(k, p.table, 4, 44, 0, 14);
        return K.cut(k, K.unite(k, [plate, table]), [
          K.cylinder(k, 2.42, 4.2, 0, 0, -1),
          K.cylinder(k, 1.2, 20),
          K.cylinder(k, 2.42, 1.5, 0, 0, 3.19, 1.1),
          K.barY(k, 3.3, 20, 0, 14, 25),
          ...corners(11, 9).map(([x, z]) => K.barY(k, 1.7, 20, x, 14, 25 + z)),
        ]);
      },
    },
  },
  items(d) {
    const s = SERVOS.sg90;
    const holes = servoHoles('sg90');
    const lying = frame([0, HEAD.wall - (s.height - s.earTop), HEAD.axis], [0, 1, 0], [0, 0, -1]);
    return [
      { part: 'base' },
      { ...K.servo('sg90', s, move(0, 0, d.servoZ), { driver: 1 }), name: 'Pan servosu (SG90)' },
      ...holes.map(([x, y]) => K.headScrew(2, 8, [x, y, HEAD.block + s.earThickness], [0, 0, -1], { threads: 'base' })),
      { part: 'bracket', body: 'pan', at: move(0, 0, HEAD.plate) },
      { ...K.servo('sg90', s, lying, { body: 'pan' }), name: 'Tilt servosu (SG90)', from: [0, -1, 0] },
      ...holes.map(([x]) =>
        K.headScrew(2, 6, [x, HEAD.wall - s.earThickness, HEAD.axis], [0, 1, 0], { body: 'pan', threads: 'bracket' }),
      ),
      {
        part: 'head',
        body: 'head',
        at: frame([0, HEAD.wall + s.earTop + s.domeHeight + 0.15, 0], [0, 1, 0], [0, 0, 1]),
        from: [0, 1, 0],
      },
    ];
  },
  motion(d, p) {
    const degree = Math.PI / 180;
    return {
      pose(q) {
        const pan = spin([0, 0, 1], p.pan * degree * Math.sin(q));
        return { pan, head: compose(pan, move(0, 0, HEAD.axis), spin([0, 1, 0], p.tilt * degree * Math.sin(2 * q))) };
      },
    };
  },
});

const FEED = { r: 45, ring: 52, reach: 34, wheel: 14 };
defineSet({
  id: 'feeder',
  name: 'Döner dağıtıcı (besleyici)',
  topic: TOPIC,
  note: 'Gözlü çark her durakta bir ölçek mama, tane ya da parça bırakır',
  search: 'besleyici dağıtıcı yem mama dispenser feeder tane doz hazne',
  fields: {
    cells: count('Göz sayısı', 6, 3, 8),
    cell: size('Göz çapı', 17, 8, 19),
    gap: size('Hareket boşluğu', 0.3, 0.2, 0.5),
  },
  plan(p) {
    return { lidZ: PLATE + 0.4 + FEED.wheel + 0.4 };
  },
  parts: {
    base: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const ring = K.cutOutline(k, K.circle(k, FEED.ring), K.circle(k, FEED.r + p.gap));
        const solid = K.unite(k, [
          K.cylinder(k, FEED.ring, PLATE),
          K.extrude(k, ring, d.lidZ - PLATE + 0.01, 0, 0, PLATE - 0.01),
        ]);
        return K.cut(k, solid, [
          ...K.motorOpenings(k, PLATE),
          K.cylinder(k, p.cell / 2 + 0.5, 20, FEED.reach, 0, -1),
          ...feederScrews().map(([x, y]) => K.threadHole(k, 3, 20, x, y, d.lidZ - 11)),
        ]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 5) },
    wheel: {
      name: 'Gözlü çark',
      color: COLORS.main,
      build: (k, d, p) =>
        K.cut(k, K.cylinder(k, FEED.r, FEED.wheel), [
          K.shaftBore(k, 5, 30),
          ...K.around(p.cells, FEED.reach, (x, y) => K.cylinder(k, p.cell / 2, 30, x, y, -1)),
        ]),
    },
    lid: {
      name: 'Hazneli kapak',
      color: COLORS.light,
      build(k, d, p) {
        const r = p.cell / 2 + 0.5;
        const tall = 26;
        const wall = K.revolve(k, [
          [r, 0],
          [r + 2.5, 0],
          [r + 2.5, 4],
          [r + 2.5 + tall * 0.8, 4 + tall],
          [r + tall * 0.8 + 0.3, 4 + tall],
          [r, 4],
        ]);
        const solid = K.unite(k, [K.cylinder(k, FEED.ring, 4), K.shift(k, wall, -FEED.reach, 0, 0)]);
        return K.cut(k, solid, [
          K.cylinder(k, r, 9, -FEED.reach, 0, -1),
          ...feederScrews().map(([x, y]) => K.A.countersink(k, 3, 4, x, y, 0)),
          K.cylinder(k, r, tall + 0.01, -FEED.reach, 0, 4, r + tall * 0.8),
        ]);
      },
    },
  },
  items: d => [
    { part: 'base' },
    ...K.motorStack(PLATE, 5),
    { part: 'wheel', body: 'wheel', at: move(0, 0, PLATE + 0.4) },
    { part: 'lid', at: move(0, 0, d.lidZ) },
    ...feederScrews().map(([x, y]) => K.flatScrew(3, 12, [x, y, d.lidZ + 4], [0, 0, -1], { threads: 'base' })),
  ],
  motion: () => ({ pose: q => ({ wheel: spin([0, 0, 1], q) }) }),
});
function feederScrews() {
  return [-1.75, -0.9, 0, 0.9, 1.75].map(a => K.polar(FEED.r + 3.7, a));
}

const TABLE = { base: 8, gap: 1.4, ball: 6, top: 8, track: 48, r: 60 };
defineSet({
  id: 'turntable',
  name: 'Bilyeli döner tabla',
  topic: TOPIC,
  note: 'Yükü bilye yatağı taşır, NEMA 17 döndürür',
  search: 'döner tabla turntable lazy susan bilye yatak fotoğraf ürün çekim',
  fields: { r: size('Tabla yarıçapı', 53, 50, 95), balls: count('Bilye sayısı', 12, 8, 18) },
  plan(p) {
    const track = p.r - 12;
    return { track, apex: (TABLE.ball / 2) * Math.SQRT2 - TABLE.gap / 2, topZ: TABLE.base + TABLE.gap };
  },
  parts: {
    base: {
      name: 'Taban',
      color: COLORS.base,
      build(k, d, p) {
        const groove = K.revolve(k, [
          [d.track - d.apex, TABLE.base + 0.001],
          [d.track, TABLE.base - d.apex],
          [d.track + d.apex, TABLE.base + 0.001],
        ]);
        return K.cut(k, K.cylinder(k, p.r, TABLE.base), [
          groove,
          ...K.motorOpenings(k, TABLE.base),
          ...K.around(4, p.r - 21, (x, y) => K.A.countersink(k, 4, TABLE.base, x, y, 0)),
        ]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 7) },
    cage: {
      name: 'Bilye kafesi',
      color: COLORS.light,
      build: (k, d, p) =>
        K.extrude(
          k,
          K.cutOutline(k, K.circle(k, d.track + 6), [
            K.circle(k, d.track - 6),
            ...K.around(p.balls, d.track, (x, y) => K.circle(k, TABLE.ball / 2 + 0.3, x, y)),
          ]),
          0.8,
        ),
    },
    top: {
      name: 'Döner tabla',
      color: COLORS.main,
      build(k, d, p) {
        const groove = K.revolve(k, [
          [d.track - d.apex, -0.001],
          [d.track + d.apex, -0.001],
          [d.track, d.apex],
        ]);
        return K.cut(k, K.cylinder(k, p.r, TABLE.top), [
          groove,
          K.shaftBore(k, 5, 20),
          ...K.around(4, 30, (x, y) => K.threadHole(k, 4, 20, x, y, -1), Math.PI / 4),
        ]);
      },
    },
  },
  items: (d, p) => [
    { part: 'base' },
    ...K.motorStack(TABLE.base, 7),
    { part: 'cage', body: 'cage', at: move(0, 0, TABLE.base + 0.3) },
    ...K.around(p.balls, d.track, (x, y) => K.ball(TABLE.ball, [x, y, TABLE.base + TABLE.gap / 2], { body: 'cage' })),
    { part: 'top', body: 'top', at: move(0, 0, d.topZ) },
  ],
  // Balls between two equal races follow at half speed
  motion: () => ({ cycles: 2, pose: q => ({ top: spin([0, 0, 1], q), cage: spin([0, 0, 1], q / 2) }) }),
});

const OMNI = { roller: 7, half: 8, axle: 3 };
defineSet({
  id: 'omniWheel',
  name: 'Omni tekerlek',
  topic: TOPIC,
  note: 'Çevresindeki makaralar yana kaymaya izin verir. 3 mm pimli, NEMA 17 plakalı',
  search: 'omni tekerlek holonomik makara robot her yöne omniwheel',
  fields: { r: size('Tekerlek yarıçapı', 32, 30, 42), rollers: choice('Makara sayısı', 8, [8, 10]), gap: gapField },
  plan(p) {
    const axle = p.r - OMNI.roller;
    const step = Math.PI / p.rollers;
    const half = (axle - OMNI.roller) * Math.tan(step) - 0.6;
    return { axle, step, half, pin: Math.floor((axle * Math.tan(step) - 0.6) * 4) / 2, z: PLATE + 1 };
  },
  parts: {
    mount: {
      name: 'Motor plakası',
      color: COLORS.base,
      build: k =>
        K.cut(k, K.roundedBox(k, 58, 58, 6, PLATE), [
          ...K.motorOpenings(k, PLATE),
          ...corners(24).map(([x, y]) => K.freeHole(k, 4, x, y)),
        ]),
    },
    hub: {
      name: 'Göbek yarısı',
      color: COLORS.main,
      build(k, d, p) {
        const pockets = K.around(p.rollers, 1, (x, y, a) =>
          K.turn(
            k,
            K.unite(k, [
              K.box(k, 40, 2 * d.half + 0.6, 40, d.axle - OMNI.roller - 0.4 + 20, 0, -1),
              K.barY(k, OMNI.axle / 2 + 0.05, 2 * d.half + 60, d.axle, 0, OMNI.half),
            ]),
            0,
            0,
            (a * 180) / Math.PI,
          ),
        );
        const slots = K.around(p.rollers, 1, (x, y, a) =>
          K.turn(k, K.barY(k, OMNI.axle / 2 + 0.05, d.pin + 0.2, d.axle, 0, OMNI.half), 0, 0, (a * 180) / Math.PI),
        );
        const wide = pockets.map((_, i) =>
          K.turn(
            k,
            K.box(k, 40, 2 * d.half + 0.6, 40, d.axle - OMNI.roller - 0.4 + 20, 0, -1),
            0,
            0,
            (i * 360) / p.rollers,
          ),
        );
        const body = K.cylinder(k, d.axle + 3, OMNI.half);
        return K.cut(k, body, [
          ...wide,
          ...slots,
          K.shaftBore(k, 5, 30),
          ...[45, -45]
            .map(a => K.A.countersink(k, 3, OMNI.half, ...K.polar(10, (a * Math.PI) / 180), 0))
            .map(h => K.placed(k, h, compose(move(0, 0, OMNI.half), spinX(180)))),
          ...[135, -135].map(a => K.threadHole(k, 3, 20, ...K.polar(10, (a * Math.PI) / 180), 1.2)),
        ]);
      },
    },
    roller: {
      name: 'Makara',
      color: COLORS.dark,
      build(k, d, p) {
        const at = t => Math.sqrt(p.r ** 2 - t ** 2) - d.axle - 0.05;
        const profile = [
          [0, 0],
          ...Array.from({ length: 13 }, (_, i) => [at(-d.half + (d.half * i) / 6), (d.half * i) / 6]),
          [0, 2 * d.half],
        ];
        return K.cut(k, K.revolve(k, profile), K.cylinder(k, OMNI.axle / 2 + p.gap, 60, 0, 0, -1));
      },
    },
  },
  items(d, p) {
    const upper = compose(move(0, 0, 2 * OMNI.half), spin([0, 1, 0], Math.PI));
    const list = [
      { part: 'mount' },
      ...K.motorStack(PLATE, 0),
      { part: 'hub', name: 'Alt göbek', body: 'wheel' },
      { part: 'hub', name: 'Üst göbek', body: 'wheel', at: upper },
    ];
    for (let i = 0; i < p.rollers; i++) {
      const turn = spin([0, 0, 1], i * 2 * d.step);
      list.push({
        part: 'roller',
        name: `Makara ${i + 1}`,
        body: 'wheel',
        at: compose(turn, frame([d.axle, -d.half, OMNI.half], [0, 1, 0], [0, 0, -1])),
      });
      list.push({
        type: 'roundBar',
        p: { d: OMNI.axle, L: d.pin },
        name: '3 mm pim',
        body: 'wheel',
        at: compose(turn, frame([d.axle, -d.pin / 2, OMNI.half], [0, 0, 1], [-1, 0, 0]), move(0, 0, -OMNI.axle / 2)),
      });
    }
    for (const a of [135, -135])
      list.push(
        K.flatScrew(3, 12, [...K.polar(10, (a * Math.PI) / 180), 2 * OMNI.half], [0, 0, -1], {
          body: 'wheel',
          threads: 'hub',
        }),
      );
    for (const a of [45, -45])
      list.push(
        K.flatScrew(3, 12, [...K.polar(10, (a * Math.PI) / 180), 0], [0, 0, 1], { body: 'wheel', threads: 'hub' }),
      );
    return list;
  },
  motion: d => ({ pose: q => ({ wheel: planar([0, 0, q], d.z) }) }),
});
