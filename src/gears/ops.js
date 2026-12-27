// Gear operations on document nodes: add a mate, make two gears fit, re-fit the neighbours of a changed gear.
// No DOM. Every function returns new nodes and leaves its input alone.
import { evaluate } from '../core/expressions.js';
import { PARTS } from '../parts/index.js';
import { items, mechanism, align } from '../motion/engine.js';
import { recommendedShift } from './involute.js';
import { bevelSpec } from './bevel.js';
import { crownRange } from './envelope.js';
import { add, sub, dot, len } from './links.js';
import { seatFrame, currentDirection, directionAt, angleOfDirection, motionBetween, moveNode } from './place.js';
import { checkPair, matchParams } from './pair.js';
import { SET_OF, completeSet } from './sets.js';

const part = t => PARTS[t];
export const context = vars => ({ vars, part: part });
const round = v => Math.round(v * 1e4) / 1e4;

/** Toothed elements of a node; a group can hold several */
export function elementsOf(node, vars = {}) {
  try {
    return items(node, null, vars, part).filter(o => o.kind !== 'shaft' && o.kind !== 'motor');
  } catch {
    return [];
  }
}

export function findNode(node, id) {
  if (node.id === id) return node;
  for (const child of node.children || []) {
    const hit = findNode(child, id);
    if (hit) return hit;
  }
  return null;
}

/** All part parameters with their numbers worked out */
export function valuesOf(node, vars = {}) {
  const fields = part(node.type)?.fields || {};
  return Object.fromEntries(
    Object.entries(fields).map(([key, a]) => {
      const v = node.p?.[key] ?? a.v;
      return [key, typeof a.v === 'boolean' ? !!v : a.options ? String(v) : evaluate(v, vars)];
    }),
  );
}

export function patchParams(node, id, p) {
  if (!Object.keys(p).length) return node;
  if (node.id === id) return { ...node, p: { ...node.p, ...p } };
  return node.children ? { ...node, children: node.children.map(c => patchParams(c, id, p)) } : node;
}

// ---- mates

export const MATE_KINDS = {
  outer: [
    ['spur', 'Düz dişli'],
    ['ring', 'İç dişli'],
    ['rack', 'Kremayer'],
    ['crown', 'Taç dişli (90°)'],
    ['sector', 'Sektör dişli'],
  ],
  inner: [['spur', 'Düz dişli']],
  straight: [
    ['spur', 'Düz dişli'],
    ['sector', 'Sektör dişli'],
  ],
  bevel: [['bevel', 'Konik dişli']],
  worm: [['wormWheel', 'Sonsuz vida çarkı']],
  wormWheel: [['worm', 'Sonsuz vida']],
  crown: [['spur', 'Düz dişli']],
};
const COUNTED = new Set(['spur', 'ring', 'crown', 'wormWheel', 'sector']);

export function mateKinds(element, node) {
  if (SET_OF[node.type])
    return [['set', node.type.startsWith('cycloid') ? 'Takımı tamamla' : part(SET_OF[node.type][0]).name]];
  if (element.herringboneGear) return [['spur', 'Balıksırtı dişli']];
  const list = MATE_KINDS[element.kind] || [];
  return Math.abs(element.helixAngle || 0) > 0.5 || element.shift || element.arc
    ? list.filter(([k]) => k !== 'crown')
    : list;
}

/** Does this mate have a free tooth count? */
export const hasTeethChoice = (kind, element) => COUNTED.has(kind) && element.kind !== 'crown';

/** Allowed tooth counts of the mate: [min, max] */
export function teethRange(kind, element) {
  if (kind === 'ring') return [Math.max(20, element.z + 7), 200];
  if (kind === 'crown') return [Math.max(16, Math.ceil(element.z * 1.5)), 160];
  if (kind === 'wormWheel') return [12, 200];
  if (kind === 'sector') return [12, 200];
  if (element.kind === 'inner') return [8, Math.max(8, element.z - 7)];
  return [8, 200];
}

/** Tooth count for a ratio "turns of the source per turn of the mate" */
export function teethForRatio(ratio, element) {
  const z = element.z;
  return Math.round(z * ratio);
}

const spurHeight = element => round(element.b - element.a);

/** Part type and sizes of the mate. options: { teeth, height, bore, rackTeeth } */
export function mateParams(element, node, values, kind, options = {}) {
  const bore = options.bore ?? values.shaft ?? 5;
  const teeth = Math.round(options.teeth || 0);
  const common = { module: round(element.m), backlash: round(element.backlash) };
  if (element.herringboneGear)
    return [
      'herringboneGear',
      {
        module: round(element.m),
        z: teeth,
        h: spurHeight(element),
        a: round(-element.spread),
        shaft: bore,
        backlash: round(element.backlash),
      },
    ];
  if (kind === 'spur' || kind === 'sector') {
    const p = { ...common, z: teeth, h: spurHeight(element), shaft: bore };
    if (element.kind === 'straight') p.h = round(element.b - element.a);
    const helix = element.kind === 'inner' ? element.helixAngle : -(element.helixAngle || 0);
    if (helix) p.helixAngle = round(helix);
    if (element.kind === 'crown') {
      Object.assign(p, { z: element.pinion, h: Math.ceil(element.outer - element.inner + 1) });
      delete p.helixAngle;
    }
    if (kind === 'sector') {
      const count = Math.min(Math.floor(teeth * 0.6), options.count || Math.max(5, Math.round(teeth * 0.28)));
      return [
        'sectorGear',
        { ...p, count, hubD: round(Math.min(Math.max(16, bore + 6), element.m * (teeth - 2.5) - 0.5)) },
      ];
    }
    const shift = element.kind === 'outer' || element.kind === 'straight' ? recommendedShift(p.z) : 0;
    if (shift && !element.shift) p.shift = shift;
    if (p.shaft / 2 > element.m * (p.z / 2 - 1.25 + (p.shift || 0)) - 1)
      p.shaft = Math.max(0, Math.floor(element.m * (p.z - 2.5) - 2.5));
    return ['gear', p];
  }
  if (kind === 'ring') {
    const p = { ...common, z: teeth, h: spurHeight(element), wall: Math.max(3, round(2 * element.m)) };
    if (element.helixAngle) p.helix = round(element.helixAngle);
    return ['ringGear', p];
  }
  if (kind === 'rack') {
    const p = { ...common, n: Math.round(options.rackTeeth || 16), w: spurHeight(element), h: 4 };
    if (element.helixAngle) p.helix = round(-element.helixAngle);
    return ['rack', p];
  }
  if (kind === 'crown') {
    const range = crownRange(
      { kind: 'external', z: element.z, m: element.m, alphaDeg: 20, backlash: element.backlash },
      teeth,
    );
    const most = Math.floor((range.outer - range.inner) * 10) / 10;
    return [
      'crownGear',
      { ...common, z: teeth, pinion: element.z, w: Math.min(most, Math.max(2, spurHeight(element) - 1)), shaft: bore },
    ];
  }
  if (kind === 'bevel') {
    const p = {
      module: values.module,
      z: values.mate,
      mate: values.z,
      w: values.w,
      shaftAngle: values.shaftAngle,
      backlash: values.backlash,
      shaft: bore,
    };
    const s = bevelSpec({
      z: Math.round(p.z),
      mate: Math.round(p.mate),
      m: p.module,
      alphaDeg: 20,
      shaftDeg: p.shaftAngle,
    });
    const room = s.cone * Math.cos(s.delta) * (1 - p.w / s.cone) * Math.tan(s.root);
    if (p.shaft / 2 + 0.8 > room) p.shaft = Math.max(0, Math.floor(2 * (room - 1)));
    return ['bevelGear', p];
  }
  const shared = {
    module: values.module,
    starts: values.starts,
    d: values.d,
    hand: values.hand,
    flank: values.flank,
    backlash: values.backlash,
  };
  if (kind === 'wormWheel')
    return [
      'wormWheel',
      {
        ...shared,
        z: teeth,
        h: round(Math.min(values.d * 0.55, 1.3 * (values.d / 2 - 1.25 * values.module))),
        shaft: bore,
      },
    ];
  const wheelR = element.r;
  const contact = 2 * Math.sqrt(Math.max(0, (wheelR + 1.2 * element.m) ** 2 - (wheelR - element.m) ** 2));
  const length = Math.ceil(contact + 2.6 * Math.PI * element.m * 1);
  const core = values.d / 2 - 1.25 * values.module;
  return [
    'worm',
    { ...shared, L: Math.max(length, 20), shaft: bore / 2 + 1 > core ? Math.max(0, Math.floor(2 * (core - 1))) : bore },
  ];
}

function checkCount(kind, element, teeth) {
  const [min, max] = teethRange(kind, element);
  if (!(teeth >= min && teeth <= max)) throw new Error(`Bu eşte diş sayısı ${min} ile ${max} arasında olmalı`);
}

/** Direction that suits a new mate: away from the gears that are already there */
export function freeDirection(element, others) {
  const taken = others.map(o => angleOfDirection(element.n, currentDirection(element, o)));
  if (element.arc)
    return angleOfDirection(
      element.n,
      add(
        element.e.map(v => v * Math.cos(element.arcMiddle)),
        crossOf(element),
        Math.sin(element.arcMiddle) * element.el,
      ),
    );
  let best = 0;
  let room = -1;
  for (let a = 0; a < 360; a += 45) {
    const d = Math.min(180, ...taken.map(t => Math.abs(((a - t + 540) % 360) - 180)));
    if (d > room + 1) {
      room = d;
      best = a;
    }
  }
  return best;
}

/**
 * Like freeDirection, but also looks at the other bodies: obstacles are [{ o: centre, r }].
 * Keeps the first choice when the mate has room there.
 */
export function roomyDirection(element, others, teeth, obstacles) {
  const first = freeDirection(element, others);
  if (element.kind !== 'outer' || element.arc) return first;
  const reach = (element.m * (element.z + teeth)) / 2;
  const radius = element.m * (teeth / 2 + 1);
  let best = first;
  let most = -Infinity;
  for (let i = 0; i < 8; i++) {
    const angle = (first + i * 45) % 360;
    const centre = add(element.o, directionAt(element.n, angle), reach);
    const room = Math.min(0, ...obstacles.map(q => len(sub(q.o, centre)) - q.r - radius));
    if (room > most + 0.5) {
      most = room;
      best = angle;
    }
  }
  return best;
}
const crossOf = g => [
  g.n[1] * g.e[2] - g.n[2] * g.e[1],
  g.n[2] * g.e[0] - g.n[0] * g.e[2],
  g.n[0] * g.e[1] - g.n[1] * g.e[0],
];

/**
 * New nodes that mesh with one gear of the given node.
 * options: { kind, teeth or ratio, angle (degrees around the axis), along (mm on a rack or worm), bore, rackTeeth }
 * make(tur, p) creates a node with id and name
 */
export function addMate(node, element, options, make, vars = {}) {
  const source = findNode(node, element.node) || node;
  const values = valuesOf(source, vars);
  const kinds = mateKinds(element, source);
  const kind = options.kind || kinds[0]?.[0];
  if (!kinds.some(([k]) => k === kind)) throw new Error('Bu dişliye bu türden eş eklenemez');
  const u =
    element.kind === 'straight' ? element.top : directionAt(element.n, options.angle ?? freeDirection(element, []));
  if (kind === 'set') {
    const parts = completeSet(source, element, values, {
      make,
      elementOf: d => elementsOf(d, vars)[0],
      u,
      only: options.only,
      vars,
    });
    return element.kind.startsWith('cycloid') ? parts : parts.map(d => engage(node, d, vars));
  }
  const wanted = { ...options };
  if (hasTeethChoice(kind, element)) {
    wanted.teeth = Math.round(options.teeth || teethForRatio(options.ratio || 1, element));
    checkCount(kind, element, wanted.teeth);
  }
  const [type, p] = mateParams(element, source, values, kind, wanted);
  const fresh = make(type, p);
  const mate = elementsOf(fresh, vars)[0];
  const placed = moveNode(fresh, motionBetween(mate, seatFrame(element, mate, u, options.along || 0)), vars);
  return [engage(node, placed, vars)];
}

/** Turns "moving" about its own axis until its teeth stand in the gaps of "fixed" */
export function engage(fixed, moving, vars = {}) {
  const free = { ...moving };
  delete free.locked;
  const [, turned] = align([fixed, free], context(vars), fixed.id);
  return moving.locked ? { ...turned, locked: true } : turned;
}

// ---- fitting two gears that are already there

export function judge(a, b, vars = {}) {
  let best = null;
  for (const ea of elementsOf(a, vars)) {
    for (const eb of elementsOf(b, vars)) {
      const report = checkPair(ea, eb);
      const score =
        (report.ok ? 0 : 10) +
        (report.possible ? 0 : 100) +
        report.reasons.length +
        (report.reasons.some(r => r.code === 'far' || r.code === 'level') ? 3 : 0);
      if (!best || score < best.score) best = { ...report, ea, eb, score };
    }
  }
  return best;
}

/** Changes b (and what only a can change) so that the pair meshes. Result: { a, b } or an error in Turkish */
export function fitPair(a, b, vars = {}) {
  const report = judge(a, b, vars);
  if (!report?.possible) throw new Error(report?.reasons[0]?.text || 'Bu iki parça birlikte çalışmaz');
  const { ea, eb } = report;
  const na = findNode(a, ea.node);
  const nb = findNode(b, eb.node);
  const u = currentDirection(ea, eb);
  const change = matchParams(ea, eb, { a: valuesOf(na, vars), b: valuesOf(nb, vars) }, { a: na.type, b: nb.type });
  const a2 = patchParams(a, ea.node, change.a);
  const b2 = patchParams(b, eb.node, change.b);
  return { a: a2, b: seatNode(a2, b2, u, vars), changed: change };
}

function seatNode(a, b, u, vars, pick) {
  const [ea, eb] = pick || [judge(a, b, vars).ea, judge(a, b, vars).eb];
  const along = ea.kind === 'straight' ? dot(sub(eb.o, ea.o), ea.direction) : 0;
  const limit = ea.kind === 'straight' ? Math.max(0, ea.L / 2 - ea.m * Math.PI) : 0;
  const frame = seatFrame(ea, eb, u, Math.max(-limit, Math.min(limit, along)));
  // Keep the height of a gear that already faces its mate
  if (['outer+outer', 'outer+inner', 'inner+outer'].includes(`${ea.kind}+${eb.kind}`)) {
    const same = Math.sign(dot(ea.n, eb.n)) || 1;
    if (Math.abs(dot(ea.n, eb.n)) > 0.9999) {
      const ends = [eb.a, eb.b].map(v => dot(sub(add(eb.o, eb.n, v), ea.o), ea.n)).sort((p, q) => p - q);
      const shared = Math.min(ea.b, ends[1]) - Math.max(ea.a, ends[0]);
      if (shared > 0.2) {
        const height = dot(sub(eb.o, ea.o), ea.n);
        const now = dot(sub(frame.o, ea.o), ea.n);
        frame.o = add(frame.o, ea.n, height - now);
        frame.n = ea.n.map(v => v * same);
      }
    }
  }
  return engage(a, moveNode(b, motionBetween(eb, frame), vars), vars);
}

// ---- re-fitting a train after one gear was changed

const TOOTHED_LINKS = new Set(['gear', 'rack', 'bevel', 'worm', 'crown', 'genevaDrive', 'ratchet']);

export const linksOf = (nodes, vars = {}) => mechanism(nodes, context(vars)).link;

/** Gears that meshed with the changed one before and do not any more */
export function brokenLinks(before, after, id, vars = {}) {
  const now = linksOf(after, vars);
  const old = linksOf(before, vars).filter(l => TOOTHED_LINKS.has(l.kind) && (l.a === id || l.b === id));
  return old.filter(l => {
    const [x, y] = [l.a, l.b].map(i => after.find(d => d.id === i));
    if (!x || !y) return false;
    return (
      !now.some(q => q.kind === l.kind && ((q.a === l.a && q.b === l.b) || (q.a === l.b && q.b === l.a))) ||
      !judge(x, y, vars)?.ok
    );
  });
}

/**
 * Walks from the changed gear through the old links and seats every neighbour again.
 * Bodies on the same shaft move along. Result: { nodes, moved: [id], left: [name] }
 */
export function refit(before, after, id, vars = {}) {
  const links = linksOf(before, vars);
  const nodes = new Map(after.map(d => [d.id, d]));
  const old = new Map(before.map(d => [d.id, d]));
  const seen = new Set([id]);
  const queue = [id];
  const moved = [];
  const left = new Set();
  while (queue.length) {
    const at = queue.shift();
    for (const link of links) {
      if (link.a !== at && link.b !== at) continue;
      const other = link.a === at ? link.b : link.a;
      if (seen.has(other) || !nodes.has(other) || !old.has(at)) continue;
      const a = nodes.get(at);
      const b = nodes.get(other);
      if (link.kind === 'shaft') {
        seen.add(other);
        const next = follow(old.get(at), a, b, vars);
        if (next !== b && b.locked) left.add(b.name);
        else if (next !== b) {
          nodes.set(other, next);
          moved.push(other);
        }
        queue.push(other);
        continue;
      }
      if (!TOOTHED_LINKS.has(link.kind)) continue;
      seen.add(other);
      const [ea, eb] =
        link.a === at
          ? [link.da || (link.rotating === at ? link.d : link.k), link.db || (link.rotating === at ? link.k : link.d)]
          : [link.db || (link.rotating === at ? link.d : link.k), link.da || (link.rotating === at ? link.k : link.d)];
      if (b.locked) {
        left.add(b.name);
        continue;
      }
      try {
        const next = refitOne(a, b, ea, eb, vars);
        nodes.set(at, next.a);
        nodes.set(other, next.b);
        moved.push(other);
        queue.push(other);
      } catch {
        left.add(b.name);
      }
    }
  }
  const result = after.map(d => nodes.get(d.id));
  for (const link of links) {
    if (!TOOTHED_LINKS.has(link.kind) || !seen.has(link.a) || !seen.has(link.b)) continue;
    const report = judge(nodes.get(link.a), nodes.get(link.b), vars);
    if (!report?.ok) left.add(nodes.get(link.b).name);
  }
  return { nodes: result, moved, left: [...left] };
}

/** ea, eb: the elements before the change; they give the direction and tell which gear of a group is meant */
function refitOne(a, b, ea, eb, vars) {
  const u = currentDirection(ea, eb);
  const pick = () => [
    elementsOf(a2, vars).find(o => o.node === ea.node),
    elementsOf(b2, vars).find(o => o.node === eb.node),
  ];
  let a2 = a;
  let b2 = b;
  const [na, nb] = [findNode(a, ea.node), findNode(b, eb.node)];
  const [fa, fb] = pick();
  const change = matchParams(fa, fb, { a: valuesOf(na, vars), b: valuesOf(nb, vars) }, { a: na.type, b: nb.type });
  a2 = patchParams(a, ea.node, change.a);
  b2 = patchParams(b, eb.node, change.b);
  return { a: a2, b: seatNode(a2, b2, u, vars, pick()) };
}

/** Moves a body on the same shaft by as much as the shaft moved */
function follow(was, is, body, vars) {
  const frame = d => {
    const o = items(d, null, vars, part)[0];
    return o && { o: o.o, n: o.n, e: o.e };
  };
  const [from, to] = [frame(was), frame(is)];
  if (!from || !to) return body;
  const shift = sub(to.o, from.o);
  if (len(shift) < 1e-4 && Math.abs(dot(from.n, to.n) - 1) < 1e-6) return body;
  if (Math.abs(dot(from.n, to.n) - 1) < 1e-6) return moveNode(body, { q: [0, 0, 0, 1], t: shift }, vars);
  return moveNode(body, motionBetween(from, to), vars);
}
