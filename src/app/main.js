// Start-up: loads the kernel and the fonts, creates everything in order, opens the last design.
import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { createKernel } from '../kernel/manifold.js';
import { loadFonts } from '../io/fonts.js';
import { setupScene } from '../viewport/scene.js';
import { setupHandles } from '../viewport/handles.js';
import { preference } from '../core/preferences.js';
import { setupMeasurement } from '../measurement/panel.js';
import { setupSketchEditor } from '../sketch/editor.js';
import { liveKey, setupLive } from '../integrations/live.js';
import { validate } from '../core/document.js';
import { S } from './state.js';
import { setupView, step, sectionPosition, boxOfAll } from './view.js';
import { status } from './status.js';
import { changeMode } from './actions.js';
import { isShared } from './holes.js';
import { setupToolbar, drawToolbar } from './toolbar.js';
import { setupPanels, lockEditing } from './panels.js';
import { setupViewCube } from './viewCube.js';
import { setupPattern } from './pattern.js';
import { setupServices } from './services.js';
import { setupPointer, setupKeyboard } from './input.js';
import { setupMenus } from './menus.js';
import { setupFiles } from './files.js';
import { setupHelpAndSearch } from './help.js';
import { exposeApi } from './publicApi.js';
import { app, $ } from './context.js';

// --- kernel and fonts
const wasm = await Module({ locateFile: () => wasmUrl });
wasm.setup();
app.K = createKernel(wasm);
await loadFonts(async name => {
  const r = await fetch(`./yazi/${name}.ttf`);
  if (!r.ok) throw new Error('Yazı tipi yüklenemedi');
  return r.arrayBuffer();
}).catch(e => console.error(e));

// --- everything on the page. The order matters: later parts use the earlier ones, and listeners run in this order.
app.G = setupScene($('#canvas'));
const { G, K } = app;
setupView();
const T = (app.T = setupHandles({
  S,
  G,
  K,
  layer: $('#handles'),
  step,
  status,
  preference,
  modeChanged: k => app.measurement.mode(k),
}));
app.measurement = setupMeasurement({
  S,
  G,
  T,
  status,
  step,
  finish: () => changeMode('normal'),
  shared: (a, b) => isShared(a, b),
});
setupViewCube();
app.openSketch = setupSketchEditor({ G });
setupPattern();
setupToolbar();
setupPanels();
setupServices();
S.listenTo(selectionOnly => {
  drawToolbar();
  app.panel.draw(selectionOnly);
  if (!selectionOnly) app.gallery.store();
  if (G.setting.section2d) sectionPosition();
});
setupPointer();
setupMenus();
setupKeyboard();
setupFiles();
setupHelpAndSearch();

// --- the last design, then live watching and the script interface
await app.gallery.startUp();
if (!(await app.account.startUp()) && !liveKey()) app.help.first();
if (!liveKey() && !S.doc.nodes.length) app.modes.openOnly();
app.live = setupLive({
  S,
  G,
  K,
  T,
  locked: lockEditing,
  status,
  gallery: app.gallery,
  motion: app.motion,
  palette: app.palette,
  validate,
  boxOfAll,
  busy: () =>
    app.tool.active() ||
    S.previewing ||
    app.screw.isOpen() ||
    app.gear.isOpen() ||
    app.modes.isOpen() ||
    !!document.querySelector('dialog[open]'),
});
exposeApi();
