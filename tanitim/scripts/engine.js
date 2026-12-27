// The program's own geometry engine, loaded only when the visitor reaches the live gear demo.
import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { cekirdekKur } from '../../src/cekirdek.js';
import { stl } from '../../src/disa.js';

export async function startEngine() {
  const wasm = await Module({ locateFile: () => wasmUrl });
  wasm.setup();
  const engine = cekirdekKur(wasm);
  return {
    /** Computes ready parts of the program. nodes: [{ id, kind, sizes }] */
    build(nodes) {
      const started = performance.now();
      const { sonuc } = engine.kur(nodes.map(({ id, kind, sizes }) => ({ id, tur: kind, p: sizes, kon: [0, 0, 0], don: [0, 0, 0] })));
      const solids = sonuc.map(result => {
        if (result.hata) throw new Error(result.hata);
        const { v, u } = engine.ag(result.m);
        return { id: result.id, positions: v, indices: u, volume: result.m.volume() };
      });
      return { solids, milliseconds: performance.now() - started };
    },
    toStl: ({ positions, indices }) => stl({ v: positions, u: indices }),
  };
}
