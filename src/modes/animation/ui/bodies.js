// Keeps the body on screen in step with the choices. Slow bodies are worked out in a worker.

import { rigidBody } from '../body/rigid.js';
import { colored, optionsOf, shapeOptions } from '../characters/index.js';

const KEPT = 6; // finished bodies that stay in memory

export function createBodies(app, { onBody, onProgress }) {
  const { studio, store } = app;
  let shown = ''; // what the body on screen was made from
  let painted = '';
  let current = null;
  let worker = null;
  let waiting = null; // { job, key }
  let jobs = 0;
  const finished = new Map(); // key -> body

  function stop() {
    worker?.terminate();
    worker = null;
    waiting = null;
  }

  function ask(key, order, use) {
    // A newer wish makes the running one pointless
    stop();
    waiting = { job: (jobs += 1), key };
    onProgress('Karakter hazırlanıyor');
    worker = new Worker(new URL('../body/worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.job !== waiting?.job) return;
      if (data.progress) return onProgress(data.progress);
      stop();
      if (data.error) return onProgress(`Karakter hazırlanamadı: ${data.error}`);
      finished.set(key, data.body);
      if (finished.size > KEPT) finished.delete(finished.keys().next().value);
      onProgress(null);
      return use(data.body);
    };
    worker.onerror = () => {
      stop();
      onProgress('Karakter hazırlanamadı. Sayfayı yenileyip yeniden dene.');
    };
    worker.postMessage({ job: waiting.job, ...order });
  }

  function show(key, body) {
    shown = key;
    current = body;
    onBody(body);
  }

  function need(key, order, finish) {
    const use = body => show(key, finish(body));
    if (finished.has(key)) {
      stop();
      onProgress(null);
      use(finished.get(key));
    } else if (waiting?.key !== key) ask(key, order, use);
  }

  function refresh() {
    const { work, skeleton } = studio;
    const { active } = store.project;
    if (!work) {
      // The first choice was taken back: nothing to wait for and nothing to show
      stop();
      onProgress(null);
      [shown, painted, current] = ['', '', null];
      return;
    }
    if (work.rig) {
      const key = `rigid ${JSON.stringify([work.rig, studio.context.parts.map(part => part.revision)])}`;
      if (key === shown && !waiting) return;
      stop();
      onProgress(null);
      show(key, rigidBody(studio.context.parts, work.rig, skeleton));
    } else if (work.fit) {
      const parts = studio.context.parts;
      const { mirror, ...fit } = work.fit;
      const key = `bending ${JSON.stringify([fit, parts.map(part => [part.id, part.revision])])}`;
      if (key === shown && !waiting) return;
      if (!parts.length) return;
      const plain = parts.map(({ id, name, color, positions, indices }) => ({ id, name, color, positions, indices }));
      need(key, { parts: plain, fit }, body => body);
    } else {
      const options = optionsOf(active, work.options);
      const shape = shapeOptions(active, options);
      const key = `${active} ${JSON.stringify(shape)}`;
      const colors = JSON.stringify(options);
      if (key === shown && !waiting) {
        if (colors === painted) return;
        painted = colors;
        current = { ...colored({ meshes: current.plain }, options), plain: current.plain };
        app.figure.recolor(current.meshes.map(mesh => mesh.color));
        return;
      }
      need(key, { character: active, options: shape }, body => {
        const now = optionsOf(active, studio.work.options);
        painted = JSON.stringify(now);
        return { ...colored(body, now), plain: body.meshes };
      });
    }
  }
  return {
    refresh,
    /** The body on screen, or null while it is being worked out. */
    body: () => (waiting ? null : current),
    isBusy: () => waiting !== null,
    dispose: stop,
  };
}
