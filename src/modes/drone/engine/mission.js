// A mission is a list of simple steps:
//   { type: 'takeoff', altitude }, { type: 'goto', position: [x, y, z], speed }, { type: 'hover', seconds },
//   { type: 'turn', heading } (degrees, left positive), { type: 'return', speed }, { type: 'land' }

import { RAD } from './math.js';

export function createMission(steps) {
  let index = 0;
  let stepTime = 0;
  let target = null;
  let home = null;
  let heading;

  function next() {
    index += 1;
    stepTime = 0;
  }

  function update(estimate, dt, onGround) {
    if (home === null) home = [...estimate.position];
    if (target === null) target = { position: [...estimate.position], speed: 3 };
    const step = steps[index];
    if (!step) return { finished: true, target, index };
    stepTime += dt;
    const reached = (position, tolerance) => {
      return Math.hypot(...position.map((value, axis) => value - estimate.position[axis])) < tolerance;
    };
    let landing = false;
    if (step.type === 'takeoff') {
      const position = [home[0], home[1], step.altitude];
      target = { position, speed: 2 };
      if (reached(position, 0.8)) next();
    } else if (step.type === 'goto') {
      target = { position: step.position, speed: step.speed ?? 5 };
      if (reached(step.position, step.tolerance ?? 1.2)) next();
    } else if (step.type === 'return') {
      const position = [home[0], home[1], target.position[2]];
      target = { position, speed: step.speed ?? 5 };
      if (reached(position, 1.2)) next();
    } else if (step.type === 'hover') {
      if (stepTime >= step.seconds) next();
    } else if (step.type === 'turn') {
      heading = step.heading * RAD;
      if (stepTime >= (step.seconds ?? 3)) next();
    } else if (step.type === 'land') {
      landing = true;
      const position = [target.position[0], target.position[1], estimate.position[2] - 1.2];
      target = { position, speed: 1 };
      if (onGround && stepTime > 1) next();
    } else {
      throw new Error(`Bilinmeyen görev adımı: ${step.type}`);
    }
    return { finished: false, target: { ...target, heading }, index, landing };
  }

  return {
    update,
    get index() {
      return index;
    },
    length: steps.length,
  };
}
