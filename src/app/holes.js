// Holes: which parts a cutter touches, the "Delik aç" tool, switching a part between solid and cutter.
import { splitScrewGroup } from '../fasteners/engine.js';
import { withNewIds, newId } from '../core/document.js';
import { S, makeGroup, copy, uniqueName, selections, openSelection } from './state.js';
import { status, keepStatus } from './status.js';
import { closeSuggestion, suggestHole } from './suggestions.js';
import { changeMode } from './actions.js';
import { openSide } from './menus.js';
import { drawToolbar } from './toolbar.js';
import { app } from './context.js';

// Parts of the opposite kind (solid or cutter) that this one really touches
export function contacts(d) {
  const m = S.last.get(d.id)?.m;
  if (!m) return [];
  const a = S.last.get(d.id).size.box;
  return S.doc.nodes
    .filter(q => q !== d && !q.hidden && (q.operation === 'hole') !== (d.operation === 'hole'))
    .filter(q => {
      const s = S.last.get(q.id);
      if (!s?.m) return false;
      const b = s.size.box;
      if ([0, 1, 2].some(i => a.min[i] >= b.max[i] || a.max[i] <= b.min[i])) return false;
      return isShared(m, s.m);
    });
}

export const isShared = (a, b) => {
  const x = a.intersect(b),
    v = !x.isEmpty() && x.volume() >= 1e-4;
  x.delete();
  return v;
};

// Cuts the cutters out of the solids. With several solids each one gets its own copy of the cutter.
export function openHoleAction(solid, cutter) {
  if ([...solid, ...cutter].some(d => d.locked)) return status('Parça kilitli', 1);
  const K0 = cutter.map(d => ({ ...d, operation: 'hole' })),
    y = solid.map((x, i) => makeGroup([x, ...(i ? splitScrewGroup(K0.map(copy).map(withNewIds), newId) : K0)]));
  try {
    for (const g of y) app.K.single(g, S.doc.vars);
  } catch (e) {
    return status(`Delik açılamadı: ${e.message}`, 1);
  }
  S.modify(() => {
    S.doc.nodes = S.doc.nodes.filter(x => !solid.includes(x) && !cutter.includes(x));
    for (const g of y) {
      g.name = uniqueName(g.children[0].name);
      S.doc.nodes.push(g);
    }
    S.selected = new Set(y.map(x => x.id));
  });
  if (app.T.mode !== 'normal') app.T.mode = 'normal';
  closeSuggestion();
  status('Delik açıldı. Çöz ile geri ayırabilirsin');
  return true;
}

// The "Delik aç" tool: looks at the selection and asks the user for what is missing
export function openHole() {
  if (app.T.mode === 'hole') return changeMode('normal');
  const l = selections();
  if (!l.length) return status('Önce delik açılacak parçayı seç', 1);
  const cutter = l.filter(d => d.operation === 'hole'),
    solid = l.filter(d => d.operation !== 'hole');
  if (l.length > 1 && solid.length) {
    if (cutter.length) return openHoleAction(solid, cutter);
    const last = solid.at(-1),
      h = solid.slice(0, -1).filter(d => isShared(S.last.get(d.id).m, S.last.get(last.id).m));
    return h.length ? openHoleAction(h, [last]) : status(`${last.name} öteki parçaya değmiyor. Önce içine taşı`, 1);
  }
  if (!solid.length) {
    const h = new Set(cutter.flatMap(contacts));
    return h.size ? openHoleAction([...h], cutter) : status('Kesici hiçbir parçaya değmiyor. Parçanın içine taşı', 1);
  }
  const d = solid[0],
    q = contacts(d);
  if (q.length) return openHoleAction([d], q);
  if (!S.doc.nodes.some(x => x !== d && !x.hidden)) {
    openSide('add');
    app.palette.open('Delikler');
    return status('Sağdaki deliklerden birini parçanın üstüne bırak');
  }
  app.tool.active() && app.tool.close(true);
  app.T.mode = 'hole';
  app.holeTarget = d.id;
  drawToolbar();
  status(`${d.name} parçasını kesecek parçaya tıkla. Esc: vazgeç`);
  keepStatus();
}

export function chooseHole(v) {
  const d = S.lookup(app.holeTarget),
    k = v && S.lookup(v.id);
  if (!d || !k || k === d) return status('Kesecek öteki parçaya tıkla. Esc: vazgeç');
  if (!isShared(S.last.get(d.id).m, S.last.get(k.id).m))
    return status(`${k.name}, ${d.name} parçasına değmiyor. Önce içine taşı`, 1);
  openHoleAction([d], [k]);
}

export const changeType = id =>
  S.modify(() => {
    const d = S.lookup(id);
    if (d.operation === 'hole') delete d.operation;
    else d.operation = 'hole';
  });

export function makeHole(v) {
  const l = openSelection();
  if (!l.length) return;
  const h = typeof v === 'boolean' ? v : !l.every(d => d.operation === 'hole');
  S.modify(() =>
    l.forEach(d => {
      if (h) d.operation = 'hole';
      else delete d.operation;
    }),
  );
  suggestHole(S.selected);
}

// H: switches between solid and cutter
export const holeShort = () => makeHole();
