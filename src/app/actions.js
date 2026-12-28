// Commands on the selected parts: add, delete, duplicate, group, copy, lock, hide, move.
// Buttons, keys and menus all call these.
import { PRESETS, solve as resolvePreset, PARTS } from '../parts/index.js';
import { withNewIds, round, newId } from '../core/document.js';
import { THREE, V } from '../viewport/scene.js';
import { eulerToQuaternion, quaternionToEuler, ungroup } from '../core/tree.js';
import { movedValue } from '../core/dimensions.js';
import { splitScrewGroup } from '../fasteners/engine.js';
import { splitKits } from '../parts/mechanisms-core.js';
import { startSketch } from './sketchBridge.js';
import { addSet, freeSpot } from './placement.js';
import { createNode, S, openSelection, selections, copy, uniqueName, makeGroup, notify } from './state.js';
import { status, hint } from './status.js';
import { makeVisible } from './view.js';
import { closeSuggestion, suggest } from './suggestions.js';
import { drawToolbar } from './toolbar.js';
import { app } from './context.js';

export function add(type, extra = {}) {
  if (type === 'sketch' && !extra.sketch) return startSketch();
  if (PRESETS[type]?.set) return addSet(type);
  const ist = type;
  [type, extra] = resolvePreset(type, extra);
  const d = createNode(type, extra);
  if (!extra.position) {
    try {
      const r = app.K.single(d, S.doc.vars);
      freeSpot(d, { size: app.K.size(r.m) });
    } catch (e) {
      status(e.message, 1);
      if (!S.doc.nodes.length && !PARTS[type]) return null;
    }
  }
  S.modify(() => {
    S.doc.nodes.push(d);
    S.selected = new Set([d.id]);
  });
  app.palette.used(ist);
  const b = S.last.get(d.id)?.size?.box;
  if (b) makeVisible(b);
  return d.id;
}

export function erase() {
  if (app.tool.active()) app.tool.close(false);
  const l = openSelection();
  if (!l.length) return;
  S.modify(() => {
    S.doc.nodes = S.doc.nodes.filter(d => !l.includes(d));
    S.selected.clear();
  });
  status(`${l.length === 1 ? l[0].name : l.length + ' parça'} silindi. Ctrl+Z geri getirir`);
}

// The first duplicate goes to the side; after moving the copy, the next duplicate repeats the same movement.
export function duplicatePart() {
  const l = selections();
  if (!l.length) return;
  const double = S.lastDuplicate,
    again =
      double &&
      double.length === l.length &&
      l.every(d => double.some(c => c[1] === d.id && S.lookup(c[0]) && S.last.get(c[0])?.value));
  const b = app.T.unionBoxes(l.map(d => d.id)),
    fresh = [],
    mate = [];
  S.modify(() => {
    for (const d of l) {
      const y = withNewIds(copy(d));
      y.name = uniqueName(y.name);
      y.locked = undefined;
      const s = S.last.get(d.id);
      if (again && s?.value) {
        const o = S.last.get(double.find(c => c[1] === d.id)[0]).value,
          q0 = new THREE.Quaternion(...eulerToQuaternion(o.rotation)),
          q1 = new THREE.Quaternion(...eulerToQuaternion(s.value.rotation)),
          dq = q1.clone().multiply(q0.clone().invert()),
          k0 = V(...o.position),
          k1 = V(...s.value.position);
        if (Math.abs(dq.w) > 0.999999)
          y.position = [0, 1, 2].map(i => movedValue(d.position[i], s.value.position[i] - o.position[i]));
        else {
          const f = k1.clone().sub(k0).applyQuaternion(dq);
          y.rotation = quaternionToEuler(dq.clone().multiply(q1).toArray()).map(round);
          y.position = k1.add(f).toArray().map(round);
        }
      } else y.position = [movedValue(d.position[0], Math.round(b.max.x - b.min.x + 5)), d.position[1], d.position[2]];
      S.doc.nodes.push(y);
      fresh.push(y.id);
      mate.push([d.id, y.id]);
    }
    S.selected = new Set(fresh);
    splitScrewGroup(fresh.map(S.lookup), newId);
  });
  S.lastDuplicate = mate;
  status(again ? 'Aynı aralıkla çoğaltıldı' : 'Kopyayı yerine taşı, yine Ctrl+D: aynı hareketi tekrarlar');
}

export function combine(mode) {
  const l = S.doc.nodes.filter(d => S.selected.has(d.id));
  if (l.length < 2) return status('Önce en az iki parça seç (Shift ile ya da boşlukta sürükleyerek)', 1);
  if (!l.some(d => d.operation !== 'hole')) return status('Seçimde katı parça yok, hepsi kesici', 1);
  if (mode === 'intersection' && l.filter(d => d.operation !== 'hole').length < 2)
    return status('Kesişim için iki katı parça seç', 1);
  const g = makeGroup(l, mode === 'intersection' ? { mode } : {});
  try {
    app.K.single(g, S.doc.vars);
  } catch (e) {
    return status(mode === 'intersection' ? 'Bu parçaların ortak bölgesi yok' : `Birleştirilemedi: ${e.message}`, 1);
  }
  S.modify(() => {
    S.doc.nodes = S.doc.nodes.filter(d => !S.selected.has(d.id));
    g.name = uniqueName(g.name);
    S.doc.nodes.push(g);
    S.selected = new Set([g.id]);
  });
  closeSuggestion();
}

export function solve(force) {
  const g = selections().filter(d => d.type === 'group');
  if (!g.length) return status('Seçili birleşik parça yok', 1);
  const is = g.reduce((a, d) => a + (d.features?.filter(q => !q.closed).length || 0), 0);
  if (is && force !== true)
    return suggest(`Birleşik parçada ${is} işlem var. Çözersen bu işlemler kalkar.`, 'Yine de çöz', () => solve(true));
  let y;
  try {
    y = g.map(d => ungroup(d, S.vars));
  } catch (e) {
    return status('Çözülemedi: ' + e.message, 1);
  }
  S.modify(() => {
    S.doc.nodes = S.doc.nodes.filter(d => !g.includes(d)).concat(y.flat());
    S.selected = new Set(y.flat().map(c => c.id));
  });
  closeSuggestion();
}

export function copyIt() {
  if (!S.selected.size) return;
  S.clipboard = copy(selections());
  status(`${S.clipboard.length} parça kopyalandı`);
  drawToolbar();
}

export function paste() {
  if (!S.clipboard) return;
  S.modify(() => {
    const y = S.clipboard.map(d => {
      const q = withNewIds(copy(d));
      q.name = uniqueName(q.name);
      q.position = [movedValue(q.position[0], 10), movedValue(q.position[1], -10), q.position[2]];
      S.doc.nodes.push(q);
      return q;
    });
    splitScrewGroup(y, newId);
    splitKits(y, newId);
    S.clipboard = copy(y);
    S.selected = new Set(y.map(d => d.id));
  });
}

export function lock() {
  const l = selections();
  if (!l.length) return;
  const h = !l.every(d => d.locked);
  S.modify(() =>
    l.forEach(d => {
      d.locked = h || undefined;
    }),
  );
  status(h ? 'Kilitlendi, yanlışlıkla taşınmaz' : 'Kilit açıldı');
}

export function hide() {
  if (S.selected.size)
    S.modify(() => {
      selections().forEach(d => {
        d.hidden = true;
      });
      S.selected.clear();
    });
}

export const showAll = () =>
  S.modify(() =>
    S.doc.nodes.forEach(d => {
      delete d.hidden;
    }),
  );

export const selectAll = () => {
  S.selected = new Set(S.doc.nodes.filter(d => !d.hidden).map(d => d.id));
  S.draw();
  hint();
  notify(true);
};

export function nudge(dx, dy, dz) {
  const l = openSelection();
  if (l.length)
    S.modify(() =>
      app.T.move(
        l.map(d => d.id),
        V(dx, dy, dz),
      ),
    );
}

export function arrowDirection(t) {
  const a = Math.atan2(app.G.cam.position.y - app.G.orb.target.y, app.G.cam.position.x - app.G.orb.target.x),
    k = Math.round((a + Math.PI / 2) / (Math.PI / 2)),
    y = { arrowright: 0, arrowup: 1, arrowleft: 2, arrowdown: 3 }[t] + k;
  return [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][((y % 4) + 4) % 4];
}

export const changeMode = k => {
  if (app.tool.active()) app.tool.close(true);
  if (k === 'normal') app.holeTarget = null;
  if (k !== 'normal' && k !== 'measure') {
    if (!S.selected.size) return status('Önce bir parça seç', 1);
    if (k === 'align' && S.selected.size < 2) return status('Hizalamak için en az iki parça seç', 1);
  }
  app.palette.release();
  app.T.mode = app.T.mode === k ? 'normal' : k;
  if (app.T.mode === 'measure') status('Ölçmek için iki yere tıkla: parça, tabla ya da boşluk');
  else if (app.T.mode === 'normal') hint();
  drawToolbar();
};
