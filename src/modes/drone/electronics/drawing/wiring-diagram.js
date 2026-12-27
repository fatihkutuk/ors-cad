// Wiring diagram for a phone-wide page. Boards sit in the middle, parts on both sides,
// so that nearly every wire is one straight line.
import { padKey } from '../netlist.js';
import { SvgWriter, fitText, netKindName, NET_KINDS, wrapText } from './svg.js';

const WIDTH = 640;
const MARGIN = 12;
const SIDE_WIDTH = 190;
const LEFT_X = MARGIN;
const RIGHT_X = WIDTH - MARGIN - SIDE_WIDTH;
const CORE_X = 255;
const CORE_WIDTH = 130;
const PLUS_X = 290;
const MINUS_X = 350;
const CENTER_X = WIDTH / 2;
const ROW = 28;
const TITLE_SIZE = 18;
const SMALL_SIZE = 15;
const PAD_SIZE = 16;
const PHASES = ['A', 'B', 'C'];

/**
 * Draws the wiring.
 * options: { theme: 'auto' | 'light' | 'dark', highlight: { step } | { nets: [] } | null }
 * Returns { svg, width, height, labels, boxes }.
 */
export function drawWiringDiagram(wiring, { theme = 'auto', highlight = null } = {}) {
  const drawing = new Diagram(wiring, highlight);
  return drawing.render(theme);
}

class Diagram {
  constructor(wiring, highlight) {
    this.wiring = wiring;
    this.highlight = highlight;
    this.svg = new SvgWriter(WIDTH);
    this.y = 0;
    this.netById = new Map(wiring.nets.map(net => [net.id, net]));
    this.wiresByPad = new Map();
    this.drawnWires = new Set();
    for (const wire of wiring.wires) {
      if (wire.internal && !this.isBoardLink(wire)) {
        continue;
      }
      for (const end of [wire.from, wire.to]) {
        const key = padKey(end.ref, end.pad);
        if (!this.wiresByPad.has(key)) {
          this.wiresByPad.set(key, []);
        }
        this.wiresByPad.get(key).push(wire);
      }
    }
    this.component = new Map(wiring.components.map(component => [component.ref, component]));
  }

  // Links between the ESC half and the controller half of an all-in-one board.
  isBoardLink(wire) {
    return wire.from.ref !== wire.to.ref;
  }

  render(theme) {
    const { svg, wiring } = this;
    svg.text(MARGIN, 34, 'Kablo şeması', { size: 24, bold: true });
    svg.text(MARGIN, 58, 'Uçların yeri kartında farklı olabilir. Yazılarına bak.', { size: SMALL_SIZE, fill: 'muted' });
    this.y = 78;
    if (!wiring.complete) {
      svg.text(MARGIN, 110, 'Pil, motor, ESC ve uçuş kartını seçince şema çizilir.', { size: 17 });
      return svg.finish(140, this.describe(theme));
    }
    this.drawPower();
    this.drawEscSection();
    this.drawControllerSection();
    this.drawLegend();
    return svg.finish(this.y, this.describe(theme));
  }

  describe(theme) {
    return {
      title: 'Drone kablo şeması',
      description: 'Pil, ESC, motorlar, uçuş kartı ve ona bağlı parçaların kabloları.',
      theme,
    };
  }

  // ---------- wires ----------

  isDimmed(wire) {
    if (!this.highlight) {
      return false;
    }
    if (this.highlight.step) {
      return wire.step !== this.highlight.step;
    }
    return !(this.highlight.nets ?? []).includes(wire.net);
  }

  wire(wire, points, { halo = false } = {}) {
    const net = this.netById.get(wire.net);
    const kind = net?.kind ?? 'signal';
    const thick = { battery: 5, ground: 3, phase: 4 }[kind] ?? 3;
    const width = kind === 'ground' && (wire.gauge ?? 30) <= 16 ? 5 : thick;
    const dim = this.isDimmed(wire) ? ' opacity="0.16"' : '';
    this.svg.raw(`<g data-net="${wire.net}" data-step="${wire.step ?? ''}" data-wire="${wire.id}"${dim}>`);
    if (halo) {
      this.svg.line(points, { stroke: 'paper', width: width + 8 });
    }
    this.svg.line(points, { stroke: kind, width });
    const [first] = points;
    const last = points[points.length - 1];
    this.svg.dot(first[0], first[1], 4, kind);
    this.svg.dot(last[0], last[1], 4, kind);
    this.svg.raw('</g>');
    this.drawnWires.add(wire.id);
  }

  wiresOf(ref, pad) {
    return this.wiresByPad.get(padKey(ref, pad)) ?? [];
  }

  wireBetween(refA, padA, refB) {
    return this.wiresOf(refA, padA).find(wire => wire.from.ref === refB || wire.to.ref === refB);
  }

  // ---------- battery, plug, power module ----------

  topBox(ref, height, subtitle) {
    const component = this.component.get(ref);
    const x = CENTER_X - 100;
    this.svg.box(ref, x, this.y, 200, height);
    this.svg.text(CENTER_X, this.y + 24, fitText(component.title, TITLE_SIZE, 185, true), {
      size: TITLE_SIZE,
      anchor: 'middle',
      bold: true,
    });
    if (subtitle) {
      this.svg.text(CENTER_X, this.y + 44, fitText(subtitle, SMALL_SIZE, 185), {
        size: SMALL_SIZE,
        anchor: 'middle',
        fill: 'muted',
      });
    }
    return component;
  }

  padMarks(y, plus = '+', minus = '−') {
    this.svg.text(PLUS_X, y, plus, { size: PAD_SIZE, anchor: 'middle', bold: true, fill: 'battery' });
    this.svg.text(MINUS_X, y, minus, { size: PAD_SIZE, anchor: 'middle', bold: true, fill: 'ground' });
  }

  drawPower() {
    const battery = this.component.get('BAT');
    this.topBox('BAT', 76, battery.subtitle);
    this.padMarks(this.y + 68);
    this.y += 76;
    this.powerPair('BAT', '+', '-', 'J1', 28);
    this.topBox('J1', 62);
    this.padMarks(this.y + 52);
    this.y += 62;
    let source = ['J1', '+', '-'];
    if (this.component.has('PM1')) {
      this.powerPair('J1', '+', '-', 'PM1', 34);
      const module = this.component.get('PM1');
      this.topBox('PM1', 96, module.subtitle);
      this.svg.text(PLUS_X, this.y + 66, 'GİR', { size: 14, anchor: 'middle', fill: 'muted' });
      this.padMarks(this.y + 88, 'ÇIK+', 'ÇIK−');
      this.y += 96;
      source = ['PM1', 'OUT+', 'OUT-'];
    }
    this.powerSource = source;
  }

  powerPair(ref, plus, minus, target, length) {
    const plusWire = this.wireBetween(ref, plus, target);
    const minusWire = this.wireBetween(ref, minus, target);
    this.wire(plusWire, [
      [PLUS_X, this.y],
      [PLUS_X, this.y + length],
    ]);
    this.wire(minusWire, [
      [MINUS_X, this.y],
      [MINUS_X, this.y + length],
    ]);
    const label = plusWire.supplied
      ? 'pilin kendi kablosu'
      : `${plusWire.gauge} AWG, ${centimetres(plusWire.lengthMm)}`;
    this.svg.text(PLUS_X - 14, this.y + length / 2 + 5, label, { size: SMALL_SIZE, anchor: 'end', fill: 'muted' });
    this.y += length;
  }

  // ---------- ESC and motors ----------

  drawEscSection() {
    const hub = this.component.has('PDB1') ? 'PDB1' : 'ESC1';
    this.drawHubFeed(hub);
    if (hub === 'PDB1') {
      this.drawDistribution();
      return;
    }
    const boards = this.wiring.components.filter(component => component.kind === 'esc');
    boards.forEach((board, index) => {
      if (index > 0) {
        this.drawExtraFeed(board.ref);
      }
      this.drawEscBoard(board);
    });
  }

  drawHubFeed(hub) {
    const [ref, plus, minus] = this.powerSource;
    const plusWire = this.wireBetween(ref, plus, hub);
    const minusWire = this.wireBetween(ref, minus, hub);
    const length = this.component.has('C1') ? 110 : 44;
    const top = this.y;
    this.wire(plusWire, [
      [PLUS_X, top],
      [PLUS_X, top + length],
    ]);
    this.wire(minusWire, [
      [MINUS_X, top],
      [MINUS_X, top + length],
    ]);
    this.svg.text(PLUS_X - 14, top + 28, `${plusWire.gauge} AWG, ${centimetres(plusWire.lengthMm)}`, {
      size: SMALL_SIZE,
      anchor: 'end',
      fill: 'muted',
    });
    const capacitor = this.component.get('C1');
    if (capacitor) {
      const boxY = top + 16;
      this.svg.box('C1', RIGHT_X, boxY, SIDE_WIDTH, 80);
      this.svg.text(RIGHT_X + 30, boxY + 22, fitText(capacitor.title, TITLE_SIZE, 150, true), {
        size: TITLE_SIZE,
        bold: true,
      });
      this.svg.text(RIGHT_X + 30, boxY + 44, fitText(capacitor.subtitle, SMALL_SIZE, 150), {
        size: SMALL_SIZE,
        fill: 'muted',
      });
      this.svg.text(RIGHT_X + 30, boxY + 66, 'ESC ucuna lehimle', { size: SMALL_SIZE, fill: 'muted' });
      const minusY = boxY + 30;
      const plusY = boxY + 62;
      this.svg.text(RIGHT_X + 10, minusY + 5, '−', { size: PAD_SIZE, bold: true, fill: 'ground' });
      this.svg.text(RIGHT_X + 10, plusY + 5, '+', { size: PAD_SIZE, bold: true, fill: 'battery' });
      this.wire(this.wiresOf('C1', '-')[0], [
        [MINUS_X, minusY],
        [RIGHT_X, minusY],
      ]);
      this.wire(
        this.wiresOf('C1', '+')[0],
        [
          [PLUS_X, plusY],
          [RIGHT_X, plusY],
        ],
        { halo: true },
      );
    }
    this.y = top + length;
  }

  drawExtraFeed(ref) {
    const plusWire = this.wiresOf(ref, 'VBAT')[0];
    const minusWire = this.wiresOf(ref, 'GND')[0];
    this.svg.text(PLUS_X - 14, this.y + 28, `${plusWire.from.ref === 'PM1' ? 'güç modülünden' : 'pil fişinden'}`, {
      size: SMALL_SIZE,
      anchor: 'end',
      fill: 'muted',
    });
    this.wire(plusWire, [
      [PLUS_X, this.y + 12],
      [PLUS_X, this.y + 44],
    ]);
    this.wire(minusWire, [
      [MINUS_X, this.y + 12],
      [MINUS_X, this.y + 44],
    ]);
    this.y += 44;
  }

  splitMotors(motors) {
    const left = [];
    const right = [];
    for (const motor of motors) {
      if (Math.abs(motor.x) < 1) {
        (left.length <= right.length ? left : right).push(motor);
      } else {
        (motor.x < 0 ? left : right).push(motor);
      }
    }
    const frontFirst = (first, second) => second.y - first.y;
    return [left.sort(frontFirst), right.sort(frontFirst)];
  }

  drawEscBoard(board) {
    const channels = [];
    for (const wire of this.wiring.wires) {
      if (wire.from.ref === board.ref && wire.to.ref.startsWith('M') && wire.to.pad === 'A') {
        const motor = this.component.get(wire.to.ref).motor;
        channels.push({ motor, channel: wire.from.pad.slice(1, -1), ref: board.ref });
      }
    }
    const byMotor = new Map(channels.map(entry => [entry.motor.number, entry]));
    const [left, right] = this.splitMotors(channels.map(entry => entry.motor));
    const motorHeight = 104;
    const spacing = 12;
    const rows = Math.max(left.length, right.length, 1);
    const top = this.y;
    const headHeight = 82;
    const bodyHeight = headHeight + rows * (motorHeight + spacing);
    this.svg.box(board.ref, CORE_X, top, CORE_WIDTH, bodyHeight);
    this.padMarks(top + 20, 'PİL+', 'PİL−');
    this.svg.text(CENTER_X, top + 42, board.title, { size: TITLE_SIZE, anchor: 'middle', bold: true });
    this.coreName(board.subtitle, top + 59);
    const sides = [
      { motors: left, isLeft: true },
      { motors: right, isLeft: false },
    ];
    for (const side of sides) {
      side.motors.forEach((motor, index) => {
        const y = top + headHeight + index * (motorHeight + spacing);
        const { channel } = byMotor.get(motor.number);
        this.drawMotor(motor, side.isLeft, y, motorHeight);
        PHASES.forEach((phase, phaseIndex) => {
          const wireY = y + 22 + phaseIndex * 30;
          const pad = `M${channel}${phase}`;
          const wire = this.wiresOf(board.ref, pad)[0];
          this.horizontal(wire, side.isLeft, wireY);
          this.corePad(`${channel}${phase}`, side.isLeft, wireY);
        });
      });
    }
    this.y = top + bodyHeight;
    this.drawHarness(board);
  }

  coreName(name, y) {
    wrapText(name, 13, CORE_WIDTH - 8).forEach((line, index) => {
      this.svg.text(CENTER_X, y + index * 15, line, { size: 13, anchor: 'middle', fill: 'muted' });
    });
  }

  drawMotor(motor, isLeft, y, height) {
    const x = isLeft ? LEFT_X : RIGHT_X;
    this.svg.box(`M${motor.number}`, x, y, SIDE_WIDTH, height);
    const textX = isLeft ? x + 10 : x + 34;
    const maxWidth = SIDE_WIDTH - 44;
    this.svg.text(textX, y + 26, `Motor ${motor.number}`, { size: TITLE_SIZE, bold: true });
    this.svg.text(textX, y + 48, fitText(motor.label, SMALL_SIZE, maxWidth), { size: SMALL_SIZE });
    const spin = motor.direction === 'CW' ? 'saat yönü (CW)' : 'ters yön (CCW)';
    this.svg.text(textX, y + 70, fitText(spin, SMALL_SIZE, maxWidth), { size: SMALL_SIZE });
    const wire = this.wiresOf(`M${motor.number}`, 'A')[0];
    this.svg.text(textX, y + 92, `${wire.gauge} AWG, ${centimetres(wire.lengthMm)}`, {
      size: SMALL_SIZE,
      fill: 'muted',
    });
    PHASES.forEach((phase, index) => {
      const padX = isLeft ? x + SIDE_WIDTH - 10 : x + 10;
      this.svg.text(padX, y + 27 + index * 30, phase, {
        size: PAD_SIZE,
        anchor: isLeft ? 'end' : 'start',
        fill: 'phase',
        bold: true,
      });
    });
  }

  horizontal(wire, isLeft, y) {
    if (!wire) {
      return;
    }
    const from = isLeft ? LEFT_X + SIDE_WIDTH : CORE_X + CORE_WIDTH;
    const to = isLeft ? CORE_X : RIGHT_X;
    this.wire(wire, [
      [from, y],
      [to, y],
    ]);
  }

  corePad(name, isLeft, y) {
    const x = isLeft ? CORE_X + 9 : CORE_X + CORE_WIDTH - 9;
    this.svg.text(x, y + 5, name, { size: PAD_SIZE, anchor: isLeft ? 'start' : 'end' });
  }

  // A wide strip under the ESC, short wires, and the matching strip of the flight controller.
  drawHarness(board) {
    const pads = [];
    for (const pad of board.pads) {
      const wire = this.wireBetween(board.ref, pad.id, 'FC');
      if (wire) {
        const other = wire.from.ref === 'FC' ? wire.from : wire.to;
        const target = this.component.get('FC').pads.find(item => item.id === other.pad);
        pads.push({ wire, name: pad.name, target: target.name });
      }
    }
    if (pads.length === 0) {
      return;
    }
    const inside = Boolean(board.builtIn);
    const gap = 56;
    this.strip(
      board.ref,
      pads.map(pad => pad.name),
      this.y,
    );
    const top = this.y + 34;
    pads.forEach((pad, index) => {
      const x = this.stripX(index, pads.length);
      this.wire(pad.wire, [
        [x, top],
        [x, top + gap],
      ]);
    });
    this.y = top + gap;
    this.strip(
      'FC',
      pads.map(pad => pad.target),
      this.y,
    );
    this.y += 34;
    const note = inside ? 'Uçuş kartı ucu (aynı kartta, kablo gerekmez)' : 'Uçuş kartındaki ESC fişi';
    this.svg.text(CENTER_X, this.y + 19, note, { size: SMALL_SIZE, anchor: 'middle', fill: 'muted' });
    this.y += 34;
  }

  stripX(index, count) {
    const step = (WIDTH - 2 * MARGIN) / count;
    return MARGIN + step * (index + 0.5);
  }

  strip(ref, names, y) {
    this.svg.box(ref, MARGIN, y, WIDTH - 2 * MARGIN, 34);
    names.forEach((name, index) => {
      this.svg.text(this.stripX(index, names.length), y + 23, name, { size: PAD_SIZE, anchor: 'middle' });
    });
  }

  // ---------- separate ESCs around a distribution board ----------

  drawDistribution() {
    const motors = this.wiring.layout.motors;
    const [left, right] = this.splitMotors(motors);
    const hasTelemetry = this.wiresOf('ESC1', 'TLM').length > 0;
    const escHeight = hasTelemetry ? 152 : 124;
    const motorGap = 26;
    const motorHeight = 74;
    const cellHeight = escHeight + motorGap + motorHeight + 16;
    const rows = Math.max(left.length, right.length);
    const top = this.y;
    const headHeight = 70;
    this.svg.box('PDB1', CORE_X, top, CORE_WIDTH, headHeight + rows * cellHeight);
    this.padMarks(top + 20, 'PİL+', 'PİL−');
    this.svg.text(CENTER_X, top + 44, 'Güç dağıtım', { size: 17, anchor: 'middle', bold: true });
    this.svg.text(CENTER_X, top + 63, 'kartı', { size: 17, anchor: 'middle', bold: true });
    const sides = [
      { motors: left, isLeft: true },
      { motors: right, isLeft: false },
    ];
    for (const side of sides) {
      side.motors.forEach((motor, index) => {
        this.drawSingleEsc(motor, side.isLeft, top + headHeight + index * cellHeight, {
          escHeight,
          motorGap,
          motorHeight,
        });
      });
    }
    this.y = top + headHeight + rows * cellHeight;
    this.drawSingleSignals();
  }

  drawSingleEsc(motor, isLeft, y, { escHeight, motorGap, motorHeight }) {
    const ref = `ESC${motor.number}`;
    const component = this.component.get(ref);
    const x = isLeft ? LEFT_X : RIGHT_X;
    const outer = isLeft ? x + 10 : x + SIDE_WIDTH - 10;
    const inner = isLeft ? x + SIDE_WIDTH - 9 : x + 9;
    const outerAnchor = isLeft ? 'start' : 'end';
    const innerAnchor = isLeft ? 'end' : 'start';
    this.svg.box(ref, x, y, SIDE_WIDTH, escHeight);
    this.svg.text(outer, y + 24, component.title, { size: TITLE_SIZE, bold: true, anchor: outerAnchor });
    const feeds = [
      ['VBAT', '+', 'PİL+'],
      ['GND', '−', 'PİL−'],
    ];
    feeds.forEach(([pad, sign, name], index) => {
      const wireY = y + 18 + index * ROW;
      const wire = this.wireBetween(ref, pad, 'PDB1');
      this.horizontal(wire, isLeft, wireY);
      this.svg.text(inner, wireY + 5, name, { size: PAD_SIZE, anchor: innerAnchor });
      this.corePad(`${motor.number}${sign}`, isLeft, wireY);
    });
    const signals = [
      ['S', 'SİNYAL'],
      ['SGND', 'GND'],
      ['TLM', 'TLM'],
    ];
    let row = 0;
    for (const [pad, name] of signals) {
      const wire = this.wireBetween(ref, pad, 'FC');
      if (!wire) {
        continue;
      }
      const wireY = y + 78 + row * ROW;
      const target = wire.from.ref === 'FC' ? wire.from.pad : wire.to.pad;
      this.svg.text(inner, wireY + 5, name, { size: PAD_SIZE, anchor: innerAnchor });
      this.flag(wire, isLeft, wireY, target);
      row += 1;
    }
    this.svg.text(outer, y + 48, fitText(component.subtitle, 13, 116), {
      size: 13,
      fill: 'muted',
      anchor: outerAnchor,
    });
    const feed = this.wireBetween(ref, 'VBAT', 'PDB1');
    this.svg.text(outer, y + 83, `${feed.gauge} AWG`, { size: SMALL_SIZE, fill: 'muted', anchor: outerAnchor });
    const motorY = y + escHeight + motorGap;
    this.svg.box(`M${motor.number}`, x, motorY, SIDE_WIDTH, motorHeight);
    this.svg.text(x + 10, motorY + 42, fitText(`Motor ${motor.number}, ${motor.label}`, 16, SIDE_WIDTH - 20, true), {
      size: 16,
      bold: true,
    });
    this.svg.text(x + 10, motorY + 63, motor.direction === 'CW' ? 'saat yönü (CW)' : 'ters yön (CCW)', {
      size: SMALL_SIZE,
    });
    PHASES.forEach((phase, index) => {
      const wireX = x + 40 + index * 55;
      const wire = this.wiresOf(ref, phase).find(item => item.to.ref === `M${motor.number}`);
      this.wire(wire, [
        [wireX, y + escHeight],
        [wireX, motorY],
      ]);
      this.svg.text(wireX, motorY + 19, phase, { size: PAD_SIZE, anchor: 'middle', fill: 'phase', bold: true });
    });
  }

  // A short stub with the name of the far end, for wires that would cross the drawing.
  flag(wire, isLeft, y, text) {
    const edge = isLeft ? LEFT_X + SIDE_WIDTH : RIGHT_X;
    const tip = isLeft ? edge + 9 : edge - 9;
    this.wire(wire, [
      [edge, y],
      [tip, y],
    ]);
    this.svg.text(isLeft ? tip + 5 : tip - 5, y + 5, text, {
      size: 14,
      anchor: isLeft ? 'start' : 'end',
      fill: 'accent',
    });
  }

  drawSingleSignals() {
    const entries = [];
    for (const pad of ['FC+', 'FC-']) {
      const wire = this.wireBetween('PDB1', pad, 'FC');
      if (wire) {
        entries.push({ wire, name: wire.from.ref === 'FC' ? wire.from.pad : wire.to.pad, from: 'dağıtım' });
      }
    }
    for (const motor of this.wiring.layout.motors) {
      const wire = this.wireBetween(`ESC${motor.number}`, 'S', 'FC');
      if (wire) {
        entries.push({ wire, name: wire.from.pad, from: `ESC ${motor.number}` });
      }
    }
    const telemetry = this.wireBetween('ESC1', 'TLM', 'FC');
    if (telemetry) {
      entries.push({ wire: telemetry, name: telemetry.to.pad, from: 'TLM' });
    }
    const rowCount = Math.ceil(entries.length / 6);
    const perRow = Math.ceil(entries.length / rowCount);
    for (let start = 0; start < entries.length; start += perRow) {
      const row = entries.slice(start, start + perRow);
      row.forEach((entry, index) => {
        const x = this.stripX(index, row.length);
        this.svg.text(x, this.y + 20, entry.from, { size: 14, anchor: 'middle', fill: 'accent' });
        this.wire(entry.wire, [
          [x, this.y + 28],
          [x, this.y + 46],
        ]);
      });
      this.y += 46;
      this.strip(
        'FC',
        row.map(entry => entry.name),
        this.y,
      );
      this.y += 44;
    }
    this.svg.text(CENTER_X, this.y + 8, 'Uçuş kartının motor uçları', {
      size: SMALL_SIZE,
      anchor: 'middle',
      fill: 'muted',
    });
    this.y += 22;
  }

  // ---------- flight controller and its devices ----------

  devices() {
    const kinds = ['powerModule', 'receiver', 'gps', 'video', 'camera', 'regulator', 'buzzer', 'leds', 'servo'];
    const list = this.wiring.components.filter(component => kinds.includes(component.kind));
    return list.map(component => {
      const rows = [];
      for (const pad of component.pads) {
        if (component.kind === 'powerModule' && /IN|OUT/.test(pad.id)) {
          continue;
        }
        const wires = this.wiresOf(component.ref, pad.id);
        for (const wire of wires) {
          const end = wire.from.ref === component.ref && wire.from.pad === pad.id ? wire.to : wire.from;
          rows.push({ pad, wire, end });
        }
      }
      return { component, rows, height: 60 + Math.max(rows.length, 1) * ROW };
    });
  }

  drawControllerSection() {
    const devices = this.devices();
    const columns = [
      { isLeft: true, height: 0, items: [] },
      { isLeft: false, height: 0, items: [] },
    ];
    for (const device of devices) {
      const target = columns[0].height <= columns[1].height ? columns[0] : columns[1];
      target.items.push({ ...device, offset: target.height });
      target.height += device.height + 14;
    }
    const headHeight = 60;
    const bodyHeight = Math.max(columns[0].height, columns[1].height, 60);
    const top = this.y;
    const board = this.component.get('FC');
    this.svg.box('FC', CORE_X, top, CORE_WIDTH, headHeight + bodyHeight);
    this.svg.text(CENTER_X, top + 24, 'Uçuş kartı', { size: TITLE_SIZE, anchor: 'middle', bold: true });
    this.coreName(board.subtitle, top + 42);
    for (const column of columns) {
      for (const device of column.items) {
        this.drawDevice(device, column.isLeft, top + headHeight + device.offset);
      }
    }
    this.y = top + headHeight + bodyHeight + 10;
  }

  drawDevice({ component, rows, height }, isLeft, y) {
    const x = isLeft ? LEFT_X : RIGHT_X;
    const outer = isLeft ? x + 10 : x + SIDE_WIDTH - 10;
    const inner = isLeft ? x + SIDE_WIDTH - 9 : x + 9;
    const outerAnchor = isLeft ? 'start' : 'end';
    const innerAnchor = isLeft ? 'end' : 'start';
    this.svg.box(component.ref, x, y, SIDE_WIDTH, height);
    this.svg.text(outer, y + 23, fitText(component.title, TITLE_SIZE, SIDE_WIDTH - 20, true), {
      size: TITLE_SIZE,
      bold: true,
      anchor: outerAnchor,
    });
    if (component.subtitle) {
      this.svg.text(outer, y + 43, fitText(component.subtitle, 14, SIDE_WIDTH - 20), {
        size: 14,
        fill: 'muted',
        anchor: outerAnchor,
      });
    }
    rows.forEach(({ pad, wire, end }, index) => {
      const wireY = y + 66 + index * ROW;
      this.svg.text(inner, wireY + 5, pad.name, { size: PAD_SIZE, anchor: innerAnchor });
      if (end.ref === 'FC') {
        this.horizontal(wire, isLeft, wireY);
        const target = this.component.get('FC').pads.find(item => item.id === end.pad);
        this.corePad(target.name, isLeft, wireY);
      } else {
        this.flag(wire, isLeft, wireY, this.farName(wire, end));
      }
      if (index === 0) {
        this.svg.text(outer, wireY + 5, `${wire.gauge} AWG`, { size: 14, fill: 'muted', anchor: outerAnchor });
      }
      if (index === 1) {
        this.svg.text(outer, wireY + 5, centimetres(wire.lengthMm), { size: 14, fill: 'muted', anchor: outerAnchor });
      }
    });
  }

  farName(wire, end) {
    const net = this.netById.get(wire.net);
    if (net?.kind === 'battery') {
      return 'VBAT';
    }
    if (net?.kind === 'ground') {
      return 'GND';
    }
    const names = { VTX1: 'VTX', CAM1: 'CAM', GPS1: 'GPS', RX1: 'ALICI', LED1: 'LED', SV1: 'SERVO', BZ1: 'BUZZ' };
    return names[end.ref] ?? end.ref;
  }

  // ---------- legend ----------

  drawLegend() {
    const used = new Set();
    for (const wire of this.wiring.wires) {
      if (this.drawnWires.has(wire.id)) {
        used.add(this.netById.get(wire.net)?.kind ?? 'signal');
      }
    }
    const kinds = NET_KINDS.filter(kind => used.has(kind));
    this.svg.text(MARGIN, this.y + 22, 'Renkler', { size: 17, bold: true });
    this.y += 34;
    kinds.forEach((kind, index) => {
      const column = index % 2;
      const x = MARGIN + column * 310;
      const y = this.y + Math.floor(index / 2) * 26 + 12;
      this.svg.line(
        [
          [x, y],
          [x + 34, y],
        ],
        { stroke: kind, width: 5 },
      );
      this.svg.text(x + 44, y + 5, netKindName(kind), { size: SMALL_SIZE });
    });
    this.y += Math.ceil(kinds.length / 2) * 26 + 6;
    this.svg.text(MARGIN, this.y + 18, 'Mavi yazılı kısa uç, adı yazan yere gider. VBAT: ESC’nin pil ucu.', {
      size: SMALL_SIZE,
      fill: 'muted',
    });
    this.y += 34;
  }
}

function centimetres(lengthMm) {
  return `${String(Math.round(lengthMm) / 10).replace('.', ',')} cm`;
}
