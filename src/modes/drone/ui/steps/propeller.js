// Step 4: how the chosen propeller works, and a propeller of the user's own.

import { designPropeller, MATERIALS } from '../../engine/index.js';
import { propellerToSolids } from '../../cad-export.js';
import { partOf } from '../../parts.js';
import { button, element, note, numberField, rows, selectField } from '../dom.js';
import { inches, number, power } from '../format.js';

const GRAVITY = 9.80665;
const PRINTABLE = ['pla', 'petg', 'asa', 'pc', 'pa-cf', 'pa12', 'pa6-gf30'];

function firstWishes(store) {
  const { resolved, performance } = store.results;
  const { hover } = performance;
  return {
    diameter: Math.round(resolved.propeller.diameter * 1000),
    blades: resolved.propeller.blades,
    thrust: Math.round((performance.mass * 1000) / resolved.layout.rotors.length),
    rpm: Math.round((hover.rpm || 8000) / 100) * 100,
    material: 'pa12',
  };
}

export function propellerStep(context) {
  const { store, view, host, toast } = context;
  const { design, results } = store;
  const { performance, resolved } = results;
  const { hover, noise, noiseFull } = performance;
  const part = partOf(design, 'propeller');
  const wishes = { ...firstWishes(store), ...store.project.propellerWishes };
  const setWish = key => value => store.update({ propellerWishes: { ...wishes, [key]: value ?? wishes[key] } });
  view.highlight('propeller');

  let result = null;
  let failure = '';
  try {
    result = designPropeller({ ...wishes, thrust: (wishes.thrust / 1000) * GRAVITY, air: resolved.air });
  } catch (error) {
    failure = error.message;
  }

  async function toCad(spin) {
    const custom = part.id === 'custom-design';
    const direction = spin > 0 ? 'saat yönünün tersi' : 'saat yönü';
    await host.addToCad({
      name: `Pervane, ${direction}`,
      solids: propellerToSolids(resolved.propeller, custom ? part : null, { spin }),
    });
    toast('Pervane tasarım ekranına eklendi');
  }

  const own = part.id === 'custom-design';
  return element(
    'div',
    {},
    element('h2', { textContent: 'Pervane' }),
    element('p', { className: 'drone-lead', textContent: part.name }),
    rows([
      ['Çap ve hatve', `${inches(part.diameter)} × ${inches(part.pitch)}, ${part.blades} kanat`],
      ['Havada dururken devir', `${number(hover.rpm)} d/dk`],
      ['Havada dururken güç', `${power(hover.power)}, her watt ${number(hover.gramsPerWatt, 1)} g taşır`],
      [
        'Tam gazda uç hızı',
        `Ses hızının %${number(noiseFull.tipMach * 100)}'i`,
        noiseFull.tipMach > 0.7 ? 'warning' : 'good',
      ],
      ['Ses, havada dururken', noise.level],
      ['Ses, tam gazda', noiseFull.level],
    ]),
    own
      ? button('Hazır pervaneye dön', () => {
          context.open = 'propeller';
          store.goTo('parts');
        })
      : null,
    element(
      'section',
      { className: 'drone-section' },
      element('h3', { textContent: 'Kendi pervaneni tasarla' }),
      element('p', {
        className: 'drone-lead',
        textContent: 'İstenen itkiyi en az güçle verecek kanat genişliği ve burulması hesaplanır.',
      }),
      element(
        'div',
        { className: 'drone-form' },
        numberField({
          label: 'Çap',
          unit: 'mm',
          value: wishes.diameter,
          min: 30,
          max: 900,
          onChange: setWish('diameter'),
        }),
        selectField({
          label: 'Kanat sayısı',
          value: String(wishes.blades),
          options: [2, 3, 4, 5, 6].map(count => [String(count), String(count)]),
          onChange: value => setWish('blades')(Number(value)),
        }),
        numberField({
          label: 'Motor başına itki',
          unit: 'g',
          value: wishes.thrust,
          min: 5,
          max: 20000,
          onChange: setWish('thrust'),
          hint: 'Havada durmak için gereken',
        }),
        numberField({
          label: 'Devir',
          unit: 'd/dk',
          value: wishes.rpm,
          min: 500,
          max: 60000,
          onChange: setWish('rpm'),
        }),
        selectField({
          label: 'Malzeme',
          value: wishes.material,
          options: MATERIALS.filter(item => PRINTABLE.includes(item.id)).map(item => [item.id, item.name]),
          onChange: setWish('material'),
        }),
      ),
      failure ? note(failure, 'error') : null,
      result
        ? rows([
            ['Gereken mil gücü', power(result.power)],
            ['Verim (ideal rotora göre)', `%${number(result.figureOfMerit * 100)}`],
            ['Kütle', `${number(result.mass, 1)} g`],
            [
              'Dayanım payı',
              `${number(result.strength.safety, 1)} kat`,
              result.strength.safety < 3 ? 'warning' : 'good',
            ],
          ])
        : null,
      ...(result?.warnings ?? []).map(warning => note(warning.text ?? warning, warning.level ?? 'warning')),
      note('Evde basılan pervane kopabilir. İlk denemeyi koruma arkasında, yüzünden uzakta yap.', 'warning'),
      result
        ? button('Bu pervaneyi tak', () => store.setDesign({ ...design, propeller: result.propeller }), {
            className: 'is-primary',
            id: 'droneUsePropeller',
          })
        : null,
    ),
    element(
      'div',
      { className: 'drone-actions' },
      button('Saat yönü, tasarımda aç', () => toCad(-1).catch(error => toast(error.message, true))),
      button('Ters yön, tasarımda aç', () => toCad(1).catch(error => toast(error.message, true))),
      button('Hesaba geç', () => store.goTo('performance'), { className: 'is-primary' }),
    ),
  );
}
