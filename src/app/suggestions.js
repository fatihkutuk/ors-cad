// The banner that offers the next step ("open the hole", "change the similar ones too").
import { PARTS } from '../parts/index.js';
import { resizeSet } from '../parts/mechanisms-core.js';
import { newId } from '../core/document.js';
import { S } from './state.js';
import { status } from './status.js';
import { contacts, openHoleAction } from './holes.js';
import { laySet, otherBoxes } from './placement.js';
import { $, app } from './context.js';

// a second offer arriving at the same moment is written next to the first
let suggestionTime = 0;

export function suggest(caption, button, is, beside) {
  const o = $('#suggestion'),
    side = beside && !o.hidden && performance.now() - suggestionTime < 200;
  suggestionTime = performance.now();
  if (side) o.append(caption + ' ');
  else o.replaceChildren(caption + ' ');
  const b = Object.assign(document.createElement('button'), { className: 'main', textContent: button });
  b.onclick = () => {
    closeSuggestion();
    if (S.previewing || app.tool.active()) return status('Önce açık aracı kapat', 1);
    is();
  };
  o.append(b);
  o.hidden = false;
}

export function closeSuggestion() {
  $('#suggestion').hidden = true;
}

export function suggestHole(l) {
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

// One of several equal parts changed: offers to change the others too
export function askSimilar(type, once, field, value, d) {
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
