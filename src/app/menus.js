// Menus, popovers, the context menu and the two tabs of the side panel.
import { selections, S } from './state.js';
import {
  duplicatePart,
  copyIt,
  combine,
  solve,
  changeMode,
  lock,
  hide,
  erase,
  paste,
  selectAll,
  showAll,
} from './actions.js';
import { makeHole, openHole } from './holes.js';
import { dropToPlate } from './placement.js';
import { openArray } from './pattern.js';
import { boxOfAll } from './view.js';
import { $, app } from './context.js';

export const closeMenus = () => {
  document.querySelectorAll('.menu,.popover').forEach(m => {
    m.hidden = true;
  });
  document
    .querySelectorAll('[aria-haspopup][aria-expanded=true]')
    .forEach(b => b.setAttribute('aria-expanded', 'false'));
};

export function menu(m, l) {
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

export function contextMenu(x, y, onPart) {
  const m = $('#contextMenu'),
    l = selections();
  menu(
    m,
    onPart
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
          ['Yüzeye koy', () => app.palette.putOnSurface(), 'C'],
          ['Diz', openArray],
          null,
          [l.every(d => d.locked) ? 'Kilidi aç' : 'Kilitle', lock, 'Ctrl+L'],
          ['Gizle', hide, 'Ctrl+H'],
          ['Sil', erase, 'Delete'],
        ]
      : [
          ['Yapıştır', paste, 'Ctrl+V', !!S.clipboard],
          ['Tümünü seç', selectAll, 'Ctrl+A'],
          ['Gizlenenleri göster', showAll, 'Ctrl+Shift+H', S.doc.nodes.some(d => d.hidden)],
          null,
          ['Sığdır', () => app.G.look(null, boxOfAll()), 'F'],
        ],
  );
  m.style.left = Math.min(x, innerWidth - 230) + 'px';
  m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + 'px';
}

// The two tabs of the right panel
export function openSide(y) {
  document.querySelectorAll('.helpTab button').forEach(b => b.setAttribute('aria-selected', b.dataset.y === y));
  $('#leftPane').hidden = y !== 'add';
  $('#rightPane').hidden = y !== 'list';
}

const opens = (d, p) => {
  $(d).setAttribute('aria-expanded', 'false');
  $(d).onclick = () => {
    const h = $(p).hidden;
    closeMenus();
    $(p).hidden = !h;
    $(d).setAttribute('aria-expanded', h);
  };
};

export function setupMenus() {
  document.querySelectorAll('.helpTab button').forEach(b => {
    b.onclick = () => openSide(b.dataset.y);
  });
  opens('#allToolsOpen', '#allToolsDialog');
  opens('#printCheckOpen', '#printCheckPopover');
  addEventListener('pointerdown', e => {
    if (!e.target.closest('.menu,.popover,[aria-haspopup]')) closeMenus();
  });
  document.querySelectorAll('[data-close]').forEach(b => {
    b.onclick = () => b.closest('dialog').close();
  });
}
