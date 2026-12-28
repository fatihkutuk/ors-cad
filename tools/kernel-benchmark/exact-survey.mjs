// Builds every part with true surfaces and compares it with the mesh on the screen.
// Usage: node exact-survey.mjs [share] [shares] [comma separated part names or all] [factor]   One JSON line per part.
// factor: multiplies every plain measure, to try sizes other than the default ones.
import { readFileSync } from 'node:fs';
import { createExactKernel } from '../../src/kernel/exact/index.js';
import { PARTS } from '../../src/parts/index.js';
import { FONTS, addFont } from '../../src/io/fonts.js';

const [share = 0, shares = 1] = process.argv.slice(2, 4).map(Number);
const only = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : null;
const factor = Number(process.argv[5] ?? 1);

/** Default measures times the factor; choices, counts and switches stay as they are. */
const measures = fields =>
  Object.fromEntries(
    Object.entries(fields)
      .filter(([, field]) => typeof field.v === 'number' && !field.options && !field.whole && field.v > 2)
      .map(([name, field]) => [name, Math.max(field.min ?? 0, Math.round(field.v * factor * 100) / 100)]),
  );
const wasm = await (await import('manifold-3d')).default();
wasm.setup();
const occt = await (await import('occt-wasm')).OcctKernel.init();
for (const font of Object.keys(FONTS)) {
  const bytes = readFileSync(new URL(`../../public/yazi/${font}.ttf`, import.meta.url));
  addFont(font, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}
const names = only ?? Object.keys(PARTS).filter((_, index) => index % shares === share);
for (const type of names) {
  const kernel = createExactKernel(wasm, occt);
  const started = performance.now();
  const row = { type };
  try {
    const { shape, approximate, reason, solid } = kernel.solid({
      id: 1,
      type,
      p: factor === 1 ? {} : measures(PARTS[type].fields),
    });
    Object.assign(row, {
      approximate,
      reason,
      facets: solid.facets,
      faces: occt.getSubShapes(shape, 'face').length,
      volume: +((occt.getVolume(shape) / solid.volume() - 1) * 100).toFixed(2),
      kilobytes: Math.round(occt.exportStep(shape).length / 1024),
    });
  } catch (error) {
    row.fail = String(error?.message ?? error).slice(0, 120);
  }
  row.ms = Math.round(performance.now() - started);
  process.stdout.write(`${JSON.stringify(row)}\n`);
  try {
    kernel.clear();
  } catch (error) {
    process.stdout.write(`${JSON.stringify({ type, clear: String(error?.message ?? error) })}\n`);
  }
}
