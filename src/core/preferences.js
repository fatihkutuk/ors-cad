// Small per-browser settings. Their keys and fixed values keep the original names, so nobody loses a setting.
import { readWord, storeWord } from './file-format.js';

const PREFIX = 'ors-';
// Written by the user, so it is kept letter by letter
const FREE_TEXT = new Set(['nickname']);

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
/** preference('theme') reads, preference('theme', 'dark') writes. Storage can be blocked: then it reads null. */
export function preference(key, value) {
  try {
    const place = PREFIX + storeWord(key);
    if (value === undefined) {
      const text = localStorage.getItem(place);
      return text === null || FREE_TEXT.has(key) ? text : mapText(text, readWord);
    }
    localStorage.setItem(place, FREE_TEXT.has(key) ? String(value) : mapText(String(value), storeWord));
  } catch {
    return null;
  }
}
