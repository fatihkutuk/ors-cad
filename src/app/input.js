// Mouse on the canvas and keyboard shortcuts.
import { V, THREE } from '../viewport/scene.js';
import { closeMenus, contextMenu } from './menus.js';
import { S, notify } from './state.js';
import { chooseHole, makeHole, openHole } from './holes.js';
import { drawToolbar } from './toolbar.js';
import { hint } from './status.js';
import { look, step } from './view.js';
import { save } from './files.js';
import {
  nudge,
  arrowDirection,
  solve,
  combine,
  duplicatePart,
  copyIt,
  paste,
  erase,
  selectAll,
  lock,
  showAll,
  hide,
  changeMode,
} from './actions.js';
import { openScrew, openGear } from './panels.js';
import { dropToPlate } from './placement.js';
import { startSketch } from './sketchBridge.js';
import { openHelp } from './help.js';
import { $, app } from './context.js';

// Dragging on empty space selects everything inside the box
function startBoxSelect(e) {
  const { G } = app,
    canvas = $('#canvas'),
    selectBox = $('#selectBox');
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
    notify(true);
  };
  addEventListener('pointermove', h);
  addEventListener('pointerup', u);
  addEventListener('pointercancel', u);
}

export function setupPointer() {
  const { G, T } = app;
  const canvas = $('#canvas');
  let rightPress = null;
  let above = null;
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
      if (app.motion.isOpen()) return app.motion.clickOn(G.hitTest(e));
      if (S.previewing) return;
      if (app.screw.isOpen()) return app.screw.clickOn(e);
      if (app.palette.clickOn(e)) {
        G.orb.enabled = false;
        return;
      }
      if (app.gear.isOpen()) {
        if (app.gear.click(e)) G.orb.enabled = false;
        return;
      }
      if (app.tool.active()) {
        if (app.tool.head(e)) G.orb.enabled = false;
        return;
      }
      if (T.mode === 'measure') {
        app.measurement.clickOn(e);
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
        drawToolbar();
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
      startBoxSelect(e);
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
    if (app.screw.isOpen()) {
      if (!e.buttons) app.screw.walk(e);
      return;
    }
    app.palette.walk(e);
    if (app.gear.isOpen()) {
      if (!e.buttons) app.gear.hover(e);
      return;
    }
    if (T.mode === 'measure') {
      canvas.style.cursor = 'crosshair';
      if (!e.buttons) app.measurement.walk(e);
      return;
    }
    if (app.tool.active()) {
      if (!e.buttons) app.tool.walk(e);
      return;
    }
    if (e.buttons || T.lasts) return;
    const v = G.hitTest(e)?.id || null;
    if (v !== above) {
      above = v;
      canvas.style.cursor =
        T.mode === 'measure' || T.mode === 'hole' || app.palette.putting() ? 'crosshair' : v ? 'move' : '';
    }
  });
  canvas.addEventListener('dblclick', e => {
    if (app.screw.isOpen() || app.gear.isOpen()) return;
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
}

export function setupKeyboard() {
  const { G, T } = app;
  // In the capture phase, because value fields and the sketch keep keys to themselves:
  // the browser's "save page" window must never open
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
      return app.commands.open();
    }
    if (S.previewing || app.modes.isOpen() || e.target.closest?.('input,select,textarea,dialog[open]')) return;
    const a = (step() || 0.1) * (e.shiftKey ? 10 : 1);
    if ((app.screw.isOpen() && t.length === 1 && !c && !'vf+-'.includes(t)) || (c && t === 'v')) app.screw.close();
    if ((app.gear.isOpen() && t.length === 1 && !c && !'gf+-?'.includes(t)) || (c && t === 'v')) app.gear.close();
    if (t.startsWith('arrow')) {
      if (!S.selected.size) return;
      e.preventDefault();
      if (c) return t === 'arrowup' ? nudge(0, 0, a) : t === 'arrowdown' ? nudge(0, 0, -a) : 0;
      const y = arrowDirection(t);
      return nudge(y[0] * a, y[1] * a, 0);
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
          a: selectAll,
          l: lock,
          h: () => (e.shiftKey ? showAll() : hide()),
        }[t]
      : {
          delete: erase,
          backspace: erase,
          h: () => makeHole(),
          o: openHole,
          v: openScrew,
          g: openGear,
          s: () => makeHole(false),
          d: dropToPlate,
          l: () => changeMode('align'),
          m: () => changeMode('mirrorPart'),
          c: () => app.palette.putOnSurface(),
          r: () => changeMode('measure'),
          e: () => startSketch(),
          f: () => look(),
          '+': () => G.scaleBy(0.8),
          '-': () => G.scaleBy(1.25),
          '?': openHelp,
          y: () => app.tool.startUp('fillet'),
          p: () => app.tool.startUp('chamfer'),
          q: () => app.tool.startUp('pull'),
          k: () => app.tool.startUp('shell'),
          b: () => app.tool.startUp('split'),
          enter: () => app.tool.active() && app.tool.close(true),
          escape: () => {
            app.tool.clearCollision();
            if (app.screw.isOpen()) app.screw.close();
            else if (app.gear.isOpen()) app.gear.close();
            else if (app.tool.active()) app.tool.close(false);
            else if (app.palette.putting()) app.palette.release();
            else if (T.mode !== 'normal') changeMode('normal');
            else S.options(null);
          },
        }[t];
    if (k) {
      e.preventDefault();
      k();
    }
  });
}
