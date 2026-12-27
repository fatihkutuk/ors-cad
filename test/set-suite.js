// The checks every mechanism set must pass. `npm run setcheck` repeats them with finer steps for every field limit.
import { describe, expect, it } from 'vitest';
import * as T from './set-tools.js';
import { SETS } from '../src/parts/mechanisms-core.js';
import { stl } from '../src/io/export.js';
import { stlOku } from '../src/io/import.js';

const MOTION_STEPS = 24;

function volumeOf({ v, u }) {
  let sum = 0;
  for (let i = 0; i < u.length; i += 3) {
    const [a, b, c] = [u[i], u[i + 1], u[i + 2]].map(n => [v[3 * n], v[3 * n + 1], v[3 * n + 2]]);
    sum += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return sum / 6;
}

/** expected: { setId: [pieces, moving pieces] } */
export function testSets(title, expected) {
  describe(title, () => {
    for (const [id, [pieces, moving]] of Object.entries(expected)) {
      it(`${id}: basılır, birleşir, çarpmadan çalışır`, () => {
        for (const values of T.variants(id)) expect(T.printProblems(id, values)).toEqual([]);
        expect(T.seatProblems(id)).toEqual([]);
        const { nodes, left } = T.assemble(id);
        expect(left).toEqual([]);
        expect(nodes.length).toBe(pieces);
        const motion = T.runMotion(nodes, { steps: MOTION_STEPS });
        expect(motion.moving).toBe(moving);
        expect(motion.hits).toEqual([]);
        const printed = new Set(nodes.filter(node => !node.metal).map(node => node.type));
        expect(printed.size).toBe(Object.keys(SETS[id].parts).length);
        for (const type of printed) {
          const solid = T.solidOf({ id: 'a', type: type, position: [0, 0, 0], rotation: [0, 0, 0], p: {} });
          const back = stlOku(stl(T.kernel.mesh(solid)).buffer);
          expect(Math.abs(volumeOf(back) / solid.volume() - 1), `${type} STL`).toBeLessThan(1e-3);
        }
      });
    }
  });
}
