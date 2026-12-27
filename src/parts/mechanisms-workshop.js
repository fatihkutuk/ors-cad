// Workshop and home sets: vise, hinges, clamps, slides, feet, wind turbine, music drum, ball lift and cable chain.
import { COLORS, choice, count, defineSet, size } from './mechanisms-core.js';
import * as K from './mechanisms-kit.js';
import { planar } from '../motion/transform.js';

const { move, compose, spin, spinX, spinY, spinZ, frame, TAU } = K;
const TOPIC = 'workshop';
const PLATE = 5;
const gapField = size('Hareket boşluğu', 0.25, 0.15, 0.4);

const VISE = { block: 34, width: 40, height: 32, screw: 20, wall: 10, jaw: 14, lead: 2, knob: 16.05, collar: 8 };
defineSet({
  id: 'vise',
  name: 'Vidalı mengene',
  topic: TOPIC,
  note: 'T8 vida ve pirinç somunlu, kızaklı tezgâh mengenesi',
  search: 'mengene vise sıkma tezgah t8 vida çene kelepçe',
  fields: { open: size('Çene açıklığı', 50, 25, 80), gap: gapField },
  plan(p) {
    const wall = p.open + VISE.block + 12;
    const guide = { x0: 2, x1: wall, z: PLATE, width: VISE.width, gap: p.gap };
    const half = K.guideOutside(VISE.width, p.gap) + 1;
    // Screw: from the blind end in the jaw to the knob, measured with the jaw fully open
    const screwStart = p.open + 12;
    const knob = wall + VISE.wall + 16 + p.open;
    return { wall, guide, half, screwStart, knob, length: knob + 12 - screwStart, z: PLATE + VISE.screw };
  },
  parts: {
    base: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const x0 = -VISE.jaw - 8;
        const x1 = d.wall + VISE.wall;
        const plate = K.box(k, x1 - x0, 2 * d.half, PLATE, (x1 + x0) / 2, 0);
        const jaw = K.box(k, VISE.jaw, VISE.width, VISE.height + 0.2 + PLATE, -VISE.jaw / 2, 0);
        const wall = K.box(k, VISE.wall, 40, d.z + 14, d.wall + VISE.wall / 2, 0);
        const solid = K.unite(k, [plate, jaw, wall, ...K.guideWalls(k, d.guide)]);
        const screws = K.LEAD_NUT.screws.map(([y, z]) => K.barX(k, 1.3, 22, d.wall, y, d.z + z));
        const grooves = [-10, 10].map(y => vGroove(k, 0, y, 99));
        return K.cut(k, solid, [
          ...K.guideHoles(k, d.guide, 4),
          K.teeX(k, 5.4, 40, d.wall, 0, d.z),
          ...screws,
          ...grooves,
          ...[-1, 1].map(s => K.A.countersink(k, 4, PLATE, -VISE.jaw / 2, s * (d.half - 6), 0)),
        ]);
      },
    },
    jaw: {
      name: 'Hareketli çene',
      color: COLORS.main,
      build(k) {
        const solid = K.unite(k, [
          K.shift(k, K.guideBlock(k, VISE.block, VISE.width, VISE.height), VISE.block / 2, 0, 0),
        ]);
        const z = VISE.screw - K.GUIDE_LIFT;
        return K.cut(k, solid, [
          K.teeX(k, 4.3, 60, 41, 0, z),
          K.box(k, VISE.collar + 0.5, 2 * K.HUB + 0.7, 60, 24, 0, z - K.HUB - 0.4),
          ...[-10, 10].map(y => vGroove(k, 0, y, 99)),
        ]);
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
    collar: {
      name: 'Bilezik',
      color: COLORS.third,
      build: k => K.cut(k, K.cylinder(k, K.HUB, VISE.collar), [K.barBore(k), K.hubScrewHole(k, 4)]),
    },
    knob: {
      name: 'Çevirme topuzu',
      color: COLORS.dark,
      build(k) {
        const grips = K.around(8, VISE.knob + 3, (x, y) => K.circle(k, 6, x, y), Math.PI / 8);
        return K.cut(k, K.extrude(k, K.cutOutline(k, K.circle(k, VISE.knob), grips), 14), [
          K.barBore(k, 0, 0, 1.5),
          K.barX(k, 1.3, VISE.knob, VISE.knob / 2 + 1, 0, 7),
        ]);
      },
    },
  },
  items(d, p) {
    const collar = compose(frame([p.open + 20, 0, d.z], [1, 0, 0], [0, 1, 0]), spinZ(180));
    const knob = frame([d.knob + 14, 0, d.z], [-1, 0, 0], [0, 1, 0]);
    const shift = move(-p.open, 0, 0);
    return [
      { part: 'base' },
      { part: 'jaw', body: 'jaw', at: move(0, 0, PLATE + K.GUIDE_LIFT) },
      ...K.guideCoverItems('cover', d.guide, 'base', 4),
      {
        type: 'leadNut',
        p: { d: 8 },
        name: 'T8 flanşlı somun',
        at: frame([d.wall - K.LEAD_NUT.flangeTop, 0, d.z], [1, 0, 0], [0, 0, 1]),
        from: [-1, 0, 0],
      },
      ...K.LEAD_NUT.screws.map(([y, z]) =>
        K.buttonScrew(3, 10, [d.wall - 3.5, y, d.z + z], [1, 0, 0], { threads: 'base' }),
      ),
      K.lyingAt('leadScrew', { d: 8, pitch: 2, L: d.length }, 4, [d.screwStart - p.open, 0, d.z], [1, 0, 0], {
        name: 'T8 vidalı mil',
        body: 'screw',
        threads: 'leadNut',
      }),
      { part: 'collar', body: 'screw', at: compose(shift, collar), from: [0, 0, 1] },
      K.hubScrew(compose(shift, collar), 4, 'collar', { body: 'screw', from: [0, 0, 1] }),
      { part: 'knob', body: 'screw', at: compose(shift, knob), from: [1, 0, 0], driver: 1 },
      {
        type: 'setScrew',
        p: { m: 3, len: 12 },
        name: 'M3×12 setskur',
        body: 'screw',
        at: compose(shift, knob, move(VISE.knob, 0, 7), K.pointZ([-1, 0, 0])),
        threads: 'knob',
      },
    ];
  },
  motion: (d, p) => ({
    range: [0, ((p.open - 0.5) / VISE.lead) * TAU],
    pose(q) {
      const x = p.open - (q / TAU) * VISE.lead;
      return { jaw: move(x, 0, 0), screw: compose(move(x, 0, d.z), spin([1, 0, 0], -q), move(0, 0, -d.z)) };
    },
  }),
});
/** Upright V groove for round work on a jaw face at x */
const vGroove = (k, x, y, height) =>
  K.extrude(
    k,
    K.polygon(k, [
      [x - 2.5, y],
      [x, y - 2.5],
      [x + 2.5, y],
      [x, y + 2.5],
    ]),
    height,
    0,
    0,
    PLATE + 4,
  );

const HINGE = { r: 5, leaf: 4 };
defineSet({
  id: 'pinHinge',
  name: 'Pimli menteşe',
  topic: TOPIC,
  note: 'Çelik pimli yaprak menteşe, 180° katlanır',
  search: 'menteşe hinge kapak kapı yaprak pim dolap',
  fields: {
    width: size('Genişlik', 60, 40, 120),
    leaf: size('Yaprak boyu', 30, 22, 50),
    pin: choice('Pim çapı', 4, [3, 4, 5]),
    knuckles: choice('Boğum sayısı', 5, [3, 5, 7]),
    gap: gapField,
  },
  plan: p => ({ r: Math.max(HINGE.r, p.pin / 2 + 2.6), step: p.width / p.knuckles }),
  parts: {
    leafA: { name: 'Sabit yaprak', color: COLORS.base, build: (k, d, p) => hingeLeaf(k, d, p, 0) },
    leafB: { name: 'Oynar yaprak', color: COLORS.main, build: (k, d, p) => hingeLeaf(k, d, p, 1) },
  },
  items: (d, p) => [
    { part: 'leafA' },
    { part: 'leafB', body: 'leaf', at: compose(spinZ(180), move(0, 0, -d.r)), driver: 1 },
    K.bar(p.pin, p.width - 1, [-p.width / 2 + 0.5, 0, d.r], [1, 0, 0], { name: `${p.pin} mm menteşe pimi` }),
  ],
  motion: d => ({ range: [0, Math.PI * 0.97], pose: q => ({ leaf: compose(move(0, 0, d.r), spin([1, 0, 0], -q)) }) }),
});
/** Leaf towards +y with its barrel along x. first: which knuckles belong to this leaf */
function hingeLeaf(k, d, p, first) {
  const { r } = d;
  const profile = K.hullOutline(k, [
    K.circle(k, r, 0, r),
    K.polygon(k, [
      [-0.47 * r, 0],
      [r, 0],
      [r, 1],
    ]),
  ]); // own x = y in use
  const parts = [];
  const cuts = [];
  for (let i = 0; i < p.knuckles; i++) {
    const own = i % 2 === first;
    const x0 = -p.width / 2 + i * d.step;
    const play = 0.2;
    // Leaf B is turned by 180 degrees, the pattern is symmetric so the places stay the same
    if (own) parts.push(alongX(k, profile, x0 + play, x0 + d.step - play));
    else cuts.push(alongX(k, K.circle(k, r * 1.11 + 0.4, 0, r), x0 - play, x0 + d.step + play));
  }
  const leaf = K.shift(k, K.box(k, p.width, p.leaf, HINGE.leaf), 0, p.leaf / 2, 0);
  const holes = [-1, 1].flatMap(s => [K.A.countersink(k, 4, HINGE.leaf, s * (p.width / 2 - 8), p.leaf - 8, 0)]);
  const middle = K.A.countersink(k, 4, HINGE.leaf, 0, p.leaf - 8, 0);
  const bore = K.barX(k, p.pin / 2 + (first ? p.gap : 0.08), p.width + 2, 0, 0, r);
  return K.cut(k, K.unite(k, [K.cut(k, leaf, cuts), ...parts]), [...holes, middle, bore]);
}
/** Extrudes an outline drawn in the y-z plane from x0 to x1 */
const alongX = (k, outline, x0, x1) =>
  K.shift(k, k.trash(k.trash(k.M.extrude(outline, x1 - x0)).rotate([90, 0, 90])), x0, 0, 0);

defineSet({
  id: 'liftHinge',
  name: 'Sökülebilir menteşe',
  topic: TOPIC,
  note: 'Kapak yukarı çekilince çıkar; iki yarısı aynı parça',
  search: 'menteşe lift off sökülebilir kaldırılan kapı kapak hinge',
  fields: {
    height: size('Yükseklik', 50, 36, 90),
    leaf: size('Yaprak boyu', 32, 24, 50),
    pin: choice('Pim çapı', 6, [5, 6, 8]),
    gap: gapField,
  },
  plan: p => ({ r: p.pin / 2 + 3.2, pinLength: Math.floor(p.height * 0.7) }),
  parts: {
    leaf: {
      name: 'Yaprak',
      color: COLORS.main,
      build(k, d, p) {
        const { r } = d;
        const barrel = K.uniteOutline(k, [K.circle(k, r), K.rectangle(k, 0, -r, r + 3, 4)]);
        const plate = K.rectangle(k, r + 0.6, -r, p.leaf - r - 0.6, 4);
        const half = p.height / 2 - 0.15;
        const solid = K.unite(k, [K.extrude(k, barrel, half), K.extrude(k, plate, p.height)]);
        const deep = d.pinLength / 2 + 0.3;
        const holes = [p.height * 0.25, p.height * 0.75].map(z => K.barY(k, 2.2, 30, p.leaf - 9, 0, z));
        return K.cut(k, solid, [K.cylinder(k, p.pin / 2 + p.gap / 2, deep + 1, 0, 0, half + 0.15 - deep), ...holes]);
      },
    },
  },
  items: (d, p) => [
    { part: 'leaf', name: 'Alt yaprak' },
    K.bar(p.pin, d.pinLength, [0, 0, p.height / 2 - d.pinLength / 2], [0, 0, 1], { name: `${p.pin} mm menteşe pimi` }),
    {
      part: 'leaf',
      name: 'Üst yaprak',
      body: 'leaf',
      at: compose(move(0, 0, p.height), spinY(180)),
      driver: 1,
      color: COLORS.base,
    },
  ],
  motion: () => ({ range: [0, Math.PI], pose: q => ({ leaf: spin([0, 0, 1], -q) }) }),
});

const CAMLOCK = { ear: 12, r: 8, off: 1.2, axle: 4, bolt: 4, slot: 3, high: 20 };
defineSet({
  id: 'quickRelease',
  name: 'Kam kollu boru kelepçesi',
  topic: TOPIC,
  note: 'Kol yatınca kam cıvatayı çeker, boruyu alet kullanmadan sıkar',
  search: 'hızlı kelepçe kam kol quick release boru direk sele tripod mandal',
  fields: { tube: size('Boru çapı', 25, 16, 40), lever: size('Kol boyu', 52, 40, 70) },
  plan(p) {
    const inside = p.tube / 2 + 0.1;
    const outside = inside + 5;
    const ear = CAMLOCK.slot / 2 + 7; // outer face of the ears, measured along y
    return { inside, outside, ear, bolt: outside + 9 };
  },
  parts: {
    collar: {
      name: 'Kelepçe',
      color: COLORS.base,
      build(k, d) {
        const outline = K.uniteOutline(k, [K.circle(k, d.outside), K.rectangle(k, 0, -d.ear, d.bolt + 9, 2 * d.ear)]);
        const open = K.cutOutline(k, outline, [
          K.circle(k, d.inside),
          K.rectangle(k, 0, -CAMLOCK.slot / 2, 99, CAMLOCK.slot),
        ]);
        return K.cut(k, K.extrude(k, open, CAMLOCK.high), K.barY(k, 2.25, 60, d.bolt, 0, CAMLOCK.high / 2));
      },
    },
    lowerLever: { name: 'Kam kolu alt yarısı', color: COLORS.main, build: (k, d, p) => camHalf(k, p, false) },
    upperLever: { name: 'Kam kolu üst yarısı', color: COLORS.main, build: (k, d, p) => camHalf(k, p, true) },
    axle: {
      name: 'Kam mili',
      color: COLORS.third,
      build: k => K.cut(k, K.cylinder(k, CAMLOCK.axle, CAMLOCK.high), K.barY(k, 1.8, 20, 0, 0, CAMLOCK.high / 2)),
    },
  },
  items(d, p) {
    const axle = d.ear + CAMLOCK.r + CAMLOCK.off + 0.03;
    const length = K.screwLength(d.ear + axle + 3.5);
    return [
      { part: 'collar' },
      K.bar(p.tube, 90, [0, 0, -30], [0, 0, 1], { name: 'Boru ya da direk' }),
      { part: 'axle', body: 'bolt', at: move(0, 0, 0) },
      { part: 'lowerLever', body: 'lever', driver: 1 },
      { part: 'upperLever', body: 'lever', at: compose(move(0, 0, CAMLOCK.high), spinX(180)) },
      ...camScrews(p).map(([x, y]) =>
        K.flatScrew(3, 16, [x, y, CAMLOCK.high], [0, 0, -1], { body: 'lever', threads: 'lowerLever' }),
      ),
      { type: 'washerMetal', p: { m: 4, kind: 'wideFit' }, name: 'M4 geniş pul', body: 'bolt', from: [0, -1, 0] },
      K.headScrew(4, length, [0, 0, 0], [0, 1, 0], { body: 'bolt', threads: 'axle' }),
    ].map(item => placeBolt(item, d, axle, length));
  },
  motion(d) {
    const open = 2.1;
    return {
      range: [0, open],
      pose(q) {
        const axle = d.ear + CAMLOCK.r + CAMLOCK.off * Math.cos(q) + 0.03;
        return { bolt: move(d.bolt, axle, 0), lever: compose(move(d.bolt, axle, 0), spin([0, 0, 1], q)) };
      },
    };
  },
});
function camScrews(p) {
  return [
    [20, 6.2],
    [p.lever - 6, 8.6],
  ];
}
/** Half of the cam lever, split where the bolt passes. The upper half is drawn upside down */
function camHalf(k, p, upper) {
  // Farthest side of the cam points to the ear when the lever is closed
  const cam = K.circle(k, CAMLOCK.r, 0, -CAMLOCK.off);
  const arm = K.uniteOutline(k, [
    K.hullOutline(k, [K.circle(k, 4.5, 0, 3), K.circle(k, 5.4, 14, 5.6)]),
    K.strip(k, [14, 5.6], [p.lever, 9], 5.4, 5),
  ]);
  const half = CAMLOCK.high / 2;
  const outline = K.uniteOutline(k, [cam, arm]);
  const solid = K.extrude(k, upper ? k.trash(outline.mirror([0, 1])) : outline, half);
  // The upper half lies on its outer face, so its countersinks open downwards
  const seat = camScrews(p).map(([x, y]) =>
    upper
      ? K.placed(k, K.A.countersink(k, 3, half, 0, 0, 0), compose(move(x, -y, half), spinX(180)))
      : K.threadHole(k, 3, 20, x, y, 1.5),
  );
  return K.cut(k, solid, [
    K.cylinder(k, CAMLOCK.axle + 0.2, 60, 0, 0, -1),
    K.box(k, 13.4, 60, 9, -1.3, 0, half - 2.5),
    ...seat,
  ]);
}
/** The bolt head and its washer sit on the far ear; both are given from the axle */
function placeBolt(item, d, axle) {
  const seat = -axle - d.ear - 1 - 0.03;
  if (item.type === 'washerMetal')
    return { ...item, at: compose(move(0, seat, CAMLOCK.high / 2), K.pointZ([0, 1, 0])) };
  if (item.type === 'socketScrew')
    return { ...item, at: compose(move(0, seat, CAMLOCK.high / 2), K.pointZ([0, 1, 0]), move(0, 0, -4)) };
  return item;
}

const RAIL = { floor: 3, rise: 5, lean: 2.6, wall: 3.4, play: 0.3 };
defineSet({
  id: 'drawerSlide',
  name: 'Teleskopik çekmece rayı',
  topic: TOPIC,
  note: 'Üç kademeli kırlangıç ray, vidalı durdurucularla',
  search: 'çekmece ray kızak teleskopik kırlangıç drawer slide dovetail',
  fields: { length: size('Ray boyu', 140, 100, 200), gap: size('Hareket boşluğu', 0.3, 0.2, 0.45) },
  plan(p) {
    const travel = Math.round(p.length * 0.6);
    return { travel, inner: 12.5, stop: p.length / 2 - 10, side: 5.6 };
  },
  parts: {
    outer: {
      name: 'Dış ray',
      color: COLORS.base,
      build(k, d, p) {
        const c = railWidths(d, p);
        const profile = K.cutOutline(
          k,
          K.rectangle(k, -c.outside, 0, 2 * c.outside, c.top1),
          K.polygon(k, [
            [-c.low1, RAIL.floor],
            [c.low1, RAIL.floor],
            [c.low1 - c.lean1, c.top1 + 0.01],
            [c.lean1 - c.low1, c.top1 + 0.01],
          ]),
        );
        return K.cut(k, alongX(k, profile, -p.length / 2, p.length / 2), [
          K.threadHole(k, 3, 9, d.stop, -d.side, -1),
          ...[-1, 0, 1].map(s => K.A.countersink(k, 4, RAIL.floor, s * (p.length / 2 - 22), 0, 0)),
        ]);
      },
    },
    middle: {
      name: 'Orta ray',
      color: COLORS.second,
      build(k, d, p) {
        const c = railWidths(d, p);
        const outside = K.polygon(k, [
          [-c.low2, 0],
          [c.low2, 0],
          [c.low2 - c.lean2, c.high2],
          [c.lean2 - c.low2, c.high2],
        ]);
        const inside = K.polygon(k, [
          [-c.low3, RAIL.floor],
          [c.low3, RAIL.floor],
          [c.low3 - c.lean3, c.high2 + 0.01],
          [c.lean3 - c.low3, c.high2 + 0.01],
        ]);
        const solid = alongX(k, K.cutOutline(k, outside, inside), -p.length / 2, p.length / 2);
        return K.cut(k, solid, [
          stopSlot(k, d.stop - d.travel, d.stop, -d.side),
          K.threadHole(k, 3, 9, d.stop - 8, d.side, -1),
        ]);
      },
    },
    inner: {
      name: 'İç ray',
      color: COLORS.main,
      build(k, d, p) {
        const c = railWidths(d, p);
        const profile = K.polygon(k, [
          [-c.low4, 0],
          [c.low4, 0],
          [c.low4 - c.lean4, c.high4],
          [c.lean4 - c.low4, c.high4],
        ]);
        const solid = alongX(k, profile, -p.length / 2, p.length / 2);
        const from = d.stop - 8 - d.travel;
        return K.cut(k, solid, [
          stopSlot(k, from, d.stop - 8, d.side),
          K.extrude(k, K.slotOutline(k, [from, d.side], [d.stop - 8, d.side], 6.6), 20, 0, 0, RAIL.floor - 0.01),
          ...[-1, 1].map(s => K.threadHole(k, 3, 30, s * (p.length / 2 - 4.5), 0, -1)),
        ]);
      },
    },
  },
  items(d) {
    const z1 = RAIL.floor + RAIL.play;
    const z2 = z1 + RAIL.floor + RAIL.play;
    return [
      { part: 'outer' },
      { part: 'middle', body: 'middle', at: move(0, 0, z1) },
      K.flatScrew(3, 6, [d.stop, -d.side, z1 + RAIL.floor - 0.1], [0, 0, -1], {
        threads: 'outer',
        name: 'M3×6 durdurucu',
      }),
      { part: 'inner', body: 'inner', at: move(0, 0, z2), driver: 1 },
      K.flatScrew(3, 6, [d.stop - 8, d.side, z2 + 2.9], [0, 0, -1], {
        body: 'middle',
        threads: 'middle',
        name: 'M3×6 durdurucu',
      }),
    ];
  },
  motion: d => ({
    range: [0, d.travel / 10],
    pose: q => ({ middle: move(q * 10, 0, 0), inner: move(q * 20, 0, 0) }),
  }),
});
/** Half widths of the nested dovetails; every wall leans inwards by the same slope */
function railWidths(d, p) {
  const slope = 0.5;
  const high4 = RAIL.rise + 1;
  const high2 = RAIL.floor + RAIL.play + high4 - 1;
  const top1 = RAIL.floor + RAIL.play + high2 - 1;
  const low4 = d.inner;
  const low3 = low4 + p.gap + slope * RAIL.play;
  const low2 = low3 + RAIL.wall + slope * RAIL.floor;
  const low1 = low2 + p.gap + slope * RAIL.play;
  return {
    high4,
    high2,
    top1,
    low1,
    low2,
    low3,
    low4,
    lean4: slope * high4,
    lean3: slope * (high2 - RAIL.floor),
    lean2: slope * high2,
    lean1: slope * (top1 - RAIL.floor),
    outside: low1 + 4,
  };
}
/** Slot that lets a countersunk stop screw run; the head stays below the floor */
function stopSlot(k, x0, x1, y) {
  const t = RAIL.floor;
  const cone = [x0, x1].map(x => K.cylinder(k, 1.8, 1.8, x, y, t - 1.79, 3.5));
  return K.unite(k, [K.extrude(k, K.slotOutline(k, [x0, y], [x1, y], 3.6), t + 2, 0, 0, -1), K.hullSolid(k, cone)]);
}

const FOOT = { m: 8, pitch: 1.25, nut: 13, high: 6.5, head: 5.3 };
defineSet({
  id: 'adjustableFoot',
  name: 'Ayarlı ayak',
  topic: TOPIC,
  note: 'M8 cıvatayla yüksekliği ayarlanan mobilya ve makine ayağı',
  search: 'ayak ayarlı terazi leveling foot mobilya makine m8 yükseklik',
  fields: { pad: size('Taban çapı', 46, 40, 70), bolt: choice('Cıvata boyu', 50, [40, 50, 60]) },
  plan(p) {
    const plate = 12;
    // Highest position: the bolt end is level with the top of the plate
    const free = p.bolt - plate - 9;
    return { plate, free, cup: 9 };
  },
  parts: {
    plate: {
      name: 'Bağlantı plakası',
      color: COLORS.base,
      build(k, d) {
        const solid = K.roundedBox(k, 60, 40, 6, d.plate);
        return K.cut(k, solid, [
          K.cylinder(k, 4.3, 40, 0, 0, -1),
          K.A.hexPrism(k, FOOT.nut + 0.3, 20, 0, 0, d.plate - FOOT.high - 0.1),
          ...[-22, 22].map(x => K.A.countersink(k, 5, d.plate, x, 0, 0)),
        ]);
      },
    },
    pad: {
      name: 'Taban',
      color: COLORS.main,
      build(k, d, p) {
        const body = K.unite(k, [
          K.cylinder(k, p.pad / 2, 5),
          K.cylinder(k, p.pad / 2, d.cup - 5 + 0.01, 0, 0, 4.99, 17),
        ]);
        return K.cut(k, body, [
          K.A.hexPrism(k, FOOT.nut + 0.25, 20, 0, 0, d.cup - FOOT.head - 0.2),
          ...K.around(3, 13, (x, y) => K.threadHole(k, 3, 20, x, y, 1.2)),
        ]);
      },
    },
    cover: {
      name: 'Taban kapağı',
      color: COLORS.light,
      build: k =>
        K.cut(k, K.cylinder(k, 17, 4), [
          K.cylinder(k, 4.3, 9, 0, 0, -1),
          ...K.around(3, 13, (x, y) => K.A.countersink(k, 3, 4, x, y, 0)),
        ]),
    },
    knob: {
      name: 'Ayar halkası',
      color: COLORS.third,
      build(k) {
        const grips = K.around(12, 16.5, (x, y) => K.circle(k, 2, x, y));
        return K.cut(k, K.extrude(k, K.cutOutline(k, K.circle(k, 15), grips), 8), [
          K.cylinder(k, 4.2, 20, 0, 0, -1),
          K.A.hexPrism(k, FOOT.nut + 0.3, 20, 0, 0, 1.4),
        ]);
      },
    },
  },
  items(d, p) {
    const head = -d.free - 4 - FOOT.head - 0.1; // underside of the bolt head in the highest position
    const padZ = head - (d.cup - FOOT.head - 0.2) - 0.1;
    return [
      { part: 'plate' },
      K.nut(FOOT.m, [0, 0, d.plate - FOOT.high], [0, 0, 1]),
      {
        type: 'hexBolt',
        p: { m: FOOT.m, len: p.bolt },
        name: `M8×${p.bolt} cıvata`,
        body: 'foot',
        at: move(0, 0, head),
        from: [0, 0, -1],
        threads: 'nutMetal',
      },
      { part: 'pad', body: 'foot', at: move(0, 0, padZ), from: [0, 0, -1], driver: 1 },
      { part: 'cover', body: 'foot', at: move(0, 0, padZ + d.cup + 0.1), from: [0, 0, -1] },
      ...K.around(3, 13, (x, y) =>
        K.flatScrew(3, 10, [x, y, padZ + d.cup + 4.1], [0, 0, -1], { body: 'foot', threads: 'pad' }),
      ),
      { part: 'knob', body: 'foot', at: move(0, 0, padZ + d.cup + 4.6), from: [0, 0, -1] },
      K.nut(FOOT.m, [0, 0, padZ + d.cup + 6.1], [0, 0, 1], { body: 'foot', name: 'M8 kontra somun' }),
    ];
  },
  motion(d) {
    const travel = 16;
    return {
      range: [0, (travel / FOOT.pitch) * TAU],
      pose: q => ({ foot: compose(move(0, 0, -(q / TAU) * FOOT.pitch), spin([0, 0, 1], q)) }),
    };
  },
});

const POLE = { outside: 30, bore: 20, pin: 5.8, boss: 36, chamber: 4.6, collar: 4.3, z: 22 };
defineSet({
  id: 'telescopicPole',
  name: 'Yaylı pimli teleskopik boru',
  topic: TOPIC,
  note: 'Topuz çekilince boru kayar, bırakınca pim deliğe oturur',
  search: 'teleskopik boru direk yaylı pim plunger kademe stand ayak',
  fields: { height: size('Boru boyu', 110, 90, 170), pitch: size('Delik aralığı', 15, 12, 25), gap: gapField },
  plan(p) {
    const holes = Math.floor((p.height - 2 * POLE.z) / p.pitch);
    const z = p.height - POLE.z;
    return { holes, z, floor: 19, cover: POLE.boss, stroke: 6.2, spring: 9 };
  },
  parts: {
    outer: {
      name: 'Dış boru',
      color: COLORS.base,
      build(k, d, p) {
        const outline = K.uniteOutline(k, [K.circle(k, POLE.outside / 2), K.rectangle(k, 0, -9, POLE.boss, 18)]);
        const foot = K.roundedBox(k, 60, 50, 6, PLATE, 8, 0);
        const solid = K.unite(k, [K.extrude(k, outline, p.height), foot]);
        const flat = keyedCircle(k, POLE.bore / 2 + p.gap);
        return K.cut(k, solid, [
          K.extrude(k, flat, p.height, 0, 0, 3),
          K.teeX(k, POLE.pin / 2 + p.gap, 40, 20, 0, d.z),
          K.teeX(k, POLE.chamber, 40, d.floor + 20, 0, d.z),
          ...[-1, 1].map(s => K.barX(k, 1.3, 24, POLE.boss, s * 6.6, d.z)),
          ...[
            [-15, 18],
            [-15, -18],
            [31, 18],
            [31, -18],
          ].map(([x, y]) => K.A.countersink(k, 4, PLATE, x, y, 0)),
        ]);
      },
    },
    inner: {
      name: 'İç boru',
      color: COLORS.main,
      build(k, d, p) {
        const solid = K.extrude(k, K.cutOutline(k, keyedCircle(k, POLE.bore / 2), K.circle(k, 4)), p.height);
        return K.cut(
          k,
          solid,
          Array.from({ length: d.holes }, (_, i) => K.teeX(k, POLE.pin / 2 + 0.25, 12, 8, 0, POLE.z - 4 + i * p.pitch)),
        );
      },
    },
    pin: {
      name: 'Çekme pimi',
      color: COLORS.third,
      build(k, d) {
        const kind = d.floor - 6; // the tip reaches 4 mm into the inner tube
        const length = POLE.boss + 4 + d.stroke + 5 - kind;
        const collar = d.floor - kind + 1.5;
        const solid = K.unite(k, [
          K.cylinder(k, POLE.pin / 2, collar),
          K.cylinder(k, POLE.pin / 2, 1.5, 0, 0, collar - 1.5, POLE.collar),
          K.cylinder(k, POLE.collar, 2, 0, 0, collar),
          K.cylinder(k, 2.9, length),
        ]);
        return K.cut(k, solid, K.threadHole(k, 3, 10, 0, 0, length - 9));
      },
    },
    cover: {
      name: 'Yay kapağı',
      color: COLORS.light,
      build: (k, d, p) =>
        K.cut(k, K.extrude(k, K.strip(k, [0, -6.6], [0, 6.6], 4.4), 4), [
          K.cylinder(k, 2.9 + p.gap, 9, 0, 0, -1),
          ...[-6.6, 6.6].map(y => K.A.countersink(k, 3, 4, 0, y, 0)),
        ]),
    },
    knob: {
      name: 'Topuz',
      color: COLORS.dark,
      build: k =>
        K.cut(k, K.cylinder(k, 9, 8), [
          K.cylinder(k, 3, 4, 0, 0, -1),
          K.cylinder(k, 3, 1.5, 0, 0, 2.99, 1.6),
          K.freeHole(k, 3, 0, 0),
          K.cylinder(k, 3.1, 4, 0, 0, 5.4),
        ]),
    },
  },
  items(d) {
    const along = x => frame([x, 0, d.z], [1, 0, 0], [0, 1, 0]);
    const kind = d.floor - 6;
    const end = POLE.boss + 4 + d.stroke + 5;
    return [
      { part: 'outer' },
      { part: 'inner', body: 'inner', from: [0, 0, 1] },
      { part: 'pin', body: 'pin', at: along(kind), from: [1, 0, 0], driver: 1 },
      { ...K.spring(8.2, 0.7, POLE.boss - d.floor - 3.5, 6), body: 'spring', from: [1, 0, 0] },
      { part: 'cover', at: along(POLE.boss), from: [1, 0, 0] },
      ...[-1, 1].map(s => K.flatScrew(3, 12, [POLE.boss + 4, s * 6.6, d.z], [-1, 0, 0], { threads: 'outer' })),
      { part: 'knob', body: 'pin', at: along(end - 3), from: [1, 0, 0] },
      K.buttonScrew(3, 10, [end + 2.4, 0, d.z], [-1, 0, 0], { body: 'pin', threads: 'pin' }),
    ];
  },
  motion(d, p) {
    const steps = Math.min(3, d.holes - 1);
    const first = d.z - (POLE.z - 4) - steps * p.pitch;
    const base = Math.max(first, 3.2);
    const from = Math.round((d.z - (POLE.z - 4) - base) / p.pitch);
    const smooth = u => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
    return {
      range: [0, steps * TAU],
      pose(q) {
        const n = Math.min(Math.floor(q / TAU + 1e-9), steps);
        const u = n === steps ? 0 : q / TAU - n;
        const pull = d.stroke * (u < 0.5 ? smooth(u / 0.25) : smooth((1 - u) / 0.25));
        const up = p.pitch * (n + smooth((u - 0.27) / 0.46));
        const start = d.z - (POLE.z - 4) - from * p.pitch;
        const drawn = POLE.boss - d.floor - 3.5;
        return {
          inner: move(0, 0, start + up),
          pin: move(pull, 0, 0),
          spring: K.springPose([POLE.boss, 0, d.z], [-1, 0, 0], drawn - pull, drawn),
        };
      },
    };
  },
});
/** Round section with one flat, so that the tube cannot turn. Flat towards -x */
function keyedCircle(k, r) {
  return K.meetOutline(k, K.circle(k, r), K.rectangle(k, -r + 2, -r - 1, 3 * r, 2 * r + 2));
}

const WIND = { tower: 70, r: 16 };
defineSet({
  id: 'windTurbine',
  name: 'Savonius rüzgâr çarkı',
  topic: TOPIC,
  note: 'Dikey eksenli, her yönden esen rüzgârla döner. 8 mm mil, iki 608',
  search: 'rüzgar türbini savonius wind turbine çark enerji 608',
  fields: {
    r: size('Çark yarıçapı', 50, 40, 80),
    height: size('Kanat boyu', 90, 60, 140),
    twist: size('Kanat burulması (derece)', 45, 0, 60),
  },
  plan(p) {
    const rotorZ = WIND.tower + 1.5;
    return { rotorZ, rod: rotorZ + p.height + 13 - 8 };
  },
  parts: {
    tower: {
      name: 'Kule',
      color: COLORS.base,
      build(k) {
        const solid = K.unite(k, [
          K.cylinder(k, 46, 6),
          K.cylinder(k, WIND.r, WIND.tower),
          K.cylinder(k, 32, 16, 0, 0, 5.99, WIND.r),
        ]);
        const low = K.unite(k, [K.cylinder(k, 11.1, 8.2, 0, 0, -1), K.cylinder(k, 11.1, 6.1, 0, 0, 7.19, 5)]);
        return K.cut(k, solid, [
          K.cylinder(k, 5, 200, 0, 0, -1),
          low,
          K.cylinder(k, 11.1, 9, 0, 0, WIND.tower - 7.1),
          ...K.around(4, 38, (x, y) => K.A.countersink(k, 4, 6, x, y, 0), Math.PI / 4),
        ]);
      },
    },
    rotor: {
      name: 'Kanatlar',
      color: COLORS.main,
      build(k, d, p) {
        const r = p.r * 0.56; // blade radius; the two half pipes overlap in the middle
        const pipe = s => {
          const ring = K.cutOutline(k, K.circle(k, r, s * (p.r - r), 0), K.circle(k, r - 1.8, s * (p.r - r), 0));
          return K.meetOutline(k, ring, K.rectangle(k, -p.r - 1, s > 0 ? 0 : -p.r, 2 * p.r + 2, p.r));
        };
        const outline = K.uniteOutline(k, [pipe(1), pipe(-1), K.circle(k, K.HUB)]);
        const blades = k.trash(k.M.extrude(outline, p.height, Math.max(1, Math.round(p.twist / 3)), p.twist));
        const holes = rotorScrews(p, r).map(([x, y]) => K.threadHole(k, 3, 12, x, y, p.height - 10));
        const eyes = rotorScrews(p, r).map(([x, y]) => K.cylinder(k, 3.4, 12, x, y, p.height - 12));
        const cones = rotorScrews(p, r).map(([x, y]) => K.cylinder(k, 0.2, 5, x, y, p.height - 16.9, 3.4));
        return K.cut(k, K.unite(k, [K.cylinder(k, p.r, 3), blades, ...eyes, ...cones]), [
          K.barBore(k, 0, 0, -1, 300),
          K.hubScrewHole(k, 9),
          ...holes,
        ]);
      },
    },
    top: {
      name: 'Üst disk',
      color: COLORS.main,
      build: (k, d, p) =>
        K.cut(k, K.cylinder(k, p.r, 3), [
          K.barBore(k),
          ...rotorScrews(p, p.r * 0.56).map(([x, y]) => K.A.countersink(k, 3, 3, x, y, 0)),
        ]),
    },
  },
  items(d, p) {
    return [
      { part: 'tower' },
      K.bearing(608, [0, 0, 0.1], [0, 0, 1], { from: [0, 0, -1] }),
      K.bearing(608, [0, 0, WIND.tower - 7]),
      K.bar(8, d.rod, [0, 0, 1], [0, 0, 1], { body: 'rotor' }),
      { part: 'rotor', body: 'rotor', at: move(0, 0, d.rotorZ), driver: 1 },
      K.hubScrew(move(0, 0, d.rotorZ), 9, 'rotor', { body: 'rotor' }),
      { part: 'top', body: 'rotor', at: move(0, 0, d.rotorZ + p.height) },
      ...rotorScrews(p, p.r * 0.56).map(([x, y]) =>
        K.flatScrew(3, 10, [x, y, d.rotorZ + p.height + 3], [0, 0, -1], { body: 'rotor', threads: 'rotor' }),
      ),
    ];
  },
  motion: () => ({ pose: q => ({ rotor: spin([0, 0, 1], q) }) }),
});
/** Screw eyes on the crown of the blades, turned with the blade twist */
function rotorScrews(p, r) {
  const turn = (p.twist * Math.PI) / 180;
  return [1, -1].map(s => {
    const [x, y] = [s * (p.r - r), s * (r - 0.9)];
    return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
  });
}

const TUNES = {
  scale: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0, 0],
  waltz: [0, 4, 4, 2, 4, 4, 1, 5, 5, 3, 5, 5, 0, 2, 4, 7],
  bells: [7, 4, 5, 2, 3, 0, 3, 5, 7, 4, 5, 2, 0, 3, 4, 7],
};
const BOX = { r: 14, pin: 1.6, tones: 8, pitch: 6, axis: 24 };
defineSet({
  id: 'musicDrum',
  name: 'Müzik kutusu',
  topic: TOPIC,
  note: 'Pimli silindir taraklı dilleri çalar, elle çevrilir. Tarak PETG ile basılmalı',
  search: 'müzik kutusu melodi tarak silindir pim music box oyuncak hediye',
  fields: {
    tune: choice('Melodi', 'scale', [
      ['scale', 'Gam'],
      ['waltz', 'Vals'],
      ['bells', 'Çanlar'],
    ]),
    crank: size('Kol boyu', 20, 16, 24),
    gap: gapField,
  },
  plan() {
    const drum = BOX.tones * BOX.pitch + 12;
    const wall = drum / 2 + 0.6;
    return { drum, wall, crankX: wall + 8.6, rod: 2 * wall + 8 + 21 };
  },
  parts: {
    base: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const plate = K.shift(k, K.roundedBox(k, 2 * d.wall + 16, 96, 5, PLATE), 0, 18, 0);
        const outline = K.hullOutline(k, [K.circle(k, 9, 0, BOX.axis), K.rectangle(k, -14, 0, 28, 1)]);
        const walls = [-d.wall - 8, d.wall].map(x => alongX(k, outline, x, x + 8));
        const post = K.box(k, d.drum, 16, BOX.axis - 1.5, 0, 52);
        return K.cut(k, K.unite(k, [plate, ...walls, post]), [
          K.teeX(k, 4 + p.gap, 200, 0, 0, BOX.axis),
          ...[-20, 0, 20].map(x => K.threadHole(k, 3, 20, x, 56, BOX.axis - 13)),
          ...[-1, 1].map(s => K.A.countersink(k, 4, PLATE, s * (d.wall - 4), 30, 0)),
        ]);
      },
    },
    drum: {
      name: 'Pimli silindir',
      color: COLORS.main,
      build(k, d, p) {
        const pins = TUNES[p.tune].map((tone, i) =>
          K.placed(
            k,
            K.cylinder(k, 1.3, BOX.pin + 1, 0, 0, 0, 0.5),
            frame(
              [...K.polar(BOX.r - 1, (i / 16) * TAU + Math.PI / 32), toneAt(tone, d)],
              [...K.polar(1, (i / 16) * TAU + Math.PI / 32), 0],
              [0, 0, 1],
            ),
          ),
        );
        return K.cut(k, K.unite(k, [K.cylinder(k, BOX.r, d.drum), ...pins]), [
          K.barBore(k),
          K.barX(k, 1.3, BOX.r, BOX.r / 2 + 1, 0, 3),
        ]);
      },
    },
    comb: {
      name: 'Tarak',
      color: COLORS.soft,
      soft: true,
      build(k, d) {
        const plate = K.box(k, d.drum, 16, 1.6, 0, 52);
        const teeth = Array.from({ length: BOX.tones }, (_, i) => {
          const x = toneAt(i, d) - d.drum / 2;
          return K.box(k, 4.6, 46 - BOX.r - 0.8, 1.6, x, (46 + BOX.r + 0.8) / 2);
        });
        // Longer slots towards the low tones
        const cuts = Array.from({ length: BOX.tones + 1 }, (_, i) =>
          K.box(k, 1.4, 11 - i, 9, toneAt(i, d) - d.drum / 2 - BOX.pitch / 2, 44 + (11 - i) / 2, -1),
        );
        return K.cut(k, K.unite(k, [plate, ...teeth]), [...cuts, ...[-20, 0, 20].map(x => K.freeHole(k, 3, x, 56))]);
      },
    },
    crank: { name: 'Çevirme kolu', color: COLORS.third, build: (k, d, p) => K.handCrank(k, p.crank) },
  },
  items(d) {
    const drum = frame([-d.drum / 2, 0, BOX.axis], [1, 0, 0], [0, 0, 1]);
    const crank = frame([d.crankX, 0, BOX.axis], [1, 0, 0], [0, 0, 1]);
    const local = T => compose(move(0, 0, -BOX.axis), T);
    return [
      { part: 'base' },
      { part: 'drum', body: 'drum', at: local(drum) },
      K.bar(8, d.rod, [-d.wall - 8, 0, 0], [1, 0, 0], { body: 'drum' }),
      {
        type: 'setScrew',
        p: { m: 3, len: 10 },
        name: 'M3×10 setskur',
        body: 'drum',
        at: compose(local(drum), move(BOX.r, 0, 3), K.pointZ([-1, 0, 0])),
        threads: 'drum',
      },
      { part: 'crank', body: 'drum', at: local(crank), from: [1, 0, 0], driver: 1 },
      K.hubScrew(local(crank), 9, 'crank', { body: 'drum' }),
      { part: 'comb', at: move(0, 0, BOX.axis - 1.5) },
      ...[-20, 0, 20].map(x => K.buttonScrew(3, 10, [x, 56, BOX.axis + 0.1], [0, 0, -1], { threads: 'base' })),
    ];
  },
  motion: () => ({ pose: q => ({ drum: compose(move(0, 0, BOX.axis), spin([1, 0, 0], q)) }) }),
});
/** Place of a tone along the drum */
const toneAt = (tone, d) => d.drum / 2 + (tone - (BOX.tones - 1) / 2) * BOX.pitch;

const LIFT = { pitch: 15, depth: 6.2, core: 6.3, wall: 2.6 };
defineSet({
  id: 'ballLift',
  name: 'Vidalı bilye asansörü',
  topic: TOPIC,
  note: 'Dönen helis bilyeleri dik kanalda yukarı taşır. Bilye pistleri için',
  search: 'bilye misket asansör helis marble run lift pist oyun',
  fields: { turns: count('Helis turu', 6, 4, 9), ball: size('Bilye çapı', 10, 9, 10), gap: gapField },
  plan(p) {
    const height = LIFT.pitch * p.turns;
    const slope = LIFT.depth / (LIFT.pitch / 2);
    // Ball between the two flanks of the groove
    const at = LIFT.core + (p.ball / 2) * Math.hypot(1, slope) + 0.45;
    const inside = LIFT.core + LIFT.depth + 0.6;
    return {
      height,
      at,
      inside,
      z: PLATE + 1,
      first: PLATE + 1 + LIFT.pitch,
      channel: p.ball / 2 + p.gap + 0.1,
      back: at + p.ball / 2 + 0.4,
      balls: p.turns - 1,
    };
  },
  parts: {
    housing: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const plate = K.roundedBox(k, 64, 56, 6, PLATE, 6, 0);
        const ring = K.circle(k, d.inside + LIFT.wall);
        const box = K.rectangle(k, 0, -d.channel - LIFT.wall, d.back + LIFT.wall, 2 * (d.channel + LIFT.wall));
        const inner = K.uniteOutline(k, [K.circle(k, d.inside), K.rectangle(k, 0, -d.channel, d.back, 2 * d.channel)]);
        const window = K.rectangle(k, 0, -3, 60, 6);
        const tall = d.z + d.height - PLATE;
        const tube = K.extrude(
          k,
          K.cutOutline(k, K.uniteOutline(k, [ring, box]), [inner, window]),
          tall,
          0,
          0,
          PLATE - 0.01,
        );
        // Balls roll in at the foot and out over the lip at the top
        const inlet = K.box(k, 40, 2 * d.channel, LIFT.pitch, d.back + 14, 0, PLATE);
        const outlet = K.box(k, 40, 2 * d.channel, 60, d.back + 14, 0, d.first + (d.balls - 1) * LIFT.pitch - 1);
        return K.cut(k, K.unite(k, [plate, tube]), [
          ...K.motorOpenings(k, PLATE),
          inlet,
          outlet,
          ...[
            [32, 22],
            [32, -22],
          ].map(([x, y]) => K.A.countersink(k, 4, PLATE, x, y, 0)),
        ]);
      },
    },
    screw: {
      name: 'Helis',
      color: COLORS.main,
      build(k, d) {
        const radius = (a, z) => {
          const u = z / LIFT.pitch - a / TAU;
          const groove = Math.abs(2 * (u - Math.floor(u)) - 1); // 0 in the groove, 1 on the crest
          return LIFT.core + LIFT.depth * Math.min(groove, 0.97);
        };
        return K.cut(k, K.helicalSolid(k, radius, d.height), K.shaftBore(k, 5, 20));
      },
    },
  },
  items: (d, p) => [
    { part: 'housing' },
    ...K.motorStack(PLATE, 0, { driver: -1 }),
    { part: 'screw', body: 'screw', at: move(0, 0, d.z) },
    ...Array.from({ length: d.balls }, (_, i) => K.ball(p.ball, [0, 0, 0], { body: `ball${i}` })),
  ],
  motion: d => ({
    pose(q) {
      const pose = { screw: spin([0, 0, 1], -q) };
      for (let i = 0; i < d.balls; i++) {
        const turns = i + q / TAU;
        pose[`ball${i}`] = move(d.at, 0, d.z + LIFT.pitch * (0.5 + turns - Math.floor(turns / d.balls) * d.balls));
      }
      return pose;
    },
  }),
});

const CHAIN = { pitch: 20, high: 15, wall: 2.2, floor: 1.8, stud: 2.4, bend: 34 };
defineSet({
  id: 'dragChain',
  name: 'Kablo zinciri',
  topic: TOPIC,
  note: 'Hareketli makinede kabloyu toplar; baklalar yan duvarı hafif esnetilerek takılır',
  search: 'kablo zinciri drag chain enerji zinciri cnc kablo kanalı bakla',
  fields: {
    links: count('Bakla sayısı', 14, 12, 20),
    inside: size('İç genişlik', 16, 10, 30),
    gap: size('Hareket boşluğu', 0.3, 0.2, 0.45),
  },
  plan(p) {
    const inner = p.inside / 2; // inside face of the front walls
    const middle = inner + CHAIN.wall;
    const outer = middle + p.gap;
    return {
      inner,
      middle,
      outer,
      side: outer + CHAIN.wall,
      travel: (p.links * CHAIN.pitch - Math.PI * CHAIN.bend) * 0.8,
    };
  },
  parts: {
    fixed: {
      name: 'Sabit uç',
      color: COLORS.base,
      build(k, d) {
        const tray = K.box(k, 34, 2 * d.middle, 3, -26, 0);
        const solid = K.unite(k, [tray, ...chainFront(k, d, 0, -36)]);
        return K.cut(
          k,
          solid,
          [-1, 1].map(s => K.freeHole(k, 3, -30, s * d.inner * 0.5)),
        );
      },
    },
    link: {
      name: 'Bakla',
      color: COLORS.dark,
      build(k, d) {
        const floor = K.box(k, CHAIN.pitch - 3, 2 * d.side, CHAIN.floor, CHAIN.pitch / 2 - 3, 0);
        return K.unite(k, [floor, ...chainRear(k, d, 9.4), ...chainFront(k, d, CHAIN.pitch, 6)]);
      },
    },
    moving: {
      name: 'Hareketli uç',
      color: COLORS.main,
      build(k, d) {
        const floor = K.box(k, 38, 2 * d.side, CHAIN.floor, 17.5, 0);
        return K.cut(
          k,
          K.unite(k, [floor, ...chainRear(k, d, 36)]),
          [-1, 1].map(s => K.freeHole(k, 3, 28, s * d.inner * 0.5)),
        );
      },
    },
  },
  items: (d, p) => [
    { part: 'fixed' },
    ...Array.from({ length: p.links }, (_, i) => ({
      part: 'link',
      name: `Bakla ${i + 1}`,
      body: `link${i}`,
      at: move(0, 0, -CHAIN.high / 2),
    })),
    { part: 'moving', body: 'moving', at: move(0, 0, -CHAIN.high / 2), from: [0, 0, 1], driver: 1 },
  ],
  motion(d, p) {
    // The pivots lie on: straight along the table, half circle, straight back
    const path = (s, straight) => {
      const arc = Math.PI * CHAIN.bend;
      if (s < straight) return [s, 0];
      if (s < straight + arc) {
        const a = (s - straight) / CHAIN.bend;
        return [straight + CHAIN.bend * Math.sin(a), CHAIN.bend * (1 - Math.cos(a))];
      }
      return [straight - (s - straight - arc), 2 * CHAIN.bend];
    };
    const low = 12;
    return {
      range: [0, d.travel / 20],
      pose(q) {
        const straight = low + q * 10;
        const points = [[0, 0]];
        let s = 0;
        for (let i = 0; i < p.links; i++) {
          let a = s + CHAIN.pitch * 0.9;
          let b = s + CHAIN.pitch * 1.3;
          for (let j = 0; j < 40; j++) {
            const m = (a + b) / 2;
            const [x, z] = path(m, straight);
            if (Math.hypot(x - points[i][0], z - points[i][1]) < CHAIN.pitch) a = m;
            else b = m;
          }
          s = b;
          points.push(path(s, straight));
        }
        const pose = {};
        const lay = ([x, z], angle) => compose(move(x, 0, z + CHAIN.high / 2), spin([0, 1, 0], -angle));
        for (let i = 0; i < p.links; i++)
          pose[`link${i}`] = lay(
            points[i],
            Math.atan2(points[i + 1][1] - points[i][1], points[i + 1][0] - points[i][0]),
          );
        pose.moving = lay(points[p.links], Math.PI);
        return pose;
      },
    };
  },
});
/** Outer walls round the rear pivot at x = 0 */
function chainRear(k, d, x1) {
  const r = CHAIN.high / 2;
  const outline = K.uniteOutline(k, [
    K.circle(k, r, 0, r),
    K.rectangle(k, 0, 0, x1, CHAIN.high),
    K.rectangle(k, -3, 0, 4, 2),
  ]);
  return [-1, 1].map(s =>
    K.cut(k, chainWall(k, outline, s > 0 ? d.outer : -d.side), K.barY(k, CHAIN.stud + 0.3, 80, 0, 0, r)),
  );
}
/** Inner walls with studs round the front pivot at x */
function chainFront(k, d, x, x0) {
  const r = CHAIN.high / 2;
  const small = r - CHAIN.floor - 0.35;
  const outline = K.uniteOutline(k, [
    K.circle(k, small, x, r),
    K.rectangle(k, x0 + 3, r - small, x - x0 - 3, 2 * small),
    K.rectangle(k, x0, 0, x - 11 - x0 > 1 ? x - 11 - x0 : 1, CHAIN.high),
  ]);
  return [-1, 1].flatMap(s => [
    chainWall(k, outline, s > 0 ? d.inner : -d.middle),
    K.shift(
      k,
      K.turn(k, K.cylinder(k, CHAIN.stud, 1.8, 0, 0, -0.1, CHAIN.stud - 1.2), s > 0 ? -90 : 90, 0, 0),
      x,
      s * d.middle,
      r,
    ),
    // Joins the inner walls to the wider rear walls
    ...(x0 > 0
      ? [K.shift(k, K.box(k, 3.4, d.side - d.inner, CHAIN.high), x0 + 1.7, (s * (d.side + d.inner)) / 2, 0)]
      : []),
  ]);
}
const chainWall = (k, outline, y) =>
  K.shift(k, K.turn(k, K.extrude(k, outline, CHAIN.wall), 90, 0, 0), 0, y + CHAIN.wall, 0);
