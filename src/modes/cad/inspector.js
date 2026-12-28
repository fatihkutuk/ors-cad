// Özellik kartı ve sağ panel: seçili parçanın ölçüleri, parça listesi, değişkenler, baskı kontrolü.
import { PARTS } from '../../parts/index.js';
import { OPERATION } from '../../kernel/operations.js';
import { icon } from '../../ui/icons.js';
import { overhangs } from '../../printing/overhangs.js';
import { resizePart, axisState } from '../../core/dimensions.js';
const $ = s => document.querySelector(s),
  E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  },
  round = v => Math.round(v * 1000) / 1000 || 0,
  caption = v => (typeof v === 'number' ? String(round(v)).replace('.', ',') : String(v));
const value = s => (/^-?\d+([.,]\d+)?$/.test(s) ? parseFloat(s.replace(',', '.')) : s);
const UNITLESS = /sayısı|oran|ölçek|adet|sarım|harf aralığı|profil kaydırma/i,
  unit = b => (b.whole || UNITLESS.test(b.e) ? '' : /açı(sı)?$|burgu/i.test(b.e) ? '°' : 'mm');
const CUTTER = 'repeating-linear-gradient(45deg,#4f7fb5 0 2px,#dbe7f4 2px 5px)';
const roundOuter = (v, r) => {
  for (let i = 0; i < v.length; i += 3) if (Math.hypot(v[i], v[i + 1]) > r + 0.01) return true;
  return false;
};
export function setupPanel({ S, K, COLORS, status, command, preference }) {
  const withUnit = (i, b) => {
    if (!b) return i;
    const s = E('span', { className: 'unit' }, i);
    s.dataset.b = b;
    return s;
  };
  let small = preference('board') === '1';
  function input(v, write, extra = {}) {
    const { numeric, ...o } = extra,
      i = E('input', { value: numeric ? caption(v) : String(v), autocomplete: 'off', spellcheck: false, ...o });
    let press = i.value;
    const apply = () => {
      const t = i.value.trim();
      if (t === press) return;
      press = t;
      write(t);
    };
    i.onchange = apply;
    i.onfocus = () => {
      press = i.value;
      i.select();
    };
    i.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        apply();
        i.blur();
      }
      if (e.key === 'Escape') {
        i.value = press;
        i.blur();
      }
      if (numeric && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        const n = value(i.value.trim());
        if (typeof n !== 'number') return;
        e.preventDefault();
        const k = i.dataset.k;
        i.value = caption(n + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : e.altKey ? 0.1 : 1));
        apply();
        if (k) document.querySelector(`[data-k="${k}"]`)?.focus();
      }
    };
    return i;
  }
  // Etiketi sağa sola sürükleyince sayı değişir
  function shiftBy(sp, i, v, write) {
    if (typeof v !== 'number') return;
    sp.classList.add('shiftBy');
    sp.title = 'Değiştirmek için sağa sola sürükle';
    sp.onpointerdown = e => {
      e.preventDefault();
      const x0 = e.clientX,
        a = Math.abs(v) < 3 ? 0.1 : 1,
        once = S.instant();
      let last = v;
      const h = m => {
          const n = round(v + Math.round((m.clientX - x0) / 6) * a * (m.shiftKey ? 10 : 1));
          if (n === last) return;
          last = n;
          i.value = caption(n);
          write(n, true);
        },
        u = () => {
          removeEventListener('pointermove', h);
          removeEventListener('pointerup', u);
          if (last !== v) S.processFeature(once);
        };
      addEventListener('pointermove', h);
      addEventListener('pointerup', u);
    };
  }
  function feature() {
    const k = $('#properties'),
      l = [...S.selected].map(S.lookup).filter(Boolean);
    k.replaceChildren();
    k.hidden = !l.length;
    if (!l.length) return;
    const color = E(
      'div',
      { className: 'swatches' },
      ...COLORS.map(r => {
        const b = E('button', {
          title: r,
          ariaLabel: 'Renk ' + r,
          className: l.every(d => d.color === r) ? 'isOpen' : '',
          onclick: () =>
            S.modify(() =>
              l.forEach(d => {
                d.color = r;
              }),
            ),
        });
        b.style.background = r;
        return b;
      }),
      E('input', {
        type: 'color',
        value: l[0].color,
        title: 'Başka renk',
        onchange: e =>
          S.modify(() =>
            l.forEach(d => {
              d.color = e.target.value;
            }),
          ),
      }),
    );
    const dl = l.every(d => d.operation === 'hole'),
      solid = l.every(d => d.operation !== 'hole'),
      type = E(
        'div',
        { className: 'solidHole', role: 'group', ariaLabel: 'Katı ya da kesici' },
        E('button', {
          className: solid ? 'isOpen' : '',
          textContent: 'Katı',
          onclick: () => !solid && command.makeHole(false),
        }),
        E('button', {
          className: dl ? 'isOpen' : '',
          textContent: 'Kesici',
          title: 'Değdiği katıdan çıkarılır',
          onclick: () => !dl && command.makeHole(true),
        }),
      );
    k.classList.toggle('collapsed', small);
    const shrink = E('button', {
      className: 'iconButton',
      innerHTML: icon(small ? 'downward' : 'upward', 18),
      title: small ? 'Aç' : 'Küçült',
      ariaLabel: small ? 'Kartı aç' : 'Kartı küçült',
      ariaExpanded: String(!small),
      onclick: () => {
        small = !small;
        preference('board', small ? '1' : '0');
        feature();
      },
    });
    if (l.length > 1) {
      k.append(
        E('div', { className: 'cardHeader' }, E('h2', { textContent: `${l.length} parça seçili` }), shrink),
        E(
          'ul',
          { className: 'selectionList' },
          ...l.slice(0, 8).map(d => {
            const n = E('i', { className: 'color' }),
              cut = d.operation === 'hole';
            n.style.background = cut ? CUTTER : d.color;
            return E(
              'li',
              {},
              n,
              E('span', { className: 'name', textContent: d.name }),
              E('button', {
                className: cut ? 'isOpen' : '',
                textContent: cut ? 'Kesici' : 'Katı',
                title: 'Katı ile kesici arasında değiştir',
                onclick: () => command.changeType(d.id),
              }),
            );
          }),
        ),
        color,
      );
      if (l.length > 8) k.append(E('p', { className: 'insideNote', textContent: `ve ${l.length - 8} parça daha` }));
      return;
    }
    const d = l[0],
      h = S.last.get(d.id)?.fail,
      P = PARTS[d.type];
    k.append(
      E(
        'div',
        { className: 'cardHeader' },
        input(
          d.name,
          v =>
            S.modify(() => {
              S.lookup(d.id).name = v || d.name;
            }),
          { ariaLabel: 'Parça adı' },
        ),
        E('button', {
          className: 'iconButton' + (d.locked ? ' isOpen' : ''),
          innerHTML: icon('locked', 17),
          title: d.locked ? 'Kilidi aç' : 'Kilitle',
          ariaLabel: d.locked ? 'Kilidi aç' : 'Kilitle',
          onclick: command.lock,
        }),
        shrink,
      ),
      type,
    );
    if (!dl) k.append(color);
    if (h) k.append(E('p', { className: 'errorText', textContent: h }));
    const rowOf = (name, g, sp = E('span', { textContent: name })) => {
      k.append(E('label', { className: 'fields' }, sp, g));
      return sp;
    };
    const field = (a, b) => {
      const v = d.p?.[a] ?? b.v;
      if (
        b.showIf &&
        (b.showIf[1][0] === '!') ===
          (String(d.p?.[b.showIf[0]] ?? P.fields[b.showIf[0]].v) === b.showIf[1].replace('!', ''))
      )
        return;
      const y = (n, light) => {
        const f = () => {
          const q = S.lookup(d.id);
          q.p = { ...q.p, [a]: n };
        };
        if (light) {
          f();
          try {
            S.light([d.id]);
          } catch (e) {
            status(e.message, 1);
          }
        } else {
          const once = d.p;
          S.modify(f);
          command.askSimilar(d.type, once, a, n, d);
        }
      };
      if (typeof b.v === 'boolean')
        return rowOf(b.e, E('input', { type: 'checkbox', checked: !!v, onchange: e => y(e.target.checked) }));
      if (b.options) {
        const s = E(
          'select',
          { onchange: e => y(e.target.value) },
          ...b.options.map(q =>
            E('option', {
              value: Array.isArray(q) ? q[0] : q,
              textContent: Array.isArray(q) ? q[1] : 'M' + q.replace('.', ','),
            }),
          ),
        );
        s.value = String(v);
        return rowOf(b.e, s);
      }
      if (b.caption) {
        const i = E('textarea', { value: v, rows: Math.min(4, String(v).split('\n').length), spellcheck: false });
        let z;
        i.onkeydown = e => e.stopPropagation();
        i.oninput = () => {
          clearTimeout(z);
          z = setTimeout(() => i.value.trim() && i.value !== (S.lookup(d.id)?.p?.[a] ?? b.v) && y(i.value), 450);
        };
        k.append(E('label', { className: 'fields full' }, E('span', { textContent: b.e }), i));
        i.dataset.k = 'p-' + a;
        return;
      }
      const i = input(v, q => y(value(q)), { numeric: 1, className: h?.startsWith(b.e) ? 'bad' : '' });
      i.dataset.k = 'p-' + a;
      i.dataset.p = a;
      shiftBy(rowOf(b.e, withUnit(i, unit(b))), i, v, y);
    };
    if (P && !d.screwRef) Object.entries(P.fields).forEach(([a, b]) => field(a, b));
    if (d.metal || P?.metal)
      rowOf(
        'Çıktıya girmesin',
        E('input', {
          type: 'checkbox',
          checked: !!d.metal,
          title: 'Vida gibi satın alınan parça STL ve 3MF dosyasına yazılmaz',
          onchange: e =>
            S.modify(() => {
              const q = S.lookup(d.id);
              if (e.target.checked) q.metal = true;
              else delete q.metal;
            }),
        }),
      );
    if (d.screwRef)
      k.append(
        E('button', { className: 'small', textContent: 'Vidayı ve deliğini değiştir', onclick: () => command.screw() }),
      );
    // Kendi ölçü alanı olmayan parçada dış ölçü yazılır
    if (!P && d.type !== 'sketch' && d.type !== 'drawing' && S.last.get(d.id)?.bounds) {
      const b = S.last.get(d.id).bounds;
      ['En', 'Boy', 'Yükseklik'].forEach((name, i) => {
        if (!axisState(d, i)) return;
        const g = input(
          b.max[i] - b.min[i],
          v => {
            try {
              const n = S.number(value(v)),
                y = resizePart(
                  K,
                  S.doc.vars,
                  S.vars,
                  S.lookup(d.id),
                  [0, 1, 2].map(j => (j === i ? n : null)),
                );
              S.modify(() => S.put(y));
            } catch (e) {
              status(e.message, 1);
              feature();
            }
          },
          { numeric: 1 },
        );
        g.dataset.k = 'outer' + i;
        rowOf(name, withUnit(g, 'mm'));
      });
    }
    if (d.children)
      k.append(
        E('p', {
          className: 'insideNote',
          textContent:
            'İçinde: ' +
            d.children
              .slice(0, 5)
              .map(c => c.name)
              .join(', ') +
            (d.children.length > 5 ? ` ve ${d.children.length - 5} parça daha` : ''),
        }),
        E('button', { className: 'small', textContent: 'Çöz ve düzenle', onclick: () => command.solve() }),
      );
    if (d.type === 'sketch') {
      field('module', {
        e: 'İşlem',
        v: 'extend',
        options: [
          ['extend', 'Yükselt'],
          ['revolve', 'Döndür'],
          ['loft', 'Geçiş'],
          ['sweep', 'Süpür'],
          ['pipe', 'Boru, çubuk'],
        ],
      });
      if (d.p?.module === 'loft') {
        field('h', { e: 'Yükseklik', v: 20 });
        field('average', { e: 'Ortaları üst üste', v: true });
        field('smooth', { e: 'Yumuşak duvar', v: false });
        k.append(E('p', { className: 'insideNote', textContent: 'Şekiller çizim sırasıyla alttan üste dizilir.' }));
      } else if (d.p?.module === 'sweep') {
        field('elevation', { e: 'Uç yüksekliği', v: 0 });
        k.append(
          E('p', {
            className: 'insideNote',
            textContent: 'Açık çizgi yoldur, kapalı şekil kesittir. Açık çizgi yoksa en büyük şekil yol olur.',
          }),
        );
      } else if (d.p?.module === 'pipe') {
        field('diameter', { e: 'Çap', v: 6 });
        field('inner', { e: 'İç çap (0: dolu)', v: 0 });
      } else {
        if (d.p?.module === 'revolve') field('angle', { e: 'Dönüş açısı', v: 360 });
        else {
          field('h', { e: 'Yükseklik', v: 10 });
          field('twist', { e: 'Burgu açısı', v: 0 });
          field('thinDown', { e: 'Üst ölçek', v: 1 });
        }
        field('round', { e: 'Köşe yarıçapı', v: 0 });
      }
      k.append(
        E('button', {
          className: 'small',
          textContent: 'Eskizi düzenle',
          onclick: () => command.sketchOn(S.lookup(d.id)),
        }),
      );
    }
    if (d.type === 'drawing') field('h', { e: 'Kalınlık', v: 3 });
    if (d.features?.length) {
      const advance = E('div', { className: 'operations' }, E('h2', { textContent: 'İşlemler' }));
      d.features.forEach((is, i) => {
        const [name, take] = OPERATION[is.t] || [is.t, 'r'],
          y = f =>
            S.modify(() => {
              const q = S.lookup(d.id);
              q.features = q.features.map((x, j) => (j === i ? f(x) : x)).filter(Boolean);
              if (!q.features.length) delete q.features;
            }),
          g = input(is[take], v => y(x => ({ ...x, [take]: value(v) })), { numeric: 1, ariaLabel: `${name} ölçüsü` });
        g.dataset.k = 'is' + i;
        advance.append(
          E(
            'div',
            { className: 'operation' + (is.closed ? ' closed' : '') },
            E('input', {
              type: 'checkbox',
              checked: !is.closed,
              title: 'Aç, kapat',
              onchange: e => y(x => ({ ...x, closed: e.target.checked ? undefined : true })),
            }),
            E('span', { textContent: name }),
            g,
            E('button', {
              className: 'iconButton',
              innerHTML: icon('erase', 15),
              title: 'İşlemi sil',
              onclick: () => y(() => null),
            }),
          ),
        );
      });
      k.append(advance);
    }
    const end = (name, moment, take) =>
      k.append(
        E(
          'div',
          { className: 'triple' },
          E('span', { textContent: name }),
          ...[0, 1, 2].map(i => {
            const g = input(
              take(i),
              v =>
                S.modify(() => {
                  const q = S.lookup(d.id);
                  q[moment] = moment === 'scale' ? [0, 1, 2].map(take) : [...(q[moment] || [0, 0, 0])];
                  q[moment][i] = value(v || '0');
                  if (moment === 'scale' && q.scale.every(x => x === q.scale[0])) q.scale = q.scale[0];
                }),
              { numeric: 1, ariaLabel: `${name} ${'XYZ'[i]}` },
            );
            g.dataset.k = moment + i;
            g.dataset[moment] = i;
            return E('label', {}, 'XYZ'[i], g);
          }),
        ),
      );
    const place = E(
        'details',
        {
          open: placeOpen,
          ontoggle: e => {
            placeOpen = e.target.open;
          },
        },
        E('summary', { textContent: 'Konum, dönüş, ölçek' }),
      ),
      old = k.childElementCount;
    end('Konum', 'position', i => d.position?.[i] ?? 0);
    end('Dönüş', 'rotation', i => d.rotation?.[i] ?? 0);
    end('Ölçek', 'scale', i => (Array.isArray(d.scale) ? d.scale[i] : (d.scale ?? 1)));
    place.append(...[...k.children].slice(old));
    k.append(place);
  }
  let placeOpen = false;
  function numbers() {
    const d = S.lookup([...S.selected][0]);
    if (!d || S.selected.size !== 1) return;
    const a = document.activeElement;
    document.querySelectorAll('#properties [data-p]').forEach(i => {
      const v = d.p?.[i.dataset.p];
      if (v !== undefined && i !== a) i.value = caption(v);
    });
    document.querySelectorAll('#properties [data-position]').forEach(i => {
      i.value = caption(d.position[i.dataset.position]);
    });
  }
  function tree() {
    const u = $('#tree');
    $('#partCount').textContent = S.doc.nodes.length || '';
    u.replaceChildren();
    if (!S.doc.nodes.length) u.append(E('p', { className: 'clearance', textContent: 'Henüz parça yok.' }));
    for (const d of S.doc.nodes) {
      const li = E(
        'li',
        {
          className: [S.selected.has(d.id) && 'select', S.last.get(d.id)?.fail && 'fail', d.hidden && 'isHidden']
            .filter(Boolean)
            .join(' '),
        },
        E('span', { className: 'color' }),
        E('span', { className: 'name', textContent: d.name }),
        ...(d.children ? [E('small', { textContent: `${d.children.length} parça` })] : []),
        ...(d.locked ? [E('i', { innerHTML: icon('locked', 13) })] : []),
        E('button', {
          innerHTML: icon(d.hidden ? 'closed' : 'eye', 16),
          title: d.hidden ? 'Göster' : 'Gizle',
          onclick: e => {
            e.stopPropagation();
            S.modify(() => {
              S.lookup(d.id).hidden = d.hidden ? undefined : true;
            });
          },
        }),
      );
      li.firstChild.style.background = d.operation === 'hole' ? CUTTER : d.color;
      li.onclick = e => S.options(d.id, e.shiftKey || e.ctrlKey);
      u.append(li);
    }
  }
  function variable() {
    const k = $('#variable');
    k.replaceChildren();
    if (!S.doc.vars.length)
      k.append(
        E('p', {
          className: 'clearance',
          textContent: 'Aynı ölçüyü birçok yerde kullan: genislik = 60, sonra bir ölçüye genislik/2 yaz.',
        }),
      );
    S.doc.vars.forEach((d, i) =>
      k.append(
        E(
          'div',
          { className: 'variablesList' },
          input(
            d.name,
            v => {
              if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(v)) {
                variable();
                return status('Değişken adı harfle başlamalı, boşluk içermemeli', 1);
              }
              if (S.doc.vars.some((x, j) => j !== i && x.name === v)) {
                variable();
                return status(`${v} zaten var`, 1);
              }
              S.modify(() => {
                S.doc.vars[i].name = v;
              });
            },
            { ariaLabel: 'Ad' },
          ),
          input(
            d.expression,
            v =>
              S.modify(() => {
                S.doc.vars[i].expression = v;
              }),
            { ariaLabel: 'Değer' },
          ),
          E('output', { textContent: S.vars[d.name] !== undefined ? '= ' + caption(S.vars[d.name]) : '?' }),
          E('button', {
            innerHTML: icon('close', 14),
            ariaLabel: 'Değişkeni sil',
            onclick: () => S.modify(() => S.doc.vars.splice(i, 1)),
          }),
        ),
      ),
    );
  }
  let time;
  const printing = () => {
    clearTimeout(time);
    time = setTimeout(drawPrinting, 220);
  };
  function drawPrinting() {
    const k = $('#printCheck');
    k.replaceChildren();
    const badgeButton = $('#printCheckOpen'),
      l = S.doc.nodes
        .filter(d => !d.hidden && d.operation !== 'hole')
        .map(d => S.output(d))
        .filter(Boolean);
    badgeButton.hidden = !l.length;
    if (!l.length) {
      $('#printCheckPopover').hidden = true;
      k.append(E('p', { className: 'clearance', textContent: 'Basılacak katı yok.' }));
      return;
    }
    const { m, erase } = K.union(l),
      o = K.size(m),
      g = K.mesh(m);
    let base = 0;
    const subtract3 = overhangs(g);
    for (let i = 0; i < g.u.length; i += 3) {
      const a = g.u[i] * 3,
        b = g.u[i + 1] * 3,
        c = g.u[i + 2] * 3,
        v = g.v,
        x1 = v[b] - v[a],
        y1 = v[b + 1] - v[a + 1],
        z1 = v[b + 2] - v[a + 2],
        x2 = v[c] - v[a],
        y2 = v[c + 1] - v[a + 1],
        z2 = v[c + 2] - v[a + 2],
        nx = y1 * z2 - z1 * y2,
        ny = z1 * x2 - x1 * z2,
        nz = x1 * y2 - y1 * x2,
        L = Math.hypot(nx, ny, nz);
      if (nz / L < -0.7072 && Math.max(v[a + 2], v[b + 2], v[c + 2]) - o.box.min[2] < 0.02) base += L / 2;
    }
    const top = subtract3.reduce((t, c) => t + c.fields, 0),
      end = new Float32Array(subtract3.reduce((t, c) => t + c.triangle.length * 9, 0));
    let uk = 0;
    for (const c of subtract3)
      for (const t of c.triangle)
        for (let j = 0; j < 3; j++) {
          end.set(g.v.subarray(g.u[t * 3 + j] * 3, g.u[t * 3 + j] * 3 + 3), uk);
          uk += 3;
        }
    command.giveOverhang(end);
    const leg = m.decompose(),
      count = leg.length;
    leg.forEach(x => x.delete());
    if (erase) m.delete();
    const y = (n, b = 1) => n.toFixed(b).replace('.', ','),
      T = S.plate(),
      gr = (Math.min(o.volumeOf, o.fields * 0.8 + o.volumeOf * 0.2) * 1.24) / 1000,
      row = (a, b) => [E('dt', { textContent: a }), E('dd', { textContent: b })],
      p = (t, c, ...e) => k.append(E('p', { className: c }, t, ...e));
    k.append(
      E(
        'dl',
        {},
        ...row('Boyut, mm', o.dimension.map(v => y(v)).join(' × ')),
        ...row('PLA, yaklaşık', `${y(gr)} g`),
        ...row('Ayrı gövde', count),
      ),
    );
    let problem = 0,
      heavy = 0;
    const kt = (t, c) => {
      problem++;
      if (c === 'badText') heavy++;
      p(t, c);
    };
    if (o.dimension.some((v, i) => v > T[i])) kt(`Tablaya sığmıyor (${T.join(' × ')} mm).`, 'badText');
    else if (
      o.box.min[0] < -T[0] / 2 - 0.01 ||
      o.box.max[0] > T[0] / 2 + 0.01 ||
      o.box.min[1] < -T[1] / 2 - 0.01 ||
      o.box.max[1] > T[1] / 2 + 0.01 ||
      (T.rounded && roundOuter(g.v, T[0] / 2))
    )
      kt('Tablanın dışına taşıyor.', 'warn');
    const air = l.filter(m => K.size(m).box.min[2] < -0.02);
    if (air.length) kt('Tablanın altına giren parça var.', 'badText');
    if (o.box.min[2] > 0.05) kt('Parçalar havada duruyor.', 'badText');
    if (base < 20) kt('Tablaya değen alan çok az, parça devrilebilir.', 'warn');
    if (subtract3.length) {
      kt(
        `Desteksiz çıkıntı: ${subtract3.length > 1 ? subtract3.length + ' yerde, ' : ''}${y(top / 100, top < 100 ? 2 : 1)} cm². Altı boş kaldığı için sarkabilir.`,
        'warn',
      );
      let i = -1;
      const gb = E('button', {
          textContent: subtract3.length > 1 ? `Yerini göster (1/${subtract3.length})` : 'Yerini göster',
          onclick: () => {
            i = (i + 1) % subtract3.length;
            command.goToOverhang(subtract3[i].box);
            if (subtract3.length > 1)
              gb.textContent = `Sonraki yer (${((i + 1) % subtract3.length) + 1}/${subtract3.length})`;
            kb.hidden = false;
          },
        }),
        kb = E('button', {
          textContent: 'Gizle',
          hidden: !command.overhangOpen(),
          onclick: () => {
            command.closeOverhang();
            kb.hidden = true;
          },
        });
      k.append(
        E(
          'div',
          { className: 'order' },
          gb,
          E('button', { textContent: 'Baskıya göre çevir', onclick: () => command.layDown() }),
          kb,
        ),
        E('p', {
          className: 'accountNote',
          textContent: 'Çevirmek yetmezse altına 45° pah ver ya da dilimleyicide desteği aç.',
        }),
      );
    }
    if (S.doc.nodes.some(q => q.operation === 'hole' && !q.hidden))
      kt('Uygulanmamış kesici var. Katıyla birlikte seçip "Delik aç"a bas.', 'warn');
    if (!problem) p('Basılmaya hazır.', 'good');
    const broken = S.doc.nodes.some(d => !d.hidden && S.last.get(d.id)?.fail);
    if (broken) p('Hatalı parça var, çıktıya girmez.', 'badText');
    if (S.doc.assembly && !broken) {
      badgeButton.className = 'badge';
      badgeButton.textContent = `Birleşik, ${y(gr, 0)} g`;
      k.prepend(
        E('p', {
          className: 'clearance',
          textContent:
            'Parçalar birleşik duruyor. Basmak için önce Baskıya diz; aşağıdaki uyarılar bu birleşik hal içindir.',
        }),
      );
      return;
    }
    badgeButton.className = 'badge' + (heavy || broken ? ' badText' : problem ? ' warn' : '');
    badgeButton.textContent =
      heavy || broken
        ? 'Bu hâliyle basılmaz'
        : problem
          ? `${problem} uyarı, ${y(gr, 0)} g`
          : `Basılabilir, ${y(gr, gr < 10 ? 1 : 0)} g`;
  }
  return {
    draw(plain) {
      const a = document.activeElement?.dataset?.k;
      feature();
      if (a) {
        const e = document.querySelector(`#properties [data-k="${a}"]`);
        if (e && e !== document.activeElement) {
          const s = e.value.length;
          e.focus();
          if (e.tagName === 'TEXTAREA') e.setSelectionRange(s, s);
        }
      }
      tree();
      if (!plain) {
        variable();
        printing();
      }
    },
    numbers,
  };
}
