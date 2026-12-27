// Flight performance of a resolved design: hover, level flight, climb, wind, ceiling and warnings.

import { dragAreaAtTilt } from './airframe.js';
import { atmosphereAt } from './atmosphere.js';
import { batteryWarnings, dischargeAtPower } from './battery.js';
import { DEG, GRAVITY, largestPassing, RAD } from './math.js';
import { motorLimits } from './motor.js';
import { maximumThrust, solvePowertrain } from './powertrain.js';
import { figureOfMerit, noiseIndicators } from './propeller.js';
import { analyseArm } from './structure.js';
import { collectWarnings } from './warnings.js';

const DEFAULT_RESERVE = 0.2; // charge left on landing
const CONTROL_THROTTLE = 0.85; // above this the controller has no room to correct
const WIND_TILT_LIMIT = 35; // degrees
const COMFORT_THRUST_RATIO = 1.8;
const CEILING_THRUST_RATIO = 1.2;
const MAXIMUM_TILT = 85 * RAD;
const AVERAGE_CHARGE = 0.55; // state of charge for mean values over a flight

// Rear rotors fly in the downwash of the front ones. Mean extra inflow of all rotors, as a share of the
// induced speed. The one value was set so that best endurance power is about 0.9 of hover power,
// as measured by Bauersfeld & Scaramuzza (0.914 +- 0.032).
const WAKE_SHARE = 0.6;

export function wakeInflow(speed, inducedSpeed, hoverInduced) {
  return WAKE_SHARE * inducedSpeed * (speed ** 2 / (speed ** 2 + hoverInduced ** 2));
}

// Thrust lost on the arms. It fades when the wake is blown behind the drone.
function downloadAt(design, speed, inducedSpeed) {
  const ratio = speed / Math.max(inducedSpeed, 1);
  return design.download / (1 + ratio ** 2);
}

export function hoverThrustNeeded(design) {
  return (design.mass * GRAVITY) / (1 - design.download);
}

// Balance of forces in steady level flight. Returns null when no tilt can hold that speed.
export function trimLevelFlight(design, speed, stateOfCharge = AVERAGE_CHARGE) {
  const weight = design.mass * GRAVITY;
  let tilt = 0;
  let thrust = hoverThrustNeeded(design);
  let state = null;
  const hoverInduced = Math.sqrt(
    thrust / (2 * design.air.density * design.layout.rotors.length * design.propeller.diskArea),
  );
  let wake = 0;
  for (let step = 0; step < 14; step += 1) {
    const axialSpeed = speed * Math.sin(tilt) + wake;
    const edgeSpeed = speed * Math.cos(tilt);
    state = solvePowertrain(design, thrust, { stateOfCharge, axialSpeed, edgeSpeed });
    if (state === null || state.reason === 'battery') return null;
    const bodyDrag = 0.5 * design.air.density * speed ** 2 * dragAreaAtTilt(design.dragAreas, tilt);
    wake = wakeInflow(speed, state.inducedSpeed, hoverInduced);
    const lost = downloadAt(design, speed, state.inducedSpeed);
    const lift = weight / (1 - lost);
    const forward = bodyDrag + state.rotorDrag * Math.cos(tilt);
    const upward = Math.max(lift - state.rotorDrag * Math.sin(tilt), 0.05 * weight);
    const nextTilt = Math.atan2(forward, upward);
    const nextThrust = Math.hypot(forward, upward);
    const change = Math.abs(nextTilt - tilt) + Math.abs(nextThrust - thrust) / weight;
    tilt = 0.4 * tilt + 0.6 * nextTilt;
    thrust = 0.4 * thrust + 0.6 * nextThrust;
    if (tilt > MAXIMUM_TILT) return null;
    if (change < 1e-4) break;
  }
  return { ...state, speed, tilt: tilt * DEG, thrust };
}

function vectorThrustRatio(design, stateOfCharge) {
  const top = maximumThrust(design, { stateOfCharge });
  return { ...top, ratio: (top.thrust * (1 - design.download)) / (design.mass * GRAVITY) };
}

function flightTime(design, power, reserve) {
  const temperature = Math.max(design.environment.temperature, 15);
  const used = dischargeAtPower(design.battery, power, { reserve, temperature });
  return { minutes: used.time / 60, batteryTemperature: used.temperature, energy: used.energy };
}

function speedCurve(design, topSpeed, reserve) {
  const points = [];
  const count = 16;
  for (let index = 0; index <= count; index += 1) {
    const speed = (topSpeed * index) / count;
    const trim = trimLevelFlight(design, speed);
    if (trim === null || !trim.feasible) continue;
    const { minutes } = flightTime(design, trim.power, reserve);
    points.push({
      speed,
      power: trim.power,
      tilt: trim.tilt,
      throttle: trim.throttle,
      minutes,
      range: (speed * minutes * 60) / 1000,
    });
  }
  return points;
}

function maximumClimb(design) {
  const weight = design.mass * GRAVITY;
  const canClimb = speed => {
    const drag = 0.5 * design.air.density * speed ** 2 * design.dragAreas.top;
    const available = maximumThrust(design, { axialSpeed: speed }).thrust * (1 - design.download);
    return available >= weight + drag;
  };
  return largestPassing(canClimb, 0, 80, 18) ?? 0;
}

function serviceCeiling(design) {
  const standard = atmosphereAt(design.environment.altitude);
  const offset = design.environment.temperature - standard.temperature;
  const canHover = altitude => {
    const air = atmosphereAt(altitude, atmosphereAt(altitude).temperature + offset);
    const top = maximumThrust({ ...design, air });
    return top.thrust * (1 - design.download) >= CEILING_THRUST_RATIO * design.mass * GRAVITY;
  };
  return largestPassing(canHover, design.environment.altitude, 9000, 14);
}

// Descent speed where the rotor meets its own wake. Tests show a gradual entry; the limit is set early.
export function safeDescentSpeed(inducedSpeed) {
  return 0.5 * inducedSpeed;
}

function analyseStructure(design, hover, top) {
  const { frame, layout, motor, propeller } = design;
  const rotorsPerArm = layout.rotors.length / layout.armCount;
  return analyseArm({
    frame,
    armLength: frame.armLength,
    tipMass: rotorsPerArm * (motor.mass + propeller.mass),
    thrust: top.thrust / layout.armCount,
    hoverRpm: hover.rpm,
    maximumRpm: top.rpm,
    blades: propeller.blades,
  });
}

function emptyResult(design, top) {
  const result = { canHover: false, mass: design.mass, thrustToWeight: top.ratio, maximumThrust: top.thrust };
  return { ...result, warnings: collectWarnings(design, result) };
}

// design comes from resolveDesign. options.reserve: share of the battery kept for landing.
export function analysePerformance(design, options = {}) {
  const reserve = options.reserve ?? DEFAULT_RESERVE;
  const top = vectorThrustRatio(design, 0.9);
  const hover = solvePowertrain(design, hoverThrustNeeded(design), { stateOfCharge: AVERAGE_CHARGE });
  if (hover === null || !hover.feasible) return emptyResult(design, top);

  const holds = speed => {
    const trim = trimLevelFlight(design, speed, 0.8);
    return trim !== null && trim.feasible;
  };
  const maximumSpeed = largestPassing(holds, 0, 90, 14) ?? 0;
  const holdsWind = speed => {
    const trim = trimLevelFlight(design, speed, 0.5);
    return trim !== null && trim.throttle <= CONTROL_THROTTLE && trim.tilt <= WIND_TILT_LIMIT;
  };
  const maximumWind = largestPassing(holdsWind, 0, 60, 14) ?? 0;

  const curve = speedCurve(design, maximumSpeed, reserve);
  const longest = curve.reduce((best, point) => (point.minutes > best.minutes ? point : best), curve[0]);
  const farthest = curve.reduce((best, point) => (point.range > best.range ? point : best), curve[0]);

  const hoverTime = flightTime(design, hover.power, reserve);
  const fullTime = flightTime(design, hover.power, 0);
  const mixed = mixedFlight(design, hover, curve, top);
  const limits = motorLimits(design.motor, {
    current: top.motorCurrent,
    power: top.motorPower,
    temperature: hover.motorTemperature,
  });
  const structure = analyseStructure(design, hover, top);
  const payloadMargin = (top.thrust * (1 - design.download)) / (COMFORT_THRUST_RATIO * GRAVITY) - design.mass;

  const result = {
    canHover: true,
    mass: design.mass,
    centreOfGravity: design.centreOfGravity,
    inertia: design.inertia,
    thrustToWeight: top.ratio,
    maximumThrust: top.thrust,
    hover: {
      ...hover,
      minutes: hoverTime.minutes,
      minutesToEmpty: fullTime.minutes,
      batteryTemperature: hoverTime.batteryTemperature,
      gramsPerWatt: (design.mass * 1000) / hover.power,
      figureOfMerit: figureOfMerit(design.propeller, hover.rpm, design.air),
      diskLoading: (design.mass * GRAVITY) / (design.layout.rotors.length * design.propeller.diskArea),
    },
    fullThrottle: { ...top, limits, battery: batteryWarnings(design.battery, top.batteryCurrent, 25) },
    mixed: { ...mixed, minutes: flightTime(design, mixed.power, reserve).minutes },
    maximumSpeed,
    maximumWind,
    maximumClimb: maximumClimb(design),
    safeDescent: safeDescentSpeed(hover.inducedSpeed),
    serviceCeiling: serviceCeiling(design),
    bestEndurance: longest,
    bestRange: farthest,
    payloadMargin: Math.max(payloadMargin, 0),
    speedCurve: curve,
    noise: noiseIndicators(design.propeller, hover.rpm, design.air),
    noiseFull: noiseIndicators(design.propeller, top.rpm, design.air),
    structure,
    reserve,
  };
  result.warnings = collectWarnings(design, result);
  return result;
}

// Share of time at full power for each kind of flying. The rest is cruise at half of the top speed.
const FULL_POWER_SHARE = {
  racing: 0.35,
  freestyle: 0.18,
  whoop: 0.15,
  cinematic: 0.03,
  longrange: 0.02,
  camera: 0.02,
  mapping: 0.02,
  lifting: 0.02,
};

function mixedFlight(design, hover, curve, top) {
  const share = FULL_POWER_SHARE[design.purpose] ?? 0.05;
  const middle = curve[Math.floor(curve.length / 2)] ?? { power: hover.power };
  const cruise = Math.max(middle.power, hover.power);
  // Bursts are short, 60 % of the full power is the mean of the ramp
  const power = share * 0.6 * top.power + (1 - share) * (0.5 * hover.power + 0.5 * cruise);
  return { power, fullPowerShare: share };
}
