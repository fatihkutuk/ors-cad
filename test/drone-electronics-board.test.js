import { describe, expect, it } from 'vitest';
import {
  BOARD_WARNING,
  boardBom,
  buildWiring,
  checkBoard,
  checkWiring,
  designBoard,
  MCUS,
  powerBudget,
  toBetaflightPins,
  toFlightController,
  toKicadNetlist,
  toKicadSchematic,
  validateNetlist,
} from '../src/modes/drone/electronics/index.js';
import { change } from './drone-electronics-helpers.js';

const BOARDS = {
  F405: { mcu: 'STM32F405' },
  F405full: { mcu: 'STM32F405', osd: true, uarts: 5, motors: 8, logging: 'none' },
  F722: { mcu: 'STM32F722', imu: 'BMI270', logging: 'sdcard', osd: true },
  H743: { mcu: 'STM32H743', uarts: 8, motors: 8, osd: true },
  RP2350: { mcu: 'RP2350', uarts: 2 },
};

// ---------- a small S-expression reader ----------

class Atom {
  constructor(text) {
    this.text = text;
  }
}

/** Strings become strings, bare words become Atom, lists become arrays. Throws on any syntax error. */
function readSexpr(text) {
  let position = 0;
  const skip = () => {
    while (/\s/.test(text[position] ?? '')) {
      position += 1;
    }
  };
  const readString = () => {
    let value = '';
    position += 1;
    while (text[position] !== '"') {
      if (position >= text.length) {
        throw new Error('String is not closed');
      }
      if (text[position] === '\\') {
        position += 1;
        value += text[position] === 'n' ? '\n' : text[position];
      } else {
        value += text[position];
      }
      position += 1;
    }
    position += 1;
    return value;
  };
  const readItem = () => {
    skip();
    if (text[position] === '"') {
      return readString();
    }
    if (text[position] !== '(') {
      const word = /[^\s()"]+/y;
      word.lastIndex = position;
      const match = word.exec(text);
      if (!match) {
        throw new Error(`Unexpected character at ${position}`);
      }
      position += match[0].length;
      return new Atom(match[0]);
    }
    position += 1;
    const list = [];
    skip();
    while (text[position] !== ')') {
      if (position >= text.length) {
        throw new Error('List is not closed');
      }
      list.push(readItem());
      skip();
    }
    position += 1;
    return list;
  };
  const root = readItem();
  skip();
  if (position !== text.length) {
    throw new Error('Text after the end');
  }
  return root;
}

const isList = (item, name) => Array.isArray(item) && item[0]?.text === name;
const all = (list, name) => list.filter((item) => isList(item, name));
const one = (list, name) => {
  const found = all(list, name);
  expect(found, name).toHaveLength(1);
  return found[0];
};
const numbers = (list) => list.slice(1).map((item) => Number(item.text));
const plain = (item) => (item instanceof Atom ? item.text : item);
const propertyOf = (list, name) => all(list, 'property').find((item) => item[1] === name)?.[2];

/** Rebuilds the nets from the geometry of the schematic: a label joins the pin it sits on. */
function netsFromSchematic(sheet) {
  const library = new Map();
  for (const symbol of all(one(sheet, 'lib_symbols'), 'symbol')) {
    const pins = all(symbol, 'symbol').flatMap((unit) => all(unit, 'pin'));
    library.set(symbol[1], pins.map((pin) => ({ number: one(pin, 'number')[1], at: numbers(one(pin, 'at')) })));
  }
  const key = (x, y) => `${x.toFixed(3)},${y.toFixed(3)}`;
  const labels = new Map();
  for (const label of all(sheet, 'global_label')) {
    const [x, y] = numbers(one(label, 'at'));
    expect(labels.has(key(x, y))).toBe(false);
    labels.set(key(x, y), label[1]);
  }
  const empty = new Set(all(sheet, 'no_connect').map((item) => key(...numbers(one(item, 'at')))));
  const nets = new Map();
  const places = new Set();
  for (const symbol of all(sheet, 'symbol')) {
    const [x, y] = numbers(one(symbol, 'at'));
    const ref = propertyOf(symbol, 'Reference');
    for (const pin of library.get(one(symbol, 'lib_id')[1])) {
      const place = key(x + pin.at[0], y - pin.at[1]);
      expect(places.has(place), `${ref}.${pin.number}`).toBe(false);
      places.add(place);
      const name = labels.get(place);
      if (!name) {
        expect(empty.has(place), `${ref}.${pin.number}`).toBe(true);
        continue;
      }
      nets.set(name, [...(nets.get(name) ?? []), `${ref}.${pin.number}`]);
    }
  }
  expect([...labels.keys()].every((place) => places.has(place))).toBe(true);
  return nets;
}

function sortedNets(nets) {
  return [...nets].map(([name, nodes]) => [name, [...nodes].sort()]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

function expectedNets(board) {
  return sortedNets(board.netlist.nets.map((net) => [net.name, net.nodes.map((node) => `${node.ref}.${node.pad}`)]));
}

// ---------- tests ----------

describe('flight controller designer', () => {
  for (const [name, choices] of Object.entries(BOARDS)) {
    it(`${name}: passes every rule`, () => {
      const board = designBoard(choices);
      expect(board.errors).toEqual([]);
      expect(board.warning).toBe(BOARD_WARNING);
      expect(validateNetlist(board.netlist)).toEqual([]);
      expect(checkBoard(board)).toEqual([]);
      const used = Object.values(board.pins).map((entry) => entry.pin);
      expect(new Set(used).size).toBe(used.length);
    });

    it(`${name}: the KiCad schematic holds the same circuit`, () => {
      const board = designBoard(choices);
      const text = toKicadSchematic(board);
      const sheet = readSexpr(text);
      expect(sheet[0].text).toBe('kicad_sch');
      expect(sortedNets(netsFromSchematic(sheet))).toEqual(expectedNets(board));
      expect(all(sheet, 'symbol')).toHaveLength(board.netlist.components.length);
      const ids = [...text.matchAll(/\(uuid "([^"]+)"\)/g)].map((match) => match[1]);
      expect(new Set(ids).size).toBe(ids.length);
      ids.forEach((id) => expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-a[0-9a-f]{3}-[0-9a-f]{12}$/));
      expect(text).toContain(BOARD_WARNING);
    });

    it(`${name}: the KiCad netlist holds the same circuit`, () => {
      const board = designBoard(choices);
      const root = readSexpr(toKicadNetlist(board));
      const nets = all(one(root, 'nets'), 'net').map((net) => [
        one(net, 'name')[1],
        all(net, 'node').map((node) => `${one(node, 'ref')[1]}.${plain(one(node, 'pin')[1])}`),
      ]);
      expect(sortedNets(nets)).toEqual(expectedNets(board));
      expect(all(one(root, 'components'), 'comp')).toHaveLength(board.netlist.components.length);
    });
  }

  it('reads bad S-expressions as bad', () => {
    expect(() => readSexpr('(a (b)')).toThrow();
    expect(() => readSexpr('(a "b)')).toThrow();
    expect(() => readSexpr('(a) b')).toThrow();
  });

  it('solves every reasonable choice or explains why not', () => {
    for (const mcu of Object.keys(MCUS)) {
      for (const motors of [4, 6, 8]) {
        for (const osd of [false, true]) {
          for (let uarts = 1; uarts <= MCUS[mcu].uarts.length; uarts += 1) {
            const board = designBoard({ mcu, motors, osd, uarts });
            if (board.errors.length) {
              expect(board.errors[0].length).toBeGreaterThan(20);
            } else {
              expect(checkBoard(board), `${mcu} ${motors} ${osd} ${uarts}`).toEqual([]);
            }
          }
        }
      }
    }
  });

  it('refuses wrong choices in Turkish', () => {
    expect(designBoard({ mcu: 'Z80' }).errors[0]).toContain('seçilebilir');
    expect(designBoard({ uarts: 0 }).errors[0]).toContain('seri port');
    expect(designBoard({ uarts: 12 }).errors[0]).toContain('en çok');
    expect(designBoard({ fixedPins: { MOTOR1: 'PZ9' } }).errors[0]).toContain('PZ9');
  });

  it('keeps a pin the user fixed', () => {
    const free = designBoard({}).pins;
    const other = designBoard({ fixedPins: { MOTOR1: free.MOTOR2.pin } });
    expect(other.errors).toEqual([]);
    expect(other.pins.MOTOR1.pin).toBe(free.MOTOR2.pin);
    expect(checkBoard(other)).toEqual([]);
  });

  it('counts every part once with a maker and a part number', () => {
    for (const choices of Object.values(BOARDS)) {
      const board = designBoard(choices);
      const rows = boardBom(board);
      expect(rows.reduce((sum, row) => sum + row.count, 0)).toBe(board.netlist.components.length);
      for (const row of rows) {
        expect(row.mpn, row.name).toBeTruthy();
        expect(row.manufacturer, row.name).toBeTruthy();
        expect(row.refs).toHaveLength(row.count);
      }
    }
  });

  it('becomes a controller for the drone, clearly without firmware', () => {
    const board = designBoard({});
    const item = toFlightController(board);
    const wiring = buildWiring(change({ flightController: item }));
    expect(wiring.complete).toBe(true);
    expect(validateNetlist(wiring)).toEqual([]);
    const firmware = checkWiring(wiring).find((finding) => finding.id === 'firmware-support');
    expect(firmware.severity).toBe('error');
    expect(firmware.fix.change.path).toBe('flightController');
    const header = toBetaflightPins(board);
    expect(header).toContain('denenmedi');
    expect(header).toMatch(/#define MOTOR1_PIN +P[A-I]\d+/);
  });
});

// ---------- each rule with a broken board ----------

const F405 = () => {
  const board = designBoard({});
  return { ...board, pins: structuredClone(board.pins), netlist: structuredClone(board.netlist), config: { ...board.config } };
};
const removeParts = (board, matches) => {
  const gone = new Set(board.netlist.components.filter(matches).map((component) => component.ref));
  expect(gone.size).toBeGreaterThan(0);
  board.netlist.components = board.netlist.components.filter((component) => !gone.has(component.ref));
  board.netlist.nets.forEach((net) => {
    net.nodes = net.nodes.filter((node) => !gone.has(node.ref));
  });
};
const onNet = (board, component, name) => board.netlist.nets.find((net) => net.name === name).nodes.some((node) => node.ref === component.ref);

const BREAKS = {
  'pin-twice': (board) => (board.pins.MOTOR2 = { ...board.pins.MOTOR1 }),
  'pin-function': (board) => (board.pins.MOTOR1.function = 'TIM99_CH1'),
  'pin-reserved': (board) => (board.pins.BUZZER = { pin: board.mcu.reserved[0], function: 'GPIO' }),
  'motor-timer': (board) => (board.pins.MOTOR1.function = 'GPIO'),
  'timer-channel': (board) => (board.pins.MOTOR2 = { ...board.pins.MOTOR1 }),
  'timer-shared': (board) => (board.pins.LED_STRIP = { ...board.pins.MOTOR1 }),
  'dma-invalid': (board) => (board.pins.MOTOR1.dma = 'nowhere'),
  'dma-shared': (board) => (board.pins.MOTOR2 = { ...board.pins.MOTOR1 }),
  'bus-split': (board) => (board.pins.GYRO_SCK = { ...board.pins.STORAGE_SCK }),
  'bus-shared': (board) => {
    for (const line of ['SCK', 'MISO', 'MOSI']) {
      board.pins[`GYRO_${line}`] = { ...board.pins[`STORAGE_${line}`] };
    }
  },
  decoupling: (board) => removeParts(board, (part) => part.kind === 'capacitor' && onNet(board, part, '+3V3')),
  boot: (board) => removeParts(board, (part) => part.kind === 'resistor' && onNet(board, part, 'BOOT0')),
  reset: (board) => removeParts(board, (part) => part.kind === 'capacitor' && onNet(board, part, 'NRST')),
  'i2c-pullup': (board) => removeParts(board, (part) => part.kind === 'resistor' && onNet(board, part, 'I2C_SDA')),
  'capacitor-voltage': (board) => {
    const low = board.netlist.components.find((part) => part.kind === 'capacitor' && onNet(board, part, '+3V3') && onNet(board, part, 'GND'));
    const pack = board.netlist.nets.find((net) => net.name === 'VBAT');
    const old = board.netlist.nets.find((net) => net.name === '+3V3');
    const node = old.nodes.find((item) => item.ref === low.ref);
    old.nodes = old.nodes.filter((item) => item !== node);
    pack.nodes.push(node);
  },
  'netlist-short': (board) => {
    const ground = board.netlist.nets.find((net) => net.name === 'GND');
    const supply = board.netlist.nets.find((net) => net.name === '+3V3');
    supply.nodes.push(...ground.nodes.splice(0, 3), ...ground.nodes.splice(0));
  },
  'rail-33': (board) => (board.mcu = { ...board.mcu, current33: 900 }),
  'regulator-heat': (board) => (board.mcu = { ...board.mcu, current33: 700 }),
};

describe('board rules', () => {
  it('stay quiet on a good board', () => {
    expect(checkBoard(F405())).toEqual([]);
  });

  for (const [rule, breakIt] of Object.entries(BREAKS)) {
    it(`find ${rule}`, () => {
      const board = F405();
      breakIt(board);
      const found = checkBoard(board).filter((finding) => finding.id === rule);
      expect(found.length).toBeGreaterThan(0);
      expect(found[0].message.length).toBeGreaterThan(10);
      expect(found[0].fix.length).toBeGreaterThan(5);
    });
  }

  it('find too much load on the 5 V rail and the input contact', () => {
    const ids = checkBoard(F405(), { externalCurrent: 2.6 }).map((finding) => finding.id);
    expect(ids).toContain('rail-5');
    expect(ids).toContain('input-contact');
    expect(powerBudget(F405()).supply5.current).toBeLessThan(2.4);
  });

  it('warn about a large processor on a small board', () => {
    const small = designBoard({ mcu: 'STM32H743', mount: 20 });
    expect(checkBoard(small).map((finding) => finding.id)).toEqual(['board-size']);
  });
});
