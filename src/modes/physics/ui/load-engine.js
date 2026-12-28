// The physics engine and the solid kernel, loaded when the mode opens for the first time.

import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';

let loading = null;

/** Returns { engine, wasm }. A failed try is forgotten, so the next opening tries again. */
export function loadEngine() {
  loading ??= load().catch(error => {
    loading = null;
    throw error;
  });
  return loading;
}

async function load() {
  const [{ default: engine }, wasm] = await Promise.all([
    import('@dimforge/rapier3d-compat'),
    Module({ locateFile: () => wasmUrl }),
  ]);
  await engine.init();
  wasm.setup();
  return { engine, wasm };
}
