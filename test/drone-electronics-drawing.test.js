import { describe, expect, it } from 'vitest';
import {
  buildMotorLayout,
  buildWiring,
  designBoard,
  drawBoard,
  drawMotorMap,
  drawSchematic,
  drawWiringDiagram,
  ELECTRONICS_CATALOGUE,
  findOverlaps,
  LAYOUT_TYPES,
} from '../src/modes/drone/electronics/index.js';
import { change, QUAD, randomizer } from './drone-electronics-helpers.js';

/** A small strict XML reader: throws on a wrong nesting, a bare & or a repeated attribute. */
function readXml(text) {
  const stack = [];
  const counts = {};
  let position = 0;
  const checkText = part => {
    if (/&(?!(amp|lt|gt|quot|apos|#\d+);)/.test(part) || part.includes('>')) {
      throw new Error(`Bad text: ${part}`);
    }
  };
  const tag = /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/y;
  while (position < text.length) {
    const next = text.indexOf('<', position);
    checkText(text.slice(position, next < 0 ? text.length : next));
    if (next < 0) {
      break;
    }
    tag.lastIndex = next;
    const match = tag.exec(text);
    if (!match) {
      throw new Error(`Bad tag: ${text.slice(next, next + 80)}`);
    }
    const [whole, closing, name, attributes, empty] = match;
    const names = [...attributes.matchAll(/([\w:-]+)="([^"]*)"/g)];
    names.forEach(item => checkText(item[2]));
    if (new Set(names.map(item => item[1])).size !== names.length) {
      throw new Error(`Repeated attribute: ${whole}`);
    }
    if (closing) {
      if (stack.pop() !== name) {
        throw new Error(`Wrong closing tag: ${name}`);
      }
    } else {
      counts[name] = (counts[name] ?? 0) + 1;
      if (!empty) {
        stack.push(name);
      }
    }
    position = next + whole.length;
  }
  if (stack.length) {
    throw new Error(`Not closed: ${stack}`);
  }
  return counts;
}

function expectGood(drawing, label) {
  const counts = readXml(drawing.svg);
  expect(counts.svg, label).toBe(1);
  expect(findOverlaps(drawing.labels), label).toEqual([]);
  expect(drawing.svg, label).not.toMatch(/NaN|undefined|Infinity/);
  for (const item of drawing.labels) {
    const inside =
      item.x >= -1 &&
      item.y >= -1 &&
      item.x + item.width <= drawing.width + 1 &&
      item.y + item.height <= drawing.height + 1;
    expect(inside, `${label}: ${item.text}`).toBe(true);
  }
}

describe('drone drawings', () => {
  it('reads bad XML as bad', () => {
    expect(() => readXml('<svg><g></svg>')).toThrow();
    expect(() => readXml('<svg a="1" a="2"/>')).toThrow();
    expect(() => readXml('<svg>a & b</svg>')).toThrow();
    expect(
      findOverlaps([
        { text: 'a', x: 0, y: 0, width: 10, height: 10 },
        { text: 'b', x: 5, y: 5, width: 10, height: 10 },
      ]),
    ).toHaveLength(1);
  });

  it('draws every layout without overlapping labels', () => {
    for (const type of LAYOUT_TYPES) {
      const wiring = buildWiring(
        change({
          layout: { type, wheelbase: 500 },
          flightController: 'matek-h743-slim-v3',
          electronics: { leds: 'ws2812-8' },
        }),
      );
      for (const theme of ['light', 'dark', 'auto']) {
        expectGood(drawWiringDiagram(wiring, { theme }), type);
        expectGood(drawSchematic(wiring, { theme }), type);
        expectGood(
          drawMotorMap(buildMotorLayout({ type, wheelbase: 500 }, { firmware: 'betaflight' }), { theme }),
          type,
        );
      }
    }
  });

  it('draws 250 random part combinations', () => {
    const random = randomizer(5);
    const { escs, flightControllers, receivers, videoSystems, gpsModules } = ELECTRONICS_CATALOGUE;
    const videos = videoSystems.filter(item => item.role !== 'camera');
    for (let index = 0; index < 250; index += 1) {
      const board = random.pick(flightControllers);
      const design = change({
        layout: { type: random.pick(LAYOUT_TYPES), wheelbase: 400 },
        flightController: board.id,
        esc: board.escBuiltIn ? null : random.pick(escs).id,
        receiver: random.pick(receivers).id,
        video: random.pick([null, ...videos])?.id,
        gps: random.pick([null, ...gpsModules])?.id,
      });
      const label = JSON.stringify([
        board.id,
        design.esc,
        design.receiver,
        design.video,
        design.gps,
        design.layout.type,
      ]);
      expectGood(drawWiringDiagram(buildWiring(design)), label);
    }
  });

  it('highlights the wires of one step', () => {
    const wiring = buildWiring(QUAD);
    const plain = drawWiringDiagram(wiring).svg;
    const marked = drawWiringDiagram(wiring, { highlight: { step: 'receiver' } });
    expect(marked.svg).not.toBe(plain);
    expectGood(marked, 'highlight');
  });

  it('escapes names typed by the user', () => {
    const wiring = buildWiring(change({ motor: { ...QUAD.motor, name: '<script>alert("1")</script> & co' } }));
    const { svg } = drawWiringDiagram(wiring);
    expect(svg).not.toContain('<script');
    readXml(svg);
  });

  it('draws every sheet of a circuit board', () => {
    for (const mcu of ['STM32F405', 'STM32H743', 'RP2350']) {
      const board = designBoard({ mcu, uarts: 2, osd: mcu !== 'RP2350' });
      const sheets = drawBoard(board);
      expect(sheets.length).toBeGreaterThan(4);
      for (const sheet of sheets) {
        expectGood(sheet, `${mcu} ${sheet.title}`);
      }
    }
  });
});
