// Linkages and intermittent motion: every set stands on its own plate and is ready to run.
import { COLORS, SETS, choice, count, defineSet, fail, size } from './mechanisms-core.js';
import * as K from './mechanisms-kit.js';
import { createLinkage } from '../motion/linkage.js';
import { planar } from '../motion/transform.js';

const { move, compose, spinZ, spinX, TAU } = K;
const TOPIC = 'linkage';
const gapField = size('Hareket boşluğu', 0.25, 0.15, 0.4);

/** Solver output to placements */
const lift = poses => Object.fromEntries(Object.entries(poses).map(([body, pose]) => [body, planar(pose)]));

/** Crank at the origin, block on the x axis at height `offset` */
export function sliderCrank(radius, rod, offset = 0) {
  const linkage = createLinkage({
    bodies: { crank: [0, 0, 0], rod: [radius, 0, Math.asin(offset / rod)], slider: [radius + Math.sqrt(rod * rod - offset * offset), offset, 0] },
    joints: [
      { type: 'pin', a: 'ground', b: 'crank', at: [[0, 0], [0, 0]] },
      { type: 'pin', a: 'crank', b: 'rod', at: [[radius, 0], [0, 0]] },
      { type: 'pin', a: 'rod', b: 'slider', at: [[rod, 0], [0, 0]] },
      { type: 'slide', a: 'ground', b: 'slider', line: [[0, offset], [1, 0]], at: [0, 0] },
    ],
    drivers: [{ type: 'turn', body: 'crank' }],
  });
  return linkage.motion(0, TAU, { periodic: true });
}

const PLATE = 5;
const CRANK = 6;
const LINK = 5;
const PLANE = PLATE + 1 + CRANK; // height where the links lie

defineSet({
  id: 'crankSlider', name: 'Krank biyel kızak', topic: TOPIC, note: 'Dönmeyi ileri geri harekete çevirir, NEMA 17 motorlu', search: 'krank biyel piston kızak ileri geri motor',
  fields: { stroke: size('Kurs', 36, 16, 44), rod: size('Biyel boyu', 76, 75, 110), gap: gapField },
  plan(p) {
    const radius = p.stroke / 2;
    const block = 36;
    const guide = { x0: p.rod - radius - block / 2 - 2, x1: p.rod + radius + block / 2 + 2, z: PLATE, width: 24, gap: p.gap };
    return { radius, block, guide, x0: -25, x1: guide.x1 + 3, half: K.guideOutside(24, p.gap) + 1 };
  },
  parts: {
    frame: { name: 'Gövde', color: COLORS.base, build(k, d) {
      const length = d.x1 - d.x0;
      const middle = (d.x0 + d.x1) / 2;
      const plate = K.unite(k, [K.roundedBox(k, length, 2 * d.half, 5, PLATE, middle, 0), ...K.guideWalls(k, d.guide)]);
      const corners = [[d.x0 + 5, d.half - 5], [d.x0 + 5, 5 - d.half]].map(([x, y]) => K.freeHole(k, 4, x, y + Math.sign(y) * 0));
      return K.cut(k, plate, [...K.motorOpenings(k, PLATE), ...K.guideHoles(k, d.guide, 4), ...corners.slice(2)]);
    } },
    spacer: { ...K.SPACER_PART, build: k => K.motorSpacer(k, 12) },
    crank: { name: 'Krank', color: COLORS.main, build: (k, d) => K.motorCrank(k, { radius: d.radius, thickness: CRANK, link: LINK }) },
    rod: { name: 'Biyel', color: COLORS.third, build: (k, d, p) => K.pivotLink(k, p.rod, LINK, p.gap) },
    slider: { name: 'Kızak', color: COLORS.second, build(k, d) {
      const height = PLANE - PLATE - K.GUIDE_LIFT;
      const body = K.unite(k, [K.guideBlock(k, d.block, d.guide.width, height), K.pivotPost(k, 0, 0, height, LINK)]);
      return K.cut(k, body, [K.pivotHole(k, 0, 0, height, LINK, 5), ...[-13, 13].map(x => K.threadHole(k, 3, 9, x, 0, 1.2))]);
    } },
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
