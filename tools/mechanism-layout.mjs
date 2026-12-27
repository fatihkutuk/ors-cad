// Writes the print layout of every mechanism set: npm run layout
import fs from 'node:fs';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { SETS, setNodes } from '../src/parts/mechanisms-core.js';
import '../src/parts/index.js';
import { packBoxes } from '../src/assembly/packing.js';

const wasm = await Module();
wasm.setup();
const kernel = createKernel(wasm);
const lines = [];
let failed = false;
for (const id of Object.keys(SETS)) {
  let n = 0;
  const boxes = setNodes(id, () => `${id}${++n}`).map(node =>
    kernel.single({ ...node, position: [0, 0, 0] }, []).m.boundingBox(),
  );
  const places = packBoxes(boxes);
  if (!places) {
    const area = boxes.reduce((sum, b) => sum + (b.max[0] - b.min[0] + 3) * (b.max[1] - b.min[1] + 3), 0);
    console.log(
      `${id}: does not fit, ${Math.round(area)} mm²`,
      boxes.map(b => `${Math.round(b.max[0] - b.min[0])}x${Math.round(b.max[1] - b.min[1])}`).join(' '),
    );
    failed = true;
    continue;
  }
  lines.push(`  ${id}: ${JSON.stringify(places)},`);
}
if (failed) process.exitCode = 1;
fs.writeFileSync(
  'src/parts/mechanism-layouts.js',
  `// Print layout of every mechanism set: [x, y, z] of each piece in order. Written by \`npm run layout\`, do not edit.\nexport default {\n${lines.join('\n')}\n};\n`,
);
console.log(`${lines.length} sets written`);
