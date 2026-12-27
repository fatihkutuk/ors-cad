// Turns a solution of the train designer into document nodes: gears, joined gear pairs and shafts, teeth in mesh.
import { align } from '../motion/engine.js';
import { shaftPositions } from './train.js';
import { mateParams, elementsOf, valuesOf, context, engage } from './ops.js';
import { motionBetween, moveNode, seatFrame, directionAt } from './place.js';

const GAP = 1; // mm between the gears of two neighbouring levels
const END = 6; // mm of shaft that sticks out
const ROW = 200; // mm
const PLAY = 0.2; // the shaft is this much thinner than its hole

const tipRadiusOf = s => s.m * (s.z1 / 2 + 1 + (s.x1 || 0));
const gearSizes = (z, x, s, { height, bore, helix }, hand) => ({
  module: s.m,
  z,
  h: height,
  shaft: bore,
  ...(x ? { shift: Math.round(x * 1e4) / 1e4 } : {}),
  ...(helix ? { helixAngle: helix * hand } : {}),
});

/**
 * options: { height, bore, helix, distance, origin: [x, y, z], shafts: true, centreBed: printing places around the middle of the bed }
 * make(tur, p, name) creates a node, makeGroup(children, name) joins nodes to one body
 * Result: { nodes, motor: id of the input gear, bed: { id: { kon, don } } printing places }
 */
export function buildTrain(solution, options, { make, makeGroup }, vars = {}) {
  const o = { height: 8, bore: 5, helix: 0, distance: null, origin: [0, 0, 0], shafts: true, ...options };
  if (solution.kind === 'worm') return buildWorm(solution, o, { make }, vars);
  const { stages } = solution;
  const smallest = Math.min(
    ...stages.map(s => Math.min(s.z1 / 2 - 1.25 + (s.x1 || 0), s.z2 / 2 - 1.25 + (s.x2 || 0)) * s.m),
  );
  if (o.bore / 2 + 1 > smallest)
    throw new Error(
      `Mil çapı bu dişlilere göre büyük. En çok ${Math.max(0, Math.floor(2 * (smallest - 1) * 2) / 2)} mm olabilir`,
    );
  const points = shaftPositions(stages, o.distance);
  const base = o.shafts ? END : 0;
  const at = (i, level) => [
    o.origin[0] + points[i][0],
    o.origin[1] + points[i][1],
    o.origin[2] + base + level * (o.height + GAP),
  ];
  const bodies = [];
  const bed = {};
  const last = stages.length;
  for (let i = 0; i <= last; i++) {
    const driven = stages[i - 1];
    const driving = stages[i];
    // helix hands alternate from shaft to shaft; the two gears of one shaft share a hand, which cancels part of the thrust
    const hand = i % 2 ? -1 : 1;
    let node;
    if (!driven) node = make('gear', gearSizes(driving.z1, driving.x1, driving, o, hand), 'Giriş dişlisi');
    else if (!driving) node = make('gear', gearSizes(driven.z2, driven.x2, driven, o, hand), 'Çıkış dişlisi');
    else {
      const lower = make('gear', gearSizes(driven.z2, driven.x2, driven, o, hand), `Dişli ${driven.z2}`);
      const upper = make('gear', gearSizes(driving.z1, driving.x1, driving, o, hand), `Dişli ${driving.z1}`);
      // the smaller gear carries the distance piece, so its teeth simply run on to the bigger one
      const bigger = driven.z2 * driven.m >= driving.z1 * driving.m;
      if (bigger) {
        upper.p.h += GAP;
        upper.position = [0, 0, o.height];
      } else {
        lower.p.h += GAP;
        upper.position = [0, 0, o.height + GAP];
      }
      node = makeGroup([lower, upper], last > 2 ? `Ara dişli ${i}` : 'Ara dişli');
      if (!bigger) bed[node.id] = { rotation: [180, 0, 0], lift: 2 * o.height + GAP };
    }
    node.position = at(i, driven ? i - 1 : 0);
    bodies.push(node);
  }
  const placed = align(bodies, context(vars), bodies[0].id);
  const nodes = [...placed];
  const mark = { x: 0, y: 0, deep: 0 };
  placed.forEach((node, i) => {
    const s = stages[i - 1] ? { ...stages[i - 1], z1: stages[i - 1].z2, x1: stages[i - 1].x2 } : stages[i];
    const r = Math.max(tipRadiusOf(s), stages[i] ? tipRadiusOf(stages[i]) : 0);
    layOut(bed, node, r, o, mark);
  });
  if (o.shafts && o.bore > 1) {
    const names = [
      'Giriş mili',
      ...Array.from({ length: last - 1 }, (_, i) => (last > 2 ? `Ara mil ${i + 1}` : 'Ara mil')),
      'Çıkış mili',
    ];
    for (let i = 0; i <= last; i++) {
      const from = i ? i - 1 : 0;
      const to = i < last ? i : last - 1;
      const down = from === 0; // free to stick out below when it carries a gear of the lowest level
      const up = to === last - 1;
      const start = at(i, from);
      const length = (to - from + 1) * (o.height + GAP) - GAP + (down ? END : 0) + (up ? END : 0);
      const shaft = make('cylinder', { d: Math.round((o.bore - PLAY) * 100) / 100, z: length }, names[i]);
      shaft.position = [start[0], start[1], start[2] - (down ? END : 0)];
      nodes.push(shaft);
      layOut(bed, shaft, o.bore / 2, o, mark);
    }
  }
  return { nodes, motor: placed[0].id, bed: arranged(bed, o, mark) };
}

/** Printing place: in rows that fit a common printer, every body on its flat side */
function layOut(bed, node, r, o, mark) {
  const { rotation = [0, 0, 0], lift = 0 } = bed[node.id] || {};
  if (mark.x && mark.x + 2 * r > ROW) {
    mark.x = 0;
    mark.y -= mark.deep + 3;
    mark.deep = 0;
  }
  mark.deep = Math.max(mark.deep, 2 * r);
  bed[node.id] = {
    position: [o.origin[0] + mark.x + r, o.origin[1] + mark.y - r, lift].map(v => Math.round(v * 100) / 100),
    rotation,
  };
  mark.x += 2 * r + 3;
  mark.right = Math.max(mark.right || 0, mark.x - 3);
}

function arranged(bed, o, mark) {
  if (!o.centreBed) return bed;
  const dx = -o.origin[0] - mark.right / 2;
  const dy = -o.origin[1] - (mark.y - mark.deep) / 2;
  const round = v => Math.round(v * 100) / 100;
  return Object.fromEntries(
    Object.entries(bed).map(([id, b]) => [
      id,
      { ...b, position: [round(b.position[0] + dx), round(b.position[1] + dy), b.position[2]] },
    ]),
  );
}

function buildWorm(solution, o, { make }, vars) {
  const [s] = solution.stages;
  const printable = Math.min(s.d * 0.55, 1.3 * (s.d / 2 - 1.25 * s.m));
  const shared = { module: s.m, starts: s.z1, d: s.d };
  const wheel = make(
    'wormWheel',
    { ...shared, z: s.z2, h: Math.round(Math.min(printable, Math.max(6, o.height)) * 100) / 100, shaft: o.bore },
    'Çıkış çarkı',
  );
  const lift = o.shafts ? s.d / 2 + 4 : 0;
  wheel.position = [o.origin[0], o.origin[1], o.origin[2] + lift];
  const element = elementsOf(wheel, vars)[0];
  const [, sizes] = mateParams(element, wheel, valuesOf(wheel, vars), 'worm', { bore: o.bore });
  const fresh = make('worm', sizes, 'Giriş vidası');
  const mate = elementsOf(fresh, vars)[0];
  const worm = engage(
    wheel,
    moveNode(fresh, motionBetween(mate, seatFrame(element, mate, directionAt(element.n, 0))), vars),
    vars,
  );
  const nodes = [worm, wheel];
  const bed = {};
  const mark = { x: 0, y: 0, deep: 0 };
  layOut(bed, worm, s.d / 2 + s.m, o, mark);
  layOut(bed, wheel, s.m * (s.z2 / 2 + 2), o, mark);
  if (o.shafts && o.bore > 1) {
    const d = Math.round((o.bore - PLAY) * 100) / 100;
    const axle = make('cylinder', { d, z: wheel.p.h + 2 * END }, 'Çıkış mili');
    axle.position = [wheel.position[0], wheel.position[1], wheel.position[2] - END];
    nodes.push(axle);
    layOut(bed, axle, d / 2, o, mark);
    if (sizes.shaft) {
      const drive = make(
        'cylinder',
        { d: Math.round((sizes.shaft - PLAY) * 100) / 100, z: sizes.L + 2 * END },
        'Giriş mili',
      );
      const long = elementsOf(worm, vars)[0];
      const stick = { o: [0, 0, END], n: [0, 0, 1], e: [1, 0, 0] };
      nodes.push(moveNode(drive, motionBetween(stick, long), vars));
      layOut(bed, drive, d / 2, o, mark);
    }
  }
  return { nodes, motor: worm.id, bed: arranged(bed, o, mark) };
}
