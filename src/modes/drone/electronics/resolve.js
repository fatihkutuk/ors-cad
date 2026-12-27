// Turns the ids of a design into full parts. Motors, propellers and batteries come from
// the physics catalogue, passed in by the caller, or as custom objects inside the design.
import { findPart } from './catalogue/index.js';

const CELL_VOLTAGES = {
  LiPo: { full: 4.2, nominal: 3.7, warning: 3.5, empty: 3.3 },
  LiHV: { full: 4.35, nominal: 3.8, warning: 3.5, empty: 3.3 },
  'Li-ion': { full: 4.2, nominal: 3.6, warning: 3.1, empty: 2.8 },
  LiFePO4: { full: 3.65, nominal: 3.2, warning: 2.9, empty: 2.6 },
};

/** Maps free-form chemistry names to one of the known tables. */
export function cellVoltages(chemistry = 'LiPo') {
  const key = String(chemistry)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (key.includes('hv')) {
    return CELL_VOLTAGES.LiHV;
  }
  if (key.includes('fe')) {
    return CELL_VOLTAGES.LiFePO4;
  }
  if (key.includes('ion') || key.includes('18650') || key.includes('21700')) {
    return CELL_VOLTAGES['Li-ion'];
  }
  return CELL_VOLTAGES.LiPo;
}

const CONNECTOR_ALIASES = {
  xt30: 'xt30',
  xt30u: 'xt30',
  xt60: 'xt60',
  xt60h: 'xt60',
  xt90: 'xt90',
  xt90s: 'xt90',
  as150: 'as150',
  as150u: 'as150',
  bt20: 'bt20',
  ph20: 'ph20',
  jstph: 'ph20',
  jstph20: 'ph20',
  mr30: 'mr30',
};

export function findConnector(name) {
  const key = String(name ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return findPart(CONNECTOR_ALIASES[key] ?? '');
}

function pick(value, external, problems, slot, required) {
  if (value === undefined || value === null || value === '') {
    if (required) {
      problems.push({ slot, reason: 'missing' });
    }
    return null;
  }
  if (typeof value === 'object') {
    return value;
  }
  const part = external?.find(item => item.id === value) ?? findPart(value);
  if (!part) {
    problems.push({ slot, reason: 'unknown', id: value });
  }
  return part ?? null;
}

function chooseFirmware(design, flightController) {
  const wanted = design.electronics?.firmware ?? design.firmware;
  if (wanted) {
    return wanted;
  }
  const canBetaflight = !flightController || Boolean(flightController.betaflightTarget);
  return canBetaflight ? 'betaflight' : 'ardupilot';
}

/**
 * @param design the shared drone design
 * @param external { motors, propellers, batteries } catalogue arrays of the physics engine
 */
export function resolveDesign(design, external = {}) {
  const problems = [];
  const extras = design.electronics ?? {};
  const motor = pick(design.motor, external.motors, problems, 'motor', true);
  const propeller = pick(design.propeller, external.propellers, problems, 'propeller', true);
  const battery = pick(design.battery, external.batteries, problems, 'battery', true);
  const flightController = pick(design.flightController, null, problems, 'flightController', true);
  const hasBuiltInEsc = Boolean(flightController?.escBuiltIn);
  const usesBuiltInEsc = hasBuiltInEsc && !design.esc;
  const esc = pick(design.esc, null, problems, 'esc', !usesBuiltInEsc);
  const receiver = pick(design.receiver, null, problems, 'receiver', true);
  const video = pick(design.video, null, problems, 'video', false);
  const gps = pick(design.gps, null, problems, 'gps', false);
  const needsCamera = Boolean(video) && !video.digital;
  const cameraChoice = extras.camera ?? (needsCamera ? 'runcam-phoenix-2' : null);
  const camera = needsCamera ? pick(cameraChoice, null, problems, 'camera', true) : null;
  const buzzerChoice = extras.buzzer === undefined ? 'buzzer-5v' : extras.buzzer;
  const buzzer = pick(buzzerChoice, null, problems, 'buzzer', false);
  const leds = pick(extras.leds, null, problems, 'leds', false);
  const transmitter = pick(extras.transmitter, null, problems, 'transmitter', false);
  const connectorName = extras.batteryConnector ?? battery?.connector;
  const connector = battery ? findConnector(connectorName) : null;
  if (battery && !connector) {
    problems.push({ slot: 'batteryConnector', reason: connectorName ? 'unknown' : 'missing', id: connectorName });
  }
  return {
    design,
    extras,
    firmware: chooseFirmware(design, flightController),
    motor,
    propeller,
    battery,
    esc,
    usesBuiltInEsc,
    flightController,
    receiver,
    video,
    camera,
    gps,
    buzzer,
    leds,
    transmitter,
    connector,
    problems,
  };
}

/** Lowest and highest voltage of the whole pack. */
export function packVoltage(battery) {
  const cell = cellVoltages(battery.chemistry);
  return {
    min: round1(cell.empty * battery.cells),
    nominal: round1(cell.nominal * battery.cells),
    max: round1(cell.full * battery.cells),
  };
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

const MM_PER_INCH = 25.4;

/** Propeller diameter in mm; accepts inches or millimetres. */
export function propellerDiameterMm(propeller) {
  if (!propeller) {
    return null;
  }
  if (propeller.diameterMm) {
    return propeller.diameterMm;
  }
  const inches = propeller.diameterIn ?? propeller.diameterInch ?? propeller.diameterInches;
  if (inches) {
    return inches * MM_PER_INCH;
  }
  if (!propeller.diameter) {
    return null;
  }
  // No drone propeller is larger than 40 inches or smaller than 40 mm without a unit.
  return propeller.diameter < 40 ? propeller.diameter * MM_PER_INCH : propeller.diameter;
}
