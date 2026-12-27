// Blade element momentum theory with Prandtl tip and root loss.
// The unknown is the axial induced velocity in each annulus, so it also works at zero airspeed.
// Leishman, Principles of Helicopter Aerodynamics, ch. 3; Drela, QPROP formulation.

import { sectionCoefficients, SECTION_CONSTANTS } from './airfoil.js';
import { interpolate, RAD } from './math.js';

const STATION_COUNT = 24;

// geometry: { diameter (m), blades, stations: [{ r, chord, twist }], section: { camber, thickness } }
// r and chord are fractions of the radius, twist is in degrees.
function prandtlLoss(blades, r, hub, inflowAngle) {
  const sine = Math.max(Math.abs(Math.sin(inflowAngle)), 1e-4);
  const tip = (blades / 2) * ((1 - r) / (r * sine));
  const root = (blades / 2) * ((r - hub) / (hub * sine));
  const tipLoss = (2 / Math.PI) * Math.acos(Math.min(1, Math.exp(-tip)));
  const rootLoss = (2 / Math.PI) * Math.acos(Math.min(1, Math.exp(-Math.max(root, 0))));
  return Math.max(tipLoss * rootLoss, 1e-3);
}

function annulusLoads(induced, context) {
  const { speed, omega, radius, r, chord, twist, blades, hub, air, section, constants } = context;
  const axial = speed + induced;
  const tangentialFree = omega * r * radius;
  // Induced velocity is normal to the resultant flow, which gives the swirl part.
  const discriminant = Math.max(tangentialFree ** 2 - 4 * induced * axial, 0);
  const tangential = (tangentialFree + Math.sqrt(discriminant)) / 2;
  const inflowAngle = Math.atan2(axial, tangential);
  const resultantSquared = axial ** 2 + tangential ** 2;
  const reynolds = (air.density * Math.sqrt(resultantSquared) * chord * radius) / air.viscosity;
  const mach = Math.min(Math.sqrt(resultantSquared) / air.soundSpeed, 0.75);
  const { lift, drag, stalled } = sectionCoefficients(twist - inflowAngle, reynolds, section, constants);
  // Prandtl-Glauert correction for compressible lift
  const compressibleLift = lift / Math.sqrt(1 - mach * mach);
  const pressure = 0.5 * air.density * resultantSquared * chord * radius * blades;
  const cosine = Math.cos(inflowAngle);
  const sine = Math.sin(inflowAngle);
  const thrustPerLength = pressure * (compressibleLift * cosine - drag * sine);
  const torquePerLength = pressure * (compressibleLift * sine + drag * cosine) * r * radius;
  const loss = prandtlLoss(blades, r, hub, inflowAngle);
  const momentum = 4 * Math.PI * air.density * r * radius * loss * induced * Math.abs(axial);
  return { thrustPerLength, torquePerLength, momentum, reynolds, inflowAngle, stalled, lift, resultantSquared };
}

function solveAnnulus(context) {
  const tipSpeed = context.omega * context.radius;
  let low = -0.3 * tipSpeed;
  let high = 0.6 * tipSpeed;
  const mismatch = induced => {
    const loads = annulusLoads(induced, context);
    return loads.thrustPerLength - loads.momentum;
  };
  if (mismatch(0) >= 0) low = 0;
  else high = 0;
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (mismatch(middle) > 0) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

export function analyseBlade(geometry, { rpm, speed = 0, air, constants = SECTION_CONSTANTS }) {
  const radius = geometry.diameter / 2;
  const omega = (rpm * Math.PI) / 30;
  const hub = geometry.hub ?? Math.max(geometry.stations[0].r, 0.1);
  const chordTable = geometry.stations.map(station => [station.r, station.chord]);
  const twistTable = geometry.stations.map(station => [station.r, station.twist]);
  const width = (1 - hub) / STATION_COUNT;
  let thrust = 0;
  let torque = 0;
  const stations = [];
  for (let index = 0; index < STATION_COUNT; index += 1) {
    const r = hub + (index + 0.5) * width;
    const context = {
      speed,
      omega,
      radius,
      r,
      hub,
      air,
      constants,
      blades: geometry.blades,
      chord: interpolate(chordTable, r),
      twist: interpolate(twistTable, r) * RAD,
      section: geometry.section ?? {},
    };
    const induced = solveAnnulus(context);
    const loads = annulusLoads(induced, context);
    thrust += loads.thrustPerLength * width * radius;
    torque += loads.torquePerLength * width * radius;
    stations.push({ r, induced, ...loads });
  }
  const n = rpm / 60;
  const thrustCoefficient = thrust / (air.density * n ** 2 * geometry.diameter ** 4);
  const powerCoefficient = (torque * omega) / (air.density * n ** 3 * geometry.diameter ** 5);
  return { thrust, torque, power: torque * omega, thrustCoefficient, powerCoefficient, stations };
}

// Chord and twist of an ordinary propeller when only diameter and pitch are known.
// Shape is the mean of the UIUC geometry files of nine moulded propellers.
const TYPICAL_CHORD = [
  [0.15, 0.68],
  [0.3, 0.94],
  [0.45, 1.1],
  [0.6, 1.1],
  [0.75, 0.94],
  [0.9, 0.62],
  [1, 0.25],
];

export function typicalGeometry({ diameter, pitch, blades = 2, chordRatio = 0.2, camber = 0.05, thickness = 0.1 }) {
  const stations = TYPICAL_CHORD.map(([r, shape]) => {
    const pitchAngle = Math.atan(pitch / (2 * Math.PI * r * (diameter / 2)));
    const twist = Math.min(pitchAngle / RAD, 38);
    return { r, chord: shape * chordRatio, twist };
  });
  return { diameter, blades, stations, section: { camber, thickness } };
}
