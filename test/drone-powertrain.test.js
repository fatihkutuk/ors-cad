import { describe, expect, it } from 'vitest';
import {
  atmosphereAt,
  createBattery,
  createEsc,
  createMotor,
  createPropeller,
  dischargeAtPower,
  MOTORS,
  PROPELLERS,
  rotorForces,
} from '../src/modes/drone/engine/index.js';
import { motorElectricalState, motorTemperature } from '../src/modes/drone/engine/motor.js';
import { escState } from '../src/modes/drone/engine/esc.js';
import { bisect } from '../src/modes/drone/engine/math.js';
import { createBatteryState, stepBattery, voltageUnderPower } from '../src/modes/drone/engine/battery.js';
import { CROSS_ROWS, FULL_THROTTLE_ROWS, PART_THROTTLE_ROWS } from './drone-data/motors.js';
import { rootMeanSquare } from './drone-data/statistics.js';

const RPM = Math.PI / 30;

// generic: forget the resistance read back from the load table and use the general trend
function motorOf(id, generic) {
  const spec = { ...MOTORS.find(item => item.id === id) };
  if (generic) delete spec.effectiveResistance;
  return createMotor(spec);
}

describe('motor model against T-Motor load tables', () => {
  it('genel direnç eğilimi, 16 satır: devir hatası %3,9, akım hatası %6,0', () => {
    const speed = [];
    const current = [];
    for (const [id, , volt, ampere, rpm, torque] of FULL_THROTTLE_ROWS) {
      const motor = motorOf(id, true);
      const omega = bisect(
        value => volt - motorElectricalState(motor, value, torque).voltage,
        0,
        volt * motor.kvRadian,
      );
      speed.push(omega / RPM / rpm - 1);
      current.push(motorElectricalState(motor, omega, torque).current / ampere - 1);
    }
    expect(rootMeanSquare(speed)).toBeLessThan(0.042);
    expect(rootMeanSquare(current)).toBeLessThan(0.063);
  });

  it('motor ve pervane ayrı tablolardan, 7 satır: itki hatası %8,8, akım hatası %7,0 (en çok %21)', () => {
    const air = atmosphereAt(0, 20);
    const thrust = [];
    const current = [];
    for (const index of CROSS_ROWS) {
      const [id, propellerId, volt, ampere, , , gram] = FULL_THROTTLE_ROWS[index];
      const motor = motorOf(id, false);
      const propeller = createPropeller(PROPELLERS.find(item => item.id === propellerId));
      const stateAt = rpm => {
        const forces = rotorForces(propeller, { rpm, air });
        return { forces, electrical: motorElectricalState(motor, rpm * RPM, forces.torque) };
      };
      const rpm = bisect(value => volt - stateAt(value).electrical.voltage, 10, volt * motor.kv);
      const { forces, electrical } = stateAt(rpm);
      thrust.push(forces.thrust / 0.00980665 / gram - 1);
      current.push(electrical.current / ampere - 1);
    }
    expect(rootMeanSquare(thrust)).toBeLessThan(0.092);
    expect(rootMeanSquare(current)).toBeLessThan(0.074);
  });

  it('yarım gazda pil akımı, 15 satır: hata %6,9', () => {
    const errors = PART_THROTTLE_ROWS.map(([id, volt, ampere, rpm, torque]) => {
      const state = motorElectricalState(motorOf(id, true), rpm * RPM, torque);
      return escState(createEsc({}, 30), state.voltage, state.current, volt).batteryCurrent / ampere - 1;
    });
    expect(rootMeanSquare(errors)).toBeLessThan(0.073);
  });

  it('enerji kaybolmaz: giren güç = mil gücü + ısı', () => {
    const motor = motorOf('tmotor-mn5008-340', false);
    const { voltage, current, loss } = motorElectricalState(motor, 500, 0.5);
    expect(voltage * current).toBeCloseTo(500 * 0.5 + loss, 9);
    expect(loss).toBeGreaterThan(0);
    expect(motorTemperature(motor, loss, 20)).toBeGreaterThan(20);
  });
});

describe('battery', () => {
  const battery = createBattery({ chemistry: 'lipo', cells: 4, capacity: 1550, mass: 176, dischargeRate: 120 });

  it('sabit güçte gerilim ve akım çarpımı güce eşittir; aşırı güçte null döner', () => {
    const state = voltageUnderPower(battery, 0.6, 300);
    expect(state.voltage * state.current).toBeCloseTo(300, 6);
    expect(voltageUnderPower(battery, 0.6, 50000)).toBeNull();
  });

  it('hızlı boşaltmada daha az enerji alınır', () => {
    const slow = dischargeAtPower(battery, 20);
    const fast = dischargeAtPower(battery, 500);
    expect(fast.energy).toBeLessThan(slow.energy);
    expect(slow.energy).toBeLessThanOrEqual(battery.capacity * 4 * 4.2);
    expect(slow.energy / battery.energy).toBeGreaterThan(0.9);
  });

  it('soğukta süre kısalır', () => {
    expect(dischargeAtPower(battery, 400, { temperature: -10 }).time).toBeLessThan(dischargeAtPower(battery, 400).time);
  });

  it('adım adım boşaltma toplu hesapla aynı sonucu verir (fark < %2)', () => {
    const power = 150;
    const state = createBatteryState(battery);
    let time = 0;
    while (state.stateOfCharge > 0.2) {
      stepBattery(battery, state, power / state.voltage, 0.05, 25);
      time += 0.05;
    }
    expect(time / dischargeAtPower(battery, power, { reserve: 0.2 }).time).toBeCloseTo(1, 1.6);
  });

  it('kütlesi bilinen paketlerde iç direnç boyutla ters orantılıdır', () => {
    const large = createBattery({ chemistry: 'lipo', cells: 4, capacity: 5000, mass: 480, dischargeRate: 120 });
    expect(large.resistance).toBeLessThan(battery.resistance);
  });
});
