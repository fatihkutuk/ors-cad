// Involute gear maths. No DOM, no geometry kernel. Lengths are mm, angles are radians unless a name ends in "Deg".
//
// A "tooth spec" describes one gear in its transverse plane:
//   { kind: 'external' | 'internal' | 'rack', z, m, alphaDeg, shift, backlash, addendum, dedendum, generated }
//   m is the transverse module, shift the profile shift coefficient x, backlash the thinning of the tooth at the pitch line.
//   addendum and dedendum are in modules and point away from / towards the pitch line of the tooth itself.
//   generated: the tooth root is cut like a rack cutter would (undercut), instead of the plain radial root.
export const TAU = Math.PI * 2;
export const RAD = Math.PI / 180;

export const STANDARD_MODULES = [0.5, 0.6, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5];

export const inv = a => Math.tan(a) - a;

/** Angle whose involute is v (v >= 0) */
export function inverseInv(v) {
  if (!(v > 0)) return 0;
  let a = Math.min(1.4, Math.cbrt(3 * v));
  for (let i = 0; i < 30; i++) {
    const step = (inv(a) - v) / Math.tan(a) ** 2;
    a = Math.min(1.5, Math.max(1e-6, a - step));
    if (Math.abs(step) < 1e-14) break;
  }
  return a;
}

export const pitchRadius = s => (s.m * s.z) / 2;
export const baseRadius = s => pitchRadius(s) * Math.cos(s.alphaDeg * RAD);
export const addendumOf = s => s.addendum ?? 1;
export const dedendumOf = s => s.dedendum ?? 1.25;

/** Tip radius. For an internal gear this is the smaller radius, where its teeth end */
export function tipRadius(s) {
  const x = s.shift || 0;
  return s.kind === 'internal'
    ? pitchRadius(s) - (addendumOf(s) - x) * s.m
    : pitchRadius(s) + (addendumOf(s) + x) * s.m;
}

export function rootRadius(s) {
  const x = s.shift || 0;
  return s.kind === 'internal'
    ? pitchRadius(s) + (dedendumOf(s) + x) * s.m
    : Math.max(pitchRadius(s) - (dedendumOf(s) - x) * s.m, 0.2);
}

/** Half angle of an involute tooth at radius r. sign is +1 for backlash that thins it, -1 for one that widens it (gap of an internal gear) */
function involuteHalf(s, r, sign) {
  const rp = pitchRadius(s);
  const rb = baseRadius(s);
  const alpha = s.alphaDeg * RAD;
  const at = r <= rb ? 0 : Math.acos(rb / r);
  return (
    Math.PI / (2 * s.z) +
    (2 * (s.shift || 0) * Math.tan(alpha)) / s.z -
    (sign * (s.backlash || 0)) / (2 * rp) +
    inv(alpha) -
    inv(at)
  );
}

/** Largest value of f on [lo, hi]: coarse scan, then golden section around the best sample */
export function maximize(f, lo, hi, n = 48) {
  if (!(hi > lo)) return f(lo);
  let best = 0;
  let value = -Infinity;
  for (let i = 0; i <= n; i++) {
    const v = f(lo + ((hi - lo) * i) / n);
    if (v > value) {
      value = v;
      best = i;
    }
  }
  let a = lo + ((hi - lo) * Math.max(0, best - 1)) / n;
  let b = lo + ((hi - lo) * Math.min(n, best + 1)) / n;
  const g = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 26; i++) {
    const c = b - g * (b - a);
    const d = a + g * (b - a);
    if (f(c) > f(d)) b = d;
    else a = c;
  }
  return Math.max(value, f((a + b) / 2));
}

/** Half angle of the gap a rack cutter sweeps at radius r while the gear rolls on it */
function cutterGapHalf(s, r) {
  const rp = pitchRadius(s);
  const slope = Math.tan(s.alphaDeg * RAD);
  const gap = (Math.PI * s.m) / 2 - 2 * (s.shift || 0) * s.m * slope + (s.backlash || 0);
  const crest = rootRadius(s);
  const reach = Math.acos(Math.min(1, crest / r));
  // A gear point at angle b from the line of centres is at depth r·cos(b), x = r·sin(b); the cutter has moved rp·turn
  return maximize(b => b - (r * Math.sin(b) - gap / 2 - (r * Math.cos(b) - rp) * slope) / rp, 0, reach);
}

/** Half angle of the material of one tooth at radius r. Works for external and internal gears; 0 or less means no material */
export function toothHalf(s, r) {
  if (s.kind === 'internal') return Math.PI / s.z - involuteHalf(s, r, -1);
  const plain = involuteHalf(s, r, 1);
  if (!s.generated) return Math.min(plain, (Math.PI / s.z) * 0.96);
  return Math.min(plain, Math.PI / s.z - cutterGapHalf(s, r));
}

/** Half width of a rack tooth at height h above its pitch line (h runs from -dedendum·m to +addendum·m) */
export const rackHalf = (s, h) => (Math.PI * s.m) / 4 - (s.backlash || 0) / 2 - h * Math.tan(s.alphaDeg * RAD);

/** Outline of an external gear, counter-clockwise */
export function gearOutline(s, steps = 14) {
  const rf = rootRadius(s);
  const ra = tipRadius(s);
  const rb = baseRadius(s);
  const start = s.generated ? rf : Math.max(rb, rf);
  const flank = [];
  if (start > rf + 1e-6) flank.push([rf, Math.min(toothHalf(s, start), (Math.PI / s.z) * 0.96)]);
  for (let i = 0; i <= steps; i++) {
    const r = start + ((ra - start) * i) / steps;
    flank.push([r, Math.max(0.0005, toothHalf(s, r))]);
  }
  const points = [];
  for (let i = 0; i < s.z; i++) {
    const centre = (i / s.z) * TAU;
    for (const [r, a] of flank) points.push([r * Math.cos(centre - a), r * Math.sin(centre - a)]);
    for (const [r, a] of [...flank].reverse()) points.push([r * Math.cos(centre + a), r * Math.sin(centre + a)]);
  }
  return points;
}

/** Smallest tooth count that a standard cutter does not undercut */
export const undercutLimit = (alphaDeg, addendum = 1) => (2 * addendum) / Math.sin(alphaDeg * RAD) ** 2;

/** Smallest profile shift that keeps the flanks whole. Negative: there is room to spare */
export function minShift(z, alphaDeg) {
  return 1 - (z * Math.sin(alphaDeg * RAD) ** 2) / 2;
}

/** Shift that is worth using on a small gear: enough against undercut, never so much that the tip gets pointed */
export function recommendedShift(z, alphaDeg = 20) {
  // A little undercut (about 0.17 module) does no harm, so 14 teeth and up stay standard
  const needed = minShift(z, alphaDeg) - 1 / 6;
  return needed <= 0.02 ? 0 : Math.ceil(needed * 20) / 20;
}

export function tipThickness(s) {
  const ra = tipRadius(s);
  return 2 * ra * toothHalf(s, ra);
}

/** Centre distance at which the pair runs with only its designed backlash */
export function centreDistance(a, b) {
  if (a.kind === 'rack' || b.kind === 'rack') {
    const g = a.kind === 'rack' ? b : a;
    return pitchRadius(g) + (g.shift || 0) * g.m;
  }
  const internal = a.kind === 'internal' || b.kind === 'internal';
  const alpha = a.alphaDeg * RAD;
  let teeth = a.z + b.z;
  let shift = (a.shift || 0) + (b.shift || 0);
  if (internal) {
    const [ring, pinion] = a.kind === 'internal' ? [a, b] : [b, a];
    teeth = ring.z - pinion.z;
    shift = (ring.shift || 0) - (pinion.shift || 0);
  }
  const standard = (a.m * teeth) / 2;
  if (Math.abs(shift) < 1e-9 || teeth <= 0) return standard;
  const v = inv(alpha) + ((2 * shift) / teeth) * Math.tan(alpha);
  if (v <= 0) return standard + shift * a.m;
  return (standard * Math.cos(alpha)) / Math.cos(inverseInv(v));
}

/** Sum of the shifts (difference for an internal pair) that makes the pair run at the given centre distance */
export function shiftForDistance(z1, z2, m, alphaDeg, distance) {
  const alpha = alphaDeg * RAD;
  const c = (((m * (z1 + z2)) / 2) * Math.cos(alpha)) / distance;
  if (c >= 1) return NaN;
  return ((inv(Math.acos(c)) - inv(alpha)) * (z1 + z2)) / (2 * Math.tan(alpha));
}

/** Working pressure angle at the given centre distance, NaN when the base circles are too close */
export function workingAngle(a, b, distance) {
  if (a.kind === 'rack' || b.kind === 'rack') return a.alphaDeg * RAD;
  const c =
    Math.abs(
      a.kind === 'internal' || b.kind === 'internal' ? baseRadius(a) - baseRadius(b) : baseRadius(a) + baseRadius(b),
    ) / distance;
  return c > 1 ? NaN : Math.acos(c);
}

/** Play between the flanks along the pitch line at this centre distance. Negative: the teeth press into each other */
export function pairBacklash(a, b, distance) {
  if (a.kind === 'rack' || b.kind === 'rack') {
    const [rack, g] = a.kind === 'rack' ? [a, b] : [b, a];
    const h = distance - pitchRadius(g); // where the pitch circle touches, measured from the rack pitch line
    return (
      Math.PI * g.m - 2 * pitchRadius(g) * toothHalf({ ...g, generated: false }, pitchRadius(g)) - 2 * rackHalf(rack, h)
    );
  }
  const aw = workingAngle(a, b, distance);
  if (Number.isNaN(aw)) return NaN;
  const ra = baseRadius(a) / Math.cos(aw);
  const rb = baseRadius(b) / Math.cos(aw);
  const pitch = (TAU * ra) / a.z;
  const plain = s => toothHalf({ ...s, generated: false }, baseRadius(s) / Math.cos(aw));
  return pitch - 2 * ra * plain(a) - 2 * rb * plain(b);
}

/** How many tooth pairs carry the load on average (transverse contact ratio) */
export function contactRatio(a, b, distance) {
  const alpha = a.alphaDeg * RAD;
  const pitch = Math.PI * a.m * Math.cos(alpha);
  const reach = s => Math.sqrt(Math.max(0, tipRadius(s) ** 2 - baseRadius(s) ** 2));
  if (a.kind === 'rack' || b.kind === 'rack') {
    const [rack, g] = a.kind === 'rack' ? [a, b] : [b, a];
    const sink = distance - pitchRadius(g);
    const approach = Math.min((addendumOf(rack) * g.m - sink) / Math.sin(alpha), pitchRadius(g) * Math.sin(alpha));
    return (reach(g) - pitchRadius(g) * Math.sin(alpha) + approach) / pitch;
  }
  const aw = workingAngle(a, b, distance);
  if (Number.isNaN(aw)) return 0;
  if (a.kind === 'internal' || b.kind === 'internal') {
    const [ring, g] = a.kind === 'internal' ? [a, b] : [b, a];
    return (reach(g) - reach(ring) + distance * Math.sin(aw)) / pitch;
  }
  // Contact cannot start before the line of action touches the base circle, however long the mating tooth is
  const line = distance * Math.sin(aw);
  return (Math.min(reach(a), line) + Math.min(reach(b), line) - line) / pitch;
}

/** Extra overlap that a helix adds over the shared face width */
export const overlapRatio = (width, helixDeg, m) => Math.abs(width * Math.tan(helixDeg * RAD)) / (Math.PI * m);

/** Free space between the tip of one gear and the root of the other: [tip of a, tip of b] */
export function tipClearance(a, b, distance) {
  if (a.kind === 'rack' || b.kind === 'rack') {
    const [rack, g] = a.kind === 'rack' ? [a, b] : [b, a];
    const h = distance; // gear axis to rack pitch line
    const gearTip = h + dedendumOf(rack) * g.m - tipRadius(g);
    const rackTip = h - addendumOf(rack) * g.m - rootRadius(g);
    return a.kind === 'rack' ? [rackTip, gearTip] : [gearTip, rackTip];
  }
  if (a.kind === 'internal') return [tipRadius(a) - distance - rootRadius(b), rootRadius(a) - distance - tipRadius(b)];
  if (b.kind === 'internal') return [rootRadius(b) - distance - tipRadius(a), tipRadius(b) - distance - rootRadius(a)];
  return [distance - tipRadius(a) - rootRadius(b), distance - tipRadius(b) - rootRadius(a)];
}

// --- turning simulation: do the teeth ever run into each other?

const wrap = (v, p) => v - Math.round(v / p) * p;

/** How deep a point (in the gear's own polar coordinates) sits inside its material, 0 when outside */
function depthInside(s, r, angle) {
  const a = Math.abs(wrap(angle, TAU / s.z));
  if (s.kind === 'internal') {
    if (r <= tipRadius(s)) return 0;
    if (r >= rootRadius(s)) return r - rootRadius(s) + 1e-9;
    return Math.min(
      r - tipRadius(s),
      Math.max(0, (toothHalf(s, r) - Math.abs(wrap(angle - Math.PI / s.z, TAU / s.z))) * r),
    );
  }
  if (r >= tipRadius(s)) return 0;
  if (r <= rootRadius(s)) return rootRadius(s) - r + 1e-9;
  return Math.min(tipRadius(s) - r, Math.max(0, (toothHalf(s, r) - a) * r));
}

function depthInsideRack(s, x, h) {
  const pitch = Math.PI * s.m;
  if (h >= addendumOf(s) * s.m) return 0;
  if (h <= -dedendumOf(s) * s.m) return -dedendumOf(s) * s.m - h + 1e-9;
  return Math.min(addendumOf(s) * s.m - h, Math.max(0, rackHalf(s, h) - Math.abs(wrap(x, pitch))));
}

function flankSamples(s, n = 14) {
  const lo = Math.min(tipRadius(s), rootRadius(s));
  const hi = Math.max(tipRadius(s), rootRadius(s));
  const list = [];
  for (let i = 0; i <= n; i++) {
    const r = lo + ((hi - lo) * i) / n;
    const half = Math.max(0, toothHalf(s, r));
    list.push([r, half], [r, -half]);
  }
  return list;
}

/** Turns the pair through one tooth pitch and returns the deepest overlap in mm. Tooth centres start in the middle of the gaps */
export function sweepOverlap(a, b, distance, phases = 24) {
  if (b.kind === 'rack' || b.kind === 'internal') return sweepOverlap2(b, a, distance, phases);
  return sweepOverlap2(a, b, distance, phases);
}

// g is the external gear at (distance, 0) for a gear pair; o is the other one at the origin
function sweepOverlap2(o, g, distance, phases) {
  let worst = 0;
  const samplesG = flankSamples(g);
  const near = o.kind === 'internal' ? g.z : Math.min(g.z, 9); // with few teeth of difference an internal pair can clash far from the contact
  if (o.kind === 'rack') {
    for (let k = 0; k < phases; k++) {
      const turn = ((k / phases - 0.5) * TAU) / g.z;
      for (let t = -Math.floor(near / 2); t <= Math.floor(near / 2); t++) {
        for (const [r, half] of samplesG) {
          // gear above the rack, tooth t points down when turn + t·pitch is 0
          const angle = turn + (t * TAU) / g.z + half;
          worst = Math.max(
            worst,
            depthInsideRack(
              o,
              r * Math.sin(angle) - turn * pitchRadius(g) + (Math.PI * g.m) / 2,
              distance - r * Math.cos(angle),
            ),
          );
        }
      }
    }
    return worst;
  }
  const internal = o.kind === 'internal';
  const samplesO = flankSamples(o);
  for (let k = 0; k < phases; k++) {
    const turnG = ((k / phases - 0.5) * TAU) / g.z;
    const turnO = ((internal ? 1 : -1) * turnG * g.z) / o.z;
    // the contact lies on the +x side of o; g has a tooth there, o a gap
    const baseG = internal ? 0 : Math.PI;
    for (let t = -Math.floor(near / 2); t <= Math.floor(near / 2); t++) {
      for (const [r, half] of samplesG) {
        const angle = baseG + turnG + (t * TAU) / g.z + half;
        const x = distance + r * Math.cos(angle);
        const y = r * Math.sin(angle);
        const own = Math.atan2(y, x) - turnO;
        worst = Math.max(worst, depthInside(o, Math.hypot(x, y), internal ? own : own - Math.PI / o.z));
      }
      for (const [r, half] of samplesO) {
        const angle = turnO + ((t + 0.5) * TAU) / o.z + half;
        const x = r * Math.cos(angle) - distance;
        const y = r * Math.sin(angle);
        worst = Math.max(worst, depthInside(g, Math.hypot(x, y), Math.atan2(y, x) - baseG - turnG));
      }
    }
  }
  return worst;
}
