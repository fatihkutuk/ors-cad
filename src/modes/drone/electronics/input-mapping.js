// Maps a keyboard or a gamepad to stick positions. No DOM: the caller passes key codes and axis values.
import { clamp } from './transmitter.js';

export const DEFAULT_KEYS = {
  left: { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' },
  right: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
};
export const SWITCH_KEYS = { arm: 'Space', mode: 'KeyM', beeper: 'KeyB', reset: 'KeyR' };

const STICK_SPEED = 3.5;
const RETURN_SPEED = 6;
const THROTTLE_SPEED = 1.2;

export function createSticks() {
  return { left: { x: 0, y: -1 }, right: { x: 0, y: 0 } };
}

function moveToward(value, target, step) {
  if (value < target) {
    return Math.min(target, value + step);
  }
  return Math.max(target, value - step);
}

/**
 * Moves the sticks for one time step.
 * pressed: a Set of KeyboardEvent.code values. The throttle axis stays where it is left.
 */
export function stepKeyboard(sticks, pressed, dt, { mode = 2, keys = DEFAULT_KEYS } = {}) {
  const throttleHand = mode === 1 ? 'right' : 'left';
  const result = {};
  for (const hand of ['left', 'right']) {
    const map = keys[hand];
    const wantX = (pressed.has(map.right) ? 1 : 0) - (pressed.has(map.left) ? 1 : 0);
    const wantY = (pressed.has(map.up) ? 1 : 0) - (pressed.has(map.down) ? 1 : 0);
    const current = sticks[hand];
    const x = moveToward(current.x, wantX, (wantX ? STICK_SPEED : RETURN_SPEED) * dt);
    let y;
    if (hand === throttleHand) {
      y = clamp(current.y + wantY * THROTTLE_SPEED * dt, -1, 1);
    } else {
      y = moveToward(current.y, wantY, (wantY ? STICK_SPEED : RETURN_SPEED) * dt);
    }
    result[hand] = { x, y };
  }
  return result;
}

/** Removes the slack around the centre and keeps the full range. */
export function applyDeadband(value, deadband = 0.04) {
  const size = Math.abs(value);
  if (size <= deadband) {
    return 0;
  }
  return (Math.sign(value) * (size - deadband)) / (1 - deadband);
}

/** Reads one raw axis with its calibration { index, min, centre, max, invert }. */
export function readAxis(axes, axis) {
  const raw = axes[axis.index] ?? 0;
  const { min = -1, centre = 0, max = 1, invert = false } = axis;
  const span = raw >= centre ? max - centre : centre - min;
  const value = span === 0 ? 0 : clamp((raw - centre) / span, -1, 1);
  return invert ? -value : value;
}

/** Game pads with the standard layout: up is negative, so the vertical axes are inverted. */
export const STANDARD_GAMEPAD = {
  kind: 'sticks',
  deadband: 0.08,
  leftX: { index: 0 },
  leftY: { index: 1, invert: true },
  rightX: { index: 2 },
  rightY: { index: 3, invert: true },
};

/** A real transmitter in USB joystick mode sends its channels in order, here AETR. */
export const TRANSMITTER_JOYSTICK = {
  kind: 'channels',
  deadband: 0,
  roll: { index: 0 },
  pitch: { index: 1 },
  throttle: { index: 2 },
  yaw: { index: 3 },
};

/**
 * Turns raw gamepad axes into sticks or controls.
 * Returns { sticks } for game pads and { controls } for transmitters.
 */
export function readGamepad(axes, mapping = STANDARD_GAMEPAD) {
  const read = axis => applyDeadband(readAxis(axes, axis), mapping.deadband);
  if (mapping.kind === 'channels') {
    return {
      controls: {
        roll: read(mapping.roll),
        pitch: read(mapping.pitch),
        yaw: read(mapping.yaw),
        throttle: (readAxis(axes, mapping.throttle) + 1) / 2,
      },
    };
  }
  return {
    sticks: {
      left: { x: read(mapping.leftX), y: read(mapping.leftY) },
      right: { x: read(mapping.rightX), y: read(mapping.rightY) },
    },
  };
}

const TRANSMITTER_NAMES =
  /radiomaster|edgetx|opentx|frsky|taranis|jumper|betafpv|literadio|tango|flysky|spektrum|hdzero/i;

/** Picks a mapping from the Gamepad id. */
export function guessMapping(gamepadId = '') {
  return TRANSMITTER_NAMES.test(gamepadId) ? TRANSMITTER_JOYSTICK : STANDARD_GAMEPAD;
}

/** Finds the axis the user moved: the one that changed most between two readings. */
export function detectMovedAxis(before, after, threshold = 0.5) {
  let found = null;
  let largest = threshold;
  after.forEach((value, index) => {
    const change = value - (before[index] ?? 0);
    if (Math.abs(change) >= largest) {
      largest = Math.abs(change);
      found = { index, invert: change < 0 };
    }
  });
  return found;
}

/** Collects the limits of every axis while the user moves the sticks around. */
export function updateCalibration(calibration, axes) {
  return axes.map((value, index) => {
    const old = calibration?.[index];
    if (!old) {
      return { index, min: value, max: value, centre: value };
    }
    return { ...old, min: Math.min(old.min, value), max: Math.max(old.max, value) };
  });
}
