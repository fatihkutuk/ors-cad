// Step 7: shopping list, build steps and flying rules. This is where the design becomes a real drone.

import {
  BOM_CATEGORIES,
  bomToCsv,
  buildBom,
  buildGuide,
  flightRules,
  GUIDE_PHASES,
  REGULATION_NOTE,
  REGULATION_SOURCE,
  drawMotorMap,
  drawWiringDiagram,
} from '../../electronics/index.js';
import { resolveMaterial } from '../../engine/index.js';
import { button, download, element, note } from '../dom.js';
import { mass } from '../format.js';

const TABS = [
  ['shopping', 'Sipariş listesi'],
  ['guide', 'Yapım adımları'],
  ['rules', 'Uçuş kuralları'],
];

/** The frame pieces that the user makes, counted by name. */
export function madeParts({ design, results }) {
  const { name: material, process } = resolveMaterial(design.frame.material, design.frame.process);
  const made = { material, process: process.id };
  const { frame } = results.resolved;
  const count = name => results.airframe.filter(part => part.make && !part.hole && part.name === name).length;
  const arms = count('Kol');
  return [
    { name: 'Gövde plakası', count: 3, ...made, mass: Math.round((frame.plateMass / 3) * 10000) / 10 },
    { name: 'Kol', count: arms, ...made, mass: Math.round(frame.armMass * 10000) / 10 },
    { name: 'Ayak', count: count('Ayak'), ...made },
  ];
}

function searchUrl(text) {
  return `https://www.google.com/search?q=${encodeURIComponent(text)}`;
}

function tick(store, id, label) {
  return element('input', {
    type: 'checkbox',
    checked: Boolean(store.project.done[id]),
    attributes: { 'aria-label': label },
    onchange: event => store.setDone(id, event.target.checked),
  });
}

function shoppingTab({ store, wiring }) {
  const list = buildBom(wiring, { madeParts: madeParts(store) });
  const groups = Object.entries(BOM_CATEGORIES).map(([id, title]) => {
    const items = list.filter(row => row.category === id);
    if (!items.length) return null;
    return element(
      'section',
      {},
      element('h3', { textContent: title }),
      element(
        'table',
        { className: 'drone-table' },
        element(
          'tbody',
          {},
          items.map(row =>
            element(
              'tr',
              {},
              element('td', {}, tick(store, `buy:${row.id}`, `${row.name} alındı`)),
              element('td', { className: 'drone-count', textContent: `${row.count} ${row.unit}` }),
              element(
                'td',
                {},
                element('b', { textContent: row.name }),
                row.spec ? element('span', { textContent: row.spec }) : null,
                element('small', { textContent: row.why }),
              ),
              element(
                'td',
                {},
                row.search
                  ? element('a', {
                      href: searchUrl(row.search),
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      textContent: 'Ara',
                      attributes: { 'aria-label': `${row.name} ara` },
                    })
                  : null,
              ),
            ),
          ),
        ),
      ),
    );
  });
  return {
    stage: element('div', { className: 'drone-page' }, element('h2', { textContent: 'Sipariş listesi' }), groups),
    panel: [
      note(
        'Sipariş vermeden önce "Uçuş kuralları"nı oku. Türkiye\'de sertifikasız yazılımla dışarıda uçmak yasak; kendi yaptığın drone için SHGM\'ye sor.',
        'warning',
      ),
      element('p', {
        className: 'drone-lead',
        textContent: 'Aldıklarını işaretle. "Ara" düğmesi parçayı internette arar; satın almayı sen yaparsın.',
      }),
      button('Listeyi indir (Excel)', () => download('drone-siparis.csv', bomToCsv(list), 'text/csv'), {
        className: 'is-primary',
      }),
      note(
        'Fiyat ve stok bilgisi yoktur. Ağırlık ya da ölçü farklıysa Parçalar adımında kendi parçanı yaz, hesap yenilensin.',
      ),
    ],
  };
}

function guideTab(context) {
  const { store, wiring, theme } = context;
  const guide = buildGuide(wiring, {
    takeoffMass: store.results.performance.mass * 1000,
    madeParts: madeParts(store),
  });
  if (guide.error) return { stage: null, panel: [note(guide.error, 'error')] };
  const firstOpen = guide.steps.findIndex(step => !store.project.done[`step:${step.id}`]);
  const at = Math.min(context.guideStep ?? Math.max(firstOpen, 0), guide.steps.length - 1);
  const step = guide.steps[at];
  const show = index => {
    context.guideStep = index;
    context.render();
  };
  const finished = guide.steps.filter(item => store.project.done[`step:${item.id}`]).length;

  const picture =
    step.highlight &&
    (step.highlight.map
      ? drawMotorMap(wiring.layout, { theme })
      : drawWiringDiagram(wiring, { theme, highlight: step.highlight }));
  const image = picture ? element('div', { className: 'drone-drawing is-inline' }) : null;
  if (image) image.innerHTML = picture.svg ?? picture;

  const stage = element(
    'div',
    { className: 'drone-page' },
    element('small', { textContent: `${GUIDE_PHASES[step.phase]} · ${at + 1} / ${guide.steps.length}` }),
    element('h2', { textContent: step.title }),
    step.warning ? note(step.warning, 'warning') : null,
    element(
      'ol',
      { className: 'drone-steps' },
      step.actions.map(text => element('li', { textContent: text })),
    ),
    step.items
      ? element(
          'ul',
          { className: 'drone-list' },
          step.items.map(item => element('li', { textContent: item.text })),
        )
      : null,
    image,
    step.code
      ? element(
          'div',
          {},
          element('pre', { className: 'drone-code', textContent: step.code.text }),
          button('Ayar dosyasını indir', () => download(step.code.fileName, step.code.text)),
        )
      : null,
    step.links.map(link =>
      element(
        'p',
        {},
        element('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer', textContent: link.title }),
      ),
    ),
    step.checks.length
      ? element(
          'section',
          {},
          element('h3', { textContent: 'Geçmeden önce bak' }),
          element(
            'ul',
            { className: 'drone-list' },
            step.checks.map(text => element('li', { textContent: text })),
          ),
        )
      : null,
    step.troubles.length
      ? element(
          'details',
          {},
          element('summary', { textContent: 'Bir sorun mu var?' }),
          step.troubles.map(trouble =>
            element('p', {}, element('b', { textContent: `${trouble.sign} ` }), trouble.fix),
          ),
        )
      : null,
    element(
      'div',
      { className: 'drone-actions' },
      at > 0 ? button('Önceki', () => show(at - 1)) : null,
      button(
        at + 1 < guide.steps.length ? 'Bitti, sonraki adım' : 'Bitti',
        () => {
          store.setDone(`step:${step.id}`, true);
          show(Math.min(at + 1, guide.steps.length - 1));
        },
        { className: 'is-primary', id: 'droneStepDone' },
      ),
    ),
  );
  const panel = [
    element('p', { className: 'drone-lead', textContent: `${finished} / ${guide.steps.length} adım bitti.` }),
    element(
      'ol',
      { className: 'drone-index' },
      guide.steps.map((item, index) =>
        element(
          'li',
          { className: store.project.done[`step:${item.id}`] ? 'is-done' : '' },
          button(item.title, () => show(index), { attributes: { 'aria-current': String(index === at) } }),
        ),
      ),
    ),
  ];
  return { stage, panel };
}

function rulesTab({ store }) {
  const grams = store.results.performance.mass * 1000;
  return {
    stage: element(
      'div',
      { className: 'drone-page' },
      element('h2', { textContent: `${mass(grams)} drone için kurallar` }),
      element(
        'ul',
        { className: 'drone-list' },
        flightRules(grams).map(rule =>
          element('li', {}, rule.text, element('small', { textContent: ` ${rule.article}` })),
        ),
      ),
      note(REGULATION_NOTE, 'warning'),
      element(
        'p',
        {},
        element('a', {
          href: REGULATION_SOURCE.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          textContent: REGULATION_SOURCE.title,
        }),
      ),
    ),
    panel: [
      element('p', {
        className: 'drone-lead',
        textContent: "Türkiye'deki kurallar, tasarımının kalkış ağırlığına göre.",
      }),
    ],
  };
}

export function buildStep(context) {
  const { store, view } = context;
  const { wiring, findings } = store.wiring;
  const tab = context.buildTab ?? 'shopping';
  view.highlight(null);
  const errors = findings.filter(finding => finding.severity === 'error').length;
  const tabs = element(
    'div',
    { className: 'drone-tabs', attributes: { role: 'tablist' } },
    TABS.map(([id, name]) =>
      button(
        name,
        () => {
          context.buildTab = id;
          context.render();
        },
        { attributes: { role: 'tab', 'aria-selected': String(id === tab) } },
      ),
    ),
  );
  const make = { shopping: shoppingTab, guide: guideTab, rules: rulesTab }[tab];
  const { stage, panel } = make({
    ...context,
    get guideStep() {
      return context.guideStep;
    },
    set guideStep(value) {
      context.guideStep = value;
    },
    wiring,
  });
  return {
    stage,
    panel: element(
      'div',
      {},
      element('h2', { textContent: 'Yap ve uçur' }),
      tabs,
      errors ? note(`Kablo planında ${errors} hata var. Sipariş vermeden önce Kablo adımında düzelt.`, 'error') : null,
      panel,
    ),
  };
}
