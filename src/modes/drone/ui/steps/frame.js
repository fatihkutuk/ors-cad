// Step 3: layout, size, material and the strength of the arms.

import { LAYOUT_TYPES, MATERIALS, PROCESSES, wheelbaseForPropeller } from '../../engine/index.js';
import { airframeToSolids } from '../../cad-export.js';
import { partOf } from '../../parts.js';
import { button, element, note, numberField, rows, selectField } from '../dom.js';
import { mass, number } from '../format.js';
import { fitFrame, strengthenArms } from '../store.js';

const LAYOUTS = {
  'quad-x': 'X, dört motor',
  'quad-plus': 'Artı, dört motor',
  'quad-h': 'H, dört motor',
  'hex-x': 'Altı motor',
  'octo-x': 'Sekiz motor',
  x8: 'X8, üst üste sekiz motor',
  tri: 'Üç motor',
};

function changeMaterial(frame, id) {
  const material = MATERIALS.find(item => item.id === id);
  const process = material.processes.includes(frame.process) ? frame.process : material.processes[0];
  const next = { ...frame, material: id, process };
  if (id === 'carbon-tube')
    return { ...next, armProfile: 'tube', armWidth: Math.max(frame.armWidth ?? 12, 10), armWall: frame.armWall ?? 1 };
  return {
    ...next,
    armProfile: 'rectangle',
    armThickness: frame.armThickness ?? Math.max(4, Math.round((frame.armWidth ?? 12) * 0.5)),
  };
}

export function frameStep({ store, view, host, toast }) {
  const { design, results } = store;
  const { performance, resolved, airframe } = results;
  const { frame, layout } = design;
  const { structure } = performance;
  const setFrame = changes => store.setDesign({ ...design, frame: { ...frame, ...changes } });
  const setLayout = changes => store.setDesign(fitFrame({ ...design, layout: { ...layout, ...changes } }));
  const process = PROCESSES.find(item => item.id === frame.process);
  const material = MATERIALS.find(item => item.id === frame.material);
  const tube = frame.armProfile === 'tube';
  const smallest = Math.ceil(wheelbaseForPropeller(layout.type, partOf(design, 'propeller').diameter));
  const weak = performance.warnings.some(warning => warning.id === 'arm-weak');
  view.highlight('frame');

  const number_ = (label, key, unit, min, max, hint) =>
    numberField({
      label,
      unit,
      value: frame[key],
      min,
      max,
      step: 0.5,
      hint,
      onChange: value => setFrame({ [key]: value ?? undefined }),
    });
  const printed = ['fdm', 'sls', 'injection'].includes(frame.process);

  async function toCad() {
    const solids = airframeToSolids(airframe, { onlyMade: true });
    await host.addToCad({ name: `${design.name} gövdesi`, solids });
    toast('Gövde tasarım ekranına eklendi');
  }

  return element(
    'div',
    {},
    element('h2', { textContent: 'Gövde' }),
    element(
      'div',
      { className: 'drone-form' },
      selectField({
        label: 'Düzen',
        value: layout.type,
        options: LAYOUT_TYPES.map(id => [id, LAYOUTS[id]]),
        onChange: type => setLayout({ type }),
      }),
      numberField({
        label: 'Motordan motora',
        unit: 'mm',
        value: layout.wheelbase,
        min: smallest,
        max: 3000,
        hint: `Çapraz. En az ${smallest} mm`,
        onChange: value => setLayout({ wheelbase: value ?? smallest }),
      }),
      selectField({
        label: 'Malzeme',
        value: frame.material,
        options: MATERIALS.map(item => [item.id, item.name]),
        onChange: id => store.setDesign({ ...design, frame: changeMaterial(frame, id) }),
      }),
      selectField({
        label: 'Üretim',
        value: frame.process,
        options: PROCESSES.filter(item => material.processes.includes(item.id)).map(item => [item.id, item.name]),
        onChange: id => setFrame({ process: id }),
      }),
      number_(tube ? 'Boru çapı' : 'Kol genişliği', 'armWidth', 'mm', 2, 80),
      tube
        ? number_('Boru et kalınlığı', 'armWall', 'mm', 0.5, 6)
        : number_('Kol kalınlığı', 'armThickness', 'mm', 1, 40),
      number_('Plaka kalınlığı', 'plateThickness', 'mm', 0.5, 10),
      printed && frame.process === 'fdm'
        ? numberField({
            label: 'Doluluk',
            unit: '%',
            value: (frame.infill ?? 0.4) * 100,
            min: 10,
            max: 100,
            onChange: value => setFrame({ infill: (value ?? 40) / 100 }),
          })
        : null,
    ),
    note(
      `${process.advice}${process.bestQuantity[0] > 100 ? ` En az ${number(process.bestQuantity[0])} adet için anlamlı.` : ''}`,
    ),
    material.id.startsWith('carbon')
      ? null
      : note(
          `${material.name}: ${material.serviceTemperature ? `${material.serviceTemperature} °C üstünde yumuşar. ` : ''}Karbondan daha çok esner.`,
        ),
    element(
      'section',
      { className: 'drone-section' },
      element('h3', { textContent: 'Kol dayanımı' }),
      rows([
        ['Gövde ağırlığı', mass(resolved.frame.mass * 1000)],
        [
          'Tam gazda güvenlik payı',
          `${number(structure.flightSafety, 1)} kat`,
          structure.flightSafety < 2 ? 'error' : structure.flightSafety < 3 ? 'warning' : 'good',
        ],
        [
          'Düşmede güvenlik payı',
          `${number(structure.crashSafety, 1)} kat`,
          structure.crashSafety < 1 ? 'error' : structure.crashSafety < 2 ? 'warning' : 'good',
        ],
        ['Tam gazda uç esnemesi', `${number(structure.deflection * 1000, 2)} mm`],
        ['Kolun titreşimi', `${number(structure.firstFrequency)} Hz`, structure.resonance ? 'warning' : 'good'],
        ['Motorun dönüşü, havada dururken', `${number(structure.hoverTurnFrequency)} Hz`],
        ['Pervaneler arası boşluk', `${number(resolved.clearance * 1000)} mm`],
      ]),
      weak
        ? button('Kolları yeterince kalınlaştır', () => store.setDesign(strengthenArms(design)), {
            className: 'is-primary',
          })
        : null,
    ),
    element(
      'div',
      { className: 'drone-actions' },
      button('Tasarım ekranında aç', () => toCad().catch(error => toast(error.message, true)), {
        id: 'droneFrameToCad',
        title: 'Plaka, kol, delik ve ayaklar düzenlenebilir parça olur',
      }),
      button('Pervaneye geç', () => store.goTo('propeller'), { className: 'is-primary' }),
    ),
    note('Motor delikleri yaygın ölçüdedir. Basmadan önce aldığın motorun çizimiyle karşılaştır.', 'warning'),
  );
}
