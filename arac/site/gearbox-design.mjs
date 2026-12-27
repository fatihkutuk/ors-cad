// The gearbox on the front page, described as a normal Örs document (ready parts, holes, groups).
import { GEARBOX, RING_PHASE, gearboxPose } from '../../tanitim/scripts/gearbox-kinematics.js';

const DEGREES = 180 / Math.PI;
const PIN_RADIUS = 15;
const BOLT_RADIUS = 29;
const COLORS = {
  housing: '#c3ccd4', motor: '#39444f', metal: '#a3abb5', sun: '#c8501e', planet: '#4b86a6', carrier: '#c9a24b',
};

let nextId = 0;
function node(kind, name, position, sizes = {}, extra = {}) {
  nextId += 1;
  return { id: `r${nextId}`, tur: kind, ad: name, kon: position, don: [0, 0, 0], renk: COLORS.housing, p: sizes, ...extra };
}
const cutter = (kind, name, position, sizes) => node(kind, name, position, sizes, { islem: 'delik' });
const group = (name, position, children, color, extra = {}) => ({ ...node('grup', name, position, {}, extra), renk: color, cocuk: children });

function polar(radius, degrees) {
  const angle = degrees / DEGREES;
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}
const BOLT_ANGLES = [45, 135, 225, 315];
const boltHoles = (diameter, z, height) => BOLT_ANGLES.map((angle, i) => cutter('silindir', `Cıvata deliği ${i + 1}`, [...polar(BOLT_RADIUS, angle), z], { d: diameter, z: height }));

function motorFlange() {
  const motorHoles = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], i) => [
    cutter('silindir', `Motor deliği ${i + 1}`, [sx * 15.5, sy * 15.5, -1], { d: 3.4, z: 8 }),
    cutter('koni', `Havşa ${i + 1}`, [sx * 15.5, sy * 15.5, 3.2], { d1: 3.4, d2: 7, z: 1.82 }),
  ]);
  return group('Motor flanşı', [0, 0, 40], [
    node('silindir', 'Flanş', [0, 0, 0], { d: 66, z: 5, pah: .8 }),
    cutter('silindir', 'Göbek yuvası', [0, 0, -1], { d: 22.4, z: 8 }),
    ...motorHoles,
    ...boltHoles(3.4, -1, 8),
  ], COLORS.housing);
}

function ringHousing() {
  const ring = node('icdisli', 'İç dişli', [0, 0, 0], { mod: GEARBOX.module, z: GEARBOX.ringTeeth, h: 30, et: 7.75 }, { don: [0, 0, RING_PHASE * DEGREES] });
  return group('Çember gövde', [0, 0, 45], [ring, ...boltHoles(3.4, -1, 32)], COLORS.housing);
}

function frontCover() {
  return group('Ön kapak', [0, 0, 75], [
    node('silindir', 'Kapak', [0, 0, 0], { d: 66, z: 8, pah: 1 }),
    node('silindir', 'Göbek', [0, 0, 0], { d: 31, z: 13, pah: 1 }),
    cutter('silindir', 'Rulman yuvası', [0, 0, -.01], { d: 22.2, z: 10.11 }),
    cutter('silindir', 'Mil geçişi', [0, 0, -1], { d: 13, z: 20 }),
    ...boltHoles(3.4, -1, 12),
    ...BOLT_ANGLES.map((angle, i) => cutter('silindir', `Baş yuvası ${i + 1}`, [...polar(BOLT_RADIUS, angle), 5.5], { d: 6.2, z: 4 })),
  ], COLORS.housing);
}

const pins = (z, height) => [0, 120, 240].map((angle, i) => node('silindir', `Pim ${i + 1}`, [...polar(PIN_RADIUS, angle), z], { d: 4.9, z: height }));

/** Three armed spider: the arms carry the pins and leave the gears in sight. */
const spider = (hubDiameter, height) => [
  node('silindir', 'Göbek', [0, 0, 0], { d: hubDiameter, z: height, pah: .4 }),
  ...[0, 120, 240].flatMap((angle, i) => [
    node('kutu', `Kol ${i + 1}`, [...polar(PIN_RADIUS / 2, angle), 0], { x: PIN_RADIUS, y: 7, z: height, r: 0 }, { don: [0, 0, angle] }),
    node('silindir', `Kol ucu ${i + 1}`, [...polar(PIN_RADIUS, angle), 0], { d: 10, z: height, pah: .4 }),
  ]),
];

function firstCarrier() {
  return group('1. kademe taşıyıcı', [0, 0, 54.6], [
    ...spider(15, 3),
    node('disli', '2. güneş dişli', [0, 0, 2.99], { mod: GEARBOX.module, z: GEARBOX.sunTeeth, h: 8.6, mil: 0 }),
    ...pins(-8.1, 8.2),
    cutter('silindir', 'Mil boşluğu', [0, 0, -1], { d: 5.6, z: 11 }),
  ], COLORS.carrier);
}

function secondCarrier() {
  return group('2. kademe taşıyıcı', [0, 0, 66.8], [
    ...spider(16, 3.5),
    node('silindir', 'Omuz', [0, 0, 3], { d: 11, z: 8.2 }),
    node('silindir', 'Çıkış mili', [0, 0, 3], { d: 7.95, z: 33, pah: .8 }),
    ...pins(-8.1, 8.2),
    cutter('kutu', 'Mil düzlüğü', [0, 8.2, 24], { x: 20, y: 10, z: 30, r: 0 }),
  ], COLORS.carrier);
}

/** Every body of the gearbox at motor angle zero. `part` tells the page which moving group a body belongs to. */
export function gearboxBodies() {
  nextId = 0;
  const pose = gearboxPose(0);
  const planets = [pose.first, pose.second].flatMap((stage, stageIndex) => stage.planets.map((planet, i) => ({
    part: 'planet',
    stage: stageIndex,
    node: node('disli', `${stageIndex + 1}. kademe gezegen ${i + 1}`, [planet.x, planet.y, GEARBOX.stageHeights[stageIndex]], { mod: GEARBOX.module, z: GEARBOX.planetTeeth, h: 8, mil: 5.3 }, { don: [0, 0, planet.angle * DEGREES], renk: COLORS.planet }),
  })));
  const bolts = BOLT_ANGLES.map((angle, i) => ({ part: 'bolt', angle, node: node('imbusvida', `M3×40 vida ${i + 1}`, [...polar(BOLT_RADIUS, angle), 83.5], { m: 3, boy: 40 }, { don: [180, 0, 0], renk: COLORS.metal, metal: true }) }));
  const motorScrews = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sy], i) => ({ part: 'motorScrew', node: node('havsavida', `M3×8 vida ${i + 1}`, [sx * 15.5, sy * 15.5, 44.9], { m: 3, boy: 8 }, { don: [180, 0, 0], renk: COLORS.metal, metal: true }) }));
  return [
    { part: 'motor', node: node('stepmotor', 'NEMA 17 motor', [0, 0, 0], {}, { renk: COLORS.metal, metal: true }) },
    { part: 'housing', node: motorFlange() },
    { part: 'housing', node: ringHousing() },
    { part: 'housing', node: frontCover() },
    { part: 'sun', node: node('disli', '1. güneş dişli', [0, 0, GEARBOX.stageHeights[0]], { mod: GEARBOX.module, z: GEARBOX.sunTeeth, h: 8, mil: 5.05 }, { renk: COLORS.sun }) },
    { part: 'firstCarrier', node: firstCarrier() },
    { part: 'secondCarrier', node: secondCarrier() },
    { part: 'bearing', node: node('rulman', '608 rulman', [0, 0, 78], { tip: '608' }, { renk: COLORS.metal, metal: true }) },
    ...planets, ...bolts, ...motorScrews,
  ];
}

export const gearboxDocument = () => ({ ad: 'Planet redüktör 25:1', dugum: gearboxBodies().map(body => body.node), deg: [] });
