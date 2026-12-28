// Works out the mass properties and the collision shape of every part once, and keeps them until the part changes. No DOM.

import { collisionShape } from './collision-shape.js';
import { solidProperties } from './mass.js';

const TOTAL = 15000; // ms for all parts together
const EACH = 4000;

/** wasm: the Manifold module. */
export function createPreparer(wasm) {
  const kept = new Map(); // key -> { solid, shape } or { fail }

  /**
   * Returns { prepared: Map of part id to { solid, shape }, failed: names }.
   * onProgress(done, total, name) is awaited before each slow part. isStale(): true when the answer is no longer wanted.
   */
  return async function prepare(source, parts, { onProgress, isStale = () => false } = {}) {
    const prepared = new Map();
    const failed = [];
    const start = performance.now();
    for (const [index, part] of parts.entries()) {
      const key = `${source}/${part.id}/${part.revision}`;
      if (!kept.has(key)) {
        await onProgress?.(index, parts.length, part.name);
        if (isStale()) return null;
        const left = TOTAL - (performance.now() - start);
        try {
          const solid = solidProperties(part.positions, part.indices);
          const limits = { milliseconds: Math.max(150, Math.min(EACH, left)) };
          kept.set(key, { solid, shape: collisionShape(wasm, part, solid, limits) });
        } catch (error) {
          console.warn(part.name, error);
          kept.set(key, { fail: true });
        }
      }
      const result = kept.get(key);
      if (result.fail) failed.push(part.name);
      else prepared.set(part.id, result);
    }
    return { prepared, failed };
  };
}
