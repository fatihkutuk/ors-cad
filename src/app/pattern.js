// The array window: repeats the selected parts in a row, a grid, a circle or along a sketched path.
import { findPath, splitPath } from '../sketch/path.js';
import { V, THREE } from '../viewport/scene.js';
import { splitScrewGroup } from '../fasteners/engine.js';
import { withNewIds, newId, round } from '../core/document.js';
import { movedValue } from '../core/dimensions.js';
import { quaternionToEuler, eulerToQuaternion } from '../core/tree.js';
import { S, copy, uniqueName } from './state.js';
import { sketchPlane } from './sketchBridge.js';
import { status } from './status.js';
import { closeSuggestion } from './suggestions.js';
import { lockEditing } from './panels.js';
import { app, $ } from './context.js';

let arrayBefore; // the document and the selection before the window opened
let arrayType = 'order';

// fields of each kind: [key, label, default]
const DZ = {
  order: [
    ['n', 'Adet', 4],
    ['x', 'X aralığı', 0],
    ['y', 'Y aralığı', 0],
    ['z', 'Z aralığı', 0],
  ],
  gridLines: [
    ['n', 'X adet', 3],
    ['m', 'Y adet', 3],
    ['x', 'X aralığı', 0],
    ['y', 'Y aralığı', 0],
  ],
  circle: [
    ['n', 'Adet', 6],
    ['r', 'Yarıçap', 30],
    ['a', 'Toplam açı', 360],
    ['c', 'Parçalar da dönsün', true],
  ],
  path: [
    ['n', 'Adet', 6],
    ['c', 'Yolun yönüne dönsün', true],
    ['o', 'Yolun üstüne taşı', true],
  ],
};

// For an array along a path, the path is the line of a sketch in the design
let arrayPath = null;

const pathSketches = () =>
  S.doc.nodes.filter(d => d.type === 'sketch' && !d.hidden && sketchPlane(d) && findPath(d.sketch));

export function openArray() {
  if (app.tool.active()) app.tool.close(true);
  if (S.previewing) return;
  if (!S.selected.size) return status('Önce dizilecek parçayı seç', 1);
  closeSuggestion();
  arrayBefore = { b: S.instant(), s: [...S.selected] };
  const b = app.T.unionBoxes(arrayBefore.s),
    w = b.getSize(V());
  DZ.order[1][2] = DZ.gridLines[2][2] = Math.ceil(w.x + 3);
  DZ.gridLines[3][2] = Math.ceil(w.y + 3);
  DZ.circle[1][2] = Math.ceil(Math.max(w.x, w.y) * 1.3 + 5);
  app.T.isOpen = false;
  lockEditing(true);
  drawArray();
  $('#arrayDialog').show();
}

function drawArray() {
  $('#arrayDialog')
    .querySelectorAll('[data-t]')
    .forEach(b => b.classList.toggle('isOpen', b.dataset.t === arrayType));
  const k = $('#arrayBody');
  k.replaceChildren(
    ...DZ[arrayType].map(([a, t, v]) => {
      const l = document.createElement('label');
      l.className = 'fields';
      const i = Object.assign(
        document.createElement('input'),
        typeof v === 'boolean' ? { type: 'checkbox', checked: v } : { value: v, inputMode: 'decimal' },
      );
      i.name = a;
      i.oninput = applyArray;
      i.onkeydown = e => {
        e.stopPropagation();
        if (e.key === 'Enter') $('#arrayDone').click();
        if (e.key === 'Escape') $('#arrayCancel').click();
      };
      l.append(Object.assign(document.createElement('span'), { textContent: t }), i);
      return l;
    }),
  );
  if (arrayType === 'path') {
    const e = pathSketches();
    if (!e.some(d => d.id === arrayPath))
      arrayPath = (e.find(d => arrayBefore.s.includes(d.id)) || e.at(-1))?.id ?? null;
    if (e.length) {
      const l = document.createElement('label'),
        s = document.createElement('select');
      l.className = 'fields';
      s.append(...e.map(d => new Option(d.name, d.id)));
      s.value = arrayPath;
      s.onchange = () => {
        arrayPath = e.find(d => String(d.id) === s.value).id;
        applyArray();
      };
      l.append(Object.assign(document.createElement('span'), { textContent: 'Yol' }), s);
      k.prepend(l);
    }
  }
  applyArray();
}

function applyArray() {
  const g = {};
  for (const i of $('#arrayBody').querySelectorAll('input'))
    g[i.name] = i.type === 'checkbox' ? i.checked : parseFloat(i.value.replace(',', '.'));
  S.doc = JSON.parse(arrayBefore.b);
  S.selected = new Set(arrayBefore.s);
  if (Object.values(g).some(v => typeof v === 'number' && !Number.isFinite(v))) {
    status('Sayı gir', 1);
    S.refresh();
    return;
  }
  S.account();
  const b = app.T.unionBoxes(arrayBefore.s),
    c = b.getCenter(V()),
    l = arrayBefore.s.map(S.lookup),
    fresh = [],
    put = f =>
      splitScrewGroup(
        l.map(d => {
          const y = withNewIds(copy(d));
          y.name = uniqueName(y.name);
          f(y, S.last.get(d.id));
          S.doc.nodes.push(y);
          fresh.push(y.id);
          return y;
        }),
        newId,
      ),
    offset = (x, y, z) =>
      put(q => {
        q.position = [x, y, z].map((v, i) => movedValue(q.position[i], v));
      }),
    top = arrayType === 'gridLines' ? g.n * g.m : g.n;
  if (!(top >= 1 && top <= 200)) {
    status('Adet 1 ile 200 arasında olmalı', 1);
    S.refresh();
    return;
  }
  if (arrayType === 'path') {
    const e = pathSketches().find(d => d.id === arrayPath);
    if (!e) {
      status('Yol için önce bir eskiz çiz: çizgi, daire ya da başka bir şekil', 1);
      S.refresh();
      return;
    }
    const p = l.filter(d => d.id !== e.id);
    if (!p.length) {
      status('Dizilecek parçayı da seç', 1);
      S.refresh();
      return;
    }
    l.length = 0;
    l.push(...p);
    const dz = sketchPlane(e),
      y = findPath(e.sketch),
      toWorld = q =>
        V(...dz.o)
          .addScaledVector(V(...dz.x), q[0])
          .addScaledVector(V(...dz.y), q[1]),
      N = V(...dz.n),
      n = Math.round(g.n),
      place = splitPath(y.n, y.closed, n),
      p0 = toWorld(place[0].p),
      push = g.o ? p0.clone().sub(app.T.unionBoxes(p.map(d => d.id)).getCenter(V())) : V();
    push.addScaledVector(N, -push.dot(N));
    if (g.o) {
      const u = app.T.unionBoxes(p.map(d => d.id));
      push.addScaledVector(
        N,
        p0.dot(N) - ['x', 'y', 'z'].reduce((t, j) => t + (N[j] > 0 ? u.min[j] : u.max[j]) * N[j], 0),
      );
    } // the part sits on the plane of the path
    if (g.o)
      for (const d of l) {
        const k = S.last.get(d.id).value.position;
        d.position = [0, 1, 2].map(j => movedValue(d.position[j], round(push.getComponent(j))));
        S.last.get(d.id).pathPosition = [0, 1, 2].map(j => k[j] + push.getComponent(j));
      }
    for (let i = 1; i < n; i++) {
      const q = new THREE.Quaternion().setFromAxisAngle(N, g.c ? place[i].a - place[0].a : 0),
        pi = toWorld(place[i].p);
      put((y_, s) => {
        const k = V(...(s.pathPosition || s.value.position))
          .sub(p0)
          .applyQuaternion(q)
          .add(pi);
        y_.position = k.toArray().map(round);
        if (g.c)
          y_.rotation = quaternionToEuler(
            q
              .clone()
              .multiply(new THREE.Quaternion(...eulerToQuaternion(s.value.rotation)))
              .toArray(),
          ).map(round);
      });
    }
    for (const d of l) delete S.last.get(d.id).pathPosition;
  }
  if (arrayType === 'order') for (let i = 1; i < Math.round(g.n); i++) offset(g.x * i, g.y * i, g.z * i);
  if (arrayType === 'gridLines')
    for (let i = 0; i < Math.round(g.n); i++)
      for (let j = 0; j < Math.round(g.m); j++) if (i || j) offset(g.x * i, g.y * j, 0);
  if (arrayType === 'circle') {
    const m = V(c.x - g.r, c.y, 0),
      n = Math.round(g.n),
      whole = Math.abs(g.a) >= 359.99;
    for (let i = 1; i < n; i++) {
      const a = (g.a / (whole ? n : Math.max(1, n - 1))) * i,
        q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), (a * Math.PI) / 180);
      put((y, s) => {
        const k = V(...s.value.position);
        if (g.c) {
          k.sub(m).applyQuaternion(q).add(m);
          y.rotation = quaternionToEuler(
            q
              .clone()
              .multiply(new THREE.Quaternion(...eulerToQuaternion(s.value.rotation)))
              .toArray(),
          ).map(round);
          y.position = k.toArray().map(round);
        } else {
          const o = c.clone().sub(m),
            f = o.clone().applyQuaternion(q).sub(o);
          y.position = [0, 1, 2].map(j => movedValue(y.position[j], f.getComponent(j)));
        }
      });
    }
  }
  S.selected = new Set([...arrayBefore.s, ...fresh]);
  S.refresh();
}

const closeArray = () => {
  $('#arrayDialog').close();
  app.T.isOpen = true;
  lockEditing(false);
};

export function setupPattern() {
  $('#arrayDialog')
    .querySelectorAll('[data-t]')
    .forEach(b => {
      b.onclick = () => {
        arrayType = b.dataset.t;
        drawArray();
      };
    });
  $('#arrayCancel').onclick = () => {
    S.doc = JSON.parse(arrayBefore.b);
    S.selected = new Set(arrayBefore.s);
    closeArray();
    S.refresh();
  };
  $('#arrayDone').onclick = () => {
    S.writeHistory(arrayBefore.b);
    closeArray();
    S.refresh();
  };
}
