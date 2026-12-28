// What a mode keeps inside a design file: { drone: { version: 1, data: {...} } }.
// Data of an unknown mode is kept as it is, so an older program does not lose it.

const MODE_ID = /^[a-z][a-z0-9-]{0,30}$/;
const SIZE_LIMIT = 500_000; // characters of JSON

/** Checked before saving: a file with more would not open again. */
export const fits = data => JSON.stringify(data).length <= SIZE_LIMIT;

/** Checks the `modes` field of a file. Throws in the user's language when the data is not usable. */
export function readModes(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result = {};
  for (const [id, entry] of Object.entries(value)) {
    if (!MODE_ID.test(id) || !entry || typeof entry !== 'object') continue;
    if (!Number.isInteger(entry.version) || !entry.data || typeof entry.data !== 'object' || Array.isArray(entry.data))
      continue;
    const text = JSON.stringify(entry.data);
    if (text.length > SIZE_LIMIT) throw new Error('Dosyadaki mod verisi çok büyük');
    result[id] = { version: entry.version, data: JSON.parse(text) };
  }
  return result;
}
