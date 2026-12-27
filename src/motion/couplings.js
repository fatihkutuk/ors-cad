// Closed-form motion couplings: cam, Geneva wheel, ratchet, screw, universal joint. Angles in radians, lengths in mm.
const TAU = Math.PI * 2;

export const wrap = angle => {
  const a = angle % TAU;
  return a < 0 ? a + TAU : a;
};

/** Smooth 0..1 step without jerk at the ends (cycloidal law) */
export const cycloidal = u => (u <= 0 ? 0 : u >= 1 ? 1 : u - Math.sin(TAU * u) / TAU);

/** Dwell - rise - dwell - fall lift law. Shares are fractions of a turn. */
export function camLift(angle, lift, { rise = 0.3, high = 0.15, fall = 0.3 } = {}) {
  const u = wrap(angle) / TAU;
  if (u < rise) return lift * cycloidal(u / rise);
  if (u < rise + high) return lift;
  if (u < rise + high + fall) return lift * (1 - cycloidal((u - rise - high) / fall));
  return 0;
}

/**
 * Outline of a plate cam for a roller follower on a radial line.
 * lift(angle) is the follower lift when the cam has turned by `angle`; the follower sits on the +y axis.
 */
export function camOutline(lift, base, roller, steps = 240) {
  const pitch = i => {
    const turn = (i / steps) * TAU;
    const r = base + roller + lift(turn);
    const a = Math.PI / 2 - turn;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  return Array.from({ length: steps }, (_, i) => {
    const p = pitch(i);
    const before = pitch(i - 0.5);
    const after = pitch(i + 0.5);
    const tx = after[0] - before[0];
    const ty = after[1] - before[1];
    const length = Math.hypot(tx, ty);
    // The pitch curve runs clockwise, so its right hand side points to the cam centre
    return [p[0] + (roller * ty) / length, p[1] - (roller * tx) / length];
  });
}

/** Centre distance of a Geneva drive whose pin enters the slots without shock */
export const genevaCentre = (pinRadius, slots) => pinRadius / Math.sin(Math.PI / slots);

/**
 * Angle of an external Geneva wheel. angle 0: pin on the line to the wheel centre, in the middle of a slot.
 * The wheel turns against the driver, one slot for every driver turn.
 */
export function genevaAngle(angle, slots) {
  const half = Math.PI / slots;
  const engage = Math.PI / 2 - half;
  const turns = Math.round(angle / TAU);
  const local = angle - turns * TAU;
  const steps = -turns * 2 * half;
  if (local <= -engage) return steps + half;
  if (local >= engage) return steps - half;
  const ratio = Math.sin(half);
  return steps - Math.atan2(ratio * Math.sin(local), 1 - ratio * Math.cos(local));
}

/** Travel of a nut on a screw */
export const screwTravel = (angle, lead) => (angle / TAU) * lead;

/** Turn of a pinion that moves a rack by `travel` */
export const rackAngle = (travel, pitchRadius) => travel / pitchRadius;

/** Output angle of a universal joint bent by `bend`; both angles start at the same place */
export function universalAngle(angle, bend) {
  return Math.atan2(Math.sin(angle), Math.cos(angle) * Math.cos(bend)) + TAU * Math.round(angle / TAU);
}

/**
 * Ratchet wheel moved by a rocking arm. phase runs from 0 to 1: forward stroke, then back.
 * Returns { arm, wheel }: the wheel follows the arm forward and stays on the way back.
 */
export function ratchetStep(turns, teeth, pick = 1) {
  const pitch = (TAU / teeth) * pick;
  const whole = Math.floor(turns);
  const phase = turns - whole;
  const forward = phase < 0.5;
  const swing = forward ? (1 - Math.cos(phase * TAU)) / 2 : (1 + Math.cos((phase - 0.5) * TAU)) / 2;
  return { arm: pitch * swing, wheel: pitch * (whole + (forward ? swing : 1)) };
}

/** Largest lift 0..limit for which test(lift) is false; test must be true below and false above one point */
export function firstClear(test, limit, precision = 1e-3) {
  if (!test(0)) return 0;
  let low = 0;
  let high = limit;
  if (test(high)) return limit;
  while (high - low > precision) {
    const middle = (low + high) / 2;
    if (test(middle)) low = middle;
    else high = middle;
  }
  return high;
}
