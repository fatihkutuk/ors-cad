// What the flight controller believes. Not a real estimator: the true state plus typical sensor errors
// (white noise and slowly wandering errors). Magnitudes are ordinary for hobby hardware.

import {
  add,
  createRandom,
  quaternionFromRotationVector,
  quaternionMultiply,
  quaternionNormalize,
  RAD,
} from './math.js';

const GYRO_NOISE = 0.3 * RAD; // rad/s
const GYRO_BIAS = 0.2 * RAD;
const TILT_ERROR = 0.5 * RAD;
const HEADING_ERROR = 2 * RAD;
const POSITION_ERROR = 0.6; // m, satellite receiver
const VELOCITY_ERROR = 0.08; // m/s
const HEIGHT_ERROR = 0.12; // m, barometer

export function createSensors({ seed = 1, enabled = true } = {}) {
  const random = createRandom(seed + 7919);
  const wander = {
    bias: [0, 0, 0],
    attitude: [0, 0, 0],
    position: [0, 0, 0],
    velocity: [0, 0, 0],
  };

  // First order Gauss-Markov process with a standard deviation and a time constant
  function drift(values, sigmas, time, dt) {
    const keep = Math.exp(-dt / time);
    const kick = Math.sqrt(1 - keep * keep);
    for (let axis = 0; axis < 3; axis += 1) {
      values[axis] = values[axis] * keep + sigmas[axis] * kick * random.normal();
    }
  }

  function read(state, dt) {
    if (!enabled) {
      return { attitude: state.attitude, rates: state.rates, position: state.position, velocity: state.velocity };
    }
    drift(wander.bias, [GYRO_BIAS, GYRO_BIAS, GYRO_BIAS], 60, dt);
    drift(wander.attitude, [TILT_ERROR, TILT_ERROR, HEADING_ERROR], 15, dt);
    drift(wander.position, [POSITION_ERROR, POSITION_ERROR, HEIGHT_ERROR], 30, dt);
    drift(wander.velocity, [VELOCITY_ERROR, VELOCITY_ERROR, VELOCITY_ERROR], 1, dt);
    const noise = [random.normal() * GYRO_NOISE, random.normal() * GYRO_NOISE, random.normal() * GYRO_NOISE];
    const error = quaternionFromRotationVector(wander.attitude);
    return {
      attitude: quaternionNormalize(quaternionMultiply(state.attitude, error)),
      rates: add(add(state.rates, wander.bias), noise),
      position: add(state.position, wander.position),
      velocity: add(state.velocity, wander.velocity),
    };
  }

  return { read };
}
