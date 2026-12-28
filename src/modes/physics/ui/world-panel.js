// Gravity and the floor.

import { checkField, element, note, numberField, section, selectField, sliderField } from '../../shared/dom.js';
import { GRAVITIES } from '../materials.js';
import { number } from './format.js';

export const DIRECTIONS = [
  [0, 'Sağa (X)'],
  [180, 'Sola'],
  [90, 'Arkaya (Y)'],
  [270, 'Öne'],
];

export function worldPanel(ctx) {
  const { world } = ctx.setup;
  const change = changes => ctx.change(now => ({ ...now, world: { ...now.world, ...changes } }));
  return [
    section(
      'Yer çekimi',
      selectField({
        label: 'Nerede',
        value: world.gravity,
        options: [
          ...GRAVITIES.map(({ id, name, value }) => [id, value ? `${name} (${number(value, 2)} m/s²)` : name]),
          ['own', 'Kendi değerim'],
        ],
        onChange: value => change({ gravity: value }),
      }),
      world.gravity === 'own'
        ? numberField({
            label: 'Değer',
            unit: 'm/s²',
            value: world.ownGravity,
            min: 0,
            max: 100,
            onChange: value => change({ ownGravity: value ?? 0 }),
          })
        : null,
    ),
    section(
      'Zemin',
      checkField({ label: 'Zemin var', checked: world.floor, onChange: value => change({ floor: value }) }),
      world.floor
        ? element(
            'div',
            {},
            selectField({
              label: 'Yeri',
              value: world.floorAt,
              options: [
                ['lowest', 'En alttaki parçanın altında'],
                ['zero', 'Tasarım tablasında (Z = 0)'],
              ],
              onChange: value => change({ floorAt: value }),
            }),
            sliderField({
              label: 'Sürtünme',
              value: world.friction,
              min: 0,
              max: 1.5,
              step: 0.05,
              format: value => number(value, 2),
              onChange: value => change({ friction: value }),
              hint: 'Buz 0,05 · tahta masa 0,4 · kauçuk paspas 1',
            }),
            sliderField({
              label: 'Zıplama',
              value: world.bounce,
              min: 0,
              max: 1,
              step: 0.05,
              format: value => number(value, 2),
              onChange: value => change({ bounce: value }),
              hint: 'Çarpışmada parça ile zeminin büyük olanı geçerlidir.',
            }),
          )
        : note('Zemin yokken tutturulmamış parçalar boşluğa düşer.'),
    ),
    section(
      'Eğim',
      sliderField({
        label: 'Masayı eğ',
        value: world.slope,
        min: 0,
        max: 60,
        step: 0.5,
        format: value => `${number(value, 1)}°`,
        onChange: value => change({ slope: value }),
        hint: 'Masa, üstündeki her şeyle birlikte eğilir.',
      }),
      world.slope
        ? selectField({
            label: 'Hangi yana',
            value: String(world.direction),
            options: DIRECTIONS.map(([value, name]) => [String(value), name]),
            onChange: value => change({ direction: Number(value) }),
          })
        : null,
    ),
  ];
}
