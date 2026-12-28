// The movements of the open figure: add a ready one, set its speed, choose, name, copy, delete.

import { button, element, note, section, selectField, sliderField } from '../../../shared/dom.js';
import { makeMotion, motionsOf, settingText } from '../../motions/index.js';
import { changeWork, createClip, freeName, newId } from '../../project.js';
import { seconds } from '../format.js';

export function motionPage(app) {
  const { store, studio } = app;
  const { work, clip, subject, skeleton } = studio;
  const kind = subject.kind(work);
  const ready = motionsOf(kind);
  const open = id => {
    store.update(changeWork({ clip: id }));
    studio.selectKeys([]);
    studio.setTime(0);
  };
  const add = made => {
    if (!store.update(changeWork(old => ({ clips: [...old.clips, made], clip: made.id })))) return;
    studio.selectKeys([]);
    studio.setTime(0);
    studio.play(Boolean(made.made));
  };
  const changeOpen = change =>
    store.update(
      changeWork(old => ({ clips: old.clips.map(item => (item.id === clip.id ? { ...item, ...change } : item)) })),
    );

  const list = element(
    'ul',
    { className: 'mode-list' },
    ...work.clips.map(item =>
      element(
        'li',
        {},
        element(
          'button',
          {
            type: 'button',
            onclick: () => open(item.id),
            dataset: { clip: item.id },
            attributes: { 'aria-pressed': String(item.id === clip.id) },
          },
          element('span', { textContent: item.name }),
          element('small', { textContent: `${seconds(item.duration)} sn` }),
        ),
      ),
    ),
  );
  const name = element('input', {
    value: clip.name,
    maxLength: 60,
    onchange: () => name.value.trim() && changeOpen({ name: name.value.trim() }),
  });

  return [
    element('h2', { textContent: 'Hareketler' }),
    list,
    section(
      'Hareket ekle',
      element(
        'div',
        { className: 'animation-motions' },
        ...ready.map(({ id, label }) =>
          button(label, () => add(createClip(freeName(work.clips, label), makeMotion(kind, id, skeleton))), {
            dataset: { motion: id },
          }),
        ),
        button('Boş hareket', () => add(createClip(freeName(work.clips, 'Hareket')))),
      ),
    ),
    section(
      'Açık hareket',
      ...settingFields(app, ready),
      element('label', { className: 'mode-field' }, element('span', { textContent: 'Adı' }), name),
      element(
        'div',
        { className: 'mode-buttons' },
        button('Çoğalt', () =>
          add({ ...structuredClone(clip), id: newId('clip'), name: freeName(work.clips, clip.name) }),
        ),
        button(
          'Sil',
          () =>
            store.update(
              changeWork(old => {
                const clips = old.clips.filter(item => item.id !== clip.id);
                return { clips, clip: clips[0].id };
              }),
            ),
          { disabled: work.clips.length < 2 },
        ),
      ),
    ),
    Object.keys(clip.tracks).length
      ? null
      : note(
          'Bu hareket boş. Poz sayfasında bir eklemi döndür, çizgiyi ileri al, yine döndür: aradaki hareketi program tamamlar.',
        ),
  ];
}

/** Speed, stride and the like of a ready movement. Moving a slider makes the movement anew. */
function settingFields(app, ready) {
  const { store, studio } = app;
  const { clip, work, subject, skeleton } = studio;
  const motion = clip.made && ready.find(item => item.id === clip.made.motion);
  if (!motion) return [];
  const { settings } = clip.made;
  const make = changes => {
    const fresh = makeMotion(subject.kind(work), motion.id, skeleton, { ...settings, ...changes });
    const { playing, time } = studio.state;
    const share = time / clip.duration;
    store.update(
      changeWork(old => ({
        clips: old.clips.map(item => (item.id === clip.id ? { ...item, ...fresh, edited: undefined } : item)),
      })),
    );
    studio.state.time = share * fresh.duration;
    studio.state.playing = playing;
    app.render();
  };
  return [
    ...motion.settings.map(({ id, label, min, max, options }) =>
      options
        ? selectField({ label, value: settings[id], options, onChange: value => make({ [id]: value }) })
        : sliderField({
            label,
            value: settings[id],
            min,
            max,
            step: 0.02,
            format: value => settingText(clip, id, value),
            onChange: value => make({ [id]: value }),
          }),
    ),
    clip.edited
      ? note('Bu harekette elle değiştirdiğin anahtarlar var. Yukarıdaki ayarlardan biri oynarsa silinirler.')
      : null,
  ];
}
