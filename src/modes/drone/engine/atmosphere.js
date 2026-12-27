// International Standard Atmosphere (ISO 2533, US Standard Atmosphere 1976), troposphere only.

import { GRAVITY } from './math.js';

const SEA_LEVEL_TEMPERATURE = 288.15; // K
const SEA_LEVEL_PRESSURE = 101325; // Pa
const LAPSE_RATE = 0.0065; // K/m
const GAS_CONSTANT = 287.053; // J/(kg K)
const HEAT_RATIO = 1.4;
const EARTH_RADIUS = 6356766; // m, for geopotential height

// altitude in metres above sea level. temperature in Celsius, measured where the drone flies.
// Without a temperature the standard one for that altitude is used.
export function atmosphereAt(altitude = 0, temperature = null) {
  const height = Math.min(Math.max(altitude, -500), 11000);
  const geopotential = (EARTH_RADIUS * height) / (EARTH_RADIUS + height);
  const standardTemperature = SEA_LEVEL_TEMPERATURE - LAPSE_RATE * geopotential;
  const exponent = GRAVITY / (GAS_CONSTANT * LAPSE_RATE);
  const pressure = SEA_LEVEL_PRESSURE * (standardTemperature / SEA_LEVEL_TEMPERATURE) ** exponent;
  const kelvin = temperature === null ? standardTemperature : temperature + 273.15;
  const density = pressure / (GAS_CONSTANT * kelvin);
  // Sutherland's law
  const viscosity = (1.458e-6 * kelvin ** 1.5) / (kelvin + 110.4);
  const soundSpeed = Math.sqrt(HEAT_RATIO * GAS_CONSTANT * kelvin);
  return { altitude: height, temperature: kelvin - 273.15, pressure, density, viscosity, soundSpeed };
}

export const STANDARD_AIR = atmosphereAt(0);
