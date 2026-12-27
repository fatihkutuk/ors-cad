// Rotor model for hover, climb, descent and edgewise flight.
//
// Every propeller is reduced to three numbers that wind tunnels measure:
//   ct0, cp0  static thrust and power coefficient (propeller convention, n in rev/s)
//   j0        advance ratio V/(nD) at which thrust becomes zero
// From these a blade element + momentum (Glauert) model follows without more tuning.
// Source of the method: Leishman ch. 2-5. Check against UIUC data: docs/drone-physics.md.

import { analyseBlade, typicalGeometry } from './bladeElement.js';
import { STANDARD_AIR } from './atmosphere.js';
import { clamp } from './math.js';

const PI = Math.PI;
// Propeller coefficients to rotor coefficients (reference: disk area and tip speed)
const TO_ROTOR_THRUST = 4 / PI ** 3;
const TO_ROTOR_POWER = 4 / PI ** 4;
// Mean thrust curve correction found on 12 UIUC propellers
const THRUST_CURVATURE = 0.22;
// Bending blades lean the thrust backward by this much per unit advance ratio. Rigid blade theory alone
// gives about half of the in-plane drag measured on small quadrotors (Hattenberger et al., IMAV 2022).
const BLADE_FLEX_TILT = 0.7;
const EDGEWISE_PROFILE_GROWTH = 4.65; // profile power grows with 1 + K mu^2 (Leishman, ch. 5)
const MAXIMUM_TIP_MACH = 0.7;

function reynoldsAt75(propeller, rpm, air) {
  const tipSpeed = ((rpm * PI) / 30) * (propeller.diameter / 2);
  const chord = propeller.chordRatio * (propeller.diameter / 2);
  return (air.density * 0.75 * tipSpeed * chord) / air.viscosity;
}

// spec: catalogue item or custom object.
//   { diameter mm, pitch mm, blades, mass g, chordRatio, aero? | geometry? }
//   aero: { ct0, cp0, j0, referenceReynolds, ctExponent, cpExponent }
export function createPropeller(spec) {
  const diameter = spec.diameter / 1000;
  const pitch = spec.pitch / 1000;
  const blades = spec.blades ?? 2;
  const chordRatio = spec.chordRatio ?? defaultChordRatio(blades);
  const base = {
    id: spec.id ?? 'custom',
    name: spec.name ?? 'Özel pervane',
    diameter,
    radius: diameter / 2,
    diskArea: (PI * diameter ** 2) / 4,
    pitch,
    blades,
    chordRatio,
    mass: (spec.mass ?? estimatePropellerMass(spec.diameter, blades) * 1000) / 1000,
    maximumRpm: spec.maximumRpm ?? null,
    dataQuality: spec.aero ? (spec.confidence ?? 'typical') : 'calculated',
  };
  base.inertia = bladeInertia(base.mass, base.radius);
  const aero = spec.aero ?? calculateAero(base, spec.geometry);
  return { ...base, aero, rotor: rotorConstants(aero) };
}

function defaultChordRatio(blades) {
  if (blades >= 5) return 0.22;
  if (blades >= 3) return 0.21;
  return 0.18;
}

// Mass trend of moulded and carbon propellers, kg. diameter in mm.
export function estimatePropellerMass(diameter, blades = 2) {
  const inches = diameter / 25.4;
  return 0.0001 * inches ** 2.1 * (blades / 2);
}

// A blade is close to a thin rod whose mass is concentrated toward the hub.
function bladeInertia(mass, radius) {
  return 0.21 * mass * radius ** 2;
}

function calculateAero(base, geometry) {
  const shape = geometry
    ? { diameter: base.diameter, blades: base.blades, ...geometry }
    : typicalGeometry({
        diameter: base.diameter,
        pitch: base.pitch,
        blades: base.blades,
        chordRatio: base.chordRatio,
      });
  const air = STANDARD_AIR;
  // Two speeds: tip at 60 and 120 m/s
  const lowRpm = (60 / base.radius) * (30 / PI);
  const highRpm = 2 * lowRpm;
  const low = analyseBlade(shape, { rpm: lowRpm, air });
  const high = analyseBlade(shape, { rpm: highRpm, air });
  const ctExponent = Math.log(high.thrustCoefficient / low.thrustCoefficient) / Math.log(2);
  const cpExponent = Math.log(high.powerCoefficient / low.powerCoefficient) / Math.log(2);
  return {
    ct0: high.thrustCoefficient,
    cp0: high.powerCoefficient,
    j0: zeroThrustAdvance(shape, highRpm, air),
    referenceReynolds: reynoldsAt75(base, highRpm, air),
    ctExponent: clamp(ctExponent, -0.05, 0.25),
    cpExponent: clamp(cpExponent, -0.25, 0.15),
  };
}

function zeroThrustAdvance(shape, rpm, air) {
  let low = 0.05;
  let high = 2.5;
  for (let step = 0; step < 14; step += 1) {
    const middle = (low + high) / 2;
    const speed = (middle * rpm * shape.diameter) / 60;
    if (analyseBlade(shape, { rpm, speed, air }).thrust > 0) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

// Two unknowns of the blade element thrust law, taken from ct0 and j0.
function rotorConstants(aero) {
  const thrust = aero.ct0 * TO_ROTOR_THRUST;
  const hoverInflow = Math.sqrt(thrust / 2);
  const pitchTerm = aero.j0 / (2 * PI);
  const liftFactor = thrust / Math.max(pitchTerm - hoverInflow / 2, 0.01);
  return { pitchTerm, liftFactor };
}

function reynoldsFactors(propeller, rpm, air) {
  const { aero } = propeller;
  const ratio = clamp(reynoldsAt75(propeller, rpm, air) / aero.referenceReynolds, 0.15, 2.5);
  const thrust = ratio ** (aero.ctExponent ?? 0.08);
  const power = ratio ** (aero.cpExponent ?? -0.05);
  return { thrust, power };
}

export function staticCoefficients(propeller, rpm, air = STANDARD_AIR) {
  const factors = reynoldsFactors(propeller, rpm, air);
  return {
    thrustCoefficient: propeller.aero.ct0 * factors.thrust,
    powerCoefficient: propeller.aero.cp0 * factors.power,
  };
}

// Induced velocity ratio in vertical descent, Leishman eq. 2.97 (fit to rotor tests).
function descentInducedRatio(climbRatio) {
  const x = clamp(climbRatio, -2, 0);
  return 1 - 1.125 * x - 1.372 * x ** 2 - 1.718 * x ** 3 - 0.655 * x ** 4;
}

function thrustFromInflow(propeller, factor, climb, induced, advance) {
  const { pitchTerm, liftFactor } = propeller.rotor;
  const curve = clamp((PI * climb) / propeller.aero.j0, 0, 1);
  const bend = THRUST_CURVATURE * propeller.aero.ct0 * TO_ROTOR_THRUST * curve * (1 - curve);
  const blade = liftFactor * (pitchTerm * (1 + 1.5 * advance ** 2) - (climb + induced) / 2);
  return factor * (blade + bend);
}

function solveInflow(propeller, factor, climb, advance) {
  const hoverThrust = propeller.aero.ct0 * TO_ROTOR_THRUST * factor;
  const hoverInflow = Math.sqrt(hoverThrust / 2);
  const climbRatio = climb / hoverInflow;
  // Momentum theory has no answer here, use the measured descent curve
  if (climbRatio < -0.05 && climbRatio > -2 && advance < 1.5 * hoverInflow) {
    const vertical = descentInducedRatio(climbRatio) * hoverInflow;
    const share = clamp(advance / (1.5 * hoverInflow), 0, 1);
    const forward = hoverInflow / Math.sqrt(1 + (advance / hoverInflow) ** 2);
    return (1 - share) * vertical + share * forward;
  }
  // Solve blade element thrust = momentum thrust
  let low = -0.5;
  let high = 0.6;
  for (let step = 0; step < 34; step += 1) {
    const induced = (low + high) / 2;
    const thrust = thrustFromInflow(propeller, factor, climb, induced, advance);
    const momentum = 2 * induced * Math.sqrt(advance ** 2 + (climb + induced) ** 2);
    if (thrust > momentum) low = induced;
    else high = induced;
  }
  return (low + high) / 2;
}

// Non-ideal power falls between hover and mid advance ratio (UIUC data, 12 propellers).
function residualPowerShare(propeller, climb) {
  const thrust = propeller.aero.ct0 * TO_ROTOR_THRUST;
  const power = propeller.aero.cp0 * TO_ROTOR_POWER;
  const hoverShare = Math.max(1 - thrust ** 1.5 / Math.SQRT2 / power, 0.03);
  const cruiseShare = Math.min(hoverShare, 0.1 + 0.25 * hoverShare);
  const progress = clamp((PI * climb) / propeller.aero.j0 / 0.6, 0, 1);
  return hoverShare + (cruiseShare - hoverShare) * progress;
}

// Forces of one rotor.
//   axialSpeed   air speed through the disk from above, positive in climb (m/s)
//   edgeSpeed    air speed in the disk plane (m/s)
//   inducedSpeed optional, given by the flight simulator which integrates it itself
export function rotorForces(
  propeller,
  { rpm, air = STANDARD_AIR, axialSpeed = 0, edgeSpeed = 0, inducedSpeed = null },
) {
  const omega = (rpm * PI) / 30;
  const tipSpeed = omega * propeller.radius;
  if (tipSpeed < 0.5) {
    return { thrust: 0, torque: 0, power: 0, drag: 0, inducedSpeed: 0, advance: 0 };
  }
  const factors = reynoldsFactors(propeller, rpm, air);
  const climb = clamp(axialSpeed / tipSpeed, -0.6, 0.8);
  const advance = clamp(edgeSpeed / tipSpeed, 0, 0.8);
  const induced =
    inducedSpeed === null
      ? solveInflow(propeller, factors.thrust, climb, advance)
      : clamp(inducedSpeed / tipSpeed, -0.5, 0.6);
  const thrust = thrustFromInflow(propeller, factors.thrust, climb, induced, advance);

  const hoverPower = propeller.aero.cp0 * TO_ROTOR_POWER * factors.power;
  const residual = residualPowerShare(propeller, climb) * hoverPower * (1 + EDGEWISE_PROFILE_GROWTH * advance ** 2);
  // Thrust times inflow plus the residual. In hover this is exactly the measured power.
  const power = Math.max(thrust * (climb + induced) + residual, 0.15 * residual);

  const theta = 3 * propeller.rotor.pitchTerm;
  const inflow = Math.max(climb + induced, 0);
  const liftDrag = (propeller.rotor.liftFactor / 2) * advance * inflow * theta;
  const profileDrag = 2 * residual * advance;
  const flexDrag = BLADE_FLEX_TILT * Math.max(thrust, 0) * advance;
  const inPlane = liftDrag + profileDrag + flexDrag;

  const forceScale = air.density * propeller.diskArea * tipSpeed ** 2;
  const powerWatts = power * forceScale * tipSpeed;
  return {
    thrust: thrust * forceScale,
    torque: powerWatts / omega,
    power: powerWatts,
    drag: inPlane * forceScale,
    inducedSpeed: induced * tipSpeed,
    advance,
  };
}

// Rotor speed that gives the wanted thrust. Returns null when it needs a supersonic-range tip speed.
export function rpmForThrust(propeller, thrust, conditions = {}) {
  const air = conditions.air ?? STANDARD_AIR;
  const limit = ((0.95 * air.soundSpeed) / propeller.radius) * (30 / PI);
  const thrustAt = rpm => rotorForces(propeller, { ...conditions, air, rpm }).thrust;
  if (thrustAt(limit) < thrust) return null;
  let low = 0;
  let high = limit;
  for (let step = 0; step < 32; step += 1) {
    const middle = (low + high) / 2;
    if (thrustAt(middle) < thrust) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

export function tipMach(propeller, rpm, air = STANDARD_AIR) {
  return (((rpm * PI) / 30) * propeller.radius) / air.soundSpeed;
}

export function figureOfMerit(propeller, rpm, air = STANDARD_AIR) {
  const { thrustCoefficient, powerCoefficient } = staticCoefficients(propeller, rpm, air);
  return (Math.sqrt(2 / PI) * thrustCoefficient ** 1.5) / powerCoefficient;
}

// What the ear notices first: blade passing tone and tip speed. No decibel value is claimed.
export function noiseIndicators(propeller, rpm, air = STANDARD_AIR) {
  const mach = tipMach(propeller, rpm, air);
  const tipSpeed = mach * air.soundSpeed;
  let level = 'sessiz';
  if (tipSpeed > 70) level = 'orta';
  if (tipSpeed > 110) level = 'gürültülü';
  if (tipSpeed > 160) level = 'çok gürültülü';
  return {
    tipSpeed,
    tipMach: mach,
    bladePassFrequency: (rpm / 60) * propeller.blades,
    level,
    tooFast: mach > MAXIMUM_TIP_MACH,
  };
}
