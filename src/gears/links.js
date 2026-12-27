// Which gears in the scene touch each other, how fast they turn and where their teeth must stand.
// Works on "elements": the toothed part of a body in world coordinates. No DOM, no kernel.
//   o origin, n axis, e the part's +X direction (tooth 0), a..b extent along the axis, el -1 when the part is mirrored
import { TAU, RAD, centreDistance } from './involute.js';
import * as mech from './mechanism.js';

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const sub = (a, b) => a.map((v, i) => v - b[i]);
export const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
export const len = a => Math.hypot(...a);
export const unit = a => {
  const l = len(a) || 1;
  return a.map(v => v / l);
};
export const wrap = (v, p) => v - Math.round(v / p) * p;
const across = (v, n) => add(v, n, -dot(v, n)); // the part of v that is perpendicular to n
export const show = v => String(Math.round(v * 100) / 100).replace('.', ',');

/** Angle of direction u around the axis of g, measured from its +X */
export const angleOf = (g, u) => Math.atan2(dot(u, cross(g.n, g.e)), dot(u, g.e));

const LENGTHS = [
  'm',
  'r',
  'cone',
  'face',
  'wormR',
  'tipRadius',
  'd',
  'eye',
  'pin',
  'ecc',
  'radius',
  'pinD',
  'holeD',
  'camD',
  'inner',
  'outer',
  'backlash',
  'rimWall',
  'reach',
];
const EVEN_SCALE = new Set([
  'bevel',
  'worm',
  'wormWheel',
  'crown',
  'ratchet',
  'pawl',
  'genevaDriver',
  'genevaWheel',
  'cycloidHousing',
  'cycloidDisc',
  'cycloidCam',
  'cycloidOutput',
]);

/**
 * Puts a part's gear description into the world.
 * frame: { o, n, e, el, scale, axial } with the radial and axial scale of the part
 */
export function worldElement(desc, frame) {
  const { scale: s, axial, el: element } = frame;
  const { kind: toothKind, ...rest } = desc;
  if (EVEN_SCALE.has(desc.type) && Math.abs(s - axial) > 1e-4 * s) return null;
  const g = {
    ...rest,
    toothKind,
    o: frame.o,
    n: frame.n,
    e: frame.e,
    el: element,
    kind: desc.type,
    a: (desc.from || 0) * axial,
    b: desc.width * axial,
  };
  for (const key of LENGTHS) if (typeof g[key] === 'number') g[key] *= s;
  for (const key of ['apex', 'pitchZ', 'plate', 'floor', 'width']) if (typeof g[key] === 'number') g[key] *= axial;
  if (desc.kind) {
    g.r = (g.m * g.z) / 2;
    g.helixAngle = (Math.atan((Math.tan((desc.helixDeg || 0) * RAD) * s) / axial) / RAD) * element;
  }
  if (g.hand) g.hand *= element;
  return g;
}

export const toothSpec = g => ({
  kind: g.toothKind || 'external',
  z: g.z,
  m: g.m,
  alphaDeg: g.alphaDeg ?? 20,
  shift: g.shift || 0,
  backlash: g.backlash || 0,
  generated: g.generated,
});

/** Distance the axes should have. For a rack: axis to its pitch line */
export function idealDistance(a, b) {
  if (a.shift || b.shift) return centreDistance(toothSpec(a), toothSpec(b));
  if (a.toothKind === 'rack' || b.toothKind === 'rack') return a.toothKind === 'rack' ? b.r : a.r;
  return a.toothKind === 'internal' || b.toothKind === 'internal' ? Math.abs(a.r - b.r) : a.r + b.r;
}

/** Contact point data of a sector gear: does a tooth face direction u, and how far can it turn each way? */
export function sectorRoom(g, u) {
  if (!g.arc) return null;
  const half = (g.arc / g.z) * Math.PI;
  const at = wrap(angleOf(g, u) * g.el - g.arcMiddle, TAU) * g.el;
  return { faces: Math.abs(at) <= half, from: at - half + Math.PI / g.z, to: at + half - Math.PI / g.z };
}

// ---- how the two parts stand to each other. Every function returns null when they are not near enough to be meant as a pair,
// otherwise { ok, reasons: [text], ...geometry }

const isType = (a, b, x, y) => (a.kind === x && b.kind === y ? [a, b] : b.kind === x && a.kind === y ? [b, a] : null);

function bevelPair(a, b) {
  const apexA = add(a.o, a.n, a.apex);
  const apexB = add(b.o, b.n, b.apex);
  const between = Math.acos(Math.max(-1, Math.min(1, dot(a.n, b.n)))) / RAD;
  const gap = len(sub(apexA, apexB));
  const m = Math.max(a.m, b.m);
  const near = gap < 4 * m && between > 20 && between < 160;
  if (!near) return null;
  const reasons = [];
  if (Math.abs(a.m - b.m) > 0.01 * m) reasons.push(['module', `modülleri farklı (${show(a.m)} ve ${show(b.m)})`]);
  if (a.mate !== b.z || b.mate !== a.z)
    reasons.push(['mate', `koni açıları birbirine göre değil. Birinin eş diş sayısı ${a.z}, ötekinin ${b.z} olmalı`]);
  if (Math.abs(a.shaftDeg - b.shaftDeg) > 0.1) reasons.push(['shaft', 'miller arası açıları farklı']);
  else if (Math.abs(between - a.shaftDeg) > 0.3)
    reasons.push(['angle', `milleri arasında ${show(a.shaftDeg)}° olmalı, şu an ${show(between)}°`]);
  if (!reasons.length && gap > 0.05)
    reasons.push(['place', `koni uçları aynı noktada buluşmalı, arada ${show(gap)} mm var`]);
  return { gap, loose: gap <= 0.4 * m, reasons, ratio: a.z / b.z };
}

function wormPair(worm, wheel) {
  if (Math.abs(dot(worm.n, wheel.n)) > 0.2) return null;
  const mid = add(wheel.o, wheel.n, wheel.b / 2);
  const w = sub(worm.o, mid);
  const u = unit(across(w, wheel.n).map((v, i) => v - worm.n[i] * dot(w, worm.n)));
  const foot = -dot(w, worm.n); // where the wheel centre falls on the worm axis
  const lift = dot(w, wheel.n);
  const distance = dot(w, u);
  const ideal = wheel.wormR + wheel.r;
  if (
    Math.abs(distance - ideal) > 3 * wheel.m ||
    Math.abs(lift) > wheel.b ||
    foot < worm.a - wheel.r ||
    foot > worm.b + wheel.r
  )
    return null;
  const reasons = [];
  if (Math.abs(worm.m - wheel.m) > 0.01 * wheel.m)
    reasons.push(['module', `modülleri farklı (${show(worm.m)} ve ${show(wheel.m)})`]);
  if (worm.z !== wheel.starts)
    reasons.push(['starts', `çark ${wheel.starts} ağızlı vidaya göre, vida ${worm.z} ağızlı`]);
  if (Math.abs(worm.r - wheel.wormR) > 0.01 * worm.r)
    reasons.push(['wormD', `çark ${show(2 * wheel.wormR)} mm çaplı vidaya göre, vida ${show(2 * worm.r)} mm`]);
  if (worm.hand !== wheel.hand) reasons.push(['hand', 'biri sağ, öteki sol yönlü']);
  if (worm.printable !== wheel.printable) reasons.push(['flank', 'diş yanakları farklı']);
  if (Math.abs(dot(worm.n, wheel.n)) > 0.005) reasons.push(['angle', 'milleri birbirine dik olmalı']);
  const side = Math.sign(dot(worm.n, cross(wheel.n, u)));
  if (worm.printable && wheel.printable && side < 0) reasons.push(['flip', 'vida ters duruyor, uçtan uca çevrilmeli']);
  const reach = Math.min(foot - worm.a, worm.b - foot);
  if (reach < 1.2 * wheel.m * Math.PI) reasons.push(['reach', 'vidanın ucu çarkın önüne yetişmiyor']);
  const off = Math.max(Math.abs(distance - ideal), Math.abs(lift));
  if (Math.abs(distance - ideal) > 0.05)
    reasons.push(['distance', `eksen aralığı ${show(ideal)} mm olmalı, şu an ${show(distance)} mm`]);
  else if (Math.abs(lift) > 0.05)
    reasons.push(['place', `vida çarkın ortasına gelmeli, ${show(Math.abs(lift))} mm kaymış`]);
  return { u, foot, side, distance, ideal, loose: off <= 0.3 * wheel.m, reasons, ratio: worm.z / wheel.z };
}

function crownPair(crown, gear) {
  if (Math.abs(dot(crown.n, gear.n)) > 0.2) return null;
  const top = add(crown.o, crown.n, crown.pitchZ);
  const w = sub(gear.o, top);
  const height = dot(w, crown.n);
  const flat = across(w, crown.n);
  const middle = add(flat, gear.n, (gear.a + gear.b) / 2);
  const u = unit(across(middle, crown.n));
  const s = Math.sign(dot(gear.n, u));
  const missed = len(add(flat, u, -dot(flat, u)));
  const ideal = gear.r + (gear.shift || 0) * gear.m;
  if (Math.abs(height - ideal) > 2 * crown.m || missed > 3 * crown.m) return null;
  const ends = [gear.a, gear.b].map(v => dot(add(flat, gear.n, v), u)).sort((p, q) => p - q);
  const shared = Math.min(ends[1], crown.outer) - Math.max(ends[0], crown.inner);
  if (shared < 0.2) return null;
  const reasons = [];
  if (Math.abs(crown.m - gear.m) > 0.01 * crown.m)
    reasons.push(['module', `modülleri farklı (${show(crown.m)} ve ${show(gear.m)})`]);
  if (gear.z !== crown.pinion) reasons.push(['mate', `taç dişli ${crown.pinion} dişli eşe göre, eş ${gear.z} dişli`]);
  if (Math.abs(gear.helixAngle) > 0.5 || gear.herringboneGear)
    reasons.push(['helix', 'taç dişli yalnız düz dişliyle çalışır, helisi sıfır yap']);
  if (gear.shift) reasons.push(['shift', 'taç dişlinin eşinde profil kaydırma olmamalı']);
  if (gear.arc) reasons.push(['mate', 'taç dişli sektör dişliyle çalışmaz']);
  if (Math.abs(dot(crown.n, gear.n)) > 0.005) reasons.push(['angle', 'milleri birbirine dik olmalı']);
  if (Math.abs(height - ideal) > 0.05)
    reasons.push([
      'distance',
      `eşin ekseni diş ortasından ${show(ideal)} mm yukarıda olmalı, şu an ${show(height)} mm`,
    ]);
  else if (missed > 0.05) reasons.push(['place', `milleri kesişmeli, arada ${show(missed)} mm var`]);
  return {
    u,
    s,
    height,
    ideal,
    shared,
    loose: Math.abs(height - ideal) <= 0.3 * crown.m && missed <= 0.3 * crown.m,
    reasons,
    ratio: crown.z / gear.z,
  };
}

function parallel(a, b) {
  const s = Math.sign(dot(a.n, b.n));
  if (Math.abs(dot(a.n, b.n)) < 0.9999) return null;
  const w = sub(b.o, a.o);
  const flat = across(w, a.n);
  const k = dot(w, a.n);
  const ends = [k + s * b.a, k + s * b.b].sort((p, q) => p - q);
  return { s, flat, distance: len(flat), shared: Math.min(a.b, ends[1]) - Math.max(a.a, ends[0]) };
}

function genevaPair(driver, wheel) {
  const p = parallel(driver, wheel);
  if (!p || Math.abs(p.distance - driver.reach) > 0.25 * driver.reach) return null;
  const reasons = [];
  if (driver.slots !== wheel.slots)
    reasons.push(['slots', `durak sayıları farklı (${driver.slots} ve ${wheel.slots})`]);
  if (Math.abs(driver.reach - wheel.reach) > 0.05) reasons.push(['reach', 'eksen aralığı ölçüleri farklı']);
  if (Math.abs(driver.pin - wheel.pin) > 0.02) reasons.push(['pin', 'pim çapları farklı']);
  if (p.shared < 0.2) reasons.push(['level', 'pim çarkın yuvasına ulaşmıyor']);
  if (Math.abs(p.distance - driver.reach) > 0.05)
    reasons.push(['distance', `eksen aralığı ${show(driver.reach)} mm olmalı, şu an ${show(p.distance)} mm`]);
  return { ...p, ideal: driver.reach, loose: Math.abs(p.distance - driver.reach) <= 0.1, reasons };
}

function ratchetPair(wheel, pawl) {
  const p = parallel(wheel, pawl);
  if (!p) return null;
  const size = { d: wheel.d, n: wheel.teeth, eye: pawl.eye };
  const { pivot } = mech.pawlShape(size);
  const ideal = len(pivot);
  if (Math.abs(p.distance - ideal) > 0.35 * ideal) return null;
  const reasons = [];
  if (wheel.teeth !== pawl.teeth)
    reasons.push(['teeth', `tırnak ${pawl.teeth} dişli çarka göre, çark ${wheel.teeth} dişli`]);
  if (Math.abs(wheel.d - pawl.d) > 0.05)
    reasons.push(['size', `tırnak ${show(pawl.d)} mm çarka göre, çark ${show(wheel.d)} mm`]);
  if (p.s < 0 || wheel.el !== pawl.el) reasons.push(['flip', 'tırnak ters duruyor']);
  if (p.shared < 0.2) reasons.push(['level', 'tırnak çarkla aynı hizada değil']);
  const element = wheel.el;
  const psi = Math.atan2(pivot[1], pivot[0]) * element;
  const dir = unit(p.flat);
  const side = cross(wheel.n, dir);
  const rest = add(
    dir.map(v => v * Math.cos(-psi)),
    side,
    Math.sin(-psi),
  ); // +X of the pair's own drawing
  const wheelAt = -angleOf(wheel, rest);
  const pawlAt = p.s > 0 ? -angleOf(pawl, rest) : 0;
  if (Math.abs(p.distance - ideal) > 0.05)
    reasons.push(['distance', `eksen aralığı ${show(ideal)} mm olmalı, şu an ${show(p.distance)} mm`]);
  else if (Math.abs(pawlAt) > 0.6) reasons.push(['place', 'tırnağın ucu çarka bakmıyor']);
  return {
    ...p,
    size,
    ideal,
    rest,
    wheelAt,
    pawlAt,
    loose: Math.abs(p.distance - ideal) <= 0.1 && Math.abs(pawlAt) <= 0.6,
    reasons,
  };
}

const SPECIAL = [
  ['bevel', 'bevel', bevelPair],
  ['worm', 'wormWheel', wormPair],
  ['crown', 'outer', crownPair],
  ['genevaDriver', 'genevaWheel', genevaPair],
  ['ratchet', 'pawl', ratchetPair],
];

/** Relation of two elements of the new kinds, or null. { type, first, second, reasons, loose, … } */
export function specialRelation(a, b) {
  for (const [x, y, judge] of SPECIAL) {
    const pair = isType(a, b, x, y);
    if (!pair) continue;
    const r = judge(...pair);
    return r && { type: x, first: pair[0], second: pair[1], ...r };
  }
  return null;
}

const PLACEMENT = new Set(['distance', 'place', 'angle', 'level']);

/** Link for the motion solver: { oran, driver, law … } or { warn } or null */
export function specialLink(A, B, a, b) {
  const r = specialRelation(a, b);
  if (!r) return null;
  const hard = r.reasons.filter(([code]) => !PLACEMENT.has(code) || code === 'level' || code === 'angle');
  if (hard.length || !r.loose) return { warn: `${A.name} ve ${B.name}: ${(hard[0] || r.reasons[0])[1]}` };
  const firstIsA = r.first === a;
  const first = firstIsA ? A : B;
  const second = firstIsA ? B : A;
  const link = { a: first.id, b: second.id, kind: r.type, da: r.first, db: r.second, rel: r };
  if (r.type === 'bevel') return { ...link, ratio: -r.first.z / r.second.z };
  if (r.type === 'worm') {
    return {
      ...link,
      ratio: (-r.side * r.first.hand * r.first.z) / r.second.z,
      driver: first.id,
      oneWay: r.first.leadDeg < 20,
      blocked: 'Sonsuz vida çarktan döndürülemez. Motoru vidaya ver',
    };
  }
  if (r.type === 'crown') return { ...link, ratio: (r.s * r.first.z) / r.second.z };
  if (r.type === 'genevaDriver') {
    const start = angleOf(r.first, unit(r.flat)) * -1;
    const n = r.first.slots;
    return {
      ...link,
      kind: 'genevaDrive',
      ratio: -r.s / n,
      driver: first.id,
      oneWay: true,
      start,
      law: x => r.s * (mech.genevaAngle(n, start + x) - mech.genevaAngle(n, start)),
      blocked: 'Cenevre çarkı sürücüyü döndüremez. Motoru sürücüye ver',
    };
  }
  const table = liftTable(r.size);
  const pitch = TAU / r.size.n;
  const element = r.first.el;
  const at = (-element * r.wheelAt) / pitch;
  return {
    ...link,
    ratio: 0,
    driver: first.id,
    oneWay: true,
    freeTurn: -element,
    table,
    at,
    law: x => element * (mech.liftAt(table, at - (element * x) / pitch) - mech.liftAt(table, at)),
    blocked: 'Cırcır tırnağı çarkı döndürmez. Motoru çarka ver',
  };
}

const lifts = new Map();
function liftTable(size) {
  const key = [size.d, size.n, size.eye].map(v => Math.round(v * 1e3)).join();
  let table = lifts.get(key);
  if (!table) {
    if (lifts.size > 40) lifts.clear();
    lifts.set(key, (table = mech.pawlLift(size)));
  }
  return table;
}

// ---- cycloidal drive: found as a whole, because the disc only moves right when cam and housing are both there

const near = (a, b) =>
  ['pins', 'holes'].every(k => a[k] === b[k]) &&
  ['radius', 'pinD', 'ecc', 'camD', 'holeD'].every(k => Math.abs(a[k] - b[k]) < 0.02);

export function cycloidLinks(bodies, warn) {
  const pick = kind => bodies.flatMap(g => g.og.filter(o => o.kind === kind).map(o => ({ g, o })));
  const links = [];
  for (const cam of pick('cycloidCam')) {
    const same = list => list.filter(q => near(q.o, cam.o));
    const coaxial = q => {
      const p = parallel(cam.o, q.o);
      return p && p.distance < 0.05;
    };
    const housing = same(pick('cycloidHousing')).find(coaxial);
    const disc = same(pick('cycloidDisc')).find(q => {
      const p = parallel(cam.o, q.o);
      return p && p.shared > 0.2 && Math.abs(p.distance - cam.o.ecc) < 0.05 && dot(unit(p.flat), cam.o.e) > 0.999;
    });
    if (!disc || !housing) {
      const any = same(pick('cycloidDisc')).find(q => parallel(cam.o, q.o)?.distance < 3 * cam.o.ecc);
      if (any)
        warn(
          `${cam.g.name}: ${housing ? 'disk kamın eksantriğine oturmuyor' : 'sikloid gövdesi olmadan disk nasıl döner bilinmez'}`,
        );
      continue;
    }
    const lobes = cam.o.pins - 1;
    const discTurn = -Math.sign(dot(cam.o.n, disc.o.n)) / lobes;
    links.push({
      a: cam.g.id,
      b: disc.g.id,
      kind: 'cycloid',
      da: cam.o,
      db: disc.o,
      housing: housing.o,
      ratio: discTurn,
      driver: cam.g.id,
      oneWay: true,
      orbit: { o: cam.o.o, n: cam.o.n },
      blocked: 'Sikloid diski kamı döndüremez. Motoru kama ver',
    });
    const output = same(pick('cycloidOutput')).find(coaxial);
    if (output)
      links.push({
        a: cam.g.id,
        b: output.g.id,
        kind: 'cycloidOutput',
        da: cam.o,
        db: output.o,
        ratio: -Math.sign(dot(cam.o.n, output.o.n)) / lobes,
      });
  }
  return links;
}

export const isCycloid = g => g.kind.startsWith('cycloid');

// ---- tooth phase

const LINKS_WITH_TEETH = new Set([
  'gear',
  'rack',
  'bevel',
  'worm',
  'crown',
  'genevaDrive',
  'ratchet',
  'cycloid',
  'cycloidOutput',
]);
export const hasTeeth = link => LINKS_WITH_TEETH.has(link.kind);

/** Is this phase error (radians of the second body) big enough to be seen as teeth standing on teeth? */
export function phaseOff(link, error) {
  const z = link.d ? link.d.z : link.db.z;
  const pitch = TAU / (z || 12);
  return Math.abs(error) > 0.02 * pitch;
}

/** Turn of the second body of a new kind of link that puts its teeth into the gaps of the first one */
export function specialPhase(link) {
  const { da, db, rel } = link;
  const halfPitch = (g, u, centre = 0) => wrap(centre - angleOf(g, u) / (TAU / g.z), 1);
  if (link.kind === 'bevel') {
    const [first, second] = [da, db];
    const u = (g, o) => unit(across(o.n, g.n)).map(v => -v);
    const fa = halfPitch(first, u(first, second));
    const fb = halfPitch(second, u(second, first));
    return (-wrap(fa + fb + 0.5, 1) * TAU) / second.z;
  }
  if (link.kind === 'crown') {
    const [crown, gear] = da.kind === 'crown' ? [da, db] : [db, da];
    const fc = halfPitch(crown, rel.u);
    const fg = halfPitch(
      gear,
      crown.n.map(v => -v),
    );
    const [f1, f2, z] = db === gear ? [fc, fg, gear.z] : [fg, fc, crown.z];
    return (wrap(rel.s * (f1 + 0.5) - f2, 1) * TAU) / z;
  }
  if (link.kind === 'worm') {
    const [worm, wheel] = da.kind === 'worm' ? [da, db] : [db, da];
    const step = Math.PI * worm.m;
    const thread =
      ((worm.hand * worm.z * step) / TAU) *
      angleOf(
        worm,
        rel.u.map(v => -v),
      );
    const fw = wrap((thread - rel.foot) / step, 1);
    const fg = halfPitch(wheel, rel.u, 0.5);
    if (db === wheel) return (wrap(rel.side * fw - 0.5 - fg, 1) * TAU) / wheel.z;
    return (-worm.hand * wrap(rel.side * (fg + 0.5) - fw, 1) * TAU) / worm.z;
  }
  if (link.kind === 'genevaDrive') return genevaPhase(link);
  if (link.kind === 'ratchet') {
    const element = da.el;
    const pitch = TAU / rel.size.n;
    if (db.kind === 'pawl') return element * mech.liftAt(link.table, link.at) - rel.pawlAt;
    return -wrap(rel.wheelAt, pitch);
  }
  if (link.kind === 'cycloid' && db.kind === 'cycloidDisc') {
    // disc centre stands at orbit angle t of the housing; the disc has then turned back by t / lobes
    const { housing } = link;
    const lobes = da.pins - 1;
    const orbit = angleOf(housing, unit(across(sub(db.o, da.o), da.n)));
    const s = Math.sign(dot(housing.n, db.n));
    const own = angleOf(housing, db.e);
    return s * wrap(-orbit / lobes - own, TAU / lobes);
  }
  return 0;
}

function genevaPhase(link) {
  const { da, db, rel } = link;
  const [driver, wheel] = da.kind === 'genevaDriver' ? [da, db] : [db, da];
  const n = driver.slots;
  const toWheel = unit(rel.flat);
  const now = -angleOf(driver, toWheel);
  const wheelAt = -angleOf(
    wheel,
    toWheel.map(v => -v),
  );
  if (db === wheel) return wrap(rel.s * mech.genevaAngle(n, now) - wheelAt, TAU / n);
  const target = wrap(rel.s * wheelAt, TAU / n);
  const half = Math.PI / 2 - Math.PI / n;
  if (Math.abs(target) > Math.PI / n - 1e-3) return Math.cos(now) < Math.cos(half) ? 0 : Math.PI - now;
  let lo = -half;
  let hi = half;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (mech.genevaAngle(n, mid) > target) lo = mid;
    else hi = mid;
  }
  return wrap(lo - now, TAU);
}
