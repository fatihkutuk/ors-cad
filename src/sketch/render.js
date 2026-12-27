// Draws the sketch into its SVG. Knows nothing about tools or events.
import { cizgiYap, kareler, kutu } from '../eskizsekil.js';
import { duzgunNokta, yayNokta, yolNokta } from '../eskizyol.js';

const NS = 'http://www.w3.org/2000/svg';
const RESIZE_CURSOR = { '1,1': 'nesw', '-1,-1': 'nesw', '-1,1': 'nwse', '1,-1': 'nwse', '1,0': 'ew', '-1,0': 'ew', '0,1': 'ns', '0,-1': 'ns' };
const mix = (color, percent) => `color-mix(in srgb,var(${color}) ${percent}%,transparent)`;

export const formatNumber = v => String(Math.round(v * 100) / 100).replace('.', ',');
export const pathOf = (points, open) => 'M' + points.map(p => `${p[0]} ${-p[1]}`).join('L') + (open ? '' : 'Z');

export function slotPoints(s) {
  const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1;
  const x = -(s.b[1] - s.a[1]) / l * s.r;
  const y = (s.b[0] - s.a[0]) / l * s.r;
  return yolNokta([[s.a[0] - x, s.a[1] - y], [s.b[0] - x, s.b[1] - y, 1], [s.b[0] + x, s.b[1] + y], [s.a[0] + x, s.a[1] + y, 1]]);
}

export function shapePath(s) {
  if (s.tur === 'dortgen') return pathOf(yolNokta(cizgiYap(s).n));
  if (s.tur === 'duzgun') return pathOf(duzgunNokta(s));
  if (s.tur === 'kanal') return pathOf(slotPoints(s));
  return pathOf(yolNokta(s.n, s.acik), s.acik);
}

// view: { center, width, height } in millimetres
export function createRenderer(svg) {
  let px = 1;

  function element(tag, attributes, parent = svg) {
    const e = document.createElementNS(NS, tag);
    for (const name in attributes) {
      if (name === 'fill' || name === 'stroke') e.style[name] = attributes[name];
      else e.setAttribute(name, attributes[name]);
    }
    parent.append(e);
    return e;
  }

  function start(view) {
    px = view.width / 1000;
    svg.setAttribute('viewBox', `${view.center[0] - view.width / 2} ${-view.center[1] - view.height / 2} ${view.width} ${view.height}`);
    svg.replaceChildren();
  }

  function background(view, { transparent, grid, image }) {
    const left = view.center[0] - view.width / 2;
    const top = -view.center[1] - view.height / 2;
    element('rect', { x: left, y: top, width: view.width, height: view.height, fill: transparent ? mix('--tuval', 38) : 'var(--ikinci)', 'pointer-events': 'none' });
    if (image) {
      const height = image.width * image.ratio;
      element('image', { href: image.url, x: -image.width / 2, y: -height / 2, width: image.width, height, opacity: .45 });
    }
    const step = view.width > 700 ? 100 : view.width > 260 ? 50 : 10;
    const line = (value, a) => {
      if (!grid && value) return;
      element('line', { ...a, stroke: value ? mix('--soluk', 22) : mix('--soluk', 75), 'stroke-width': px, 'pointer-events': 'none' });
    };
    for (let x = Math.ceil(left / step) * step; x <= left + view.width; x += step) line(x, { x1: x, x2: x, y1: top, y2: top + view.height });
    for (let y = Math.ceil(top / step) * step; y <= top + view.height; y += step) line(y, { y1: y, y2: y, x1: left, x2: left + view.width });
  }

  const outlineOfFace = points => element('path', {
    d: pathOf(points),
    fill: mix('--sec', 8),
    stroke: 'var(--sec)',
    'pointer-events': 'none',
    'stroke-width': 1.6 * px,
    'stroke-dasharray': `${8 * px} ${5 * px}`,
  });

  function shape(s, { selected, locked }) {
    const color = selected ? 'var(--sec)' : locked ? 'var(--iyi)' : s.delik ? 'var(--soluk)' : 'var(--yazi)';
    const attributes = {
      fill: s.acik ? 'none' : s.delik ? mix('--yuzey', 82) : mix('--ana', 34),
      stroke: color,
      'stroke-width': (selected ? 2.6 : 2) * px,
      'stroke-dasharray': s.delik ? `${9 * px} ${5 * px}` : '',
    };
    const e = s.tur === 'daire' ? element('circle', { cx: s.m[0], cy: -s.m[1], r: s.r, ...attributes }) : element('path', { d: shapePath(s), ...attributes });
    e.dataset.shape = s.id;
    if (s.acik) e.style.pointerEvents = 'stroke';
  }

  // A coloured line over an edge, circle or point: hover, picked, about to be cut
  function highlight(target, color, width = 4) {
    const common = { fill: 'none', stroke: color, 'stroke-width': width * px, 'stroke-linecap': 'round', 'pointer-events': 'none' };
    if (target.point) return element('circle', { cx: target.point[0], cy: -target.point[1], r: 6 * px, ...common, fill: 'var(--yuzey)' });
    const e = target.piece;
    if (!e.a) return element('circle', { cx: e.center[0], cy: -e.center[1], r: e.radius, ...common });
    return element('path', { d: pathOf(yolNokta([[...e.a, e.bulge || 0], e.b], true), true), ...common });
  }

  const preview = (path, filled = true) => element('path', { d: path, fill: filled ? mix('--ana', 16) : 'none', stroke: 'var(--ana)', 'stroke-width': 2.4 * px, 'pointer-events': 'none' });
  const previewCircle = (center, radius) => element('circle', { cx: center[0], cy: -center[1], r: radius, fill: mix('--ana', 16), stroke: 'var(--ana)', 'stroke-width': 2.4 * px, 'pointer-events': 'none' });

  function label(x, y, text, color = 'var(--yazi)', textColor = 'var(--yuzey)') {
    const group = element('g', { 'pointer-events': 'none' });
    const width = (text.length * 8.6 + 14) * px;
    element('rect', { x: x - width / 2, y: -y - 12 * px, width, height: 24 * px, rx: 5 * px, fill: color }, group);
    element('text', { x, y: -y, 'font-size': 15 * px, fill: textColor, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 600 }, group).textContent = text;
  }

  // Alignment helper from a point the pointer lines up with; axis 0 = same x, 1 = same y
  function guide(point, axis, p) {
    const ends = axis ? { x1: point[0], x2: p[0], y1: -point[1], y2: -point[1] } : { x1: point[0], x2: point[0], y1: -point[1], y2: -p[1] };
    element('line', { ...ends, stroke: 'var(--kilavuz)', 'stroke-width': 1.4 * px, 'pointer-events': 'none' });
  }

  const cursor = p => element('circle', { cx: p[0], cy: -p[1], r: 3.5 * px, fill: 'var(--ana)', 'pointer-events': 'none' });

  // Extension lines, arrows and arc of a driving dimension; its label is an overlay button
  function dimension(graphic, color) {
    const stroke = { fill: 'none', stroke: color, 'stroke-width': 1.3 * px, 'pointer-events': 'none' };
    for (const [a, b] of graphic.lines) element('line', { x1: a[0], y1: -a[1], x2: b[0], y2: -b[1], ...stroke });
    for (const [tip, u] of graphic.arrows) {
      const wing = side => `${tip[0] - (u[0] * 9 + u[1] * side) * px} ${-(tip[1] - (u[1] * 9 - u[0] * side) * px)}`;
      element('path', { d: `M${wing(3.2)}L${tip[0]} ${-tip[1]}L${wing(-3.2)}`, ...stroke });
    }
    const { arc } = graphic;
    if (arc) element('path', { d: pathOf(yolNokta([[...arc.a, arc.bulge], arc.b], true), true), ...stroke });
  }

  // Resize squares, corner points, edge middles and the turning knob of the selected shape. Returns its padded box.
  function handles(s, angle) {
    const pad = s.tur === 'cokgen' ? 13 * px : 0;
    const [x0, y0, x1, y1] = kutu(s);
    if (pad) {
      element('rect', {
        x: x0 - pad,
        y: -y1 - pad,
        width: x1 - x0 + 2 * pad,
        height: y1 - y0 + 2 * pad,
        fill: 'none',
        stroke: 'var(--sec)',
        'stroke-width': px,
        'stroke-dasharray': `${4 * px} ${4 * px}`,
        'pointer-events': 'none',
      });
    }
    const grip = (p, name, r = 5.5) => {
      const e = element('circle', { cx: p[0], cy: -p[1], r: r * px, fill: 'var(--yuzey)', stroke: 'var(--sec)', 'stroke-width': 2.2 * px });
      e.dataset.handle = name;
      e.style.cursor = 'grab';
    };
    if (s.tur === 'cokgen') {
      s.n.forEach((p, i) => grip(p, `point:${i}`));
      s.n.forEach((p, i) => {
        if (s.acik && i === s.n.length - 1) return;
        const q = s.n[(i + 1) % s.n.length];
        grip(yayNokta(p, q, p[2], 2)[0] || [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], `bend:${i}`, 3.6);
      });
    } else if (s.tur === 'kanal') {
      grip(s.a, 'point:0');
      grip(s.b, 'point:1');
    }
    for (const [name, x, y] of kareler(s, pad)) {
      const e = element('rect', { x: x - 6 * px, y: -y - 6 * px, width: 12 * px, height: 12 * px, fill: 'var(--yuzey)', stroke: 'var(--yazi)', 'stroke-width': 2 * px });
      e.dataset.handle = `box:${name}`;
      e.style.cursor = RESIZE_CURSOR[name] ? `${RESIZE_CURSOR[name]}-resize` : 'move';
    }
    if (s.tur !== 'daire') turningKnob((x0 + x1) / 2, y1 + pad, angle);
    return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  }

  function turningKnob(x, top, angle) {
    const y = top + 34 * px;
    const line = { fill: 'none', stroke: 'var(--sec)', 'pointer-events': 'none' };
    element('line', { x1: x, x2: x, y1: -top - 6 * px, y2: -y + 9 * px, ...line, 'stroke-width': 1.4 * px });
    const knob = element('circle', { cx: x, cy: -y, r: 9 * px, fill: 'var(--yuzey)', stroke: 'var(--sec)', 'stroke-width': 2 * px });
    knob.dataset.handle = 'turn';
    knob.style.cursor = 'grab';
    const at = (dx, dy) => `${x + dx * px} ${-y + dy * px}`;
    element('path', { d: `M${at(-4, 1.5)}A${4 * px} ${4 * px} 0 1 1 ${at(2.6, 3.2)}M${at(-6.6, -.6)}L${at(-4, 2)}L${at(-1.6, -.8)}`, ...line, 'stroke-width': 1.7 * px });
    if (angle != null) label(x, y + 26 * px, formatNumber(angle) + '°', 'var(--sec)', 'var(--secY)');
  }

  return { start, background, outlineOfFace, shape, highlight, preview, previewCircle, label, guide, cursor, dimension, handles, size: v => v * px };
}
