// Starts the program's own geometry engine in Node, with the bundled fonts loaded.
import { readFileSync } from 'node:fs';
import Module from 'manifold-3d';
import { cekirdekKur } from '../../src/cekirdek.js';
import { tipleriYukle } from '../../src/yazi.js';
import { tezgahKur } from '../../src/tezgah.js';

export async function startEngine() {
  const wasm = await Module();
  wasm.setup();
  await tipleriYukle(async name => {
    const file = readFileSync(`public/yazi/${name}.ttf`);
    return file.buffer.slice(file.byteOffset, file.byteOffset + file.length);
  });
  const engine = cekirdekKur(wasm);
  const newBench = title => {
    const bench = tezgahKur(engine);
    bench.yeni(title);
    return bench;
  };
  return { wasm, engine, newBench };
}
