// The ready characters: what can be chosen, and which functions make the bones and the body.

import { ANIMAL_DEFAULTS, ANIMAL_LIMBS, animalBones, animalPlan } from './quadruped.js';
import { HUMAN_DEFAULTS, HUMAN_LIMBS, humanBones, humanPlan } from './human.js';
import { ROBOT_DEFAULTS, robotBones, robotPlan } from './robot.js';

const percent = value => `%${Math.round(value * 100)}`;
const centimetres = value => `${Math.round(value / 10)} cm`;
const size = (id, label, min, max) => ({ id, label, min, max, step: 0.02, format: percent });

export const CHARACTERS = {
  human: {
    label: 'İnsan',
    defaults: HUMAN_DEFAULTS,
    bones: humanBones,
    plan: humanPlan,
    limbs: HUMAN_LIMBS,
    sliders: [
      { id: 'height', label: 'Boy', min: 900, max: 2200, step: 10, format: centimetres },
      size('build', 'Yapı', 0, 1),
      size('shoulders', 'Omuz genişliği', 0, 1),
      size('hips', 'Kalça genişliği', 0, 1),
      size('head', 'Baş', 0.8, 1.7),
      size('arms', 'Kol boyu', 0.8, 1.2),
      size('legs', 'Bacak boyu', 0.8, 1.15),
    ],
    choices: [
      {
        id: 'hair',
        label: 'Saç',
        values: [
          ['short', 'Kısa'],
          ['bun', 'Topuz'],
          ['long', 'Uzun'],
          ['none', 'Yok'],
        ],
      },
      {
        id: 'sleeves',
        label: 'Kol',
        values: [
          ['short', 'Kısa kollu'],
          ['long', 'Uzun kollu'],
        ],
      },
    ],
    colors: [
      ['skin', 'Ten'],
      ['hairColor', 'Saç'],
      ['shirt', 'Üst'],
      ['trousers', 'Pantolon'],
      ['shoes', 'Ayakkabı'],
    ],
  },
  robot: {
    label: 'Robot',
    defaults: ROBOT_DEFAULTS,
    bones: robotBones,
    plan: robotPlan,
    limbs: HUMAN_LIMBS,
    sliders: [
      { id: 'height', label: 'Boy', min: 400, max: 2600, step: 10, format: centimetres },
      size('build', 'Yapı', 0, 1),
      size('shoulders', 'Omuz genişliği', 0, 1),
      size('head', 'Baş', 0.8, 1.6),
      size('arms', 'Kol boyu', 0.8, 1.2),
      size('legs', 'Bacak boyu', 0.8, 1.15),
    ],
    choices: [],
    colors: [
      ['shell', 'Gövde'],
      ['accent', 'Vurgu'],
      ['joints', 'Eklemler'],
      ['light', 'Işıklar'],
    ],
  },
  quadruped: {
    label: 'Dört ayaklı',
    defaults: ANIMAL_DEFAULTS,
    bones: animalBones,
    plan: animalPlan,
    limbs: ANIMAL_LIMBS,
    sliders: [
      { id: 'height', label: 'Sırt yüksekliği', min: 200, max: 1400, step: 10, format: centimetres },
      size('build', 'Yapı', 0, 1),
      size('legs', 'Bacak boyu', 0.7, 1.25),
      size('neck', 'Boyun boyu', 0.7, 1.4),
      size('head', 'Baş', 0.8, 1.4),
      size('snout', 'Burun boyu', 0.6, 1.3),
      size('tail', 'Kuyruk boyu', 0.4, 1.4),
    ],
    choices: [
      {
        id: 'ears',
        label: 'Kulak',
        values: [
          ['up', 'Dik'],
          ['down', 'Sarkık'],
        ],
      },
    ],
    colors: [
      ['coat', 'Tüy'],
      ['under', 'Karın ve pati'],
      ['nose', 'Burun'],
    ],
  },
};

/** Saved choices on top of the usual ones; numbers stay inside the sliders. */
export function optionsOf(id, saved = {}) {
  const { defaults, sliders, choices } = CHARACTERS[id];
  const options = { ...defaults, ...saved };
  for (const { id: key, min, max } of sliders) {
    const value = Number(options[key]);
    options[key] = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : defaults[key];
  }
  for (const { id: key, values } of choices)
    if (!values.some(([value]) => value === options[key])) options[key] = defaults[key];
  return options;
}

/** The choices that change the shape. Colours are left out: they need no new body. */
export function shapeOptions(id, options) {
  const colors = new Set(CHARACTERS[id].colors.map(([key]) => key));
  return Object.fromEntries(Object.entries(options).filter(([key]) => !colors.has(key)));
}

/** Gives every mesh of a body the colour chosen for it. */
export const colored = (body, options) => ({
  ...body,
  meshes: body.meshes.map(mesh => ({ ...mesh, color: mesh.color ?? options[mesh.colorOf] ?? '#e4e2dc' })),
});
