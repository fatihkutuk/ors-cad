// Right side of the sketch window: sizes of the selected shape and the list of relations.
import { CONSTRAINT_NAMES } from './constraints.js';
import { formatNumber } from './render.js';
import { panelFields } from './sizes.js';

const make = (tag, properties = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), properties);
  e.append(...children);
  return e;
};

export const parseNumber = text => parseFloat(text.replace(',', '.'));
export const relationValue = c =>
  c.type === 'dimension'
    ? (c.measure === 'diameter' ? 'Ø ' : c.measure === 'radius' ? 'R ' : '') +
      formatNumber(c.value) +
      (c.measure === 'angle' ? '°' : '')
    : '';

// actions: { edit(shape, verify), setHole, duplicate, mirror, selectRelation, removeRelation, hoverRelation }
export function createPanel(root, actions) {
  let signature = '';

  function numberField({ name, read, write, min }, shape) {
    const value = read(shape);
    const input = make('input', { value: formatNumber(value), inputMode: 'decimal' });
    input.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter') input.blur();
    };
    input.onchange = () => {
      const n = parseNumber(input.value);
      if (!Number.isFinite(n) || n < min) {
        input.value = formatNumber(value);
        return;
      }
      actions.edit(write(n), result => Math.abs(read(result) - n) < 0.01 || name === 'Kenar');
    };
    return make('label', { className: 'fields' }, make('span', { textContent: name }), input);
  }

  function shapeSection(shape) {
    const rows = [make('h2', { textContent: 'Şekil' }), ...panelFields(shape).map(f => numberField(f, shape))];
    if (!shape.isOpen) {
      const hole = make('input', { type: 'checkbox', checked: !!shape.hole });
      hole.onchange = () => actions.setHole(hole.checked);
      rows.push(make('label', { className: 'fields' }, make('span', { textContent: 'Boşluk' }), hole));
    }
    const command = (text, run) => make('button', { className: 'small', textContent: text, onclick: run });
    rows.push(
      make(
        'div',
        { className: 'sketch-actions' },
        command('Çoğalt', actions.duplicate),
        command('Yatay aynala', () => actions.mirror(0)),
        command('Dikey aynala', () => actions.mirror(1)),
      ),
    );
    return rows;
  }

  function relationRow(c, index, { selected, conflicts }) {
    const row = make('div', { className: 'sketch-relation' });
    row.classList.toggle('selected', selected === index);
    row.classList.toggle('conflict', conflicts.includes(index));
    row.dataset.relation = index;
    row.onpointerenter = () => actions.hoverRelation(index);
    row.onpointerleave = () => actions.hoverRelation(-1);
    const open = make(
      'button',
      { onclick: () => actions.selectRelation(index) },
      CONSTRAINT_NAMES[c.type],
      make('output', { textContent: relationValue(c) }),
    );
    const remove = make('button', {
      textContent: '×',
      title: 'İlişkiyi kaldır',
      ariaLabel: `${CONSTRAINT_NAMES[c.type]} ilişkisini kaldır`,
      onclick: () => actions.removeRelation(index),
    });
    row.append(open, remove);
    return row;
  }

  // Rebuilt only when something it shows has changed, so typing in a field is never interrupted
  function update({ shape, count, constraints, selected, conflicts }) {
    const next = JSON.stringify([shape, count > 0, constraints, selected, conflicts]);
    if (next === signature) return;
    if (root.contains(document.activeElement) && document.activeElement.matches('input:not([type=checkbox])')) return;
    signature = next;
    const parts = [];
    if (shape) parts.push(...shapeSection(shape));
    else
      parts.push(
        make('p', {
          className: 'clearance',
          textContent: count
            ? 'Ölçüsünü yazmak için "Seç" ile bir şekle tıkla.'
            : 'Çizdiğin şekillerin ölçüsü burada görünür.',
        }),
      );
    if (constraints.length)
      parts.push(
        make('h2', { textContent: `İlişkiler (${constraints.length})` }),
        ...constraints.map((c, i) => relationRow(c, i, { selected, conflicts })),
      );
    root.replaceChildren(...parts);
  }

  return {
    update,
    reset() {
      signature = '';
    },
    markHover(index) {
      for (const row of root.querySelectorAll('.sketch-relation'))
        row.classList.toggle('hover', +row.dataset.relation === index);
    },
  };
}
