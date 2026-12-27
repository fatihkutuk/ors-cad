// Step 5: the wiring plan, its checks, the settings file and a flight controller of the user's own.

import {
  BOARD_BLOCKS,
  BOARD_OPTIONS,
  BOARD_WARNING,
  boardBom,
  checkBoard,
  DEFAULT_BOARD,
  designBoard,
  drawBoard,
  drawMotorMap,
  drawWiringDiagram,
  generateArdupilotParameters,
  generateBetaflightConfig,
  REVIEW_LIST,
  toBetaflightPins,
  toKicadNetlist,
  toKicadSchematic,
} from '../../electronics/index.js';
import { button, download, element, note, selectField } from '../dom.js';

const TABS = [
  ['plan', 'Kablo planı'],
  ['motors', 'Motor yönleri'],
  ['settings', 'Kart ayarı'],
  ['board', 'Kendi kartım'],
];
const WIRE_STEPS = {
  power: 'Güç',
  motors: 'Motorlar',
  flightController: 'ESC ile kart',
  regulator: 'Gerilim düşürücü',
  receiver: 'Alıcı',
  video: 'Görüntü',
  gps: 'GPS',
  accessories: 'Buzzer ve ışık',
};
const LOGGING = { none: 'Yok', flash: 'Kart üstünde bellek', sdcard: 'Hafıza kartı' };
const TONES = { error: 'error', warning: 'warning', info: 'info' };

/** Follows "electronics.batteryConnector" style paths and returns a changed copy. */
function setPath(design, path, value) {
  const [head, ...rest] = path.split('.');
  return { ...design, [head]: rest.length ? setPath(design[head] ?? {}, rest.join('.'), value) : value };
}

function drawing(svg, label) {
  const box = element('div', {
    className: 'drone-drawing',
    attributes: { role: 'region', 'aria-label': label, tabindex: '0' },
  });
  box.innerHTML = svg;
  return box;
}

function findingCard({ store }, finding) {
  const { change } = finding.fix ?? {};
  return element(
    'article',
    { className: `drone-finding is-${TONES[finding.severity]}` },
    element('b', { textContent: finding.title }),
    element('p', { textContent: finding.message }),
    finding.fix ? element('p', { className: 'drone-fix', textContent: finding.fix.text }) : null,
    change ? button('Düzelt', () => store.setDesign(setPath(store.design, change.path, change.value))) : null,
  );
}

export function settingsFile(wiring) {
  if (wiring.parts.firmware === 'ardupilot') return { fileName: 'drone.param', ...generateArdupilotParameters(wiring) };
  return { fileName: 'drone-cli.txt', ...generateBetaflightConfig(wiring) };
}

function boardTab(context) {
  const { store, theme } = context;
  const config = { ...DEFAULT_BOARD, ...store.project.board };
  const set =
    (key, convert = value => value) =>
    value =>
      store.update({ board: { ...config, [key]: convert(value) } });
  const yesNo = (key, label) =>
    element(
      'label',
      { className: 'drone-check' },
      element('input', { type: 'checkbox', checked: config[key], onchange: event => set(key)(event.target.checked) }),
      label,
    );
  const choice = (key, label, convert = Number) =>
    selectField({
      label,
      value: String(config[key]),
      options: BOARD_OPTIONS[key].map(value => [String(value), LOGGING[value] ?? String(value)]),
      onChange: set(key, convert),
    });
  const board = designBoard(config);
  const failed = Array.isArray(board.errors) && board.errors.length > 0;
  const findings = failed ? [] : checkBoard(board);
  const block = context.boardBlock ?? 'power';
  const panel = [
    note(BOARD_WARNING, 'warning'),
    element(
      'div',
      { className: 'drone-form' },
      choice('mcu', 'İşlemci', String),
      choice('imu', 'Hareket sensörü', String),
      choice('logging', 'Kayıt', String),
      choice('motors', 'Motor çıkışı'),
      choice('maxCells', 'En çok hücre'),
      choice('mount', 'Vida aralığı, mm'),
    ),
    element(
      'div',
      { className: 'drone-checks' },
      yesNo('barometer', 'Yükseklik sensörü'),
      yesNo('osd', 'Görüntüye yazı'),
      yesNo('ledStrip', 'Işık çıkışı'),
      yesNo('buzzer', 'Buzzer'),
      yesNo('currentSensor', 'Akım ölçme'),
    ),
    ...(failed ? board.errors.map(error => note(error.message ?? error.text ?? String(error), 'error')) : []),
    ...findings.map(finding => findingCard(context, finding)),
  ];
  if (failed) return { panel, stage: null };
  const sheet = drawBoard(board, { theme, block })[0];
  const list = boardBom(board);
  panel.push(
    note(
      findings.length
        ? `${findings.length} bulgu var.`
        : 'Kural denetimi hata bulmadı. Bu, kartın çalıştığını kanıtlamaz.',
      findings.length ? 'warning' : 'info',
    ),
    element(
      'div',
      { className: 'drone-actions' },
      button('KiCad şeması indir', () => download('ucus-karti.kicad_sch', toKicadSchematic(board))),
      button('Bağlantı listesi indir', () => download('ucus-karti.net', toKicadNetlist(board))),
      button('Betaflight bacak dosyası', () => download('target.h', toBetaflightPins(board))),
      button('Parça listesi indir', () =>
        download(
          'ucus-karti-parcalar.csv',
          `\ufeff${['Adet;Parça;Üretici;Kod;Kılıf', ...list.map(row => [row.count, row.name, row.manufacturer, row.mpn, row.footprint].join(';'))].join('\r\n')}`,
          'text/csv',
        ),
      ),
    ),
    element(
      'details',
      {},
      element('summary', { textContent: 'Üretmeden önce bakılacaklar' }),
      element(
        'ul',
        {},
        REVIEW_LIST.map(text => element('li', { textContent: text })),
      ),
    ),
  );
  const tabs = element(
    'div',
    { className: 'drone-tabs', attributes: { role: 'tablist' } },
    Object.entries(BOARD_BLOCKS)
      .filter(([id]) => (id !== 'osd' || config.osd) && (id !== 'storage' || config.logging !== 'none'))
      .map(([id, name]) =>
        button(
          name,
          () => {
            context.boardBlock = id;
            context.render();
          },
          { attributes: { role: 'tab', 'aria-selected': String(id === block) } },
        ),
      ),
  );
  return {
    panel,
    stage: element(
      'div',
      { className: 'drone-sheet' },
      tabs,
      sheet ? drawing(sheet.svg, 'Uçuş kartı devresi') : note('Bu bölüm bu kartta yok.'),
    ),
  };
}

export function wiringStep(context) {
  const { store, view, theme } = context;
  const { wiring, findings } = store.wiring;
  const tab = context.wiringTab ?? 'plan';
  const errors = findings.filter(finding => finding.severity === 'error').length;
  view.highlight(null);
  const tabs = element(
    'div',
    { className: 'drone-tabs', attributes: { role: 'tablist' } },
    TABS.map(([id, name]) =>
      button(
        name,
        () => {
          context.wiringTab = id;
          context.render();
        },
        { attributes: { role: 'tab', 'aria-selected': String(id === tab) } },
      ),
    ),
  );
  let panel = [];
  let stage = null;

  if (tab === 'plan') {
    const steps = [...new Set(wiring.wires.map(wire => wire.step).filter(Boolean))];
    const shown = steps.includes(context.wireStep) ? context.wireStep : null;
    stage = drawing(drawWiringDiagram(wiring, { theme, highlight: shown ? { step: shown } : null }).svg, 'Kablo planı');
    panel = [
      note(
        errors ? `${errors} hata var. Düzeltmeden pil takma.` : 'Bağlantılar kurallara uyuyor.',
        errors ? 'error' : 'good',
      ),
      element(
        'div',
        { className: 'drone-chips' },
        button(
          'Hepsi',
          () => {
            context.wireStep = null;
            context.render();
          },
          { attributes: { 'aria-pressed': String(!shown) } },
        ),
        steps.map(step =>
          button(
            WIRE_STEPS[step] ?? step,
            () => {
              context.wireStep = step;
              context.render();
            },
            { attributes: { 'aria-pressed': String(step === shown) } },
          ),
        ),
      ),
      ...findings.map(finding => findingCard(context, finding)),
      ...wiring.notes.map(text => note(text.text ?? text)),
      button('Çizimi indir (SVG)', () =>
        download('kablo-plani.svg', drawWiringDiagram(wiring, { theme: 'light' }).svg, 'image/svg+xml'),
      ),
    ];
  } else if (tab === 'motors') {
    const map = drawMotorMap(wiring.layout, { theme });
    stage = drawing(map.svg ?? map, 'Motor sırası ve dönüş yönleri');
    panel = [
      note('Motor sırası ve dönüş yönü yanlışsa drone kalkarken takla atar. Pervaneleri takmadan denetle.', 'warning'),
      element(
        'ul',
        { className: 'drone-list' },
        wiring.layout.motors.map(motor =>
          element('li', {
            textContent: `Motor ${motor.number}: ${motor.label}, ${motor.direction === 'CW' ? 'saat yönü' : 'saat yönünün tersi'}`,
          }),
        ),
      ),
    ];
  } else if (tab === 'settings') {
    const file = settingsFile(wiring);
    stage = element('pre', { className: 'drone-code', textContent: file.text, tabIndex: 0 });
    const name = wiring.parts.firmware === 'ardupilot' ? 'ArduPilot' : 'Betaflight';
    panel = [
      note(`${name} için ilk ayar dosyası. Pervaneler sökülüyken yükle.`, 'warning'),
      ...file.notes.map(text => note(text)),
      button('Ayar dosyasını indir', () => download(file.fileName, file.text), { className: 'is-primary' }),
    ];
  } else {
    ({ panel, stage } = boardTab(context));
  }
  return {
    stage,
    panel: element(
      'div',
      {},
      element('h2', { textContent: 'Kablo ve devre' }),
      tabs,
      panel,
      element(
        'div',
        { className: 'drone-actions' },
        button('Uçuşu dene', () => store.goTo('fly'), { className: 'is-primary' }),
      ),
    ),
  };
}
