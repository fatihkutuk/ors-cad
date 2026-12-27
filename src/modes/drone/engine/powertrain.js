// Operating point of propeller + motor + ESC + battery.

import { escState, escTemperature } from './esc.js';
import { motorElectricalState, motorTemperature } from './motor.js';
import { rotorForces, rpmForThrust } from './propeller.js';
import { openCircuitVoltage, resistanceAtTemperature, voltageUnderPower } from './battery.js';
import { bisect } from './math.js';

// Electrical side of one motor turning at a known speed and torque.
export function motorStateAt(design, rpm, torque, busVoltage) {
  const omega = (rpm * Math.PI) / 30;
  const electrical = motorElectricalState(design.motor, omega, torque);
  const controller = escState(design.esc, electrical.voltage, electrical.current, busVoltage);
  return {
    rpm,
    torque,
    shaftPower: torque * omega,
    motorCurrent: electrical.current,
    motorVoltage: electrical.voltage,
    motorLoss: electrical.loss,
    duty: electrical.voltage / busVoltage,
    batteryCurrent: controller.batteryCurrent,
    escLoss: controller.loss,
    electricalPower: electrical.voltage * electrical.current + controller.switching,
  };
}

// The whole power system when every rotor gives its share of totalThrust (N).
// Returns null when the propeller cannot reach the thrust at any speed.
export function solvePowertrain(design, totalThrust, flight = {}) {
  const { stateOfCharge = 0.8, axialSpeed = 0, edgeSpeed = 0, batteryTemperature = null } = flight;
  const { rotors } = design.layout;
  const temperature = batteryTemperature ?? Math.max(design.environment.temperature, 15);
  const share = totalThrust / rotors.length;
  const conditions = { air: design.air, axialSpeed, edgeSpeed };

  // Rotors with the same thrust factor behave the same, solve each kind once
  const kinds = new Map();
  for (const rotor of rotors) {
    const factor = rotor.thrustFactor;
    if (!kinds.has(factor)) {
      const rpm = rpmForThrust(design.propeller, share / factor, conditions);
      if (rpm === null) return null;
      kinds.set(factor, { rpm, count: 0, forces: rotorForces(design.propeller, { ...conditions, rpm }) });
    }
    kinds.get(factor).count += 1;
  }

  let busVoltage = openCircuitVoltage(design.battery, stateOfCharge);
  let states = [];
  let power = 0;
  for (let step = 0; step < 6; step += 1) {
    states = [...kinds.values()].map(kind => {
      return {
        ...motorStateAt(design, kind.rpm, kind.forces.torque, busVoltage),
        count: kind.count,
        drag: kind.forces.drag,
        inducedSpeed: kind.forces.inducedSpeed,
      };
    });
    power = states.reduce((sum, state) => sum + state.count * state.electricalPower, design.avionicsPower);
    const loaded = voltageUnderPower(design.battery, stateOfCharge, power, temperature);
    if (loaded === null) return { feasible: false, reason: 'battery', power };
    busVoltage = loaded.voltage;
  }
  const worst = states.reduce((a, b) => (a.duty > b.duty ? a : b));
  const airTemperature = design.environment.temperature;
  return {
    feasible: worst.duty <= 1,
    reason: worst.duty <= 1 ? null : 'voltage',
    power,
    busVoltage,
    batteryCurrent: power / busVoltage,
    throttle: worst.duty,
    rpm: worst.rpm,
    motorCurrent: worst.motorCurrent,
    motorVoltage: worst.motorVoltage,
    motorPower: worst.motorVoltage * worst.motorCurrent,
    shaftPower: worst.shaftPower,
    motorEfficiency: worst.shaftPower / worst.electricalPower,
    motorTemperature: motorTemperature(design.motor, worst.motorLoss, airTemperature),
    escTemperature: escTemperature(design.esc, worst.escLoss, airTemperature),
    escBatteryCurrent: worst.batteryCurrent,
    rotorDrag: states.reduce((sum, state) => sum + state.count * state.drag, 0),
    inducedSpeed: worst.inducedSpeed,
  };
}

// Thrust with all sticks up. The battery sags under the current of all motors.
export function maximumThrust(design, flight = {}) {
  const { stateOfCharge = 0.8, axialSpeed = 0, edgeSpeed = 0 } = flight;
  const conditions = { air: design.air, axialSpeed, edgeSpeed };
  const count = design.layout.rotors.length;
  const open = openCircuitVoltage(design.battery, stateOfCharge);
  const resistance = resistanceAtTemperature(design.battery, Math.max(design.environment.temperature, 25));
  const evaluate = rpm => {
    const forces = rotorForces(design.propeller, { ...conditions, rpm });
    const electrical = motorElectricalState(design.motor, (rpm * Math.PI) / 30, forces.torque);
    const busVoltage = open - count * Math.max(electrical.current, 0) * resistance;
    return { forces, electrical, busVoltage };
  };
  const highest = open * design.motor.kv;
  const rpm = bisect(
    value => {
      const state = evaluate(value);
      return state.busVoltage - state.electrical.voltage;
    },
    10,
    highest,
    36,
  );
  const { forces, electrical, busVoltage } = evaluate(rpm);
  const factors = design.layout.rotors.reduce((sum, rotor) => sum + rotor.thrustFactor, 0);
  const airTemperature = design.environment.temperature;
  return {
    thrust: forces.thrust * factors,
    rpm,
    busVoltage,
    motorCurrent: electrical.current,
    motorPower: electrical.current * electrical.voltage,
    motorTemperature: motorTemperature(design.motor, electrical.loss, airTemperature),
    batteryCurrent: electrical.current * count + design.avionicsPower / busVoltage,
    power: electrical.current * busVoltage * count + design.avionicsPower,
  };
}
