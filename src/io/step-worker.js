// Does the heavy STEP work beside the page, so the page never freezes and the work can be stopped at any moment.

import manifoldModule from 'manifold-3d';
import { OcctKernel } from 'occt-wasm';
import wasmAddress from 'occt-wasm/dist/occt-wasm.wasm?url';
import { FONTS, addFont } from './fonts.js';
import { readStep, writeStep } from './step.js';

self.onmessage = async ({ data }) => {
  const { action, fonts, ...task } = data;
  const onProgress = progress => self.postMessage({ progress });
  try {
    onProgress({ loading: true });
    const occt = await OcctKernel.init({ wasm: wasmAddress });
    if (action === 'read') return self.postMessage({ result: readStep({ ...task, occt, onProgress }) });
    const wasm = await manifoldModule();
    wasm.setup();
    await Promise.all(
      Object.keys(FONTS).map(async name => addFont(name, await (await fetch(`${fonts}${name}.ttf`)).arrayBuffer())),
    );
    self.postMessage({ result: writeStep({ ...task, wasm, occt, onProgress }) });
  } catch (error) {
    self.postMessage({ fail: error?.message || 'Dosya hazırlanamadı' });
  }
};
