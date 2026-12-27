// The judge: do these two gears mesh? If not, says why in Turkish and which change would make them fit. No DOM.
import { RAD, workingAngle, contactRatio, overlapRatio, pairBacklash, tipClearance, sweepOverlap } from './involute.js';
import { bevelContactRatio, bevelSpec } from './bevel.js';
import { dot, sub, add, len, show, idealDistance, toothSpec, sectorRoom, specialRelation } from './links.js';
import { contactDirection } from './solve.js';
import { seatFrame, currentDirection } from './place.js';

const TOOTHED = new Set(['outer', 'inner', 'straight']);
const TOUCHING = 0.02; // mm: overlap that is still only rounding

/** What the change of a parameter is called on the button */
const FIX_LABELS = {
  module: 'Modülünü eşitle',
  helix: 'Helisini eşitle',
  mate: 'Eşine uydur',
  starts: 'Eşine uydur',
  wormD: 'Eşine uydur',
  hand: 'Yönünü eşitle',
  flank: 'Eşine uydur',
  shaft: 'Açısını eşitle',
  shift: 'Kaydırmayı sıfırla',
  slots: 'Eşine uydur',
  reach: 'Eşine uydur',
  pin: 'Eşine uydur',
  teeth: 'Eşine uydur',
  size: 'Eşine uydur',
  distance: 'Yerine oturt',
  place: 'Yerine oturt',
  angle: 'Yerine oturt',
  flip: 'Yerine oturt',
  level: 'Yerine oturt',
  far: 'Yerine oturt',
};
const PLACE_ONLY = new Set(['distance', 'place', 'angle', 'flip', 'level', 'far', 'end']);

/**
 * a, b: elements from links.js. Result:
 * { possible, ok, reasons: [{ code, text }], warnings: [text], info: { ratio, distance, ideal, contact, backlash, … }, fix: { label, place } | null }
 */
export function checkPair(a, b) {
  const result = TOOTHED.has(a.kind) && TOOTHED.has(b.kind) ? checkToothed(a, b) : checkSpecial(a, b);
  result.ok = result.possible && !result.reasons.length;
  const first = result.reasons.find(r => !PLACE_ONLY.has(r.code)) || result.reasons[0];
  result.fix =
    result.possible && first && FIX_LABELS[first.code]
      ? { label: FIX_LABELS[first.code], place: PLACE_ONLY.has(first.code) }
      : null;
  return result;
}

const impossible = text => ({ possible: false, reasons: [{ code: 'kind', text }], warnings: [], info: {} });

const NAMES = {
  outer: 'düz dişli',
  inner: 'iç dişli',
  straight: 'kremayer',
  bevel: 'konik dişli',
  worm: 'sonsuz vida',
  wormWheel: 'sonsuz vida çarkı',
  crown: 'taç dişli',
  pulley: 'kasnak',
  planetarySet: 'planet takımı',
  ratchet: 'cırcır çarkı',
  pawl: 'cırcır tırnağı',
  genevaDriver: 'Cenevre sürücüsü',
  genevaWheel: 'Cenevre çarkı',
  cycloidHousing: 'sikloid gövdesi',
  cycloidDisc: 'sikloid diski',
  cycloidCam: 'sikloid kamı',
  cycloidOutput: 'sikloid çıkışı',
};
const PARTNER = {
  bevel: 'Konik dişli yalnız konik dişliyle çalışır',
  worm: 'Sonsuz vida yalnız kendi çarkıyla çalışır',
  wormWheel: 'Bu çark yalnız sonsuz vidayla çalışır',
  crown: 'Taç dişli yalnız düz dişliyle çalışır',
  pulley: 'Kasnak kayış ya da zincirle çalışır, dişli değildir',
  planetarySet: 'Planet takımı kendi içinde kapalıdır',
  ratchet: 'Cırcır çarkı tırnakla çalışır',
  pawl: 'Cırcır tırnağı cırcır çarkıyla çalışır',
  genevaDriver: 'Cenevre sürücüsü Cenevre çarkıyla çalışır',
  genevaWheel: 'Cenevre çarkı Cenevre sürücüsüyle çalışır',
};

function checkSpecial(a, b) {
  if (a.kind.startsWith('cycloid') || b.kind.startsWith('cycloid'))
    return impossible('Sikloid parçaları takım olarak çalışır. Birini seçip takımı tamamla');
  const u = a.n && currentDirectionSafe(a, b);
  const seat = u && seatFrame(a, b, u);
  if (!seat) {
    const odd = PARTNER[a.kind] ? a : b;
    return impossible(
      PARTNER[odd.kind] || `${NAMES[a.kind] || 'Bu parça'} ile ${NAMES[b.kind] || 'bu parça'} birlikte çalışmaz`,
    );
  }
  // Judged once where it stands and once where it should stand: so the sizes are checked even when the parts are far apart
  const here = specialRelation(a, b);
  const there = specialRelation(a, { ...b, ...seat });
  const reasons = (there?.reasons || [])
    .filter(([code]) => !PLACE_ONLY.has(code))
    .map(([code, text]) => ({ code, text }));
  if (!here) reasons.push({ code: 'far', text: 'birbirinden uzak ya da yanlış yönde duruyorlar' });
  else for (const [code, text] of here.reasons) if (PLACE_ONLY.has(code)) reasons.push({ code, text });
  if (here && !reasons.length && here.reasons.length)
    reasons.push(...here.reasons.map(([code, text]) => ({ code: 'place', text })));
  const info = specialInfo(here || there, a);
  const warnings = [];
  if (info.contact && info.contact < 1.1) warnings.push('Kavrama az, diş sayısını artır');
  return { possible: true, reasons, warnings, info };
}

const currentDirectionSafe = (a, b) => {
  try {
    return currentDirection(a, b);
  } catch {
    return null;
  }
};

function specialInfo(r, a) {
  if (!r) return {};
  const { first, second } = r;
  const info = { ratio: r.first === a ? r.ratio : 1 / r.ratio, distance: r.distance, ideal: r.ideal };
  if (r.type === 'bevel') {
    info.contact = bevelContactRatio(
      bevelSpec({ z: first.z, mate: first.mate, m: first.m, alphaDeg: 20, shaftDeg: first.shaftDeg }),
    );
    info.backlash = first.backlash + second.backlash;
    info.shaftDeg = first.shaftDeg;
    delete info.distance;
  }
  if (r.type === 'worm') {
    info.backlash = first.backlash + second.backlash;
    info.selfLocking = first.leadDeg < 6;
    info.leadDeg = first.leadDeg;
  }
  if (r.type === 'crown') {
    info.backlash = first.backlash + second.backlash;
    info.distance = r.height;
  }
  if (r.type === 'genevaDriver') info.ratio = r.first === a ? 1 / first.slots : first.slots;
  if (r.type === 'ratchet') {
    delete info.ratio;
    info.step = 360 / first.teeth;
  }
  return info;
}

function checkToothed(a, b) {
  if (a.kind !== 'outer' && b.kind !== 'outer')
    return impossible(
      a.kind === b.kind
        ? `İki ${NAMES[a.kind]} birbiriyle çalışmaz. Araya düz dişli gerekir`
        : 'İç dişli kremayerle çalışmaz',
    );
  const reasons = [];
  const warnings = [];
  const internal = a.kind === 'inner' || b.kind === 'inner';
  const rack = a.kind === 'straight' ? a : b.kind === 'straight' ? b : null;
  const m = Math.max(a.m, b.m);
  if (!!a.herringboneGear !== !!b.herringboneGear)
    reasons.push({ code: 'kind', text: 'balıksırtı dişli yalnız balıksırtı dişliyle çalışır' });
  else if (a.alphaDeg !== b.alphaDeg)
    reasons.push({ code: 'pressure', text: `kavrama açıları farklı (${a.alphaDeg}° ve ${b.alphaDeg}°)` });
  if (Math.abs(a.m - b.m) > 0.002 * m)
    reasons.push({ code: 'module', text: `modülleri farklı (${show(a.m)} ve ${show(b.m)}), diş adımları tutmaz` });
  if (a.herringboneGear && b.herringboneGear) {
    if (Math.abs(a.spread + b.spread) > 0.5)
      reasons.push({ code: 'helix', text: 'V yönleri ya da açıları uymuyor. Birinin açısı ötekinin eksilisi olmalı' });
  } else if (
    !a.herringboneGear &&
    !b.herringboneGear &&
    Math.abs(a.helixAngle - (internal ? b.helixAngle : -b.helixAngle)) > 0.5
  ) {
    reasons.push({
      code: 'helix',
      text: `helisleri uymuyor (${show(a.helixAngle)}° ve ${show(b.helixAngle)}°). ${internal ? 'İç dişlide ikisi aynı olmalı' : 'Biri ötekinin eksilisi olmalı'}`,
    });
  }
  const hopeless = reasons.some(r => r.code === 'kind' || r.code === 'pressure');
  const sameTeeth = !reasons.some(r => r.code === 'module' || r.code === 'pressure' || r.code === 'kind');

  const ideal = idealDistance(a, b);
  const specA = toothSpec(a);
  const specB = toothSpec(b);
  const info = { ratio: rack ? null : a.z / b.z, ideal };
  if (rack) info.travel = 2 * Math.PI * (rack === a ? b : a).r;
  if (sameTeeth) {
    const clash = sweepOverlap(specA, specB, ideal);
    if (clash > TOUCHING)
      reasons.push({
        code: 'clash',
        text: internal
          ? `diş sayıları çok yakın (${a.z} ve ${b.z}), dişler ${show(clash)} mm çarpışıyor`
          : `dişler ${show(clash)} mm çarpışıyor. Küçük dişlinin diş dibini takım kesimi yap`,
      });
  }

  const angle = Math.abs(dot(a.n, b.n));
  if (angle < 0.9999) {
    reasons.push({
      code: 'angle',
      text: `milleri paralel değil (${show(Math.acos(Math.min(1, angle)) / RAD)}° açı var)`,
    });
    return finish();
  }
  const w = sub(b.o, a.o);
  const s = Math.sign(dot(a.n, b.n));
  const k = dot(w, a.n);
  const ends = [k + s * b.a, k + s * b.b].sort((p, q) => p - q);
  const shared = Math.min(a.b, ends[1]) - Math.max(a.a, ends[0]);
  let distance;
  if (rack) {
    const gear = rack === a ? b : a;
    const v = sub(gear.o, rack.o);
    distance = dot(v, rack.top);
    if (distance > -gear.r && Math.abs(dot(v, rack.direction)) > rack.L / 2)
      reasons.push({ code: 'end', text: 'dişli kremayerin ucundan taşmış' });
  } else distance = len(add(w, a.n, -k));
  info.distance = distance;
  info.width = shared;
  const off = distance - ideal;
  if (shared < 0.2) reasons.push({ code: 'level', text: 'dişler aynı hizada değil, yüzleri karşılaşmıyor' });
  if (sameTeeth) {
    const far = Math.abs(off) > 2.2 * m;
    info.contact = far ? 0 : contactRatio(specA, specB, distance);
    if (a.helixAngle && !a.herringboneGear) info.overlap = overlapRatio(Math.max(0, shared), a.helixAngle, a.m);
    info.backlash = far ? NaN : pairBacklash(specA, specB, distance);
    const clearance = far ? [1, 1] : tipClearance(specA, specB, distance);
    const tight = off * (internal ? -1 : 1) < 0;
    const text = `eksen aralığı ${show(ideal)} mm olmalı, şu an ${show(distance)} mm`;
    if (far) reasons.push({ code: 'distance', text });
    else if (Number.isNaN(info.backlash) || info.backlash < -0.005 || Math.min(...clearance) < -0.005)
      reasons.push({ code: 'distance', text: `${text}. Dişler birbirine giriyor` });
    else if (
      Math.abs(off) > 0.02 &&
      !reasons.some(r => r.code === 'clash') &&
      sweepOverlap(specA, specB, distance) > TOUCHING
    )
      reasons.push({ code: 'distance', text: `${text}. Dişler çarpışıyor` });
    else if (info.contact < 1.02 && Math.abs(off) > 0.05)
      reasons.push({ code: 'distance', text: `${text}. Dişler yetişmiyor` });
    else if (Math.abs(off) > 0.05)
      warnings.push(
        tight
          ? `Aralık ${show(Math.abs(off))} mm dar, boşluk azalmış`
          : `Aralık ${show(Math.abs(off))} mm geniş, boşluk artmış`,
      );
    if (!reasons.length && info.contact < 1.15)
      warnings.push('Kavrama az: hareket kesik kesik geçebilir. Diş sayısını artır');
    if (!reasons.length && info.backlash < 0.08) warnings.push('Diş boşluğu az: basılınca sıkışabilir. Boşluğu artır');
    if (!Number.isNaN(info.backlash) && !rack) info.pressureDeg = workingAngle(specA, specB, distance) / RAD;
  }
  for (const [g, o] of [
    [a, b],
    [b, a],
  ]) {
    if (g.arc && !reasons.length && !sectorRoom(g, contactDirection(g, o)).faces)
      reasons.push({ code: 'place', text: 'sektörün dişleri karşı dişliye bakmıyor' });
  }
  return finish();

  function finish() {
    return { possible: !hopeless && !reasons.some(r => r.code === 'clash' && internal), reasons, warnings, info };
  }
}

/**
 * Parameter changes that let b work with a. values: evaluated part parameters { a, b }, types { a, b }.
 * Result: { a: {…}, b: {…} } with only the changed keys. Placement is a separate step
 */
export function matchParams(ea, eb, values, types) {
  const pa = {};
  const pb = {};
  const set = (target, current, key, value) => {
    if (current[key] === undefined || current[key] !== value) target[key] = value;
  };
  const num = v => Math.round(v * 1e4) / 1e4;
  const pair = `${ea.kind}+${eb.kind}`;
  const scaleB = values.b.module ? eb.m / values.b.module : 1;
  if (values.b.module && Math.abs(ea.m - eb.m) > 1e-6) set(pb, values.b, 'module', num(ea.m / scaleB));
  if (TOOTHED.has(ea.kind) && TOOTHED.has(eb.kind)) {
    if (eb.herringboneGear && ea.herringboneGear) set(pb, values.b, 'a', num(-ea.spread * (eb.el || 1)));
    else if (Math.abs(ea.helixAngle - (pair.includes('inner') ? eb.helixAngle : -eb.helixAngle)) > 0.01) {
      const wanted = pair.includes('inner') ? ea.helixAngle : -ea.helixAngle;
      set(pb, values.b, eb.kind === 'outer' ? 'helixAngle' : 'helix', num(wanted * (eb.el || 1)));
    }
    if (
      ea.toothKind !== 'internal' &&
      ea.toothKind !== 'rack' &&
      eb.toothKind === 'external' &&
      types.a === 'gear' &&
      types.b === 'gear'
    ) {
      const spec = [toothSpec({ ...ea }), toothSpec({ ...eb, m: ea.m })];
      if (sweepOverlap(...spec, idealDistance({ ...ea }, { ...eb, m: ea.m, r: (ea.m * eb.z) / 2 })) > TOUCHING) {
        const small = ea.z <= eb.z ? [pa, values.a] : [pb, values.b];
        set(...small, 'root', 'cut');
      }
    }
  }
  if (pair === 'bevel+bevel') {
    set(pa, values.a, 'mate', eb.z);
    set(pb, values.b, 'mate', ea.z);
    set(pb, values.b, 'shaftAngle', values.a.shaftAngle);
    set(pb, values.b, 'w', values.a.w);
  }
  if (pair === 'worm+wormWheel' || pair === 'wormWheel+worm')
    for (const key of ['starts', 'd', 'hand', 'flank']) set(pb, values.b, key, values.a[key]);
  if (pair === 'crown+outer') {
    set(pa, values.a, 'pinion', eb.z);
    if (values.b.helixAngle) pb.helixAngle = 0;
    if (values.b.shift) pb.shift = 0;
  }
  if (pair === 'outer+crown') {
    set(pb, values.b, 'pinion', ea.z);
    if (values.a.helixAngle) pa.helixAngle = 0;
    if (values.a.shift) pa.shift = 0;
  }
  if (/^geneva/.test(pair)) for (const key of ['n', 'a', 'pin']) set(pb, values.b, key, values.a[key]);
  if (pair === 'ratchet+pawl' || pair === 'pawl+ratchet')
    for (const key of ['n', 'd']) set(pb, values.b, key, values.a[key]);
  return { a: pa, b: pb };
}
