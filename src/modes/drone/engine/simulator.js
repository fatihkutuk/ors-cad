// Six degree of freedom flight simulation with a fixed step.
// World axes: x forward at start, y left, z up, origin on the ground. Body axes the same way.

import { wakeInflow, hoverThrustNeeded } from './performance.js';
import { createBatteryState, stepBattery } from './battery.js';
import { createController, FLIGHT_MODES } from './controller.js';
import { resolveDesign } from './design.js';
import { escState } from './esc.js';
import {
  add,
  clamp,
  createRandom,
  cross,
  DEG,
  eulerFromQuaternion,
  GRAVITY,
  invertMatrix,
  length,
  matrixVector,
  quaternionFromRotationVector,
  quaternionMultiply,
  quaternionNormalize,
  RAD,
  rotate,
  rotateInverse,
  scale,
  subtract,
} from './math.js';
import { createMission } from './mission.js';
import { createMixer } from './mixer.js';
import { idleCurrentAt, resistanceAt } from './motor.js';
import { maximumThrust, motorStateAt, solvePowertrain } from './powertrain.js';
import { rotorForces, rpmForThrust } from './propeller.js';
import { createSensors } from './sensors.js';
import { createWind } from './wind.js';

const DEFAULT_STEP = 0.001; // s
const IDLE_DUTY = 0.045;
const MOTOR_HEAT_CAPACITY = 450; // J/(kg K), copper and steel
const CRASH_SPEED = 4; // m/s, vertical speed at touch down
const LOW_CELL_VOLTAGE = { lipo: 3.5, lihv: 3.5, liion: 3.0 };
const TAIL_SERVO_TIME = 0.05; // s, tricopter
const TAIL_SERVO_LIMIT = 40 * RAD;
const NEUTRAL_STICKS = { roll: 0, pitch: 0, yaw: 0, throttle: 0 };

// Motor voltage needed for a rotor thrust, tabulated once. The controller uses it as its thrust curve.
function thrustToVoltageTable(design, highestThrust) {
  const rows = [[0, 0]];
  const count = 24;
  for (let index = 1; index <= count; index += 1) {
    const thrust = highestThrust * (index / count) ** 2;
    const rpm = rpmForThrust(design.propeller, thrust, { air: design.air });
    const { torque } = rotorForces(design.propeller, { rpm, air: design.air });
    rows.push([Math.sqrt(thrust), motorStateAt(design, rpm, torque, design.battery.fullVoltage).motorVoltage]);
  }
  return rows;
}

function lookUp(rows, thrust) {
  const root = Math.sqrt(Math.max(thrust, 0));
  const last = rows.length - 1;
  const spacing = rows[last][0] / last;
  const position = Math.min(root / spacing, last - 1e-9);
  const index = Math.floor(position);
  return rows[index][1] + (position - index) * (rows[index + 1][1] - rows[index][1]);
}

function describeVehicle(design) {
  const count = design.layout.rotors.length;
  const top = maximumThrust(design, { stateOfCharge: 0.6 });
  const hover = solvePowertrain(design, hoverThrustNeeded(design), { stateOfCharge: 0.8 });
  const canHover = hover !== null && hover.feasible;
  const maximumPerRotor = top.thrust / count;
  const hoverPerRotor = Math.min(hoverThrustNeeded(design) / count, maximumPerRotor);
  const meanFactor = design.layout.rotors.reduce((sum, rotor) => sum + rotor.thrustFactor, 0) / count;
  const rpm = rpmForThrust(design.propeller, hoverPerRotor / meanFactor, { air: design.air });
  const { torque } = rotorForces(design.propeller, { rpm, air: design.air });
  const omega = (rpm * Math.PI) / 30;
  const spinInertia = design.motor.rotorInertia + design.propeller.inertia;
  const resistance = resistanceAt(design.motor, omega);
  const damping = (2 * torque) / omega + design.motor.torqueConstant ** 2 / resistance;
  const torqueRatio = torque / hoverPerRotor;
  const arm = 0.7 * design.layout.armRadius;
  const swing = Math.min(hoverPerRotor, maximumPerRotor - hoverPerRotor) * count;
  const { inertia } = design;
  return {
    mass: design.mass / (1 - design.download),
    inertia,
    maximumThrust: top.thrust,
    maximumPerRotor,
    canHover,
    hoverInduced: Math.sqrt(hoverPerRotor / (2 * design.air.density * design.propeller.diskArea)),
    motorLag: spinInertia / damping,
    spinInertia,
    torqueRatio,
    torqueLimit: [
      (swing * arm) / inertia[0][0],
      (swing * arm) / inertia[1][1],
      design.layout.type === 'tri'
        ? (0.5 * hoverPerRotor * design.layout.armRadius) / inertia[2][2]
        : (swing * torqueRatio) / inertia[2][2],
    ],
  };
}

// source: a saved design or the result of resolveDesign.
// options: { mode, seed, sensorNoise, stepSize, mission, start: { position, heading }, stateOfCharge,
//            limits, gains, environment, catalogue, armed }
export function createSimulator(source, options = {}) {
  const design = source.bodies ? source : resolveDesign(source, options);
  const vehicle = describeVehicle(design);
  const stepSize = options.stepSize ?? DEFAULT_STEP;
  const seed = options.seed ?? 1;
  const inverseInertia = invertMatrix(design.inertia);
  const { rotors } = design.layout;
  const voltageTable = thrustToVoltageTable(
    design,
    vehicle.maximumPerRotor / Math.min(...rotors.map(rotor => rotor.thrustFactor)),
  );
  const legHeight = Math.max(0.02, 0.12 * design.layout.armRadius) + Math.max(design.centreOfGravity[2], 0);
  const feet = rotors
    .filter(rotor => rotor.coaxial !== 'lower')
    .map(rotor => {
      return [0.6 * rotor.position[0], 0.6 * rotor.position[1], -legHeight];
    });
  const rotorArms = rotors.map(rotor => subtract(rotor.position, design.centreOfGravity));

  let state;
  let controller;
  let sensors;
  let wind;
  let turbulence;
  let mixer;
  let mission;
  let mode;
  let leftover;

  function reset(changes = {}) {
    const settings = { ...options, ...changes };
    const start = settings.start ?? {};
    const position = start.position ? [...start.position] : [0, 0, legHeight];
    const flying = position[2] > legHeight + 0.05;
    const heading = (start.heading ?? 0) * RAD;
    const hoverRpm = rpmForThrust(design.propeller, (vehicle.mass * GRAVITY) / rotors.length, { air: design.air });
    const spin = flying && hoverRpm !== null ? (hoverRpm * Math.PI) / 30 : 0;
    state = {
      time: 0,
      position,
      velocity: start.velocity ? [...start.velocity] : [0, 0, 0],
      attitude: [Math.cos(heading / 2), 0, 0, Math.sin(heading / 2)],
      rates: [0, 0, 0],
      rotors: rotors.map(rotor => ({
        speed: spin,
        induced: flying ? vehicle.hoverInduced / Math.sqrt(rotor.thrustFactor) : 0,
        thrust: 0,
        torque: 0,
        current: 0,
        duty: 0,
        temperature: design.environment.temperature,
        failed: false,
        power: 0,
      })),
      battery: createBatteryState(design.battery, {
        stateOfCharge: settings.stateOfCharge ?? 1,
        temperature: Math.max(design.environment.temperature, 15),
      }),
      wind: [0, 0, 0],
      acceleration: [0, 0, 0],
      tailTilt: 0,
      power: 0,
      shaftEnergy: 0,
      onGround: !flying,
      crashed: false,
      armed: settings.armed ?? true,
      wakeStrength: 0,
      airspeed: 0,
      distance: 0,
      highest: position[2],
      missionIndex: 0,
      missionFinished: false,
    };
    mode = FLIGHT_MODES.includes(settings.mode) ? settings.mode : 'position';
    controller = createController(vehicle, settings);
    sensors = createSensors({ seed: settings.seed ?? seed, enabled: settings.sensorNoise ?? true });
    wind = createWind(design.environment, settings.seed ?? seed);
    turbulence = createRandom((settings.seed ?? seed) + 104729);
    mission = settings.mission ? createMission(settings.mission) : null;
    leftover = 0;
    rebuildMixer();
  }

  function rebuildMixer() {
    const working = state.rotors
      .map((rotor, index) => (rotor.failed && rotor.detected ? -1 : index))
      .filter(index => index >= 0);
    mixer = createMixer(design, vehicle.torqueRatio, working);
  }

  // One motor stops. detected: the controller knows it and shares the load among the others.
  function failMotor(index, { detected = true } = {}) {
    const rotor = state.rotors[index];
    if (!rotor) return;
    rotor.failed = true;
    rotor.detected = detected;
    rebuildMixer();
    // Three working motors cannot keep a quadcopter upright, so the controller cuts the power
    if (detected && rotors.length < 5) state.armed = false;
  }

  function commandRotors(sticks, dt) {
    if (!state.armed || state.crashed) return new Array(rotors.length).fill(0);
    const estimate = sensors.read(state, dt);
    let target = null;
    let activeMode = mode;
    if (mission !== null && !state.missionFinished) {
      const order = mission.update(estimate, dt, state.onGround);
      state.missionIndex = order.index;
      target = order.target;
      activeMode = 'position';
      if (order.finished) {
        state.missionFinished = true;
        if (state.onGround) state.armed = false;
        target = null;
      }
    }
    // Resting on the ground: idle until the pilot asks to climb
    const wantsUp = target ? target.position[2] > estimate.position[2] + 0.3 : sticks.throttle > 0.05;
    const manual = activeMode === 'acro' || activeMode === 'angle';
    if (state.onGround && !manual && !wantsUp) {
      controller.reset();
      return new Array(rotors.length).fill(IDLE_DUTY);
    }
    const airborne = !state.onGround;
    const order = controller.update({ mode: activeMode, sticks, estimate, target, dt, airborne });
    if (design.layout.type === 'tri') steerTail(order.torque[2], dt);
    const thrusts = mixer.mix(order.thrust, order.torque, vehicle.maximumPerRotor);
    return thrusts.map((thrust, index) => {
      const voltage = lookUp(voltageTable, thrust / rotors[index].thrustFactor);
      return clamp(voltage / Math.max(state.battery.voltage, 1), IDLE_DUTY, 1);
    });
  }

  // Tilts the tail motor of a tricopter so that it also cancels the leftover rotor torque
  function steerTail(yawTorque, dt) {
    const reaction = rotors.reduce((sum, rotor, index) => sum - rotor.spin * state.rotors[index].torque, 0);
    const tail = Math.max(state.rotors[0].thrust, 0.05 * vehicle.maximumPerRotor);
    // A tilt toward +y pushes the tail (at -x) left, which turns the nose right
    const wanted = Math.asin(clamp((yawTorque - reaction) / (tail * design.layout.armRadius), -1, 1));
    const limited = clamp(wanted, -TAIL_SERVO_LIMIT, TAIL_SERVO_LIMIT);
    state.tailTilt += ((limited - state.tailTilt) * dt) / TAIL_SERVO_TIME;
  }

  function rotorAxis(rotor) {
    if (design.layout.type !== 'tri' || rotor.index !== 0) return rotor.axis;
    return [0, -Math.sin(state.tailTilt), Math.cos(state.tailTilt)];
  }

  function stepMotor(rotorState, duty, aeroTorque, dt) {
    const { motor } = design;
    const { speed } = rotorState;
    const resistance = resistanceAt(motor, speed);
    const voltage = rotorState.failed ? 0 : duty * state.battery.voltage;
    let current = 0;
    if (!rotorState.failed) {
      const limit = 1.5 * motor.maximumCurrent;
      current = clamp((voltage - speed / motor.kvRadian) / resistance, -0.5 * limit, limit);
    }
    const friction = motor.torqueConstant * idleCurrentAt(motor, speed) * Math.min(speed / 5, 1);
    const drive = motor.torqueConstant * current;
    // The electrical damping is stiff on small motors, so it is taken implicitly
    const damping = rotorState.failed ? 0 : motor.torqueConstant / (resistance * motor.kvRadian);
    const change = (drive - friction - aeroTorque) / (vehicle.spinInertia + damping * dt);
    rotorState.speed = Math.max(speed + change * dt, 0);
    const electrical = escState(design.esc, Math.abs(voltage), current, state.battery.voltage);
    const loss = current ** 2 * resistance + friction * speed;
    const heat = design.motor.mass * MOTOR_HEAT_CAPACITY;
    const cooling = (rotorState.temperature - design.environment.temperature) / motor.thermalResistance;
    rotorState.temperature += ((loss - cooling) * dt) / heat;
    rotorState.current = current;
    rotorState.duty = duty;
    rotorState.power = aeroTorque * speed;
    return { batteryCurrent: rotorState.failed ? 0 : electrical.batteryCurrent, shaftTorque: drive - friction };
  }

  function stepRotor(rotor, index, flow, duty, dt) {
    const rotorState = state.rotors[index];
    const axis = rotorAxis(rotor);
    // Air speed at the hub, with the part from body rotation
    const local = add(flow, cross(state.rates, rotorArms[index]));
    const climb = local[0] * axis[0] + local[1] * axis[1] + local[2] * axis[2];
    const inPlane = subtract(local, scale(axis, climb));
    const edgeSpeed = length(inPlane);
    const { propeller, air } = design;
    const height = state.position[2] + rotorArms[index][2];

    // Cheeseman-Bennett: the ground slows the wake. Not used closer than half a radius.
    const closeness = propeller.radius / (4 * Math.max(height, 0.5 * propeller.radius));
    const upright = rotate(state.attitude, axis)[2];
    const groundFactor = upright > 0.5 ? 1 - closeness ** 2 : 1;
    const wake = wakeInflow(edgeSpeed, rotorState.induced, vehicle.hoverInduced);
    const forces = rotorForces(propeller, {
      rpm: (rotorState.speed * 30) / Math.PI,
      air,
      axialSpeed: climb + wake,
      edgeSpeed,
      inducedSpeed: rotorState.induced * groundFactor,
    });

    // Vortex ring: strongest when sinking at about the induced speed, blown away by sideways flight
    const sinking = -climb / Math.max(vehicle.hoverInduced, 0.5);
    const ring = clamp((sinking - 0.5) / 0.4, 0, 1) * clamp((1.8 - sinking) / 0.4, 0, 1);
    const strength = ring * Math.exp(-((edgeSpeed / vehicle.hoverInduced) ** 2));
    state.wakeStrength = Math.max(state.wakeStrength, strength);
    rotorState.shake = (rotorState.shake ?? 0) * (1 - dt / 0.08) + turbulence.normal() * Math.sqrt((2 * dt) / 0.08);
    const roughness = 1 - strength * clamp(0.12 + 0.12 * rotorState.shake, 0, 0.5);
    const thrust = forces.thrust * rotor.thrustFactor * roughness;

    // The induced flow has inertia (Carpenter & Fridovich apparent mass)
    const through = climb + rotorState.induced;
    const mixing = 0.5 * strength * vehicle.hoverInduced ** 2;
    const transport = Math.sqrt(edgeSpeed ** 2 + through ** 2 + mixing);
    const apparentMass = 0.637 * air.density * (4 / 3) * Math.PI * propeller.radius ** 3;
    const momentum = 2 * air.density * propeller.diskArea * transport;
    const freeThrust = forces.thrust;
    rotorState.induced = (rotorState.induced + (freeThrust / apparentMass) * dt) / (1 + (momentum / apparentMass) * dt);

    const motorStep = stepMotor(rotorState, duty, forces.torque, dt);
    rotorState.thrust = thrust;
    rotorState.torque = forces.torque;
    const drag = edgeSpeed > 0.01 ? scale(inPlane, -forces.drag / edgeSpeed) : [0, 0, 0];
    const force = add(scale(axis, thrust), drag);
    const reaction = scale(axis, -rotor.spin * motorStep.shaftTorque);
    const spin = scale(axis, rotor.spin * vehicle.spinInertia * rotorState.speed);
    const gyroscopic = scale(cross(state.rates, spin), -1);
    const torque = add(add(cross(rotorArms[index], force), reaction), gyroscopic);
    return { force, torque, batteryCurrent: motorStep.batteryCurrent };
  }

  function bodyForce(flow, thrust) {
    const { dragAreas, download, air } = design;
    const speed = length(flow);
    const pressure = -0.5 * air.density * speed;
    const sideways = Math.hypot(flow[0], flow[1]);
    const lost = (thrust * download) / (1 + (sideways / Math.max(vehicle.hoverInduced, 1)) ** 2);
    return [
      pressure * dragAreas.front * flow[0],
      pressure * dragAreas.front * flow[1],
      pressure * dragAreas.top * flow[2] - lost,
    ];
  }

  // Spring and damper under each foot, with sliding friction
  function groundContact() {
    let force = [0, 0, 0];
    let torque = [0, 0, 0];
    let touching = 0;
    if (state.position[2] > design.layout.armRadius + legHeight) return { force, torque, touching };
    const stiffness = (design.mass * GRAVITY) / (0.004 * feet.length);
    const damping = 1.4 * Math.sqrt((stiffness * design.mass) / feet.length);
    for (const foot of feet) {
      const arm = rotate(state.attitude, foot);
      const depth = -(state.position[2] + arm[2]);
      if (depth <= 0) continue;
      touching += 1;
      const velocity = add(state.velocity, rotate(state.attitude, cross(state.rates, foot)));
      const press = Math.max(stiffness * depth - damping * velocity[2], 0);
      const slide = Math.hypot(velocity[0], velocity[1]);
      const grip = (-0.6 * press) / Math.max(slide, 0.05);
      const push = [grip * velocity[0], grip * velocity[1], press];
      force = add(force, push);
      torque = add(torque, cross(foot, rotateInverse(state.attitude, push)));
    }
    return { force, torque, touching };
  }

  function advance(sticks, dt) {
    const airVelocity = subtract(state.velocity, state.wind);
    state.airspeed = length(airVelocity);
    state.wind = wind.step(dt, state.position[2], state.airspeed);
    const duties = commandRotors(sticks, dt);
    const flow = rotateInverse(state.attitude, subtract(state.velocity, state.wind));

    let force = [0, 0, 0];
    let torque = [0, 0, 0];
    let current = design.avionicsPower / Math.max(state.battery.voltage, 1);
    let shaftPower = 0;
    state.wakeStrength = 0;
    rotors.forEach((rotor, index) => {
      const result = stepRotor(rotor, index, flow, duties[index], dt);
      force = add(force, result.force);
      torque = add(torque, result.torque);
      current += result.batteryCurrent;
      shaftPower += state.rotors[index].power;
    });
    const totalThrust = state.rotors.reduce((sum, rotor) => sum + rotor.thrust, 0);
    force = add(force, bodyForce(flow, totalThrust));
    // Rotation is slowed by the air on arms and motors
    const spinDrag = 0.25 * design.air.density * design.dragAreas.top * design.layout.armRadius ** 3;
    torque = subtract(
      torque,
      state.rates.map(rate => spinDrag * rate * Math.abs(rate)),
    );

    const contact = groundContact();
    const wasOnGround = state.onGround;
    state.onGround = contact.touching > 0;
    if (state.onGround && !wasOnGround) judgeLanding();

    const worldForce = add(rotate(state.attitude, force), contact.force);
    state.acceleration = [
      worldForce[0] / design.mass,
      worldForce[1] / design.mass,
      worldForce[2] / design.mass - GRAVITY,
    ];
    const spin = matrixVector(design.inertia, state.rates);
    const moment = subtract(add(torque, contact.torque), cross(state.rates, spin));
    const angular = matrixVector(inverseInertia, moment);

    // Semi-implicit Euler: new speed first, then the position with it
    const before = state.velocity;
    state.velocity = add(state.velocity, scale(state.acceleration, dt));
    const mean = scale(add(before, state.velocity), 0.5);
    state.position = add(state.position, scale(mean, dt));
    state.rates = add(state.rates, scale(angular, dt)).map(rate => clamp(rate, -60, 60));
    state.attitude = quaternionNormalize(
      quaternionMultiply(state.attitude, quaternionFromRotationVector(scale(state.rates, dt))),
    );

    stepBattery(design.battery, state.battery, current, dt, design.environment.temperature);
    state.power = state.battery.voltage * current;
    state.shaftEnergy += (shaftPower * dt) / 3600;
    state.distance += Math.hypot(mean[0], mean[1]) * dt;
    state.highest = Math.max(state.highest, state.position[2]);
    state.time += dt;
  }

  function judgeLanding() {
    const upright = rotate(state.attitude, [0, 0, 1])[2];
    if (state.velocity[2] < -CRASH_SPEED || upright < 0.6) state.crashed = true;
  }

  // Moves the simulation by dt seconds of real time. sticks: { roll, pitch, yaw, throttle } each -1..1.
  // roll right, pitch forward, yaw right and climb are positive.
  function step(dt, sticks = NEUTRAL_STICKS) {
    const safeSticks = {
      roll: clamp(sticks.roll ?? 0, -1, 1),
      pitch: clamp(sticks.pitch ?? 0, -1, 1),
      yaw: clamp(sticks.yaw ?? 0, -1, 1),
      throttle: clamp(sticks.throttle ?? 0, -1, 1),
    };
    leftover += Math.min(dt, 0.25);
    const count = Math.floor(leftover / stepSize + 1e-6);
    leftover -= count * stepSize;
    for (let index = 0; index < count; index += 1) advance(safeSticks, stepSize);
    return state;
  }

  function flightWarnings() {
    const list = [];
    const push = (id, level, text) => list.push({ id, level, text });
    const cell = state.battery.voltage / design.battery.cells;
    if (state.crashed) push('crashed', 'error', 'Drone düştü.');
    if (state.battery.stateOfCharge < 0.2) push('battery-low', 'warning', 'Pil azaldı, in.');
    if (cell < LOW_CELL_VOLTAGE[design.battery.chemistryId])
      push('battery-voltage', 'error', 'Pil gerilimi çok düştü. Gazı azalt ve in.');
    if (state.wakeStrength > 0.2)
      push('vortex-ring', 'warning', 'Drone kendi rüzgârına düşüyor. İleri uç, sonra alçal.');
    if (state.rotors.some(rotor => rotor.temperature > 90)) push('motor-hot', 'warning', 'Motor çok ısındı.');
    if (state.rotors.some(rotor => rotor.failed))
      push(
        'motor-failed',
        'error',
        rotors.length < 5 ? 'Bir motor durdu. Bu drone tek motor eksikle uçamaz.' : 'Bir motor durdu. Hemen in.',
      );
    if (!vehicle.canHover) push('cannot-hover', 'error', 'Bu drone kendi ağırlığını kaldıramıyor.');
    return list;
  }

  function telemetry() {
    const { roll, pitch, yaw } = eulerFromQuaternion(state.attitude);
    return {
      time: state.time,
      mode: mission !== null && !state.missionFinished ? 'mission' : mode,
      position: [...state.position],
      altitude: state.position[2] - legHeight,
      velocity: [...state.velocity],
      groundSpeed: Math.hypot(state.velocity[0], state.velocity[1]),
      climbSpeed: state.velocity[2],
      airspeed: state.airspeed,
      attitude: { roll: roll * DEG, pitch: pitch * DEG, yaw: yaw * DEG },
      quaternion: [...state.attitude],
      rates: state.rates.map(rate => rate * DEG),
      wind: [...state.wind],
      power: state.power,
      battery: {
        voltage: state.battery.voltage,
        cellVoltage: state.battery.voltage / design.battery.cells,
        current: state.battery.current,
        percent: state.battery.stateOfCharge * 100,
        usedCapacity: (1 - state.battery.stateOfCharge) * design.battery.capacity * 1000,
        usedEnergy: state.battery.energyUsed,
        temperature: state.battery.temperature,
      },
      rotors: state.rotors.map((rotor, index) => ({
        label: rotors[index].label,
        rpm: (rotor.speed * 30) / Math.PI,
        thrust: rotor.thrust,
        current: rotor.current,
        throttle: rotor.duty,
        temperature: rotor.temperature,
        failed: rotor.failed,
      })),
      distance: state.distance,
      highest: state.highest - legHeight,
      vortexRing: state.wakeStrength,
      onGround: state.onGround,
      crashed: state.crashed,
      armed: state.armed,
      mission: { index: state.missionIndex, finished: state.missionFinished },
      warnings: flightWarnings(),
    };
  }

  function setMode(name) {
    if (!FLIGHT_MODES.includes(name)) throw new Error(`Bilinmeyen uçuş kipi: ${name}`);
    if (name === mode) return;
    mode = name;
    controller.reset();
  }

  reset();
  return {
    step,
    telemetry,
    reset,
    setMode,
    failMotor,
    arm: () => {
      state.armed = true;
    },
    disarm: () => {
      state.armed = false;
    },
    design,
    vehicle,
    stepSize,
    get gains() {
      return controller.gains;
    },
    get state() {
      return state;
    },
  };
}
