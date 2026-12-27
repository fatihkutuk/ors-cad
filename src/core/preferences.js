// Small per-browser settings. Their keys and fixed values keep the original names, so nobody loses a setting.
import { KEYS, VALUES } from './legacy-names.js';

const PREFIX = 'ors-';
const storedKeys = new Map(Object.entries(KEYS).map(([stored, name]) => [name, stored]));
const storedValues = new Map(Object.entries(VALUES).map(([stored, name]) => [name, stored]));

const mapText = (text, convert) => {
  if (!/^[[{]/.test(text)) return convert(text);
  return JSON.stringify(mapJson(JSON.parse(text), convert));
};
const mapJson = (value, convert) => {
  if (typeof value === 'string') return convert(value);
  if (Array.isArray(value)) return value.map(v => mapJson(v, convert));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [convert(k), mapJson(v, convert)]));
  }
  return value;
};
const toCode = text => KEYS[text] ?? VALUES[text] ?? text;
const toBrowser = text => storedKeys.get(text) ?? storedValues.get(text) ?? text;

/** preference('theme') reads, preference('theme', 'dark') writes. Storage can be blocked: then it reads null. */
export function preference(key, value) {
  try {
    const place = PREFIX + (storedKeys.get(key) ?? key);
    if (value === undefined) {
      const text = localStorage.getItem(place);
      return text === null ? null : mapText(text, toCode);
    }
    localStorage.setItem(place, mapText(String(value), toBrowser));
  } catch {
    return null;
  }
}
