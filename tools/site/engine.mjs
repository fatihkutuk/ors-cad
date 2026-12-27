// Starts the program's own geometry engine in Node, with the bundled fonts loaded.
import { readFileSync } from 'node:fs';
import Module from 'manifold-3d';
import { createKernel } from '../../src/kernel/manifold.js';
import { loadFonts } from '../../src/io/fonts.js';
import { createWorkbench } from '../../src/core/workbench.js';

export async function startEngine() {
  const wasm = await Module();
  wasm.setup();
  await loadFonts(async name => {
    const file = readFileSync(`public/yazi/${name}.ttf`);
    return file.buffer.slice(file.byteOffset, file.byteOffset + file.length);
  });
  const engine = createKernel(wasm);
  const newBench = title => {
    const bench = createWorkbench(engine);
    bench.fresh(title);
    return bench;
  };
  return { wasm, engine, newBench };
}
