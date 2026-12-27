// Gear operations on document nodes: add a mate, make two gears fit, re-fit the neighbours of a changed gear.
// No DOM. Every function returns new nodes and leaves its input alone.
import { hesapla } from '../ifade.js';
import { PARCALAR } from '../kitaplik/index.js';
import { ogeler, mekanizma, hizala } from '../hareket.js';
import { recommendedShift } from './involute.js';
import { bevelSpec } from './bevel.js';
import { crownRange } from './envelope.js';
import { add, sub, dot, len } from './links.js';
import { seatFrame, currentDirection, directionAt, angleOfDirection, motionBetween, moveNode } from './place.js';
import { checkPair, matchParams } from './pair.js';
import { SET_OF, completeSet } from './sets.js';

const part = t => PARCALAR[t];
export const context = deg => ({ deg, parca: part });
const round = v => Math.round(v * 1e4) / 1e4;

/** Toothed elements of a node; a group can hold several */
export function elementsOf(node, deg = {}) {
  try {
    return ogeler(node, null, deg, part).filter(o => o.tip !== 'mil' && o.tip !== 'motor');
  } catch {
    return [];
  }
}

export function findNode(node, id) {
  if (node.id === id) return node;
  for (const child of node.cocuk || []) {
    const hit = findNode(child, id);
    if (hit) return hit;
  }
  return null;
}

/** All part parameters with their numbers worked out */
export function valuesOf(node, deg = {}) {
  const fields = part(node.tur)?.alan || {};
  return Object.fromEntries(Object.entries(fields).map(([key, a]) => {
    const v = node.p?.[key] ?? a.v;
    return [key, typeof a.v === 'boolean' ? !!v : a.sec ? String(v) : hesapla(v, deg)];
  }));
}

export function patchParams(node, id, p) {
  if (!Object.keys(p).length) return node;
  if (node.id === id) return { ...node, p: { ...node.p, ...p } };
  return node.cocuk ? { ...node, cocuk: node.cocuk.map(c => patchParams(c, id, p)) } : node;
}

// ---- mates

export const MATE_KINDS = {
  dis: [['spur', 'Düz dişli'], ['ring', 'İç dişli'], ['rack', 'Kremayer'], ['crown', 'Taç dişli (90°)'], ['sector', 'Sektör dişli']],
  ic: [['spur', 'Düz dişli']],
  dogru: [['spur', 'Düz dişli'], ['sector', 'Sektör dişli']],
  bevel: [['bevel', 'Konik dişli']],
  worm: [['wormWheel', 'Sonsuz vida çarkı']],
  wormWheel: [['worm', 'Sonsuz vida']],
  crown: [['spur', 'Düz dişli']],
};
const COUNTED = new Set(['spur', 'ring', 'crown', 'wormWheel', 'sector']);

export function mateKinds(el, node) {
  if (SET_OF[node.tur]) return [['set', node.tur.startsWith('cycloid') ? 'Takımı tamamla' : part(SET_OF[node.tur][0]).ad]];
  if (el.balik) return [['spur', 'Balıksırtı dişli']];
  const list = MATE_KINDS[el.tip] || [];
  return Math.abs(el.helis || 0) > 0.5 || el.shift || el.arc ? list.filter(([k]) => k !== 'crown') : list;
}

/** Does this mate have a free tooth count? */
export const hasTeethChoice = (kind, el) => COUNTED.has(kind) && el.tip !== 'crown';

/** Allowed tooth counts of the mate: [min, max] */
export function teethRange(kind, el) {
  if (kind === 'ring') return [Math.max(20, el.z + 7), 200];
  if (kind === 'crown') return [Math.max(16, Math.ceil(el.z * 1.5)), 160];
  if (kind === 'wormWheel') return [12, 200];
  if (kind === 'sector') return [12, 200];
  if (el.tip === 'ic') return [8, Math.max(8, el.z - 7)];
  return [8, 200];
}

/** Tooth count for a ratio "turns of the source per turn of the mate" */
export function teethForRatio(ratio, el) {
  const z = el.z;
  return Math.round(z * ratio);
}

const spurHeight = el => round(el.b - el.a);

/** Part type and sizes of the mate. options: { teeth, height, bore, rackTeeth } */
export function mateParams(el, node, values, kind, options = {}) {
  const bore = options.bore ?? values.mil ?? 5;
  const teeth = Math.round(options.teeth || 0);
  const common = { mod: round(el.m), bos: round(el.backlash) };
  if (el.balik) return ['balik', { mod: round(el.m), z: teeth, h: spurHeight(el), a: round(-el.spread), mil: bore, bos: round(el.backlash) }];
  if (kind === 'spur' || kind === 'sector') {
    const p = { ...common, z: teeth, h: spurHeight(el), mil: bore };
    if (el.tip === 'dogru') p.h = round(el.b - el.a);
    const helix = el.tip === 'ic' ? el.helis : -(el.helis || 0);
    if (helix) p.helis = round(helix);
    if (el.tip === 'crown') {
      Object.assign(p, { z: el.pinion, h: Math.ceil(el.outer - el.inner + 1) });
      delete p.helis;
    }
    if (kind === 'sector') {
      const count = Math.min(Math.floor(teeth * 0.6), options.count || Math.max(5, Math.round(teeth * 0.28)));
      return ['sectorGear', { ...p, count, hubD: round(Math.min(Math.max(16, bore + 6), el.m * (teeth - 2.5) - 0.5)) }];
    }
    const shift = el.tip === 'dis' || el.tip === 'dogru' ? recommendedShift(p.z) : 0;
    if (shift && !el.shift) p.shift = shift;
    if (p.mil / 2 > el.m * (p.z / 2 - 1.25 + (p.shift || 0)) - 1) p.mil = Math.max(0, Math.floor(el.m * (p.z - 2.5) - 2.5));
    return ['disli', p];
  }
  if (kind === 'ring') {
    const p = { ...common, z: teeth, h: spurHeight(el), et: Math.max(3, round(2 * el.m)) };
    if (el.helis) p.helix = round(el.helis);
    return ['icdisli', p];
  }
  if (kind === 'rack') {
    const p = { ...common, n: Math.round(options.rackTeeth || 16), w: spurHeight(el), h: 4 };
    if (el.helis) p.helix = round(-el.helis);
    return ['kremayer', p];
  }
  if (kind === 'crown') {
    const range = crownRange({ kind: 'external', z: el.z, m: el.m, alphaDeg: 20, backlash: el.backlash }, teeth);
    const most = Math.floor((range.outer - range.inner) * 10) / 10;
    return ['crownGear', { ...common, z: teeth, pinion: el.z, w: Math.min(most, Math.max(2, spurHeight(el) - 1)), mil: bore }];
  }
  if (kind === 'bevel') {
    const p = { mod: values.mod, z: values.mate, mate: values.z, w: values.w, shaftAngle: values.shaftAngle, bos: values.bos, mil: bore };
    const s = bevelSpec({ z: Math.round(p.z), mate: Math.round(p.mate), m: p.mod, alphaDeg: 20, shaftDeg: p.shaftAngle });
    const room = s.cone * Math.cos(s.delta) * (1 - p.w / s.cone) * Math.tan(s.root);
    if (p.mil / 2 + 0.8 > room) p.mil = Math.max(0, Math.floor(2 * (room - 1)));
    return ['bevelGear', p];
  }
  const shared = { mod: values.mod, starts: values.starts, d: values.d, hand: values.hand, flank: values.flank, bos: values.bos };
  if (kind === 'wormWheel') return ['wormWheel', { ...shared, z: teeth, h: round(Math.min(values.d * 0.55, 1.3 * (values.d / 2 - 1.25 * values.mod))), mil: bore }];
  const wheelR = el.r;
  const contact = 2 * Math.sqrt(Math.max(0, (wheelR + 1.2 * el.m) ** 2 - (wheelR - el.m) ** 2));
  const length = Math.ceil(contact + 2.6 * Math.PI * el.m * 1);
  const core = values.d / 2 - 1.25 * values.mod;
  return ['worm', { ...shared, L: Math.max(length, 20), mil: bore / 2 + 1 > core ? Math.max(0, Math.floor(2 * (core - 1))) : bore }];
}

function checkCount(kind, el, teeth) {
  const [min, max] = teethRange(kind, el);
  if (!(teeth >= min && teeth <= max)) throw new Error(`Bu eşte diş sayısı ${min} ile ${max} arasında olmalı`);
}

/** Direction that suits a new mate: away from the gears that are already there */
export function freeDirection(el, others) {
  const taken = others.map(o => angleOfDirection(el.n, currentDirection(el, o)));
  if (el.arc) return angleOfDirection(el.n, add(el.e.map(v => v * Math.cos(el.arcMiddle)), crossOf(el), Math.sin(el.arcMiddle) * el.el));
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
export function roomyDirection(el, others, teeth, obstacles) {
  const first = freeDirection(el, others);
  if (el.tip !== 'dis' || el.arc) return first;
  const reach = el.m * (el.z + teeth) / 2;
  const radius = el.m * (teeth / 2 + 1);
  let best = first;
  let most = -Infinity;
  for (let i = 0; i < 8; i++) {
    const angle = (first + i * 45) % 360;
    const centre = add(el.o, directionAt(el.n, angle), reach);
    const room = Math.min(0, ...obstacles.map(q => len(sub(q.o, centre)) - q.r - radius));
    if (room > most + 0.5) {
      most = room;
      best = angle;
    }
  }
  return best;
}
const crossOf = g => [g.n[1] * g.e[2] - g.n[2] * g.e[1], g.n[2] * g.e[0] - g.n[0] * g.e[2], g.n[0] * g.e[1] - g.n[1] * g.e[0]];

/**
 * New nodes that mesh with one gear of the given node.
 * options: { kind, teeth or ratio, angle (degrees around the axis), along (mm on a rack or worm), bore, rackTeeth }
 * make(tur, p) creates a node with id and name
 */
export function addMate(node, el, options, make, deg = {}) {
  const source = findNode(node, el.node) || node;
  const values = valuesOf(source, deg);
  const kinds = mateKinds(el, source);
  const kind = options.kind || kinds[0]?.[0];
  if (!kinds.some(([k]) => k === kind)) throw new Error('Bu dişliye bu türden eş eklenemez');
  const u = el.tip === 'dogru' ? el.ust : directionAt(el.n, options.angle ?? freeDirection(el, []));
  if (kind === 'set') {
    const parts = completeSet(source, el, values, { make, elementOf: d => elementsOf(d, deg)[0], u, only: options.only, deg });
    return el.tip.startsWith('cycloid') ? parts : parts.map(d => engage(node, d, deg));
  }
  const wanted = { ...options };
  if (hasTeethChoice(kind, el)) {
    wanted.teeth = Math.round(options.teeth || teethForRatio(options.ratio || 1, el));
    checkCount(kind, el, wanted.teeth);
  }
  const [tur, p] = mateParams(el, source, values, kind, wanted);
  const fresh = make(tur, p);
  const mate = elementsOf(fresh, deg)[0];
  const placed = moveNode(fresh, motionBetween(mate, seatFrame(el, mate, u, options.along || 0)), deg);
  return [engage(node, placed, deg)];
}

/** Turns "moving" about its own axis until its teeth stand in the gaps of "fixed" */
export function engage(fixed, moving, deg = {}) {
  const free = { ...moving };
  delete free.kilit;
  const [, turned] = hizala([fixed, free], context(deg), fixed.id);
  return moving.kilit ? { ...turned, kilit: true } : turned;
}

// ---- fitting two gears that are already there

export function judge(a, b, deg = {}) {
  let best = null;
  for (const ea of elementsOf(a, deg)) {
    for (const eb of elementsOf(b, deg)) {
      const report = checkPair(ea, eb);
      const score = (report.ok ? 0 : 10) + (report.possible ? 0 : 100) + report.reasons.length + (report.reasons.some(r => r.code === 'far' || r.code === 'level') ? 3 : 0);
      if (!best || score < best.score) best = { ...report, ea, eb, score };
    }
  }
  return best;
}

/** Changes b (and what only a can change) so that the pair meshes. Result: { a, b } or an error in Turkish */
export function fitPair(a, b, deg = {}) {
  const report = judge(a, b, deg);
  if (!report?.possible) throw new Error(report?.reasons[0]?.text || 'Bu iki parça birlikte çalışmaz');
  const { ea, eb } = report;
  const na = findNode(a, ea.node);
  const nb = findNode(b, eb.node);
  const u = currentDirection(ea, eb);
  const change = matchParams(ea, eb, { a: valuesOf(na, deg), b: valuesOf(nb, deg) }, { a: na.tur, b: nb.tur });
  const a2 = patchParams(a, ea.node, change.a);
  const b2 = patchParams(b, eb.node, change.b);
  return { a: a2, b: seatNode(a2, b2, u, deg), changed: change };
}

function seatNode(a, b, u, deg, pick) {
  const [ea, eb] = pick || [judge(a, b, deg).ea, judge(a, b, deg).eb];
  const along = ea.tip === 'dogru' ? dot(sub(eb.o, ea.o), ea.yon) : 0;
  const limit = ea.tip === 'dogru' ? Math.max(0, ea.L / 2 - ea.m * Math.PI) : 0;
  const frame = seatFrame(ea, eb, u, Math.max(-limit, Math.min(limit, along)));
  // Keep the height of a gear that already faces its mate
  if (['dis+dis', 'dis+ic', 'ic+dis'].includes(`${ea.tip}+${eb.tip}`)) {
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
  return engage(a, moveNode(b, motionBetween(eb, frame), deg), deg);
}

// ---- re-fitting a train after one gear was changed

const TOOTHED_LINKS = new Set(['disli', 'kremayer', 'bevel', 'worm', 'crown', 'geneva', 'ratchet']);

export const linksOf = (nodes, deg = {}) => mekanizma(nodes, context(deg)).bag;

/** Gears that meshed with the changed one before and do not any more */
export function brokenLinks(before, after, id, deg = {}) {
  const now = linksOf(after, deg);
  const old = linksOf(before, deg).filter(l => TOOTHED_LINKS.has(l.tip) && (l.a === id || l.b === id));
  return old.filter(l => {
    const [x, y] = [l.a, l.b].map(i => after.find(d => d.id === i));
    if (!x || !y) return false;
    return !now.some(q => q.tip === l.tip && (q.a === l.a && q.b === l.b || q.a === l.b && q.b === l.a)) || !judge(x, y, deg)?.ok;
  });
}

/**
 * Walks from the changed gear through the old links and seats every neighbour again.
 * Bodies on the same shaft move along. Result: { nodes, moved: [id], left: [name] }
 */
export function refit(before, after, id, deg = {}) {
  const links = linksOf(before, deg);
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
      if (link.tip === 'mil') {
        seen.add(other);
        const next = follow(old.get(at), a, b, deg);
        if (next !== b && b.kilit) left.add(b.ad);
        else if (next !== b) {
          nodes.set(other, next);
          moved.push(other);
        }
        queue.push(other);
        continue;
      }
      if (!TOOTHED_LINKS.has(link.tip)) continue;
      seen.add(other);
      const [ea, eb] = link.a === at ? [link.da || (link.donen === at ? link.d : link.k), link.db || (link.donen === at ? link.k : link.d)] : [link.db || (link.donen === at ? link.d : link.k), link.da || (link.donen === at ? link.k : link.d)];
      if (b.kilit) {
        left.add(b.ad);
        continue;
      }
      try {
        const next = refitOne(a, b, ea, eb, deg);
        nodes.set(at, next.a);
        nodes.set(other, next.b);
        moved.push(other);
        queue.push(other);
      } catch {
        left.add(b.ad);
      }
    }
  }
  const result = after.map(d => nodes.get(d.id));
  for (const link of links) {
    if (!TOOTHED_LINKS.has(link.tip) || !seen.has(link.a) || !seen.has(link.b)) continue;
    const report = judge(nodes.get(link.a), nodes.get(link.b), deg);
    if (!report?.ok) left.add(nodes.get(link.b).ad);
  }
  return { nodes: result, moved, left: [...left] };
}

/** ea, eb: the elements before the change; they give the direction and tell which gear of a group is meant */
function refitOne(a, b, ea, eb, deg) {
  const u = currentDirection(ea, eb);
  const pick = () => [elementsOf(a2, deg).find(o => o.node === ea.node), elementsOf(b2, deg).find(o => o.node === eb.node)];
  let a2 = a;
  let b2 = b;
  const [na, nb] = [findNode(a, ea.node), findNode(b, eb.node)];
  const [fa, fb] = pick();
  const change = matchParams(fa, fb, { a: valuesOf(na, deg), b: valuesOf(nb, deg) }, { a: na.tur, b: nb.tur });
  a2 = patchParams(a, ea.node, change.a);
  b2 = patchParams(b, eb.node, change.b);
  return { a: a2, b: seatNode(a2, b2, u, deg, pick()) };
}

/** Moves a body on the same shaft by as much as the shaft moved */
function follow(was, is, body, deg) {
  const frame = d => {
    const o = ogeler(d, null, deg, part)[0];
    return o && { o: o.o, n: o.n, e: o.e };
  };
  const [from, to] = [frame(was), frame(is)];
  if (!from || !to) return body;
  const shift = sub(to.o, from.o);
  if (len(shift) < 1e-4 && Math.abs(dot(from.n, to.n) - 1) < 1e-6) return body;
  if (Math.abs(dot(from.n, to.n) - 1) < 1e-6) return moveNode(body, { q: [0, 0, 0, 1], t: shift }, deg);
  return moveNode(body, motionBetween(from, to), deg);
}

