// Ready scenes, so that an empty design is not a dead end. Parts look like the ones cad-reader.js gives. No DOM.

import { newJoint } from './joints.js';
import { emptySetup } from './project.js';

function part(id, name, color, { positions, indices }, place, turn = [0, 0, 0, 1]) {
  const world = new Float32Array(positions.length);
  const [x, y, z, w] = turn;
  for (let index = 0; index < positions.length; index += 3) {
    const [a, b, c] = positions.slice(index, index + 3);
    const [p, q, r] = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)];
    world[index] = a + w * p + y * r - z * q + place[0];
    world[index + 1] = b + w * q + z * p - x * r + place[1];
    world[index + 2] = c + w * r + x * q - y * p + place[2];
  }
  return {
    id,
    name,
    color,
    revision: '1',
    positions: world,
    indices: Uint32Array.from(indices),
    position: place,
    rotation: turn,
  };
}

/** A prism from an outline [[x, z]] (counter-clockwise seen from -y), centred on y. */
function prism(outline, depth) {
  const count = outline.length;
  const positions = [-depth / 2, depth / 2].flatMap(y => outline.flatMap(([x, z]) => [x, y, z]));
  const indices = [];
  for (let index = 1; index < count - 1; index += 1)
    indices.push(0, index, index + 1, count, count + index + 1, count + index);
  for (let index = 0; index < count; index += 1) {
    const next = (index + 1) % count;
    indices.push(index, count + index, count + next, index, count + next, next);
  }
  return { positions, indices };
}

const box = (x, y, z) =>
  prism(
    [
      [-x / 2, -z / 2],
      [x / 2, -z / 2],
      [x / 2, z / 2],
      [-x / 2, z / 2],
    ],
    y,
  );

function ball(radius, around = 64, rings = 32) {
  const positions = [0, 0, -radius];
  const indices = [];
  for (let ring = 1; ring < rings; ring += 1) {
    const slope = (ring / rings) * Math.PI;
    for (let step = 0; step < around; step += 1) {
      const angle = (step / around) * 2 * Math.PI;
      const wide = radius * Math.sin(slope);
      positions.push(wide * Math.cos(angle), wide * Math.sin(angle), -radius * Math.cos(slope));
    }
  }
  positions.push(0, 0, radius);
  const top = positions.length / 3 - 1;
  const at = (ring, step) => 1 + (ring - 1) * around + (step % around);
  for (let step = 0; step < around; step += 1) {
    indices.push(0, at(1, step + 1), at(1, step), top, at(rings - 1, step), at(rings - 1, step + 1));
    for (let ring = 1; ring < rings - 1; ring += 1)
      indices.push(at(ring, step), at(ring, step + 1), at(ring + 1, step + 1));
    for (let ring = 1; ring < rings - 1; ring += 1)
      indices.push(at(ring, step), at(ring + 1, step + 1), at(ring + 1, step));
  }
  return { positions, indices };
}

const COLORS = ['#e0834a', '#4a90d9', '#5bb381', '#d9b44a', '#a678c8'];

function dominoes() {
  const parts = Array.from({ length: 16 }, (_, index) =>
    part(`domino-${index + 1}`, `Domino ${index + 1}`, COLORS[index % 5], box(8, 24, 48), [index * 26 - 195, 0, 24]),
  );
  const setup = emptySetup();
  setup.parts['domino-1'] = { spin: [0, 45, 0], speed: [0.12, 0, 0], revision: '1' };
  return { parts, setup };
}

function ramp() {
  const setup = emptySetup();
  const angle = Math.atan2(90, 200);
  const outline = [
    [-100, 0],
    [100, 0],
    [-100, 90],
  ];
  const parts = [
    part('ramp', 'Rampa', '#8a97a5', prism(outline, 60), [-60, 0, 0]),
    part('ball', 'Bilye', '#e0834a', ball(12), [
      -150 + 12 * Math.sin(angle),
      0,
      90 - 10 * Math.tan(angle) + 12 * Math.cos(angle),
    ]),
    ...[0, 1, 2].map(index =>
      part(`cube-${index + 1}`, `Kutu ${index + 1}`, COLORS[index + 1], box(24, 24, 24), [110, 0, 12 + index * 24]),
    ),
  ];
  parts.push(part('wall', 'Duvar', '#8a97a5', box(10, 80, 40), [260, 0, 20]));
  setup.parts.ramp = { role: 'fixed', revision: '1' };
  setup.parts.wall = { role: 'fixed', revision: '1' };
  setup.parts.ball = { material: 'steel', revision: '1' };
  return { parts, setup };
}

function swing() {
  const setup = emptySetup();
  const radius = 12;
  const long = 120;
  const spacing = radius * 2 + 0.2; // a hair apart: every knock is then passed on one after the other
  const lean = (35 * Math.PI) / 180;
  const parts = [0, 1, 2, 3, 4].map(index => {
    const x = (index - 2) * spacing;
    const out = index === 0 ? lean : 0;
    const place = [x - long * Math.sin(out), 0, 150 - long * Math.cos(out)];
    return part(`ball-${index + 1}`, `Bilye ${index + 1}`, COLORS[index], ball(radius), place);
  });
  setup.world.floor = false;
  parts.forEach((item, index) => {
    setup.parts[item.id] = { material: 'steel', bounce: 1, revision: '1' };
    setup.joints.push(
      newJoint({
        id: `swing-${index + 1}`,
        type: 'hinge',
        first: item,
        place: { point: [(index - 2) * spacing, 0, 150], axis: [0, 1, 0] },
      }),
    );
  });
  return { parts, setup };
}

function stack() {
  const setup = emptySetup();
  const parts = [];
  for (let row = 0; row < 4; row += 1)
    for (let column = 0; column < 4 - row; column += 1)
      parts.push(
        part(`box-${parts.length + 1}`, `Kutu ${parts.length + 1}`, COLORS[(row + column) % 5], box(28, 28, 28), [
          (column - (3 - row) / 2) * 30,
          0,
          14 + row * 28,
        ]),
      );
  parts.push(part('ball', 'Top', '#8a97a5', ball(16), [-190, 0, 40]));
  setup.parts.ball = { material: 'wood', bounce: 0.2, speed: [2, 0, 0.7], revision: '1' };
  return { parts, setup };
}

export const EXAMPLES = [
  { id: 'dominoes', name: 'Domino', hint: 'İlk taş itilir, gerisi devrilir', make: dominoes },
  { id: 'ramp', name: 'Rampada bilye', hint: 'Çelik bilye rampadan inip kutulara çarpar', make: ramp },
  { id: 'swing', name: 'Bilyeli sarkaç', hint: 'Bir bilye çarpar, hareket öteki uca geçer', make: swing },
  { id: 'stack', name: 'Kutu yığını', hint: 'Ahşap bir top yığına çarpar', make: stack },
];
