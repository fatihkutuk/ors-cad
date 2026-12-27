// Shared by the gear tests: builds nodes, places pairs with the real tool code and turns the real solids.
import Module from 'manifold-3d';
import { cekirdekKur } from '../src/cekirdek.js';
import { PARCALAR } from '../src/kitaplik/index.js';
import { mekanizma, coz, govdeYeri } from '../src/hareket.js';
import { rotationAbout } from '../src/gears/matrix.js';

const wasm = await Module();
wasm.setup();
export const K = cekirdekKur(wasm);
export const settings = { deg: {}, parca: t => PARCALAR[t] };

let count = 0;
export const make = (tur, p = {}, ad = tur) => ({ id: `t${count++}`, tur, ad, p, kon: [0, 0, 0], don: [0, 0, 0] });
export const makeGroup = (cocuk, ad) => ({ id: `t${count++}`, tur: 'grup', ad, cocuk, kon: [0, 0, 0], don: [0, 0, 0] });

/** Turns the motor through "travel" radians and returns the largest overlap (mm³) and largest gap (mm) of every two bodies */
export function turnThrough(nodes, motor, { travel, steps = 8, extra = {} } = {}) {
  const M = mekanizma(nodes, settings);
  const C = coz(M, motor);
  const solids = nodes.map(d => K.tek(d).m);
  const result = { overlap: 0, gap: 0, M, C, pairs: {} };
  for (let i = 0; i < steps; i++) {
    const q = i / steps * travel * (C.yon || 1);
    const placed = nodes.map((d, j) => {
      const g = M.govde.find(x => x.id === d.id);
      if (!g || !C.hiz.has(d.id)) return solids[j].translate([0, 0, 0]);
      const m = solids[j].transform(govdeYeri(g, C, q));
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
        const key = `${nodes[a].tur}+${nodes[b].tur}`;
        const p = result.pairs[key] ||= { overlap: 0, gap: 0 };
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
