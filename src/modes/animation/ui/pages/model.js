// First page: what is going to move, and how a ready character looks.

import { button, element, note, section, selectField, sliderField } from '../../../shared/dom.js';
import { measureParts, proposeRig } from '../../cad-rig.js';
import { CHARACTERS, optionsOf } from '../../characters/index.js';
import { proposeFit } from '../../fit.js';
import { changeFigure, changeWork, createWork } from '../../project.js';
import { characterPicture } from '../character-pictures.js';

export const revisionsOf = parts => Object.fromEntries(parts.map(part => [part.id, part.revision]));

export function modelPage(app) {
  const { store, studio } = app;
  const { active, works } = store.project;
  const { parts } = studio.context;

  function open(id, extra) {
    studio.state.playing = false;
    studio.selectKeys([]);
    studio.state.time = 0;
    if (works[id]) store.update({ active: id });
    else store.update(project => ({ active: id, works: { ...project.works, [id]: createWork(id, extra()) } }));
  }
  const card = (id, label, picture, onclick) =>
    button('', onclick, {
      className: 'animation-card',
      dataset: { subject: id },
      attributes: { 'aria-pressed': String(id === active || (id === 'design' && active === 'bending')) },
      innerHTML: `${picture}<span>${label}</span>`,
    });

  const cards = element(
    'div',
    { className: 'animation-cards' },
    ...Object.entries(CHARACTERS).map(([id, { label }]) =>
      card(id, label, characterPicture(id), () => open(id, () => ({ options: {} }))),
    ),
    parts.length
      ? card('design', 'Tasarımım', characterPicture('design'), () => {
          // Several parts are a machine and stay stiff; a single body is asked about below
          if (works.bending && !works.design) open('bending');
          else {
            open('design', () => ({ rig: proposeRig(measureParts(parts)) }));
            if (parts.length > 1) app.goTo('skeleton');
          }
        })
      : null,
  );

  return [
    element('h2', { textContent: 'Ne hareket edecek?' }),
    cards,
    parts.length ? null : note('Kendi çizimini de hareket ettirebilirsin: önce tasarım ekranında bir şey çiz.'),
    active === 'design' || active === 'bending' ? designChoice(app, open) : null,
    CHARACTERS[active] ? characterChoices(app, active) : null,
  ];
}

function designChoice(app, open) {
  const { store, studio } = app;
  const { active } = store.project;
  const { parts } = studio.context;
  const choice = (id, title, text, onclick) =>
    button('', onclick, {
      className: 'animation-choice',
      dataset: { subject: id === 'design' ? 'stiff' : 'bending' },
      attributes: { 'aria-pressed': String(id === active) },
      innerHTML: `<span>${title}</span><small>${text}</small>`,
    });
  return section(
    'Parçalar nasıl davransın?',
    element(
      'div',
      { className: 'animation-choices' },
      choice('design', 'Sert kalsın', 'Robot kol, makine: her parça bütün olarak döner', () =>
        open('design', () => ({ rig: proposeRig(measureParts(parts)) })),
      ),
      choice('bending', 'Bükülsün', 'Çizdiğin figür: gövde eklemlerden eğilir', () => {
        open('bending', () => ({ fit: proposeFit(parts), revisions: revisionsOf(parts) }));
        app.goTo('skeleton');
      }),
    ),
    parts.length === 1 && active === 'design'
      ? note('Tasarımın tek parça. Kol ve bacağı olan bir figürse “Bükülsün” seçeneğini kullan.')
      : null,
  );
}

function characterChoices(app, id) {
  const { store, studio } = app;
  const { sliders, choices, colors, defaults } = CHARACTERS[id];
  const options = optionsOf(id, studio.work.options);
  const set = changes => store.update(changeFigure({ options: { ...studio.work.options, ...changes } }));
  const paint = changes => store.update(changeWork(work => ({ options: { ...work.options, ...changes } })));
  return element(
    'div',
    {},
    section(
      'Ölçüler',
      ...sliders.map(({ id: key, ...slider }) =>
        sliderField({ ...slider, value: options[key], onChange: value => set({ [key]: value }) }),
      ),
      ...choices.map(({ id: key, label, values }) =>
        selectField({ label, value: options[key], options: values, onChange: value => set({ [key]: value }) }),
      ),
    ),
    section(
      'Renkler',
      element(
        'div',
        { className: 'animation-colors' },
        ...colors.map(([key, label]) => {
          const input = element('input', {
            type: 'color',
            value: options[key],
            dataset: { color: key },
            onchange: () => paint({ [key]: input.value }),
          });
          return element('label', {}, input, element('span', { textContent: label }));
        }),
      ),
      button('Başlangıç görünüşüne dön', () => store.update(changeFigure({ options: {} })), {
        disabled: Object.entries(options).every(([key, value]) => defaults[key] === value),
      }),
    ),
  );
}
