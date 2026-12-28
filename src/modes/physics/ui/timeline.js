// The bar under the stage: play, step, rewind, the recorded time, slow motion and saving the movement.

import { button, element } from '../../shared/dom.js';
import { seconds } from './format.js';

const SPEEDS = [
  [1, '1×', 'Gerçek hız'],
  [0.25, '¼×', 'Dört kat yavaş'],
  [0.1, '⅒×', 'On kat yavaş'],
];

/** actions: { toggle, step, rewind, seek(time), speed(value), saveModel, saveTable }. */
export function createTimeline(actions) {
  const rewind = button('Başa al', actions.rewind, { title: 'Home' });
  const play = button('Oynat', actions.toggle, { className: 'is-primary physics-play', title: 'Boşluk tuşu' });
  const step = button('Bir adım', actions.step, { title: 'Sağ ok: saniyenin 120’de biri kadar ilerler' });
  const slider = element('input', {
    type: 'range',
    min: 0,
    max: 1,
    step: 'any',
    value: 0,
    oninput: () => actions.seek(Number(slider.value)),
    attributes: { 'aria-label': 'Kaydedilen zaman' },
  });
  const clock = element('output', { className: 'physics-clock' });
  const speeds = element(
    'div',
    { className: 'physics-choice', attributes: { role: 'group', 'aria-label': 'Oynatma hızı' } },
    SPEEDS.map(([value, text, title]) =>
      button(text, () => actions.speed(value), { title, value: String(value), attributes: { 'aria-pressed': false } }),
    ),
  );
  const model = button('GLB', actions.saveModel, {
    title: 'Hareketli 3B model indir: Blender ve sunum programları açar',
  });
  const table = button('CSV', actions.saveTable, { title: 'Yer, hız ve enerji tablosunu indir: Excel açar' });
  const root = element(
    'div',
    { className: 'physics-timeline' },
    rewind,
    play,
    step,
    slider,
    clock,
    speeds,
    element('span', { className: 'physics-save' }, element('small', { textContent: 'İndir' }), model, table),
  );
  return {
    root,
    /** runner: of runner.js, or null while nothing is loaded. */
    show(runner) {
      const { recording } = runner ?? {};
      const duration = recording?.duration ?? 0;
      const time = runner?.time ?? 0;
      for (const control of [rewind, play, step]) control.disabled = !recording;
      slider.disabled = !duration;
      slider.max = duration || 1;
      slider.value = time;
      model.disabled = !duration;
      table.disabled = !duration;
      const text = runner?.playing ? 'Duraklat' : 'Oynat';
      if (play.textContent !== text) play.textContent = text;
      clock.textContent = `${seconds(time)} / ${seconds(duration)}`;
      for (const item of speeds.children)
        item.setAttribute('aria-pressed', String(Number(item.value) === (runner?.speed ?? 1)));
    },
  };
}
