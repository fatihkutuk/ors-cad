// The radio transmitter and the control logic of the drone, as pure functions.
// The simulator can use the same code that explains the real radio.
// Rate, throttle, arming and failsafe behaviour follow Betaflight 2026.12 (rc.c, failsafe.c).

export const PULSE_MIN = 1000;
export const PULSE_MID = 1500;
export const PULSE_MAX = 2000;

/** Which hand holds what. vertical and horizontal are the stick axes. */
export const STICK_MODES = {
  1: {
    name: 'Mod 1',
    left: { vertical: 'pitch', horizontal: 'yaw' },
    right: { vertical: 'throttle', horizontal: 'roll' },
    explanation: 'Gaz sağ elde, ileri-geri sol elde.',
  },
  2: {
    name: 'Mod 2',
    left: { vertical: 'throttle', horizontal: 'yaw' },
    right: { vertical: 'pitch', horizontal: 'roll' },
    explanation: 'Gaz sol elde, ileri-geri sağ elde. En yaygın mod budur.',
  },
};

/** Channel orders. AETR is the default of Betaflight, ArduPilot and ExpressLRS. */
export const CHANNEL_ORDERS = {
  AETR: ['roll', 'pitch', 'throttle', 'yaw'],
  TAER: ['throttle', 'roll', 'pitch', 'yaw'],
};

export const DEFAULT_RATES = {
  type: 'ACTUAL',
  roll: { rcRate: 7, expo: 0, superRate: 67 },
  pitch: { rcRate: 7, expo: 0, superRate: 67 },
  yaw: { rcRate: 7, expo: 0, superRate: 67 },
};

/** Softer rates for the first flights: 200 deg/s at full stick. */
export const BEGINNER_RATES = {
  type: 'ACTUAL',
  roll: { rcRate: 7, expo: 0, superRate: 20 },
  pitch: { rcRate: 7, expo: 0, superRate: 20 },
  yaw: { rcRate: 7, expo: 0, superRate: 20 },
};

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Turns the two sticks into control values.
 * sticks: { left: { x, y }, right: { x, y } }, each from -1 to 1, y up is positive.
 * Returns { roll, pitch, yaw } from -1 to 1 and throttle from 0 to 1. Positive pitch is nose down (forward).
 */
export function sticksToControls(sticks, mode = 2) {
  const map = STICK_MODES[mode];
  if (!map) {
    throw new Error(`Unknown stick mode: ${mode}`);
  }
  const controls = { roll: 0, pitch: 0, yaw: 0, throttle: 0 };
  for (const hand of ['left', 'right']) {
    const stick = sticks[hand] ?? { x: 0, y: 0 };
    controls[map[hand].horizontal] = clamp(stick.x, -1, 1);
    controls[map[hand].vertical] = clamp(stick.y, -1, 1);
  }
  controls.throttle = (controls.throttle + 1) / 2;
  return controls;
}

/** The reverse of sticksToControls, for drawing the sticks on screen. */
export function controlsToSticks(controls, mode = 2) {
  const map = STICK_MODES[mode];
  const value = axis => (axis === 'throttle' ? controls.throttle * 2 - 1 : controls[axis]);
  const hand = name => ({ x: value(map[name].horizontal), y: value(map[name].vertical) });
  return { left: hand('left'), right: hand('right') };
}

/** Builds the channel pulses in microseconds. switches: { arm, angle, ... } from -1 to 1 for channels 5 and up. */
export function controlsToChannels(controls, switches = [], order = 'AETR') {
  const names = CHANNEL_ORDERS[order];
  if (!names) {
    throw new Error(`Unknown channel order: ${order}`);
  }
  const main = names.map(name => {
    if (name === 'throttle') {
      return Math.round(PULSE_MIN + clamp(controls.throttle, 0, 1) * (PULSE_MAX - PULSE_MIN));
    }
    return Math.round(PULSE_MID + clamp(controls[name], -1, 1) * 500);
  });
  const extra = switches.map(value => Math.round(PULSE_MID + clamp(value, -1, 1) * 500));
  return [...main, ...extra];
}

export function channelsToControls(channels, order = 'AETR') {
  const controls = {};
  CHANNEL_ORDERS[order].forEach((name, index) => {
    const pulse = clamp(channels[index] ?? PULSE_MID, PULSE_MIN, PULSE_MAX);
    controls[name] = name === 'throttle' ? (pulse - PULSE_MIN) / 1000 : (pulse - PULSE_MID) / 500;
  });
  return controls;
}

// CRSF carries 11-bit steps. Scale and offset are those of the Betaflight CRSF driver.
const CRSF_SCALE = 0.62477120195241;
const CRSF_OFFSET = 881;

export function crsfToPulse(step) {
  return step * CRSF_SCALE + CRSF_OFFSET;
}

export function pulseToCrsf(pulse) {
  return Math.round((pulse - CRSF_OFFSET) / CRSF_SCALE);
}

// ---------- rates ----------

const RATE_LIMIT = 1998;
const BETAFLIGHT_RATE_STEP = 14.54;

const RATE_CURVES = {
  ACTUAL({ rcRate, expo, superRate }, stick) {
    const size = Math.abs(stick);
    const share = expo / 100;
    const curve = size * (stick ** 5 * share + stick * (1 - share));
    const centre = rcRate * 10;
    const extra = Math.max(0, superRate * 10 - centre);
    return stick * centre + extra * curve;
  },
  BETAFLIGHT({ rcRate, expo, superRate }, stick) {
    const size = Math.abs(stick);
    const share = expo / 100;
    const curved = stick * size ** 3 * share + stick * (1 - share);
    let gain = rcRate / 100;
    if (gain > 2) {
      gain += BETAFLIGHT_RATE_STEP * (gain - 2);
    }
    const factor = 1 / clamp(1 - size * (superRate / 100), 0.01, 1);
    return 200 * gain * curved * factor;
  },
  RACEFLIGHT({ rcRate, expo, superRate }, stick) {
    const curved = (1 + 0.01 * expo * (stick * stick - 1)) * stick;
    return 10 * rcRate * curved * (1 + Math.abs(stick) * superRate * 0.01);
  },
  KISS({ rcRate, expo, superRate }, stick) {
    const share = expo / 100;
    const factor = 1 / clamp(1 - Math.abs(stick) * (superRate / 100), 0.01, 1);
    const curved = (stick ** 3 * share + stick * (1 - share)) * (rcRate / 1000);
    return 2000 * factor * curved;
  },
  QUICK({ rcRate, expo, superRate }, stick) {
    const size = Math.abs(stick);
    const centre = rcRate * 2;
    const highest = Math.max(superRate * 10, centre);
    const share = expo / 100;
    const ratio = highest / centre;
    const curve = size ** 3 * share + size * (1 - share);
    const factor = 1 / clamp(1 - curve * ((ratio - 1) / ratio), 0.01, 1);
    return stick * centre * factor;
  },
};

export const RATE_TYPES = Object.keys(RATE_CURVES);

/** Wanted turn speed in deg/s for one axis. stick is -1 to 1. */
export function stickToRate(rates, axis, stick) {
  const curve = RATE_CURVES[rates.type];
  if (!curve) {
    throw new Error(`Unknown rates type: ${rates.type}`);
  }
  return clamp(curve(rates[axis], clamp(stick, -1, 1)), -RATE_LIMIT, RATE_LIMIT);
}

/** Points of the rate curve, for drawing. */
export function rateCurvePoints(rates, axis, count = 41) {
  const points = [];
  for (let index = 0; index < count; index += 1) {
    const stick = (index / (count - 1)) * 2 - 1;
    points.push({ stick, rate: stickToRate(rates, axis, stick) });
  }
  return points;
}

function quadraticBezier(x, x0, x1, x2, y0, y1, y2) {
  const a = x0 - 2 * x1 + x2;
  const b = 2 * x1 - 2 * x0;
  const c = x0 - x;
  let t = 0;
  if (Math.abs(a) < 1e-6) {
    if (Math.abs(b) > 1e-6) {
      t = -c / b;
    }
  } else {
    const inside = b * b - 4 * a * c;
    if (inside >= 0) {
      const root = Math.sqrt(inside);
      const first = (-b + root) / (2 * a);
      t = first >= 0 && first <= 1 ? first : (-b - root) / (2 * a);
    }
  }
  t = clamp(t, 0, 1);
  return (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
}

/**
 * Throttle curve. mid is where the stick hovers, hover the output there, expo flattens around it.
 * All values are 0 to 1.
 */
export function throttleCurve(stick, { mid = 0.5, hover = 0.5, expo = 0 } = {}) {
  const x = clamp(stick, 0, 1);
  if (x <= mid) {
    return quadraticBezier(x, 0, mid * 0.5, mid, 0, hover * 0.5 * (1 + expo), hover);
  }
  const lowEnd = 1 + (hover - 1) * 0.5 * (1 + expo);
  return quadraticBezier(x, mid, (1 + mid) * 0.5, 1, hover, lowEnd, 1);
}

// ---------- switches, arming ----------

/** Aux ranges as the generated configuration sets them. aux 1 is channel 5. */
export const DEFAULT_MODE_RANGES = [
  { mode: 'ARM', aux: 1, start: 1700, end: 2100 },
  { mode: 'ANGLE', aux: 2, start: 900, end: 1300 },
  { mode: 'HORIZON', aux: 2, start: 1300, end: 1700 },
  { mode: 'BEEPER', aux: 3, start: 1700, end: 2100 },
  { mode: 'FLIP_OVER', aux: 4, start: 1700, end: 2100 },
  { mode: 'GPS_RESCUE', aux: 3, start: 1300, end: 1700 },
];

export function activeModes(channels, ranges = DEFAULT_MODE_RANGES) {
  const active = new Set();
  for (const range of ranges) {
    const pulse = channels[3 + range.aux];
    if (pulse !== undefined && pulse >= range.start && pulse < range.end) {
      active.add(range.mode);
    }
  }
  return active;
}

const LOW_THROTTLE = 1050;
const LARGEST_ARM_ANGLE = 25;

/** Reasons that stop the drone from arming, in Turkish. Empty when it may arm. */
export function armingBlocks({
  throttlePulse,
  tiltDegrees = 0,
  radioLinked = true,
  calibrated = true,
  switchWasOff = true,
  batteryLow = false,
}) {
  const reasons = [];
  if (!radioLinked) {
    reasons.push({ id: 'radio', text: 'Kumanda bağlı değil.' });
  }
  if (throttlePulse > LOW_THROTTLE) {
    reasons.push({ id: 'throttle', text: 'Gaz kolunu en aşağı indir.' });
  }
  if (tiltDegrees > LARGEST_ARM_ANGLE) {
    reasons.push({ id: 'angle', text: 'Drone’u düz bir yere koy.' });
  }
  if (!calibrated) {
    reasons.push({ id: 'calibration', text: 'Drone’u kıpırdatma, sensör ayarlanıyor.' });
  }
  if (!switchWasOff) {
    reasons.push({ id: 'switch', text: 'Motor anahtarını kapat, sonra yeniden aç.' });
  }
  if (batteryLow) {
    reasons.push({ id: 'battery', text: 'Pil boş. Dolu pil tak.' });
  }
  return reasons;
}

export function createArmingState() {
  return { armed: false, switchWasOff: false, blocks: [] };
}

/** One step of the arming logic. The switch must be seen off once before the first arming. */
export function stepArming(state, { armSwitch, ...conditions }) {
  if (!armSwitch) {
    return { armed: false, switchWasOff: true, blocks: [] };
  }
  if (state.armed) {
    return { ...state, blocks: [] };
  }
  const blocks = armingBlocks({ ...conditions, switchWasOff: state.switchWasOff });
  if (blocks.length === 0) {
    return { armed: true, switchWasOff: false, blocks };
  }
  // A failed attempt needs the switch to go off again, like the real firmware.
  return { armed: false, switchWasOff: false, blocks };
}

// ---------- failsafe ----------

export const DEFAULT_FAILSAFE = {
  procedure: 'DROP',
  holdSeconds: 0.3,
  delaySeconds: 1.5,
  recoverySeconds: 0.5,
  landingSeconds: 60,
  landingThrottle: 0,
  lowThrottleSeconds: 10,
};

export const FAILSAFE_PROCEDURES = {
  DROP: 'Motorları hemen durdurur, drone düşer.',
  'AUTO-LAND': 'Ayarlı gazla alçalır. Yüksekliği bilmez.',
  'GPS-RESCUE': 'GPS ile kalktığı yere döner ve iner.',
};

export function createFailsafeState() {
  return { phase: 'ok', lostFor: 0, linkedFor: 0, lowThrottleFor: 0, landingFor: 0 };
}

/**
 * One step of the failsafe logic.
 * input: { linked, armed, throttle, satellites }, dt in seconds.
 * Returns the new state with command:
 *   'pilot' - use the sticks, 'hold' - keep the last values, 'neutral' - centre sticks and cut throttle,
 *   'land' - descend, 'rescue' - fly home, 'disarm' - stop the motors.
 */
export function stepFailsafe(state, input, dt, settings = DEFAULT_FAILSAFE) {
  const linked = Boolean(input.linked);
  const next = {
    ...state,
    lostFor: linked ? 0 : state.lostFor + dt,
    linkedFor: linked ? state.linkedFor + dt : 0,
    lowThrottleFor: input.armed && linked && (input.throttle ?? 0) > 0.05 ? 0 : state.lowThrottleFor + dt,
  };
  if (state.phase === 'stopped') {
    const ready = !input.armed && next.linkedFor >= settings.recoverySeconds;
    return ready ? { ...createFailsafeState(), command: 'pilot' } : { ...next, command: 'disarm' };
  }
  if (state.phase === 'landing' || state.phase === 'rescue') {
    if (next.linkedFor >= settings.recoverySeconds) {
      return { ...createFailsafeState(), command: 'pilot' };
    }
    next.landingFor = state.landingFor + dt;
    if (!input.armed || (state.phase === 'landing' && next.landingFor >= settings.landingSeconds)) {
      return { ...next, phase: 'stopped', command: 'disarm' };
    }
    return { ...next, command: state.phase === 'landing' ? 'land' : 'rescue' };
  }
  if (linked) {
    return { ...next, phase: 'ok', command: 'pilot' };
  }
  if (next.lostFor < settings.holdSeconds) {
    return { ...next, phase: 'holding', command: 'hold' };
  }
  if (next.lostFor < settings.delaySeconds || !input.armed) {
    return { ...next, phase: 'lost', command: 'neutral' };
  }
  // On the ground with low throttle the motors simply stop, except with GPS rescue.
  const restingOnGround = next.lowThrottleFor - next.lostFor >= settings.lowThrottleSeconds;
  if (settings.procedure === 'GPS-RESCUE') {
    const enoughSatellites = (input.satellites ?? 0) >= 8;
    if (enoughSatellites) {
      return { ...next, phase: 'rescue', landingFor: 0, command: 'rescue' };
    }
    return { ...next, phase: 'stopped', command: 'disarm' };
  }
  if (settings.procedure === 'AUTO-LAND' && !restingOnGround) {
    return { ...next, phase: 'landing', landingFor: 0, command: 'land' };
  }
  return { ...next, phase: 'stopped', command: 'disarm' };
}
