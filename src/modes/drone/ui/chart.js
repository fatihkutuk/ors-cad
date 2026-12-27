// A small line chart in SVG: one series, labelled axes, the value under the pointer.

import { element } from './dom.js';
import { number } from './format.js';

const WIDTH = 760;
const HEIGHT = 250;
const EDGE = { left: 52, right: 18, top: 16, bottom: 40 };
const NAMESPACE = 'http://www.w3.org/2000/svg';

function shape(tag, attributes, text) {
  const node = document.createElementNS(NAMESPACE, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

function niceStep(range, count) {
  const rough = range / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 5, 10].find(item => item * power >= rough);
  return factor * power;
}

/** points: [[x, y]]. mark: { x, text } draws a labelled dot on the line. */
export function lineChart({ title, points, xLabel, yLabel, mark }) {
  const xs = points.map(([x]) => x);
  const highestX = Math.max(...xs);
  const stepY = niceStep(Math.max(...points.map(([, y]) => y)), 4);
  const highestY = Math.ceil(Math.max(...points.map(([, y]) => y)) / stepY) * stepY;
  const placeX = x => EDGE.left + (x / highestX) * (WIDTH - EDGE.left - EDGE.right);
  const placeY = y => HEIGHT - EDGE.bottom - (y / highestY) * (HEIGHT - EDGE.top - EDGE.bottom);
  const svg = shape('svg', {
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
    role: 'img',
    'aria-label': title,
    'font-size': 13,
    'font-family': 'inherit',
  });
  const label = { fill: 'var(--muted)' };
  for (let y = 0; y <= highestY + 1e-9; y += stepY) {
    svg.append(
      shape('line', { x1: EDGE.left, x2: WIDTH - EDGE.right, y1: placeY(y), y2: placeY(y), stroke: 'var(--border)' }),
    );
    svg.append(shape('text', { ...label, x: EDGE.left - 8, y: placeY(y) + 4, 'text-anchor': 'end' }, number(y, 1)));
  }
  const stepX = niceStep(highestX, 7);
  for (let x = 0; x <= highestX + 1e-9; x += stepX) {
    svg.append(
      shape('text', { ...label, x: placeX(x), y: HEIGHT - EDGE.bottom + 18, 'text-anchor': 'middle' }, number(x)),
    );
  }
  svg.append(shape('text', { ...label, x: WIDTH - EDGE.right, y: HEIGHT - 5, 'text-anchor': 'end' }, xLabel));
  const path = points
    .map(([x, y], index) => `${index ? 'L' : 'M'}${placeX(x).toFixed(1)} ${placeY(y).toFixed(1)}`)
    .join('');
  svg.append(
    shape('path', { d: path, fill: 'none', stroke: 'var(--select)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }),
  );

  const at = x => {
    const next = Math.max(
      1,
      points.findIndex(([value]) => value >= x),
    );
    const [[x0, y0], [x1, y1]] = [points[next - 1], points[next]];
    return y0 + ((x - x0) / (x1 - x0 || 1)) * (y1 - y0);
  };
  const dot = shape('circle', { r: 5, fill: 'var(--select)', stroke: 'var(--surface)', 'stroke-width': 2 });
  const text = shape('text', { fill: 'var(--text)', 'font-weight': 600 });
  svg.append(dot, text);
  function point(x, words) {
    const limited = Math.max(0, Math.min(highestX, x));
    const px = placeX(limited);
    const py = placeY(at(limited));
    dot.setAttribute('cx', px);
    dot.setAttribute('cy', py);
    const flip = px > WIDTH - 220;
    text.setAttribute('x', px + (flip ? -10 : 10));
    // The words stand above the highest point of the line beneath them
    const beneath = [0, 1, 2, 3, 4].map(index =>
      placeY(at(Math.max(0, Math.min(highestX, limited + (flip ? -1 : 1) * index * 0.07 * highestX)))),
    );
    text.setAttribute('y', Math.max(EDGE.top + 4, Math.min(py, ...beneath) - 10));
    text.setAttribute('text-anchor', flip ? 'end' : 'start');
    text.textContent = words ?? `${number(limited)} ${xLabel}: ${number(at(limited), 1)} ${yLabel}`;
  }
  const rest = () => (mark ? point(mark.x, mark.text) : point(0));
  svg.addEventListener('pointermove', event => {
    const box = svg.getBoundingClientRect();
    point(
      ((((event.clientX - box.left) / box.width) * WIDTH - EDGE.left) / (WIDTH - EDGE.left - EDGE.right)) * highestX,
    );
  });
  svg.addEventListener('pointerleave', rest);
  rest();
  return element(
    'figure',
    { className: 'drone-chart' },
    element('figcaption', { textContent: `${title}, ${yLabel}` }),
    svg,
  );
}
