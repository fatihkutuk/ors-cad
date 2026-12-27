// Electronic speed controller: chops the battery voltage, average-value (buck) model.

import { clamp } from './math.js';

const DEFAULT_RESISTANCE = 0.004; // ohm, two MOSFETs in series, already inside motor.effectiveResistance
const SWITCHING_SHARE = 0.11; // loss at half duty, fraction of V * I * d (1 - d)

// spec comes from the electronics catalogue. Every field is optional.
export function createEsc(spec = {}, motorCurrent = 30) {
  const continuousCurrent =
    spec.continuousCurrent ?? spec.currentPerMotor ?? spec.current ?? Math.ceil((motorCurrent * 1.25) / 5) * 5;
  const mass = spec.mass ?? 1.2 + 0.28 * continuousCurrent;
  return {
    id: spec.id ?? 'generic',
    name: spec.name ?? `${continuousCurrent} A ESC sınıfı`,
    continuousCurrent,
    peakCurrent: spec.peakCurrent ?? spec.burstCurrent ?? continuousCurrent * 1.25,
    mass: mass / 1000,
    resistance: (spec.resistanceMilliohm ?? DEFAULT_RESISTANCE * 1000) / 1000,
    thermalResistance: spec.thermalResistance ?? 130 / continuousCurrent, // K/W with airflow, typical
    generic: spec.id === undefined,
  };
}

// Battery side of the controller for a wanted motor voltage and current.
export function escState(esc, motorVoltage, motorCurrent, busVoltage) {
  const duty = clamp(motorVoltage / busVoltage, 0, 1);
  const conduction = motorCurrent ** 2 * esc.resistance;
  const switching = SWITCHING_SHARE * busVoltage * Math.abs(motorCurrent) * duty * (1 - duty);
  const batteryCurrent = duty * motorCurrent + switching / busVoltage;
  return { duty, batteryCurrent, loss: conduction + switching, switching };
}

export function escTemperature(esc, loss, airTemperature = 20) {
  return airTemperature + loss * esc.thermalResistance;
}
