// The drone mode: a full screen of its own over the CAD screen.
// The host hands in what the mode needs and the mode never touches the CAD document itself.

import './drone.css';
import { partOf } from '../parts.js';
import { button, element } from './dom.js';
import { mass, minutes, number, speed } from './format.js';
import { createStore } from './store.js';
import { createView } from './view.js';
import { buildStep } from './steps/build.js';
import { flyStep } from './steps/fly.js';
import { frameStep } from './steps/frame.js';
import { performanceStep } from './steps/performance.js';
import { partsStep } from './steps/parts.js';
import { propellerStep } from './steps/propeller.js';
import { purposeStep } from './steps/purpose.js';
import { wiringStep } from './steps/wiring.js';

const STEPS = [
  ['purpose', 'Amaç', purposeStep],
  ['parts', 'Parçalar', partsStep],
  ['frame', 'Gövde', frameStep],
  ['propeller', 'Pervane', propellerStep],
  ['performance', 'Hesap', performanceStep],
  ['wiring', 'Kablo', wiringStep],
  ['fly', 'Uçur', flyStep],
  ['build', 'Yap', buildStep],
];
const SLOT_OF_GROUP = { motor: 'motor', propeller: 'propeller', battery: 'battery' };
const SLOT_OF_PART = {
  esc: 'esc',
  'flight-controller': 'flightController',
  receiver: 'receiver',
  camera: 'video',
  lens: 'video',
  antenna: 'video',
  gps: 'gps',
};

/**
 * host: { data, save(data), theme(): 'light' | 'dark', addToCad({ name, solids }), suggestName(name), leave() }.
 * Returns { close(), refreshTheme(), toast(text, isError), snapshot(), store }.
 */
export function openDroneMode(host) {
  const store = createStore(host.data, host.save);
  const canvas = element('canvas', { attributes: { 'aria-label': "Drone'un 3B görünümü" } });
  const stats = element('div', { className: 'drone-stats' });
  const warnings = element('div', { className: 'drone-warnings' });
  const overlay = element('div', { className: 'drone-overlay', hidden: true });
  const stage = element('section', { className: 'drone-stage' }, canvas, stats, warnings, overlay);
  const panel = element('aside', { className: 'drone-panel' });
  const steps = element('nav', { className: 'drone-nav', attributes: { 'aria-label': 'Drone adımları' } });
  const undo = button('Geri al', () => store.undo(), { title: 'Ctrl Z' });
  const redo = button('Yinele', () => store.redo(), { title: 'Ctrl Y' });
  const header = element(
    'header',
    { className: 'drone-header' },
    button('← Tasarıma dön', () => host.leave(), { id: 'droneLeave' }),
    element('strong', { textContent: 'Drone tasarımcısı' }),
    steps,
    undo,
    redo,
  );
  const message = element('div', { className: 'drone-toast', attributes: { role: 'status' } });
  let messageTimer = 0;
  function toast(text, isError = false) {
    message.textContent = text;
    message.classList.toggle('is-error', isError);
    clearTimeout(messageTimer);
    messageTimer = setTimeout(
      () => {
        message.textContent = '';
      },
      isError ? 9000 : 4500,
    );
  }
  const root = element(
    'div',
    { id: 'droneMode', attributes: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Drone tasarımcısı' } },
    header,
    element('div', { className: 'drone-body' }, panel, stage),
    message,
  );
  document.body.append(root);

  let active = null;
  let shownStep = null;
  let shownPage = null;
  const view = createView(canvas, {
    onPick(part) {
      const slot = SLOT_OF_GROUP[part.group] ?? SLOT_OF_PART[part.id];
      if (slot) {
        context.open = slot;
        store.goTo('parts');
      } else if (part.group === 'frame') store.goTo('frame');
    },
  });
  const context = {
    store,
    view,
    host,
    toast,
    open: null,
    get theme() {
      return host.theme();
    },
    render: () => render(),
    /** Flight settings are kept, but changing them must not restart the flight. */
    keepFlight(flight) {
      store.project.flight = flight;
      host.save(store.project);
    },
  };

  function drawSteps() {
    const { step, design } = store.project;
    steps.replaceChildren(
      ...STEPS.map(([id, title], index) =>
        button(
          `${index + 1}. ${title}`,
          () => {
            context.open = null;
            store.goTo(id);
          },
          {
            disabled: !design && id !== 'purpose',
            attributes: { 'aria-current': String(id === step) },
            dataset: { step: id },
          },
        ),
      ),
    );
  }

  function drawStats() {
    const { results, project } = store;
    const visible = Boolean(results) && !['purpose', 'fly'].includes(project.step);
    stats.hidden = !visible;
    warnings.hidden = !visible;
    if (!visible) return;
    const { performance } = results;
    const { hover } = performance;
    const values = [
      ['Ağırlık', mass(performance.mass * 1000)],
      ['Havada kalma', performance.canHover ? minutes(hover.minutes) : 'Kalkamaz'],
      ['İtki / ağırlık', `${number(performance.thrustToWeight, 1)} kat`],
      ['En yüksek hız', speed(performance.maximumSpeed)],
      ['Dayandığı rüzgâr', `${number(performance.maximumWind)} m/s`],
      ['Menzil', `${number(performance.bestRange?.range, 1)} km`],
      ['Kaldıracağı ek yük', mass(Math.max(0, performance.payloadMargin * 1000))],
    ];
    stats.replaceChildren(
      ...values.map(([name, value]) => element('span', {}, element('b', { textContent: value }), name)),
    );
    const sorted = [...performance.warnings].sort(
      (first, second) => LEVELS.indexOf(first.level) - LEVELS.indexOf(second.level),
    );
    warnings.replaceChildren(
      ...sorted
        .slice(0, 4)
        .map(warning => element('p', { className: `is-${warning.level}`, textContent: warning.text })),
    );
  }

  function render() {
    const { step } = store.project;
    drawSteps();
    if (active?.keepOnRefresh && shownStep === step) return;
    active?.dispose?.();
    const scroll = shownStep === step ? panel.scrollTop : 0;
    const make = STEPS.find(([id]) => id === step)[2];
    try {
      const made = make(context);
      active = made instanceof Node ? { panel: made } : made;
    } catch (error) {
      active = {
        panel: element('p', { className: 'drone-note is-error', textContent: `Bu adım açılamadı: ${error.message}` }),
      };
      console.error(error);
    }
    panel.replaceChildren(active.panel);
    overlay.replaceChildren(...(active.stage ? [active.stage] : []));
    overlay.hidden = !active.stage;
    panel.scrollTop = scroll;
    // A new page starts at its top; the same page keeps its place while boxes are ticked
    const tab = panel.querySelector('[role="tab"][aria-selected="true"]')?.textContent;
    const page = [step, tab, overlay.querySelector('h2')?.textContent].join('/');
    if (shownPage !== page) overlay.scrollTop = 0;
    shownPage = page;
    shownStep = step;
  }

  function refresh() {
    const { results, design } = store;
    if (results && store.shownDesign !== design) {
      store.shownDesign = design;
      view.show(results.airframe, results.resolved, partOf(design, 'propeller'));
    }
    drawStats();
    render();
  }

  function keyDown(event) {
    const typing = event.target.matches?.('input, textarea, select');
    if (!(event.ctrlKey || event.metaKey) || typing) return;
    const key = event.key.toLowerCase();
    if (key === 'z') {
      event.preventDefault();
      if (event.shiftKey) store.redo();
      else store.undo();
    } else if (key === 'y') {
      event.preventDefault();
      store.redo();
    }
  }

  // The CAD screen must not hear the keys of this mode
  root.addEventListener('keydown', event => {
    keyDown(event);
  });
  const unsubscribe = store.subscribe(refresh);
  refresh();
  return {
    store,
    context,
    toast,
    snapshot: () => (store.results ? view.snapshot(320, 220) : null),
    active: () => active,
    refreshTheme() {
      view.paintTheme();
      render();
    },
    close() {
      unsubscribe();
      clearTimeout(messageTimer);
      active?.dispose?.();
      view.dispose();
      root.remove();
    },
  };
}

const LEVELS = ['error', 'warning', 'info'];
