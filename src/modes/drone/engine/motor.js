// Brushless motor as an equivalent DC motor (Drela, "First-Order DC Electric Motor Model", MIT 2007).
//
// One addition: the resistance printed on a data sheet is the cold winding measured with DC.
// Under a load the published tables of the same motors show 2-4 times that value,
// because of hot copper, commutation overlap and the controller. effectiveResistance holds this.

import { clamp } from './math.js';

const HOT_COPPER = 1.7;
const COMMUTATION = 0.6; // per kHz of electrical frequency for a 100 g motor
const COMMUTATION_MASS_EXPONENT = 0.875;
const MAXIMUM_SURFACE_TEMPERATURE = 90; // Celsius, magnet and glue limit of ordinary N52 motors

// spec: { kv, resistance ohm, idleCurrent A, idleVoltage V, poles, mass g, maximumCurrent A, maximumPower W,
//         effectiveResistance? ohm }
export function createMotor(spec) {
  const mass = spec.mass / 1000;
  const kvRadian = (spec.kv * Math.PI) / 30;
  return {
    id: spec.id ?? 'custom',
    name: spec.name ?? 'Özel motor',
    mass,
    kv: spec.kv,
    kvRadian, // rad/s per volt
    torqueConstant: 1 / kvRadian, // N m per ampere
    listedResistance: spec.resistance,
    effectiveResistance: spec.effectiveResistance ?? null,
    polePairs: (spec.poles ?? 14) / 2,
    idleCurrent: spec.idleCurrent,
    idleSpeed: (spec.idleVoltage ?? 10) * kvRadian,
    maximumCurrent: spec.maximumCurrent,
    maximumPower: spec.maximumPower ?? null,
    thermalResistance: motorThermalResistance(mass),
    rotorInertia: motorRotorInertia(spec),
    dataQuality: spec.confidence ?? 'typical',
  };
}

// Surface to air in the propeller wash, K/W. Trend through six T-Motor load tables that list
// the surface temperature after ten minutes. Scatter is about 30 %.
function motorThermalResistance(mass) {
  return 0.9 * (mass / 0.046) ** -0.85;
}

// Bell of an outrunner: about 45 % of the mass at 80 % of the outer radius.
function motorRotorInertia(spec) {
  const mass = spec.mass / 1000;
  const radius = spec.outerDiameter ? spec.outerDiameter / 2000 : 0.0465 * mass ** 0.36;
  return 0.45 * mass * (0.8 * radius) ** 2;
}

export function resistanceAt(motor, omega) {
  if (motor.effectiveResistance !== null) return motor.effectiveResistance;
  const electricalKilohertz = (omega * motor.polePairs) / (2 * Math.PI * 1000);
  const size = (motor.mass / 0.1) ** COMMUTATION_MASS_EXPONENT;
  return motor.listedResistance * (HOT_COPPER + COMMUTATION * electricalKilohertz * size);
}

// Iron and friction losses: half constant drag, half growing with speed.
export function idleCurrentAt(motor, omega) {
  return motor.idleCurrent * (0.5 + 0.5 * (omega / motor.idleSpeed));
}

// Current and voltage at the motor terminals for a shaft load.
export function motorElectricalState(motor, omega, torque) {
  const current = torque / motor.torqueConstant + idleCurrentAt(motor, omega);
  const resistance = resistanceAt(motor, omega);
  const voltage = omega / motor.kvRadian + current * resistance;
  const loss = voltage * current - torque * omega;
  return { current, voltage, resistance, loss };
}

// Steady surface temperature in the propeller wash.
export function motorTemperature(motor, loss, airTemperature = 20) {
  return airTemperature + loss * motor.thermalResistance;
}

export function motorLimits(motor, { current, power, temperature }) {
  const powerLimit = motor.maximumPower ?? Infinity;
  return {
    currentMargin: 1 - current / motor.maximumCurrent,
    powerMargin: 1 - power / powerLimit,
    temperatureMargin: MAXIMUM_SURFACE_TEMPERATURE - temperature,
    overloaded: current > motor.maximumCurrent || power > powerLimit,
    tooHot: temperature > MAXIMUM_SURFACE_TEMPERATURE,
  };
}

// Typical values for a motor when only stator size, KV and cell count are known.
// The trends were read from the manufacturer rows in data/motors.js. Expect 20-40 % scatter.
export function estimateMotor({ statorDiameter, statorHeight, kv, cells, ...rest }) {
  const volume = (Math.PI / 4) * statorDiameter ** 2 * statorHeight; // mm^3
  const mass = 0.0254 * volume ** 0.903; // g
  const torqueConstant = 30 / (Math.PI * kv);
  const motorConstantSquared = 1.6e-10 * volume ** 1.85; // N^2 m^2 per W
  const resistance = torqueConstant ** 2 / motorConstantSquared;
  const idleTorque = 1.4e-5 * volume ** 0.76;
  const powerPerGram = clamp(22 * (kv / 1800) ** 0.6, 5, 26);
  const maximumPower = powerPerGram * mass;
  const round = (value, digits) => Number(value.toFixed(digits));
  return {
    name: `${statorDiameter}${String(statorHeight).padStart(2, '0')} ${kv}KV sınıfı`,
    kv,
    mass: round(mass, 1),
    resistance: round(clamp(resistance, 0.01, 1.5), 4),
    idleCurrent: round(clamp(idleTorque / torqueConstant, 0.15, 4), 2),
    idleVoltage: 10,
    poles: statorDiameter < 13 ? 12 : 14,
    maximumPower: Math.round(maximumPower),
    maximumCurrent: round(maximumPower / (cells * 3.7), 1),
    cells: [Math.max(cells - 1, 1), cells],
    outerDiameter: round(statorDiameter * 1.27, 1),
    confidence: 'typical',
    ...rest,
  };
}
