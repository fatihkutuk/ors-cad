// Joints: choosing a kind, placing it by clicking, and its settings.

import { button, checkField, element, note, numberField, rows, section } from '../../shared/dom.js';
import { JOINT_TYPES, jointName, LIMIT_DEFAULTS, MOTOR_DEFAULTS } from '../joints.js';

const FASTEST = { hinge: 3000, slider: 5000 }; // turns a minute, mm/s

export const FIRST_STEP = {
  hinge: 'Dönecek parçanın deliğine, miline ya da yüzüne tıkla.',
  slider: 'Kayacak parçada, kayma yönündeki deliğe, mile ya da yüze tıkla.',
  ball: 'Dönecek parçada mafsalın yerine tıkla.',
  fixed: 'Bağlanacak ilk parçaya tıkla.',
  spring: 'Yayın ilk ucunun yerine tıkla.',
};
export const SECOND_STEP = {
  spring: 'Şimdi yayın öteki ucunun yerine tıkla.',
  other: 'Şimdi bağlanacağı parçaya tıkla.',
};

export function jointsPanel(ctx) {
  const { setup, view } = ctx;
  if (view.placing) return [placing(ctx)];
  const chosen = setup.joints.find(joint => joint.id === view.joint);
  return [
    ctx.changedJoints.size
      ? element(
          'div',
          { className: 'mode-note is-warning' },
          'Parçası değişen eklem var. Yerini görünümde denetle. ',
          button('Yeri doğru', ctx.acceptJoints),
        )
      : null,
    setup.joints.length
      ? element(
          'ul',
          { className: 'mode-list physics-parts physics-joints' },
          setup.joints.map(joint =>
            element(
              'li',
              {},
              button(`${jointName(joint.type)}: ${ends(ctx, joint)}`, () => ctx.selectJoint(joint.id), {
                attributes: { 'aria-pressed': joint.id === view.joint },
              }),
            ),
          ),
        )
      : note('Eklem, iki parçayı birbirine ya da bir parçayı havaya bağlar. Henüz eklem yok.'),
    chosen ? settings(ctx, chosen) : null,
    section(
      'Eklem ekle',
      element(
        'div',
        { className: 'physics-types' },
        JOINT_TYPES.map(type => {
          const row = button('', () => ctx.startJoint(type.id));
          row.append(element('b', { textContent: type.name }), element('small', { textContent: type.hint }));
          return row;
        }),
      ),
    ),
  ];
}

const isAway = (ctx, id) => Boolean(id) && !ctx.parts.some(part => part.id === id);
const nameOf = (ctx, id) => {
  if (id === null) return 'hava';
  const part = [...ctx.parts, ...ctx.absent].find(item => item.id === id);
  return isAway(ctx, id) ? `${part?.name ?? 'parça'} (görünmüyor)` : part.name;
};
const ends = (ctx, joint) => `${nameOf(ctx, joint.first)} – ${nameOf(ctx, joint.second)}`;

function placing(ctx) {
  const { type, first } = ctx.view.placing;
  return element(
    'div',
    {},
    element('h2', { textContent: `${jointName(type)} ekle` }),
    element(
      'ol',
      { className: 'physics-steps' },
      element('li', { className: first ? 'is-done' : 'is-now', textContent: FIRST_STEP[type] }),
      element('li', { className: first ? 'is-now' : '', textContent: SECOND_STEP[type] ?? SECOND_STEP.other }),
    ),
    first
      ? element(
          'div',
          {},
          button(type === 'spring' ? 'Havaya as (40 mm yukarıya)' : 'Havaya bağla', () => ctx.finishJoint(null)),
          element(
            'p',
            {},
            element('small', { textContent: 'Havaya bağlanan parça, görünmez bir duvara tutturulmuş gibi olur.' }),
          ),
        )
      : null,
    button('Vazgeç', ctx.cancelJoint, { title: 'Esc' }),
  );
}

function settings(ctx, joint) {
  const change = changes =>
    ctx.change(now => ({
      ...now,
      joints: now.joints.map(item => (item.id === joint.id ? { ...item, ...changes } : item)),
    }));
  const turning = joint.type === 'hinge';
  const movable = turning || joint.type === 'slider';
  const { limits, motor } = joint;
  return element(
    'div',
    { className: 'physics-card' },
    element('h3', { textContent: `${jointName(joint.type)} ayarları` }),
    isAway(ctx, joint.first) || isAway(ctx, joint.second)
      ? note(
          'Parçalarından biri tasarımda gizli, hatalı ya da bir grubun içinde. O geri gelene kadar bu eklem çalışmaz.',
        )
      : null,
    movable
      ? element(
          'div',
          {},
          checkField({
            label: turning ? 'Açısı sınırlı olsun' : 'Yolu sınırlı olsun',
            checked: Boolean(limits),
            onChange: on => change({ limits: on ? LIMIT_DEFAULTS[joint.type] : null }),
          }),
          limits
            ? element(
                'div',
                { className: 'physics-two' },
                numberField({
                  label: 'En az',
                  unit: turning ? '°' : 'mm',
                  value: limits[0],
                  min: turning ? -175 : -5000,
                  max: 0,
                  onChange: value => change({ limits: [value ?? 0, limits[1]] }),
                }),
                numberField({
                  label: 'En çok',
                  unit: turning ? '°' : 'mm',
                  value: limits[1],
                  min: 0,
                  max: turning ? 175 : 5000,
                  onChange: value => change({ limits: [limits[0], value ?? 0] }),
                }),
              )
            : null,
          checkField({
            label: 'Motor sürsün',
            checked: Boolean(motor),
            onChange: on => change({ motor: on ? MOTOR_DEFAULTS[joint.type] : null }),
          }),
          motor
            ? element(
                'div',
                { className: 'physics-two' },
                numberField({
                  label: 'Hız',
                  unit: turning ? 'tur/dk' : 'mm/s',
                  value: motor.speed,
                  min: -FASTEST[joint.type],
                  max: FASTEST[joint.type],
                  onChange: value => change({ motor: { ...motor, speed: value ?? 0 } }),
                }),
                numberField({
                  label: turning ? 'En çok tork' : 'En çok kuvvet',
                  unit: turning ? 'N·cm' : 'N',
                  value: motor.force,
                  min: 0,
                  max: 10000,
                  onChange: value => change({ motor: { ...motor, force: value ?? 0 } }),
                }),
                element('small', {
                  textContent: turning
                    ? 'Küçük bir servo yaklaşık 15 N·cm verir. Eksi hız ters yöne döndürür.'
                    : 'Eksi hız ters yöne iter.',
                }),
              )
            : null,
        )
      : null,
    joint.type === 'spring'
      ? element(
          'div',
          {},
          numberField({
            label: 'Boş boyu',
            unit: 'mm',
            value: joint.length,
            min: 0,
            max: 5000,
            onChange: value => change({ length: value ?? 0 }),
          }),
          numberField({
            label: 'Sertliği',
            unit: 'N/mm',
            value: joint.stiffness,
            min: 0.001,
            max: 100,
            onChange: value => change({ stiffness: value ?? 0.05 }),
            hint: '0,05 ise yarım newton (yaklaşık 50 g ağırlık) onu 10 mm uzatır.',
          }),
          numberField({
            label: 'Sönümü',
            unit: 'N·s/m',
            value: joint.damping,
            min: 0,
            max: 100,
            onChange: value => change({ damping: value ?? 0 }),
            hint: '0 olunca salınım hiç durmaz.',
          }),
        )
      : null,
    joint.second
      ? checkField({
          label: 'İki parça birbirine çarpsın',
          checked: joint.contacts,
          onChange: value => change({ contacts: value }),
          hint: 'İç içe geçen parçalarda kapalı bırak.',
        })
      : null,
    rows([['Bağladığı', ends(ctx, joint)]]),
    button('Eklemi sil', () => {
      ctx.view.joint = null;
      ctx.change(now => ({ ...now, joints: now.joints.filter(item => item.id !== joint.id) }));
    }),
  );
}
