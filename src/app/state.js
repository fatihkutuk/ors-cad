// The open document: its nodes, selection, computed solids, undo history. Every change goes through S.modify().
import { PARTS } from '../parts/index.js';
import { evaluate } from '../core/expressions.js';
import * as B from '../core/document.js';
import { withNewIds, newId } from '../core/document.js';
import { splitScrewGroup } from '../fasteners/engine.js';
import { splitKits } from '../parts/mechanisms-core.js';
import { status, hint } from './status.js';
import { closeSuggestion, suggestHole } from './suggestions.js';
import { app, $ } from './context.js';

const history = [];
const upcoming = []; // undone steps, for redo
const listener = [];

/** Tells every listener that something changed. selectionOnly: the document itself is the same */
export const notify = selectionOnly => {
  for (const f of listener) f(selectionOnly);
};

export const copy = x => structuredClone(x);

export const S = {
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
  // Applies one change and writes it to the undo history. silent: the history is already written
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
    if (app.tool.active()) return app.tool.close(false);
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
          size: app.K.size(r.m),
          value: {
            position: [0, 1, 2].map(i => cz(d.position?.[i])),
            rotation: [0, 1, 2].map(i => cz(d.rotation?.[i])),
          },
        });
    if (ids) {
      for (const id of ids) write(S.lookup(id), app.K.single(S.lookup(id), S.doc.vars));
      return;
    }
    let r;
    try {
      r = app.K.build(S.doc.nodes, S.doc.vars);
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
    app.G.drawPart(
      app.K,
      S.doc.nodes
        .filter(d => !d.hidden && S.last.get(d.id)?.m)
        .map(d => {
          const s = S.last.get(d.id);
          return { d, m: s.m, no: s.no, selected: S.selected.has(d.id) };
        }),
    );
    app.T.build();
  },
  light(ids) {
    S.account(ids);
    app.G.drawPart(
      app.K,
      S.doc.nodes
        .filter(d => !d.hidden && S.last.get(d.id)?.m)
        .map(d => {
          const s = S.last.get(d.id);
          return { d, m: s.m, no: s.no, selected: S.selected.has(d.id) };
        }),
    );
    app.panel.numbers();
  },
  refresh() {
    S.account();
    S.draw();
    const h = S.doc.nodes.find(d => S.last.get(d.id)?.fail);
    if (h && !S.fail) status(`${h.name}: ${S.last.get(h.id).fail}`, 1);
    else if (!S.fail) hint();
    $('#welcome').hidden = !!S.doc.nodes.length;
    notify();
  },
  options(id, multi) {
    if (app.tool.active()) return;
    closeSuggestion();
    if (!multi) S.selected = new Set(id ? [id] : []);
    else if (S.selected.has(id)) S.selected.delete(id);
    else S.selected.add(id);
    S.draw();
    hint();
    notify(true);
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
  // The solid that goes to print: screws and nuts inside a group are left out
  output: d => B.outputSolid(app.K, d, S.doc.vars, S.last.get(d.id)?.m),
};

function restore(j) {
  S.doc = JSON.parse(j);
  S.selected = new Set([...S.selected].filter(S.lookup));
  $('#documentName').value = S.doc.name;
  closeSuggestion();
  S.refresh();
}

// Helpers of core/document.js bound to the open document
export const uniqueName = name => B.uniqueName(S.doc.nodes, name);
export const makeGroup = (l, extra) => B.makeGroup(S.doc.nodes, l, extra);
export const createNode = (type, extra) => B.createNode(S.doc.nodes, type, extra);
export const usedMeshes = (l, s) => B.usedMeshes(app.K, l, s);
S.usedMeshes = usedMeshes;

/** The selected nodes */
export const selections = () => [...S.selected].map(S.lookup).filter(Boolean);
/** The selected nodes that are not locked */
export const openSelection = () => selections().filter(d => !d.locked);
