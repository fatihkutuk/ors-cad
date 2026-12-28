// Where parts stand on the plate: free spots, ready sets, dropping to the plate, best print pose.
import * as B from '../core/document.js';
import { newId, round } from '../core/document.js';
import { placeSet } from '../assembly/packing.js';
import { PRESETS } from '../parts/index.js';
import { setNodes } from '../parts/mechanisms-core.js';
import { movedValue } from '../core/dimensions.js';
import { bestPose, poseCandidates } from '../printing/overhangs.js';
import { THREE, V } from '../viewport/scene.js';
import { eulerToQuaternion, quaternionToEuler } from '../core/tree.js';
import { S, openSelection, selections } from './state.js';
import { status } from './status.js';
import { makeVisible } from './view.js';
import { suggest } from './suggestions.js';
import { openAssembly } from './panels.js';
import { app } from './context.js';

export function freeSpot(d, r) {
  d.position = B.freeSpot(
    r.size.box,
    [...S.last.values()].filter(s => s.size).map(s => s.size.box),
    S.plate(),
    S.plate().rounded,
  );
}

/** Lays the pieces of a set side by side, clear of everything else in the document */
export function laySet(nodes, busy) {
  const boxes = nodes.map(
    d => app.K.size(app.K.single({ ...d, position: [0, 0, 0], rotation: [0, 0, 0] }, S.doc.vars).m).box,
  );
  return placeSet(nodes, boxes, busy, S.plate());
}

export const otherBoxes = kit =>
  S.doc.nodes
    .filter(d => !kit || d.kit !== kit)
    .map(d => S.last.get(d.id)?.size?.box)
    .filter(Boolean);

/** Puts all pieces of a ready set on the table and selects them, so that Montajla works on this set */
export function addSet(key) {
  const set = PRESETS[key];
  let nodes;
  let box;
  try {
    nodes = setNodes(set.set, newId);
    box = laySet(nodes, otherBoxes());
  } catch (e) {
    status(e.message, 1);
    return null;
  }
  S.modify(() => {
    S.doc.nodes.push(...nodes);
    S.selected = new Set(nodes.map(d => d.id));
  });
  app.palette.used(key);
  makeVisible(box);
  suggest(`${set.name}: ${nodes.length} parça eklendi.`, 'Montajla', openAssembly);
  return nodes[0].id;
}

export function dropToPlate() {
  S.modify(() => {
    for (const d of openSelection()) {
      const s = S.last.get(d.id);
      if (s?.size) d.position = [d.position[0], d.position[1], movedValue(d.position[2], -s.size.box.min[2])];
    }
  });
}

// Turns the selected parts to the pose with the least unsupported surface and sets them on the plate.
// No selection: all parts.
export function layDown() {
  if (S.previewing || app.tool.active()) return;
  const l = (S.selected.size ? selections() : S.doc.nodes).filter(
      d => !d.locked && !d.hidden && d.operation !== 'hole' && S.last.get(d.id)?.m && S.last.get(d.id).value,
    ),
    is = [];
  if (!l.length) return status('Çevrilecek parça yok', 1);
  for (const d of l) {
    const s = S.last.get(d.id),
      mesh = app.K.mesh(s.m),
      z = s.m.hull(),
      result = bestPose(mesh, poseCandidates(app.K.mesh(z), mesh.u.length > 3e5 ? 6 : 18));
    z.delete();
    if (!result) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(V(...result.n), V(0, 0, -1)),
      m = V(...[0, 1, 2].map(i => (s.size.box.min[i] + s.size.box.max[i]) / 2)),
      p = V();
    let bottom = Infinity;
    for (let i = 0; i < mesh.v.length; i += 3)
      bottom = Math.min(
        bottom,
        p
          .set(mesh.v[i], mesh.v[i + 1], mesh.v[i + 2])
          .sub(m)
          .applyQuaternion(q).z + m.z,
      );
    is.push({
      id: d.id,
      q,
      m,
      bottom,
      q0: new THREE.Quaternion(...eulerToQuaternion(s.value.rotation)),
      k0: V(...s.value.position),
      result,
    });
  }
  if (!is.length)
    return status(
      l.length > 1
        ? 'Parçalar zaten en uygun duruşta'
        : 'Parça zaten en uygun duruşta. Kalan yer için pah ya da destek gerekir',
    );
  S.modify(() => {
    for (const { id, q, m, bottom, q0, k0 } of is) {
      const d = S.lookup(id);
      d.rotation = quaternionToEuler(q.clone().multiply(q0).toArray()).map(round);
      const f = k0.clone().sub(m).applyQuaternion(q).add(m).sub(k0);
      f.z -= bottom;
      d.position = [0, 1, 2].map(j => movedValue(d.position?.[j] ?? 0, f.getComponent(j)));
    }
  });
  const o = is.reduce((t, e) => t + e.result.once, 0),
    s = is.reduce((t, e) => t + e.result.after, 0),
    cm = v => (v / 100).toFixed(1).replace('.', ',');
  status(`${is.length > 1 ? is.length + ' parça' : 'Parça'} çevrildi. Desteksiz yüzey ${cm(o)} → ${cm(s)} cm²`);
}
