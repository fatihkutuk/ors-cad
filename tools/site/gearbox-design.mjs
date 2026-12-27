// The gearbox on the front page, described as a normal Örs document (ready parts, holes, groups).
import { GEARBOX, RING_PHASE, gearboxPose } from '../../site/scripts/gearbox-kinematics.js';

const DEGREES = 180 / Math.PI;
const PIN_RADIUS = 15;
const BOLT_RADIUS = 29;
const COLORS = {
  housing: '#c3ccd4',
  motor: '#39444f',
  metal: '#a3abb5',
  sun: '#c8501e',
  planetarySet: '#4b86a6',
  carrier: '#c9a24b',
};

let nextId = 0;
function node(kind, name, position, sizes = {}, extra = {}) {
  nextId += 1;
  return {
    id: `r${nextId}`,
    type: kind,
    name: name,
    position: position,
    rotation: [0, 0, 0],
    color: COLORS.housing,
    p: sizes,
    ...extra,
  };
}
const cutter = (kind, name, position, sizes) => node(kind, name, position, sizes, { operation: 'hole' });
const group = (name, position, children, color, extra = {}) => ({
  ...node('group', name, position, {}, extra),
  color: color,
  children: children,
});

function polar(radius, degrees) {
  const angle = degrees / DEGREES;
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}
const BOLT_ANGLES = [45, 135, 225, 315];
const boltHoles = (diameter, z, height) =>
  BOLT_ANGLES.map((angle, i) =>
    cutter('cylinder', `Cıvata deliği ${i + 1}`, [...polar(BOLT_RADIUS, angle), z], { d: diameter, z: height }),
  );

function motorFlange() {
  const motorHoles = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].flatMap(([sx, sy], i) => [
    cutter('cylinder', `Motor deliği ${i + 1}`, [sx * 15.5, sy * 15.5, -1], { d: 3.4, z: 8 }),
    cutter('cone', `Havşa ${i + 1}`, [sx * 15.5, sy * 15.5, 3.2], { d1: 3.4, d2: 7, z: 1.82 }),
  ]);
  return group(
    'Motor flanşı',
    [0, 0, 40],
    [
      node('cylinder', 'Flanş', [0, 0, 0], { d: 66, z: 5, chamfer: 0.8 }),
      cutter('cylinder', 'Göbek yuvası', [0, 0, -1], { d: 22.4, z: 8 }),
      ...motorHoles,
      ...boltHoles(3.4, -1, 8),
    ],
    COLORS.housing,
  );
}

function ringHousing() {
  const ring = node(
    'ringGear',
    'İç dişli',
    [0, 0, 0],
    { module: GEARBOX.module, z: GEARBOX.ringTeeth, h: 30, wall: 7.75 },
    { rotation: [0, 0, RING_PHASE * DEGREES] },
  );
  return group('Çember gövde', [0, 0, 45], [ring, ...boltHoles(3.4, -1, 32)], COLORS.housing);
}

function frontCover() {
  return group(
    'Ön kapak',
    [0, 0, 75],
    [
      node('cylinder', 'Kapak', [0, 0, 0], { d: 66, z: 8, chamfer: 1 }),
      node('cylinder', 'Göbek', [0, 0, 0], { d: 31, z: 13, chamfer: 1 }),
      cutter('cylinder', 'Rulman yuvası', [0, 0, -0.01], { d: 22.2, z: 10.11 }),
      cutter('cylinder', 'Mil geçişi', [0, 0, -1], { d: 13, z: 20 }),
      ...boltHoles(3.4, -1, 12),
      ...BOLT_ANGLES.map((angle, i) =>
        cutter('cylinder', `Baş yuvası ${i + 1}`, [...polar(BOLT_RADIUS, angle), 5.5], { d: 6.2, z: 4 }),
      ),
    ],
    COLORS.housing,
  );
}

const pins = (z, height) =>
  [0, 120, 240].map((angle, i) =>
    node('cylinder', `Pim ${i + 1}`, [...polar(PIN_RADIUS, angle), z], { d: 4.9, z: height }),
  );

/** Three armed spider: the arms carry the pins and leave the gears in sight. */
const spider = (hubDiameter, height) => [
  node('cylinder', 'Göbek', [0, 0, 0], { d: hubDiameter, z: height, chamfer: 0.4 }),
  ...[0, 120, 240].flatMap((angle, i) => [
    node(
      'box',
      `Kol ${i + 1}`,
      [...polar(PIN_RADIUS / 2, angle), 0],
      { x: PIN_RADIUS, y: 7, z: height, r: 0 },
      { rotation: [0, 0, angle] },
    ),
    node('cylinder', `Kol ucu ${i + 1}`, [...polar(PIN_RADIUS, angle), 0], { d: 10, z: height, chamfer: 0.4 }),
  ]),
];

function firstCarrier() {
  return group(
    '1. kademe taşıyıcı',
    [0, 0, 54.6],
    [
      ...spider(15, 3),
      node('gear', '2. güneş dişli', [0, 0, 2.99], { module: GEARBOX.module, z: GEARBOX.sunTeeth, h: 8.6, shaft: 0 }),
      ...pins(-8.1, 8.2),
      cutter('cylinder', 'Mil boşluğu', [0, 0, -1], { d: 5.6, z: 11 }),
    ],
    COLORS.carrier,
  );
}

function secondCarrier() {
  return group(
    '2. kademe taşıyıcı',
    [0, 0, 66.8],
    [
      ...spider(16, 3.5),
      node('cylinder', 'Omuz', [0, 0, 3], { d: 11, z: 8.2 }),
      node('cylinder', 'Çıkış mili', [0, 0, 3], { d: 7.95, z: 33, chamfer: 0.8 }),
      ...pins(-8.1, 8.2),
      cutter('box', 'Mil düzlüğü', [0, 8.2, 24], { x: 20, y: 10, z: 30, r: 0 }),
    ],
    COLORS.carrier,
  );
}

/** Every body of the gearbox at motor angle zero. `part` tells the page which moving group a body belongs to. */
export function gearboxBodies() {
  nextId = 0;
  const pose = gearboxPose(0);
  const planets = [pose.first, pose.second].flatMap((stage, stageIndex) =>
    stage.planets.map((planetarySet, i) => ({
      part: 'planetarySet',
      stage: stageIndex,
      node: node(
        'gear',
        `${stageIndex + 1}. kademe gezegen ${i + 1}`,
        [planetarySet.x, planetarySet.y, GEARBOX.stageHeights[stageIndex]],
        { module: GEARBOX.module, z: GEARBOX.planetTeeth, h: 8, shaft: 5.3 },
        { rotation: [0, 0, planetarySet.angle * DEGREES], color: COLORS.planetarySet },
      ),
    })),
  );
  const bolts = BOLT_ANGLES.map((angle, i) => ({
    part: 'bolt',
    angle,
    node: node(
      'socketScrew',
      `M3×40 vida ${i + 1}`,
      [...polar(BOLT_RADIUS, angle), 83.5],
      { m: 3, len: 40 },
      { rotation: [180, 0, 0], color: COLORS.metal, metal: true },
    ),
  }));
  const motorScrews = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].map(([sx, sy], i) => ({
    part: 'motorScrew',
    node: node(
      'countersunkScrew',
      `M3×8 vida ${i + 1}`,
      [sx * 15.5, sy * 15.5, 44.9],
      { m: 3, len: 8 },
      { rotation: [180, 0, 0], color: COLORS.metal, metal: true },
    ),
  }));
  return [
    { part: 'motor', node: node('stepperMotor', 'NEMA 17 motor', [0, 0, 0], {}, { color: COLORS.metal, metal: true }) },
    { part: 'housing', node: motorFlange() },
    { part: 'housing', node: ringHousing() },
    { part: 'housing', node: frontCover() },
    {
      part: 'sun',
      node: node(
        'gear',
        '1. güneş dişli',
        [0, 0, GEARBOX.stageHeights[0]],
        { module: GEARBOX.module, z: GEARBOX.sunTeeth, h: 8, shaft: 5.05 },
        { color: COLORS.sun },
      ),
    },
    { part: 'firstCarrier', node: firstCarrier() },
    { part: 'secondCarrier', node: secondCarrier() },
    {
      part: 'bearing',
      node: node('bearing', '608 rulman', [0, 0, 78], { kind: '608' }, { color: COLORS.metal, metal: true }),
    },
    ...planets,
    ...bolts,
    ...motorScrews,
  ];
}

export const gearboxDocument = () => ({
  name: 'Planet redüktör 25:1',
  nodes: gearboxBodies().map(body => body.node),
  vars: [],
});
