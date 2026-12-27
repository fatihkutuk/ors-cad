// The exploded view: the ready made peristaltic pump project, put together by the program's own assembly solver.
import { TEMPLATES } from '../../src/gallery/templates.js';

const BASE = 'Pompa gövdesi';

export function buildPump(engine, newBench, meshOf) {
  const project = TEMPLATES.find(item => item.name === 'Peristaltik pompa');
  const bench = newBench(project.name);
  bench.load({ name: project.name, nodes: project.build(), vars: [] });
  const assembly = bench.is('assemble', {});
  if (assembly.warning.length) throw new Error(assembly.warning.join('. '));
  const motion = bench.is('motion', { motor: 'NEMA 17 motor', speed: 20 });
  const turning = new Set(Object.keys(bench.doc.motion.linked ?? {}));

  const base = bench.lookup(BASE);
  const [originX, originY] = base.position;
  const meshes = [];
  for (const node of bench.doc.nodes) {
    const solid = engine.single(node, []).m.translate([-originX, -originY, 0]);
    const info = { name: node.name, color: node.color, bought: !!node.metal, turns: turning.has(node.id) };
    if (node.type !== 'stepperMotor') {
      meshes.push({ ...info, ...meshOf(solid) });
      continue;
    }
    const pieces = solid.decompose().sort((a, b) => b.volume() - a.volume());
    meshes.push(
      { ...info, ...meshOf(pieces[0]) },
      { ...info, name: `${node.name} mili`, turns: true, ...meshOf(pieces[1]) },
    );
  }
  return { meshes, extra: { order: assembly.order, speeds: motion.speeds } };
}
