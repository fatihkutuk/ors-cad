// Turns a saved design (ids and millimetres) into engine objects (SI units).

import { atmosphereAt } from './atmosphere.js';
import { createBattery } from './battery.js';
import { createEsc } from './esc.js';
import { createLayout, propellerClearance } from './layout.js';
import { combineBodies } from './massProperties.js';
import { createMotor } from './motor.js';
import { createPropeller } from './propeller.js';
import { armSection } from './structure.js';
import { downloadFraction, dragAreas } from './airframe.js';
import { MOTORS } from '../data/motors.js';
import { PROPELLERS } from '../data/propellers.js';
import { BATTERIES } from '../data/batteries.js';
import { resolveMaterial } from '../data/materials.js';

export const DESIGN_VERSION = 1;

const DEFAULT_ENVIRONMENT = {
  altitude: 0,
  temperature: 20,
  windSpeed: 0,
  gustIntensity: 0,
  windDirection: 0,
};

const OWN_ITEMS = new Map([...MOTORS, ...PROPELLERS, ...BATTERIES].map(item => [item.id, item]));

// catalogue: extra items from the electronics part of the mode (ESC, flight controller, ...).
function findItem(reference, catalogue) {
  if (reference === undefined || reference === null || reference === '') return null;
  if (typeof reference === 'object') return reference;
  return catalogue.find(item => item.id === reference) ?? OWN_ITEMS.get(reference) ?? null;
}

function requireItem(reference, catalogue, label) {
  const item = findItem(reference, catalogue);
  if (item === null) throw new Error(`${label} bulunamadı: ${reference}`);
  return item;
}

export function createDefaultDesign() {
  return {
    version: DESIGN_VERSION,
    name: 'Yeni drone',
    purpose: 'freestyle',
    layout: { type: 'quad-x', wheelbase: 225 },
    frame: { material: 'carbon-plate', process: 'cnc', armWidth: 14, armThickness: 5, plateThickness: 2 },
    motor: 'tmotor-f60pro5-1750',
    propeller: 'gemfan-51466',
    battery: 'tattu-rline-6s-1300',
    esc: '',
    flightController: '',
    receiver: '',
    payload: [{ name: 'Kamera ve görüntü vericisi', mass: 35, position: [40, 0, 20] }],
    environment: { ...DEFAULT_ENVIRONMENT },
  };
}

function bodyDefaults(wheelbase, battery) {
  const width = Math.max(0.038, Math.min(0.2 * wheelbase, 0.16));
  const length = Math.max(0.045, Math.min(0.5 * wheelbase, 0.32));
  const packVolume = battery.mass / 2000;
  const packHeight = Math.cbrt(packVolume / 2);
  return { width, length, height: 0.025 + packHeight, packHeight };
}

function resolveFrame(source, layout, battery) {
  const material = resolveMaterial(source.material, source.process, source.buildDirection);
  const defaults = bodyDefaults(layout.wheelbase / 1000, battery);
  const frame = {
    material,
    armProfile: source.armProfile === 'tube' ? 'tube' : 'rectangle',
    armWidth: (source.armWidth ?? 12) / 1000,
    armThickness: (source.armThickness ?? 5) / 1000,
    armWall: (source.armWall ?? 1) / 1000,
    plateThickness: (source.plateThickness ?? 2) / 1000,
    printWall: (source.printWall ?? 1.6) / 1000,
    infill: material.layered ? (source.infill ?? 0.4) : 1,
    bodyWidth: source.bodyWidth ? source.bodyWidth / 1000 : defaults.width,
    bodyLength: source.bodyLength ? source.bodyLength / 1000 : defaults.length,
    bodyHeight: source.bodyHeight ? source.bodyHeight / 1000 : defaults.height,
    packHeight: defaults.packHeight,
    dragArea: source.dragArea ?? null, // m^2, from a measurement
    givenMass: source.mass ? source.mass / 1000 : null,
  };
  const halfBody = Math.min(frame.bodyWidth, frame.bodyLength) / 2;
  frame.armLength = Math.max(layout.armRadius - halfBody, 0.01);
  const armMass = armSection(frame).area * frame.armLength * material.density;
  const plateArea = frame.bodyWidth * frame.bodyLength;
  const plateMass = 2 * 0.8 * plateArea * frame.plateThickness * material.density;
  const hardware = 0.002 + 0.12 * (armMass * layout.armCount + plateMass);
  const calculated = armMass * layout.armCount + plateMass + hardware;
  const ratio = frame.givenMass ? frame.givenMass / calculated : 1;
  frame.armMass = armMass * ratio;
  frame.plateMass = (plateMass + hardware) * ratio;
  frame.mass = calculated * ratio;
  return frame;
}

// Rough mass of the electronics that the design does not name, g.
function electronicsMass(item, fallback) {
  return (item?.mass ?? fallback) / 1000;
}

function isFourInOne(spec) {
  if (!spec) return true;
  const channels = spec.channels ?? spec.outputs ?? spec.motorCount;
  if (channels) return channels >= 4;
  return /4.?in.?1|aio/i.test(`${spec.id} ${spec.name} ${spec.kind}`);
}

function collectBodies(design, parts, items) {
  const { layout, frame, motor, propeller, battery, esc } = parts;
  const bodies = [];
  const push = (name, mass, position, size) => bodies.push({ name, mass, position, size });

  for (let arm = 0; arm < layout.armCount; arm += 1) {
    const rotor = layout.rotors.find(item => item.arm === arm);
    const share = (layout.armRadius - frame.armLength) / layout.armRadius;
    const end = [rotor.position[0], rotor.position[1], 0];
    const start = [end[0] * share, end[1] * share, 0];
    bodies.push({ name: 'Kol', mass: frame.armMass, from: start, to: end });
  }
  push('Gövde', frame.plateMass, [0, 0, 0.01], [frame.bodyLength, frame.bodyWidth, 0.02]);
  for (const rotor of layout.rotors) {
    const [x, y, z] = rotor.position;
    push('Motor', motor.mass, [x, y, z * 0.6], [parts.motorDiameter, parts.motorDiameter, parts.motorHeight]);
    // The spinning propeller is seen as a thin rod averaged over a turn
    push('Pervane', propeller.mass, [x, y, z], [propeller.diameter * 0.5, propeller.diameter * 0.5, 0.003]);
  }
  const packHeight = frame.packHeight;
  const batteryPosition = design.batteryPosition
    ? design.batteryPosition.map(value => value / 1000)
    : [0, 0, 0.025 + packHeight / 2];
  push('Pil', battery.mass, batteryPosition, [packHeight * 2, packHeight, packHeight]);

  const escCopies = isFourInOne(items.esc) ? Math.ceil(layout.rotors.length / 4) : layout.rotors.length;
  const escMass = items.esc ? esc.mass * escCopies : esc.mass * layout.rotors.length * 0.6;
  push('ESC', escMass, [0, 0, 0.008], [0.04, 0.04, 0.008]);
  const small = battery.energy < 6;
  push(
    'Uçuş kontrol kartı',
    electronicsMass(items.flightController, small ? 2 : 8),
    [0, 0, 0.016],
    [0.036, 0.036, 0.008],
  );
  push(
    'Alıcı',
    electronicsMass(items.receiver, small ? 0.5 : 2),
    [-frame.bodyLength * 0.35, 0, 0.016],
    [0.02, 0.012, 0.004],
  );
  if (items.video)
    push(
      'Görüntü vericisi',
      electronicsMass(items.video, 25),
      [frame.bodyLength * 0.25, 0, 0.018],
      [0.03, 0.03, 0.015],
    );
  if (items.gps) push('GPS', electronicsMass(items.gps, 9), [-frame.bodyLength * 0.45, 0, 0.03], [0.02, 0.02, 0.008]);
  const wiring = 0.0005 + 0.05 * (motor.mass * layout.rotors.length + escMass) + 0.02 * battery.mass;
  push('Kablo ve bağlantı', wiring, [0, 0, 0.01], [frame.bodyLength, frame.bodyWidth, 0.01]);

  for (const payload of design.payload ?? []) {
    const position = (payload.position ?? [0, 0, -20]).map(value => value / 1000);
    const side = Math.cbrt(payload.mass / 1e6);
    push(payload.name ?? 'Yük', payload.mass / 1000, position, [side, side, side]);
  }
  return bodies;
}

// options.catalogue: array of electronics items; options.environment overrides the saved one.
export function resolveDesign(design, options = {}) {
  const catalogue = options.catalogue ?? [];
  const environment = { ...DEFAULT_ENVIRONMENT, ...design.environment, ...options.environment };
  const air = atmosphereAt(environment.altitude, environment.temperature);
  const items = {
    motor: requireItem(design.motor, catalogue, 'Motor'),
    propeller: requireItem(design.propeller, catalogue, 'Pervane'),
    battery: requireItem(design.battery, catalogue, 'Pil'),
    esc: findItem(design.esc, catalogue),
    flightController: findItem(design.flightController, catalogue),
    receiver: findItem(design.receiver, catalogue),
    video: findItem(design.video, catalogue),
    gps: findItem(design.gps, catalogue),
  };
  const motor = createMotor(items.motor);
  const propeller = createPropeller(items.propeller);
  const battery = createBattery(items.battery);
  const esc = createEsc(items.esc ?? {}, motor.maximumCurrent);
  const layout = createLayout(design.layout);
  const frame = resolveFrame(design.frame ?? {}, layout, battery);
  const motorDiameter = items.motor.outerDiameter ? items.motor.outerDiameter / 1000 : 0.093 * motor.mass ** 0.36;
  const parts = { layout, frame, motor, propeller, battery, esc, motorDiameter, motorHeight: 0.65 * motorDiameter };
  const bodies = collectBodies(design, parts, items);
  const massProperties = combineBodies(bodies);
  const payloadDragArea = (design.payload ?? []).reduce(
    (sum, item) => sum + (item.dragArea ?? defaultPayloadDrag(item)),
    0,
  );
  const areas = dragAreas({ ...parts, payloadDragArea });
  const download = downloadFraction({ frame, propellerRadius: propeller.radius, motorDiameter });
  return {
    name: design.name,
    purpose: design.purpose ?? 'freestyle',
    environment,
    air,
    ...parts,
    items,
    bodies,
    ...massProperties,
    dragAreas: areas,
    download,
    clearance: propellerClearance(layout, propeller.diameter),
    avionicsPower: avionicsPower(design, items, battery),
  };
}

// A cube of 1000 kg/m^3 with Cd 1
function defaultPayloadDrag(payload) {
  return Math.cbrt(payload.mass / 1e6) ** 2;
}

// Flight controller, receiver, video and camera, W
function avionicsPower(design, items, battery) {
  if (design.avionicsPower !== undefined) return design.avionicsPower;
  let power = battery.energy < 6 ? 0.8 : 1.8;
  if (items.video) power += items.video.power ?? 7;
  if (items.gps) power += 0.3;
  return power;
}
