// Battery pack as an equivalent circuit: open circuit voltage, series resistance and one RC pair.
// LiPo curve and time constant: Bauersfeld & Scaramuzza, "Range, Endurance, and Optimal Speed
// Estimates for Multicopters", IEEE RA-L 2022 (arXiv 2109.04741), table I.

import { clamp, interpolate } from './math.js';

// [state of charge, volt per cell]
const OPEN_CIRCUIT = {
  lipo: [
    [0, 3.3],
    [0.05, 3.55],
    [0.1, 3.61],
    [0.2, 3.669],
    [0.3, 3.716],
    [0.4, 3.756],
    [0.5, 3.795],
    [0.6, 3.84],
    [0.7, 3.897],
    [0.8, 3.972],
    [0.9, 4.071],
    [1, 4.2],
  ],
  lihv: [
    [0, 3.3],
    [0.05, 3.55],
    [0.1, 3.62],
    [0.2, 3.7],
    [0.3, 3.75],
    [0.4, 3.8],
    [0.5, 3.86],
    [0.6, 3.94],
    [0.7, 4.03],
    [0.8, 4.13],
    [0.9, 4.23],
    [1, 4.35],
  ],
  liion: [
    [0, 2.7],
    [0.05, 3.1],
    [0.1, 3.27],
    [0.2, 3.45],
    [0.3, 3.56],
    [0.4, 3.63],
    [0.5, 3.71],
    [0.6, 3.8],
    [0.7, 3.89],
    [0.8, 3.98],
    [0.9, 4.08],
    [1, 4.2],
  ],
};

export const CHEMISTRY = {
  lipo: { label: 'LiPo', nominal: 3.7, full: 4.2, cutoff: 3.5, resistancePerAmpHour: 0.0085, specificHeat: 1000 },
  lihv: { label: 'LiHV', nominal: 3.8, full: 4.35, cutoff: 3.5, resistancePerAmpHour: 0.011, specificHeat: 1000 },
  liion: { label: 'Li-ion', nominal: 3.6, full: 4.2, cutoff: 3.0, resistancePerAmpHour: 0.067, specificHeat: 900 },
};

const REFERENCE_TEMPERATURE = 298.15;
const RESISTANCE_ACTIVATION = 2300; // K, resistance about doubles between 25 and 0 Celsius
const POLARIZATION_SHARE = 0.35; // slow part of the resistance
const POLARIZATION_TIME = 3.3; // s
const MAXIMUM_CELL_TEMPERATURE = 60;

// spec: { chemistry, cells, parallel, capacity mAh, mass g, dischargeRate C, resistance? ohm for the whole pack }
export function createBattery(spec) {
  const chemistry = CHEMISTRY[spec.chemistry] ?? CHEMISTRY.lipo;
  const capacity = spec.capacity / 1000; // Ah
  const cellResistance = (chemistry.resistancePerAmpHour * dischargeClassFactor(spec)) / capacity;
  // Leads, solder and connector. Small plugs of 1S packs cost the most.
  const wiring = 0.0015 + 0.0025 / Math.max(capacity, 0.2);
  const resistance = spec.resistance ?? cellResistance * spec.cells + wiring;
  return {
    id: spec.id ?? 'custom',
    name: spec.name ?? 'Özel pil',
    chemistryId: CHEMISTRY[spec.chemistry] ? spec.chemistry : 'lipo',
    chemistry,
    cells: spec.cells,
    capacity,
    mass: spec.mass / 1000,
    resistance,
    maximumCurrent: capacity * (spec.dischargeRate ?? 25),
    // Printed C ratings are optimistic. This current heats the pack by 2.5 K every second,
    // so a ten second burst costs 25 K.
    honestCurrent: honestCurrent(spec, resistance, chemistry),
    nominalVoltage: spec.cells * chemistry.nominal,
    fullVoltage: spec.cells * chemistry.full,
    energy: capacity * spec.cells * chemistry.nominal, // Wh
    dataQuality: spec.confidence ?? 'typical',
  };
}

// Racing packs have thinner electrodes. The scale follows the class, not the printed C number itself.
function dischargeClassFactor(spec) {
  if (spec.chemistry === 'liion') return 1;
  const rate = spec.dischargeRate ?? 25;
  if (rate >= 75) return 0.65;
  if (rate >= 40) return 1;
  return 1.25;
}

function honestCurrent(spec, resistance, chemistry) {
  const rated = (spec.capacity / 1000) * (spec.dischargeRate ?? 25);
  const heatCapacity = (spec.mass / 1000) * chemistry.specificHeat;
  return Math.min(rated, Math.sqrt((2.5 * heatCapacity) / resistance));
}

export function openCircuitVoltage(battery, stateOfCharge) {
  return battery.cells * interpolate(OPEN_CIRCUIT[battery.chemistryId], clamp(stateOfCharge, 0, 1));
}

export function resistanceAtTemperature(battery, temperature = 25) {
  const kelvin = Math.max(temperature, -20) + 273.15;
  return battery.resistance * Math.exp(RESISTANCE_ACTIVATION * (1 / kelvin - 1 / REFERENCE_TEMPERATURE));
}

// Terminal voltage after the slow part has settled.
export function voltageUnderCurrent(battery, stateOfCharge, current, temperature = 25) {
  return openCircuitVoltage(battery, stateOfCharge) - current * resistanceAtTemperature(battery, temperature);
}

// Voltage and current for a constant power load. Returns null when the pack cannot give that power.
export function voltageUnderPower(battery, stateOfCharge, power, temperature = 25) {
  const open = openCircuitVoltage(battery, stateOfCharge);
  const resistance = resistanceAtTemperature(battery, temperature);
  const discriminant = open ** 2 - 4 * resistance * power;
  if (discriminant < 0) return null;
  const voltage = (open + Math.sqrt(discriminant)) / 2;
  return { voltage, current: power / voltage };
}

// Discharges the pack at constant power until the cut-off voltage under load or the wanted reserve.
export function dischargeAtPower(battery, power, { reserve = 0, temperature = 25, cutoff = null, steps = 200 } = {}) {
  const limit = (cutoff ?? battery.chemistry.cutoff) * battery.cells;
  let time = 0;
  let energy = 0;
  let stateOfCharge = 1;
  let cellTemperature = temperature;
  let peakCurrent = 0;
  const slice = (1 - reserve) / steps;
  const heatCapacity = battery.mass * battery.chemistry.specificHeat;
  const coolingPower = coolingCoefficient(battery);
  for (let step = 0; step < steps; step += 1) {
    const state = voltageUnderPower(battery, stateOfCharge - slice / 2, power, cellTemperature);
    if (state === null || state.voltage < limit) break;
    const duration = (slice * battery.capacity * 3600) / state.current;
    const heat = state.current ** 2 * resistanceAtTemperature(battery, cellTemperature);
    const settled = temperature + heat / coolingPower;
    cellTemperature = settled + (cellTemperature - settled) * Math.exp((-duration * coolingPower) / heatCapacity);
    time += duration;
    energy += power * duration;
    stateOfCharge -= slice;
    peakCurrent = Math.max(peakCurrent, state.current);
  }
  return { time, energy: energy / 3600, stateOfCharge, temperature: cellTemperature, peakCurrent };
}

// Pack skin in moving air, W/K. h = 25 W/(m2 K), surface from mass at 2000 kg/m3.
function coolingCoefficient(battery) {
  const surface = 6.5 * (battery.mass / 2000) ** (2 / 3);
  return 25 * surface;
}

export function batteryWarnings(battery, current, temperature) {
  return {
    overRating: current > battery.maximumCurrent,
    overHonest: current > battery.honestCurrent,
    tooHot: temperature > MAXIMUM_CELL_TEMPERATURE,
  };
}

// State for the flight simulator.
export function createBatteryState(battery, { stateOfCharge = 1, temperature = 25 } = {}) {
  return {
    stateOfCharge,
    temperature,
    polarization: 0,
    voltage: openCircuitVoltage(battery, stateOfCharge),
    current: 0,
    energyUsed: 0,
  };
}

export function stepBattery(battery, state, current, dt, airTemperature = 20) {
  const resistance = resistanceAtTemperature(battery, state.temperature);
  const slow = resistance * POLARIZATION_SHARE;
  const fast = resistance - slow;
  state.polarization += (current * slow - state.polarization) * (1 - Math.exp(-dt / POLARIZATION_TIME));
  state.stateOfCharge = clamp(state.stateOfCharge - (current * dt) / (battery.capacity * 3600), 0, 1);
  state.voltage = openCircuitVoltage(battery, state.stateOfCharge) - state.polarization - current * fast;
  state.current = current;
  state.energyUsed += (state.voltage * current * dt) / 3600;
  const heat = current ** 2 * resistance;
  const cooling = coolingCoefficient(battery) * (state.temperature - airTemperature);
  state.temperature += ((heat - cooling) * dt) / (battery.mass * battery.chemistry.specificHeat);
  return state;
}

// Typical pack mass in grams from its energy. Trend of the packs in data/batteries.js.
export function estimateBatteryMass({ chemistry = 'lipo', cells, capacity }) {
  const energy = (cells * CHEMISTRY[chemistry].nominal * capacity) / 1000;
  if (chemistry === 'liion') return energy * 4.15;
  const specificEnergy = clamp(112 * energy ** 0.075, 100, 185);
  return (energy * 1000) / specificEnergy;
}
