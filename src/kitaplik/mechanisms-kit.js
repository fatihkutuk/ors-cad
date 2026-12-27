// Building blocks shared by the mechanism sets: pivots, guides, motor plates and the places of bought parts.
import { RULMAN, metrik, seg } from '../parcalar.js';
import * as A from './arac.js';
import { BOYLAR, HAVSA } from './vida.js';
import { compose, move, pointZ, spin, spinX, spinZ } from '../motion/transform.js';

export const cylinder = A.sil;
export const extrude = A.uz;
export const circle = A.daire;
export const polygon = A.cok;
export const rectangle = A.dik; // lower left corner, width, height
export const uniteOutline = A.topla2;
export const cutOutline = A.fark2;
export const unite = A.U;
export const cut = A.F;
export const shift = A.tas;
export const turn = A.don;
export const roundedBox = A.kutuYd;
export const box = A.kb; // centred in x and y, standing on z
export const around = A.cevre;
export const revolve = A.rev;
export const barX = A.yatX; // cylinder along x, centred
export const barY = A.yatY;
export const TAU = Math.PI * 2;

export const hullOutline = (k, list) => k.cop(k.C.hull(list));
export const hullSolid = (k, list) => k.cop(k.M.hull(list));
export const meet = (k, a, b) => k.cop(a.intersect(b));
export const meetOutline = (k, a, b) => k.cop(a.intersect(b));
/** Bar with round ends */
export const strip = (k, a, b, r, r2 = r) => hullOutline(k, [circle(k, r, ...a), circle(k, r2, ...b)]);
export const polar = (r, angle) => [r * Math.cos(angle), r * Math.sin(angle)];

/** Round bore, or a D bore for motor shafts with a flat (flat towards +y) */
export function shaftBore(k, d, height, z = -1, flat = true) {
  const round = circle(k, d / 2 + 0.12);
  return extrude(k, flat ? meetOutline(k, round, rectangle(k, -d, -d, 2 * d, 1.4 * d + 0.1)) : round, height, 0, 0, z);
}

/** Longest stocked screw that is not longer than the given length */
export function screwLength(longest) {
  const list = BOYLAR.filter(v => v <= longest + 1e-6);
  if (!list.length) throw new Error('Parça vida için ince');
  return list.at(-1);
}

/** Hole that lets a screw cut its own thread in plastic */
export const threadHole = (k, m, depth, x, y, z) => cylinder(k, m / 2 - 0.2, depth, x, y, z);
export const freeHole = (k, m, x, y, z = -1, height = 99) => cylinder(k, m / 2 + 0.2, height, x, y, z);

// --- places of bought parts. direction: where the screw tip points
export const headScrew = (m, length, seat, direction, extra = {}) => ({ type: 'imbusvida', p: { m, boy: length }, name: `M${m}×${length} vida`, at: compose(move(...seat), pointZ(direction), move(0, 0, -m)), from: direction.map(v => -v), ...extra });
export const buttonScrew = (m, length, seat, direction, extra = {}) => ({ type: 'bombevida', p: { m, boy: length }, name: `M${m}×${length} bombe vida`, at: compose(move(...seat), pointZ(direction), move(0, 0, -{ 3: 1.65, 4: 2.2, 5: 2.75 }[m])), from: direction.map(v => -v), ...extra });
/** Countersunk screw whose head is flush with the surface at `top` */
export const flatScrew = (m, length, top, direction, extra = {}) => ({ type: 'havsavida', p: { m, boy: length }, name: `M${m}×${length} havşa vida`, at: compose(move(...top), pointZ(direction), move(0, 0, 0.05)), from: direction.map(v => -v), ...extra });
export const washer = (m, seat, direction = [0, 0, 1], extra = {}) => ({ type: 'metalpul', p: { m, tip: 'genis' }, name: `M${m} geniş pul`, at: compose(move(...seat), pointZ(direction)), from: direction, ...extra });
export const nut = (m, seat, direction = [0, 0, 1], extra = {}, angle = 0) => ({ type: 'metalsomun', p: { m }, name: `M${m} somun`, at: compose(move(...seat), pointZ(direction), spinZ(angle)), from: direction, ...extra });
export const bearing = (tip, seat, direction = [0, 0, 1], extra = {}) => ({ type: 'rulman', p: { tip }, name: `${tip} rulman`, at: compose(move(...seat), pointZ(direction)), from: direction, ...extra });
export const ball = (d, centre, extra = {}) => ({ type: 'steelBall', p: { d }, name: 'Çelik bilye', at: move(centre[0], centre[1], centre[2] - d / 2), ...extra });
/** Bar from a point along a direction */
export function lyingAt(type, p, radius, start, direction, extra = {}) {
  const length = Math.hypot(...direction);
  const [x, y, z] = direction.map(v => v / length);
  let T;
  if (z > 0.9999) T = spin([0, 1, 0], -Math.PI / 2);
  else if (z < -0.9999) T = spin([0, 1, 0], Math.PI / 2);
  else T = compose(spinZ(Math.atan2(y, x) * 180 / Math.PI), spin([0, 1, 0], -Math.asin(z)));
  return { type, p, at: compose(move(...start), T, move(0, 0, -radius)), from: direction, ...extra };
}
export const bar = (d, L, start, direction, extra = {}) => lyingAt('roundBar', { d, L }, d / 2, start, direction, { name: `${String(d).replace('.', ',')} mm mil`, ...extra });

export const MOTOR_LENGTH = 40;
export const MOTOR_HOLES = [[15.5, 15.5], [-15.5, 15.5], [-15.5, -15.5], [15.5, -15.5]];
/** NEMA 17 whose front face is at `face`, shaft along `direction` */
export const nema17 = (face, direction = [0, 0, 1], extra = {}, angle = 0) => ({ type: 'stepmotor', p: { L: MOTOR_LENGTH }, name: 'NEMA 17 motor', at: compose(move(...face), pointZ(direction), spinZ(angle), move(0, 0, -MOTOR_LENGTH)), from: direction.map(v => -v), ...extra });
/** Openings for a NEMA 17 below a plate (z = 0 .. t) */
export const motorOpenings = (k, t, x = 0, y = 0) => [cylinder(k, 11.3, t + 2, x, y, -1), ...MOTOR_HOLES.map(([a, b]) => A.havsa(k, 3, t, x + a, y + b, 0))];
export const motorScrews = (t, x = 0, y = 0) => MOTOR_HOLES.map(([a, b]) => flatScrew(3, screwLength(t + 4), [x + a, y + b, t], [0, 0, -1], { threads: 'stepmotor' }));

/** SG90 or MG996R with the shaft axis at `axis` and the ears resting on z = `ears` seen from above */
export const servo = (tip, spec, place, extra = {}) => ({ type: 'servoMotor', p: { tip }, name: spec.label.split(',')[0] + ' servo', at: place, from: [0, 0, -1], ...extra });

// --- pivot: printed bushing, wide M3 washer and a screw. The link turns freely between shoulder and washer
export const PIVOT = { bush: 4, shoulder: 5.6, shoulderHeight: 0.4, play: 0.3, washer: 0.8, m: 3 };
export const pivotTop = link => PIVOT.shoulderHeight + link + PIVOT.play;
/** Bushing standing on z; link is the thickness of the part that turns on it */
export const pivotPost = (k, x, y, z, link) => unite(k, [cylinder(k, PIVOT.shoulder, PIVOT.shoulderHeight + 0.01, x, y, z - 0.01), cylinder(k, PIVOT.bush, pivotTop(link) + 0.01, x, y, z - 0.01)]);
export const pivotBore = (k, x, y, gap, z = -1, height = 99) => cylinder(k, PIVOT.bush + gap, height, x, y, z);
export const pivotHole = (k, x, y, z, link, below) => threadHole(k, PIVOT.m, pivotTop(link) + below + 0.01, x, y, z - below);
/** Washer and screw of a pivot. below: how deep the screw may go under z */
export function pivotScrew(x, y, z, link, below, threads, extra = {}) {
  const top = z + pivotTop(link);
  return [
    washer(PIVOT.m, [x, y, top], [0, 0, 1], extra),
    buttonScrew(PIVOT.m, screwLength(PIVOT.washer + pivotTop(link) + below - 0.5), [x, y, top + PIVOT.washer], [0, 0, -1], { threads, ...extra }),
  ];
}

// --- straight guide along x: a block with side flanges under two screwed covers
export const GUIDE = { flange: 4, flangeHeight: 3, wall: 8, cover: 3 };
export const guideOutside = (width, gap) => width / 2 + GUIDE.flange + gap + GUIDE.wall;
const guideScrewY = (width, gap) => width / 2 + GUIDE.flange + gap + GUIDE.wall / 2;
const guideWallHeight = gap => GUIDE.flangeHeight + 0.2 + gap;
/** Two walls standing on z from x0 to x1 */
export function guideWalls(k, { x0, x1, y = 0, z, width, gap }) {
  const inner = width / 2 + GUIDE.flange + gap;
  return [-1, 1].map(side => extrude(k, rectangle(k, x0, side > 0 ? y + inner : y - inner - GUIDE.wall, x1 - x0, GUIDE.wall), guideWallHeight(gap) + 0.01, 0, 0, z - 0.01));
}
export const guideScrewSpots = ({ x0, x1, y = 0, width, gap }) => [-1, 1].flatMap(side => [x0 + 6, x1 - 6].map(x => [x, y + side * guideScrewY(width, gap)]));
export const guideHoles = (k, guide, depth) => guideScrewSpots(guide).map(([x, y]) => threadHole(k, 3, guideWallHeight(guide.gap) + depth + 1, x, y, guide.z - depth));
/** Cover for one side, drawn for the +y side with its inner edge on y = 0 */
export const guideCover = (k, { x0, x1, width, gap }) => cut(k, extrude(k, rectangle(k, x0, 0, x1 - x0, guideOutside(width, gap) - width / 2 - gap), GUIDE.cover), [x0 + 6, x1 - 6].map(x => A.havsa(k, 3, GUIDE.cover, x, guideScrewY(width, gap) - width / 2 - gap, 0)));
export function guideCoverItems(part, guide, threads, depth, names = ['Kızak kapağı 1', 'Kızak kapağı 2']) {
  const { y = 0, z, width, gap } = guide;
  const top = z + guideWallHeight(gap);
  const middle = (guide.x0 + guide.x1) / 2;
  return [
    { part, name: names[0], at: move(0, y + width / 2 + gap, top) },
    { part, name: names[1], at: compose(move(middle, y - width / 2 - gap, top), spinZ(180), move(-middle, 0, 0)) },
    ...guideScrewSpots(guide).map(([x, yy]) => flatScrew(3, screwLength(GUIDE.cover + guideWallHeight(gap) + depth - 0.5), [x, yy, top + GUIDE.cover], [0, 0, -1], { threads })),
  ];
}
/** Sliding block centred on x = 0, standing on z = 0, total height given */
export const guideBlock = (k, length, width, height) => unite(k, [box(k, length, width, height), box(k, length, width + 2 * GUIDE.flange, GUIDE.flangeHeight)]);
export const GUIDE_LIFT = 0.2; // block floats this much over the plate

/** Crank arm for a motor shaft with a pivot bushing at radius r */
export function motorCrank(k, { radius, thickness, link, shaft = 5, flat = true, hub = 11, end = 7.5 }) {
  const arm = extrude(k, strip(k, [0, 0], [radius, 0], hub, end), thickness);
  return cut(k, unite(k, [arm, pivotPost(k, radius, 0, thickness, link)]), [shaftBore(k, shaft, thickness + 2, -1, flat), pivotHole(k, radius, 0, thickness, link, thickness - 1)]);
}

/** Flat connecting link with two pivot bores */
export const pivotLink = (k, length, thickness, gap, r = 8) => cut(k, extrude(k, strip(k, [0, 0], [length, 0], r), thickness), [pivotBore(k, 0, 0, gap), pivotBore(k, length, 0, gap)]);

export { A, RULMAN, metrik, seg, compose, move, pointZ, spin, spinX, spinZ, HAVSA };

// --- NEMA 17 below a plate. A spacer keeps the shaft end under the moving links
export const MOTOR_SHAFT = 24;
export const motorSpacer = (k, height) => cut(k, roundedBox(k, 42, 42, 5, height), [cylinder(k, 11.3, height + 2, 0, 0, -1), ...MOTOR_HOLES.map(([x, y]) => freeHole(k, 3, x, y))]);
/** Spacer, motor and screws under a plate of thickness t whose underside is z = 0 */
export function motorStack(t, spacer, { x = 0, y = 0, part = 'spacer', driver = 1 } = {}) {
  return [
    ...(spacer > 0 ? [{ part, at: move(x, y, -spacer), from: [0, 0, -1] }] : []),
    nema17([x, y, -spacer], [0, 0, 1], { driver }),
    ...MOTOR_HOLES.map(([a, b]) => flatScrew(3, screwLength(t + spacer + 4), [x + a, y + b, t], [0, 0, -1], { threads: 'stepmotor' })),
  ];
}
export const SPACER_PART = { name: 'Motor ara parçası', color: '#66737f' };
