// Gives a mode a read-only copy of the parts on the design screen. Changing the copy never changes the design.
// A part: { id, name, color, revision, positions, indices, position, rotation }.
//   positions: world millimetres, z up. position and rotation ([x, y, z, w]): where the part's own axes stand.
//   revision: changes when the shape or place changes, so a mode can tell that its settings were made for an older one.

import { eulerToQuaternion } from '../core/tree.js';
import { evaluate } from '../core/expressions.js';

function revisionOf(node) {
  const { id, name, color, locked, ...shape } = node;
  let hash = 5381;
  for (const letter of JSON.stringify(shape)) hash = ((hash * 33) ^ letter.codePointAt(0)) >>> 0;
  return hash.toString(36);
}

/**
 * document: { nodes, vars }. kernel: createKernel().
 * Holes that cut nothing, hidden parts and parts with an error are left out; `skipped` names the last ones.
 */
export function readParts(document, kernel) {
  const parts = [];
  const skipped = [];
  const { result, vars } = kernel.build(document.nodes, document.vars ?? []);
  const byId = new Map(result.map(item => [item.id, item]));
  for (const node of document.nodes) {
    if (node.hidden || node.operation === 'hole') continue;
    const { m: solid, fail } = byId.get(node.id);
    if (fail) {
      skipped.push(node.name);
      continue;
    }
    const { v: positions, u: indices } = kernel.mesh(solid);
    const read = list => [0, 1, 2].map(axis => evaluate(list?.[axis] ?? 0, vars));
    parts.push({
      id: node.id,
      name: node.name,
      color: node.color ?? '#e0834a',
      revision: revisionOf(node),
      positions,
      indices,
      position: read(node.position),
      rotation: eulerToQuaternion(read(node.rotation)),
    });
  }
  return { parts, skipped };
}
