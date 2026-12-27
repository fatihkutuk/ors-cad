// Currents, wire gauges, capacitor size and fuse advice.
import { CAPACITORS, REGULATORS, WIRES } from './catalogue/power-parts.js';
import { packVoltage } from './resolve.js';

// Used only when the physics engine does not give a hover current.
const HOVER_SHARE = 0.15;
const CONTINUOUS_MARGIN = 1.25;
const CAPACITOR_VOLTAGE_MARGIN = 1.25;
export const VOLTAGE_SLACK = 0.3;

/**
 * Works out the currents that size the wiring.
 * currents: { hoverTotal, maxPerMotor } in A, from the physics engine when it is available.
 */
export function estimateCurrents(parts, motorCount, currents = {}) {
  const maxPerMotor = currents.maxPerMotor ?? parts.motor?.maxCurrent ?? null;
  if (maxPerMotor === null) {
    return null;
  }
  const maxTotal = maxPerMotor * motorCount;
  const hoverEstimated = currents.hoverTotal === undefined;
  const hoverTotal = hoverEstimated ? maxTotal * HOVER_SHARE : currents.hoverTotal;
  const battery = parts.battery;
  const batteryLimit = battery?.dischargeC ? (battery.capacity / 1000) * battery.dischargeC : null;
  return {
    maxPerMotor,
    maxTotal,
    hoverTotal,
    hoverPerMotor: hoverTotal / motorCount,
    hoverEstimated,
    batteryLimit,
  };
}

/** Thinnest wire that carries both currents; the thickest one when none is enough. */
export function chooseWire(continuous, burst, { thickest = 8, thinnest = 30 } = {}) {
  const allowed = WIRES.filter((wire) => wire.gauge >= thickest && wire.gauge <= thinnest);
  const fromThin = [...allowed].sort((first, second) => second.gauge - first.gauge);
  const match = fromThin.find(
    (wire) => wire.continuousCurrent >= continuous * CONTINUOUS_MARGIN && wire.burstCurrent >= burst,
  );
  return match ?? allowed.sort((first, second) => first.gauge - second.gauge)[0];
}

/** Voltage lost in a wire pair (there and back), in V. */
export function wireVoltageDrop(wire, lengthMm, current) {
  const lengthKm = lengthMm / 1e6;
  return 2 * lengthKm * wire.resistance * current;
}

export function chooseCapacitor(battery, maxTotal) {
  const needed = packVoltage(battery).max * CAPACITOR_VOLTAGE_MARGIN;
  const voltages = CAPACITORS.map((item) => item.voltage);
  const voltage = Math.min(...voltages.filter((value) => value >= needed));
  const capacitance = maxTotal > 60 ? 1000 : 470;
  const sameVoltage = CAPACITORS.filter((item) => item.voltage === voltage);
  if (sameVoltage.length === 0) {
    return null;
  }
  return sameVoltage.find((item) => item.capacitance >= capacitance) ?? sameVoltage[sameVoltage.length - 1];
}

/** Smallest regulator that accepts the pack and feeds the load. */
export function chooseRegulator(battery, outputRange, current) {
  const pack = packVoltage(battery);
  const needed = current * CONTINUOUS_MARGIN;
  const matches = [];
  for (const regulator of REGULATORS) {
    if (regulator.voltageMin > pack.min || regulator.voltageMax < pack.max) {
      continue;
    }
    const output = regulator.outputs.find((value) => inRange(value, outputRange));
    if (output === undefined || regulator.current < needed) {
      continue;
    }
    matches.push({ regulator, output });
  }
  matches.sort((first, second) => first.regulator.current - second.regulator.current);
  return matches[0] ?? null;
}

export function inRange(voltage, range) {
  const min = range.min ?? 0;
  const max = range.max ?? Infinity;
  return voltage >= min - VOLTAGE_SLACK && voltage <= max + VOLTAGE_SLACK;
}

export function fuseAdvice(currents) {
  const bench = 'İlk denemede pil ile drone arasına kısa devre koruyucu tak. Hata varsa kart yanmaz.';
  const flight =
    'Uçarken ana hatta sigorta kullanma: sigorta atarsa drone düşer. Korumayı doğru kablo, sağlam lehim ve ESC sınırı sağlar.';
  const benchLimit = 2;
  return { benchLimit, bench, flight, peakCurrent: currents ? Math.round(currents.maxTotal) : null };
}
