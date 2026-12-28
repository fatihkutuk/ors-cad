// Files to take away: for games, for video, as pictures.

import { button, checkField, download, element, note, section, selectField, sliderField } from '../../../shared/dom.js';
import { exportGlb } from '../../output/gltf.js';
import { createShow } from '../../output/show.js';
import { videoKinds } from '../../output/video.js';
import { changeWork, newId } from '../../project.js';
import { count, megabytes, seconds } from '../format.js';
import { LOOK, SIZES } from '../stage.js';

const fileName = name =>
  name
    .trim()
    .toLocaleLowerCase('tr')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'animasyon';
const REPEATS = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20];

let kinds = null; // what this browser can write, asked once

export const lookOf = project => ({ ...LOOK, ...project.look });

/** The movements in a row; ones that were deleted meanwhile are left out. */
const rowOf = work =>
  (work.sequence ?? []).flatMap(item => {
    const clip = work.clips.find(({ id }) => id === item.clip);
    return clip ? [{ ...item, clip }] : [];
  });

/** What the output page shows and records. */
export function showOf(studio) {
  const { work, clip, skeleton, store } = studio;
  const look = lookOf(store.project);
  const row = rowOf(work);
  if (look.what === 'row' && row.length) return createShow(skeleton, row);
  return createShow(skeleton, [{ clip, repeat: look.repeat }]);
}

export function outputPage(app) {
  const { studio, store, toast, bodies, session, exporter } = app;
  const { work, skeleton, clip } = studio;
  const body = bodies.body();
  const look = lookOf(store.project);
  const row = rowOf(work);
  const filled = work.clips.filter(item => Object.keys(item.tracks).length);
  const triangles = body ? body.meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0) : 0;
  const set = changes => store.update(project => ({ look: { ...project.look, ...changes } }));
  const show = showOf(studio);
  const name = fileName(look.what === 'row' && row.length ? studio.subject.label : clip.name);
  const choose = (label, key, options, hint) =>
    selectField({
      label,
      value: String(look[key]),
      options,
      hint,
      onChange: value => set({ [key]: typeof LOOK[key] === 'number' ? Number(value) : value }),
    });

  if (!kinds)
    videoKinds().then(found => {
      kinds = found;
      if (session.tab === 'output') app.render();
    });
  const kind = kinds?.includes(look.kind) ? look.kind : kinds?.[0];

  function saveGlb() {
    const clips = [...filled];
    if (row.length > 1) {
      const whole = createShow(skeleton, row);
      clips.push({ name: 'Sıra', duration: whole.duration, loop: false, tracks: {}, show: whole });
    }
    const file = exportGlb({ body, skeleton, clips, walking: session.rootMotion });
    download(`${fileName(studio.subject.label)}.glb`, file, 'model/gltf-binary');
    toast(`GLB indirildi: ${clips.length} hareket, ${megabytes(file.length)}`);
  }

  return [
    element('h2', { textContent: 'Çıktı' }),
    section(
      'Video ve resim',
      choose('Ne görünsün', 'what', [
        ['clip', `Açık hareket: ${clip.name}`],
        ['row', 'Hareketler arka arkaya'],
      ]),
      look.what === 'row'
        ? rowEditor(app, row)
        : choose('Kaç kez', 'repeat', REPEATS.map(value => [String(value), String(value)])), // prettier-ignore
      element(
        'div',
        { className: 'mode-buttons' },
        button(session.showing ? 'Durdur' : 'Önizle', () => app.toggleShow(), { dataset: { show: 'play' } }),
        button('Tamamını göster', () => app.fitStage(true), {
          title: 'Kamerayı bütün hareket sığacak kadar uzağa alır',
        }),
        element('output', { className: 'animation-clock', textContent: `${seconds(show.duration)} sn` }),
      ),
      sliderField({
        label: 'Görünen an',
        value: Math.min(session.showTime, show.duration),
        min: 0,
        max: show.duration,
        step: 0.01,
        format: value => `${seconds(value)} sn`,
        onInput(value) {
          app.stopShow();
          session.showTime = value;
          app.refreshPose();
        },
      }),
      choose('Boy', 'size', Object.entries(SIZES).map(([id, { label, width, height }]) => [id, `${label}, ${width} × ${height}`])), // prettier-ignore
      choose('Kamera', 'camera', [
        ['still', 'Dursun'],
        ['swing', 'Hafifçe dolansın'],
        ['around', 'Bir tur dönsün'],
      ]),
      clip.travel || look.what === 'row'
        ? choose('Yürürken', 'walking', [
            ['place', 'Kamera onunla gitsin'],
            ['across', 'Kameranın önünden geçsin'],
          ])
        : null,
      choose('Zemin', 'floor', [
        ['shadow', 'Yalnız gölge'],
        ['lines', 'Gölge ve çizgiler'],
        ['none', 'Yok'],
      ]),
      backgroundField(look, set),
      choose('Saniyedeki kare', 'fps', [
        ['24', '24'],
        ['30', '30'],
        ['60', '60'],
      ]),
      kinds?.length > 1
        ? choose('Video türü', 'kind', [
            ['mp4', 'MP4, her yerde açılır'],
            ['webm', 'WebM, tarayıcı ve düzenleyiciler için'],
          ])
        : null,
      kinds && !kinds.length
        ? note('Bu tarayıcı video yazamıyor. Chrome ya da Edge kullan veya kareleri indir.', 'warning')
        : null,
      checkField({
        label: 'Resimlerde arka plan saydam olsun',
        checked: Boolean(session.clearPictures),
        onChange: on => {
          session.clearPictures = on;
        },
      }),
      element(
        'div',
        { className: 'mode-buttons' },
        button('Video indir', () => exporter.video(name, show, { kind, fps: look.fps }), {
          className: 'is-primary',
          disabled: !body || !kind,
          dataset: { save: 'video' },
        }),
        button('Resim indir', () => exporter.picture(name, session.clearPictures), {
          disabled: !body,
          dataset: { save: 'picture' },
        }),
        button('Kareleri indir', () => exporter.pictures(name, show, look.fps, session.clearPictures), {
          disabled: !body,
          dataset: { save: 'pictures' },
          title: 'Her kare ayrı PNG, hepsi bir ZIP dosyasında',
        }),
      ),
    ),
    section(
      'Oyun dosyası',
      element('p', {
        textContent:
          'GLB dosyasını Blender ve oyun motorları açar. Modeli, iskeleti ve bütün hareketleri birlikte taşır.',
      }),
      element('p', {
        className: 'animation-parts',
        textContent: `${count(triangles)} üçgen, ${skeleton.bones.length} kemik, ${filled.length} hareket`,
      }),
      filled.some(item => item.travel)
        ? checkField({
            label: 'Yürüyen model ileri gitsin',
            checked: Boolean(session.rootMotion),
            onChange: on => {
              session.rootMotion = on;
            },
            hint: 'Kapalıyken yerinde yürür. Çoğu oyunda karakteri oyun ilerletir, kapalı kalsın.',
          })
        : null,
      filled.length
        ? null
        : note('Henüz anahtarı olan bir hareket yok. Dosyaya yalnız duran model yazılır.', 'warning'),
      button('GLB indir', saveGlb, { className: 'is-primary', disabled: !body, dataset: { save: 'glb' } }),
    ),
  ];
}

function backgroundField(look, set) {
  const input = element('input', {
    type: 'color',
    value: look.background,
    dataset: { color: 'background' },
    onchange: () => set({ background: input.value }),
  });
  return element(
    'div',
    { className: 'animation-colors' },
    element('label', {}, input, element('span', { textContent: 'Arka plan' })),
  );
}

/** The list of movements that follow each other. */
function rowEditor(app, row) {
  const { store, studio } = app;
  const { work, clip } = studio;
  const save = sequence => store.update(changeWork({ sequence }));
  const plain = row.map(({ id, clip: { id: clipId }, repeat }) => ({ id, clip: clipId, repeat }));
  const change = (index, changes) => save(plain.map((item, at) => (at === index ? { ...item, ...changes } : item)));
  return element(
    'div',
    { className: 'animation-row' },
    row.length ? null : note('Hareketleri sırayla ekle. Biri biterken öteki yumuşakça başlar.'),
    ...row.map(({ clip: own, repeat }, index) => {
      const which = element(
        'select',
        { attributes: { 'aria-label': `${index + 1}. hareket` }, onchange: () => change(index, { clip: which.value }) },
        ...work.clips.map(item => element('option', { value: item.id, textContent: item.name, selected: item.id === own.id })), // prettier-ignore
      );
      const times = element(
        'select',
        { attributes: { 'aria-label': 'Kaç kez' }, onchange: () => change(index, { repeat: Number(times.value) }) },
        ...REPEATS.map(value => element('option', { value, textContent: `${value} kez`, selected: value === repeat })),
      );
      return element(
        'div',
        {},
        which,
        times,
        button('Çıkar', () => save(plain.filter((_, at) => at !== index))),
      );
    }),
    button(
      'Sıraya hareket ekle',
      () => save([...plain, { id: newId('row'), clip: clip.id, repeat: clip.loop ? 3 : 1 }]),
      {
        dataset: { add: 'row' },
      },
    ),
  );
}
