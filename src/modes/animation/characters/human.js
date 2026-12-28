// A person made of soft shapes. All sizes come from one table, which the skeleton and the skin share.

import { add, cross, frameOf, mix, subtract, unit } from '../math.js';
import { block, carved, cone, cut, egg, grown, loft, mirrored, shared, union } from '../body/shapes.js';

export const HUMAN_DEFAULTS = {
  height: 1750,
  build: 0.4,
  shoulders: 0.5,
  hips: 0.4,
  head: 1.06,
  arms: 1,
  legs: 1,
  sleeves: 'short',
  hair: 'short',
  skin: '#d9a07c',
  hairColor: '#3b2a22',
  shirt: '#3f7cac',
  trousers: '#3a4250',
  shoes: '#23272e',
};

/** Joint places of a person, in millimetres. The left side only; the right side is its mirror. */
export function humanFrame(options) {
  const { height, build, shoulders, hips, head, arms, legs } = { ...HUMAN_DEFAULTS, ...options };
  const headSize = height * 0.136 * head;
  const chin = height - headSize;
  // Everything below the chin is drawn for 1514 mm and stretched to the height that is left
  const s = chin / 1514;
  const leg = 1 + (legs - 1) * 0.6;
  const rise = value => (value < 900 ? value * leg : value + 900 * (leg - 1)) * s;
  const squeeze = chin / rise(1514);
  const z = value => rise(value) * squeeze;
  const shoulderX = s * (158 + shoulders * 26 + build * 8);
  const down = unit([0.72, 0.02, -0.7]); // arms a little below the horizontal half: easy to bend both ways
  const shoulder = [shoulderX, 4 * s, z(1376)];
  const elbow = add(shoulder, down, 276 * s * arms);
  const wrist = add(elbow, unit([0.72, -0.05, -0.7]), 246 * s * arms);
  const knuckles = add(wrist, unit([0.72, -0.05, -0.7]), 88 * s);
  const hip = [s * (81 + build * 8 + hips * 8), 0, z(888)];
  const knee = [s * 88, -7 * s, z(492)];
  const ankle = [s * 90, 12 * s, z(82)];
  return {
    s,
    build,
    hipWidth: 0.92 + hips * 0.2,
    headSize,
    chin,
    z,
    hips: [0, 2 * s, z(935)],
    spine: [0, 6 * s, z(1050)],
    chest: [0, 8 * s, z(1190)],
    neck: [0, 14 * s, z(1440)],
    head: [0, 4 * s, chin + headSize * 0.1],
    top: [0, 0, height],
    collar: [22 * s, 2 * s, z(1396)],
    shoulder,
    elbow,
    wrist,
    knuckles,
    fingertips: add(knuckles, unit([0.72, -0.05, -0.7]), 82 * s),
    hip,
    knee,
    ankle,
    ball: [s * 93, -92 * s, 22 * s],
    toe: [s * 94, -170 * s, 20 * s],
    heel: [s * 90, 42 * s, 24 * s],
  };
}

const NAMES = {
  Hips: 'Kalça',
  Spine: 'Bel',
  Chest: 'Göğüs',
  Neck: 'Boyun',
  Head: 'Baş',
  Shoulder: 'köprücük',
  UpperArm: 'üst kol',
  LowerArm: 'ön kol',
  Hand: 'el',
  MiddleProximal: 'parmaklar',
  UpperLeg: 'üst bacak',
  LowerLeg: 'alt bacak',
  Foot: 'ayak',
  Toes: 'ayak ucu',
};
export const SIDES = [
  ['Left', 'Sol', 1],
  ['Right', 'Sağ', -1],
];

/** Bones with the names game engines expect for a person. */
export function humanBones(options) {
  const frame = humanFrame(options);
  const bones = [
    ['Hips', null, frame.hips, frame.spine],
    ['Spine', 'Hips', frame.spine, frame.chest],
    ['Chest', 'Spine', frame.chest, frame.neck],
    ['Neck', 'Chest', frame.neck, frame.head],
    ['Head', 'Neck', frame.head, frame.top],
  ].map(([id, parent, head, tail]) => ({ id, nodeName: id, label: NAMES[id], parent, head, tail, bend: [1, 0, 0] }));
  // The trunk is wide: its bones hold the skin over their whole width, not only along the middle
  const width = frame.shoulder[0];
  bones[0].spread = [frame.hip[0] * 0.95, width * 0.45];
  bones[1].spread = [width * 0.45, width * 0.5];
  bones[2].spread = [width * 0.55, width * 0.2];
  const jaw = [0, -66 * (frame.headSize / 235), frame.chin + 22 * (frame.headSize / 235)];
  bones[4].also = [[frame.head, jaw]];
  for (const [side, label, sign] of SIDES) {
    const flip = ([x, y, z]) => [x * sign, y, z];
    // bend: a positive turn lifts the arm forwards, folds the elbow forwards and the knee backwards
    const forward = (head, tail) => unit(cross(subtract(flip(tail), flip(head)), [0, -1, 0]));
    const backward = (head, tail) => unit(cross(subtract(flip(tail), flip(head)), [0, 1, 0]));
    // Hands close towards the palm, which faces down and inwards
    const inward = (head, tail) => unit(cross(subtract(flip(tail), flip(head)), [-sign * 0.7, 0, -0.72]));
    const limb = [
      ['Shoulder', 'Chest', frame.collar, frame.shoulder, forward],
      ['UpperArm', 'Shoulder', frame.shoulder, frame.elbow, forward],
      ['LowerArm', 'UpperArm', frame.elbow, frame.wrist, forward],
      ['Hand', 'LowerArm', frame.wrist, frame.knuckles, inward],
      ['MiddleProximal', 'Hand', frame.knuckles, frame.fingertips, inward],
      ['UpperLeg', 'Hips', frame.hip, frame.knee, backward],
      ['LowerLeg', 'UpperLeg', frame.knee, frame.ankle, backward],
      ['Foot', 'LowerLeg', frame.ankle, frame.ball, () => [-1, 0, 0]],
      ['Toes', 'Foot', frame.ball, frame.toe, () => [-1, 0, 0]],
    ];
    for (const [part, parent, head, tail, bend] of limb)
      bones.push({
        id: side + part,
        nodeName: side + part,
        label: `${label} ${NAMES[part]}`,
        parent: ['Chest', 'Hips'].includes(parent) ? parent : side + parent,
        head: flip(head),
        tail: flip(tail),
        bend: bend(head, tail),
        ...(part === 'Foot' ? { also: [[flip(head), flip(frame.heel)]] } : {}),
      });
  }
  return bones;
}

/** Shapes of every colour area. */
export function humanShapes(options) {
  const frame = humanFrame(options);
  const { s, z, build, hipWidth } = frame;
  const { sleeves, hair } = { ...HUMAN_DEFAULTS, ...options };
  const fat = (thin, heavy) => (thin + (heavy - thin) * build) * s;
  const up = height => [0, 0, z(height)];
  const back = [0, 1, 0];
  const between = (low, high, list) =>
    list.map(([height, width, depth, shift = 0]) => [
      (z(height) - z(low)) / (z(high) - z(low)),
      width,
      depth,
      shift * s,
    ]);

  // ---- body under the clothes
  const torso = loft(
    up(860),
    up(1462),
    back,
    between(860, 1462, [
      [860, fat(152, 186) * hipWidth, fat(114, 154), 9],
      [925, fat(157, 194) * hipWidth, fat(114, 154), 8],
      [1010, fat(143, 190), fat(98, 152), 1],
      [1090, fat(130, 186), fat(90, 150), -2],
      [1190, fat(144, 188), fat(101, 140), 1],
      [1290, fat(158, 190), fat(109, 134), 4],
      [1360, fat(148, 176), fat(97, 116), 8],
      [1415, fat(98, 120), fat(72, 86), 11],
      [1462, fat(56, 68), fat(54, 62), 13],
    ]),
    { round: 2.35, cap: 14 * s },
  );
  const down = unit(subtract(frame.elbow, frame.shoulder));
  const deltoid = egg(
    add(frame.shoulder, down, 12 * s),
    [fat(50, 62), fat(50, 60), fat(56, 66)],
    frameOf(down, [0, 1, 0]),
  );
  const slope = cone([34 * s, 14 * s, z(1432)], add(frame.shoulder, [-6 * s, 2 * s, 12 * s]), fat(36, 44), fat(40, 50));
  const upperArm = loft(
    frame.shoulder,
    frame.elbow,
    [0, 1, 0],
    [
      [0, fat(46, 58), fat(48, 60)],
      [0.35, fat(43, 58), fat(47, 62), -2 * s],
      [0.75, fat(36, 50), fat(38, 52)],
      [1, fat(33, 44), fat(35, 44)],
    ],
    { cap: 14 * s },
  );
  const lowerArm = loft(
    frame.elbow,
    frame.wrist,
    [0, 1, 0],
    [
      [0, fat(33, 44), fat(35, 44)],
      [0.25, fat(35, 47), fat(38, 49)],
      [0.65, fat(27, 36), fat(31, 40)],
      [1, fat(21, 26), fat(27, 32)],
    ],
    { cap: 10 * s },
  );
  const arm = union([upperArm, lowerArm, cone(frame.elbow, frame.elbow, fat(33, 43), fat(33, 43))], 14 * s);

  // ---- shirt: the body with some room, cut at the hem, the neck and the sleeves
  const room = 7 * s;
  const sleeveEnd =
    sleeves === 'long'
      ? add(frame.wrist, unit(subtract(frame.wrist, frame.elbow)), -8 * s)
      : mix(frame.shoulder, frame.elbow, 0.62);
  const sleeveWay = sleeves === 'long' ? subtract(frame.wrist, frame.elbow) : subtract(frame.elbow, frame.shoulder);
  const sleeve = cut(
    union(
      [grown(sleeves === 'long' ? arm : upperArm, room + (sleeves === 'long' ? 0 : 3 * s)), grown(deltoid, room)],
      24 * s,
    ),
    sleeveEnd,
    sleeveWay,
    5 * s,
  );
  const hem = 866;
  const trunk = union([grown(torso, room + 2 * s), mirrored(grown(slope, room))], 46 * s);
  const shirt = cut(
    cut(union([trunk, [mirrored(sleeve), 34 * s]], 34 * s), up(hem), [0, 0, -1], 6 * s),
    [0, 14 * s, z(1452)],
    [0, -0.32, 0.95],
    7 * s,
  );

  // ---- trousers
  const pelvis = loft(
    up(838),
    up(950),
    back,
    between(838, 950, [
      [838, fat(134, 172) * hipWidth, fat(96, 138), 6],
      [890, fat(156, 194) * hipWidth, fat(112, 152), 7],
      [950, fat(150, 190) * hipWidth, fat(105, 148), 5],
    ]),
    { round: 2.35, cap: 30 * s },
  );
  const thigh = loft(
    frame.hip,
    frame.knee,
    back,
    [
      [0, fat(84, 104), fat(94, 118), 4 * s],
      [0.3, fat(79, 98), fat(88, 108), 2 * s],
      [0.7, fat(62, 76), fat(68, 82), 0],
      [1, fat(54, 64), fat(58, 66), 0],
    ],
    { cap: 20 * s },
  );
  const calf = loft(
    frame.knee,
    [frame.ankle[0], frame.ankle[1], z(70)],
    back,
    [
      [0, fat(54, 64), fat(58, 66), 0],
      [0.28, fat(54, 64), fat(60, 70), 9 * s],
      [0.65, fat(48, 56), fat(52, 60), 6 * s],
      [1, fat(47, 54), fat(53, 60), -2 * s],
    ],
    { cap: 8 * s },
  );
  const leg = union([thigh, calf, cone(frame.knee, frame.knee, fat(54, 63), fat(54, 63))], 18 * s);
  const seat = mirrored(egg([60 * s, 44 * s, z(868)], [fat(72, 88), fat(66, 86), fat(76, 88)]));
  const trousers = union([pelvis, [seat, 44 * s], [mirrored(leg), 26 * s]], 26 * s);

  // ---- shoes: a rounded upper on a flat sole
  const { ankle, toe } = frame;
  const floor = shape => cut(shape, [0, 0, 0], [0, 0, -1], 3 * s);
  const last = grownBy =>
    union(
      [
        egg([ankle[0], ankle[1] + 12 * s, 24 * s], [40 * s + grownBy, 54 * s + grownBy, 46 * s]),
        egg([ankle[0] + 3 * s, -60 * s, 22 * s], [49 * s + grownBy, 74 * s + grownBy, 44 * s]),
        egg([toe[0], toe[1] + 36 * s, 14 * s], [45 * s + grownBy, 56 * s + grownBy, 38 * s]),
      ],
      46 * s,
    );
  const upper = union(
    [last(0), cone([ankle[0], ankle[1] + 4 * s, 40 * s], [ankle[0], ankle[1] + 4 * s, z(92)], 44 * s, 41 * s)],
    40 * s,
  );
  const soleHeight = 20 * s;
  const shoes = mirrored(floor(upper));
  const sole = mirrored(cut(floor(last(5 * s)), [0, 0, soleHeight], [0, 0, 1], 4 * s));

  // ---- hands
  const { hand, filled } = handShape(frame);
  const wristCone = cone(
    mix(frame.elbow, frame.wrist, 0.9),
    add(frame.wrist, unit(subtract(frame.knuckles, frame.wrist)), 14 * s),
    fat(24, 29),
    fat(23, 27),
  );
  const forearm = shape =>
    sleeves === 'long' ? union([shape, wristCone], 22 * s) : union([arm, [shape, 22 * s], wristCone], 16 * s);

  const { face, hairShape } = headShapes(frame, hair);
  const neckBase = [0, 17 * s, z(1425)];
  const neck = cone(neckBase, add(frame.head, [0, 12 * s, frame.headSize * 0.05]), fat(50, 62), fat(47, 58));
  const skin = shape => union([[face, 10 * s], [neck, 26 * s], mirrored(forearm(shape))], 22 * s);
  return {
    frame,
    face,
    regions: [
      { id: 'skin', name: 'Skin', shape: skin(hand), plain: skin(filled) },
      { id: 'shirt', name: 'Shirt', shape: shirt },
      { id: 'trousers', name: 'Trousers', shape: trousers },
      { id: 'shoes', name: 'Shoes', shape: shoes },
      { id: 'sole', name: 'Soles', shape: sole },
      ...(hairShape ? [{ id: 'hairColor', name: 'Hair', shape: hairShape }] : []),
    ],
  };
}

function handShape(frame) {
  const { s, wrist, knuckles } = frame;
  const along = unit(subtract(knuckles, wrist));
  const forward = unit([0, -1, 0].map((value, axis) => value - along[axis] * along[1] * -1));
  const palmSide = unit(cross(along, forward));
  const at = (reach, side, lift = 0) => add(add(add(wrist, along, reach * s), forward, side * s), palmSide, lift * s);
  const turn = frameOf(along, forward);
  const palm = block(at(48, 1), [39 * s, 14 * s, 42 * s], 13.5 * s, turn);
  const heel = egg(at(26, 14, 3), [22 * s, 15 * s, 34 * s], turn);
  const fingers = [
    [26, 78],
    [9, 88],
    [-8.5, 83],
    [-25, 67],
  ].map(([side, reach]) => cone(at(80, side), at(84 + reach, side * 0.92, 6), 10.4 * s, 8.8 * s));
  const thumb = union(
    [cone(at(22, 26, 3), at(58, 50, 8), 15 * s, 12.5 * s), cone(at(58, 50, 8), at(94, 54, 11), 12.5 * s, 10 * s)],
    8 * s,
  );
  const whole = fingerShape => union([palm, [heel, 14 * s], [fingerShape, 9 * s], [thumb, 12 * s]], 12 * s);
  const slab = block(at(118, 0, 3), [35 * s, 9 * s, 46 * s], 8 * s, turn);
  return { hand: whole(union(fingers, 1.5 * s)), filled: whole(union([...fingers, slab], 6 * s)) };
}

/** The head is drawn for a height of 235 mm. */
function headShapes({ headSize, chin }, hair) {
  const k = headSize / 235;
  const at = (x, y, up) => [x * k, y * k, chin + up * k];
  const back = [0, 1, 0];
  const stations = grow =>
    [
      [0, 26, 24, -50],
      [18, 40, 40, -42],
      [48, 55, 62, -26],
      [84, 65, 80, -11],
      [120, 71, 91, -1],
      [160, 74, 96, 4],
      [196, 65, 86, 5],
      [222, 43, 60, 6],
      [235, 14, 20, 6],
    ].map(([up, width, depth, shift]) => [up / 235, (width + grow) * k, (depth + grow) * k, shift * k]);
  const skull = loft(at(0, 0, 0), at(0, 0, 235), back, stations(0), { round: 2.12, cap: 13 * k });
  const ear = mirrored(egg(at(73, 12, 108), [7 * k, 17 * k, 28 * k]));
  const nose = union(
    [cone(at(0, -88, 128), at(0, -107, 95), 6 * k, 8.5 * k), mirrored(egg(at(8, -96, 90), [7.5 * k, 9 * k, 7 * k]))],
    11 * k,
  );
  const brow = mirrored(cone(at(14, -88, 137), at(46, -76, 139), 7 * k, 6 * k));
  const cheek = mirrored(egg(at(38, -56, 86), [22 * k, 22 * k, 24 * k]));
  const lips = egg(at(0, -82, 53), [27 * k, 11 * k, 15 * k]);
  const chinBall = egg(at(0, -72, 18), [20 * k, 16 * k, 17 * k]);
  const socket = mirrored(egg(at(30, -97, 116), [20 * k, 17 * k, 12.5 * k]));
  const plain = union([skull, [cheek, 26 * k], [chinBall, 22 * k], [brow, 16 * k]], 16 * k);
  const face = union([carved(plain, socket, 16 * k), [nose, 12 * k], [lips, 16 * k], [ear, 8 * k]], 10 * k);

  let hairShape = null;
  if (hair !== 'none') {
    const thick = hair === 'short' ? 11 : 13;
    const cap = loft(
      at(0, 0, 0),
      at(0, 0, 250),
      back,
      stations(thick).map(([t, ...rest]) => [t, ...rest]),
      { round: 2.12, cap: 13 * k },
    );
    // Off the face, off the ears and up at the nape
    const line = cut(cap, at(0, -62, 172), [0, -0.86, -0.42], 14 * k);
    const nape = cut(line, at(0, 40, hair === 'short' ? 62 : 20), [0, 0.1, -1], 14 * k);
    const ears = mirrored(egg(at(82, 4, 100), [26 * k, 26 * k, 36 * k]));
    const quiff = egg(at(6, -66, 206), [58 * k, 34 * k, 22 * k]);
    const top = union([hair === 'short' ? carved(nape, ears, 10 * k) : nape, [quiff, 26 * k]], 20 * k);
    if (hair === 'short') hairShape = top;
    else if (hair === 'bun')
      hairShape = union([carved(nape, ears, 10 * k), egg(at(0, 92, 214), [34 * k, 32 * k, 32 * k])], 14 * k);
    else {
      const fall = loft(
        at(0, 30, 190),
        at(0, 44, -34),
        back,
        [
          [0, 74 * k, 70 * k],
          [0.45, 86 * k, 62 * k, 8 * k],
          [0.8, 82 * k, 48 * k, 12 * k],
          [1, 66 * k, 34 * k, 10 * k],
        ],
        { round: 2.5, cap: 18 * k },
      );
      const open = cut(fall, at(0, -14, 100), [0, -1, 0], 14 * k);
      hairShape = union([top, [open, 26 * k]], 26 * k);
    }
  }
  return { face, hairShape };
}

/** Where detail matters the triangles are smaller. */
export function humanSizes(frame) {
  const { s, headSize, chin } = frame;
  const k = headSize / 235;
  const joints = [
    [frame.shoulder, 95],
    [frame.elbow, 70],
    [frame.knee, 95],
    [frame.hip, 120],
    [frame.ankle, 80],
  ];
  const [hx, hy, hz] = mix(frame.wrist, frame.fingertips, 0.55);
  const [fx, fy, fz] = mix(frame.knuckles, frame.fingertips, 0.55);
  return (x, y, z) => {
    if (z > chin - 25 * k) {
      const front = y < -48 * k && z < chin + 165 * k;
      if (front && Math.abs(x) < 22 * k && z < chin + 135 * k) return 5.5 * k;
      return (front ? 8 : 13) * k;
    }
    if (z > chin - 110 * k && Math.abs(x) < 110 * s) return 12 * s;
    const side = Math.abs(x);
    const hand = Math.hypot(side - hx, y - hy, z - hz);
    if (Math.hypot(side - fx, y - fy, z - fz) < 56 * s) return 5.6 * s;
    if (hand < 105 * s) return 8.5 * s;
    if (z < 110 * s) return 13 * s;
    let size = 25;
    for (const [[jx, jy, jz], reach] of joints) {
      const away = Math.hypot(side - jx, y - jy, z - jz) / s;
      if (away < reach * 2) size = Math.min(size, 15 + 10 * Math.max(0, away / reach - 0.6));
    }
    return size * s;
  };
}

/** Eyes, brows and lips: small bodies of their own that follow the head. face: the shape they lie on. */
export function humanFaceParts({ headSize, chin }, face, options) {
  const k = headSize / 235;
  const at = (x, y, up) => [x * k, y * k, chin + up * k];
  const { hairColor, skin } = { ...HUMAN_DEFAULTS, ...options };
  /** A soft line drawn on the face: [x, up, radius] at every point, sunk a little into the skin. */
  const line = (points, sink) => {
    const placed = points.map(([x, up, radius]) => {
      const start = at(x, -140, up);
      let [low, high] = [0, 90 * k];
      for (let round = 0; round < 20; round += 1) {
        const middle = (low + high) / 2;
        if (face.distance(start[0], start[1] + middle, start[2]) > 0) low = middle;
        else high = middle;
      }
      return [[start[0], start[1] + high + sink * k, start[2]], radius * k];
    });
    return union(
      placed.slice(1).map(([place, radius], index) => cone(placed[index][0], place, placed[index][1], radius)),
      k,
    );
  };
  const parts = [];
  for (const sign of [1, -1]) {
    const center = at(29.5 * sign, -76, 116);
    const look = unit([0.05 * sign, -1, 0]);
    const eye = egg(center, [14.5 * k, 12.5 * k, 11 * k]);
    const iris = shared(egg(add(center, look, 9.2 * k), [7.2 * k, 5 * k, 7.2 * k]), grown(eye, 0.6 * k), 0.4 * k);
    const upper = cut(grown(eye, 1.9 * k), add(center, [0, 0, 4.2 * k]), [0, 0.3, -1], k);
    const lower = cut(grown(eye, 1.5 * k), add(center, [0, 0, -6 * k]), [0, 0.1, 1], k);
    const brow = line(
      [
        [15, 137, 3.2],
        [27, 141.5, 3.4],
        [39, 141.5, 2.9],
        [49, 137, 1.8],
      ].map(([x, up, radius]) => [x * sign, up, radius]),
      0.6,
    );
    parts.push(
      { name: 'Eyes', color: '#efece6', roughness: 0.3, shape: eye, step: 4 * k },
      { name: 'Iris', color: '#3f2f25', roughness: 0.25, shape: iris, step: 2.4 * k },
      { name: 'Lids', color: skin, roughness: 0.75, shape: upper, step: 3.4 * k },
      { name: 'Lids', color: skin, roughness: 0.75, shape: lower, step: 3.4 * k },
      { name: 'Brows', color: hairColor, roughness: 0.9, shape: brow, step: 2.4 * k },
    );
  }
  const lips = line(
    [
      [-21, 52.5, 1.6],
      [-11, 53.5, 3.2],
      [0, 52.5, 3.4],
      [11, 53.5, 3.2],
      [21, 52.5, 1.6],
    ],
    1.6,
  );
  parts.push({ name: 'Lips', color: mixColor(skin, '#8a3f35', 0.45), roughness: 0.6, shape: lips, step: 2.4 * k });
  return parts;
}

function mixColor(a, b, t) {
  const read = (hex, at) => parseInt(hex.slice(at, at + 2), 16);
  const channel = at => Math.round(read(a, at) + (read(b, at) - read(a, at)) * t);
  return `#${[1, 3, 5].map(at => channel(at).toString(16).padStart(2, '0')).join('')}`;
}

export const HUMAN_LIMBS = SIDES.flatMap(([side, label]) => [
  {
    id: `${side}Arm`,
    label: `${label} el`,
    kind: 'arm',
    upper: `${side}UpperArm`,
    lower: `${side}LowerArm`,
    end: `${side}Hand`,
  },
  {
    id: `${side}Leg`,
    label: `${label} ayak`,
    kind: 'leg',
    upper: `${side}UpperLeg`,
    lower: `${side}LowerLeg`,
    end: `${side}Foot`,
    toe: `${side}Toes`,
  },
]);

export function humanPlan(options) {
  const { frame, face, regions } = humanShapes(options);
  return {
    bones: humanBones(options),
    regions,
    step: 13 * frame.s,
    sizeAt: humanSizes(frame),
    weightStep: 12 * frame.s,
    extras: humanFaceParts(frame, face, options).map(part => ({ ...part, bone: 'Head' })),
  };
}
