// Every tool is defined once in TOOL. The strip, "Tüm araçlar", the search and the shortcut list are fed from it.
import { MODES } from '../modes/registry.js';
import { icon } from '../ui/icons.js';
import { S, selections } from './state.js';
import { save } from './files.js';
import { copyIt, paste, duplicatePart, erase, changeMode, combine, solve } from './actions.js';
import { startSketch } from './sketchBridge.js';
import { openGear, openScrew, openAssembly, closeTemporary, openMotion } from './panels.js';
import { openHole, holeShort } from './holes.js';
import { openArray } from './pattern.js';
import { dropToPlate, layDown } from './placement.js';
import { closeSuggestion } from './suggestions.js';
import { viewSettings } from './view.js';
import { app, $ } from './context.js';

const exists = () => S.doc.nodes.length;
const hasGroup = () => selections().some(d => d.type === 'group');
const n_ = n => () => S.selected.size >= n;

// id: [name, shortcut, run, usable now?, search words, takes a typed size in the search (1: mm, '°': degrees)]
export const TOOL = {
  save: ['Kaydet', 'Ctrl+S', () => save(), exists, 'bulut hesap sakla'],
  copy: ['Kopyala', 'Ctrl+C', () => copyIt(), n_(1), ''],
  paste: ['Yapıştır', 'Ctrl+V', () => paste(), () => !!S.clipboard, ''],
  duplicatePart: ['Çoğalt', 'Ctrl+D', () => duplicatePart(), n_(1), 'copy'],
  erase: ['Sil', 'Delete', () => erase(), n_(1), 'kaldır'],
  back: ['Geri al', 'Ctrl+Z', () => S.back(), () => S.canUndo(), 'undo'],
  forward: ['Yinele', 'Ctrl+Y', () => S.forward(), () => S.canRedo(), 'redo'],
  drawing: ['Eskiz', 'E', () => startSketch(), () => true, 'çiz çizim 2b sketch'],
  loft: ['Geçiş', '', () => startSketch('loft'), () => true, 'loft kesitler arası koni kare daire birleştir'],
  sweep: ['Süpür', '', () => startSketch('sweep'), () => true, 'sweep süpürme yol boyunca kesit ray profil'],
  measure: ['Ölç', 'R', () => changeMode('measure'), () => true, 'ölçü mesafe uzunluk açı çap aralık cetvel'],
  fillet: ['Yuvarla', 'Y', v => app.tool.startUp('fillet', v), exists, 'kenar köşe radius fillet kavis', 1],
  chamfer: ['Pah', 'P', v => app.tool.startUp('chamfer', v), exists, 'kenar eğik chamfer', 1],
  pull: ['Çek', 'Q', () => app.tool.startUp('pull'), exists, 'yüz uzat kısalt extrude'],
  shell: ['İçini boşalt', 'K', v => app.tool.startUp('shell', v), exists, 'kabuk oyuk et kalınlığı shell', 1],
  taper: ['Eğim', '', v => app.tool.startUp('taper', v), exists, 'draft kalıp açısı yan yüz konik eğ', '°'],
  split: ['Böl', 'B', () => app.tool.startUp('split'), n_(1), 'kes ikiye pim'],
  ...Object.fromEntries(
    MODES.map(mode => [
      `mode-${mode.id}`,
      [mode.command ?? `${mode.title} tasarla`, '', () => app.modes.open(mode.id), () => true, mode.search],
    ]),
  ),
  gear: [
    'Dişli',
    'G',
    () => openGear(),
    () => true,
    'eş dişli ekle kavrama modül oran redüktör dizi diş sayısı eksen aralığı konik sonsuz vida kremayer helis gear',
  ],
  screw: [
    'Akıllı vida',
    'V',
    () => openScrew(),
    exists,
    'cıvata somun metrik m3 m4 m5 havşa imbus alyan yuva delik bağlantı pirinç insert',
  ],
  hole: ['Delik aç', 'O', () => openHole(), n_(1), 'kes çıkar oy boşluk'],
  combine: ['Birleştir', 'Ctrl+G', () => combine(), n_(2), 'grup topla'],
  intersection: ['Kesiştir', 'Ctrl+I', () => combine('intersection'), n_(2), 'shared'],
  solve: ['Çöz', 'Ctrl+Shift+G', () => solve(), hasGroup, 'ayır grup'],
  cutter: ['Katı / kesici', 'H', () => holeShort(), n_(1), 'delik yap'],
  align: ['Hizala', 'L', () => changeMode('align'), n_(2), 'centred'],
  mirrorPart: ['Aynala', 'M', () => changeMode('mirrorPart'), n_(1), 'simetri ters'],
  array: ['Diz', '', () => openArray(), n_(1), 'ızgara sıra daire tekrar'],
  surface: ['Yüzeye koy', 'C', () => app.palette.putOnSurface(), n_(1), 'oturt'],
  download: ['Tablaya', 'D', () => dropToPlate(), n_(1), 'indir düşür'],
  layDown: ['Baskıya göre çevir', '', () => layDown(), exists, 'yatır destek desteksiz çıkıntı yön duruş otomatik'],
  assembly: [
    'Montajla',
    '',
    () => openAssembly(),
    () => S.doc.nodes.length > 1,
    'birleştir otomatik yerine oturt montaj assembly tak geçir set pompa kendiliğinden',
  ],
  distribute: [
    'Baskıya diz',
    '',
    () => {
      closeTemporary();
      closeSuggestion();
      app.assembly.distribute();
    },
    () => !!S.doc.assembly,
    'montajı dağıt sök tabla yerleştir ayır',
  ],
  motion: [
    'Hareket',
    '',
    () => openMotion(),
    exists,
    'dişli döndür çalıştır animasyon mekanizma motor simülasyon oynat',
  ],
  collision: ['Çakışma', '', () => app.tool.collision(), () => exists() > 1, 'iç içe kontrol'],
  section2d: ['Kesit', '', () => viewSettings('section2d'), exists, 'içini gör'],
  overhang: ['Çıkıntı', '', () => viewSettings('overhang'), exists, 'destek overhang'],
};

const GROUPED = [
  ['Düzen', ['save', 'copy', 'paste', 'duplicatePart', 'array', 'erase']],
  ['Çizim', ['drawing', 'loft', 'sweep']],
  ['Biçim', ['fillet', 'chamfer', 'pull', 'taper', 'shell', 'split']],
  ['Birleşim', ['assembly', 'distribute', 'gear', 'screw', 'hole', 'combine', 'intersection', 'solve', 'cutter']],
  ['Yer', ['align', 'mirrorPart', 'surface', 'download', 'layDown']],
  ['Kontrol', ['measure', 'motion', 'section2d', 'collision', 'overhang']],
];

function toolButton(a, { plain, identity = true } = {}) {
  const [name, keyPress, is] = TOOL[a],
    b = document.createElement('button');
  if (identity) b.id = 'a-' + a;
  if (plain) {
    b.className = 'iconOnly';
    b.ariaLabel = name;
  }
  b.dataset.helper = a;
  b.dataset.name = `${name}|${keyPress}`;
  b.innerHTML = icon(a) + (plain ? '' : `<span>${name}</span>`);
  b.onclick = () => {
    $('#allToolsDialog').hidden = true;
    if (a !== 'screw') app.screw.close();
    if (a !== 'gear') app.gear.close();
    is();
  };
  return b;
}

const separator = () => document.createElement('hr');

let stripSignature = '';

export function drawToolbar() {
  const n = S.selected.size,
    l = !exists()
      ? []
      : !n
        ? [
            'fillet',
            'chamfer',
            'pull',
            'shell',
            'screw',
            ...(S.doc.nodes.length > 1 ? ['', 'assembly'] : []),
            ...(S.doc.assembly ? ['distribute'] : []),
            ...(!S.doc.assembly && app.gear.any() ? ['gear'] : []),
            ...(app.motion.var() ? ['motion'] : []),
          ]
        : n === 1
          ? [
              ...(selections().some(app.gear.isGear)
                ? ['gear', '', 'fillet', 'chamfer', 'pull']
                : ['fillet', 'chamfer', 'pull', 'shell']),
              'hole',
              ...(hasGroup() ? ['solve'] : []),
              '',
              'mirrorPart',
              'array',
              'download',
            ]
          : [
              ...(n === 2 && selections().every(app.gear.isGear) ? ['gear', ''] : []),
              'assembly',
              'hole',
              'combine',
              'intersection',
              '',
              'align',
              'mirrorPart',
              'collision',
            ],
    im = l.join();
  if (im !== stripSignature) {
    stripSignature = im;
    $('#contextTools').replaceChildren(...l.map(a => (a ? toolButton(a) : separator())));
  }
  const open = {
    align: app.T.mode === 'align',
    mirrorPart: app.T.mode === 'mirrorPart',
    measure: app.T.mode === 'measure',
    hole: app.T.mode === 'hole',
    section2d: app.G.setting.section2d,
    overhang: app.G.setting.overhang,
    surface: app.palette.putting(),
    screw: app.screw.isOpen(),
    gear: app.gear.isOpen(),
    motion: app.motion.isOpen(),
    assembly: app.assembly.isOpen(),
    [app.tool.active()]: true,
  };
  document.querySelectorAll('[data-helper]').forEach(b => {
    const a = b.dataset.helper;
    b.disabled = !TOOL[a][3]();
    b.classList.toggle('isOpen', !!open[a]);
    if (a === 'cutter')
      b.lastChild.textContent =
        n && selections().every(d => d.operation === 'hole') ? 'Katıya çevir' : 'Kesiciye çevir';
  });
}

export function setupToolbar() {
  for (const mode of MODES) {
    const button = Object.assign(document.createElement('button'), {
      id: `mode-${mode.id}`,
      title: mode.hint,
      onclick: () => app.modes.open(mode.id),
    });
    button.innerHTML = `${icon(mode.icon, 18)}<span>${mode.title}</span>`;
    $('#modes').append(button);
  }
  $('#fixedTools').append(
    ...['copy', 'paste', 'duplicatePart', 'erase'].map(a => toolButton(a, { plain: 1 })),
    separator(),
    ...['back', 'forward'].map(a => toolButton(a, { plain: 1 })),
    separator(),
    toolButton('drawing'),
    toolButton('measure'),
    separator(),
  );
  $('#allToolsDialog').append(
    ...GROUPED.map(([t, l]) => {
      const d = document.createElement('div');
      d.append(
        Object.assign(document.createElement('h2'), { textContent: t }),
        ...l.map(a => toolButton(a, { identity: false })),
      );
      return d;
    }),
  );
  document.querySelectorAll('[data-s]').forEach(b => {
    if (b.tagName === 'I') {
      b.innerHTML = icon(b.dataset.s, 22);
      return;
    }
    const t = [...b.childNodes].find(c => c.nodeType === 3 && c.textContent.trim());
    if (t) {
      const y = document.createElement('span');
      y.textContent = t.textContent;
      t.replaceWith(y);
    }
    b.insertAdjacentHTML('afterbegin', icon(b.dataset.s, 18));
  });
}
