// The program's own geometry engine, loaded only when the visitor reaches the live gear demo.
import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { createKernel } from '../../src/kernel/manifold.js';
import { stl } from '../../src/io/export.js';

export async function startEngine() {
  const wasm = await Module({ locateFile: () => wasmUrl });
  wasm.setup();
  const engine = createKernel(wasm);
  return {
    /** Computes ready parts of the program. nodes: [{ id, kind, sizes }] */
    build(nodes) {
      const started = performance.now();
      const { result } = engine.build(
        nodes.map(({ id, kind, sizes }) => ({ id, type: kind, p: sizes, position: [0, 0, 0], rotation: [0, 0, 0] })),
      );
      const solids = result.map(result => {
        if (result.fail) throw new Error(result.fail);
        const { v, u } = engine.mesh(result.m);
        return { id: result.id, positions: v, indices: u, volume: result.m.volume() };
      });
      return { solids, milliseconds: performance.now() - started };
    },
    toStl: ({ positions, indices }) => stl({ v: positions, u: indices }),
  };
}
