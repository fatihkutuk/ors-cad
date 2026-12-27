// Numbers the way a Turkish reader expects them.

export function number(value, digits = 0) {
  if (!Number.isFinite(value)) return '-';
  return value.toLocaleString('tr', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

export function mass(grams) {
  return grams >= 1000 ? `${number(grams / 1000, 2)} kg` : `${number(grams, grams < 20 ? 1 : 0)} g`;
}

export function minutes(value) {
  if (!Number.isFinite(value)) return '-';
  return value < 10 ? `${number(value, 1)} dk` : `${number(value)} dk`;
}

export function speed(metresPerSecond) {
  return `${number(metresPerSecond * 3.6)} km/sa`;
}

export function power(watts) {
  return watts >= 1000 ? `${number(watts / 1000, 2)} kW` : `${number(watts, watts < 10 ? 1 : 0)} W`;
}

export function inches(millimetres) {
  return `${number(millimetres / 25.4, 1)}"`;
}

const TRUST = {
  measured: 'Ölçülmüş değer',
  manufacturer: 'Üreticinin değeri',
  typical: 'Tipik değer, aldığın parçaya bak',
};

export function trust(part) {
  return TRUST[part.confidence] ?? TRUST.typical;
}

/** One line that tells the parts apart. */
export function partSummary(part) {
  switch (part.kind) {
    case 'motor':
      return `${number(part.kv)} KV · ${part.cells[0] === part.cells[1] ? part.cells[0] : part.cells.join('–')}S · en çok ${number(part.maximumCurrent)} A · ${mass(part.mass)}`;
    case 'propeller':
      return `${inches(part.diameter)} · ${part.blades} kanat · hatve ${inches(part.pitch)} · ${mass(part.mass)}`;
    case 'battery':
      return `${part.cells}S · ${number(part.capacity)} mAh · ${number(part.dischargeRate)}C · ${mass(part.mass)}`;
    case 'esc':
      return `${part.type === '4in1' ? 'Dördü bir arada' : 'Tekli'} · ${number(part.continuousCurrent)} A · ${part.minCells}–${part.maxCells}S · ${mass(part.mass)}`;
    case 'flightController':
      return `${part.mcu} · ${part.motorOutputs} motor çıkışı · ${mass(part.mass)}`;
    case 'receiver':
    case 'transmitter':
      return `${part.system} · ${part.band} · ${mass(part.mass)}`;
    case 'video':
      return `${part.digital ? 'Dijital' : 'Analog'} · ${part.band ?? ''} · ${mass(part.mass)}`;
    case 'gps':
      return `${part.chip} · ${part.compass ? 'pusulalı' : 'pusulasız'} · ${mass(part.mass)}`;
    default:
      return mass(part.mass);
  }
}
