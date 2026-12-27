// Keeps a mechanism above the printing bed and remembers where its parts lie when they are printed ("Baskıya diz").
import { linksOf } from './ops.js';
import { moveNode } from './place.js';

const STILL = [0, 0, 0, 1];
const GAP = 4; // mm between parts on the bed
const round = v => Math.round(v * 100) / 100 || 0;
const upright = node => Math.abs(node.rotation[0]) < 0.01 && Math.abs(node.rotation[1]) < 0.01;

/** Everything that is joined to this node by teeth, belts or shafts, the node itself included */
function connected(nodes, id, vars) {
  const links = linksOf(nodes, vars);
  const found = new Set([id]);
  for (let grown = true; grown;) {
    grown = false;
    for (const { a, b } of links) {
      if (found.has(a) === found.has(b)) continue;
      found.add(a).add(b);
      grown = true;
    }
  }
  return found;
}

/**
 * Call with the new node list after gears were added or moved around the node "id".
 * If the mechanism now reaches below the bed, all of it is raised. Tilted and raised parts get a printing place.
 * before: the document as it was. Result: { dugum, montaj }
 */
export function settle(K, before, nodes, id, vars = {}) {
  const boxOf = d => {
    try {
      return K.single(d, before.vars).m.boundingBox();
    } catch {
      return null;
    }
  };
  const lies = (d, box) => upright(d) && Math.abs(box.min[2]) < 0.02;
  const old = new Map(before.nodes.map(d => [d.id, d]));
  const assembly = { ...before.assembly };
  const ids = connected(nodes, id, vars);
  for (const d of nodes) if (old.get(d.id) !== d) ids.add(d.id);
  const members = nodes.filter(d => ids.has(d.id) && !d.hidden);
  const lowest = Math.min(0, ...members.map(d => boxOf(d)?.min[2] ?? 0));
  let nodesValue = nodes;
  if (lowest < -0.02 && !members.some(d => d.locked)) {
    const up = { q: STILL, t: [0, 0, -lowest] };
    nodesValue = nodes.map(d => (ids.has(d.id) ? moveNode(d, up, vars) : d));
  }

  let right = 0;
  for (const d of nodesValue) {
    const place = assembly[d.id];
    right = Math.max(right, boxOf(d)?.max[0] ?? 0, place ? (boxOf({ ...d, ...place })?.max[0] ?? 0) : 0);
  }
  for (const d of nodesValue) {
    const was = old.get(d.id);
    if (assembly[d.id] || was === d) continue;
    const box = boxOf(d);
    if (!box || lies(d, box)) continue;
    const oldBox = was && boxOf(was);
    if (was && !oldBox) continue;
    if (was && JSON.stringify(was.p) === JSON.stringify(d.p) && lies(was, oldBox)) {
      assembly[d.id] = { position: was.position, rotation: was.rotation };
      continue;
    }
    const flat = boxOf({ ...d, position: [0, 0, 0], rotation: [0, 0, 0] });
    assembly[d.id] = {
      position: [right + GAP - flat.min[0], -(flat.min[1] + flat.max[1]) / 2, -flat.min[2]].map(round),
      rotation: [0, 0, 0],
    };
    right += GAP + flat.max[0] - flat.min[0];
  }
  return { nodes: nodesValue, assembly: Object.keys(assembly).length ? assembly : undefined };
}
