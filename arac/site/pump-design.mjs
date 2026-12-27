// The exploded view: the ready made peristaltic pump project, put together by the program's own assembly solver.
import { SABLONLAR } from '../../src/sablon.js';

const BASE = 'Pompa gövdesi';

export function buildPump(engine, newBench, meshOf) {
  const project = SABLONLAR.find(item => item.ad === 'Peristaltik pompa');
  const bench = newBench(project.ad);
  bench.yukle({ ad: project.ad, dugum: project.kur(), deg: [] });
  const assembly = bench.is('montajla', {});
  if (assembly.uyari.length) throw new Error(assembly.uyari.join('. '));
  const motion = bench.is('hareket', { motor: 'NEMA 17 motor', hiz: 20 });
  const turning = new Set(Object.keys(bench.belge.hareket.bagli ?? {}));

  const base = bench.bul(BASE);
  const [originX, originY] = base.kon;
  const meshes = [];
  for (const node of bench.belge.dugum) {
    const solid = engine.tek(node, []).m.translate([-originX, -originY, 0]);
    const info = { name: node.ad, color: node.renk, bought: !!node.metal, turns: turning.has(node.id) };
    if (node.tur !== 'stepmotor') {
      meshes.push({ ...info, ...meshOf(solid) });
      continue;
    }
    const pieces = solid.decompose().sort((a, b) => b.volume() - a.volume());
    meshes.push({ ...info, ...meshOf(pieces[0]) }, { ...info, name: `${node.ad} mili`, turns: true, ...meshOf(pieces[1]) });
  }
  return { meshes, extra: { order: assembly.sira, speeds: motion.hizlar } };
}
