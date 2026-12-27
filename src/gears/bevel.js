// Straight bevel gears. Tooth flanks are spherical involutes: every point of a tooth lies on a line through the common
// apex, so a flat section at one distance describes the whole tooth. No kernel, no DOM.
import { RAD, TAU, maximize } from './involute.js';

/** Angles of one gear of a pair. delta: pitch cone half angle, cone: length of the pitch cone from apex to the big end */
export function bevelSpec({ z, mate, m, alphaDeg, shaftDeg, backlash = 0 }) {
  const shaft = shaftDeg * RAD;
  const delta = Math.atan2(Math.sin(shaft), mate / z + Math.cos(shaft));
  const cone = (m * z) / (2 * Math.sin(delta));
  return {
    kind: 'bevel',
    z,
    mate,
    m,
    alphaDeg,
    shaftDeg,
    backlash,
    delta,
    cone,
    tipAngle: delta + Math.atan(m / cone),
    root: delta - Math.atan((1.25 * m) / cone),
    base: Math.asin(Math.sin(delta) * Math.cos(alphaDeg * RAD)),
  };
}

export const mateSpec = s => bevelSpec({ ...s, z: s.mate, mate: s.z });

/** Azimuth of a spherical involute at polar angle t */
function sphericalInv(base, t) {
  if (t <= base) return 0;
  const roll = Math.acos(Math.min(1, Math.cos(t) / Math.cos(base)));
  return roll / Math.sin(base) - Math.atan(Math.tan(roll) / Math.sin(base));
}

function flankHalf(s, t) {
  return Math.PI / (2 * s.z) - s.backlash / (s.m * s.z) + sphericalInv(s.base, s.delta) - sphericalInv(s.base, t);
}

/** Half azimuth of the gap that the mating tooth sweeps at polar angle t while both gears turn */
function sweptGapHalf(s, mate, t) {
  const shaft = s.shaftDeg * RAD;
  const reach = shaft - s.root; // the mate cuts down to the root cone, clearance included
  const cosLimit = (Math.cos(reach) - Math.cos(t) * Math.cos(shaft)) / (Math.sin(t) * Math.sin(shaft));
  if (cosLimit >= 1) return 0;
  const limit = Math.acos(Math.max(-1, cosLimit));
  return maximize(
    b => {
      const cosMate = Math.cos(t) * Math.cos(shaft) + Math.sin(t) * Math.cos(b) * Math.sin(shaft);
      const side = Math.sin(t) * Math.sin(b);
      const inward = Math.cos(t) * Math.sin(shaft) - Math.sin(t) * Math.cos(b) * Math.cos(shaft);
      const onMate = Math.atan2(side, inward) - flankHalf(mate, Math.acos(Math.min(1, cosMate)));
      return b - (onMate * mate.z) / s.z;
    },
    0,
    Math.min(limit, Math.PI / 2),
  );
}

/** Half azimuth of the tooth material at polar angle t */
export function bevelHalf(s, t, mate = mateSpec(s)) {
  return Math.min(flankHalf(s, t), Math.PI / s.z - sweptGapHalf(s, mate, t));
}

/** Tooth outline on the plane at unit distance from the apex, counter-clockwise */
export function bevelOutline(s, steps = 14) {
  const mate = mateSpec(s);
  const flank = [];
  for (let i = 0; i <= steps; i++) {
    const t = s.root + ((s.tipAngle - s.root) * i) / steps;
    flank.push([Math.tan(t), Math.max(0.0004, bevelHalf(s, t, mate))]);
  }
  const points = [];
  for (let i = 0; i < s.z; i++) {
    const c = (i / s.z) * TAU;
    for (const [r, a] of flank) points.push([r * Math.cos(c - a), r * Math.sin(c - a)]);
    for (const [r, a] of [...flank].reverse()) points.push([r * Math.cos(c + a), r * Math.sin(c + a)]);
  }
  return points;
}

/** Tooth pairs in contact on average, from the equivalent spur gears on the back cone (Tredgold) */
export function bevelContactRatio(s) {
  const mate = mateSpec(s);
  const alpha = s.alphaDeg * RAD;
  const part = g => {
    const r = (g.m * g.z) / (2 * Math.cos(g.delta));
    const line = Math.sqrt((r + g.m) ** 2 - (r * Math.cos(alpha)) ** 2) - r * Math.sin(alpha);
    const other = g === s ? mate : s;
    return Math.min(line, ((other.m * other.z) / (2 * Math.cos(other.delta))) * Math.sin(alpha));
  };
  return (part(s) + part(mate)) / (Math.PI * s.m * Math.cos(alpha));
}
