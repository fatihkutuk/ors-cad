// Writes the circuit for KiCad: a schematic (.kicad_sch, format of KiCad 8) and a netlist (.net).
// Symbols are plain boxes with the real pin numbers; net names join the pins.
import { indexNetlist, padKey } from '../netlist.js';
import { BOARD_WARNING } from './designer.js';

const SCHEMATIC_VERSION = 20231120;
const LIBRARY = 'OrsCad';
const GRID = 2.54;
const PIN_LENGTH = 2.54;
const PAGE = { name: 'A1', width: 841, height: 594 };
const PAGE_MARGIN = 25.4;
const FIRST_ROW = 50.8;
const LABEL_ROOM = 38.1;
const CHARACTER = 1.27;

const PIN_TYPES = {
  powerOut: 'power_out',
  powerIn: 'power_in',
  ground: 'power_in',
  output: 'output',
  input: 'input',
  bidirectional: 'bidirectional',
  triState: 'tri_state',
  openDrain: 'open_collector',
  passive: 'passive',
  noConnect: 'no_connect',
};

function quote(text) {
  const escaped = String(text).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, '\\n');
  return `"${escaped}"`;
}

function number(value) {
  return String(Math.round(value * 10000) / 10000);
}

/** The same text always gives the same id, so that two exports can be compared. */
export function stableUuid(text) {
  const parts = [];
  for (let seed = 0; seed < 4; seed += 1) {
    let hash = 2166136261 ^ (seed * 16777619);
    for (const letter of `${seed}:${text}`) {
      hash ^= letter.codePointAt(0);
      hash = Math.imul(hash, 16777619);
    }
    parts.push((hash >>> 0).toString(16).padStart(8, '0'));
  }
  const digits = parts.join('');
  return `${digits.slice(0, 8)}-${digits.slice(8, 12)}-5${digits.slice(13, 16)}-a${digits.slice(17, 20)}-${digits.slice(20, 32)}`;
}

// One ground pad has to drive the net, otherwise KiCad reports an undriven ground.
function groundDriver(netlist) {
  for (const component of netlist.components) {
    const pad = component.pads.find(item => item.type === 'ground');
    if (component.kind === 'connector' && pad) {
      return padKey(component.ref, pad.id);
    }
  }
  return null;
}

function buildSymbol(component, drivenGround) {
  const pads = component.pads;
  const half = Math.ceil(pads.length / 2);
  const longest = Math.max(...pads.map(pad => pad.name.length));
  const halfWidth = Math.ceil((longest * CHARACTER + 2.54) / GRID) * GRID;
  const halfHeight = Math.ceil((half + 1) / 2) * GRID;
  const top = halfHeight - GRID;
  const pins = pads.map((pad, index) => {
    const isLeft = index < half;
    const row = isLeft ? index : index - half;
    const isDriver = padKey(component.ref, pad.id) === drivenGround;
    return {
      pad,
      type: isDriver ? 'power_out' : PIN_TYPES[pad.type],
      x: (isLeft ? -1 : 1) * (halfWidth + PIN_LENGTH),
      y: top - row * GRID,
      angle: isLeft ? 0 : 180,
    };
  });
  // Parts share a library symbol only when everything about the pins is equal.
  const signature = JSON.stringify([
    component.name,
    component.footprint,
    pins.map(pin => [pin.pad.id, pin.pad.name, pin.type]),
  ]);
  return { signature, pins, halfWidth, halfHeight, prefix: component.ref.replace(/\d+$/, '') };
}

function font(justify = null, hidden = false) {
  const side = justify ? ` (justify ${justify})` : '';
  const hide = hidden ? ' (hide yes)' : '';
  return `(effects (font (size 1.27 1.27))${side}${hide})`;
}

function property(name, value, x, y, hidden = false) {
  return `(property ${quote(name)} ${quote(value)} (at ${number(x)} ${number(y)} 0) ${font(null, hidden)})`;
}

function librarySymbol(name, component, symbol) {
  const { halfWidth, halfHeight, pins } = symbol;
  const lines = [];
  lines.push(
    `(symbol ${quote(`${LIBRARY}:${name}`)} (pin_names (offset 1.016)) (exclude_from_sim no) (in_bom yes) (on_board yes)`,
  );
  lines.push(`  ${property('Reference', symbol.prefix, 0, halfHeight + 1.27)}`);
  lines.push(`  ${property('Value', component.value, 0, -halfHeight - 1.27)}`);
  lines.push(`  ${property('Footprint', component.footprint, 0, 0, true)}`);
  lines.push(`  ${property('Datasheet', '~', 0, 0, true)}`);
  lines.push(`  ${property('Description', component.purpose ?? '', 0, 0, true)}`);
  lines.push(`  (symbol ${quote(`${name}_0_1`)}`);
  lines.push(
    `    (rectangle (start ${number(-halfWidth)} ${number(halfHeight)}) (end ${number(halfWidth)} ${number(-halfHeight)})` +
      ' (stroke (width 0.254) (type default)) (fill (type background)))',
  );
  lines.push('  )');
  lines.push(`  (symbol ${quote(`${name}_1_1`)}`);
  for (const pin of pins) {
    lines.push(
      `    (pin ${pin.type} line (at ${number(pin.x)} ${number(pin.y)} ${pin.angle}) (length ${number(PIN_LENGTH)})` +
        ` (name ${quote(pin.pad.name)} ${font()}) (number ${quote(pin.pad.id)} ${font()}))`,
    );
  }
  lines.push('  )');
  lines.push(')');
  return lines;
}

/** Puts the symbols in rows on the page. */
function placeSymbols(items) {
  let x = PAGE_MARGIN;
  let y = FIRST_ROW;
  let rowHeight = 0;
  for (const item of items) {
    const width = 2 * (item.symbol.halfWidth + PIN_LENGTH + LABEL_ROOM);
    const height = 2 * item.symbol.halfHeight + 10.16;
    if (x + width > PAGE.width - PAGE_MARGIN) {
      x = PAGE_MARGIN;
      y += rowHeight;
      rowHeight = 0;
    }
    const snap = value => Math.round(value / GRID) * GRID;
    item.x = snap(x + width / 2);
    item.y = snap(y + height / 2);
    x += width;
    rowHeight = Math.max(rowHeight, height);
  }
  return y + rowHeight;
}

export function toKicadSchematic(board) {
  const { netlist, config } = board;
  const { netByPad } = indexNetlist(netlist);
  const drivenGround = groundDriver(netlist);
  const library = new Map();
  const items = netlist.components.map(component => {
    const symbol = buildSymbol(component, drivenGround);
    if (!library.has(symbol.signature)) {
      const base = component.name.replace(/[^A-Za-z0-9.+-]/g, '_');
      library.set(symbol.signature, { name: `${symbol.prefix}_${base}_${library.size + 1}`, component, symbol });
    }
    return { component, symbol, libraryName: library.get(symbol.signature).name };
  });
  // Tall symbols first, so that every row is used well.
  const ordered = [...items].sort((a, b) => b.symbol.halfHeight - a.symbol.halfHeight);
  const bottom = placeSymbols(ordered);
  if (bottom > PAGE.height) {
    throw new Error('The circuit does not fit on the page');
  }
  const root = stableUuid(`sheet:${config.name}`);
  const out = [];
  out.push(`(kicad_sch (version ${SCHEMATIC_VERSION}) (generator "orscad") (generator_version "8.0")`);
  out.push(`  (uuid ${quote(root)})`);
  out.push(`  (paper ${quote(PAGE.name)})`);
  out.push('  (title_block');
  out.push(`    (title ${quote(config.name)})`);
  out.push(`    (company ${quote('Örs CAD')})`);
  out.push(`    (comment 1 ${quote(BOARD_WARNING)})`);
  out.push('  )');
  out.push('  (lib_symbols');
  for (const { name, component, symbol } of library.values()) {
    out.push(...librarySymbol(name, component, symbol).map(line => `    ${line}`));
  }
  out.push('  )');
  out.push(
    `  (text ${quote(BOARD_WARNING)} (exclude_from_sim no) (at ${number(PAGE_MARGIN)} 25.4 0) (effects (font (size 3.81 3.81)) (justify left)) (uuid ${quote(stableUuid('warning'))}))`,
  );
  for (const item of items) {
    writeSymbol(out, item, netByPad, root, config.name);
  }
  out.push(`  (sheet_instances (path "/" (page "1")))`);
  out.push(')');
  return `${out.join('\n')}\n`;
}

function writeSymbol(out, { component, symbol, libraryName, x, y }, netByPad, root, projectName) {
  const { ref } = component;
  const { halfHeight } = symbol;
  // Page coordinates grow downwards, symbol coordinates upwards.
  for (const pin of symbol.pins) {
    const pinX = x + pin.x;
    const pinY = y - pin.y;
    const net = netByPad.get(padKey(ref, pin.pad.id));
    const id = quote(stableUuid(`end:${ref}:${pin.pad.id}`));
    if (!net) {
      out.push(`  (no_connect (at ${number(pinX)} ${number(pinY)}) (uuid ${id}))`);
      continue;
    }
    const isLeft = pin.x < 0;
    const angle = isLeft ? 180 : 0;
    const side = isLeft ? 'right' : 'left';
    out.push(
      `  (global_label ${quote(net.name)} (shape passive) (at ${number(pinX)} ${number(pinY)} ${angle}) (fields_autoplaced yes) ${font(side)} (uuid ${id})` +
        ` (property "Intersheetrefs" "\${INTERSHEET_REFS}" (at ${number(pinX)} ${number(pinY)} 0) ${font(side, true)}))`,
    );
  }
  out.push(`  (symbol (lib_id ${quote(`${LIBRARY}:${libraryName}`)}) (at ${number(x)} ${number(y)} 0) (unit 1)`);
  out.push('    (exclude_from_sim no) (in_bom yes) (on_board yes) (dnp no)');
  out.push(`    (uuid ${quote(stableUuid(`symbol:${ref}`))})`);
  out.push(`    ${property('Reference', ref, x, y - halfHeight - 1.27)}`);
  out.push(`    ${property('Value', component.value, x, y + halfHeight + 1.27)}`);
  out.push(`    ${property('Footprint', component.footprint, x, y, true)}`);
  out.push(`    ${property('Datasheet', '~', x, y, true)}`);
  out.push(`    ${property('Description', component.purpose ?? '', x, y, true)}`);
  out.push(`    ${property('MPN', component.mpn, x, y, true)}`);
  out.push(`    ${property('Manufacturer', component.manufacturer, x, y, true)}`);
  for (const pin of symbol.pins) {
    out.push(`    (pin ${quote(pin.pad.id)} (uuid ${quote(stableUuid(`pin:${ref}:${pin.pad.id}`))}))`);
  }
  out.push(
    `    (instances (project ${quote(projectName)} (path ${quote(`/${root}`)} (reference ${quote(ref)}) (unit 1))))`,
  );
  out.push('  )');
}

export function toKicadNetlist(board) {
  const { netlist, config } = board;
  const { pads } = indexNetlist(netlist);
  const out = [];
  out.push('(export (version "E")');
  out.push(`  (design (source ${quote(config.name)}) (tool "Ors CAD")`);
  out.push(`    (comment (number "1") (value ${quote(BOARD_WARNING)})))`);
  out.push('  (components');
  for (const component of netlist.components) {
    out.push(`    (comp (ref ${quote(component.ref)})`);
    out.push(`      (value ${quote(component.value)})`);
    out.push(`      (footprint ${quote(component.footprint)})`);
    out.push(
      `      (fields (field (name "MPN") ${quote(component.mpn)}) (field (name "Manufacturer") ${quote(component.manufacturer)}))`,
    );
    out.push(`      (tstamps ${quote(stableUuid(`symbol:${component.ref}`))}))`);
  }
  out.push('  )');
  out.push('  (nets');
  netlist.nets.forEach((net, index) => {
    out.push(`    (net (code ${quote(index + 1)}) (name ${quote(net.name)})`);
    for (const node of net.nodes) {
      const pad = pads.get(padKey(node.ref, node.pad));
      out.push(
        `      (node (ref ${quote(node.ref)}) (pin ${quote(node.pad)}) (pinfunction ${quote(pad.name)}) (pintype ${quote(PIN_TYPES[pad.type])}))`,
      );
    }
    out.push('    )');
  });
  out.push('  )');
  out.push(')');
  return `${out.join('\n')}\n`;
}
