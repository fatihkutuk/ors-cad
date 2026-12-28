// The movements of the open subject: choose, name, copy, delete.

import { button, element, note, section } from '../../../shared/dom.js';
import { changeWork, createClip, freeName, newId } from '../../project.js';
import { seconds } from '../format.js';

export function motionPage(app) {
  const { store, studio } = app;
  const { work, clip } = studio;
  const open = id => {
    store.update(changeWork({ clip: id }));
    studio.selectKeys([]);
    studio.setTime(0);
  };
  const add = made => {
    store.update(changeWork(old => ({ clips: [...old.clips, made], clip: made.id })));
    studio.selectKeys([]);
    studio.setTime(0);
  };

  const list = element(
    'ul',
    { className: 'mode-list' },
    ...work.clips.map(item =>
      element(
        'li',
        {},
        button('', () => open(item.id), {
          innerHTML: '',
          dataset: { clip: item.id },
          attributes: { 'aria-pressed': String(item.id === clip.id) },
        }),
      ),
    ),
  );
  list.querySelectorAll('button').forEach((item, index) => {
    const { name, duration } = work.clips[index];
    item.append(element('span', { textContent: name }), element('small', { textContent: `${seconds(duration)} sn` }));
  });
  const name = element('input', {
    value: clip.name,
    maxLength: 60,
    onchange: () => {
      const text = name.value.trim();
      if (!text) return;
      store.update(
        changeWork(old => ({
          clips: old.clips.map(item => (item.id === clip.id ? { ...item, name: text } : item)),
        })),
      );
    },
  });

  return [
    element('h2', { textContent: 'Hareketler' }),
    list,
    element(
      'div',
      { className: 'mode-buttons' },
      button('Boş hareket ekle', () => add(createClip(freeName(work.clips, 'Hareket')))),
    ),
    section(
      'Açık hareket',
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
