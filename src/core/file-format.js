// The file format keeps its original Turkish names, so old designs, the server and older versions keep working.
// Inside the program every name is English. This is the only module that knows both.
import { KEYS, VALUES, VALUE_KEYS, CHOICE_FIELDS, ID_MAPS, READ_ONLY_KEYS, READ_ONLY_VALUES } from './legacy-names.js';

const invert = names => new Map(Object.entries(names).map(([stored, name]) => [name, stored]));
const toName = new Map(Object.entries({ ...READ_ONLY_KEYS, ...KEYS }));
const toStoredName = invert(KEYS);
const toValue = new Map(Object.entries({ ...READ_ONLY_VALUES, ...VALUES }));
const toStoredValue = invert(VALUES);
const valueKeys = new Set(VALUE_KEYS);
const choiceFields = new Set(CHOICE_FIELDS);
const idMaps = new Set(ID_MAPS);

// Data of the modes has English names already and passes unchanged
const UNTOUCHED = 'modes';

const isObject = v => v !== null && typeof v === 'object' && !ArrayBuffer.isView(v) && !(v instanceof ArrayBuffer);

function translate(value, keys, values, reading, insideFields = false) {
  if (!isObject(value)) return value;
  if (Array.isArray(value)) {
    return typeof value[0] === 'number' ? value : value.map(v => translate(v, keys, values, reading));
  }
  const result = {};
  for (const [key, v] of Object.entries(value)) {
    if (key === UNTOUCHED) {
      result[key] = v;
      continue;
    }
    const newKey = keys.get(key) ?? key;
    const name = reading ? newKey : key;
    if (typeof v === 'string') {
      const isChoice = insideFields ? choiceFields.has(name) : valueKeys.has(name);
      result[newKey] = isChoice ? (values.get(v) ?? v) : v;
    } else if (idMaps.has(name) && isObject(v) && !Array.isArray(v)) {
      result[newKey] = Object.fromEntries(
        Object.entries(v).map(([id, q]) => [id, translate(q, keys, values, reading)]),
      );
    } else {
      result[newKey] = translate(v, keys, values, reading, name === 'p');
    }
  }
  return result;
}

/** Saved record, file or server answer → the program's own names */
export const fromStored = value => translate(value, toName, toValue, true);
const convertWord = (word, keys, values) => {
  const [head, ...rest] = word.split(':');
  const converted = keys.get(head) ?? values.get(head) ?? head;
  return [converted, ...rest].join(':');
};
/** A single stored word, such as one in a link or a ready-made part ("kasa:pi5") → the program's own name */
export const readWord = word => convertWord(word, toName, toValue);
export const storeWord = word => convertWord(word, toStoredName, toStoredValue);
/** The program's own names → what is written to files, to the browser's storage and to the server */
export const toStored = value => translate(value, toStoredName, toStoredValue, false);
