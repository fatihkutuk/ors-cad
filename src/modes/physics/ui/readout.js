// What the chosen part is doing now, and one value of it over the whole recorded time.

import { element, rows } from '../../shared/dom.js';
import { readings } from '../recording.js';
import { energy, mass, number, short } from './format.js';

const VALUES = [
  // least: the graph never shows less than this, or a tremble nobody can see would look like a mountain
  { id: 'speed', name: 'Hız', unit: 'm/s', least: 0.02, read: value => value.speed },
  { id: 'height', name: 'Yükseklik', unit: 'mm', least: 1, read: value => value.height },
  { id: 'spin', name: 'Dönme', unit: 'tur/dk', least: 5, read: value => value.spin },
  { id: 'energy', name: 'Enerji', unit: 'mJ', least: 0.1, read: value => value.kinetic + value.potential },
];
const POINTS = 240;
const SIZE = { width: 252, height: 96 };

export function createReadout() {
  let shown = VALUES[0];
  let last = null;
  const title = element('b');
  const values = element('div');
  const canvas = element('canvas', { className: 'physics-graph', attributes: { role: 'img' } });
  const select = element('select', {
    onchange: () => {
      shown = VALUES.find(item => item.id === select.value);
      if (last) draw(...last);
    },
    attributes: { 'aria-label': 'Grafikte gösterilen değer' },
  });
  for (const { id, name, unit } of VALUES)
    select.append(element('option', { value: id, textContent: `${name} (${unit})` }));
  const root = element('div', { className: 'physics-readout', hidden: true }, title, values, select, canvas);

  function draw(body, recording, time, environment) {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = SIZE.width * ratio;
    canvas.height = SIZE.height * ratio;
    const context = canvas.getContext('2d');
    context.scale(ratio, ratio);
    const style = getComputedStyle(canvas);
    const color = name => style.getPropertyValue(name).trim();
    const { duration } = recording;
    const count = Math.max(2, Math.min(POINTS, recording.count));
    const list = Array.from({ length: count }, (_, index) => {
      const moment = (duration * index) / (count - 1);
      return shown.read(readAt(body, recording, moment, environment));
    });
    let low = Math.min(0, ...list);
    let high = Math.max(...list);
    if (shown.id === 'height' || shown.id === 'energy') low = Math.min(...list);
    if (high - low < shown.least) high = low + shown.least;
    const [left, right, top, bottom] = [2, SIZE.width - 2, 14, SIZE.height - 14];
    const x = moment => left + (duration ? moment / duration : 0) * (right - left);
    const y = value => bottom - ((value - low) / (high - low)) * (bottom - top);
    context.font = `11px ${style.fontFamily}`;
    context.fillStyle = color('--muted');
    context.strokeStyle = color('--border');
    for (const edge of [top, bottom]) {
      context.beginPath();
      context.moveTo(left, edge);
      context.lineTo(right, edge);
      context.stroke();
    }
    context.fillText(short(high), left, top - 3);
    context.fillText(short(low), left, SIZE.height - 2);
    context.textAlign = 'right';
    context.fillText(`${number(duration, 1)} s`, right, SIZE.height - 2);
    context.strokeStyle = color('--select');
    context.lineWidth = 2;
    context.lineJoin = 'round';
    context.beginPath();
    list.forEach((value, index) => context.lineTo(x((duration * index) / (count - 1)), y(value)));
    context.stroke();
    context.lineWidth = 1;
    context.strokeStyle = color('--text');
    context.beginPath();
    context.moveTo(x(time), top);
    context.lineTo(x(time), bottom);
    context.stroke();
    canvas.setAttribute('aria-label', `${shown.name}, en az ${short(low)}, en çok ${short(high)} ${shown.unit}`);
  }

  return {
    root,
    /** part: { name }, or null to hide. environment: { gravity, direction, base }. */
    show(part, body, recording, time, environment) {
      root.hidden = !part || !body || !recording;
      if (root.hidden) return;
      const now = readAt(body, recording, time, environment);
      title.textContent = part.name;
      values.replaceChildren(
        rows([
          ['Ağırlık', mass(body.mass)],
          ['Hız', `${number(now.speed, 2)} m/s`],
          ['Yükseklik', `${number(now.height, 1)} mm`],
          ['Dönme', `${number(now.spin)} tur/dk`],
          ['Hareket enerjisi', energy(now.kinetic)],
          ['Yükseklik enerjisi', energy(now.potential)],
        ]),
      );
      last = [body, recording, time, environment];
      draw(...last);
    },
  };
}

function readAt(body, recording, time, environment) {
  return readings(recording.at(time, body.id), body, { ...environment, tilt: recording.tiltAt(time) });
}
