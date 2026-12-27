// Dimension lines and part callouts drawn in SVG over a 3D view, the way a CAD sheet shows them.
import { Vector3 } from 'three';

const SVG = 'http://www.w3.org/2000/svg';
const ARROW = 7;

function element(name, attributes = {}, parent) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  parent?.append(node);
  return node;
}

const vector = value => (value instanceof Vector3 ? value : new Vector3(...value));

export class Annotations {
  constructor(stage) {
    this.stage = stage;
    this.layer = element('svg', { class: 'annotations', 'aria-hidden': 'true' });
    stage.canvas.after(this.layer);
  }

  /** Linear dimension from a to b, moved away by `offset`. */
  dimension() {
    const group = element('g', { class: 'dimension' }, this.layer);
    const extensionA = element('line', {}, group);
    const extensionB = element('line', {}, group);
    const line = element('line', {}, group);
    const arrows = element('path', { class: 'arrow' }, group);
    const plate = element('rect', { class: 'plate', rx: 2 }, group);
    const text = element('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' }, group);
    const setLine = (node, from, to) => {
      node.setAttribute('x1', from[0]);
      node.setAttribute('y1', from[1]);
      node.setAttribute('x2', to[0]);
      node.setAttribute('y2', to[1]);
    };
    return {
      group,
      update: ({ a, b, offset = [0, 0, 0], label, opacity = 1 }) => {
        group.style.display = opacity > 0.01 ? '' : 'none';
        if (opacity <= 0.01) return;
        group.style.opacity = opacity;
        const shift = vector(offset);
        const start = vector(a);
        const end = vector(b);
        const [pa, pb] = [start, end].map(point => this.stage.project(point));
        const [qa, qb] = [start, end].map(point => this.stage.project(point.clone().add(shift)));
        setLine(extensionA, pa, qa);
        setLine(extensionB, pb, qb);
        setLine(line, qa, qb);
        const length = Math.hypot(qb[0] - qa[0], qb[1] - qa[1]) || 1;
        const ux = (qb[0] - qa[0]) / length;
        const uy = (qb[1] - qa[1]) / length;
        const head = ([x, y], direction) => {
          const bx = x + ux * ARROW * direction;
          const by = y + uy * ARROW * direction;
          return `M${x} ${y}L${bx - uy * 2.6} ${by + ux * 2.6}L${bx + uy * 2.6} ${by - ux * 2.6}Z`;
        };
        arrows.setAttribute('d', head(qa, 1) + head(qb, -1));
        const middle = [(qa[0] + qb[0]) / 2, (qa[1] + qb[1]) / 2];
        if (text.textContent !== label) text.textContent = label;
        text.setAttribute('x', middle[0]);
        text.setAttribute('y', middle[1]);
        const width = label.length * 8.6 + 12;
        plate.setAttribute('x', middle[0] - width / 2);
        plate.setAttribute('y', middle[1] - 12);
        plate.setAttribute('width', width);
        plate.setAttribute('height', 24);
      },
    };
  }

  /** Short text on a leader line, for sizes that are not a distance: radius, thread. */
  note() {
    const group = element('g', { class: 'dimension' }, this.layer);
    const leader = element('polyline', { fill: 'none' }, group);
    const dot = element('circle', { class: 'arrow', r: 2.5 }, group);
    const text = element('text', { 'dominant-baseline': 'central' }, group);
    return {
      group,
      /** anchor: 3D point. reach: [x, y] of the elbow, in pixels from the anchor */
      update: ({ anchor, reach, label, opacity = 1 }) => {
        group.style.display = opacity > 0.01 ? '' : 'none';
        if (opacity <= 0.01) return;
        group.style.opacity = opacity;
        const [x, y] = this.stage.project(vector(anchor));
        const elbow = [x + reach[0], y + reach[1]];
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
        leader.setAttribute('points', `${x},${y} ${elbow.join()} ${elbow[0] + 14},${elbow[1]}`);
        if (text.textContent !== label) text.textContent = label;
        text.setAttribute('x', elbow[0] + 20);
        text.setAttribute('y', elbow[1]);
      },
    };
  }

  /** Leader from a point of the part to a numbered balloon with an optional name. */
  callout(number, name) {
    const group = element('g', { class: 'callout' }, this.layer);
    const leader = element('polyline', {}, group);
    const dot = element('circle', { class: 'dot', r: 2.5 }, group);
    const balloon = element('circle', { class: 'balloon', r: 13 }, group);
    const numeral = element(
      'text',
      { class: 'numeral', 'text-anchor': 'middle', 'dominant-baseline': 'central' },
      group,
    );
    const text = element('text', { class: 'name' }, group);
    numeral.textContent = number;
    text.textContent = name;
    return {
      group,
      /** anchor: 3D point. place: ([x, y]) => { balloon: [x, y], text: [x, y], align } */
      update: ({ anchor, place, opacity = 1 }) => {
        group.style.display = opacity > 0.01 ? '' : 'none';
        if (opacity <= 0.01) return;
        group.style.opacity = opacity;
        const from = this.stage.project(vector(anchor));
        const { balloon: to, text: at, align } = place(from);
        dot.setAttribute('cx', from[0]);
        dot.setAttribute('cy', from[1]);
        leader.setAttribute('points', `${from.join()} ${to.join()}`);
        balloon.setAttribute('cx', to[0]);
        balloon.setAttribute('cy', to[1]);
        numeral.setAttribute('x', to[0]);
        numeral.setAttribute('y', to[1]);
        text.style.display = at ? '' : 'none';
        if (!at) return;
        text.setAttribute('x', at[0]);
        text.setAttribute('y', at[1]);
        text.setAttribute('text-anchor', align);
        text.setAttribute('dominant-baseline', 'central');
      },
    };
  }
}
