// Picks matching electronics from the catalogue. Used for one-click fixes and for beginners.
import { ELECTRONICS_CATALOGUE } from './catalogue/index.js';
import { LAYOUT_TYPES, buildMotorLayout } from './layout.js';
import { packVoltage, propellerDiameterMm } from './resolve.js';
import { hasCan } from './wiring.js';

const ESC_MARGIN = 1.1;
const TRUST_ORDER = { measured: 0, manufacturer: 1, typical: 2 };

export function sameMount(first, second) {
  if (!first || !second) {
    return null;
  }
  const slack = 0.6;
  return Math.abs(first[0] - second[0]) <= slack && Math.abs(first[1] - second[1]) <= slack;
}

function acceptsCells(item, cells) {
  const min = item.minCells ?? 1;
  const max = item.maxCells ?? 0;
  return cells >= min && cells <= max;
}

function byTrustThen(score) {
  return (first, second) => {
    const trust = TRUST_ORDER[first.confidence] - TRUST_ORDER[second.confidence];
    return trust || score(first) - score(second);
  };
}

/** Finds an ESC for the pack and the motor current. */
export function recommendEsc({ cells, maxPerMotor, mount = null, motorCount = 4, type = null }) {
  const needed = maxPerMotor * ESC_MARGIN;
  const usable = ELECTRONICS_CATALOGUE.escs.filter((esc) => {
    if (!acceptsCells(esc, cells) || esc.continuousCurrent < needed) {
      return false;
    }
    if (type && esc.type !== type) {
      return false;
    }
    return !(mount && esc.type === '4in1' && !sameMount(esc.mount, mount));
  });
  const countOf = (esc) => (esc.type === '4in1' ? Math.ceil(motorCount / 4) : motorCount);
  // Prefer one board over loose ESCs, then the lightest set.
  const score = (esc) => (esc.type === '4in1' ? 0 : 1000) + esc.mass * countOf(esc);
  return [...usable].sort(byTrustThen(score))[0] ?? null;
}

/** Finds a flight controller. uartCount is the number of free UARTs needed. */
export function recommendFlightController({
  cells,
  mount = null,
  motorCount = 4,
  uartCount = 3,
  firmware = 'betaflight',
  can = false,
  minFiveVoltCurrent = 0,
}) {
  const usable = ELECTRONICS_CATALOGUE.flightControllers.filter((board) => {
    const supported = firmware === 'ardupilot' ? board.ardupilotBoard : board.betaflightTarget;
    if (!supported || board.escBuiltIn) {
      return false;
    }
    if (board.directBattery && !acceptsCells(board, cells)) {
      return false;
    }
    if (!board.directBattery && !hasCan(board)) {
      return false;
    }
    if (mount && !sameMount(board.mount, mount)) {
      return false;
    }
    if (can && !hasCan(board)) {
      return false;
    }
    const five = board.bec.find((item) => item.voltage >= 4.9 && item.voltage <= 5.5);
    if (minFiveVoltCurrent && (five?.current ?? 0) < minFiveVoltCurrent) {
      return false;
    }
    const free = board.uarts.filter((uart) => uart.role !== 'bluetooth' && uart.tx && uart.rx).length;
    return board.motorOutputs >= motorCount && free >= uartCount;
  });
  const score = (board) => (board.logging ? 0 : 50) + (board.directBattery ? 0 : 200) + board.mass;
  return [...usable].sort(byTrustThen(score))[0] ?? null;
}

const LONG_RANGE_PURPOSES = ['long-range', 'mapping', 'delivery', 'agriculture', 'survey'];
const NAVIGATION_PURPOSES = [...LONG_RANGE_PURPOSES, 'photo', 'camera', 'cinematic', 'research'];
const STACK_30 = [30.5, 30.5];
const STACK_20 = [20, 20];
const SMALL_PROPELLER_MM = 95;

/**
 * Picks a complete set for a beginner. Needs a motor with maxCurrent and a battery.
 * Returns the fields to merge into the design.
 */
export function recommendElectronics({ motor, battery, propeller = null, layout, purpose = 'freestyle' }) {
  if (!LAYOUT_TYPES.includes(layout.type)) {
    throw new Error(`Unknown layout type: ${layout.type}`);
  }
  const motorCount = buildMotorLayout(layout).motors.length;
  const cells = battery.cells;
  const diameter = propellerDiameterMm(propeller) ?? 130;
  const small = diameter < SMALL_PROPELLER_MM;
  const navigates = NAVIGATION_PURPOSES.includes(purpose);
  const firmware = navigates ? 'ardupilot' : 'betaflight';
  const maxPerMotor = motor.maxCurrent;
  const outputs = motorCount + (layout.type === 'tri' ? 1 : 0);
  const mounts = small ? [STACK_20, STACK_30, null] : [STACK_30, STACK_20, null];
  let esc = null;
  let board = null;
  for (const mount of mounts) {
    esc = recommendEsc({ cells, maxPerMotor, mount, motorCount });
    const wantedMount = esc?.type === '4in1' ? esc.mount : mount;
    board = recommendFlightController({ cells, mount: wantedMount, motorCount: outputs, firmware });
    if (esc && board) {
      break;
    }
  }
  board ??= recommendFlightController({ cells, motorCount: outputs, firmware: 'ardupilot' });
  const longRange = LONG_RANGE_PURPOSES.includes(purpose);
  const receiver = longRange ? 'radiomaster-bandit-br3' : 'radiomaster-rp1-v2';
  const pack = packVoltage(battery);
  const video = pack.max <= 25.3 && cells >= 3 ? 'rush-tank-ultimate-mini' : null;
  return {
    esc: esc?.id ?? null,
    flightController: board?.id ?? null,
    receiver,
    video,
    gps: navigates ? 'matek-m10-5883' : null,
    electronics: {
      firmware: board?.betaflightTarget || firmware === 'ardupilot' ? firmware : 'ardupilot',
      transmitter: longRange ? null : 'radiomaster-pocket',
    },
  };
}
