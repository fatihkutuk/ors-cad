// Step 5: weight, power, flight time against speed, and what wind, height and heat change.

import { button, element, note, numberField, rows } from '../dom.js';
import { mass, minutes, number, power, speed } from '../format.js';
import { lineChart } from '../chart.js';

const KMH = 3.6;

function massTable(bodies, total) {
  const sums = new Map();
  for (const body of bodies) sums.set(body.name, (sums.get(body.name) ?? 0) + body.mass);
  const list = [...sums].filter(([, value]) => value > 0).sort((first, second) => second[1] - first[1]);
  return element(
    'table',
    { className: 'drone-table' },
    element(
      'tbody',
      {},
      list.map(([name, value]) =>
        element(
          'tr',
          {},
          element('td', { textContent: name }),
          element('td', { className: 'drone-count', textContent: mass(value * 1000) }),
          element('td', { className: 'drone-count', textContent: `%${number((value / total) * 100)}` }),
        ),
      ),
    ),
  );
}

export function performanceStep({ store, view }) {
  const { design, results } = store;
  const { performance, resolved } = results;
  const { hover, fullThrottle, mixed, bestEndurance, bestRange } = performance;
  const environment = { altitude: 0, temperature: 20, windSpeed: 0, ...design.environment };
  const setEnvironment = (key, fallback) => value =>
    store.setDesign({ ...design, environment: { ...environment, [key]: value ?? fallback } });
  view.highlight(null);

  const panel = element(
    'div',
    {},
    element('h2', { textContent: 'Hesap' }),
    element('p', { className: 'drone-lead', textContent: 'Hava koşulunu değiştir, sonucu gör.' }),
    element(
      'div',
      { className: 'drone-form' },
      numberField({
        label: 'Yükselti',
        unit: 'm',
        value: environment.altitude,
        min: 0,
        max: 6000,
        onChange: setEnvironment('altitude', 0),
      }),
      numberField({
        label: 'Sıcaklık',
        unit: '°C',
        value: environment.temperature,
        min: -25,
        max: 50,
        onChange: setEnvironment('temperature', 20),
      }),
      numberField({
        label: 'Rüzgâr',
        unit: 'm/s',
        value: environment.windSpeed,
        min: 0,
        max: 25,
        onChange: setEnvironment('windSpeed', 0),
      }),
    ),
    environment.windSpeed > performance.maximumWind
      ? note(`Bu rüzgâr fazla: drone en çok ${number(performance.maximumWind)} m/s rüzgârda yerinde kalır.`, 'error')
      : null,
    performance.canHover
      ? null
      : note('Bu drone kendi ağırlığını kaldıramıyor. Daha güçlü motor ya da daha büyük pervane seç.', 'error'),
    element(
      'section',
      { className: 'drone-section' },
      element('h3', { textContent: 'Havada dururken' }),
      rows([
        ['Süre', minutes(hover.minutes)],
        ['Güç', power(hover.power)],
        ['Pil akımı', `${number(hover.batteryCurrent, 1)} A`],
        ['Gaz', `%${number(hover.throttle * 100)}`],
        ['Devir', `${number(hover.rpm)} d/dk`],
        ['Motor sıcaklığı', `${number(hover.motorTemperature)} °C`],
        ['Motor verimi', `%${number(hover.motorEfficiency * 100)}`],
      ]),
    ),
    element(
      'section',
      { className: 'drone-section' },
      element('h3', { textContent: 'Tam gazda' }),
      rows([
        ['Toplam itki', mass((fullThrottle.thrust / 9.80665) * 1000)],
        ['Güç', power(fullThrottle.power)],
        ['Pil akımı', `${number(fullThrottle.batteryCurrent)} A`, fullThrottle.battery.overRating ? 'error' : 'good'],
        ['Motor akımı', `${number(fullThrottle.motorCurrent)} A`, fullThrottle.limits.overloaded ? 'warning' : 'good'],
        ['Devir', `${number(fullThrottle.rpm)} d/dk`],
        ['En hızlı tırmanma', `${number(performance.maximumClimb)} m/s`],
      ]),
    ),
    element(
      'section',
      { className: 'drone-section' },
      element('h3', { textContent: 'Sınırlar' }),
      rows([
        ['Sert uçuşta süre', minutes(mixed.minutes)],
        [
          'En uzun havada kalma',
          bestEndurance ? `${minutes(bestEndurance.minutes)}, ${speed(bestEndurance.speed)} hızla` : '-',
        ],
        ['En uzak yol', bestRange ? `${number(bestRange.range, 1)} km, ${speed(bestRange.speed)} hızla` : '-'],
        [
          'En yüksek uçuş',
          performance.serviceCeiling >= 9000 ? '9.000 m üstü' : `${number(performance.serviceCeiling)} m`,
        ],
        ['Güvenli dik alçalma', `${number(performance.safeDescent, 1)} m/s`],
      ]),
    ),
    note(
      "Süreler pilde %20 bırakır. Ticari drone'larla karşılaştırmada süre hatası ortalama %20, en kötü %40 çıktı. Bu tasarım gerçek uçuşla denenmedi.",
      'warning',
    ),
    element(
      'div',
      { className: 'drone-actions' },
      button('Kablolara geç', () => store.goTo('wiring'), { className: 'is-primary' }),
    ),
  );

  const curve = performance.speedCurve.filter(point => Number.isFinite(point.minutes));
  const stage = element(
    'div',
    { className: 'drone-page' },
    curve.length > 2
      ? [
          lineChart({
            title: 'Hıza göre havada kalma',
            yLabel: 'dakika',
            xLabel: 'km/sa',
            points: curve.map(point => [point.speed * KMH, point.minutes]),
            mark: bestEndurance && { x: bestEndurance.speed * KMH, text: `En uzun: ${minutes(bestEndurance.minutes)}` },
          }),
          lineChart({
            title: 'Hıza göre tüketim',
            yLabel: 'watt',
            xLabel: 'km/sa',
            points: curve.map(point => [point.speed * KMH, point.power]),
            mark: bestRange && { x: bestRange.speed * KMH, text: `En uzak yol: ${number(bestRange.range, 1)} km` },
          }),
        ]
      : null,
    element('h3', { textContent: `Ağırlık dağılımı, toplam ${mass(resolved.mass * 1000)}` }),
    massTable(resolved.bodies, resolved.mass),
  );
  return { panel, stage };
}
