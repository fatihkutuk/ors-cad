// Shaft couplings and an indexed dial.
import { COLORS, choice, defineSet, size } from './mechanisms-core.js';
import * as K from './mechanisms-kit.js';

const { move, compose, spin, TAU } = K;
const TOPIC = 'linkage';
const AXIS = 34; // height of the shafts over the table
const PLATE = 5;
const BLOCK = 26;
const RADIANS = Math.PI / 180;
const gapField = size('Hareket boşluğu', 0.25, 0.15, 0.4);

/** Bearing block for an 8 mm bar, drawn along +x starting at x = 0 */
function barBlock(k, gap) {
  const outline = K.hullOutline(k, [K.circle(k, 10, 0, AXIS), K.rectangle(k, -15, 0, 30, PLATE + 1)]);
  const solid = k.trash(k.trash(k.trash(k.M.extrude(outline, BLOCK)).rotate([90, 0, 90])));
  return K.cut(k, solid, K.teeX(k, 4 + gap, BLOCK * 3, 0, 0, AXIS));
}
const mountHoles = (k, spots) => spots.map(([x, y]) => K.A.countersink(k, 4, PLATE, x, y, 0));

const JOINT = { reach: 17, hub: 14, half: 7, prong: 5, inner: 7.25 };
defineSet({
  id: 'universalJoint',
  name: 'Kardan mafsalı',
  topic: TOPIC,
  note: 'Açılı iki mili birlikte döndürür, sehpasıyla',
  search: 'kardan mafsal universal joint cardan istavroz açılı mil aktarma',
  fields: { bend: size('Mil açısı', 30, 0, 38), crank: size('Kol boyu', 26, 18, 26), gap: gapField },
  plan(p) {
    const start = JOINT.reach + JOINT.hub + 0.5;
    const bend = p.bend * RADIANS;
    return {
      start,
      end: start + BLOCK + 0.5,
      bend,
      out: [Math.cos(bend), Math.sin(bend), 0],
      length: start + BLOCK + 13 - 18,
    };
  },
  parts: {
    base: {
      name: 'Sehpa',
      color: COLORS.base,
      build(k, d, p) {
        const far = d.start + BLOCK;
        const corners = [
          [-d.start, -17],
          [-d.start, 17],
          [4 - far, -17],
          [4 - far, 17],
        ];
        const turned = corners.map(([x, y]) => [-x * d.out[0] - y * d.out[1], -x * d.out[1] + y * d.out[0]]);
        const plate = K.uniteOutline(k, [
          K.hullOutline(
            k,
            corners
              .concat([
                [0, 12],
                [0, -12],
              ])
              .map(([x, y]) => K.circle(k, 4, x, y)),
          ),
          K.hullOutline(
            k,
            turned
              .concat([
                [0, 12],
                [0, -12],
              ])
              .map(([x, y]) => K.circle(k, 4, x, y)),
          ),
        ]);
        const block = barBlock(k, p.gap);
        const solid = K.unite(k, [
          K.extrude(k, plate, PLATE),
          K.shift(k, block, -far, 0, 0),
          K.placed(k, block, compose(K.spinZ(p.bend), move(d.start, 0, 0))),
        ]);
        return K.cut(
          k,
          solid,
          mountHoles(k, [
            [-20, 0],
            [20 * d.out[0], 20 * d.out[1]],
          ]),
        );
      },
    },
    fork: {
      name: 'Çatal',
      color: COLORS.main,
      build(k, d, p) {
        const height = JOINT.hub + JOINT.reach;
        const hub = K.unite(k, [
          K.cylinder(k, K.HUB, 8),
          K.cylinder(k, K.HUB, 3.8, 0, 0, 8, 13.8),
          K.cylinder(k, 13.8, 2.3, 0, 0, 11.7),
        ]);
        const prong = side =>
          K.hullSolid(k, [
            K.box(k, 12, JOINT.prong, 1, 0, side * (JOINT.inner + JOINT.prong / 2), 13),
            K.barY(k, 6, JOINT.prong, 0, side * (JOINT.inner + JOINT.prong / 2), height),
          ]);
        return K.cut(k, K.unite(k, [hub, prong(1), prong(-1)]), [
          K.barBore(k, 0, 0, -1, 15.5),
          K.hubScrewHole(k, 4),
          K.barY(k, 1.5 + p.gap, 60, 0, 0, height),
        ]);
      },
    },
    cross: {
      name: 'İstavroz',
      color: COLORS.second,
      build(k) {
        const cube = K.box(k, 14, 14, 14);
        return K.cut(
          k,
          cube,
          [1, -1].flatMap(s => [K.barX(k, 1.3, 6, s * 5, 0, 7), K.barY(k, 1.3, 6, 0, s * 5, 7)]),
        );
      },
    },
    crank: { name: 'Çevirme kolu', color: COLORS.third, build: (k, d, p) => K.handCrank(k, p.crank) },
    flange: { name: 'Çıkış flanşı', color: COLORS.light, build: k => K.outputFlange(k) },
  },
  items(d) {
    // The screws sit fast in the cross and turn in the fork eyes
    const face = JOINT.inner + JOINT.prong;
    const pins = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].map(([x, y]) =>
      K.buttonScrew(3, 10, [x * face, y * face, 0], [-x, -y, 0], {
        body: 'cross',
        threads: 'cross',
        name: 'M3×10 mafsal pimi',
      }),
    );
    const crankAt = compose(move(0, 0, JOINT.hub + JOINT.reach - d.end), K.spinX(180));
    const flangeAt = move(0, 0, JOINT.hub + JOINT.reach - d.end - 12);
    const rod = body => K.bar(8, d.length, [0, 0, JOINT.hub + JOINT.reach - 18], [0, 0, -1], { body });
    return [
      { part: 'base' },
      { part: 'fork', name: 'Giriş çatalı', body: 'input', from: [-1, 0, 0] },
      { part: 'fork', name: 'Çıkış çatalı', body: 'output', from: d.out },
      { part: 'cross', body: 'cross', at: move(0, 0, -7) },
      ...pins,
      { ...rod('input'), name: 'Giriş mili (8 mm)', from: [-1, 0, 0] },
      { ...rod('output'), name: 'Çıkış mili (8 mm)', from: d.out },
      K.hubScrew(K.move(), 4, 'fork', { body: 'input' }),
      K.hubScrew(K.move(), 4, 'fork', { body: 'output' }),
      { part: 'crank', body: 'input', at: crankAt, from: [-1, 0, 0], driver: 1 },
      K.hubScrew(crankAt, 9, 'crank', { body: 'input' }),
      { part: 'flange', body: 'output', at: flangeAt, from: d.out },
      K.hubScrew(flangeAt, 8.5, 'flange', { body: 'output' }),
    ];
  },
  motion(d) {
    const from = JOINT.hub + JOINT.reach;
    return {
      pose(q) {
        const first = [0, Math.cos(q), Math.sin(q)];
        const [cx, cy] = d.out;
        // The second pin is square to its own shaft and to the first pin
        const second = [cy * first[2], -cx * first[2], cx * first[1]];
        const centre = [0, 0, AXIS];
        const back = d.out.map((v, i) => centre[i] + v * from);
        return {
          input: K.frame([-from, 0, AXIS], [1, 0, 0], first),
          output: K.frame(
            back,
            d.out.map(v => -v),
            second,
          ),
          cross: K.frame(
            centre,
            [
              first[1] * second[2] - first[2] * second[1],
              first[2] * second[0] - first[0] * second[2],
              first[0] * second[1] - first[1] * second[0],
            ],
            first,
          ),
        };
      },
    };
  },
});

const DISC = { r: 16.05, hub: 14, rib: 5, width: 6, thick: 14 };
defineSet({
  id: 'oldham',
  name: 'Oldham kaplini',
  topic: TOPIC,
  note: 'Eksenleri kaçık iki mili eşit hızda döndürür',
  search: 'oldham kaplin eksen kaçıklığı mil bağlantı coupling',
  fields: { offset: size('Eksen kaçıklığı', 4, 0, 6), crank: size('Kol boyu', 26, 18, 26), gap: gapField },
  plan(p) {
    const start = DISC.thick / 2 + 0.3 + DISC.hub + 0.5; // from the middle of the disc to the block
    return { start, end: start + BLOCK + 0.5, length: start + BLOCK + 12.5 - DISC.thick / 2 - 1.5 };
  },
  parts: {
    base: {
      name: 'Sehpa',
      color: COLORS.base,
      build(k, d, p) {
        const far = d.start + BLOCK;
        const block = barBlock(k, p.gap);
        const solid = K.unite(k, [
          K.roundedBox(k, 2 * far, 42 + p.offset, 5, PLATE, 0, p.offset / 2),
          K.shift(k, block, -far, 0, 0),
          K.shift(k, block, d.start, p.offset, 0),
        ]);
        return K.cut(
          k,
          solid,
          mountHoles(k, [
            [-12, 0],
            [12, 0],
          ]),
        );
      },
    },
    hub: {
      name: 'Göbek',
      color: COLORS.main,
      build: k =>
        K.cut(
          k,
          K.unite(k, [
            K.cylinder(k, DISC.r, DISC.hub),
            K.box(k, 2 * DISC.r - 4, DISC.width, DISC.rib + 1, 0, 0, DISC.hub - 1),
          ]),
          [K.barBore(k, 0, 0, -1, DISC.hub), K.barY(k, 1.3, DISC.r, 0, DISC.r / 2 + 1, 6)],
        ),
    },
    disc: {
      name: 'Orta disk',
      color: COLORS.second,
      build(k, d, p) {
        const slot = DISC.width + 2 * p.gap;
        // Two small flats give the lower groove straight ends to bridge from
        const round = K.meet(k, K.cylinder(k, DISC.r, DISC.thick), K.box(k, 31, 60, 60));
        return K.cut(k, round, [
          K.box(k, 60, slot, DISC.rib + 1.3, 0, 0, -1),
          K.box(k, slot, 60, DISC.rib + 1.3, 0, 0, DISC.thick - DISC.rib - 0.3),
        ]);
      },
    },
    crank: { name: 'Çevirme kolu', color: COLORS.third, build: (k, d, p) => K.handCrank(k, p.crank) },
    flange: { name: 'Çıkış flanşı', color: COLORS.light, build: k => K.outputFlange(k) },
  },
  items(d) {
    const face = DISC.thick / 2 + 0.3 + DISC.hub; // hub back face from the disc middle
    const crankAt = compose(move(0, 0, face - d.end), K.spinX(180));
    const flangeAt = move(0, 0, face - d.end - 12);
    const screw = {
      type: 'setScrew',
      p: { m: 3, len: 12 },
      name: 'M3×12 setskur',
      at: compose(move(0, DISC.r, 6), K.pointZ([0, -1, 0])),
      threads: 'hub',
    };
    const rod = K.bar(8, d.length, [0, 0, DISC.hub - 1.2], [0, 0, -1]);
    return [
      { part: 'base' },
      { part: 'hub', name: 'Giriş göbeği', body: 'input', from: [-1, 0, 0] },
      { part: 'hub', name: 'Çıkış göbeği', body: 'output', from: [1, 0, 0] },
      { part: 'disc', body: 'disc', at: move(0, 0, -DISC.thick / 2) },
      { ...rod, name: 'Giriş mili (8 mm)', body: 'input', from: [-1, 0, 0] },
      { ...rod, name: 'Çıkış mili (8 mm)', body: 'output', from: [1, 0, 0] },
      { ...screw, body: 'input' },
      { ...screw, body: 'output' },
      { part: 'crank', body: 'input', at: crankAt, from: [-1, 0, 0], driver: 1 },
      K.hubScrew(crankAt, 9, 'crank', { body: 'input' }),
      { part: 'flange', body: 'output', at: flangeAt, from: [1, 0, 0] },
      K.hubScrew(flangeAt, 8.5, 'flange', { body: 'output' }),
    ];
  },
  motion(d, p) {
    const face = DISC.thick / 2 + 0.3 + DISC.hub;
    return {
      pose(q) {
        // The rib of the input hub lies along `first`, the rib of the output hub square to it
        const first = [0, Math.cos(q), Math.sin(q)];
        const second = [0, -Math.sin(q), Math.cos(q)];
        const shift = p.offset * first[1];
        return {
          input: K.frame([-face, 0, AXIS], [1, 0, 0], second),
          output: K.frame([face, p.offset, AXIS], [-1, 0, 0], first),
          disc: K.frame([0, shift * first[1], AXIS + shift * first[2]], [1, 0, 0], second),
        };
      },
    };
  },
});

const DIAL = { ball: 6, track: 20, cone: 2.3, base: 14, knob: 8 };
/** How far the ball centre stays under the dial when it is `s` away from the middle of a notch */
function ballDepth(s) {
  const r = DIAL.ball / 2;
  if (s < DIAL.cone - r * Math.SQRT1_2) return r * Math.SQRT2 - DIAL.cone + s;
  if (s < DIAL.cone) return Math.sqrt(r * r - (DIAL.cone - s) ** 2);
  return r;
}
defineSet({
  id: 'detentDial',
  name: 'Tıklamalı kadran',
  topic: TOPIC,
  note: 'Yaylı bilye her konumda oturur; seçici ya da bölüntü kadranı',
  search: 'detent dial klik tık bilye yay kadran indeks konum seçici düğme',
  fields: { stops: choice('Konum sayısı', 12, [4, 6, 8, 10, 12, 16, 20]), gap: gapField },
  plan: () => ({ plane: DIAL.base + 0.9, floor: 2.5 }),
  parts: {
    base: {
      name: 'Taban',
      color: COLORS.base,
      build(k, d) {
        const solid = K.unite(k, [
          K.roundedBox(k, 76, 76, 8, 5),
          K.cylinder(k, 27, DIAL.base),
          K.pivotPost(k, 0, 0, DIAL.base + 0.5, DIAL.knob),
          K.cylinder(k, 7, 0.6, 0, 0, DIAL.base - 0.1),
          K.extrude(
            k,
            K.polygon(k, [
              [36, 0],
              [31, -3],
              [31, 3],
            ]),
            1,
            0,
            0,
            4.99,
          ),
        ]);
        return K.cut(k, solid, [
          K.pivotHole(k, 0, 0, DIAL.base + 0.5, DIAL.knob, 8),
          K.cylinder(k, DIAL.ball / 2 + 0.15, 30, DIAL.track, 0, d.floor),
          ...[
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ].map(([x, y]) => K.A.countersink(k, 4, 5, x * 30, y * 30, 0)),
        ]);
      },
    },
    knob: {
      name: 'Kadran',
      color: COLORS.main,
      build(k, d, p) {
        const grips = K.around(30, 30, (x, y) => K.circle(k, 1.4, x, y), Math.PI / 30);
        const outline = K.cutOutline(k, K.circle(k, 30), grips);
        const solid = K.extrude(k, outline, 15);
        const cones = K.around(p.stops, DIAL.track, (x, y) =>
          K.cylinder(k, DIAL.cone + 0.01, DIAL.cone, x, y, -0.01, 0.01),
        );
        return K.cut(k, solid, [
          K.pivotBore(k, 0, 0, p.gap),
          K.cylinder(k, 9, 20, 0, 0, DIAL.knob),
          ...cones,
          K.box(k, 12, 1.6, 2, 24, 0, 14),
        ]);
      },
    },
  },
  items: d => [
    { part: 'base' },
    { ...K.spring(5.4, 0.6, d.plane - ballDepth(0) - DIAL.ball / 2 - d.floor, 5), body: 'spring' },
    K.ball(DIAL.ball, [0, 0, 0], { body: 'ball' }),
    { part: 'knob', body: 'knob', at: move(0, 0, d.plane), driver: 1 },
    ...K.pivotScrew(0, 0, DIAL.base + 0.5, DIAL.knob, 8, 'base'),
  ],
  motion(d, p) {
    const pitch = TAU / p.stops;
    const drawn = d.plane - ballDepth(0) - DIAL.ball / 2 - d.floor;
    return {
      cycles: 1,
      pose(q) {
        const local = q - Math.round(q / pitch) * pitch;
        const depth = ballDepth(2 * DIAL.track * Math.sin(Math.abs(local) / 2)) + 0.03;
        const height = d.plane - depth;
        return {
          knob: spin([0, 0, 1], q),
          ball: move(DIAL.track, 0, height),
          spring: K.springPose([DIAL.track, 0, d.floor], [0, 0, 1], height - DIAL.ball / 2 - d.floor, drawn),
        };
      },
    };
  },
});
