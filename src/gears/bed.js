// Keeps a mechanism above the printing bed and remembers where its parts lie when they are printed ("Baskıya diz").
import { linksOf } from './ops.js';
import { moveNode } from './place.js';

const STILL = [0, 0, 0, 1];
const GAP = 4; // mm between parts on the bed
const round = v => Math.round(v * 100) / 100 || 0;
const upright = node => Math.abs(node.don[0]) < 0.01 && Math.abs(node.don[1]) < 0.01;

/** Everything that is joined to this node by teeth, belts or shafts, the node itself included */
function connected(nodes, id, deg) {
  const links = linksOf(nodes, deg);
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
export function settle(K, before, nodes, id, deg = {}) {
  const boxOf = d => {
    try {
      return K.tek(d, before.deg).m.boundingBox();
    } catch {
      return null;
    }
  };
  const lies = (d, box) => upright(d) && Math.abs(box.min[2]) < 0.02;
  const old = new Map(before.dugum.map(d => [d.id, d]));
  const montaj = { ...before.montaj };
  const ids = connected(nodes, id, deg);
  for (const d of nodes) if (old.get(d.id) !== d) ids.add(d.id);
  const members = nodes.filter(d => ids.has(d.id) && !d.gizli);
  const lowest = Math.min(0, ...members.map(d => boxOf(d)?.min[2] ?? 0));
  let dugum = nodes;
  if (lowest < -0.02 && !members.some(d => d.kilit)) {
    const up = { q: STILL, t: [0, 0, -lowest] };
    dugum = nodes.map(d => (ids.has(d.id) ? moveNode(d, up, deg) : d));
  }

  let right = 0;
  for (const d of dugum) {
    const place = montaj[d.id];
    right = Math.max(right, boxOf(d)?.max[0] ?? 0, place ? boxOf({ ...d, ...place })?.max[0] ?? 0 : 0);
  }
  for (const d of dugum) {
    const was = old.get(d.id);
    if (montaj[d.id] || was === d) continue;
    const box = boxOf(d);
    if (!box || lies(d, box)) continue;
    const oldBox = was && boxOf(was);
    if (was && !oldBox) continue;
    if (was && JSON.stringify(was.p) === JSON.stringify(d.p) && lies(was, oldBox)) {
      montaj[d.id] = { kon: was.kon, don: was.don };
      continue;
    }
    const flat = boxOf({ ...d, kon: [0, 0, 0], don: [0, 0, 0] });
    montaj[d.id] = { kon: [right + GAP - flat.min[0], -(flat.min[1] + flat.max[1]) / 2, -flat.min[2]].map(round), don: [0, 0, 0] };
    right += GAP + flat.max[0] - flat.min[0];
  }
  return { dugum, montaj: Object.keys(montaj).length ? montaj : undefined };
}
