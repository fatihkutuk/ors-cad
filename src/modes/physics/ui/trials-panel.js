// Two guided tests with the answer in plain words.

import { button, element, note, numberField, rows, section, selectField } from '../../shared/dom.js';
import { DROPS } from '../trials.js';
import { number, seconds, short } from './format.js';
import { DIRECTIONS } from './world-panel.js';

const EASIEST = 'easiest';

export function trialsPanel(ctx) {
  const { parts, prepared, view } = ctx;
  const usable = parts.filter(part => prepared.has(part.id));
  if (!usable.length) return [note('Denenecek parça yok.')];
  const chosen = usable.find(part => part.id === view.selected) ?? usable[0];
  const { trial } = view;
  const set = (name, value) => {
    trial[name] = value;
    ctx.render();
  };
  return [
    selectField({
      label: 'Denenecek parça',
      value: chosen.id,
      options: usable.map(part => [part.id, part.name]),
      onChange: ctx.select,
      hint: 'Deneme bu parçayı tek başına, zeminin üstünde yapar.',
    }),
    section(
      'Devrilme',
      element('p', {
        className: 'physics-text',
        textContent: 'Masa yavaşça eğilir. Parça hangi açıda kayar ya da devrilir?',
      }),
      selectField({
        label: 'Eğilen yan',
        value: String(trial.direction ?? EASIEST),
        options: [[EASIEST, 'En kolay devrildiği yan'], ...DIRECTIONS.map(([value, name]) => [String(value), name])],
        onChange: value => set('direction', value === EASIEST ? null : Number(value)),
      }),
      button('Devrilmeyi dene', () => ctx.runTrial('tipping', chosen), {
        className: 'is-primary',
        disabled: trial.busy,
      }),
      trial.result?.kind === 'tipping' && trial.result.id === chosen.id ? tippingAnswer(trial.result) : null,
    ),
    section(
      'Düşürme',
      element('p', {
        className: 'physics-text',
        textContent: 'Parça bırakılır. Ne hızla çarpar, kaç kez sıçrar, nasıl durur?',
      }),
      element(
        'div',
        { className: 'physics-two' },
        numberField({
          label: 'Yükseklik',
          unit: 'mm',
          value: trial.height,
          min: 1,
          max: 20000,
          onChange: value => set('height', value ?? 750),
        }),
        selectField({
          label: 'Nasıl',
          value: trial.way,
          options: DROPS.map(item => [item.id, item.name]),
          onChange: value => set('way', value),
        }),
      ),
      button('Düşürmeyi dene', () => ctx.runTrial('drop', chosen), { className: 'is-primary', disabled: trial.busy }),
      trial.result?.kind === 'drop' && trial.result.id === chosen.id ? dropAnswer(trial.result) : null,
    ),
  ];
}

const answer = (title, text, list) =>
  element(
    'div',
    { className: 'physics-answer', attributes: { role: 'status' } },
    element('b', { textContent: title }),
    element('p', { textContent: text }),
    rows(list),
  );

function tippingAnswer({ outcome, angle, theory, friction }) {
  if (theory.tips === 0)
    return answer('Düz zeminde bile duramaz.', 'Ağırlık merkezi tabanın dışında kalıyor ya da parça yuvarlak.', []);
  const degrees = value => `${number(value, 1)}°`;
  const list = [
    ['Hesapla devrilme açısı', degrees(theory.tips)],
    ['Hesapla kayma açısı', degrees(theory.slides)],
    ['Kullanılan sürtünme', number(friction, 2)],
  ];
  if (outcome === 'holds') return answer('80° eğimde bile yerinde durdu.', 'Ne kaydı ne devrildi.', list);
  if (outcome === 'tips')
    return answer(
      `${degrees(angle)} eğimde devrildi.`,
      `Ağırlık merkezi bu açıda tabanın kenarını aşıyor. ${steadiness(angle)}`,
      list,
    );
  return answer(
    `${degrees(angle)} eğimde kaydı, devrilmedi.`,
    `Sürtünme parçayı daha fazla tutamadı. Yüzey daha pürüzlü olsaydı ${degrees(theory.tips)} eğimde devrilirdi.`,
    list,
  );
}

const steadiness = angle =>
  angle < 10
    ? 'Hafif bir dokunuşla devrilir: tabanı genişlet ya da ağırlığı aşağı al.'
    : angle < 25
      ? 'Masada durur ama çarpınca devrilebilir.'
      : 'Kolay kolay devrilmez.';

const POSES = {
  same: 'Bırakıldığı yüzün üstünde durdu.',
  'upside-down': 'Baş aşağı durdu.',
  side: 'Yan yattı.',
  round: 'Sonra durdu.',
  moving: 'Deneme bittiğinde hâlâ hareket ediyordu.',
};

function dropAnswer({ impact, theory, bounces, rebound, rest, pose, height }) {
  if (impact === null) return answer('Zemine ulaşmadı.', 'Yer çekimi yokken parça düşmez.', []);
  return answer(
    `${number(impact, 2)} m/s hızla çarptı.`,
    `${bounces ? `${bounces} kez sıçradı, en çok ${short(rebound)} mm yükseldi.` : 'Sıçramadı.'} ${POSES[pose]}`,
    [
      ['Hesapla çarpma hızı', `${number(theory, 2)} m/s`],
      ['Bırakıldığı yükseklik', `${number(height)} mm`],
      rest === null ? null : ['Durana kadar', seconds(rest)],
    ],
  );
}
