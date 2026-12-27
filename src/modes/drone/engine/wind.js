// Wind field: steady wind with ground shear plus Dryden turbulence (MIL-F-8785C, low altitude form).

import { createRandom, RAD } from './math.js';

const FEET = 0.3048;
const REFERENCE_HEIGHT = 10; // m, height of the weather report wind
const ROUGHNESS = 0.03; // m, open grass land
const MINIMUM_CONVECTION = 1; // m/s, keeps the filters alive in still air

// environment.windDirection: where the wind comes from, degrees clockwise from +x (the nose at start).
// environment.gustIntensity: standard deviation of the horizontal gusts, m/s.
export function createWind(environment, seed = 1) {
  const random = createRandom(seed);
  const from = (environment.windDirection ?? 0) * RAD;
  const direction = [-Math.cos(from), Math.sin(from), 0];
  const state = { along: 0, across: [0, 0], vertical: [0, 0] };

  function steadyAt(height) {
    const z = Math.max(height, 0.1);
    const shear = Math.log(z / ROUGHNESS + 1) / Math.log(REFERENCE_HEIGHT / ROUGHNESS + 1);
    return environment.windSpeed * Math.min(shear, 1.6);
  }

  // Second order Dryden shape: H = K (1 + sqrt(3) s / a) / (1 + s / a)^2
  function stepSecondOrder(memory, sigma, rate, dt) {
    const noise = random.normal() * Math.sqrt(dt);
    const [position, speed] = memory;
    memory[1] = speed + (-2 * rate * speed - rate * rate * position) * dt + noise;
    memory[0] = position + memory[1] * dt;
    return (sigma / Math.sqrt(rate)) * rate * rate * (memory[0] + (Math.sqrt(3) / rate) * memory[1]);
  }

  // Wind vector in world axes, m/s. airspeed: speed of the drone through the air.
  function step(dt, height, airspeed) {
    const steady = steadyAt(height);
    const sigma = environment.gustIntensity ?? 0;
    if (sigma <= 0) return [direction[0] * steady, direction[1] * steady, 0];
    const feet = Math.min(Math.max(height / FEET, 10), 1000);
    const shape = 0.177 + 0.000823 * feet;
    const horizontalLength = (feet / shape ** 1.2) * FEET;
    const verticalLength = feet * FEET;
    const verticalSigma = sigma * shape ** 0.4;
    const convection = Math.max(airspeed, MINIMUM_CONVECTION);

    const rate = convection / horizontalLength;
    state.along += -rate * state.along * dt + sigma * Math.sqrt(2 * rate * dt) * random.normal();
    const across = stepSecondOrder(state.across, sigma, rate, dt);
    const vertical = stepSecondOrder(state.vertical, verticalSigma, convection / verticalLength, dt);
    // Air cannot blow through the ground
    const nearGround = Math.min(height / 2, 1);
    const along = steady + state.along;
    return [
      direction[0] * along - direction[1] * across,
      direction[1] * along + direction[0] * across,
      vertical * Math.max(nearGround, 0),
    ];
  }

  return { step, steadyAt, direction };
}
