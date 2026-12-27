// Montaj penceresi: parçaların nasıl birleşeceğini oynatır, beğenilirse uygular. Önizlemede belge değişmez.
import { assemble, positive, matrix } from './solver.js';
import { partInput, applyAssembly, explodeAssembly } from './input.js';
import { icon } from '../ui/icons.js';
const E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  },
  write = v => String(Math.round(v * 100) / 100).replace('.', ',');
export function setupAssembly({ S, G, K, T, locked, status, finished }) {
  const p = document.querySelector('#assemblyPanel');
  let a = null,
    account = 0;
  const candidate = () => {
    const l = S.doc.nodes.filter(d => !d.hidden && d.operation !== 'hole' && S.last.get(d.id)?.m),
      s = l.filter(d => S.selected.has(d.id));
    return s.length > 1 ? s : l;
  };
  function put() {
    const l = new Map();
    a.step.forEach((q, i) => l.set(q.id, matrix(positive(q, q.middle, a.u - i))));
    G.playIt(l);
    if (a.rod) {
      a.rod.value = a.u;
      a.list.forEach((e, i) => {
        e.className = a.u >= i + 1 ? 'ok' : a.u > i ? 'select' : 'muted';
      });
    }
  }
  function square(t) {
    if (!a?.lasts) return;
    const dt = Math.min(0.05, (t - (a.t ?? t)) / 1000);
    a.t = t;
    a.u = Math.min(a.step.length, a.u + dt / 1.15);
    put();
    if (a.u >= a.step.length) {
      a.lasts = false;
      return button();
    }
    requestAnimationFrame(square);
  }
  const work = v => {
      if (v && a.u >= a.step.length) a.u = 0;
      a.lasts = v;
      a.t = undefined;
      if (v) requestAnimationFrame(square);
      button();
    },
    button = () => {
      a.play.innerHTML = icon(a.lasts ? 'halt' : 'motion', 18) + `<span>${a.lasts ? 'Durdur' : 'Yeniden oynat'}</span>`;
    };
  const narrate = q => {
    if (!q.link) return 'Taban parça, yerinde durur';
    const name = i => S.lookup(i)?.name || 'parça',
      b = q.link,
      m = b.find(x => x.kind === 'dowelPin'),
      y = b.find(x => x.kind === 'socket'),
      v = b.filter(x => x.kind === 'screw');
    if (y) return `${name(y.with)} içindeki yerine`;
    const fitName = b => (b < 0.05 ? 'sıkı geçer' : `boşluk ${write(b)} mm`);
    if (m)
      return m.itsThread
        ? `${name(m.with)} yuvasına girer, ${fitName(m.clearance)}`
        : `${name(m.with)} miline geçer, ${fitName(m.clearance)}`;
    return `${name(v[0].with)} üstüne, ${v.length} vida deliği karşılıklı`;
  };
  function draw(r) {
    a.rod = E('input', {
      type: 'range',
      min: 0,
      max: a.step.length,
      step: 0.01,
      value: 0,
      ariaLabel: 'Montaj ilerlemesi',
      oninput: () => {
        a.lasts = false;
        a.u = +a.rod.value;
        put();
        button();
      },
    });
    a.play = E('button', { onclick: () => work(!a.lasts) });
    a.list = a.step.map((q, i) => {
      const d = S.lookup(q.id),
        e = E(
          'li',
          {
            onclick: () => {
              a.lasts = false;
              a.u = i;
              work(true);
            },
          },
          E('span', { className: 'color' }),
          E('span', { className: 'name', textContent: d.name }),
          E('small', { textContent: narrate(q) }),
        );
      e.firstChild.style.background = d.color;
      return e;
    });
    p.replaceChildren(
      E('h2', { textContent: 'Montajla' }),
      E('scale3', { className: 'motionList assemblyList' }, ...a.list),
      a.rod,
      ...(r.remaining.length
        ? [
            E('p', {
              className: 'motionWarning',
              textContent: `Yeri bulunamadı: ${r.remaining.map(k => S.lookup(k.id)?.name).join(', ')}. Bu parçalar olduğu yerde kalır. Mil çapı delikten biraz küçük, vida deliklerinin aralığı aynı olmalı.`,
            }),
          ]
        : []),
      E('div', { className: 'motionTop' }, a.play, E('button', { textContent: 'Vazgeç', onclick: () => close() })),
      E('button', { className: 'main', textContent: 'Birleştir', onclick: apply }),
    );
    button();
  }
  function open() {
    if (a) return close();
    if (S.previewing || account) return;
    const l = candidate();
    if (l.length < 2) return status('Montaj için en az iki parça gerekir', 1);
    if (l.length > 40) return status('Tek seferde en çok 40 parça birleştirilir. Birleştireceklerini seç', 1);
    status('Parçaların yeri aranıyor…');
    locked(true);
    account = setTimeout(() => {
      account = 0;
      let r;
      try {
        r = assemble(l.map(d => partInput(K, d, S.last.get(d.id).m, S.vars)));
      } catch (e) {
        locked(false);
        return status('Montaj hesaplanamadı: ' + e.message, 1);
      }
      if (!r.steps.length) {
        locked(false);
        return status(
          'Birbirine uyan yer bulunamadı. Mil çapı delikten biraz küçük, vida deliklerinin aralığı aynı olmalı',
          1,
        );
      }
      const middle = id => {
        const k = S.last.get(id).size.box;
        return [0, 1, 2].map(i => (k.min[i] + k.max[i]) / 2);
      };
      a = {
        r,
        u: 0,
        lasts: false,
        step: [{ id: r.root, T: r.rootT }, ...r.steps].map(q => ({ ...q, middle: middle(q.id) })),
      };
      S.selected = new Set();
      S.draw();
      T.isOpen = false;
      p.hidden = false;
      draw(r);
      put();
      status('');
      work(true);
    }, 40);
  }
  function apply() {
    const r = a.r;
    close();
    S.modify(() => applyAssembly(S.doc, r, S.vars));
    finished(r.remaining.length);
  }
  function close() {
    if (!a) return;
    a.lasts = false;
    a = null;
    p.hidden = true;
    G.playIt(new Map());
    T.isOpen = true;
    locked(false);
  }
  /** Montajdan önceki, baskıya dizili hale döner */
  function distribute() {
    if (!S.doc.assembly) return;
    let k = 0;
    S.modify(() => {
      k = explodeAssembly(S.doc);
    });
    status(k ? `${k} kilitli parça yerinde kaldı. Kilidini açıp yine Baskıya diz` : 'Parçalar baskı düzenine döndü', k);
  }
  addEventListener('keydown', e => {
    if (!a || e.target.closest?.('input,select')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
    if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      work(!a.lasts);
    }
  });
  return {
    open,
    close,
    distribute,
    isOpen: () => !!a,
    status: () => a && { u: a.u, step: a.step.length, lasts: a.lasts },
  };
}
