// Üstteki arama penceresi: araç, parça ve kılavuz konusu tek listede. Eşleştirme arama.js içindedir.
import { lookup } from './search.js';
import { thumbnail } from '../modes/cad/palette.js';
import { icon } from './icons.js';
const $ = s => document.querySelector(s),
  TYPE = { helper: 'Araç', part: 'Parça', topic: 'Kılavuz' };
export function setupCommands({ toolList, parts, ready, topics, isOpen, runIt, add, openTopic, dragTo }) {
  const p = $('#searchDialog'),
    g = $('#search'),
    u = $('#searchList');
  let l = [],
    no = 0;
  const FIRST = ['drawing', 'fillet', 'hole', 'measure']
    .map(id => ({ kind: 'helper', id, name: toolList().find(a => a.id === id).name }))
    .concat([
      { kind: 'topic', id: 'baslangic', name: 'İlk parçan' },
      { kind: 'topic', id: 'hole', name: 'Delik açma' },
    ]);
  const work = x => {
    p.close();
    if (x.kind === 'helper') runIt(x.id, x.value);
    else if (x.kind === 'part') add(x.id, x.p);
    else openTopic(x.id);
  };
  function options(n, shiftBy) {
    no = n;
    [...u.children].forEach((e, i) => e.setAttribute('aria-selected', i === n));
    g.setAttribute('aria-activedescendant', l[n] ? 'ara-' + n : '');
    if (shiftBy) u.children[n]?.scrollIntoView({ block: 'nearest' });
  }
  function draw() {
    const q = g.value.trim();
    l = q ? lookup(q, { toolList: toolList(), parts, ready, topics }) : FIRST;
    u.replaceChildren(
      ...l.map((x, i) => {
        const e = document.createElement('li'),
          r = document.createElement('span'),
          a = document.createElement('span'),
          t = document.createElement('small'),
          closed = x.kind === 'helper' && !isOpen(x.id);
        e.id = 'ara-' + i;
        e.setAttribute('role', 'option');
        r.className = 'resultImage';
        if (x.kind === 'part') r.append(thumbnail(x.id));
        else r.innerHTML = icon(x.kind === 'topic' ? 'help' : x.id, 22);
        a.textContent = x.name;
        t.textContent = closed ? 'Önce parça seç' : TYPE[x.kind];
        e.append(r, a, t);
        e.onpointermove = () => {
          if (no !== i) options(i);
        };
        e.onclick = () => {
          if (e.dragged) {
            e.dragged = false;
            return;
          }
          work(x);
        };
        if (x.kind === 'part')
          e.onpointerdown = v => {
            if (!v.button) dragTo(v, x.id, x.p, () => p.close());
          };
        return e;
      }),
    );
    if (!l.length)
      u.append(
        Object.assign(document.createElement('li'), {
          className: 'clearance',
          textContent: 'Sonuç yok. Başka bir sözcük dene ya da eskizle kendin çiz.',
        }),
      );
    options(0);
  }
  g.oninput = draw;
  g.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (l.length) options((no + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length, true);
    }
    if (e.key === 'Enter' && l[no]) {
      e.preventDefault();
      work(l[no]);
    }
  };
  p.addEventListener('pointerdown', e => {
    if (e.target === p) p.close();
  });
  return {
    open(q = '') {
      if (p.open) return p.close();
      g.value = q;
      draw();
      p.showModal();
      g.focus();
    },
  };
}
