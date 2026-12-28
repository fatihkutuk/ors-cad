// Keeps the body on screen in step with the choices. Slow bodies are worked out in a worker.

import { rigidBody } from '../body/rigid.js';

export function createBodies(app, { onBody, onProgress }) {
  const { studio } = app;
  let shown = ''; // what the body on screen was made from
  let busy = false;
  let current = null;

  function refresh() {
    const { work, skeleton } = studio;
    if (!work) return;
    if (work.rig) {
      const key = JSON.stringify([work.rig, studio.context.parts.map(part => part.revision)]);
      if (key === shown) return;
      shown = key;
      current = rigidBody(studio.context.parts, work.rig, skeleton);
      onBody(current);
      onProgress(null);
    }
  }
  return {
    refresh,
    /** The body on screen, or null while it is being worked out. */
    body: () => (busy ? null : current),
    isBusy: () => busy,
    dispose() {
      busy = false;
    },
  };
}
