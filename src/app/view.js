// The viewport: plate, theme, camera moves, section and overhang display.
import { readPrinter, writeSize, printerDialog, storePrinter } from '../printing/printers.js';
import { preference } from '../core/preferences.js';
import { icon } from '../ui/icons.js';
import { V, THREE } from '../viewport/scene.js';
import { S, notify } from './state.js';
import { drawToolbar } from './toolbar.js';
import { status } from './status.js';
import { $, app } from './context.js';

export const step = () => +$('#stepSelect').value;

let printer;

const plateSettings = () => {
  app.G.setupPlate(printer.o[0], printer.o[1], printer.rounded);
  $('#plateOpen span').textContent = printer.name;
  $('#plateOpen small').textContent = writeSize(printer);
};

export function setTheme(t, write) {
  document.documentElement.dataset.theme = t;
  if (write) preference('theme', t);
  app.G.theme(t);
  app.modes?.refreshTheme();
  $('#themeOpen').innerHTML =
    icon(t === 'dark' ? 'sun' : 'leg', 16) + `<span>${t === 'dark' ? 'Açık' : 'Koyu'} tema</span>`;
}

export function boxOfAll(l) {
  const b = app.T.unionBoxes(l?.length ? l : S.doc.nodes.filter(d => !d.hidden).map(d => d.id));
  if (b.isEmpty()) b.set(V(-55, -55, 0), V(55, 55, 25));
  return b;
}

export const look = (g, duration) => app.G.look(g, boxOfAll([...S.selected]), duration);

export function makeVisible(b) {
  const k = [
      [b.min[0], b.min[1], 0],
      [b.max[0], b.max[1], b.max[2]],
    ].map(p => app.G.projection(V(...p))),
    w = $('#canvas').clientWidth,
    h = $('#canvas').clientHeight,
    right = $('#properties').hidden || w < 700 ? 20 : 296;
  if (k.some(([x, y]) => x < 20 || y < 20 || x > w - right || y > h - 20)) app.G.look(null, boxOfAll());
}

export const goToOverhang = k => {
  viewSettings('overhang', true);
  const b = new THREE.Box3(V(...k.min), V(...k.max)),
    y = app.G.cam.position.clone().sub(app.G.orb.target).setZ(0);
  if (y.length() < 1) y.set(0.55, -0.8, 0);
  y.normalize();
  b.expandByScalar(Math.max(6, b.getSize(V()).length() * 0.35));
  app.G.look([y.x, y.y, 0.32], b);
};

export const viewSettings = (k, b) => {
  app.G.setting[k] = b ?? !app.G.setting[k];
  $('#sectionBar').hidden = !app.G.setting.section2d;
  sectionPosition();
  S.draw();
  drawToolbar();
};

export const sectionPosition = () => {
  const b = boxOfAll();
  app.G.sectionD.constant = -(b.min.y + ((b.max.y - b.min.y) * $('#section2d').value) / 100);
  app.G.paint();
};

export function setupView() {
  const { G } = app;
  if (preference('step')) $('#stepSelect').value = preference('step');
  printer = readPrinter(preference('plate'));
  S.plate = () => Object.assign([...printer.o], { rounded: printer.rounded });
  plateSettings();
  const openPrinter = printerDialog({
    currentOne: () => printer,
    options: y => {
      printer = y;
      preference('plate', storePrinter(y));
      plateSettings();
      S.draw();
      notify();
      status(`Tabla: ${y.name}, ${writeSize(y)} mm`);
    },
  });
  $('#plateOpen').onclick = () => openPrinter();
  $('#stepSelect').onchange = e => preference('step', e.target.value);
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  $('#themeOpen').onclick = () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
    S.draw();
  };
  $('#section2d').oninput = sectionPosition;
}
