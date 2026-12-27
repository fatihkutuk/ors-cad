import { readFileSync } from 'node:fs';
import { occtWasm } from './uyar.mjs';
// 120 parça OCCT uyarlayıcısıyla. Bölerek koşmak için: node parca.mjs 0 4
const [me = 0, howMany = 1] = process.argv.slice(2).map(Number),
  root = new URL('../../', import.meta.url);
const w = await (await import('manifold-3d')).default();
w.setup();
const O = await (await import('occt-wasm')).OcctKernel.init();
const { createKernel } = await import('../../src/kernel/manifold.js'),
  { PARTS } = await import('../../src/parts/index.js'),
  { FONTS, addFont } = await import('../../src/io/fonts.js');
for (const t of Object.keys(FONTS)) {
  const b = readFileSync(new URL(`public/yazi/${t}.ttf`, root));
  addFont(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
}
console.log = () => {};
const write = o => process.stdout.write(JSON.stringify(o) + '\n'),
  F = occtWasm(O);
for (const [i, t] of Object.keys(PARTS).entries()) {
  if (i % howMany !== me) continue;
  const d = [{ id: 1, type: t, p: {} }],
    K = createKernel(w),
    a = K.build(d).result[0],
    v = a.m.volume();
  let t0 = performance.now();
  const b = createKernel(F).build(d).result[0],
    ms = Math.round(performance.now() - t0);
  let o = { t, ms };
  if (b.fail) o.fail = b.fail;
  else {
    try {
      const bv = b.m.volume();
      o.difference = +((v / bv - 1) * 100).toFixed(2);
      o.pass = O.isValid(b.m.s);
      t0 = performance.now();
      o.kb = Math.round(O.exportStep(b.m.s).length / 1024);
      o.step = Math.round(performance.now() - t0);
    } catch (e) {
      o.fail = 'sonra: ' + String(e.message ?? e).slice(0, 80);
    }
  }
  O.releaseAll();
  write(o);
}
