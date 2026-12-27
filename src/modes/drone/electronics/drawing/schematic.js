// Schematic view: every part is a symbol, every pin carries the name of its net.
// Works for the whole drone and for a single circuit board.
import { indexNetlist, padKey } from '../netlist.js';
import { SvgWriter, fitText, textWidth } from './svg.js';

const WIDTH = 640;
const MARGIN = 12;
const GAP = 16;
const PIN_ROW = 24;
const STUB = 16;
const LABEL_SIZE = 15;
const PIN_SIZE = 14;
const TITLE_SIZE = 17;
const HEAD = 48;
const MAX_STRETCH = 60;

const LEFT_TYPES = ['powerIn', 'input'];
const RIGHT_TYPES = ['powerOut', 'output', 'openDrain', 'triState'];

/**
 * options: { title, subtitle, theme, showPinNumbers }
 */
export function drawSchematic(netlist, { title = 'Devre şeması', subtitle = '', theme = 'auto', showPinNumbers = false } = {}) {
  const { netByPad } = indexNetlist(netlist);
  const svg = new SvgWriter(WIDTH);
  svg.text(MARGIN, 34, fitText(title, 24, WIDTH - 2 * MARGIN, true), { size: 24, bold: true });
  let y = 48;
  if (subtitle) {
    svg.text(MARGIN, 58, fitText(subtitle, LABEL_SIZE, WIDTH - 2 * MARGIN), { size: LABEL_SIZE, fill: 'muted' });
    y = 74;
  }
  const symbols = netlist.components.map((component) => measureSymbol(component, netByPad, showPinNumbers));
  for (const row of arrangeRows(symbols)) {
    let x = MARGIN;
    const height = Math.max(...row.map((symbol) => symbol.height));
    const free = WIDTH - 2 * MARGIN - row.reduce((sum, symbol) => sum + symbol.width, 0) - GAP * (row.length - 1);
    const extra = Math.min(free / row.length, MAX_STRETCH);
    for (const symbol of row) {
      drawSymbol(svg, symbol, x, y, symbol.width + extra);
      x += symbol.width + extra + GAP;
    }
    y += height + 22;
  }
  svg.text(MARGIN, y + 14, 'Aynı adı taşıyan uçlar birbirine bağlıdır.', { size: LABEL_SIZE, fill: 'muted' });
  return svg.finish(y + 32, { title, description: 'Parçalar ve bağlı oldukları hatlar.', theme });
}

function measureSymbol(component, netByPad, showPinNumbers) {
  const pins = [];
  for (const pad of component.pads) {
    const net = netByPad.get(padKey(component.ref, pad.id));
    const isOpen = !net;
    if (isOpen && !pad.required && !showPinNumbers) {
      continue;
    }
    const name = showPinNumbers ? `${pad.id} ${pad.name}` : pad.name;
    pins.push({ name, net: net?.name ?? '×', kind: net?.kind ?? 'line', type: pad.type });
  }
  const left = pins.filter((pin) => LEFT_TYPES.includes(pin.type));
  const right = pins.filter((pin) => RIGHT_TYPES.includes(pin.type));
  for (const pin of pins) {
    if (!left.includes(pin) && !right.includes(pin)) {
      (left.length <= right.length ? left : right).push(pin);
    }
  }
  balance(left, right);
  const widest = (list, key, size) => Math.max(0, ...list.map((pin) => textWidth(pin[key], size)));
  const leftNet = widest(left, 'net', LABEL_SIZE) + STUB + 6;
  const rightNet = widest(right, 'net', LABEL_SIZE) + STUB + 6;
  const nameWidth = widest(left, 'name', PIN_SIZE) + widest(right, 'name', PIN_SIZE) + 30;
  const title = `${component.ref} ${component.title}`;
  const body = Math.max(nameWidth, Math.min(textWidth(title, TITLE_SIZE, true) + 16, 230), 110);
  return {
    component,
    title,
    left,
    right,
    leftNet,
    rightNet,
    width: leftNet + body + rightNet,
    height: HEAD + Math.max(left.length, right.length, 1) * PIN_ROW + 8,
  };
}

function balance(left, right) {
  while (left.length > right.length + 2) {
    right.push(left.pop());
  }
  while (right.length > left.length + 2) {
    left.push(right.pop());
  }
}

function arrangeRows(symbols) {
  const usable = WIDTH - 2 * MARGIN;
  const rows = [];
  let row = [];
  let used = 0;
  for (const symbol of symbols) {
    const needed = symbol.width + (row.length ? GAP : 0);
    if (row.length && used + needed > usable) {
      rows.push(row);
      row = [];
      used = 0;
    }
    row.push(symbol);
    used += symbol.width + (row.length > 1 ? GAP : 0);
  }
  if (row.length) {
    rows.push(row);
  }
  return rows;
}

function drawSymbol(svg, symbol, x, y, width) {
  const boxX = x + symbol.leftNet;
  const boxWidth = width - symbol.leftNet - symbol.rightNet;
  const { component } = symbol;
  svg.box(component.ref, boxX, y, boxWidth, symbol.height);
  const inner = boxWidth - 12;
  svg.text(boxX + boxWidth / 2, y + 21, fitText(symbol.title, TITLE_SIZE, inner, true), { size: TITLE_SIZE, anchor: 'middle', bold: true });
  if (component.subtitle) {
    svg.text(boxX + boxWidth / 2, y + 38, fitText(component.subtitle, 13, inner), { size: 13, anchor: 'middle', fill: 'muted' });
  }
  symbol.left.forEach((pin, index) => {
    const pinY = y + HEAD + index * PIN_ROW + 10;
    svg.line([[boxX - STUB, pinY], [boxX, pinY]], { stroke: pin.kind, width: 3 });
    svg.text(boxX - STUB - 5, pinY + 5, pin.net, { size: LABEL_SIZE, anchor: 'end', fill: pin.kind === 'line' ? 'muted' : pin.kind });
    svg.text(boxX + 7, pinY + 5, pin.name, { size: PIN_SIZE });
  });
  symbol.right.forEach((pin, index) => {
    const pinY = y + HEAD + index * PIN_ROW + 10;
    const edge = boxX + boxWidth;
    svg.line([[edge, pinY], [edge + STUB, pinY]], { stroke: pin.kind, width: 3 });
    svg.text(edge + STUB + 5, pinY + 5, pin.net, { size: LABEL_SIZE, fill: pin.kind === 'line' ? 'muted' : pin.kind });
    svg.text(edge - 7, pinY + 5, pin.name, { size: PIN_SIZE, anchor: 'end' });
  });
}
