// The pose at the playhead: choose a joint, turn it with the rings or type the angle.

import { button, element, note, numberField, section, sliderField } from '../../../shared/dom.js';
import { fromFrame, toFrame } from '../../ik.js';
import { fromEuler, toEuler } from '../../math.js';
import { limitAngle } from '../../skeleton.js';
import { restValue } from '../../studio.js';
import { boneTree } from '../bone-tree.js';
import { degrees } from '../format.js';

const TURNS = ['Bükülme', 'Yana', 'Kendi çevresinde'];

export function posePage(app) {
  const { studio, session, toast } = app;
  const { skeleton, state } = studio;
  const pose = studio.pose();
  const index = skeleton.index.get(state.bone);
  const bone = skeleton.bones[index];

  function boneFields() {
    const entry = pose[bone.id] ?? {};
    const set = value => studio.commit({ [bone.id]: value });
    if (bone.hinge) {
      const { min = -180, max = 180 } = bone.hinge;
      const angle = entry.angle ?? 0;
      return [
        sliderField({
          label: 'Açı',
          value: angle,
          min,
          max,
          format: degrees,
          onInput: value => studio.preview({ [bone.id]: { angle: value } }),
          onChange: value => set({ angle: value }),
        }),
        numberField({
          label: 'Açıyı yaz',
          unit: 'derece',
          value: Math.round(angle * 10) / 10,
          onChange: value => set({ angle: limitAngle(bone, value ?? 0) }),
        }),
      ];
    }
    const frame = skeleton.frames[index];
    const angles = toEuler(toFrame(frame, entry.turn ?? restValue('turn')));
    return [
      element(
        'div',
        { className: 'animation-triple' },
        ...TURNS.map((label, axis) =>
          numberField({
            label,
            unit: '°',
            value: Math.round(angles[axis] * 10) / 10 || 0,
            onChange: value =>
              set({ turn: fromFrame(frame, fromEuler(angles.map((old, at) => (at === axis ? (value ?? 0) : old)))) }),
          }),
        ),
      ),
      skeleton.parents[index] < 0
        ? element(
            'div',
            { className: 'animation-triple' },
            ...['Sağa sola', 'Öne arkaya', 'Yukarı'].map((label, axis) =>
              numberField({
                label,
                unit: 'mm',
                value: Math.round((entry.move?.[axis] ?? 0) * 10) / 10,
                onChange: value =>
                  set({ move: (entry.move ?? [0, 0, 0]).map((old, at) => (at === axis ? (value ?? 0) : old)) }),
              }),
            ),
          )
        : null,
      button('Bu eklemi sıfırla', () => set({ turn: restValue('turn') })),
    ];
  }

  const everything = () =>
    Object.fromEntries(
      skeleton.bones.map(item => {
        const channel = item.hinge ? 'angle' : 'turn';
        return [item.id, { [channel]: restValue(channel), ...pose[item.id] }];
      }),
    );
  const moved = Object.keys(pose);

  return [
    element('h2', { textContent: bone ? bone.label : 'Poz' }),
    ...(bone ? boneFields() : [note('Döndürmek istediğin yere tıkla. Sonra renkli halkayı sürükle ya da açıyı yaz.')]),
    studio.hasDraft() && !state.autoKey
      ? note('Bu poz henüz kaydedilmedi. Saklamak için “Anahtar ekle”ye bas.', 'warning')
      : null,
    section(
      'Bütün poz',
      element(
        'div',
        { className: 'mode-buttons' },
        button('Kopyala', () => {
          session.clipboard = everything();
          toast('Poz kopyalandı. Başka bir ana geçip yapıştır.');
          app.render();
        }),
        button('Yapıştır', () => studio.commit(session.clipboard), { disabled: !session.clipboard }),
        button(
          'Sıfırla',
          () =>
            studio.commit(
              Object.fromEntries(
                moved.map(id => [
                  id,
                  Object.fromEntries(Object.keys(pose[id]).map(channel => [channel, restValue(channel)])),
                ]),
              ),
            ),
          { disabled: !moved.length },
        ),
      ),
    ),
    section('Eklemler', boneTree(app)),
  ];
}
