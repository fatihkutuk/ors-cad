// Gives a mode a read-only copy of the parts on the design screen. Changing the copy never changes the design.
// A part: { id, name, color, revision, positions, indices, position, rotation }.
//   positions: world millimetres, z up. position and rotation ([x, y, z, w]): where the part's own axes stand.
//   revision: changes when the shape or place changes, so a mode can tell that its settings were made for an older one.

import { eulerToQuaternion } from '../core/tree.js';
import { evaluate } from '../core/expressions.js';

const LABELS = new Set(['id', 'name', 'color', 'type']);

/** The variables that the texts of a part mention, with their values. A size may be written as `width / 2`. */
function valuesUsed(shape, vars) {
  const used = {};
  const look = value => {
    if (typeof value === 'string') {
      for (const [word] of value.matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu))
        if (Object.hasOwn(vars, word)) used[word] = vars[word];
    } else if (value && typeof value === 'object') {
      const isPart = !Array.isArray(value) && value.type;
      for (const [key, item] of Object.entries(value)) if (!isPart || !LABELS.has(key)) look(item);
    }
  };
  look(shape);
  return Object.entries(used).sort(([a], [b]) => (a < b ? -1 : 1));
}

function revisionOf(node, vars) {
  const { id, name, color, locked, ...shape } = node;
  const used = valuesUsed(shape, vars);
  let hash = 5381;
  for (const letter of JSON.stringify(shape) + (used.length ? JSON.stringify(used) : ''))
    hash = ((hash * 33) ^ letter.codePointAt(0)) >>> 0;
  return hash.toString(36);
}

/**
 * document: { nodes, vars }. kernel: createKernel().
 * Holes that cut nothing, hidden parts and parts with an error are left out; `skipped` names the last ones.
 * absent: [{ id, name }] of everything that is in the design but not in `parts`, also what is inside a group: it may come back.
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
      revision: revisionOf(node, vars),
      positions,
      indices,
      position: read(node.position),
      rotation: eulerToQuaternion(read(node.rotation)),
    });
  }
  const present = new Set(parts.map(part => part.id));
  const absent = [];
  const look = nodes => {
    for (const { id, name, children } of nodes) {
      if (!present.has(id)) absent.push({ id, name });
      if (children) look(children);
    }
  };
  look(document.nodes);
  return { parts, skipped, absent };
}
