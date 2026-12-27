// Linkages and intermittent motion: every set stands on its own plate and is ready to run.
import { COLORS, choice, defineSet, size } from './mechanisms-core.js';
import * as K from './mechanisms-kit.js';
import { createLinkage } from '../motion/linkage.js';
import { genevaAngle as genevaTurn } from '../motion/couplings.js';
import { planar } from '../motion/transform.js';

const { move, compose, spinX, TAU } = K;
const TOPIC = 'linkage';
const gapField = size('Hareket boşluğu', 0.25, 0.15, 0.4);

/** Solver output to placements */
const lift = poses => Object.fromEntries(Object.entries(poses).map(([body, pose]) => [body, planar(pose)]));

/** Crank at the origin, block on the x axis at height `offset` */
export function sliderCrank(radius, rod, offset = 0) {
  const linkage = createLinkage({
    bodies: {
      crank: [0, 0, 0],
      rod: [radius, 0, Math.asin(offset / rod)],
      slider: [radius + Math.sqrt(rod * rod - offset * offset), offset, 0],
    },
    joints: [
      {
        type: 'pin',
        a: 'ground',
        b: 'crank',
        at: [
          [0, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'crank',
        b: 'rod',
        at: [
          [radius, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'rod',
        b: 'slider',
        at: [
          [rod, 0],
          [0, 0],
        ],
      },
      {
        type: 'slide',
        a: 'ground',
        b: 'slider',
        line: [
          [0, offset],
          [1, 0],
        ],
        at: [0, 0],
      },
    ],
    drivers: [{ type: 'turn', body: 'crank' }],
  });
  return linkage.motion(0, TAU, { periodic: true });
}

/** Star wheel with a slot on the +x axis. gap widens the slots and the locking hollows */
function genevaWheelOutline(k, d, p, gap) {
  const slots = K.around(p.slots, 1, (x, y) =>
    K.slotOutline(
      k,
      [x * (p.centre - d.radius), y * (p.centre - d.radius)],
      [x * (d.wheel + 9), y * (d.wheel + 9)],
      2 * (d.pin + gap),
    ),
  );
  const hollows = K.around(p.slots, p.centre, (x, y) => K.circle(k, d.lock + gap, x, y), d.half);
  return K.cutOutline(k, K.circle(k, d.wheel), [...slots, ...hollows]);
}

const PLATE = 5;
const CRANK = 6;
const LINK = 5;
const PLANE = PLATE + 1 + CRANK; // height where the links lie

defineSet({
  id: 'crankSlider',
  name: 'Krank biyel kızak',
  topic: TOPIC,
  note: 'Dönmeyi ileri geri harekete çevirir, NEMA 17 motorlu',
  search: 'krank biyel piston kızak ileri geri motor',
  fields: { stroke: size('Kurs', 36, 16, 44), rod: size('Biyel boyu', 76, 75, 110), gap: gapField },
  plan(p) {
    const radius = p.stroke / 2;
    const block = 36;
    const guide = {
      x0: p.rod - radius - block / 2 - 2,
      x1: p.rod + radius + block / 2 + 2,
      z: PLATE,
      width: 24,
      gap: p.gap,
    };
    return { radius, block, guide, x0: -25, x1: guide.x1 + 3, half: K.guideOutside(24, p.gap) + 1 };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const length = d.x1 - d.x0;
        const middle = (d.x0 + d.x1) / 2;
        const plate = K.unite(k, [
          K.roundedBox(k, length, 2 * d.half, 5, PLATE, middle, 0),
          ...K.guideWalls(k, d.guide),
        ]);
        return K.cut(k, plate, [...K.motorOpenings(k, PLATE), ...K.guideHoles(k, d.guide, 4)]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 12) },
    crank: {
      name: 'Krank',
      color: COLORS.main,
      build: (k, d) => K.motorCrank(k, { radius: d.radius, thickness: CRANK, link: LINK }),
    },
    rod: { name: 'Biyel', color: COLORS.third, build: (k, d, p) => K.pivotLink(k, p.rod, LINK, p.gap) },
    slider: {
      name: 'Kızak',
      color: COLORS.second,
      build(k, d) {
        const height = PLANE - PLATE - K.GUIDE_LIFT;
        const body = K.unite(k, [K.guideBlock(k, d.block, d.guide.width, height), K.pivotPost(k, 0, 0, height, LINK)]);
        return K.cut(k, body, [
          K.pivotHole(k, 0, 0, height, LINK, 5),
          ...[-13, 13].map(x => K.threadHole(k, 3, 9, x, 0, 1.2)),
        ]);
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
  },
  items: (d, p) => [
    { part: 'frame' },
    ...K.motorStack(PLATE, 12),
    { part: 'crank', body: 'crank', at: move(0, 0, PLATE + 1) },
    { part: 'slider', body: 'slider', at: move(0, 0, PLATE + K.GUIDE_LIFT) },
    ...K.guideCoverItems('cover', d.guide, 'frame', 4),
    { part: 'rod', body: 'rod', at: move(0, 0, PLANE + K.PIVOT.shoulderHeight + 0.15) },
    ...K.pivotScrew(d.radius, 0, PLANE, LINK, 5, 'crank', { body: 'crank' }),
    ...K.pivotScrew(0, 0, PLANE, LINK, 5, 'slider', { body: 'slider' }),
  ],
  motion(d, p) {
    const pose = sliderCrank(d.radius, p.rod);
    return { pose: q => lift(pose(q)) };
  },
});

/** Four-bar: crank at the origin, rocker pivot at (ground, 0), joint above the ground line */
export function fourBarBodies(crank, coupler, rocker, ground, start) {
  const pin = K.polar(crank, start);
  const dx = ground - pin[0];
  const dy = -pin[1];
  const reach = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) + Math.acos((coupler ** 2 + reach ** 2 - rocker ** 2) / (2 * coupler * reach));
  const joint = [pin[0] + coupler * Math.cos(angle), pin[1] + coupler * Math.sin(angle)];
  return {
    crank: [0, 0, start],
    coupler: [...pin, angle],
    rocker: [ground, 0, Math.atan2(joint[1], joint[0] - ground)],
  };
}
export function fourBar(crank, coupler, rocker, ground, start = 0) {
  return createLinkage({
    bodies: fourBarBodies(crank, coupler, rocker, ground, start),
    joints: [
      {
        type: 'pin',
        a: 'ground',
        b: 'crank',
        at: [
          [0, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'ground',
        b: 'rocker',
        at: [
          [ground, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'crank',
        b: 'coupler',
        at: [
          [crank, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'coupler',
        b: 'rocker',
        at: [
          [coupler, 0],
          [rocker, 0],
        ],
      },
    ],
    drivers: [{ type: 'turn', body: 'crank' }],
  });
}

defineSet({
  id: 'fourBar',
  name: 'Dört çubuk mekanizması',
  topic: TOPIC,
  note: 'Krank döner, sarkaç kol salınır. NEMA 17 motorlu',
  search: 'dört kol sarkaç krank silecek salınım four bar',
  fields: {
    crank: size('Krank boyu', 14, 10, 16),
    coupler: size('Biyel boyu', 58, 50, 64),
    rocker: size('Sarkaç boyu', 40, 34, 48),
    ground: size('Eksen aralığı', 58, 52, 64),
    gap: gapField,
  },
  plan: p => ({ x1: p.ground + 16 }),
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const outline = K.hullOutline(
          k,
          [
            [-19, -19],
            [-19, 19],
            [19, 19],
            [19, -19],
          ]
            .map(([x, y]) => K.circle(k, 5, x, y))
            .concat(K.circle(k, 15, p.ground, 0)),
        );
        const base = K.unite(k, [
          K.extrude(k, outline, PLATE),
          K.cylinder(k, 7, 0.6, p.ground, 0, PLATE - 0.1),
          K.pivotPost(k, p.ground, 0, PLATE + 0.5, CRANK),
        ]);
        return K.cut(k, base, [...K.motorOpenings(k, PLATE), K.pivotHole(k, p.ground, 0, PLATE + 0.5, CRANK, 4)]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 12) },
    crank: {
      name: 'Krank',
      color: COLORS.main,
      build: (k, d, p) => K.motorCrank(k, { radius: p.crank, thickness: CRANK, link: LINK }),
    },
    coupler: { name: 'Biyel', color: COLORS.third, build: (k, d, p) => K.pivotLink(k, p.coupler, LINK, p.gap) },
    rocker: {
      name: 'Sarkaç kol',
      color: COLORS.second,
      build(k, d, p) {
        // The tail behind the pivot carries the load, two M3 holes
        const arm = K.uniteOutline(k, [K.strip(k, [0, 0], [p.rocker, 0], 9, 7.5), K.strip(k, [0, 0], [-24, 0], 9, 6)]);
        const solid = K.unite(k, [K.extrude(k, arm, CRANK), K.pivotPost(k, p.rocker, 0, CRANK, LINK)]);
        return K.cut(k, solid, [
          K.pivotBore(k, 0, 0, p.gap),
          K.pivotHole(k, p.rocker, 0, CRANK, LINK, 5),
          K.freeHole(k, 3, -16, 0),
          K.freeHole(k, 3, -24, 0),
        ]);
      },
    },
  },
  items: (d, p) => [
    { part: 'frame' },
    ...K.motorStack(PLATE, 12),
    { part: 'crank', body: 'crank', at: move(0, 0, PLATE + 1) },
    { part: 'rocker', body: 'rocker', at: move(0, 0, PLATE + 1) },
    ...K.pivotScrew(p.ground, 0, PLATE + 0.5, CRANK, 4, 'frame'),
    { part: 'coupler', body: 'coupler', at: move(0, 0, PLANE + 0.55) },
    ...K.pivotScrew(p.crank, 0, PLANE, LINK, 5, 'crank', { body: 'crank' }),
    ...K.pivotScrew(p.rocker, 0, PLANE, LINK, 5, 'rocker', { body: 'rocker' }),
  ],
  motion(d, p) {
    const pose = fourBar(p.crank, p.coupler, p.rocker, p.ground).motion(0, TAU, { periodic: true });
    return { pose: q => lift(pose(q)) };
  },
});

defineSet({
  id: 'scotchYoke',
  name: 'İskoç krankı',
  topic: TOPIC,
  note: 'Tam sinüs hareketli kızak, rulmanlı pim',
  search: 'scotch yoke boyunduruk sinüs kızak krank',
  fields: { stroke: size('Kurs', 36, 16, 44), gap: gapField },
  plan(p) {
    const radius = p.stroke / 2;
    const reach = 2 * radius + 32;
    const guide = { x0: reach - radius - 18 - 2, x1: reach + radius + 18 + 2, z: PLATE, width: 24, gap: p.gap };
    return {
      radius,
      reach,
      guide,
      half: Math.max(K.guideOutside(24, p.gap) + 1, radius + 18),
      top: PLANE + 0.7,
      slot: 10 + 2 * p.gap,
    };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const plate = K.unite(k, [
          K.roundedBox(k, d.guide.x1 + 28, 2 * d.half, 5, PLATE, (d.guide.x1 - 22) / 2, 0),
          ...K.guideWalls(k, d.guide),
        ]);
        return K.cut(k, plate, [...K.motorOpenings(k, PLATE), ...K.guideHoles(k, d.guide, 4)]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 12) },
    crank: {
      name: 'Krank',
      color: COLORS.main,
      build(k, d) {
        const arm = K.extrude(k, K.strip(k, [0, 0], [d.radius, 0], 11, 7), CRANK);
        return K.cut(k, K.unite(k, [arm, K.rollerSeat(k, d.radius, 0, CRANK, 1)]), [
          K.shaftBore(k, 5, CRANK + 2),
          K.threadHole(k, 3, 9, d.radius, 0, 1),
        ]);
      },
    },
    yoke: {
      name: 'Boyunduruk',
      color: COLORS.third,
      build(k, d) {
        const h = d.radius + 5;
        const outline = K.uniteOutline(k, [
          K.strip(k, [0, -h], [0, h], d.slot / 2 + 6),
          K.strip(k, [0, 0], [d.reach + 13, 0], 9),
        ]);
        const plate = K.extrude(
          k,
          K.cutOutline(k, outline, K.slotOutline(k, [0, -d.radius - 0.5], [0, d.radius + 0.5], d.slot)),
          5,
        );
        return K.cut(
          k,
          plate,
          [-11, 11].map(x => K.A.countersink(k, 3, 5, d.reach + x, 0, 0)),
        );
      },
    },
    slider: {
      name: 'Kızak',
      color: COLORS.second,
      build(k, d) {
        const height = d.top - PLATE - K.GUIDE_LIFT;
        return K.cut(k, K.guideBlock(k, 36, 24, height), K.blockHoles(k, height, [-11, 11]));
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
  },
  items: d => [
    { part: 'frame' },
    ...K.motorStack(PLATE, 12),
    { part: 'crank', body: 'crank', at: move(0, 0, PLATE + 1) },
    ...K.rollerItems(d.radius, 0, PLANE, 1, 5, 'crank', { body: 'crank' }),
    { part: 'slider', body: 'yoke', at: move(d.reach, 0, PLATE + K.GUIDE_LIFT) },
    ...K.guideCoverItems('cover', d.guide, 'frame', 4),
    { part: 'yoke', body: 'yoke', at: move(0, 0, d.top) },
    ...[-11, 11].map(x =>
      K.flatScrew(3, 10, [d.reach + x, 0, d.top + 5], [0, 0, -1], { threads: 'slider', body: 'yoke' }),
    ),
  ],
  motion(d) {
    const linkage = createLinkage({
      bodies: { crank: [0, 0, 0], yoke: [d.radius, 0, 0] },
      joints: [
        {
          type: 'pin',
          a: 'ground',
          b: 'crank',
          at: [
            [0, 0],
            [0, 0],
          ],
        },
        {
          type: 'slide',
          a: 'ground',
          b: 'yoke',
          line: [
            [0, 0],
            [1, 0],
          ],
          at: [0, 0],
        },
        {
          type: 'slot',
          a: 'yoke',
          b: 'crank',
          line: [
            [0, 0],
            [0, 1],
          ],
          at: [d.radius, 0],
        },
      ],
      drivers: [{ type: 'turn', body: 'crank' }],
    });
    const pose = linkage.motion(0, TAU, { periodic: true });
    return { pose: q => lift(pose(q)) };
  },
});

defineSet({
  id: 'genevaDrive',
  name: 'Malta haçı (adımlı dönüş)',
  topic: TOPIC,
  note: 'Motor sürekli döner, tabla durak durak ilerler',
  search: 'geneva cenevre malta haçı adımlı indeks durak döner tabla',
  fields: { slots: choice('Durak sayısı', 6, [4, 5, 6, 8]), centre: size('Eksen aralığı', 46, 40, 56), gap: gapField },
  plan(p) {
    const half = Math.PI / p.slots;
    const radius = p.centre * Math.sin(half);
    const wheel = p.centre * Math.cos(half);
    return { half, radius, wheel, pin: 3, lock: radius - 6, wheelZ: PLATE + 1, thick: 8 };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d, p) {
        const outline = K.hullOutline(
          k,
          [
            [-17, -17],
            [-17, 17],
            [17, 17],
            [17, -17],
          ]
            .map(([x, y]) => K.circle(k, 5, x, y))
            .concat(K.circle(k, Math.max(16, d.wheel * 0.7), p.centre, 0)),
        );
        const base = K.unite(k, [
          K.extrude(k, outline, PLATE),
          K.cylinder(k, 7, 0.6, p.centre, 0, PLATE - 0.1),
          K.pivotPost(k, p.centre, 0, PLATE + 0.5, d.thick - 3.2),
        ]);
        return K.cut(k, base, [
          ...K.motorOpenings(k, PLATE),
          K.pivotHole(k, p.centre, 0, PLATE + 0.5, d.thick - 3.2, 4),
        ]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 5) },
    wheel: {
      name: 'Malta haçı',
      color: COLORS.second,
      build(k, d, p) {
        const outline = genevaWheelOutline(k, d, p, p.gap);
        const marks = K.around(p.slots, 9.2, (x, y) => K.threadHole(k, 3, 9, x, y, 2), d.half);
        return K.cut(k, K.extrude(k, outline, d.thick), [
          K.pivotBore(k, 0, 0, p.gap),
          K.cylinder(k, 5.4, 9, 0, 0, d.thick - 3.2),
          ...(p.centre - d.radius > 16 ? marks : []),
        ]);
      },
    },
    driver: {
      name: 'Döndüren kol',
      color: COLORS.main,
      build(k, d, p) {
        // Printed upside down: the arm lies on the table, lock and pin stand on it
        const engage = Math.PI / 2 - d.half;
        const wheel = genevaWheelOutline(k, d, p, 0);
        const grown = k.trash(wheel.offset(0.35, 'Round', 2, 24));
        const passes = Array.from({ length: 33 }, (_, i) => {
          const a = (i / 16 - 1) * engage;
          // The wheel seen from the arm that has turned by a, mirrored because the part is upside down
          const turned = k.trash(grown.rotate(((genevaTurn(a, p.slots) + Math.PI) * 180) / Math.PI));
          return k.trash(k.trash(k.trash(turned.translate([p.centre, 0])).rotate((-a * 180) / Math.PI)).mirror([0, 1]));
        });
        const lock = K.uniteOutline(k, [
          K.cutOutline(k, K.circle(k, d.lock), passes),
          K.circle(k, p.slots > 6 ? 3.9 : 5.2),
        ]);
        const arm = K.extrude(k, K.strip(k, [0, 0], [d.radius, 0], Math.max(9, d.lock + 0.5), 6), 5);
        const solid = K.unite(k, [
          arm,
          K.extrude(k, lock, d.thick + 0.6, 0, 0, 4.99),
          K.cylinder(k, d.pin, d.thick - 0.4, d.radius, 0, 4.99),
        ]);
        return K.cut(k, solid, [k.trash(K.shaftBore(k, 5, 30).mirror([0, 1, 0]))]);
      },
    },
  },
  items: (d, p) => [
    { part: 'frame' },
    ...K.motorStack(PLATE, 5),
    { part: 'wheel', body: 'wheel', at: move(0, 0, d.wheelZ) },
    ...K.pivotScrew(p.centre, 0, PLATE + 0.5, d.thick - 3.2, 4, 'frame'),
    { part: 'driver', body: 'arm', at: compose(move(0, 0, d.wheelZ + d.thick + 0.7 + 5), spinX(180)) },
  ],
  motion(d, p) {
    return {
      cycles: p.slots,
      pose: q => ({ arm: planar([0, 0, q]), wheel: planar([p.centre, 0, Math.PI + genevaTurn(q, p.slots)]) }),
    };
  },
});

defineSet({
  id: 'quickReturn',
  name: 'Çabuk dönüşlü kol',
  topic: TOPIC,
  note: 'Vargel düzeni: yavaş iş, hızlı geri dönüş',
  search: 'whitworth vargel planya çabuk dönüş yarıklı kol quick return',
  fields: { crank: size('Krank boyu', 13, 8, 14), gap: gapField },
  plan(p) {
    const low = 48;
    const high = 46;
    const swing = Math.asin(p.crank / low);
    const stroke = 2 * (low + high) * Math.tan(swing);
    const travel = stroke / 2;
    const guide = { x0: -travel - 20, x1: travel + 20, y: high, z: PLATE, width: 20, gap: p.gap };
    const longest = (low + high) / Math.cos(swing);
    return { low, high, swing, stroke, travel, guide, longest, slot: 10 + 2 * p.gap, half: Math.max(travel + 22, 34) };
  },
  parts: {
    frame: {
      name: 'Gövde',
      color: COLORS.base,
      build(k, d) {
        const outline = K.hullOutline(k, [
          K.circle(k, 12, 0, -d.low),
          ...[-1, 1].flatMap(s => [
            K.circle(k, 5, s * (d.half - 5), d.high + 19),
            K.circle(k, 5, s * (d.half - 5), d.high - 19),
          ]),
        ]);
        const column = [
          K.cylinder(k, 7.5, PLANE - PLATE + 0.6, 0, -d.low, PLATE - 0.1),
          K.pivotPost(k, 0, -d.low, PLANE + 0.5, LINK),
        ];
        const solid = K.unite(k, [K.extrude(k, outline, PLATE), ...column, ...K.guideWalls(k, d.guide)]);
        return K.cut(k, solid, [
          ...K.motorOpenings(k, PLATE),
          ...K.guideHoles(k, d.guide, 4),
          K.pivotHole(k, 0, -d.low, PLANE + 0.5, LINK, 8),
        ]);
      },
    },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 12) },
    crank: {
      name: 'Krank',
      color: COLORS.main,
      build(k, d, p) {
        const arm = K.extrude(k, K.strip(k, [0, 0], [0, p.crank], 11, 7), CRANK);
        return K.cut(k, K.unite(k, [arm, K.rollerSeat(k, 0, p.crank, CRANK, 1.2)]), [
          K.shaftBore(k, 5, CRANK + 2),
          K.threadHole(k, 3, 9, 0, p.crank, 1),
        ]);
      },
    },
    lever: {
      name: 'Yarıklı kol',
      color: COLORS.third,
      build(k, d, p) {
        const outline = K.strip(k, [0, 0], [0, d.longest + 3], 10, d.slot / 2 + 5);
        const slot = K.slotOutline(k, [0, d.low - p.crank - 0.6], [0, d.longest + 0.6], d.slot);
        return K.cut(k, K.extrude(k, K.cutOutline(k, outline, slot), LINK), K.pivotBore(k, 0, 0, p.gap));
      },
    },
    ram: {
      name: 'Kızak',
      color: COLORS.second,
      build(k) {
        const height = PLANE - PLATE - K.GUIDE_LIFT;
        const solid = K.unite(k, [K.guideBlock(k, 36, 20, height), K.rollerSeat(k, 0, 0, height, 1.2)]);
        return K.cut(k, solid, [K.threadHole(k, 3, 9, 0, 0, 1.2), ...K.blockHoles(k, height, [-13, 13])]);
      },
    },
    cover: { name: 'Kızak kapağı', color: COLORS.light, build: (k, d) => K.guideCover(k, d.guide) },
  },
  items: (d, p) => [
    { part: 'frame' },
    ...K.motorStack(PLATE, 12),
    { part: 'crank', body: 'crank', at: move(0, 0, PLATE + 1) },
    { part: 'ram', body: 'ram', at: move(0, 0, PLATE + K.GUIDE_LIFT) },
    ...K.guideCoverItems('cover', d.guide, 'frame', 4),
    { part: 'lever', body: 'lever', at: move(0, 0, PLANE + 1.1) },
    ...K.pivotScrew(0, -d.low, PLANE + 0.5, LINK, 8, 'frame'),
    ...K.rollerItems(0, p.crank, PLANE, 1.2, 5, 'crank', { body: 'crank' }),
    ...K.rollerItems(0, 0, PLANE, 1.2, 5, 'ram', { body: 'ram' }),
  ],
  motion(d, p) {
    const linkage = createLinkage({
      bodies: { crank: [0, 0, 0], lever: [0, -d.low, 0], ram: [0, d.high, 0] },
      joints: [
        {
          type: 'pin',
          a: 'ground',
          b: 'crank',
          at: [
            [0, 0],
            [0, 0],
          ],
        },
        {
          type: 'pin',
          a: 'ground',
          b: 'lever',
          at: [
            [0, -d.low],
            [0, 0],
          ],
        },
        {
          type: 'slot',
          a: 'lever',
          b: 'crank',
          line: [
            [0, 0],
            [0, 1],
          ],
          at: [0, p.crank],
        },
        {
          type: 'slide',
          a: 'ground',
          b: 'ram',
          line: [
            [0, d.high],
            [1, 0],
          ],
          at: [0, 0],
        },
        {
          type: 'slot',
          a: 'lever',
          b: 'ram',
          line: [
            [0, 0],
            [0, 1],
          ],
          at: [0, 0],
        },
      ],
      drivers: [{ type: 'turn', body: 'crank' }],
    });
    const pose = linkage.motion(0, TAU, { periodic: true });
    return { pose: q => lift(pose(q)) };
  },
});
