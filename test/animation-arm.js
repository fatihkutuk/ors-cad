// A small robot arm made of parts of the library, for the animation tests.
import Module from 'manifold-3d';
import { createNode } from '../src/core/document.js';
import { createKernel } from '../src/kernel/manifold.js';
import { readParts } from '../src/modes/cad-reader.js';

/** Base plate, fork, upper arm, second link and a pin. The joints are at z = 30 and z = 130. */
export function armNodes() {
  return [
    createNode([], 'cylinder', { id: 'base', name: 'Taban plakası', p: { d: 80, z: 4 }, position: [0, 0, 0] }),
    createNode([], 'jointFork', { id: 'fork', name: 'Çatal', position: [0, 0, 4] }),
    createNode([], 'robotLink', { id: 'upper', name: 'Üst kol', position: [-3, 0, 80], rotation: [0, 90, 0] }),
    createNode([], 'robotLink', { id: 'fore', name: 'Ön kol', position: [3, 0, 180], rotation: [0, 90, 0] }),
  ];
}

export async function readArm(change = nodes => nodes) {
  const wasm = await Module();
  wasm.setup();
  const kernel = createKernel(wasm);
  return readParts({ nodes: change(armNodes()), vars: [] }, kernel);
}
