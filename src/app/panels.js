// Creates the tool panels and opens or closes them: properties, palette, screw, gear, motion, assembly, edge and face tools.
import { setupPanel } from '../modes/cad/inspector.js';
import * as B from '../core/document.js';
import { COLORS, newId, withNewIds } from '../core/document.js';
import { preference } from '../core/preferences.js';
import { setupPalette } from '../modes/cad/palette.js';
import { setupScrew } from '../fasteners/panel.js';
import { gearPanel } from '../gears/panel.js';
import { setupMotion } from '../motion/panel.js';
import { setupAssembly } from '../assembly/panel.js';
import { setupTools } from '../modes/cad/tools.js';
import { S, createNode, uniqueName } from './state.js';
import { closeSuggestion, askSimilar, suggestHole, suggest } from './suggestions.js';
import { hint, status } from './status.js';
import { layDown } from './placement.js';
import { goToOverhang, viewSettings, step, look } from './view.js';
import { makeHole, changeType } from './holes.js';
import { sketchOn, sketchOnFace } from './sketchBridge.js';
import { lock, solve, add } from './actions.js';
import { drawToolbar } from './toolbar.js';
import { $, app } from './context.js';

// While a preview or live watching is on, the document must not be changed or saved from anywhere else
export const lockEditing = v => {
  S.previewing = v;
  for (const e of ['header', '#toolbar', '#sidebar', '#properties', '#bottom']) $(e).inert = v;
  $('#properties').style.visibility = v ? 'hidden' : '';
};

export function openGear() {
  if (app.tool.active()) app.tool.close(true);
  if (app.tool.active() || S.previewing) return;
  app.palette.release();
  app.screw.close();
  if (app.T.mode !== 'normal') app.T.mode = 'normal';
  closeSuggestion();
  app.gear.open();
}

export function openMotion() {
  app.gear.close();
  if (app.tool.active()) app.tool.close(true);
  if (app.tool.active()) return;
  app.palette.release();
  closeSuggestion();
  app.motion.open();
  if (app.motion.isOpen()) hint();
}

export function openAssembly() {
  app.gear.close();
  if (app.tool.active()) app.tool.close(true);
  if (app.tool.active()) return;
  app.palette.release();
  app.motion.close();
  if (app.T.mode !== 'normal') app.T.mode = 'normal';
  closeSuggestion();
  app.assembly.open();
}

export function openScrew() {
  app.gear.close();
  if (app.tool.active()) app.tool.close(true);
  if (app.tool.active() || S.previewing) return;
  app.palette.release();
  if (app.T.mode !== 'normal') app.T.mode = 'normal';
  closeSuggestion();
  app.screw.open();
}

export function closeTemporary() {
  app.motion.close();
  app.assembly.close();
  app.screw.close();
  app.gear.close();
  if (app.tool.active()) app.tool.close(false);
  app.tool.clearCollision();
  app.palette.release();
  if (S.previewing && $('#arrayDialog').open) $('#arrayCancel').click();
  if (app.T.mode !== 'normal') app.T.mode = 'normal';
}

export function setupPanels() {
  const { G, K, T } = app;
  app.panel = setupPanel({
    S,
    K,
    COLORS,
    status,
    preference,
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
  app.palette = setupPalette({
    findFace: e => app.tool.face(e),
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
    finished: () => drawToolbar(),
    preference,
  });
  app.screw = setupScrew({
    S,
    G,
    K,
    status,
    step,
    preference,
    newId,
    finished: () => drawToolbar(),
    busy: () => !!app.tool.active(),
  });
  app.gear = gearPanel({
    S,
    G,
    K,
    T,
    status,
    suggest: (m, d, is) => suggest(m, d, is, true),
    makeNode: (type, extra, list) => B.createNode(list, type, extra),
    makeGroup: (l, name, list) => B.makeGroup(list, l, { name: B.uniqueName(list, name) }),
    addPart: add,
    play: openMotion,
    done: () => {
      drawToolbar();
      hint();
    },
    busy: () => !!app.tool.active() || S.previewing || !!app.live?.isWatching(),
    watching: () => !!app.live?.isWatching(),
  });
  app.motion = setupMotion({ S, G, K, T, locked: v => lockEditing(v || !!app.live?.isWatching()), status });
  app.assembly = setupAssembly({
    S,
    G,
    K,
    T,
    locked: v => lockEditing(v || !!app.live?.isWatching()),
    status,
    finished: remaining => {
      look(null, 1);
      const m = remaining ? `Parçalar birleşti, ${remaining} parça olduğu yerde kaldı.` : 'Parçalar birleşti.';
      drawToolbar();
      if (app.motion.var()) suggest(m, 'Çalıştır', openMotion);
      else status(m + ' Basmadan önce: Baskıya diz');
    },
  });
  app.tool = setupTools({
    sketchOnFace,
    S,
    G,
    K,
    T,
    status,
    step,
    finished: () => drawToolbar(),
    withNewIds,
    uniqueName,
  });
  $('#addVariable').onclick = () => {
    let n = 1;
    while (S.doc.vars.some(d => d.name === 'size' + n)) n++;
    S.modify(() => S.doc.vars.push({ name: 'size' + n, expression: '20' }));
  };
}
