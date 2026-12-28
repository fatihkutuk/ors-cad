// An animal on four legs, drawn like a dog. The sliders lead from a small dog to a wolf or a foal.

import { add, mix, unit } from '../math.js';
import { carved, cone, cut, egg, grown, loft, mirrored, shared, union } from '../body/shapes.js';
import { SIDES } from './human.js';

export const ANIMAL_DEFAULTS = {
  height: 620,
  build: 0.4,
  legs: 1,
  neck: 1,
  head: 1,
  snout: 1,
  tail: 1,
  ears: 'up',
  coat: '#a9713f',
  under: '#e6d3b4',
  nose: '#2b2523',
};

/** Joint places for a shoulder height of 620 mm; it looks towards -y. */
export function animalFrame(options) {
  const { height, build, legs, neck, head, tail } = { ...ANIMAL_DEFAULTS, ...options };
  const s = height / 620;
  // Longer legs lift the trunk
  const lift = value => (value < 440 ? value * legs : value + 440 * (legs - 1)) * s;
  const p = (x, y, z) => [x * s, y * s, lift(z)];
  const wide = 66 + build * 16;
  const neckBase = p(0, -232, 560);
  const headJoint = add(neckBase, [0, -104 * s * neck, 112 * s * neck]);
  const tailBase = p(0, 292, 556);
  const h = s * head;
  return {
    s,
    h,
    build,
    lift,
    hips: p(0, 236, 540),
    spine: p(0, 90, 548),
    chest: p(0, -70, 548),
    neck: neckBase,
    head: headJoint,
    muzzle: add(headJoint, [0, -170 * h, -34 * h]),
    tail: [0, 1, 2, 3].map(index => add(tailBase, [0, (index * 78 + 4) * s * tail, (-34 * index - 5 * index * index) * s * tail])), // prettier-ignore
    front: {
      hip: p(wide * 0.86, -198, 452),
      knee: p(wide * 0.9, -172, 312),
      ankle: p(wide * 0.88, -186, 112),
      ball: p(wide * 0.88, -200, 30),
      toe: p(wide * 0.88, -244, 20),
    },
    back: {
      hip: p(wide * 0.84, 226, 470),
      knee: p(wide * 0.98, 172, 306),
      ankle: p(wide * 0.92, 284, 158),
      ball: p(wide * 0.9, 262, 32),
      toe: p(wide * 0.9, 216, 20),
    },
  };
}

const NAMES = { UpperLeg: 'üst bacak', LowerLeg: 'alt bacak', Foot: 'bilek', Toes: 'pati' };

export function animalBones(options) {
  const frame = animalFrame(options);
  const { s } = frame;
  const bones = [
    ['Hips', 'Kalça', null, frame.hips, frame.spine],
    ['Spine', 'Bel', 'Hips', frame.spine, frame.chest],
    ['Chest', 'Göğüs', 'Spine', frame.chest, frame.neck],
    ['Neck', 'Boyun', 'Chest', frame.neck, frame.head],
    ['Head', 'Baş', 'Neck', frame.head, frame.muzzle],
    ['Tail1', 'Kuyruk kökü', 'Hips', frame.tail[0], frame.tail[1]],
    ['Tail2', 'Kuyruk ortası', 'Tail1', frame.tail[1], frame.tail[2]],
    ['Tail3', 'Kuyruk ucu', 'Tail2', frame.tail[2], frame.tail[3]],
  ].map(([id, label, parent, head, tail]) => ({ id, nodeName: id, label, parent, head, tail, bend: [1, 0, 0] }));
  // The trunk is tall: its bones also hold the back and the belly
  const rib = 60 * s;
  bones[0].spread = [38 * s, 34 * s];
  bones[1].spread = [30 * s, 34 * s];
  bones[2].spread = [40 * s, 24 * s];
  bones[2].also = [[add(frame.chest, [0, -20 * s, -rib]), add(frame.neck, [0, 20 * s, -rib * 1.6])]];
  bones[4].also = [[add(frame.head, [0, 10 * s, 34 * frame.h]), add(frame.head, [0, -60 * frame.h, 26 * frame.h])]];
  for (const [side, label, sign] of SIDES)
    for (const [end, where, parent, points] of [
      ['Front', 'ön', 'Chest', frame.front],
      ['Back', 'arka', 'Hips', frame.back],
    ]) {
      const flip = ([x, y, z]) => [x * sign, y, z];
      const chain = [
        ['UpperLeg', parent, points.hip, points.knee],
        ['LowerLeg', 'UpperLeg', points.knee, points.ankle],
        ['Foot', 'LowerLeg', points.ankle, points.ball],
        ['Toes', 'Foot', points.ball, points.toe],
      ];
      for (const [part, above, head, tail] of chain) {
        const id = `${side}${end}${part}`;
        bones.push({
          id,
          nodeName: id,
          label: `${label} ${where} ${NAMES[part]}`,
          parent: above === parent ? parent : `${side}${end}${above}`,
          head: flip(head),
          tail: flip(tail),
          // The front elbow points backwards, the back knee forwards
          bend: end === 'Front' ? [-1, 0, 0] : [1, 0, 0],
        });
      }
    }
  return bones;
}

export function animalPlan(options) {
  const all = { ...ANIMAL_DEFAULTS, ...options };
  const frame = animalFrame(all);
  const { s, h, build, lift, front, back } = frame;
  const fat = (thin, heavy) => (thin + (heavy - thin) * build) * s;
  const up = [0, 0, 1];
  const rump = [0, 318 * s, lift(500)];
  const breast = [0, -268 * s, lift(500)];

  // ---- trunk: deep at the chest, tucked up at the belly
  const trunk = loft(
    rump,
    breast,
    up,
    [
      [0, fat(46, 60), fat(50, 62), 14 * s],
      [0.1, fat(66, 82), fat(74, 90), 8 * s],
      [0.3, fat(62, 88), fat(68, 96), 6 * s],
      [0.5, fat(70, 102), fat(84, 114), -6 * s],
      [0.72, fat(80, 104), fat(110, 128), -20 * s],
      [0.88, fat(74, 92), fat(102, 116), -14 * s],
      [1, fat(48, 60), fat(66, 76), 4 * s],
    ],
    { cap: 34 * s },
  );
  const neckShape = loft(
    add(frame.neck, [0, 44 * s, -40 * s]),
    frame.head,
    [0, 1, 0],
    [
      [0, fat(62, 76), fat(92, 106)],
      [0.5, fat(54, 66), fat(72, 84)],
      [1, 46 * h, 54 * h],
    ],
    { cap: 16 * s },
  );
  const frontLeg = union(
    [
      loft(add(front.hip, [0, 6 * s, 30 * s]), front.knee, [0, 1, 0], [[0, fat(34, 42), fat(58, 68)], [0.55, fat(29, 36), fat(42, 50)], [1, fat(22, 27), fat(27, 33)]], { cap: 16 * s }), // prettier-ignore
      cone(front.knee, front.ankle, fat(22, 27), fat(16, 20)),
      cone(front.ankle, front.ball, fat(17, 21), fat(18, 21)),
    ],
    14 * s,
  );
  const backLeg = union(
    [
      loft(add(back.hip, [0, 6 * s, 24 * s]), back.knee, [0, 1, 0], [[0, fat(36, 46), fat(70, 82)], [0.5, fat(36, 45), fat(64, 74)], [1, fat(25, 31), fat(36, 43)]], { cap: 18 * s }), // prettier-ignore
      cone(back.knee, back.ankle, fat(27, 33), fat(15, 18)),
      cone(back.ankle, back.ball, fat(16, 19), fat(18, 21)),
    ],
    14 * s,
  );
  const paw = ({ ball, toe }) =>
    cut(union([egg(add(mix(ball, toe, 0.5), [0, 0, -4 * s]), [25 * s, 38 * s, 22 * s]), egg(add(ball, [0, 6 * s, -6 * s]), [21 * s, 24 * s, 26 * s])], 18 * s), [0, 0, 0], [0, 0, -1], 5 * s); // prettier-ignore
  const paws = mirrored(union([paw(front), paw(back)], 4 * s));

  // ---- head
  const at = (x, y, z) => add(frame.head, [x * h, y * h, z * h]);
  const snout = all.snout;
  const skull = egg(at(0, -34, 26), [56 * h, 70 * h, 52 * h]);
  const cheek = mirrored(egg(at(27, -48, 6), [30 * h, 42 * h, 32 * h]));
  const tip = at(0, -92 - 88 * snout, -14);
  const muzzle = loft(at(0, -70, 4), tip, up, [[0, 38 * h, 36 * h], [0.55, 28 * h, 27 * h], [1, 22 * h, 21 * h]], { cap: 14 * h, round: 2.3 }); // prettier-ignore
  const brow = mirrored(cone(at(14, -84, 48), at(34, -70, 50), 11 * h, 9 * h));
  const mouth = mirrored(cone(add(tip, [6 * h, 6 * h, -7 * h]), at(27, -92, -14), 2.6 * h, 2 * h));
  const ear =
    all.ears === 'up'
      ? carved(
          cone(at(34, -6, 58), at(47, 6, 120), 25 * h, 8 * h),
          cone(at(37, -32, 72), at(51, -14, 118), 14 * h, 3 * h),
          6 * h,
        )
      : union([cone(at(46, -8, 58), at(66, -12, 34), 17 * h, 17 * h), cone(at(66, -12, 34), at(70, -20, -22), 16 * h, 13 * h)], 10 * h); // prettier-ignore
  const flatEar =
    all.ears === 'up' ? ear : shared(ear, grown(egg(at(62, -14, 14), [15 * h, 34 * h, 66 * h]), 0), 8 * h);
  const headShape = carved(
    union([skull, [cheek, 26 * h], [muzzle, 24 * h], [brow, 18 * h], [mirrored(flatEar), 12 * h]], 24 * h),
    mouth,
    3 * h,
  );
  const [t0, t1, t2, t3] = frame.tail;
  const tail = union([cone(add(t0, [0, -24 * s, -6 * s]), t1, fat(23, 28), fat(21, 25)), cone(t1, t2, fat(21, 25), fat(19, 23)), cone(t2, t3, fat(19, 23), 10 * s)], 10 * s); // prettier-ignore

  const coat = union(
    [[trunk, 40 * s], [neckShape, 46 * s], [headShape, 22 * h], [mirrored(frontLeg), 30 * s], [mirrored(backLeg), 34 * s], [tail, 20 * s]], // prettier-ignore
    30 * s,
  );
  // The lighter colour is a thin layer on the same body: breast, belly and the lower half of the muzzle
  const layer = grown(coat, 0.6 * s);
  const belly = shared(layer, egg([0, -80 * s, lift(392)], [54 * s, 250 * s, 66 * s]), 2 * s);
  const bib = shared(layer, egg([0, -330 * s, lift(500)], [50 * s, 92 * s, 128 * s]), 2 * s);
  const jaw = shared(layer, egg(add(tip, [0, 40 * h, -24 * h]), [60 * h, 74 * h, 27 * h]), 2 * h);
  const noseShape = union([egg(add(tip, [0, -7 * h, 9 * h]), [14 * h, 11 * h, 10 * h])], h);
  const pawTops = shared(union([layer, paws], s), egg([0, 0, 0], [400 * s, 700 * s, 74 * s]), 2 * s);

  const extras = [];
  for (const sign of [1, -1]) {
    const look = unit([0.62 * sign, -0.76, 0.16]);
    const center = add(onSurface(headShape, at(12 * sign, -46, 30), look), look, -5.5 * h);
    const eye = egg(center, [10.5 * h, 11 * h, 10 * h]);
    extras.push({ name: 'Eyes', color: '#2a1d15', roughness: 0.18, shape: eye, step: 3.2 * h, bone: 'Head' });
    const lid = cut(grown(eye, 1.7 * h), add(center, [0, 0, 4.4 * h]), [look[0] * 0.3, look[1] * 0.3, -1], h);
    extras.push({ name: 'Lids', colorOf: 'coat', roughness: 0.85, shape: lid, step: 3 * h, bone: 'Head' });
  }
  return {
    bones: animalBones(all),
    regions: [
      { id: 'coat', name: 'Coat', shape: coat, roughness: 0.9 },
      { id: 'under', name: 'Undercoat', shape: union([belly, bib, jaw, pawTops], 0.5 * s), roughness: 0.9 },
      { id: 'nose', name: 'Nose', shape: noseShape, roughness: 0.4 },
    ],
    step: 9 * s,
    sizeAt: animalSizes(frame, tip),
    weightStep: 7 * s,
    extras,
  };
}

/** Where a ray from the inside leaves the shape. */
function onSurface(shape, from, direction) {
  let point = from;
  for (let step = 0; step < 40; step += 1) {
    const depth = shape.distance(...point);
    if (depth > -0.05) break;
    point = add(point, direction, -depth * 0.8);
  }
  return point;
}

function animalSizes({ s, h, head }, tip) {
  return (x, y, z) => {
    const face = Math.min(
      Math.hypot(x, y - head[1] + 60 * h, z - head[2] - 30 * h),
      Math.hypot(x, y - tip[1], z - tip[2]),
    );
    if (Math.hypot(x, y - tip[1], z - tip[2]) < 40 * h) return 6 * h;
    if (face < 130 * h) return 9.5 * h;
    if (z < 60 * s) return 9 * s;
    if (Math.abs(y) > 130 * s && z < 420 * s) return 12 * s;
    return 17 * s;
  };
}

export const ANIMAL_LIMBS = SIDES.flatMap(([side, label]) => [
  {
    id: `${side}FrontLeg`,
    label: `${label} ön pati`,
    kind: 'leg',
    upper: `${side}FrontUpperLeg`,
    lower: `${side}FrontLowerLeg`,
    grip: `${side}FrontToes`,
    end: `${side}FrontFoot`,
    toe: `${side}FrontToes`,
  },
  {
    id: `${side}BackLeg`,
    label: `${label} arka pati`,
    kind: 'leg',
    upper: `${side}BackUpperLeg`,
    lower: `${side}BackLowerLeg`,
    grip: `${side}BackToes`,
    end: `${side}BackFoot`,
    toe: `${side}BackToes`,
  },
]);
