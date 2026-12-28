// The list of parts and the settings of the chosen one.

import { button, element, note, numberField, rows, section, selectField, sliderField } from '../../shared/dom.js';
import { MATERIALS, materialOf } from '../materials.js';
import { settingsOf, withPart } from '../project.js';
import { partBody } from '../scene.js';
import { FASTEST } from '../world.js';
import { mass, number, short } from './format.js';

export const ROLES = [
  { id: 'free', name: 'Serbest', hint: 'Düşer, devrilir, itilir' },
  { id: 'fixed', name: 'Sabit', hint: 'Yerinden oynamaz, ötekiler ona çarpar' },
  { id: 'off', name: 'Kapalı', hint: 'Yokmuş gibi davranılır' },
];
const SHAPES = {
  ball: 'tam küre',
  box: 'tam kutu',
  cylinder: 'tam silindir',
  convex: 'parçanın kendisi',
};
const NOTICEABLE = 0.05; // mm: a hole that got tighter by less than this is as good as drawn
const FASTEST_SPIN = 3000; // turns a minute

export function partsPanel(ctx) {
  const { parts, setup, prepared, view } = ctx;
  const chosen = parts.find(part => part.id === view.selected);
  return [
    ctx.source === 'design' && ctx.changed.size ? changedNote(ctx) : null,
    element(
      'ul',
      { className: 'mode-list physics-parts' },
      parts.map(part => {
        const { role } = settingsOf(setup, part.id);
        const ready = prepared.get(part.id);
        const text = !ready
          ? 'atlandı'
          : role === 'free'
            ? mass(partBody(settingsOf(setup, part.id), ready.solid).mass)
            : ROLES.find(item => item.id === role).name.toLocaleLowerCase('tr');
        const row = button('', () => ctx.select(part.id), {
          disabled: !ready,
          attributes: { 'aria-pressed': part.id === view.selected },
        });
        row.append(
          element('i', { className: 'physics-dot', style: { background: part.color } }),
          element('span', { textContent: part.name }),
          element('small', { textContent: text }),
        );
        return element('li', {}, row);
      }),
    ),
    chosen && prepared.has(chosen.id)
      ? settings(ctx, chosen)
      : note('Ayarlarını görmek için listeden ya da görünümden bir parça seç.'),
  ];
}

function changedNote(ctx) {
  const names = ctx.parts.filter(part => ctx.changed.has(part.id)).map(part => part.name);
  return element(
    'div',
    { className: 'mode-note is-warning' },
    `Tasarımda değişti: ${names.join(', ')}. Buradaki ayarları korundu, bir göz at. `,
    button('Tamam', ctx.acceptChanged),
  );
}

function settings(ctx, part) {
  const { setup, prepared } = ctx;
  const own = settingsOf(setup, part.id);
  const material = materialOf(own.material);
  const { solid, shape } = prepared.get(part.id);
  const body = partBody(own, solid);
  const natural = partBody({ ...own, mass: null }, solid);
  const change = changes => ctx.change(now => withPart(now, part, changes));
  const vector = (name, value, axis, limit, unit, label) =>
    numberField({
      label,
      unit,
      value: value[axis],
      min: -limit,
      max: limit,
      onChange: next => change({ [name]: value.map((old, index) => (index === axis ? (next ?? 0) : old)) }),
    });
  const roles = element(
    'div',
    { className: 'physics-choice', attributes: { role: 'group', 'aria-label': 'Davranışı' } },
    ROLES.map(role =>
      button(role.name, () => change({ role: role.id }), {
        title: role.hint,
        attributes: { 'aria-pressed': own.role === role.id },
      }),
    ),
  );
  if (own.role === 'off')
    return element('div', {}, element('h2', { textContent: part.name }), roles, note(ROLES[2].hint + '.'));
  return element(
    'div',
    {},
    element('h2', { textContent: part.name }),
    roles,
    shapeNote(shape),
    selectField({
      label: 'Malzeme',
      value: own.material,
      options: MATERIALS.map(item => [item.id, item.name]),
      onChange: value => change({ material: value }),
    }),
    material.printed
      ? sliderField({
          label: 'Doluluk',
          value: own.infill,
          min: 0,
          max: 100,
          step: 5,
          format: value => `%${value}`,
          onChange: value => change({ infill: value }),
          hint: 'Dilimleyicideki doluluk. Duvar, taban ve tavan 1,2 mm dolu sayılır. Hesap çoğu parçada %1, ince duvarlıda %5 kadar şaşabilir.',
        })
      : null,
    numberField({
      label: 'Ağırlığı (boş bırak: malzemeden hesaplanır)',
      unit: 'g',
      value: own.mass,
      min: 0.01,
      max: 100000,
      placeholder: short(natural.mass * 1000),
      onChange: value => change({ mass: value }),
    }),
    ctx.parts.length > 1 ? button('Bu malzemeyi hepsine ver', () => ctx.materialForAll(own)) : null,
    fold(ctx, 'surface', 'Sürtünme ve zıplama', [
      sliderField({
        label: 'Sürtünme',
        value: body.friction,
        min: 0,
        max: 1.5,
        step: 0.05,
        format: value => number(value, 2),
        onChange: value => change({ friction: value }),
        hint: '0 buz gibi kayar, 1 kauçuk gibi tutar. İki yüzeyin ortalaması geçerlidir.',
      }),
      sliderField({
        label: 'Zıplama',
        value: body.bounce,
        min: 0,
        max: 1,
        step: 0.05,
        format: value => number(value, 2),
        onChange: value => change({ bounce: value }),
        hint: '0 olduğu yerde kalır, 1 düştüğü yüksekliğe geri çıkar.',
      }),
      own.friction !== null || own.bounce !== null
        ? button('Malzemenin değerine dön', () => change({ friction: null, bounce: null }))
        : null,
    ]),
    own.role === 'free'
      ? fold(ctx, 'start', 'Başlangıç hızı ve dönüşü', [
          element('div', { className: 'physics-three' }, [
            vector('speed', own.speed, 0, FASTEST, 'm/s', 'Sağa (X)'),
            vector('speed', own.speed, 1, FASTEST, 'm/s', 'Arkaya (Y)'),
            vector('speed', own.speed, 2, FASTEST, 'm/s', 'Yukarı (Z)'),
          ]),
          element('div', { className: 'physics-three' }, [
            vector('spin', own.spin, 0, FASTEST_SPIN, 'tur/dk', 'X çevresinde'),
            vector('spin', own.spin, 1, FASTEST_SPIN, 'tur/dk', 'Y çevresinde'),
            vector('spin', own.spin, 2, FASTEST_SPIN, 'tur/dk', 'Z çevresinde'),
          ]),
        ])
      : null,
    section(
      'Hesaplanan',
      rows([
        ['Ağırlık', mass(body.mass)],
        ['Hacim', `${short(solid.volume / 1000)} cm³`],
        ['Ağırlık merkezi', body.centre.map(value => number(value, 1)).join(' · ') + ' mm'],
        ['Çarpışma şekli', SHAPES[shape.kind] ?? `${shape.pieces.length} bloktan kurulu`],
      ]),
    ),
  );
}

function shapeNote({ error, complete }) {
  if (error <= NOTICEABLE && complete) return null;
  return note(
    `Bu parça çok karmaşık. Çarpışırken delik ve oyukları en çok ${number(error, 2)} mm daha dar sayılır: dar geçişler kapanmış olabilir. "Çarpışma şekli" ile bakabilirsin.`,
    'warning',
  );
}

/** A part of the panel that stays open or closed while the panel is drawn again. */
export function fold(ctx, id, title, children) {
  const { open } = ctx.view;
  return element(
    'details',
    {
      className: 'physics-fold',
      open: open.has(id),
      ontoggle: event => (event.currentTarget.open ? open.add(id) : open.delete(id)),
    },
    element('summary', { textContent: title }),
    ...children,
  );
}
