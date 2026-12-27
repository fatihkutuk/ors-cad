// Step 2: every part of the drone, with what changes when it is swapped.

import {
  completeElectronics,
  customBattery,
  customMotor,
  misfit,
  partOf,
  readSlot,
  SLOTS,
  writeSlot,
} from '../../parts.js';
import { button, element, note, numberField, selectField } from '../dom.js';
import { mass, minutes, number, partSummary, trust } from '../format.js';
import { calculate, fitFrame } from '../store.js';

const HIGHLIGHT = { motor: 'motor', propeller: 'propeller', battery: 'battery' };
const FLIGHT_SLOTS = new Set(['motor', 'propeller', 'battery']);

function sourceLink(part) {
  const [source] = part.sources ?? [];
  if (!source?.url) return null;
  return element('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Kaynak' });
}

function estimatedText(part) {
  const names = {
    resistance: 'direnç',
    idleCurrent: 'boşta akım',
    maximumPower: 'güç',
    mass: 'kütle',
    maximumCurrent: 'en yüksek akım',
  };
  const list = (part.estimatedFields ?? []).map(field => names[field] ?? field);
  if (part.massEstimated) list.push('kütle');
  return list.length ? `Tahmin edilen: ${[...new Set(list)].join(', ')}.` : '';
}

/** Applies a new part and keeps the frame large enough for the propellers. */
function applyPart(design, key, value) {
  return fitFrame(writeSlot(design, key, value));
}

function ownPartForm(key, onDone, toast) {
  const values =
    key === 'motor'
      ? { size: '2207', kv: null, cells: 6 }
      : { cells: 4, capacity: null, dischargeRate: 60, mass: null, chemistry: 'lipo' };
  const set = name => value => {
    values[name] = value;
  };
  const text = (label, name, placeholder) =>
    element(
      'label',
      { className: 'drone-field' },
      element('span', { textContent: label }),
      element('input', {
        value: values[name] ?? '',
        placeholder,
        maxLength: 60,
        onchange: event => {
          values[name] = event.target.value;
        },
      }),
    );
  const fields =
    key === 'motor'
      ? [
          text('Ad', 'name', 'Paketin üstündeki ad'),
          text('Ölçü', 'size', '2207'),
          numberField({ label: 'KV', value: values.kv, onChange: set('kv') }),
          numberField({ label: 'Hücre', unit: 'S', value: values.cells, min: 1, max: 14, onChange: set('cells') }),
          numberField({ label: 'Kütle', unit: 'g', placeholder: 'tahmin', onChange: set('mass') }),
          numberField({ label: 'En çok akım', unit: 'A', placeholder: 'tahmin', onChange: set('maximumCurrent') }),
        ]
      : [
          text('Ad', 'name', 'Paketin üstündeki ad'),
          selectField({
            label: 'Tür',
            value: 'lipo',
            options: [
              ['lipo', 'LiPo'],
              ['lihv', 'LiHV'],
              ['liion', 'Li-ion'],
            ],
            onChange: set('chemistry'),
          }),
          numberField({ label: 'Hücre', unit: 'S', value: values.cells, min: 1, max: 14, onChange: set('cells') }),
          numberField({ label: 'Kapasite', unit: 'mAh', onChange: set('capacity') }),
          numberField({ label: 'Sürekli C', value: values.dischargeRate, onChange: set('dischargeRate') }),
          numberField({ label: 'Kütle', unit: 'g', onChange: set('mass') }),
        ];
  return element(
    'details',
    { className: 'drone-own' },
    element('summary', { textContent: 'Listede yok, kendim yazayım' }),
    element('div', { className: 'drone-form' }, fields),
    button(
      'Bunu kullan',
      () => {
        const { part, error } = key === 'motor' ? customMotor(values) : customBattery(values);
        if (error) return toast(error, true);
        return onDone(part);
      },
      { className: 'is-primary' },
    ),
  );
}

function chooser({ store, toast, view }, slot, close) {
  const { design } = store;
  const current = partOf(design, slot.key);
  const list = element('ul', { className: 'drone-choices' });
  const now = store.results.performance;
  let run = 0;

  function choose(value) {
    const before = design.layout.wheelbase;
    const next = applyPart(design, slot.key, value);
    close();
    store.setDesign(next);
    if (next.layout.wheelbase !== before)
      toast(`Pervaneler çarpışmasın diye gövde ${next.layout.wheelbase} mm yapıldı`);
  }

  function draw(query) {
    const words = query.toLocaleLowerCase('tr').split(/\s+/).filter(Boolean);
    const matches = slot.items
      .filter(item => words.every(word => `${item.name} ${partSummary(item)}`.toLocaleLowerCase('tr').includes(word)))
      .map(item => ({ item, reason: misfit(design, slot.key, item) }))
      .sort((first, second) => Boolean(first.reason) - Boolean(second.reason));
    const effects = [];
    list.replaceChildren(
      ...matches.map(({ item, reason }) => {
        const effect = element('em');
        if (!reason && item !== current) effects.push([item, effect]);
        return element(
          'li',
          {},
          element(
            'button',
            {
              type: 'button',
              attributes: { 'aria-pressed': String(item === current) },
              className: reason ? 'is-misfit' : '',
              onclick: () => choose(item.id),
            },
            element('b', { textContent: item.name }),
            element('span', { textContent: partSummary(item) }),
            reason ? element('em', { className: 'is-warning', textContent: reason }) : effect,
          ),
        );
      }),
    );
    if (!matches.length) list.append(element('li', {}, note('Bu aramaya uyan parça yok.')));
    run += 1;
    showEffects(effects, run);
  }

  // What each part would do, a few at a time so that the page stays responsive
  function showEffects(effects, mine) {
    if (!effects.length || mine !== run || !list.isConnected) return;
    for (const [item, effect] of effects.splice(0, 4)) {
      try {
        const { performance } = calculate(applyPart(design, slot.key, item.id));
        const change =
          FLIGHT_SLOTS.has(slot.key) && performance.canHover
            ? `${minutes(performance.hover.minutes)} (${signed(performance.hover.minutes - now.hover.minutes, 1)}) · itki ${number(performance.thrustToWeight, 1)} kat · ${mass(performance.mass * 1000)}`
            : `Toplam ${mass(performance.mass * 1000)}`;
        effect.textContent = performance.canHover ? change : 'Bu parçayla kalkamaz';
        if (!performance.canHover) effect.className = 'is-error';
      } catch (error) {
        effect.textContent = error.message;
      }
    }
    setTimeout(() => showEffects(effects, mine), 0);
  }

  const search = element('input', {
    type: 'search',
    placeholder: `${slot.title} ara`,
    attributes: { 'aria-label': `${slot.title} ara` },
    oninput: () => draw(search.value),
  });
  view.highlight(HIGHLIGHT[slot.key] ?? 'electronics');
  const own = ['motor', 'battery'].includes(slot.key) ? ownPartForm(slot.key, choose, toast) : null;
  const remove = slot.required || !readSlot(design, slot.key) ? null : button('Bu parçayı çıkar', () => choose(null));
  const panel = element(
    'div',
    { className: 'drone-chooser' },
    element(
      'div',
      { className: 'drone-back' },
      button('← Parçalar', close),
      element('h2', { textContent: slot.title }),
    ),
    search,
    list,
    own,
    remove,
  );
  setTimeout(() => draw(''), 0);
  return panel;
}

function signed(value, digits) {
  return `${value >= 0 ? '+' : '−'}${number(Math.abs(value), digits)}`;
}

function payloadList({ store }) {
  const { design } = store;
  const list = design.payload ?? [];
  const change = (index, changes) =>
    store.setDesign({ ...design, payload: list.map((item, at) => (at === index ? { ...item, ...changes } : item)) });
  return element(
    'section',
    { className: 'drone-section' },
    element('h3', { textContent: 'Eklediğin yükler' }),
    ...list.map((item, index) =>
      element(
        'div',
        { className: 'drone-payload' },
        element('input', {
          value: item.name,
          maxLength: 40,
          attributes: { 'aria-label': 'Yükün adı' },
          onchange: event => change(index, { name: event.target.value || 'Yük' }),
        }),
        numberField({
          label: 'Kütle',
          unit: 'g',
          value: item.mass,
          min: 1,
          max: 20000,
          onChange: value => change(index, { mass: value ?? 1 }),
        }),
        numberField({
          label: 'Öne',
          unit: 'mm',
          value: item.position?.[0] ?? 0,
          min: -500,
          max: 500,
          onChange: value => change(index, { position: [value ?? 0, 0, item.position?.[2] ?? -30] }),
        }),
        button('Sil', () => store.setDesign({ ...design, payload: list.filter((_, at) => at !== index) })),
      ),
    ),
    button('Yük ekle', () =>
      store.setDesign({ ...design, payload: [...list, { name: 'Yük', mass: 100, position: [0, 0, -30] }] }),
    ),
  );
}

export function partsStep(context) {
  const { store, view } = context;
  const { design } = store;
  if (context.open) {
    const slot = SLOTS.find(item => item.key === context.open);
    if (slot)
      return chooser(context, slot, () => {
        context.open = null;
        view.highlight(null);
        context.render();
      });
  }
  const cards = SLOTS.map(slot => {
    const part = partOf(design, slot.key);
    const builtIn = slot.key === 'esc' && !part && partOf(design, 'flightController')?.escBuiltIn;
    const reason = part && misfit(design, slot.key, part);
    return element(
      'article',
      { className: 'drone-part' },
      element(
        'div',
        {},
        element('small', { textContent: slot.title }),
        element('b', {
          textContent: part?.name ?? (builtIn ? 'Uçuş kartının üstünde' : slot.required ? 'Seçilmedi' : 'Yok'),
        }),
        part ? element('span', { textContent: partSummary(part) }) : null,
        reason ? element('em', { className: 'is-warning', textContent: reason }) : null,
        part
          ? element('span', { className: 'drone-trust' }, `${trust(part)}. ${estimatedText(part)} `, sourceLink(part))
          : null,
      ),
      button(
        part ? 'Değiştir' : 'Seç',
        () => {
          context.open = slot.key;
          context.render();
        },
        { attributes: { 'aria-label': `${slot.title} değiştir` } },
      ),
    );
  });
  return element(
    'div',
    {},
    element('h2', { textContent: 'Parçalar' }),
    element('p', {
      className: 'drone-lead',
      textContent: 'Birini değiştirince ağırlık, süre ve hız yeniden hesaplanır.',
    }),
    ...cards,
    payloadList(context),
    element(
      'div',
      { className: 'drone-actions' },
      button('Elektroniği benim için seç', () => store.setDesign(completeElectronics(design))),
      button('Gövdeye geç', () => store.goTo('frame'), { className: 'is-primary' }),
    ),
  );
}
