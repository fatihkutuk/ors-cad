import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { createKernel } from '../kernel/manifold.js';
import { PARTS, PRESETS, solve as resolvePreset } from '../parts/index.js';
import { resizeSet, setNodes, splitKits } from '../parts/mechanisms-core.js';
import { placeSet } from '../assembly/packing.js';
import { evaluate } from '../core/expressions.js';
import { loadFonts } from '../io/fonts.js';
import { setupScene, THREE, V } from '../viewport/scene.js';
import { setupHandles } from '../viewport/handles.js';
import { eulerToQuaternion, quaternionToEuler, ungroup } from '../core/tree.js';
import { movedValue } from '../core/dimensions.js';
import { planeAxes, topology } from '../kernel/topology.js';
import { getMesh } from '../kernel/operations.js';
import { setupPanel } from '../modes/cad/inspector.js';
import { readPrinter, storePrinter, writeSize, printerDialog } from '../printing/printers.js';
import { bestPose, poseCandidates } from '../printing/overhangs.js';
import { setupPalette } from '../modes/cad/palette.js';
import { setupGallery } from '../gallery/gallery.js';
import { setupCommunity } from '../gallery/community.js';
import * as storage from '../storage/database.js';
import { setupCloud } from '../storage/sync.js';
import { setupAccount } from '../storage/account.js';
import { setupTools } from '../modes/cad/tools.js';
import { setupMotion } from '../motion/panel.js';
import { setupAssembly } from '../assembly/panel.js';
import { setupMeasurement } from '../measurement/panel.js';
import { setupScrew } from '../fasteners/panel.js';
import { gearPanel } from '../gears/panel.js';
import { splitScrewGroup } from '../fasteners/engine.js';
import * as B from '../core/document.js';
import { stl, obj, threeMf } from '../io/export.js';
import * as importFile from '../io/import.js';
import { preference } from '../core/preferences.js';
import { fromStored, toStored } from '../core/file-format.js';
import { createModeHost } from '../modes/mode-host.js';
import { MODES } from '../modes/registry.js';
import { solidsToNodes } from '../modes/cad-bridge.js';
import { setupSketchEditor } from '../sketch/editor.js';
import { findPath, splitPath } from '../sketch/path.js';
import { icon } from '../ui/icons.js';
import { setupHelp, TOPICS, DESCRIPTION } from '../ui/help.js';
import { setupCommands } from '../ui/commands.js';
import { setupLive, liveKey } from '../integrations/live.js';

const $ = s => document.querySelector(s),
  copy = x => structuredClone(x),
  { COLORS, round, newId, withNewIds, validate } = B;
const wasm = await Module({ locateFile: () => wasmUrl });
wasm.setup();
const K = createKernel(wasm);
await loadFonts(async name => {
  const r = await fetch(`./yazi/${name}.ttf`);
  if (!r.ok) throw new Error('Yazı tipi yüklenemedi');
  return r.arrayBuffer();
}).catch(e => console.error(e));

// --- belge durumu
const history = [],
  upcoming = [],
  listener = [];
const S = {
  doc: { name: 'Adsız tasarım', nodes: [], vars: [] },
  selected: new Set(),
  last: new Map(),
  vars: {},
  fail: '',
  clipboard: null,
  lastDuplicate: null,
  lookup: id => S.doc.nodes.find(d => d.id === id),
  part: t => PARTS[t],
  listenTo: f => listener.push(f),
  number: (v, vars = S.vars) => evaluate(v, vars),
  instant: () => JSON.stringify(S.doc),
  put(d) {
    const i = S.doc.nodes.findIndex(x => x.id === d.id);
    if (i >= 0) S.doc.nodes[i] = d;
  },
  // Bir değişikliği uygular, geçmişe yazar. sessiz: geçmiş zaten yazıldı
  modify(f, silent) {
    const o = S.instant();
    f();
    if (!silent) S.writeHistory(o);
    S.refresh();
  },
  writeHistory(o) {
    if (o === S.instant()) return;
    history.push(o);
    if (history.length > 150) history.shift();
    upcoming.length = 0;
  },
  processFeature(once) {
    S.writeHistory(once);
    S.refresh();
  },
  rotation(once) {
    S.doc = JSON.parse(once);
    S.refresh();
  },
  back() {
    if (tool.active()) return tool.close(false);
    if (history.length) {
      upcoming.push(S.instant());
      restore(history.pop());
    }
  },
  forward() {
    if (upcoming.length) {
      history.push(S.instant());
      restore(upcoming.pop());
    }
  },
  canUndo: () => history.length,
  canRedo: () => upcoming.length,
  clearHistory() {
    history.length = upcoming.length = 0;
  },
  account(ids) {
    const cz = v => evaluate(v ?? 0, S.vars),
      write = (d, r) =>
        S.last.set(d.id, {
          m: r.m,
          bounds: r.bounds,
          no: r.no,
          size: K.size(r.m),
          value: {
            position: [0, 1, 2].map(i => cz(d.position?.[i])),
            rotation: [0, 1, 2].map(i => cz(d.rotation?.[i])),
          },
        });
    if (ids) {
      for (const id of ids) write(S.lookup(id), K.single(S.lookup(id), S.doc.vars));
      return;
    }
    let r;
    try {
      r = K.build(S.doc.nodes, S.doc.vars);
    } catch (e) {
      S.fail = e.message;
      status('Değişken hatası: ' + e.message, 1);
      return;
    }
    S.fail = '';
    S.vars = r.vars;
    S.last.clear();
    for (const s of r.result) {
      const d = S.lookup(s.id);
      if (s.fail) S.last.set(d.id, { fail: s.fail });
      else write(d, s);
    }
  },
  draw() {
    G.drawPart(
      K,
      S.doc.nodes
        .filter(d => !d.hidden && S.last.get(d.id)?.m)
        .map(d => {
          const s = S.last.get(d.id);
          return { d, m: s.m, no: s.no, selected: S.selected.has(d.id) };
        }),
    );
    T.build();
  },
  light(ids) {
    S.account(ids);
    G.drawPart(
      K,
      S.doc.nodes
        .filter(d => !d.hidden && S.last.get(d.id)?.m)
        .map(d => {
          const s = S.last.get(d.id);
          return { d, m: s.m, no: s.no, selected: S.selected.has(d.id) };
        }),
    );
    panel.numbers();
  },
  refresh() {
    S.account();
    S.draw();
    const h = S.doc.nodes.find(d => S.last.get(d.id)?.fail);
    if (h && !S.fail) status(`${h.name}: ${S.last.get(h.id).fail}`, 1);
    else if (!S.fail) hint();
    $('#welcome').hidden = !!S.doc.nodes.length;
    for (const f of listener) f();
  },
  options(id, multi) {
    if (tool.active()) return;
    closeSuggestion();
    if (!multi) S.selected = new Set(id ? [id] : []);
    else if (S.selected.has(id)) S.selected.delete(id);
    else S.selected.add(id);
    S.draw();
    hint();
    for (const f of listener) f(true);
  },
  duplicateInPlace() {
    const y = [...S.selected].map(id => {
      const d = withNewIds(copy(S.lookup(id)));
      d.name = uniqueName(d.name);
      return d;
    });
    splitScrewGroup(y, newId);
    splitKits(y, newId);
    S.lastDuplicate = [...S.selected].map((id, i) => [id, y[i].id]);
    S.doc.nodes.push(...y);
    S.selected = new Set(y.map(d => d.id));
    S.account();
    S.draw();
  },
  released: l => suggestHole(l),
  // Baskıya girecek katı: birleşik parçanın içindeki vida ve somun çıkarılır
  output: d => B.outputSolid(K, d, S.doc.vars, S.last.get(d.id)?.m),
};
function restore(j) {
  S.doc = JSON.parse(j);
  S.selected = new Set([...S.selected].filter(S.lookup));
  $('#documentName').value = S.doc.name;
  closeSuggestion();
  S.refresh();
}
const uniqueName = name => B.uniqueName(S.doc.nodes, name),
  makeGroup = (l, extra) => B.makeGroup(S.doc.nodes, l, extra),
  createNode = (type, extra) => B.createNode(S.doc.nodes, type, extra),
  usedMeshes = (l, s) => B.usedMeshes(K, l, s);
S.usedMeshes = usedMeshes;

// --- durum satırı ve öneri
let hintTimer,
  screw = null,
  gear = null,
  motion = null,
  assembly = null,
  live = null,
  modes = null;
function status(t, bad) {
  if (t && modes?.isOpen()) modes.toast(t, !!bad);
  const d = $('#status');
  d.textContent = t;
  d.classList.toggle('bad', !!bad);
  clearTimeout(hintTimer);
  if (t) hintTimer = setTimeout(hint, bad ? 9000 : 5000);
  if (bad) d.title = '';
}
function hint() {
  if (S.fail || T.lasts || T.mode === 'hole') return;
  if (live?.isWatching()) {
    $('#status').classList.remove('bad');
    $('#status').textContent = 'Yapay zekâ çiziyor. Sağ tuşla sürükle: çevir. Tekerlek: yaklaş';
    return;
  }
  if (motion?.isOpen() || assembly?.isOpen() || screw?.isOpen() || gear?.isOpen() || T.mode === 'measure') {
    $('#status').classList.remove('bad');
    $('#status').textContent = assembly.isOpen()
      ? 'Parçalar yerine oturuyor. Beğenirsen Birleştir. Esc: vazgeç'
      : motion.isOpen()
        ? 'Motor olacak dişliye tıkla. Esc: bitir'
        : gear.isOpen()
          ? 'Bir dişliye tıkla: eş ekle. İkinciye tıkla: uyuyor mu gör. Esc: bitir'
          : screw.isOpen()
            ? 'Vidanın gireceği yüze ya da deliğe tıkla. Esc: bitir'
            : 'Ölçmek için iki yere tıkla. Esc: bitir';
    return;
  }
  const n = S.selected.size,
    d = $('#status');
  d.classList.remove('bad');
  clearTimeout(hintTimer);
  const h = S.doc.nodes.find(q => S.selected.has(q.id) && S.last.get(q.id)?.fail);
  if (h) {
    d.textContent = `${h.name}: ${S.last.get(h.id).fail}`;
    d.classList.add('bad');
    return;
  }
  d.textContent = !S.doc.nodes.length
    ? ''
    : !n
      ? 'Parçaya tıkla: seç. Boşlukta sürükle: çoklu seçim. Sağ tuş: çevir'
      : n === 1
        ? 'Sürükle: taşı. Kareler: boyutlandır. Ölçüye tıkla: değer yaz'
        : `${n} parça seçili. Birleştir: Ctrl+G. Hizala: L`;
}
let suggestionTime = 0; // aynı anda gelen ikinci öneri ilkinin yanına yazılır
function suggest(caption, button, is, yanina) {
  const o = $('#suggestion'),
    side = yanina && !o.hidden && performance.now() - suggestionTime < 200;
  suggestionTime = performance.now();
  if (side) o.append(caption + ' ');
  else o.replaceChildren(caption + ' ');
  const b = Object.assign(document.createElement('button'), { className: 'main', textContent: button });
  b.onclick = () => {
    closeSuggestion();
    if (S.previewing || tool.active()) return status('Önce açık aracı kapat', 1);
    is();
  };
  o.append(b);
  o.hidden = false;
}
function closeSuggestion() {
  $('#suggestion').hidden = true;
}
// Kesicinin gerçekten değdiği karşıt parçalar
function contacts(d) {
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
const isShared = (a, b) => {
  const x = a.intersect(b),
    v = !x.isEmpty() && x.volume() >= 1e-4;
  x.delete();
  return v;
};
// Kesicileri katılardan çıkarır. Birden çok katı varsa her birine kesicinin kopyası girer.
function openHoleAction(solid, cutter) {
  if ([...solid, ...cutter].some(d => d.locked)) return status('Parça kilitli', 1);
  const K0 = cutter.map(d => ({ ...d, operation: 'hole' })),
    y = solid.map((x, i) => makeGroup([x, ...(i ? splitScrewGroup(K0.map(copy).map(withNewIds), newId) : K0)]));
  try {
    for (const g of y) K.single(g, S.doc.vars);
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
  if (T.mode !== 'normal') T.mode = 'normal';
  closeSuggestion();
  status('Delik açıldı. Çöz ile geri ayırabilirsin');
  return true;
}
function suggestHole(l) {
  closeSuggestion();
  for (const d of [...l].map(S.lookup).filter(Boolean)) {
    const q = contacts(d);
    if (!q.length) continue;
    const solid = d.operation === 'hole' ? q : [d],
      cutter = d.operation === 'hole' ? [d] : q;
    suggest(
      solid.length === 1
        ? `${cutter[0].name}, ${solid[0].name} içinde.`
        : `${cutter[0].name} ${solid.length} parçaya değiyor.`,
      'Deliği aç',
      () => openHoleAction(solid, cutter),
    );
    return;
  }
}
// "Delik aç" aracı: seçime bakar, eksik olanı kullanıcıdan ister
function openHole() {
  if (T.mode === 'hole') return changeMode('normal');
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
    palette.open('Delikler');
    return status('Sağdaki deliklerden birini parçanın üstüne bırak');
  }
  tool.active() && tool.close(true);
  T.mode = 'hole';
  holeTarget = d.id;
  drawRod();
  status(`${d.name} parçasını kesecek parçaya tıkla. Esc: vazgeç`);
  clearTimeout(hintTimer);
}
let holeTarget = null;
function chooseHole(v) {
  const d = S.lookup(holeTarget),
    k = v && S.lookup(v.id);
  if (!d || !k || k === d) return status('Kesecek öteki parçaya tıkla. Esc: vazgeç');
  if (!isShared(S.last.get(d.id).m, S.last.get(k.id).m))
    return status(`${k.name}, ${d.name} parçasına değmiyor. Önce içine taşı`, 1);
  openHoleAction([d], [k]);
}
// Aynı ölçüdeki eşlerinden biri değişince ötekileri de sorar
function askSimilar(type, once, field, value, d) {
  if (d?.kit && PARTS[type]?.set) return offerSetResize(d, once);
  const k = JSON.stringify(once || {}),
    l = [];
  (function walk(d) {
    for (const q of d) {
      if (q.type === type && !q.locked && !q.screwRef && JSON.stringify(q.p || {}) === k) l.push(q.id);
      if (q.children && !q.locked) walk(q.children);
    }
  })(S.doc.nodes);
  if (!l.length) return;
  const s = new Set(l),
    P = PARTS[type];
  suggest(`Aynı ölçüde ${l.length} ${P?.name || 'parça'} daha var.`, 'Onları da değiştir', () => {
    const make = d => {
      if (d.locked) return d;
      const q = d.children ? { ...d, children: d.children.map(make) } : d;
      return s.has(d.id) ? { ...q, p: { ...q.p, [field]: value } } : q;
    };
    S.modify(() => {
      S.doc.nodes = S.doc.nodes.map(make);
    });
    closeSuggestion();
    status(`${l.length + 1} parça birlikte değişti`);
  });
}
const changeType = id =>
  S.modify(() => {
    const d = S.lookup(id);
    if (d.operation === 'hole') delete d.operation;
    else d.operation = 'hole';
  });

// --- görünüm
const G = setupScene($('#canvas'));
const preferenceValue = preference;
if (preferenceValue('step')) $('#stepSelect').value = preferenceValue('step');
let printer = readPrinter(preferenceValue('plate'));
S.plate = () => Object.assign([...printer.o], { rounded: printer.rounded });
const plateSettings = () => {
  G.setupPlate(printer.o[0], printer.o[1], printer.rounded);
  $('#plateOpen span').textContent = printer.name;
  $('#plateOpen small').textContent = writeSize(printer);
};
plateSettings();
const openPrinter = printerDialog({
  currentOne: () => printer,
  options: y => {
    printer = y;
    preferenceValue('plate', storePrinter(y));
    plateSettings();
    S.draw();
    for (const f of listener) f();
    status(`Tabla: ${y.name}, ${writeSize(y)} mm`);
  },
});
$('#plateOpen').onclick = () => openPrinter();
$('#stepSelect').onchange = e => preferenceValue('step', e.target.value);
const step = () => +$('#stepSelect').value;
const rootTheme = document.documentElement;
function setTheme(t, write) {
  rootTheme.dataset.theme = t;
  if (write) preferenceValue('theme', t);
  G.theme(t);
  modes?.refreshTheme();
  $('#themeOpen').innerHTML =
    icon(t === 'dark' ? 'sun' : 'leg', 16) + `<span>${t === 'dark' ? 'Açık' : 'Koyu'} tema</span>`;
}
setTheme(rootTheme.dataset.theme === 'dark' ? 'dark' : 'light');
$('#themeOpen').onclick = () => {
  setTheme(rootTheme.dataset.theme === 'dark' ? 'light' : 'dark', true);
  S.draw();
};
const T = setupHandles({
    S,
    G,
    K,
    layer: $('#handles'),
    step,
    status,
    preference: preferenceValue,
    modeChanged: k => measurement.mode(k),
  }),
  measurement = setupMeasurement({
    S,
    G,
    T,
    status,
    step,
    finish: () => changeMode('normal'),
    shared: (a, b) => isShared(a, b),
  });
function boxOfAll(l) {
  const b = T.unionBoxes(l?.length ? l : S.doc.nodes.filter(d => !d.hidden).map(d => d.id));
  if (b.isEmpty()) b.set(V(-55, -55, 0), V(55, 55, 25));
  return b;
}
const look = (g, duration) => G.look(g, boxOfAll([...S.selected]), duration);
document.querySelectorAll('#viewControls [data-c]').forEach(b => {
  b.innerHTML = icon(b.dataset.c, 18);
  b.onclick = () =>
    ({
      home: () => G.look('iso', boxOfAll()),
      fitInto: () => look(),
      plus: () => G.scaleBy(0.75),
      minus: () => G.scaleBy(1.33),
    })[b.dataset.c]();
});
// Küp iki yönlüdür: tutup sürükleyince sahne döner, sahne dönünce küp de döner. Yüzüne tıklayınca o görünüşe geçer
{
  const viewCube = $('#viewCube');
  let press = null,
    rotated = false;
  viewCube.onpointerdown = e => {
    if (e.button && e.button !== 2) return;
    e.preventDefault();
    press = [e.clientX, e.clientY];
    rotated = false;
    viewCube.setPointerCapture(e.pointerId);
  };
  viewCube.onpointermove = e => {
    if (!press) return;
    const x = e.clientX - press[0],
      y = e.clientY - press[1];
    if (!rotated && Math.hypot(x, y) < 4) return;
    rotated = true;
    viewCube.classList.add('hold');
    G.rotateVector(-x * 0.016, -y * 0.016);
    press = [e.clientX, e.clientY];
  };
  viewCube.onpointerup = e => {
    const t = press;
    press = null;
    viewCube.classList.remove('hold');
    if (!t || rotated || e.button) return;
    const g = document.elementsFromPoint(e.clientX, e.clientY).find(q => q.dataset?.g)?.dataset.g;
    if (g) look(g);
  };
  viewCube.onpointercancel = () => {
    press = null;
    viewCube.classList.remove('hold');
  };
  viewCube.oncontextmenu = e => e.preventDefault();
}
for (const [g, r, u, n] of [
  ['front', [1, 0, 0], [0, 0, 1], [0, -1, 0]],
  ['rear', [-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  ['right', [0, 1, 0], [0, 0, 1], [1, 0, 0]],
  ['left', [0, -1, 0], [0, 0, 1], [-1, 0, 0]],
  ['top', [1, 0, 0], [0, 1, 0], [0, 0, 1]],
  ['bottom', [1, 0, 0], [0, -1, 0], [0, 0, -1]],
])
  $(`#viewCube [data-g=${g}]`).style.transform =
    `matrix3d(${[...r, 0, ...u.map(v => -v), 0, ...n, 0, ...n.map(v => v * 25), 1].join()})`;
G.after.push(() => {
  const m = G.cam.matrixWorldInverse.elements,
    e = v => (Math.abs(v) < 1e-6 ? 0 : v);
  $('#viewCube .inside').style.transform =
    `matrix3d(${[m[0], -m[1], m[2], 0, m[4], -m[5], m[6], 0, m[8], -m[9], m[10], 0, 0, 0, 0, 1].map(e).join()})`;
});

// --- komutlar
const selections = () => [...S.selected].map(S.lookup).filter(Boolean),
  openSelection = () => selections().filter(d => !d.locked);
function freeSpot(d, r) {
  d.position = B.freeSpot(
    r.size.box,
    [...S.last.values()].filter(s => s.size).map(s => s.size.box),
    S.plate(),
    S.plate().rounded,
  );
}
function add(type, extra = {}) {
  if (type === 'sketch' && !extra.sketch) return startSketch();
  if (PRESETS[type]?.set) return addSet(type);
  const ist = type;
  [type, extra] = resolvePreset(type, extra);
  const d = createNode(type, extra);
  if (!extra.position) {
    try {
      const r = K.single(d, S.doc.vars);
      freeSpot(d, { size: K.size(r.m) });
    } catch (e) {
      status(e.message, 1);
      if (!S.doc.nodes.length && !PARTS[type]) return null;
    }
  }
  S.modify(() => {
    S.doc.nodes.push(d);
    S.selected = new Set([d.id]);
  });
  palette.used(ist);
  const b = S.last.get(d.id)?.size?.box;
  if (b) makeVisible(b);
  return d.id;
}
/** Lays the pieces of a set side by side, clear of everything else in the document */
function laySet(nodes, busy) {
  const boxes = nodes.map(d => K.size(K.single({ ...d, position: [0, 0, 0], rotation: [0, 0, 0] }, S.doc.vars).m).box);
  return placeSet(nodes, boxes, busy, S.plate());
}
const otherBoxes = kit =>
  S.doc.nodes
    .filter(d => !kit || d.kit !== kit)
    .map(d => S.last.get(d.id)?.size?.box)
    .filter(Boolean);
/** Puts all pieces of a ready set on the table and selects them, so that Montajla works on this set */
function addSet(key) {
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
  palette.used(key);
  makeVisible(box);
  suggest(`${set.name}: ${nodes.length} parça eklendi.`, 'Montajla', openAssembly);
  return nodes[0].id;
}
/** A size of one set part changed: the other pieces, screws and rods included, can follow */
function offerSetResize(d, before) {
  const kit = d.kit;
  suggest('Takımın öteki parçaları eski ölçüde kaldı.', 'Takımı da uydur', () => {
    const now = S.lookup(d.id);
    let result;
    try {
      result = now && resizeSet(S.doc.nodes, kit, before || {}, now.p, newId);
      if (!result) return;
      const ids = new Set(result.changed.map(q => q.id));
      laySet(result.changed, otherBoxes(kit));
      const placed = new Map(result.changed.map(q => [q.id, q]));
      S.modify(() => {
        S.doc.nodes = result.nodes.map(q => placed.get(q.id) || q);
        if (S.doc.assembly)
          for (const id of Object.keys(S.doc.assembly)) if (placed.has(id) || !S.lookup(id)) delete S.doc.assembly[id];
        if (S.doc.assembly && !Object.keys(S.doc.assembly).length) delete S.doc.assembly;
        S.selected = ids;
      });
    } catch (e) {
      return status(e.message, 1);
    }
    closeSuggestion();
    status(`${result.changed.length} parça yeni ölçüye uydu. Montajla yeniden birleştirir`);
  });
}
function makeVisible(b) {
  const k = [
      [b.min[0], b.min[1], 0],
      [b.max[0], b.max[1], b.max[2]],
    ].map(p => G.projection(V(...p))),
    w = $('#canvas').clientWidth,
    h = $('#canvas').clientHeight,
    right = $('#properties').hidden || w < 700 ? 20 : 296;
  if (k.some(([x, y]) => x < 20 || y < 20 || x > w - right || y > h - 20)) G.look(null, boxOfAll());
}
function erase() {
  if (tool.active()) tool.close(false);
  const l = openSelection();
  if (!l.length) return;
  S.modify(() => {
    S.doc.nodes = S.doc.nodes.filter(d => !l.includes(d));
    S.selected.clear();
  });
  status(`${l.length === 1 ? l[0].name : l.length + ' parça'} silindi. Ctrl+Z geri getirir`);
}
function dropToPlate() {
  S.modify(() => {
    for (const d of openSelection()) {
      const s = S.last.get(d.id);
      if (s?.size) d.position = [d.position[0], d.position[1], movedValue(d.position[2], -s.size.box.min[2])];
    }
  });
}
// Seçili parçaları en az desteksiz yüzey kalacak yöne çevirip tablaya oturtur. Seçim yoksa hepsine bakar.
function layDown() {
  if (S.previewing || tool.active()) return;
  const l = (S.selected.size ? selections() : S.doc.nodes).filter(
      d => !d.locked && !d.hidden && d.operation !== 'hole' && S.last.get(d.id)?.m && S.last.get(d.id).value,
    ),
    is = [];
  if (!l.length) return status('Çevrilecek parça yok', 1);
  for (const d of l) {
    const s = S.last.get(d.id),
      mesh = K.mesh(s.m),
      z = s.m.hull(),
      result = bestPose(mesh, poseCandidates(K.mesh(z), mesh.u.length > 3e5 ? 6 : 18));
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
const goToOverhang = k => {
  viewSettings('overhang', true);
  const b = new THREE.Box3(V(...k.min), V(...k.max)),
    y = G.cam.position.clone().sub(G.orb.target).setZ(0);
  if (y.length() < 1) y.set(0.55, -0.8, 0);
  y.normalize();
  b.expandByScalar(Math.max(6, b.getSize(V()).length() * 0.35));
  G.look([y.x, y.y, 0.32], b);
};
// İlk çoğaltma yana koyar; kopyayı taşıyıp yine çoğaltınca aynı hareketi tekrarlar.
function duplicatePart() {
  const l = selections();
  if (!l.length) return;
  const double = S.lastDuplicate,
    again =
      double &&
      double.length === l.length &&
      l.every(d => double.some(c => c[1] === d.id && S.lookup(c[0]) && S.last.get(c[0])?.value));
  const b = T.unionBoxes(l.map(d => d.id)),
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
function combine(mode) {
  const l = S.doc.nodes.filter(d => S.selected.has(d.id));
  if (l.length < 2) return status('Önce en az iki parça seç (Shift ile ya da boşlukta sürükleyerek)', 1);
  if (!l.some(d => d.operation !== 'hole')) return status('Seçimde katı parça yok, hepsi kesici', 1);
  if (mode === 'intersection' && l.filter(d => d.operation !== 'hole').length < 2)
    return status('Kesişim için iki katı parça seç', 1);
  const g = makeGroup(l, mode === 'intersection' ? { mode } : {});
  try {
    K.single(g, S.doc.vars);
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
function solve(force) {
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
function makeHole(v) {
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
const holeShort = () => makeHole(); // H: katı ile kesici arasında geçiş
function copyIt() {
  if (!S.selected.size) return;
  S.clipboard = copy(selections());
  status(`${S.clipboard.length} parça kopyalandı`);
  drawRod();
}
function paste() {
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
function lock() {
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
function hide() {
  if (S.selected.size)
    S.modify(() => {
      selections().forEach(d => {
        d.hidden = true;
      });
      S.selected.clear();
    });
}
const showAll = () =>
  S.modify(() =>
    S.doc.nodes.forEach(d => {
      delete d.hidden;
    }),
  );
function playIt(dx, dy, dz) {
  const l = openSelection();
  if (l.length)
    S.modify(() =>
      T.move(
        l.map(d => d.id),
        V(dx, dy, dz),
      ),
    );
}
function arrowDirection(t) {
  const a = Math.atan2(G.cam.position.y - G.orb.target.y, G.cam.position.x - G.orb.target.x),
    k = Math.round((a + Math.PI / 2) / (Math.PI / 2)),
    y = { arrowright: 0, arrowup: 1, arrowleft: 2, arrowdown: 3 }[t] + k;
  return [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ][((y % 4) + 4) % 4];
}
const changeMode = k => {
  if (tool.active()) tool.close(true);
  if (k === 'normal') holeTarget = null;
  if (k !== 'normal' && k !== 'measure') {
    if (!S.selected.size) return status('Önce bir parça seç', 1);
    if (k === 'align' && S.selected.size < 2) return status('Hizalamak için en az iki parça seç', 1);
  }
  palette.release();
  T.mode = T.mode === k ? 'normal' : k;
  if (T.mode === 'measure') status('Ölçmek için iki yere tıkla: parça, tabla ya da boşluk');
  else if (T.mode === 'normal') hint();
  drawRod();
};
const viewSettings = (k, b) => {
  G.setting[k] = b ?? !G.setting[k];
  $('#sectionBar').hidden = !G.setting.section2d;
  sectionPosition();
  S.draw();
  drawRod();
};
const sectionPosition = () => {
  const b = boxOfAll();
  G.sectionD.constant = -(b.min.y + ((b.max.y - b.min.y) * $('#section2d').value) / 100);
  G.paint();
};
$('#section2d').oninput = sectionPosition;
const openSketch = setupSketchEditor({ G }),
  PLATE = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], n: [0, 0, 1], plate: true };
// Çizim düzleminde yakalanacak yerler: öteki parçaların köşeleri ve daire merkezleri
const corners = new WeakMap();
function neighbours(dz, except) {
  const l = [],
    g = new Set();
  for (const d of S.doc.nodes) {
    const m = S.last.get(d.id)?.m;
    if (d.hidden || d.id === except || !m || m.numTri() > 12000) continue;
    let k = corners.get(m);
    if (!k) {
      const t = topology(getMesh(m));
      k = t.chain.flatMap(z =>
        z.closed
          ? [
              [0, 1, 2].map(i => {
                const q = z.point.map(n => t.P[n][i]);
                return (Math.min(...q) + Math.max(...q)) / 2;
              }),
            ]
          : [t.P[z.point[0]], t.P[z.point.at(-1)]],
      );
      corners.set(m, k);
    }
    for (const p of k) {
      const f = [0, 1, 2].map(i => p[i] - dz.o[i]),
        q = [dz.x, dz.y].map(e => round(e[0] * f[0] + e[1] * f[1] + e[2] * f[2])),
        a = q.join();
      if (!g.has(a) && l.length < 1500) {
        g.add(a);
        l.push(q);
      }
    }
  }
  return l;
}
// Eskiz sahnenin üstünde açılır; seçim kalkar, düzenlenen parça gizlenir, ötekiler yerinde görünür
async function openDrawing(sketch, dz, extra = {}) {
  S.options(null);
  const mesh = extra.except && G.parts.children.find(m => m.userData.id === extra.except),
    h = G.orb.target,
    f = [h.x, h.y, h.z];
  if (mesh) mesh.visible = false;
  const p = e => e[0] * (f[0] - dz.o[0]) + e[1] * (f[1] - dz.o[1]) + e[2] * (f[2] - dz.o[2]);
  try {
    return await openSketch(
      sketch,
      dz
        ? {
            plane: dz,
            near: neighbours(dz, extra.except),
            viewpoint: { m: [Math.round(p(dz.x)), Math.round(p(dz.y))], g: G.pxmm(h) * $('#canvas').clientWidth },
            ...extra,
          }
        : extra,
    );
  } finally {
    if (mesh) mesh.visible = true;
    G.paint();
  }
}
// Var olan eskizin düzlemi. Aynalı, ölçekli ya da serbest matrisli eskiz düz zeminde açılır
function sketchPlane(d) {
  const s = S.last.get(d.id)?.value;
  if (!s || d.mirrorAxis || d.mat || (d.scale != null && [].concat(d.scale).some(o => o !== 1))) return null;
  const q = new THREE.Quaternion(...eulerToQuaternion(s.rotation)),
    e = (...v) =>
      V(...v)
        .applyQuaternion(q)
        .toArray();
  return {
    o: s.position,
    x: e(1, 0, 0),
    y: e(0, 1, 0),
    n: e(0, 0, 1),
    plate: s.rotation.every(v => !v) && !s.position[2] && !(s.position[0] % 10) && !(s.position[1] % 10),
  };
}
// Geçiş ve süpürme aynı eskizle çizilir; alttaki satır sırada ne çizileceğini söyler
const SKETCH_ACTION = {
  loft: {
    heading: 'Geçiş',
    p: { module: 'loft', h: 20 },
    showPath: l => {
      const n = l.filter(s => !s.isOpen && !s.hole).length;
      return n
        ? n === 1
          ? 'Şimdi üst kesiti çiz. Yeri önemli değil, ortaları üst üste gelir'
          : 'Katı yap ya da daha yukarıya bir kesit ekle. Sıra çizim sırasıdır'
        : 'Önce alttaki kesiti çiz: kapalı bir şekil';
    },
  },
  sweep: {
    heading: 'Süpür',
    p: { module: 'sweep' },
    showPath: l =>
      l.some(s => s.isOpen)
        ? l.some(s => !s.isOpen && !s.hole)
          ? 'Katı yap ya da yolu, kesiti düzelt'
          : 'Şimdi kesiti boş bir yere çiz: dikdörtgen, daire ya da kapalı çizgi'
        : 'Önce yolu çizgiyle çiz, bitirmek için Enter',
  },
};
const sketchParams = (e, h, diameter) =>
  isOpenNow(e) ? { module: 'pipe', diameter } : e.shapes.some(s => s.isOpen) ? { module: 'sweep' } : { h };
async function sketchOn(d, is) {
  if (d) {
    const e = await openDrawing(d.sketch, sketchPlane(d), {
      button: 'Güncelle',
      except: d.id,
      showPath: SKETCH_ACTION[d.p?.module]?.showPath,
    });
    if (e)
      S.modify(() => {
        S.lookup(d.id).sketch = e;
      });
    S.options(d.id);
    return;
  }
  const e = await openDrawing(
    null,
    PLATE,
    is
      ? { heading: SKETCH_ACTION[is].heading, showPath: SKETCH_ACTION[is].showPath }
      : { selectFace: S.doc.nodes.some(q => !q.hidden) },
  );
  if (e?.selectFace) return tool.startUp('drawOnFace');
  if (e)
    add('sketch', {
      sketch: e,
      ...(is ? { name: uniqueName(is === 'loft' ? 'Geçiş' : 'Süpürme') } : {}),
      p: is ? SKETCH_ACTION[is].p : sketchParams(e, 10, 6),
      position: [0, 0, 0],
    });
}
const isOpenNow = e => e.shapes.every(s => s.isOpen),
  startSketch = is => {
    if (tool.active()) tool.close(true);
    palette.release();
    T.mode = 'normal';
    sketchOn(null, is);
  };
// Seçilen yüzün düzleminde çizim: sonuç yüze oturur, "Kes" seçilirse içeri oyulur
async function sketchOnFace(u) {
  if (!u) return sketchOn();
  const { x, y } = planeAxes(u.y.n),
    n = u.y.n,
    h = u.y.ring,
    t = h.reduce((a, b) => (a.length > b.length ? a : b)),
    k = [0, 1, 2].map(i => {
      const l = t.map(q => q[i]);
      return Math.round(((Math.min(...l) + Math.max(...l)) / 2) * 100) / 100;
    }),
    o = V(...k);
  o.addScaledVector(
    V(...n),
    V(...t[0])
      .sub(o)
      .dot(V(...n)),
  );
  const ground = h.map(l =>
      l.map(p => {
        const q = V(...p).sub(o);
        return [q.dot(V(...x)), q.dot(V(...y))];
      }),
    ),
    e = await openDrawing(null, { o: o.toArray(), x, y, n }, { ground, heading: 'Yüze çizim' });
  if (!e) return;
  const rotation = quaternionToEuler(
      new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(...x), V(...y), V(...n))).toArray(),
    ).map(round),
    id = add('sketch', { sketch: e, p: sketchParams(e, 5, 4), rotation, position: o.toArray().map(round) });
  suggest('Çizim yüzün üstüne kondu.', 'İçeri oy', () => {
    S.modify(() => {
      const d = S.lookup(id);
      if (!d) return;
      d.operation = 'hole';
      d.position = o
        .clone()
        .addScaledVector(V(...n), -S.number(d.p.h ?? 5) + 0.01)
        .toArray()
        .map(round);
    });
    suggestHole([id]);
  });
}

// --- dizme penceresi
const arrayParams = $('#arrayDialog');
let arrayBefore,
  arrayType = 'order';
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
// Yol boyunca dizmede yol, tasarımdaki bir eskizin çizgisidir
let arrayPath = null;
const pathSketches = () =>
  S.doc.nodes.filter(d => d.type === 'sketch' && !d.hidden && sketchPlane(d) && findPath(d.sketch));
function openArray() {
  if (tool.active()) tool.close(true);
  if (S.previewing) return;
  if (!S.selected.size) return status('Önce dizilecek parçayı seç', 1);
  closeSuggestion();
  arrayBefore = { b: S.instant(), s: [...S.selected] };
  const b = T.unionBoxes(arrayBefore.s),
    w = b.getSize(V());
  DZ.order[1][2] = DZ.gridLines[2][2] = Math.ceil(w.x + 3);
  DZ.gridLines[3][2] = Math.ceil(w.y + 3);
  DZ.circle[1][2] = Math.ceil(Math.max(w.x, w.y) * 1.3 + 5);
  T.isOpen = false;
  lockArray(true);
  drawArray();
  arrayParams.show();
}
const lockArray = v => {
  S.previewing = v;
  for (const e of ['header', '#toolbar', '#sidebar', '#properties', '#bottom']) $(e).inert = v;
  $('#properties').style.visibility = v ? 'hidden' : '';
}; // önizleme sürerken belge başka yerden değişmesin, kaydedilmesin
function drawArray() {
  arrayParams.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('isOpen', b.dataset.t === arrayType));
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
  const b = T.unionBoxes(arrayBefore.s),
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
      push = g.o ? p0.clone().sub(T.unionBoxes(p.map(d => d.id)).getCenter(V())) : V();
    push.addScaledVector(N, -push.dot(N));
    if (g.o) {
      const u = T.unionBoxes(p.map(d => d.id));
      push.addScaledVector(
        N,
        p0.dot(N) - ['x', 'y', 'z'].reduce((t, j) => t + (N[j] > 0 ? u.min[j] : u.max[j]) * N[j], 0),
      );
    } // parça yolun düzlemine oturur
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
arrayParams.querySelectorAll('[data-t]').forEach(b => {
  b.onclick = () => {
    arrayType = b.dataset.t;
    drawArray();
  };
});
const closeArray = () => {
  arrayParams.close();
  T.isOpen = true;
  lockArray(false);
};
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

// --- araçlar: her araç bir kez tanımlanır; şerit, "Tüm araçlar", arama ve kısayol listesi buradan beslenir
const exists = () => S.doc.nodes.length,
  hasGroup = () => selections().some(d => d.type === 'group'),
  n_ = n => () => S.selected.size >= n;
const TOOL = {
  save: ['Kaydet', 'Ctrl+S', () => save(), exists, 'bulut hesap sakla'],
  copy: ['Kopyala', 'Ctrl+C', copyIt, n_(1), ''],
  paste: ['Yapıştır', 'Ctrl+V', paste, () => !!S.clipboard, ''],
  duplicatePart: ['Çoğalt', 'Ctrl+D', duplicatePart, n_(1), 'copy'],
  erase: ['Sil', 'Delete', erase, n_(1), 'kaldır'],
  back: ['Geri al', 'Ctrl+Z', () => S.back(), () => S.canUndo(), 'undo'],
  forward: ['Yinele', 'Ctrl+Y', () => S.forward(), () => S.canRedo(), 'redo'],
  drawing: ['Eskiz', 'E', () => startSketch(), () => true, 'çiz çizim 2b sketch'],
  loft: ['Geçiş', '', () => startSketch('loft'), () => true, 'loft kesitler arası koni kare daire birleştir'],
  sweep: ['Süpür', '', () => startSketch('sweep'), () => true, 'sweep süpürme yol boyunca kesit ray profil'],
  measure: ['Ölç', 'R', () => changeMode('measure'), () => true, 'ölçü mesafe uzunluk açı çap aralık cetvel'],
  fillet: ['Yuvarla', 'Y', v => tool.startUp('fillet', v), exists, 'kenar köşe radius fillet kavis', 1],
  chamfer: ['Pah', 'P', v => tool.startUp('chamfer', v), exists, 'kenar eğik chamfer', 1],
  pull: ['Çek', 'Q', () => tool.startUp('pull'), exists, 'yüz uzat kısalt extrude'],
  shell: ['İçini boşalt', 'K', v => tool.startUp('shell', v), exists, 'kabuk oyuk et kalınlığı shell', 1],
  taper: ['Eğim', '', v => tool.startUp('taper', v), exists, 'draft kalıp açısı yan yüz konik eğ', '°'],
  split: ['Böl', 'B', () => tool.startUp('split'), n_(1), 'kes ikiye pim'],
  ...Object.fromEntries(
    MODES.map(mode => [
      `mode-${mode.id}`,
      [`${mode.title} tasarla`, '', () => modes.open(mode.id), () => true, mode.search],
    ]),
  ),
  gear: [
    'Dişli',
    'G',
    gearOpen,
    () => true,
    'eş dişli ekle kavrama modül oran redüktör dizi diş sayısı eksen aralığı konik sonsuz vida kremayer helis gear',
  ],
  screw: [
    'Akıllı vida',
    'V',
    openScrew,
    exists,
    'cıvata somun metrik m3 m4 m5 havşa imbus alyan yuva delik bağlantı pirinç insert',
  ],
  hole: ['Delik aç', 'O', openHole, n_(1), 'kes çıkar oy boşluk'],
  combine: ['Birleştir', 'Ctrl+G', () => combine(), n_(2), 'grup topla'],
  intersection: ['Kesiştir', 'Ctrl+I', () => combine('intersection'), n_(2), 'shared'],
  solve: ['Çöz', 'Ctrl+Shift+G', () => solve(), hasGroup, 'ayır grup'],
  cutter: ['Katı / kesici', 'H', holeShort, n_(1), 'delik yap'],
  align: ['Hizala', 'L', () => changeMode('align'), n_(2), 'centred'],
  mirrorPart: ['Aynala', 'M', () => changeMode('mirrorPart'), n_(1), 'simetri ters'],
  array: ['Diz', '', openArray, n_(1), 'ızgara sıra daire tekrar'],
  surface: ['Yüzeye koy', 'C', () => palette.putOnSurface(), n_(1), 'oturt'],
  download: ['Tablaya', 'D', dropToPlate, n_(1), 'indir düşür'],
  layDown: ['Baskıya göre çevir', '', layDown, exists, 'yatır destek desteksiz çıkıntı yön duruş otomatik'],
  assembly: [
    'Montajla',
    '',
    openAssembly,
    () => S.doc.nodes.length > 1,
    'birleştir otomatik yerine oturt montaj assembly tak geçir set pompa kendiliğinden',
  ],
  distribute: [
    'Baskıya diz',
    '',
    () => {
      closeTemporary();
      closeSuggestion();
      assembly.distribute();
    },
    () => !!S.doc.assembly,
    'montajı dağıt sök tabla yerleştir ayır',
  ],
  motion: ['Hareket', '', openMotion, exists, 'dişli döndür çalıştır animasyon mekanizma motor simülasyon oynat'],
  collision: ['Çakışma', '', () => tool.collision(), () => exists() > 1, 'iç içe kontrol'],
  section2d: ['Kesit', '', () => viewSettings('section2d'), exists, 'içini gör'],
  overhang: ['Çıkıntı', '', () => viewSettings('overhang'), exists, 'destek overhang'],
};
const GROUPED = [
  ['Düzen', ['save', 'copy', 'paste', 'duplicatePart', 'array', 'erase']],
  ['Çizim', ['drawing', 'loft', 'sweep']],
  ['Biçim', ['fillet', 'chamfer', 'pull', 'taper', 'shell', 'split']],
  ['Birleşim', ['assembly', 'distribute', 'gear', 'screw', 'hole', 'combine', 'intersection', 'solve', 'cutter']],
  ['Yer', ['align', 'mirrorPart', 'surface', 'download', 'layDown']],
  ['Kontrol', ['measure', 'motion', 'section2d', 'collision', 'overhang']],
];
function toolButton(a, { plain, identity = true } = {}) {
  const [name, keyPress, is] = TOOL[a],
    b = document.createElement('button');
  if (identity) b.id = 'a-' + a;
  if (plain) {
    b.className = 'iconOnly';
    b.ariaLabel = name;
  }
  b.dataset.helper = a;
  b.dataset.name = `${name}|${keyPress}`;
  b.innerHTML = icon(a) + (plain ? '' : `<span>${name}</span>`);
  b.onclick = () => {
    $('#allToolsDialog').hidden = true;
    if (a !== 'screw') screw.close();
    if (a !== 'gear') gear.close();
    is();
  };
  return b;
}
for (const mode of MODES) {
  const button = Object.assign(document.createElement('button'), {
    id: `mode-${mode.id}`,
    title: mode.hint,
    onclick: () => modes.open(mode.id),
  });
  button.innerHTML = `${icon(mode.icon, 18)}<span>${mode.title}</span>`;
  $('#modes').append(button);
}
const lineA = () => document.createElement('hr');
$('#fixedTools').append(
  ...['copy', 'paste', 'duplicatePart', 'erase'].map(a => toolButton(a, { plain: 1 })),
  lineA(),
  ...['back', 'forward'].map(a => toolButton(a, { plain: 1 })),
  lineA(),
  toolButton('drawing'),
  toolButton('measure'),
  lineA(),
);
$('#allToolsDialog').append(
  ...GROUPED.map(([t, l]) => {
    const d = document.createElement('div');
    d.append(
      Object.assign(document.createElement('h2'), { textContent: t }),
      ...l.map(a => toolButton(a, { identity: false })),
    );
    return d;
  }),
);
let stripSignature = '';
function drawRod() {
  const n = S.selected.size,
    l = !exists()
      ? []
      : !n
        ? [
            'fillet',
            'chamfer',
            'pull',
            'shell',
            'screw',
            ...(S.doc.nodes.length > 1 ? ['', 'assembly'] : []),
            ...(S.doc.assembly ? ['distribute'] : []),
            ...(!S.doc.assembly && gear.any() ? ['gear'] : []),
            ...(motion.var() ? ['motion'] : []),
          ]
        : n === 1
          ? [
              ...(selections().some(gear.isGear)
                ? ['gear', '', 'fillet', 'chamfer', 'pull']
                : ['fillet', 'chamfer', 'pull', 'shell']),
              'hole',
              ...(hasGroup() ? ['solve'] : []),
              '',
              'mirrorPart',
              'array',
              'download',
            ]
          : [
              ...(n === 2 && selections().every(gear.isGear) ? ['gear', ''] : []),
              'assembly',
              'hole',
              'combine',
              'intersection',
              '',
              'align',
              'mirrorPart',
              'collision',
            ],
    im = l.join();
  if (im !== stripSignature) {
    stripSignature = im;
    $('#contextTools').replaceChildren(...l.map(a => (a ? toolButton(a) : lineA())));
  }
  const open = {
    align: T.mode === 'align',
    mirrorPart: T.mode === 'mirrorPart',
    measure: T.mode === 'measure',
    hole: T.mode === 'hole',
    section2d: G.setting.section2d,
    overhang: G.setting.overhang,
    surface: palette.putting(),
    screw: screw.isOpen(),
    gear: gear.isOpen(),
    motion: motion.isOpen(),
    assembly: assembly.isOpen(),
    [tool.active()]: true,
  };
  document.querySelectorAll('[data-helper]').forEach(b => {
    const a = b.dataset.helper;
    b.disabled = !TOOL[a][3]();
    b.classList.toggle('isOpen', !!open[a]);
    if (a === 'cutter')
      b.lastChild.textContent =
        n && selections().every(d => d.operation === 'hole') ? 'Katıya çevir' : 'Kesiciye çevir';
  });
}
document.querySelectorAll('[data-s]').forEach(b => {
  if (b.tagName === 'I') {
    b.innerHTML = icon(b.dataset.s, 22);
    return;
  }
  const t = [...b.childNodes].find(c => c.nodeType === 3 && c.textContent.trim());
  if (t) {
    const y = document.createElement('span');
    y.textContent = t.textContent;
    t.replaceWith(y);
  }
  b.insertAdjacentHTML('afterbegin', icon(b.dataset.s, 18));
});
// Sağ panelin iki sekmesi
function openSide(y) {
  document.querySelectorAll('.helpTab button').forEach(b => b.setAttribute('aria-selected', b.dataset.y === y));
  $('#leftPane').hidden = y !== 'add';
  $('#rightPane').hidden = y !== 'list';
}
document.querySelectorAll('.helpTab button').forEach(b => {
  b.onclick = () => openSide(b.dataset.y);
});
const opens = (d, p) => {
  $(d).setAttribute('aria-expanded', 'false');
  $(d).onclick = () => {
    const h = $(p).hidden;
    closeMenus();
    $(p).hidden = !h;
    $(d).setAttribute('aria-expanded', h);
  };
};
opens('#allToolsOpen', '#allToolsDialog');
opens('#printCheckOpen', '#printCheckPopover');

// --- paneller
const panel = setupPanel({
  S,
  K,
  COLORS,
  status,
  preference: preferenceValue,
  command: {
    askSimilar,
    screw: openScrew,
    layDown,
    goToOverhang,
    giveOverhang: p => G.drawOverhang(p),
    overhangOpen: () => G.setting.overhang,
    closeOverhang: () => viewSettings('overhang', false),
    makeHole,
    sketchOn,
    lock,
    solve,
    changeType,
  },
});
const palette = setupPalette({
  findFace: e => tool.face(e),
  sketchOnFace,
  S,
  G,
  K,
  T,
  status,
  add,
  createNode,
  step,
  suggestHole,
  sketchOn,
  finished: () => drawRod(),
  preference: preferenceValue,
});
screw = setupScrew({
  S,
  G,
  K,
  status,
  step,
  preference: preferenceValue,
  newId,
  finished: () => drawRod(),
  busy: () => !!tool.active(),
});
gear = gearPanel({
  S,
  G,
  K,
  T,
  status: status,
  suggest: (m, d, is) => suggest(m, d, is, true),
  makeNode: (type, extra, list) => B.createNode(list, type, extra),
  makeGroup: (l, name, list) => B.makeGroup(list, l, { name: B.uniqueName(list, name) }),
  addPart: add,
  play: openMotion,
  done: () => {
    drawRod();
    hint();
  },
  busy: () => !!tool.active() || S.previewing || !!live?.isWatching(),
  watching: () => !!live?.isWatching(),
});
function gearOpen() {
  if (tool.active()) tool.close(true);
  if (tool.active() || S.previewing) return;
  palette.release();
  screw.close();
  if (T.mode !== 'normal') T.mode = 'normal';
  closeSuggestion();
  gear.open();
}
function openMotion() {
  gear.close();
  if (tool.active()) tool.close(true);
  if (tool.active()) return;
  palette.release();
  closeSuggestion();
  motion.open();
  if (motion.isOpen()) hint();
}
function openAssembly() {
  gear.close();
  if (tool.active()) tool.close(true);
  if (tool.active()) return;
  palette.release();
  motion.close();
  if (T.mode !== 'normal') T.mode = 'normal';
  closeSuggestion();
  assembly.open();
}
function openScrew() {
  gear.close();
  if (tool.active()) tool.close(true);
  if (tool.active() || S.previewing) return;
  palette.release();
  if (T.mode !== 'normal') T.mode = 'normal';
  closeSuggestion();
  screw.open();
}
motion = setupMotion({ S, G, K, T, locked: v => lockArray(v || !!live?.isWatching()), status });
assembly = setupAssembly({
  S,
  G,
  K,
  T,
  locked: v => lockArray(v || !!live?.isWatching()),
  status,
  finished: remaining => {
    look(null, 1);
    const m = remaining ? `Parçalar birleşti, ${remaining} parça olduğu yerde kaldı.` : 'Parçalar birleşti.';
    drawRod();
    if (motion.var()) suggest(m, 'Çalıştır', openMotion);
    else status(m + ' Basmadan önce: Baskıya diz');
  },
});
const tool = setupTools({ sketchOnFace, S, G, K, T, status, step, finished: () => drawRod(), withNewIds, uniqueName });
const account = setupAccount({
  status,
  async beforeExit() {
    await gallery.now();
    try {
      await cloud.immediately();
    } catch {
      throw new Error('son değişiklik hesabına kaydedilemedi, bağlantını denetle');
    }
    cloud.halt();
  },
  erased: id => cloud.forget(id),
  entered: () => tapHole.first(),
  changed(k) {
    if (!k) cloud.halt();
    else cloud.delayed().catch(() => {});
    gallery.refreshAll();
  },
});
const cloud = setupCloud({
  storage,
  api: account.api,
  account: account.who,
  moved: (...a) => gallery.moved(...a),
  news(n, m, id, z) {
    if (n === 'gitti') gallery.cloudRecord(id, z, 'Hesabına kaydedildi');
    else if (n === 'silinmis')
      status(`${m} hesabından silinmiş. Bu bilgisayardaki hali duruyor, istersen Tasarımlarım'dan yeniden ekle`, 1);
    else if (n === 'collision')
      status(`${m} başka bir cihazda da değişmiş. İki hali de duruyor: buradaki "(bu bilgisayar)" adıyla ayrıldı`, 1);
    else if (n === 'fail') {
      gallery.cloudRecord(id, null, 'Yalnız burada kayıtlı');
      status(`Hesabına kaydedilemedi: ${m}. Bu bilgisayarda kayıtlı`, 1);
    }
  },
});
addEventListener('online', () => {
  cloud.delayed().catch(() => {});
});
// Modes such as the drone designer cover the CAD screen. Their data lives beside the document, outside its undo history.
modes = createModeHost({
  save: () => gallery.store(),
  status: status,
  theme: () => (rootTheme.dataset.theme === 'dark' ? 'dark' : 'light'),
  beforeOpen() {
    if (S.previewing || live?.isWatching()) {
      status('Önce açık olan işi bitir', 1);
      return false;
    }
    closeTemporary();
    closeMenus();
    return true;
  },
  suggestName(name) {
    if (S.doc.name === 'Adsız tasarım') $('#documentName').value = S.doc.name = name;
  },
  changed() {
    $('#welcome').hidden = !!S.doc.nodes.length || modes?.isOpen();
  },
  addSolids({ name, solids }) {
    const nodes = solidsToNodes(solids, {
      makeNode: createNode,
      makeGroup: makeGroup,
      registerMesh({ positions, indices }) {
        const id = 'mesh' + newId();
        K.meshes.set(id, { v: Float32Array.from(positions), u: Uint32Array.from(indices) });
        return id;
      },
    });
    const node = nodes.length === 1 ? nodes[0] : makeGroup(nodes);
    node.name = uniqueName(name);
    freeSpot(node, { size: K.size(K.single(node, S.doc.vars).m) });
    S.modify(() => {
      S.doc.nodes.push(node);
      S.selected = new Set([node.id]);
    });
    G.look('iso', boxOfAll(), 0);
  },
});
const gallery = setupGallery({
  modes,
  closeTemporary,
  validate,
  S,
  K,
  G,
  status,
  load,
  boxOfAll,
  preference: preferenceValue,
  cloud,
  signedIn: account.who,
  community: {
    isOpen: account.community,
    ...setupCommunity({ api: account.api, status, preference: preferenceValue, open: b => gallery.fresh(b) }),
  },
});
S.listenTo(plain => {
  drawRod();
  panel.draw(plain);
  if (!plain) gallery.store();
  if (G.setting.section2d) sectionPosition();
});

// --- tuval etkileşimi
const canvas = $('#canvas'),
  selectBox = $('#selectBox');
let rightPress = null,
  above = null;
canvas.addEventListener(
  'pointerdown',
  e => {
    canvas.focus({ preventScroll: true });
    closeMenus();
    if (e.button === 2) {
      rightPress = [e.clientX, e.clientY];
      return;
    }
    if (e.button) return;
    if (motion.isOpen()) return motion.clickOn(G.hitTest(e));
    if (S.previewing) return;
    if (screw.isOpen()) return screw.clickOn(e);
    if (palette.clickOn(e)) {
      G.orb.enabled = false;
      return;
    }
    if (gear.isOpen()) {
      if (gear.click(e)) G.orb.enabled = false;
      return;
    }
    if (tool.active()) {
      if (tool.head(e)) G.orb.enabled = false;
      return;
    }
    if (T.mode === 'measure') {
      measurement.clickOn(e);
      return;
    }
    const v = G.hitTest(e);
    if (T.mode === 'hole') {
      G.orb.enabled = false;
      chooseHole(v);
      return;
    }
    if (e.pointerType === 'touch' && !v) return;
    if (T.mode === 'align' && v && S.selected.has(v.id)) return T.anchor(v.id);
    if (T.mode !== 'normal') {
      T.mode = 'normal';
      drawRod();
      if (!v) return;
    }
    if (v) {
      G.orb.enabled = false;
      const poly = e.shiftKey || e.ctrlKey || e.metaKey;
      if (poly) return S.options(v.id, true);
      if (!S.selected.has(v.id)) S.options(v.id);
      T.startBody(e, v);
      return;
    }
    // boşluk: kutu seçimi
    const r = canvas.getBoundingClientRect(),
      a = [e.clientX - r.left, e.clientY - r.top],
      once = e.shiftKey ? [...S.selected] : [];
    let drawn = false;
    const h = m => {
      const b = [m.clientX - r.left, m.clientY - r.top];
      if (!drawn && Math.hypot(b[0] - a[0], b[1] - a[1]) < 5) return;
      drawn = true;
      selectBox.hidden = false;
      Object.assign(selectBox.style, {
        left: Math.min(a[0], b[0]) + 'px',
        top: Math.min(a[1], b[1]) + 'px',
        width: Math.abs(a[0] - b[0]) + 'px',
        height: Math.abs(a[1] - b[1]) + 'px',
      });
      selectBox.b = b;
    };
    const u = () => {
      removeEventListener('pointermove', h);
      removeEventListener('pointerup', u);
      removeEventListener('pointercancel', u);
      selectBox.hidden = true;
      if (!drawn) {
        if (S.selected.size && !e.shiftKey) S.options(null);
        return;
      }
      const b = selectBox.b,
        x0 = Math.min(a[0], b[0]),
        x1 = Math.max(a[0], b[0]),
        y0 = Math.min(a[1], b[1]),
        y1 = Math.max(a[1], b[1]);
      const l = S.doc.nodes.filter(d => {
        const s = S.last.get(d.id);
        if (d.hidden || !s?.size) return false;
        const { min: p, max: q } = s.size.box,
          k = [];
        for (let i = 0; i < 8; i++)
          k.push(G.projection(V(i & 1 ? q[0] : p[0], i & 2 ? q[1] : p[1], i & 4 ? q[2] : p[2])));
        const X = k.map(o => o[0]),
          Y = k.map(o => o[1]);
        return Math.min(...X) < x1 && Math.max(...X) > x0 && Math.min(...Y) < y1 && Math.max(...Y) > y0;
      });
      S.selected = new Set([...once, ...l.map(d => d.id)]);
      S.draw();
      hint();
      for (const f of listener) f(true);
    };
    addEventListener('pointermove', h);
    addEventListener('pointerup', u);
    addEventListener('pointercancel', u);
  },
  true,
);
G.orb.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
addEventListener('pointerup', () => {
  G.orb.enabled = true;
});
addEventListener('pointercancel', () => {
  G.orb.enabled = true;
});
canvas.addEventListener('pointermove', e => {
  if (screw.isOpen()) {
    if (!e.buttons) screw.walk(e);
    return;
  }
  palette.walk(e);
  if (gear.isOpen()) {
    if (!e.buttons) gear.hover(e);
    return;
  }
  if (T.mode === 'measure') {
    canvas.style.cursor = 'crosshair';
    if (!e.buttons) measurement.walk(e);
    return;
  }
  if (tool.active()) {
    if (!e.buttons) tool.walk(e);
    return;
  }
  if (e.buttons || T.lasts) return;
  const v = G.hitTest(e)?.id || null;
  if (v !== above) {
    above = v;
    canvas.style.cursor =
      T.mode === 'measure' || T.mode === 'hole' || palette.putting() ? 'crosshair' : v ? 'move' : '';
  }
});
canvas.addEventListener('dblclick', e => {
  if (screw.isOpen() || gear.isOpen()) return;
  const v = G.hitTest(e);
  if (v && T.mode === 'normal') {
    S.options(v.id);
    look();
  }
});
canvas.addEventListener('contextmenu', e => {
  e.preventDefault();
  if (S.previewing) return;
  if (rightPress && Math.hypot(e.clientX - rightPress[0], e.clientY - rightPress[1]) > 5) return;
  const v = G.hitTest(e);
  if (v && !S.selected.has(v.id)) S.options(v.id);
  contextMenu(e.clientX, e.clientY, !!v);
});
const closeMenus = () => {
  document.querySelectorAll('.menu,.popover').forEach(m => {
    m.hidden = true;
  });
  document
    .querySelectorAll('[aria-haspopup][aria-expanded=true]')
    .forEach(b => b.setAttribute('aria-expanded', 'false'));
};
addEventListener('pointerdown', e => {
  if (!e.target.closest('.menu,.popover,[aria-haspopup]')) closeMenus();
});
function menu(m, l) {
  m.replaceChildren(
    ...l.map(q => {
      if (!q) return document.createElement('hr');
      const b = document.createElement('button');
      b.innerHTML = `<span>${q[0]}</span>${q[2] ? `<small>${q[2]}</small>` : ''}`;
      b.disabled = q[3] === false;
      b.onclick = () => {
        m.hidden = true;
        q[1]();
      };
      return b;
    }),
  );
  m.hidden = false;
}
function contextMenu(x, y, var_) {
  const m = $('#contextMenu'),
    l = selections();
  menu(
    m,
    var_
      ? [
          ['Çoğalt', duplicatePart, 'Ctrl+D'],
          ['Kopyala', copyIt, 'Ctrl+C'],
          [l.every(d => d.operation === 'hole') ? 'Katıya çevir' : 'Kesiciye çevir', () => makeHole(), 'H'],
          ['Delik aç', openHole, 'O'],
          null,
          ['Birleştir', () => combine(), 'Ctrl+G', l.length > 1],
          ['Çöz', solve, 'Ctrl+Shift+G', l.some(d => d.type === 'group')],
          ['Hizala', () => changeMode('align'), 'L', l.length > 1],
          null,
          ['Tablaya indir', dropToPlate, 'D'],
          ['Yüzeye koy', () => palette.putOnSurface(), 'C'],
          ['Diz', openArray],
          null,
          [l.every(d => d.locked) ? 'Kilidi aç' : 'Kilitle', lock, 'Ctrl+L'],
          ['Gizle', hide, 'Ctrl+H'],
          ['Sil', erase, 'Delete'],
        ]
      : [
          ['Yapıştır', paste, 'Ctrl+V', !!S.clipboard],
          ['Tümünü seç', wholeAll, 'Ctrl+A'],
          ['Gizlenenleri göster', showAll, 'Ctrl+Shift+H', S.doc.nodes.some(d => d.hidden)],
          null,
          ['Sığdır', () => G.look(null, boxOfAll()), 'F'],
        ],
  );
  m.style.left = Math.min(x, innerWidth - 230) + 'px';
  m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + 'px';
}
// Yazılmakta olan ölçü önce işlenir, sonra kaydedilir. Pencere ya da alet açıkken belge yarımdır.
function save() {
  const a = document.activeElement;
  if (a?.matches?.('input,textarea') && !a.closest('dialog')) a.blur();
  if (document.querySelector('#sketchDialog[open]')) return status('Önce eskizi bitir, sonra kaydet', 1);
  if (S.previewing || tool.active()) return status('Önce açık aracı uygula ya da kapat, sonra kaydet', 1);
  if (!document.querySelector('dialog[open]')) gallery.save();
}
const wholeAll = () => {
  S.selected = new Set(S.doc.nodes.filter(d => !d.hidden).map(d => d.id));
  S.draw();
  hint();
  for (const f of listener) f(true);
};
// Yakalama aşamasında: ölçü alanları ve eskiz tuşları kendinde tutar, tarayıcının "sayfayı kaydet" penceresi hiç açılmasın
addEventListener(
  'keydown',
  e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) save();
    }
  },
  true,
);
addEventListener('keydown', e => {
  const c = e.ctrlKey || e.metaKey,
    t = e.key.toLowerCase();
  if (c && t === 'k' && !S.previewing && !document.querySelector('dialog[open]:not(#searchDialog)')) {
    e.preventDefault();
    return command.open();
  }
  if (S.previewing || modes.isOpen() || e.target.closest?.('input,select,textarea,dialog[open]')) return;
  const a = (step() || 0.1) * (e.shiftKey ? 10 : 1);
  if ((screw.isOpen() && t.length === 1 && !c && !'vf+-'.includes(t)) || (c && t === 'v')) screw.close();
  if ((gear.isOpen() && t.length === 1 && !c && !'gf+-?'.includes(t)) || (c && t === 'v')) gear.close();
  if (t.startsWith('arrow')) {
    if (!S.selected.size) return;
    e.preventDefault();
    if (c) return t === 'arrowup' ? playIt(0, 0, a) : t === 'arrowdown' ? playIt(0, 0, -a) : 0;
    const y = arrowDirection(t);
    return playIt(y[0] * a, y[1] * a, 0);
  }
  const k = c
    ? {
        z: () => (e.shiftKey ? S.forward() : S.back()),
        y: S.forward,
        g: () => (e.shiftKey ? solve() : combine()),
        i: () => combine('intersection'),
        d: duplicatePart,
        c: copyIt,
        v: paste,
        x: () => {
          copyIt();
          erase();
        },
        a: wholeAll,
        l: lock,
        h: () => (e.shiftKey ? showAll() : hide()),
      }[t]
    : {
        delete: erase,
        backspace: erase,
        h: () => makeHole(),
        o: openHole,
        v: openScrew,
        g: gearOpen,
        s: () => makeHole(false),
        d: dropToPlate,
        l: () => changeMode('align'),
        m: () => changeMode('mirrorPart'),
        c: () => palette.putOnSurface(),
        r: () => changeMode('measure'),
        e: () => startSketch(),
        f: () => look(),
        '+': () => G.scaleBy(0.8),
        '-': () => G.scaleBy(1.25),
        '?': help,
        y: () => tool.startUp('fillet'),
        p: () => tool.startUp('chamfer'),
        q: () => tool.startUp('pull'),
        k: () => tool.startUp('shell'),
        b: () => tool.startUp('split'),
        enter: () => tool.active() && tool.close(true),
        escape: () => {
          tool.clearCollision();
          if (screw.isOpen()) screw.close();
          else if (gear.isOpen()) gear.close();
          else if (tool.active()) tool.close(false);
          else if (palette.putting()) palette.release();
          else if (T.mode !== 'normal') changeMode('normal');
          else S.options(null);
        },
      }[t];
  if (k) {
    e.preventDefault();
    k();
  }
});

// --- dosyalar
const fileName = () =>
  S.doc.name
    .trim()
    .replace(/[ıİşŞğĞüÜöÖçÇ]/g, c => 'iIsSgGuUoOcC'['ıİşŞğĞüÜöÖçÇ'.indexOf(c)])
    .replace(/[^\w. -]/g, '')
    .replace(/\s+/g, '-') || 'design';
function download(v, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([v])), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function outward(t, only) {
  if (t === 'ors') {
    download(
      JSON.stringify(toStored({ version: 2, ...S.doc, ...modes.toDocument(), mesh: usedMeshes(S.doc.nodes) })),
      fileName() + '.ors',
    );
    return status(`${fileName()}.ors indirildi`);
  }
  if (t === 'png') {
    const s = S.selected;
    S.selected = new Set();
    S.draw();
    G.rn.render(G.scene, G.cam);
    G.rn.domElement.toBlob(b => {
      download(b, fileName() + '.png');
      S.selected = s;
      S.draw();
    });
    return;
  }
  if (S.fail) return status('İndirilmedi. Önce değişken hatasını düzelt: ' + S.fail, 1);
  const candidate = S.doc.nodes.filter(d => !d.hidden && (!only || S.selected.has(d.id))),
    broken = candidate.find(d => S.last.get(d.id)?.fail);
  if (broken) return status(`İndirilmedi. Önce düzelt: ${broken.name}, ${S.last.get(broken.id).fail}`, 1);
  const solid = candidate.filter(d => d.operation !== 'hole'),
    output = new Map();
  let mt = 0;
  for (const d of solid) {
    const m = S.output(d);
    if (m) output.set(d.id, m);
    if (m !== S.last.get(d.id).m) mt++;
  }
  const l = solid.filter(d => output.has(d.id));
  if (!l.length)
    return status(
      mt
        ? only
          ? 'Seçili parça satın alınır, çıktıya girmez. Yine de basacaksan sağ panelde "Çıktıya girmesin" işaretini kaldır'
          : 'Tasarımda yalnız satın alınan parçalar var, basılacak parça yok'
        : 'İndirilecek katı parça yok',
      1,
    );
  const empty = candidate.length - solid.length;
  if (t === '3mf')
    download(threeMf(l.map(d => ({ name: d.name, color: d.color, ...K.mesh(output.get(d.id)) }))), fileName() + '.3mf');
  else {
    const { m, erase: s } = K.union(l.map(d => output.get(d.id)));
    download((t === 'stl' ? stl : obj)(K.mesh(m)), `${fileName()}.${t}`);
    if (s) m.delete();
  }
  status(
    `${fileName()}.${t} indirildi` +
      (mt ? '. Satın alınan parçalar (vida, yay gibi) çıktıya girmedi' : '') +
      (empty ? `. ${empty} açılmamış delik çıktıya girmedi` : '') +
      (S.doc.assembly && !only ? '. Parçalar birleşik duruyor: basmak için önce Baskıya diz' : ''),
    !!empty || (!!S.doc.assembly && !only),
  );
}
$('#exportOpen').onclick = () => {
  const m = $('#exportMenu');
  if (!m.hidden) {
    m.hidden = true;
    return;
  }
  const n = S.selected.size;
  menu(m, [
    ['STL <em>her dilimleyicide açılır</em>', () => outward('stl')],
    ['3MF <em>parçalar ayrı ve renkli</em>', () => outward('3mf')],
    ['OBJ', () => outward('obj')],
    ['Yalnız seçiliyi STL olarak', () => outward('stl', true), '', n > 0],
    null,
    ['Örs dosyası <em>sonra düzenlemek için</em>', () => outward('ors')],
    ['Resim (PNG)', () => outward('png')],
  ]);
};
$('#importButton').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const l = [...e.target.files];
  e.target.value = '';
  for (const f of l) await receiveFile(f);
};
async function receiveFile(f) {
  if (S.previewing) return status('Önce açık olan işi bitir', 1);
  if (tool.active()) tool.close(true);
  const u = f.name.split('.').pop().toLowerCase(),
    name = f.name.replace(/\.[^.]+$/, '').slice(0, 40);
  if (f.size > 80e6) return status('Dosya 80 MB sınırını aşıyor', 1);
  status(`${f.name} açılıyor`);
  try {
    if (u === 'ors' || u === 'json') {
      await gallery.fresh(fromStored(JSON.parse(await f.text())));
      return;
    }
    if (u === 'svg') {
      const c = K.infill(await importFile.readSvg(await f.text()));
      if (!c.length) throw new Error('SVG içinde dolu alan yok');
      add('drawing', { drawing: c, p: { h: 3 }, name });
      return status(`${f.name} 50 mm genişlikte eklendi`);
    }
    const l =
      u === 'stl'
        ? [importFile.stlOku(await f.arrayBuffer())]
        : u === 'obj'
          ? [importFile.objOku(await f.text())]
          : u === '3mf'
            ? importFile.readThreeMf(await f.arrayBuffer())
            : null;
    if (!l) throw new Error('Bu dosya türü desteklenmiyor. STL, OBJ, 3MF, SVG ya da .ors seç');
    const hz = importFile.sitAll(l),
      nodes = [];
    for (const a of hz) {
      const no = 'mesh' + newId();
      K.meshes.set(no, a);
      try {
        K.single({ type: 'mesh', mesh: no });
      } catch (h) {
        K.meshes.delete(no);
        throw h;
      }
      nodes.push(createNode('mesh', { mesh: no, name: a.name || name, position: a.position }));
    }
    if (hz.length === 1) {
      add('mesh', { mesh: nodes[0].mesh, name: l[0].name || name });
    } else {
      S.modify(() => {
        S.doc.nodes.push(...nodes);
        S.selected = new Set(nodes.map(d => d.id));
      });
      G.look(null, boxOfAll());
    }
    status(`${f.name} eklendi`);
  } catch (h) {
    status(`${f.name} açılamadı: ${h.message}`, 1);
  }
}
addEventListener('dragover', e => {
  if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
});
addEventListener('drop', async e => {
  if (!e.dataTransfer?.files.length) return;
  e.preventDefault();
  for (const f of e.dataTransfer.files) await receiveFile(f);
});

function closeTemporary() {
  motion.close();
  assembly.close();
  screw.close();
  gear.close();
  if (tool.active()) tool.close(false);
  tool.clearCollision();
  palette.release();
  if (S.previewing && arrayParams.open) $('#arrayCancel').click();
  if (T.mode !== 'normal') T.mode = 'normal';
}
function load(b) {
  const {
    doc: { modes: modeData, ...doc },
    mesh,
  } = validate(b);
  closeTemporary();
  modes.load(modeData);
  for (const [k, a] of mesh) K.meshes.set(k, a);
  S.doc = doc;
  S.selected = new Set();
  S.lastDuplicate = null;
  S.clearHistory();
  const lug = new Set([...Object.keys(usedMeshes(doc.nodes)), ...Object.keys(usedMeshes(S.clipboard || []))]);
  for (const k of [...K.meshes.keys()]) if (!lug.has(k)) K.meshes.delete(k);
  $('#documentName').value = doc.name;
  S.refresh();
  G.look('iso', boxOfAll(), 0);
}
const name = $('#documentName');
name.onkeydown = e => {
  e.stopPropagation();
  if (e.key === 'Enter') name.blur();
};
name.onchange = () =>
  S.modify(() => {
    S.doc.name = name.value.trim() || 'Adsız tasarım';
    name.value = S.doc.name;
  });
$('#designs').onclick = $('#main').onclick = e => {
  e.preventDefault();
  gallery.open('mine');
};
$('#projectsOpen').onclick = () => gallery.open('ready');
$('#addVariable').onclick = () => {
  let n = 1;
  while (S.doc.vars.some(d => d.name === 'size' + n)) n++;
  S.modify(() => S.doc.vars.push({ name: 'size' + n, expression: '20' }));
};
document.querySelectorAll('[data-close]').forEach(b => {
  b.onclick = () => b.closest('dialog').close();
});
const openLook = {
  mouse: [
    ['Shift + tık', 'Seçime ekle, çıkar'],
    ['Boşlukta sürükle', 'Kutu içindekileri seç'],
    ['Sağ tuşla sürükle', 'Görünümü çevir'],
    ['Orta tuşla sürükle', 'Görünümü kaydır'],
    ['Tekerlek', 'Yaklaş, uzaklaş'],
    ['Ok tuşları', 'Adım kadar taşı. Shift: 10 kat. Ctrl: yukarı, aşağı'],
  ],
  keyPress: [
    ['Ctrl+K', 'Ara'],
    ['Ctrl+L', 'Kilitle'],
    ['Ctrl+H', 'Gizle'],
    ['Ctrl+A', 'Tümünü seç'],
    ['Ctrl+S', 'Kaydet'],
    ['F', 'Seçime yaklaş'],
    ['Esc', 'Vazgeç, seçimi bırak'],
  ],
};
const tapHole = setupHelp({
    shortcuts: [
      ...openLook.mouse,
      ...openLook.keyPress,
      ...Object.values(TOOL)
        .filter(a => a[1])
        .map(a => [a[1], a[0]]),
    ],
    preference: preferenceValue,
  }),
  help = () => tapHole.open();
$('#helpOpen').onclick = help;
const command = setupCommands({
  toolList: () =>
    Object.entries(TOOL).map(([id, a]) => ({ id, name: a[0], search: `${a[4]} ${DESCRIPTION[id] || ''}`, size: a[5] })),
  parts: PARTS,
  ready: PRESETS,
  topics: TOPICS,
  isOpen: id => !!TOOL[id][3](),
  runIt: (id, v) => (TOOL[id][3]() ? TOOL[id][2](v) : status('Önce bir parça seç', 1)),
  add: (t, p) => add(t, p && Object.keys(p).length ? { p } : {}),
  openTopic: tapHole.open,
  dragTo: (e, t, p, close) => palette.startPalette(e, t, p, close),
});
$('#searchOpen').onclick = () => command.open();
$('#openFromFile').onclick = () => $('#file').click();

await gallery.startUp();
if (!(await account.startUp()) && !liveKey()) tapHole.first();
if (!liveKey() && !S.doc.nodes.length) modes.openOnly();
live = setupLive({
  S,
  G,
  K,
  T,
  locked: lockArray,
  status,
  gallery,
  motion,
  palette,
  validate,
  boxOfAll,
  busy: () =>
    tool.active() ||
    S.previewing ||
    screw.isOpen() ||
    gear.isOpen() ||
    modes.isOpen() ||
    !!document.querySelector('dialog[open]'),
});
window.ors = {
  modes,
  tool,
  live,
  motion,
  assembly,
  screw,
  gear,
  tapHole,
  command,
  setTheme,
  openHole,
  S,
  G,
  T,
  K,
  orb: G.orb,
  cam: G.cam,
  add,
  combine,
  solve,
  load,
  look,
  outward,
  options: S.options,
  modify: S.modify,
  refresh: S.refresh,
  receiveFile,
  get doc() {
    return S.doc;
  },
  last: S.last,
  selected: () => S.selected,
};
