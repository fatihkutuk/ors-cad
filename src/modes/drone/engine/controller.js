// Cascaded flight controller: position -> velocity -> attitude -> body rate -> torque.
// The gains come from the drone itself (motor lag, inertia), so a new design flies without hand tuning.

import {
  clamp,
  cross,
  eulerFromQuaternion,
  GRAVITY,
  matrixVector,
  normalize,
  quaternionConjugate,
  quaternionFromEuler,
  quaternionMultiply,
  RAD,
  rotate,
} from './math.js';

export const FLIGHT_MODES = ['acro', 'angle', 'altitude', 'position'];

const SENSOR_DELAY = 0.004; // s, filter and loop delay of a usual flight controller

// motorLag in seconds. torqueLimit: largest angular acceleration [roll, pitch, yaw] in rad/s^2.
export function tuneGains({ motorLag, torqueLimit }) {
  const rate = clamp(0.4 / (motorLag + SENSOR_DELAY), 4, 45);
  // Yaw comes from small torque differences and saturates early
  const yawRate = clamp(Math.min(0.5 * rate, torqueLimit[2] / 2.5), 0.8, 20);
  const attitude = rate / 3.2;
  const velocity = clamp(attitude / 3.5, 0.5, 3);
  return {
    rate: [rate, rate, yawRate],
    rateIntegral: [rate * rate * 0.08, rate * rate * 0.08, yawRate * yawRate * 0.08],
    attitude: [attitude, attitude, Math.min(yawRate / 3, attitude)],
    velocity,
    // Climb needs no tilting, so it can react faster than sideways motion
    climb: clamp(rate / 5, 0.8, 4),
    velocityIntegral: velocity * velocity * 0.25,
    position: velocity / 3,
  };
}

const DEFAULT_LIMITS = {
  tilt: 35, // degrees, self levelling modes
  rollRate: 600, // degrees per second at full stick, acro
  yawRate: 250,
  climbSpeed: 4, // m/s
  descentSpeed: 2,
  horizontalSpeed: 10,
};

export function createController(vehicle, options = {}) {
  const limits = { ...DEFAULT_LIMITS, ...vehicle.limits, ...options.limits };
  const gains = { ...tuneGains(vehicle), ...options.gains };
  const memory = createMemory();

  function createMemory() {
    return { rateSum: [0, 0, 0], velocitySum: [0, 0, 0], heading: null, holdPosition: null, holdHeight: null };
  }

  function reset() {
    Object.assign(memory, createMemory());
  }

  function velocityToAcceleration(wanted, estimate, dt, axes, airborne) {
    const result = [0, 0, 0];
    for (const axis of axes) {
      const error = wanted[axis] - estimate.velocity[axis];
      if (airborne) {
        const next = memory.velocitySum[axis] + gains.velocityIntegral * error * dt;
        memory.velocitySum[axis] = clamp(next, -6, 6);
      }
      const gain = axis === 2 ? gains.climb : gains.velocity;
      result[axis] = gain * error + memory.velocitySum[axis];
    }
    return result;
  }

  // Attitude whose up axis points along a direction, with the held heading
  function attitudeToward(up, heading) {
    const forward = [Math.cos(heading), Math.sin(heading), 0];
    const left = normalize(cross(up, forward));
    const ahead = cross(left, up);
    const pitch = Math.asin(clamp(-ahead[2], -1, 1));
    const roll = Math.atan2(left[2], up[2]);
    const yaw = Math.atan2(ahead[1], ahead[0]);
    return quaternionFromEuler(roll, pitch, yaw);
  }

  function attitudeToRates(wanted, estimate) {
    const error = quaternionMultiply(quaternionConjugate(estimate.attitude), wanted);
    const sign = error[0] < 0 ? -2 : 2;
    const top = limits.rollRate * RAD;
    return [
      clamp(sign * error[1] * gains.attitude[0], -top, top),
      clamp(sign * error[2] * gains.attitude[1], -top, top),
      clamp(sign * error[3] * gains.attitude[2], -limits.yawRate * RAD, limits.yawRate * RAD),
    ];
  }

  function ratesToTorque(wanted, estimate, dt, airborne) {
    const acceleration = [0, 0, 0];
    for (let axis = 0; axis < 3; axis += 1) {
      const error = wanted[axis] - estimate.rates[axis];
      if (airborne) {
        const limit = 0.4 * vehicle.torqueLimit[axis];
        memory.rateSum[axis] = clamp(memory.rateSum[axis] + gains.rateIntegral[axis] * error * dt, -limit, limit);
      } else {
        memory.rateSum[axis] = 0;
      }
      acceleration[axis] = gains.rate[axis] * error + memory.rateSum[axis];
    }
    const spin = matrixVector(vehicle.inertia, estimate.rates);
    const gyroscopic = cross(estimate.rates, spin);
    return matrixVector(vehicle.inertia, acceleration).map((value, axis) => value + gyroscopic[axis]);
  }

  function steerHeading(sticks, estimate, dt) {
    const heading = eulerFromQuaternion(estimate.attitude).yaw;
    if (memory.heading === null) memory.heading = heading;
    if (Math.abs(sticks.yaw) > 0.03) {
      memory.heading += -sticks.yaw * limits.yawRate * 0.5 * RAD * dt;
      // Do not wind the target far ahead of a slowly turning drone
      const ahead = Math.atan2(Math.sin(memory.heading - heading), Math.cos(memory.heading - heading));
      memory.heading = heading + clamp(ahead, -0.6, 0.6);
    }
    return memory.heading;
  }

  function holdHeight(sticks, estimate, target) {
    if (target) {
      const climb = (gains.climb / 3) * (target.position[2] - estimate.position[2]);
      return clamp(climb, -limits.descentSpeed, limits.climbSpeed);
    }
    if (Math.abs(sticks.throttle) > 0.05) {
      memory.holdHeight = null;
      return sticks.throttle > 0 ? sticks.throttle * limits.climbSpeed : sticks.throttle * limits.descentSpeed;
    }
    if (memory.holdHeight === null) memory.holdHeight = estimate.position[2] + estimate.velocity[2] * 0.4;
    const climb = (gains.climb / 3) * (memory.holdHeight - estimate.position[2]);
    return clamp(climb, -limits.descentSpeed, limits.climbSpeed);
  }

  function horizontalVelocity(sticks, estimate, heading, target) {
    if (target || (Math.abs(sticks.roll) < 0.05 && Math.abs(sticks.pitch) < 0.05)) {
      if (!target && memory.holdPosition === null) {
        const stop = 0.5 / gains.position;
        memory.holdPosition = [0, 1].map(axis => estimate.position[axis] + estimate.velocity[axis] * stop * 0.5);
      }
      const goal = target ? target.position : memory.holdPosition;
      const x = gains.position * (goal[0] - estimate.position[0]);
      const y = gains.position * (goal[1] - estimate.position[1]);
      const speed = Math.hypot(x, y);
      const top = Math.min(target?.speed ?? limits.horizontalSpeed, limits.horizontalSpeed);
      const factor = speed > top ? top / speed : 1;
      return [x * factor, y * factor];
    }
    memory.holdPosition = null;
    const ahead = sticks.pitch * limits.horizontalSpeed;
    const right = sticks.roll * limits.horizontalSpeed;
    return [
      ahead * Math.cos(heading) + right * Math.sin(heading),
      ahead * Math.sin(heading) - right * Math.cos(heading),
    ];
  }

  // Returns { thrust N, torque [N m] }. target (missions): { position, speed, heading }.
  function update({ mode, sticks, estimate, target, dt, airborne }) {
    const manualThrust = vehicle.maximumThrust * ((sticks.throttle + 1) / 2) ** 2;
    if (mode === 'acro') {
      const rates = [
        curve(sticks.roll) * limits.rollRate * RAD,
        curve(sticks.pitch) * limits.rollRate * RAD,
        -curve(sticks.yaw) * limits.yawRate * RAD,
      ];
      memory.heading = null;
      return { thrust: manualThrust, torque: ratesToTorque(rates, estimate, dt, airborne) };
    }

    if (target?.heading !== undefined) memory.heading = target.heading;
    const heading = steerHeading(sticks, estimate, dt);
    const upNow = rotate(estimate.attitude, [0, 0, 1])[2];
    let wantedAttitude;
    let thrust;
    if (mode === 'position') {
      const [x, y] = horizontalVelocity(sticks, estimate, heading, target);
      const climb = holdHeight(sticks, estimate, target);
      const acceleration = velocityToAcceleration([x, y, climb], estimate, dt, [0, 1, 2], airborne);
      const vertical = Math.max(acceleration[2] + GRAVITY, 0.3 * GRAVITY);
      const side = Math.hypot(acceleration[0], acceleration[1]);
      const allowed = vertical * Math.tan(limits.tilt * RAD);
      const factor = side > allowed ? allowed / side : 1;
      wantedAttitude = attitudeToward(
        normalize([acceleration[0] * factor, acceleration[1] * factor, vertical]),
        heading,
      );
      thrust = (vehicle.mass * vertical) / Math.max(upNow, 0.5);
    } else {
      wantedAttitude = quaternionFromEuler(sticks.roll * limits.tilt * RAD, sticks.pitch * limits.tilt * RAD, heading);
      thrust = manualThrust;
      if (mode === 'altitude') {
        const climb = holdHeight(sticks, estimate, null);
        const acceleration = velocityToAcceleration([0, 0, climb], estimate, dt, [2], airborne);
        thrust = (vehicle.mass * Math.max(acceleration[2] + GRAVITY, 0.2 * GRAVITY)) / Math.max(upNow, 0.5);
      }
    }
    const rates = attitudeToRates(wantedAttitude, estimate);
    return { thrust, torque: ratesToTorque(rates, estimate, dt, airborne) };
  }

  return { update, reset, gains, limits };
}

// Soft centre, full rate at the end of the stick
function curve(value) {
  return 0.35 * value + 0.65 * value ** 3;
}
