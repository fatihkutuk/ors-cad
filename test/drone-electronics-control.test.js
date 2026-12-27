import { describe, expect, it } from 'vitest';
import {
  activeModes,
  applyDeadband,
  BEGINNER_RATES,
  channelsToControls,
  controlsToChannels,
  controlsToSticks,
  createArmingState,
  createFailsafeState,
  createSticks,
  crsfToPulse,
  DEFAULT_FAILSAFE,
  DEFAULT_RATES,
  detectMovedAxis,
  guessMapping,
  pulseToCrsf,
  RATE_TYPES,
  rateCurvePoints,
  readAxis,
  readGamepad,
  STANDARD_GAMEPAD,
  stepArming,
  stepFailsafe,
  stepKeyboard,
  stickToRate,
  sticksToControls,
  throttleCurve,
  TRANSMITTER_JOYSTICK,
  updateCalibration,
} from '../src/modes/drone/electronics/index.js';

const STICKS = { left: { x: 0.2, y: -1 }, right: { x: -0.4, y: 0.6 } };

describe('sticks and channels', () => {
  it('puts the throttle on the correct hand', () => {
    expect(sticksToControls(STICKS, 2)).toEqual({ yaw: 0.2, throttle: 0, roll: -0.4, pitch: 0.6 });
    expect(sticksToControls(STICKS, 1)).toEqual({ yaw: 0.2, pitch: -1, roll: -0.4, throttle: 0.8 });
    expect(() => sticksToControls(STICKS, 9)).toThrow();
  });

  it('turns controls back into the same sticks', () => {
    for (const mode of [1, 2]) {
      const again = controlsToSticks(sticksToControls(STICKS, mode), mode);
      for (const hand of ['left', 'right']) {
        expect(again[hand].x).toBeCloseTo(STICKS[hand].x);
        expect(again[hand].y).toBeCloseTo(STICKS[hand].y);
      }
    }
  });

  it('maps channels in both orders', () => {
    const controls = { roll: 1, pitch: -1, yaw: 0, throttle: 0 };
    expect(controlsToChannels(controls, [1, -1])).toEqual([2000, 1000, 1000, 1500, 2000, 1000]);
    expect(controlsToChannels(controls, [], 'TAER')).toEqual([1000, 2000, 1000, 1500]);
    expect(channelsToControls([2000, 1000, 1000, 1500])).toEqual(controls);
    expect(() => controlsToChannels(controls, [], 'XXXX')).toThrow();
  });

  it('follows the CRSF scale', () => {
    expect(crsfToPulse(992)).toBeCloseTo(1500.8, 1);
    expect(pulseToCrsf(crsfToPulse(172))).toBe(172);
    expect(pulseToCrsf(crsfToPulse(1811))).toBe(1811);
  });
});

describe('rates', () => {
  it('reaches the stated speed at full stick', () => {
    expect(stickToRate(DEFAULT_RATES, 'roll', 1)).toBeCloseTo(670);
    expect(stickToRate(BEGINNER_RATES, 'roll', 1)).toBeCloseTo(200);
    expect(stickToRate(BEGINNER_RATES, 'roll', -1)).toBeCloseTo(-200);
    const old = { type: 'BETAFLIGHT', roll: { rcRate: 100, expo: 0, superRate: 70 } };
    expect(stickToRate(old, 'roll', 1)).toBeCloseTo(666.7, 0);
  });

  it('is odd and never falls for every rate type', () => {
    const axis = { rcRate: 100, expo: 30, superRate: 60 };
    for (const type of RATE_TYPES) {
      const points = rateCurvePoints({ type, roll: axis }, 'roll');
      expect(points[20].rate).toBeCloseTo(0);
      points.forEach((point, index) => {
        expect(point.rate, type).toBeCloseTo(-points[points.length - 1 - index].rate);
        if (index > 0) {
          expect(point.rate, type).toBeGreaterThanOrEqual(points[index - 1].rate - 1e-9);
        }
      });
    }
  });

  it('keeps the throttle curve through its three points', () => {
    const shape = { mid: 0.4, hover: 0.3, expo: 0.5 };
    expect(throttleCurve(0, shape)).toBeCloseTo(0);
    expect(throttleCurve(0.4, shape)).toBeCloseTo(0.3);
    expect(throttleCurve(1, shape)).toBeCloseTo(1);
    expect(throttleCurve(0.7)).toBeCloseTo(0.7);
    let last = -1;
    for (let stick = 0; stick <= 1.0001; stick += 0.02) {
      const value = throttleCurve(stick, shape);
      expect(value).toBeGreaterThanOrEqual(last - 1e-9);
      last = value;
    }
  });
});

describe('arming and failsafe', () => {
  const calm = { throttlePulse: 1000 };

  it('arms only after the switch was seen off', () => {
    let state = stepArming(createArmingState(), { armSwitch: true, ...calm });
    expect(state.armed).toBe(false);
    expect(state.blocks.map(block => block.id)).toEqual(['switch']);
    state = stepArming(state, { armSwitch: false, ...calm });
    state = stepArming(state, { armSwitch: true, ...calm });
    expect(state.armed).toBe(true);
    expect(stepArming(state, { armSwitch: true, throttlePulse: 1900 }).armed).toBe(true);
    expect(stepArming(state, { armSwitch: false, ...calm }).armed).toBe(false);
  });

  it('refuses with a raised throttle and needs the switch again', () => {
    const ready = stepArming(createArmingState(), { armSwitch: false, ...calm });
    const refused = stepArming(ready, { armSwitch: true, throttlePulse: 1400 });
    expect(refused.blocks.map(block => block.id)).toEqual(['throttle']);
    expect(stepArming(refused, { armSwitch: true, ...calm }).armed).toBe(false);
  });

  it('reads the mode switches', () => {
    const modes = activeModes([1500, 1500, 1000, 1500, 2000, 1000, 1500, 1000]);
    expect([...modes].sort()).toEqual(['ANGLE', 'ARM', 'GPS_RESCUE']);
    expect(activeModes([1500, 1500, 1000, 1500]).size).toBe(0);
  });

  function run(settings, seconds, input) {
    let state = createFailsafeState();
    const commands = [];
    for (let time = 0; time < 12; time += 0.1) {
      state = stepFailsafe(state, { linked: true, armed: true, throttle: 0.5, ...input }, 0.1, settings);
    }
    for (let time = 0; time < seconds; time += 0.1) {
      state = stepFailsafe(state, { linked: false, armed: true, throttle: 0.5, ...input }, 0.1, settings);
      if (commands.at(-1) !== state.command) {
        commands.push(state.command);
      }
    }
    return { state, commands };
  }

  it('follows each failsafe procedure', () => {
    expect(run(DEFAULT_FAILSAFE, 3).commands).toEqual(['hold', 'neutral', 'disarm']);
    expect(run({ ...DEFAULT_FAILSAFE, procedure: 'AUTO-LAND' }, 3).commands).toEqual(['hold', 'neutral', 'land']);
    expect(run({ ...DEFAULT_FAILSAFE, procedure: 'GPS-RESCUE' }, 3, { satellites: 12 }).commands).toEqual([
      'hold',
      'neutral',
      'rescue',
    ]);
    expect(run({ ...DEFAULT_FAILSAFE, procedure: 'GPS-RESCUE' }, 3, { satellites: 4 }).commands).toEqual([
      'hold',
      'neutral',
      'disarm',
    ]);
  });

  it('does not restart the motors when the radio comes back', () => {
    let { state } = run(DEFAULT_FAILSAFE, 3);
    for (let step = 0; step < 20; step += 1) {
      state = stepFailsafe(state, { linked: true, armed: true, throttle: 0.5 }, 0.1);
    }
    expect(state.command).toBe('disarm');
    for (let step = 0; step < 20; step += 1) {
      state = stepFailsafe(state, { linked: true, armed: false, throttle: 0 }, 0.1);
    }
    expect(state.command).toBe('pilot');
  });

  it('gives the sticks back after a short gap', () => {
    const { state } = run(DEFAULT_FAILSAFE, 0.8);
    expect(state.command).toBe('neutral');
    expect(stepFailsafe(state, { linked: true, armed: true, throttle: 0.5 }, 0.1).command).toBe('pilot');
  });
});

describe('keyboard and gamepad', () => {
  it('keeps the throttle and centres the other sticks', () => {
    let sticks = createSticks();
    for (let step = 0; step < 100; step += 1) {
      sticks = stepKeyboard(sticks, new Set(['KeyW', 'ArrowRight']), 0.02);
    }
    expect(sticks.left.y).toBe(1);
    expect(sticks.right.x).toBe(1);
    for (let step = 0; step < 100; step += 1) {
      sticks = stepKeyboard(sticks, new Set(), 0.02);
    }
    expect(sticks.left.y).toBe(1);
    expect(sticks.right.x).toBe(0);
    const modeOne = stepKeyboard(createSticks(), new Set(['ArrowUp']), 0.1, { mode: 1 });
    expect(modeOne.right.y).toBeCloseTo(0.12);
  });

  it('reads a game pad and a transmitter', () => {
    const { sticks } = readGamepad([0, 1, 0.5, -1], STANDARD_GAMEPAD);
    expect(sticks.left.y).toBe(-1);
    expect(sticks.right.y).toBe(1);
    const { controls } = readGamepad([0.5, 0, -1, 1], TRANSMITTER_JOYSTICK);
    expect(controls).toEqual({ roll: 0.5, pitch: 0, yaw: 1, throttle: 0 });
    expect(guessMapping('RadioMaster Pocket Joystick (Vendor: 1209)')).toBe(TRANSMITTER_JOYSTICK);
    expect(guessMapping('Xbox 360 Controller')).toBe(STANDARD_GAMEPAD);
  });

  it('calibrates and finds the moved axis', () => {
    let calibration = updateCalibration(null, [0.1]);
    calibration = updateCalibration(calibration, [-0.7]);
    calibration = updateCalibration(calibration, [0.9]);
    expect(readAxis([0.9], calibration[0])).toBeCloseTo(1);
    expect(readAxis([-0.7], calibration[0])).toBeCloseTo(-1);
    expect(readAxis([0.1], calibration[0])).toBeCloseTo(0);
    expect(detectMovedAxis([0, 0, 0], [0.1, -0.9, 0.2])).toEqual({ index: 1, invert: true });
    expect(detectMovedAxis([0, 0], [0.1, 0.2])).toBeNull();
    expect(applyDeadband(0.03)).toBe(0);
    expect(applyDeadband(-1)).toBe(-1);
  });
});
