// Numbers and units the way a Turkish reader expects them.

export function number(value, digits = 0) {
  if (!Number.isFinite(value)) return '–';
  const text = value.toLocaleString('tr-TR', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  return text === '-0' ? '0' : text;
}

/** About three digits, whatever the size. */
export const short = value => number(value, Math.abs(value) >= 100 ? 0 : Math.abs(value) >= 10 ? 1 : 2);

export function mass(kilograms) {
  const grams = kilograms * 1000;
  return grams >= 1000 ? `${number(kilograms, 2)} kg` : `${short(grams)} g`;
}

export const energy = millijoules =>
  Math.abs(millijoules) >= 1000 ? `${short(millijoules / 1000)} J` : `${short(millijoules)} mJ`;

export const seconds = value =>
  `${value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s`;
