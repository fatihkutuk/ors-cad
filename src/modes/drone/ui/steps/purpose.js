// Step 1: what the drone is for. The mode proposes complete sets of parts.

import { proposeCombinations, PURPOSES } from '../../engine/index.js';
import { completeElectronics, partOf } from '../../parts.js';
import { button, element, note, numberField } from '../dom.js';
import { inches, mass, minutes, number, speed } from '../format.js';
import { fitFrame, strengthenArms } from '../store.js';

const DESCRIPTIONS = {
  whoop: 'Avuç içi kadar, ev içinde uçar.',
  learning: 'Hafif ve affedici. İlk drone için.',
  racing: 'En hızlı ve en çevik olanı.',
  freestyle: 'Takla ve dönüş için güçlü.',
  cinematic: 'Yakından, sarsıntısız görüntü.',
  longrange: 'Uzun süre uçar, uzağa gider.',
  camera: 'Yukarıdan fotoğraf ve video.',
  mapping: 'Tarla ve arazi tarar.',
  lifting: 'Yük kaldırır.',
};

function propose(wishes) {
  return proposeCombinations({
    purpose: wishes.purpose,
    payload: wishes.payload || 0,
    flightTime: wishes.flightTime ?? undefined,
    maximumSize: wishes.maximumSize ?? undefined,
    maximumMass: wishes.maximumMass ?? undefined,
    environment: { altitude: wishes.altitude, temperature: wishes.temperature, windSpeed: wishes.windSpeed },
  });
}

function proposalCard({ design, performance, reasons, tradeOffs }, onChoose) {
  const facts = [
    ['Ağırlık', mass(performance.mass * 1000)],
    ['Havada kalma', minutes(performance.hover.minutes)],
    ['En yüksek hız', speed(performance.maximumSpeed)],
    ['İtki / ağırlık', `${number(performance.thrustToWeight, 1)} kat`],
  ];
  const motor = partOf(design, 'motor');
  const propeller = partOf(design, 'propeller');
  const battery = partOf(design, 'battery');
  return element(
    'article',
    { className: 'drone-proposal' },
    element('h3', { textContent: `${inches(propeller.diameter)} pervane, ${battery.cells}S pil` }),
    element('p', { className: 'drone-lead', textContent: `${motor.name} · ${propeller.name} · ${battery.name}` }),
    element(
      'div',
      { className: 'drone-facts' },
      facts.map(([name, value]) => element('span', {}, element('b', { textContent: value }), name)),
    ),
    element(
      'ul',
      {},
      reasons.map(text => element('li', { textContent: text })),
      tradeOffs.map(text => element('li', { className: 'is-warning', textContent: text })),
    ),
    button('Bununla başla', onChoose, { className: 'is-primary' }),
  );
}

export function purposeStep(context) {
  const { store, toast } = context;
  const { wishes, design } = store.project;
  const results = element('div', { className: 'drone-page is-wide' }, note('Uyan parçalar deneniyor…'));

  function choose(proposal) {
    const { avionicsPower, ...base } = proposal.design;
    const environment = {
      ...base.environment,
      altitude: wishes.altitude,
      temperature: wishes.temperature,
      windSpeed: wishes.windSpeed,
      gustIntensity: wishes.windSpeed * 0.15,
    };
    // The proposal already counts a typical camera; the real one replaces it
    const payload = base.payload.filter(item => !/kamera/i.test(item.name));
    const complete = completeElectronics({ ...base, payload, environment });
    store.update({ design: strengthenArms(fitFrame(complete)), step: 'parts' });
    context.host.suggestName?.(PURPOSES[wishes.purpose].label);
    toast('Parçalar seçildi. Hepsini değiştirebilirsin.');
  }

  function showProposals() {
    if (!results.isConnected) return;
    const { proposals, advice } = propose(wishes);
    results.replaceChildren(
      element('h2', { textContent: proposals.length ? "Sana uyan drone'lar" : 'Uyan parça bulunamadı' }),
      proposals.length
        ? element('p', {
            className: 'drone-lead',
            textContent: 'Birini seç. Sonra bütün parçalarını değiştirebilirsin.',
          })
        : note('Süreyi, yükü ya da sınırları azalt.', 'warning'),
      ...(proposals.length ? advice.map(text => note(text, 'warning')) : []),
      element(
        'div',
        { className: 'drone-proposals' },
        proposals.map(proposal => proposalCard(proposal, () => choose(proposal))),
      ),
    );
  }

  const cards = Object.entries(PURPOSES).map(([id, purpose]) =>
    element(
      'button',
      {
        type: 'button',
        className: 'drone-purpose',
        attributes: { 'aria-pressed': String(id === wishes.purpose) },
        onclick: () => store.setWishes({ purpose: id }),
      },
      element('b', { textContent: purpose.label }),
      element('span', { textContent: DESCRIPTIONS[id] }),
    ),
  );

  const set = key => value => store.setWishes({ [key]: value });
  const setOrZero = key => value => store.setWishes({ [key]: value ?? 0 });
  const panel = element(
    'div',
    {},
    element('h2', { textContent: 'Ne için uçacak?' }),
    element('div', { className: 'drone-purposes' }, cards),
    element(
      'div',
      { className: 'drone-form' },
      numberField({
        label: 'Ek yük',
        unit: 'g',
        value: wishes.payload,
        min: 0,
        max: 15000,
        onChange: setOrZero('payload'),
        hint: 'Kamera dışında taşıyacağı',
      }),
      numberField({
        label: 'İstenen süre',
        unit: 'dk',
        value: wishes.flightTime,
        min: 1,
        max: 90,
        placeholder: PURPOSES[wishes.purpose].minutes,
        onChange: set('flightTime'),
      }),
      numberField({
        label: 'En çok boy',
        unit: 'mm',
        value: wishes.maximumSize,
        min: 60,
        max: 3000,
        placeholder: 'sınırsız',
        onChange: set('maximumSize'),
        hint: 'Pervane uçları dahil',
      }),
      numberField({
        label: 'En çok ağırlık',
        unit: 'g',
        value: wishes.maximumMass,
        min: 30,
        max: 25000,
        placeholder: 'sınırsız',
        onChange: set('maximumMass'),
      }),
      numberField({
        label: 'Rüzgâr',
        unit: 'm/s',
        value: wishes.windSpeed,
        min: 0,
        max: 20,
        onChange: setOrZero('windSpeed'),
      }),
      numberField({
        label: 'Yükselti',
        unit: 'm',
        value: wishes.altitude,
        min: 0,
        max: 5000,
        onChange: setOrZero('altitude'),
        hint: 'Denizden yükseklik',
      }),
    ),
    design ? button("Seçtiğim drone'a dön", () => store.goTo('parts')) : null,
  );
  setTimeout(showProposals, 30);
  return { panel, stage: results };
}
