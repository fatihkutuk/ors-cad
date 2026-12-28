// The page's side of the STEP worker.

/** task: { action: 'read', text } or { action: 'write', nodes, variables, meshes, exactOnly }. */
export function runStep(task, onProgress) {
  let worker;
  let stop;
  const promise = new Promise((resolve, reject) => {
    stop = () => reject(Object.assign(new Error('Vazgeçildi'), { stopped: true }));
    // A browser that refuses the worker throws here, which rejects the promise
    worker = new Worker(new URL('./step-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.progress) onProgress?.(data.progress);
      else if (data.fail) reject(new Error(data.fail));
      else resolve(data.result);
    };
    worker.onerror = event => {
      event.preventDefault();
      reject(new Error('Katı motoru yüklenemedi. Bağlantını denetleyip yeniden dene'));
    };
    worker.postMessage({ ...task, fonts: new URL('yazi/', document.baseURI).href });
  }).finally(() => worker?.terminate());
  return { promise, stop: () => stop() };
}
