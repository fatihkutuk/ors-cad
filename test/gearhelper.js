// Shared by the gear tests: builds nodes, places pairs with the real tool code and turns the real solids.
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';
import { mechanism, solve, bodyPlace } from '../src/motion/engine.js';
import { rotationAbout } from '../src/gears/matrix.js';

const wasm = await Module();
wasm.setup();
export const K = createKernel(wasm);
export const settings = { vars: {}, part: t => PARTS[t] };

let count = 0;
export const make = (type, p = {}, name = type) => ({
  id: `t${count++}`,
  type,
  name,
  p,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
});
export const makeGroup = (children, name) => ({
  id: `t${count++}`,
  type: 'group',
  name,
  children,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
});

/** Turns the motor through "travel" radians and returns the largest overlap (mm³) and largest gap (mm) of every two bodies */
export function turnThrough(nodes, motor, { travel, steps = 8, extra = {} } = {}) {
  const M = mechanism(nodes, settings);
  const C = solve(M, motor);
  const solids = nodes.map(d => K.single(d).m);
  const result = { overlap: 0, gap: 0, M, C, pairs: {} };
  for (let i = 0; i < steps; i++) {
    const q = (i / steps) * travel * (C.direction || 1);
    const placed = nodes.map((d, j) => {
      const g = M.body.find(x => x.id === d.id);
      if (!g || !C.speed.has(d.id)) return solids[j].translate([0, 0, 0]);
      const m = solids[j].transform(bodyPlace(g, C, q));
      if (!extra[d.id]) return m;
      const wrong = m.transform(rotationAbout(g.o, g.n, extra[d.id]));
      m.delete();
      return wrong;
    });
    for (let a = 0; a < placed.length; a++) {
      for (let b = a + 1; b < placed.length; b++) {
        const both = placed[a].intersect(placed[b]);
        const overlap = both.volume();
        both.delete();
        const gap = placed[a].minGap(placed[b], 3);
        const key = `${nodes[a].type}+${nodes[b].type}`;
        const p = (result.pairs[key] ||= { overlap: 0, gap: 0 });
        p.overlap = Math.max(p.overlap, overlap);
        p.gap = Math.max(p.gap, gap);
        result.overlap = Math.max(result.overlap, overlap);
        result.gap = Math.max(result.gap, gap);
      }
    }
    placed.forEach(m => m.delete());
  }
  return result;
}
