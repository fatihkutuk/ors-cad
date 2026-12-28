import { PROCESSES } from '../src/modes/drone/data/materials.js';
import { describe, expect, it } from 'vitest';
import {
  BETAFLIGHT_VERSIONS,
  BOARD_WARNING,
  bomFlyingMass,
  bomToCsv,
  buildBom,
  buildGuide,
  buildWiring,
  designBoard,
  ELECTRONICS_CATALOGUE,
  flightRules,
  generateArdupilotParameters,
  generateBetaflightConfig,
  GUIDE_PHASES,
  LAYOUT_TYPES,
  massClass,
  toFlightController,
  validateBetaflightDump,
} from '../src/modes/drone/electronics/index.js';
import { change, QUAD, randomizer } from './drone-electronics-helpers.js';

const H743 = 'matek-h743-slim-v3';
const ARDUPILOT = { flightController: H743, electronics: { firmware: 'ardupilot' } };
const linesOf = text => text.split(/\r?\n/);

describe('Betaflight configuration', () => {
  it('writes only known commands for every layout, version and board', () => {
    const random = randomizer(3);
    const boards = ELECTRONICS_CATALOGUE.flightControllers.filter(
      item => item.betaflightTarget && item.motorOutputs >= 8,
    );
    for (const version of Object.keys(BETAFLIGHT_VERSIONS)) {
      for (const type of LAYOUT_TYPES) {
        for (let index = 0; index < 12; index += 1) {
          const design = change({
            layout: { type, wheelbase: 500 },
            flightController: random.pick(boards).id,
            receiver: random.pick(ELECTRONICS_CATALOGUE.receivers).id,
            gps: random.pick([null, QUAD.gps]),
            electronics: { propsOut: random.next() < 0.5, leds: random.pick([null, 'ws2812-8']) },
          });
          const { text } = generateBetaflightConfig(buildWiring(design), { version });
          expect(validateBetaflightDump(text, version), JSON.stringify(design.receiver)).toEqual([]);
          expect(text).not.toMatch(/undefined|NaN|null/);
        }
      }
    }
  });

  it('finds wrong lines', () => {
    expect(validateBetaflightDump('set no_such_setting = 5')).toHaveLength(1);
    expect(validateBetaflightDump('rm -rf')).toHaveLength(1);
  });

  it('matches the wiring', () => {
    const wiring = buildWiring(QUAD);
    const { text } = generateBetaflightConfig(wiring);
    const lines = linesOf(text);
    const receiver = wiring.ports.assignments.receiver.id;
    expect(lines.filter(line => line.startsWith('set rx_uart = ')).at(-1)).toBe(`set rx_uart = ${receiver}`);
    // Version 4.5 numbers the ports from zero and marks the receiver with bit 64.
    const old = linesOf(generateBetaflightConfig(wiring, { version: '4.5' }).text).filter(line =>
      line.startsWith('serial '),
    );
    const receiverPorts = old
      .filter(line => (Number(line.split(' ')[2]) & 64) !== 0)
      .map(line => Number(line.split(' ')[1]));
    expect(receiverPorts).toEqual([Number(receiver.replace('UART', '')) - 1]);
    expect(lines.at(-1) || lines.at(-2)).toBe('save');
    expect(text).toMatch(/set motor_pwm_protocol = DSHOT(300|600)/);
    expect(text).toMatch(/set failsafe_procedure = /);
  });

  it('cannot be broken by the design name', () => {
    const { text } = generateBetaflightConfig(buildWiring(change({ name: 'x\nset motor_poles = 2\r\ndefaults' })));
    expect(linesOf(text).filter(line => /^defaults/.test(line)).length).toBeLessThanOrEqual(1);
    expect(linesOf(text)).not.toContain('set motor_poles = 2');
    expect(validateBetaflightDump(text)).toEqual([]);
  });

  it('refuses a board without firmware', () => {
    const board = toFlightController(designBoard({}));
    expect(() => generateBetaflightConfig(buildWiring(change({ flightController: board })))).toThrow();
  });
});

describe('ArduPilot parameters', () => {
  it('writes one valid line per parameter for every layout', () => {
    for (const type of LAYOUT_TYPES) {
      const { text, parameters } = generateArdupilotParameters(
        buildWiring(change({ ...ARDUPILOT, layout: { type, wheelbase: 500 } })),
      );
      const lines = linesOf(text).filter(line => line && !line.startsWith('#'));
      const names = lines.map(line => line.split(',')[0]);
      expect(new Set(names).size, type).toBe(names.length);
      lines.forEach(line => expect(line, type).toMatch(/^[A-Z][A-Z0-9_]{1,15},-?\d+(\.\d+)?$/));
      expect(names.length).toBe(Array.isArray(parameters) ? parameters.length : Object.keys(parameters).length);
    }
  });

  it('gives every motor its own output function', () => {
    const wiring = buildWiring(change({ ...ARDUPILOT, layout: { type: 'octo-x', wheelbase: 700 } }));
    const { text } = generateArdupilotParameters(wiring);
    const functions = [...text.matchAll(/^SERVO\d+_FUNCTION,(\d+)$/gm)].map(match => Number(match[1]));
    const motors = functions.filter(value => (value >= 33 && value <= 40) || (value >= 82 && value <= 85));
    expect([...motors].sort((a, b) => a - b)).toEqual([33, 34, 35, 36, 37, 38, 39, 40]);
  });

  it('scales battery limits with the cells', () => {
    const read = cells => {
      const { text } = generateArdupilotParameters(
        buildWiring(change({ ...ARDUPILOT, battery: { ...QUAD.battery, cells } })),
      );
      return Number(/^BATT_LOW_VOLT,([\d.]+)$/m.exec(text)[1]);
    };
    expect(read(6) / read(4)).toBeCloseTo(1.5, 1);
  });
});

describe('parts list', () => {
  const wiring = buildWiring(QUAD);
  const rows = buildBom(wiring, { madeParts: [{ name: 'Kol', count: 4, material: 'PETG', mass: 12 }] });

  it('holds every component of the drone', () => {
    const refs = rows.flatMap(row => row.refs ?? []);
    for (const component of wiring.components) {
      expect(refs, component.ref).toContain(component.ref);
    }
    expect(new Set(refs).size).toBe(refs.length);
  });

  it('counts motors, propellers and made parts', () => {
    for (const [type, motors] of [
      ['quad-x', 4],
      ['hex-x', 6],
      ['octo-x', 8],
      ['x8', 8],
      ['tri', 3],
    ]) {
      const list = buildBom(buildWiring(change({ layout: { type, wheelbase: 500 }, flightController: H743 })));
      const motorRow = list.find(row => row.refs?.includes('M1'));
      expect(motorRow.quantity ?? motorRow.count, type).toBe(motors);
    }
    const arm = rows.find(row => row.name.includes('Kol'));
    expect(arm.quantity ?? arm.count).toBe(4);
  });

  it('adds up the flying mass', () => {
    const { mass, wireMass, unknown } = bomFlyingMass(rows, wiring);
    const { motor, battery, propeller, flightController, esc, receiver, video, gps, connector } = wiring.parts;
    const known = 4 * motor.mass + battery.mass + 4 * propeller.mass + 4 * 12;
    const boards = [flightController, esc, receiver, video, gps, connector].reduce((sum, item) => sum + item.mass, 0);
    expect(unknown).toEqual([]);
    expect(mass).toBeGreaterThan(known + boards);
    expect(mass).toBeLessThan(known + boards + wireMass + 40);
  });

  it('explains each row and names no shop or price', () => {
    for (const row of rows) {
      expect(row.why, row.name).toBeTruthy();
      expect(row.spec, row.name).toBeTruthy();
      expect(`${row.why} ${row.spec} ${row.search}`, row.name).not.toMatch(/undefined|NaN|null|https?:|₺|TL\b|\$/);
    }
  });

  it('writes a CSV that keeps every cell and hides formulas', () => {
    const csv = bomToCsv([...rows, { ...rows[0], name: '=HYPERLINK("x");a' }]);
    const table = [];
    let row = [''];
    let quoted = false;
    const text = csv
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .trimEnd();
    for (let index = 0; index < text.length; index += 1) {
      const letter = text[index];
      if (quoted) {
        if (letter === '"' && text[index + 1] === '"') {
          row[row.length - 1] += '"';
          index += 1;
        } else if (letter === '"') {
          quoted = false;
        } else {
          row[row.length - 1] += letter;
        }
      } else if (letter === '"') {
        quoted = true;
      } else if (letter === ';') {
        row.push('');
      } else if (letter === '\n') {
        table.push(row);
        row = [''];
      } else {
        row[row.length - 1] += letter;
      }
    }
    table.push(row);
    expect(table).toHaveLength(rows.length + 2);
    table.forEach(cells => expect(cells).toHaveLength(table[0].length));
    table.flat().forEach(cell => expect(cell).not.toMatch(/^[=+@]/));
  });
});

describe('Turkish rules', () => {
  it('finds the mass class', () => {
    expect(massClass(499).id).not.toBe(massClass(4001).id);
    expect(massClass(500).id).toBe('M0');
    expect(massClass(3999).id).toBe('M0');
    expect(massClass(4000).id).toBe('M1');
    expect(massClass(25000).id).toBe('M2');
    expect(massClass(150000).id).toBe('M3');
  });

  it('never calls an uncoloured area free and tells the certificate problem', () => {
    const rules = flightRules(700);
    expect(rules.find(rule => rule.id === 'zones').text).toContain('boyanmamış');
    expect(rules.find(rule => rule.id === 'certificate').text).toContain('sertifika');
    rules.forEach(rule => expect(rule.article).toMatch(/^Madde \d+/));
  });
});

describe('build guide', () => {
  const guideOf = (patch, options) => buildGuide(buildWiring(change(patch)), { takeoffMass: 720, ...options });

  it('covers every phase in order with something to do and to check', () => {
    for (const patch of [
      {},
      ARDUPILOT,
      { gps: null, video: null },
      { layout: { type: 'x8', wheelbase: 400 }, flightController: H743 },
    ]) {
      const { steps, config } = guideOf(patch, { madeParts: [{ name: 'Kol', count: 4 }] });
      const phases = [...new Set(steps.map(step => step.phase))];
      expect(phases).toEqual(Object.keys(GUIDE_PHASES));
      expect(new Set(steps.map(step => step.id)).size).toBe(steps.length);
      steps.forEach((step, index) => {
        expect(step.number).toBe(index + 1);
        expect(step.actions.length, step.id).toBeGreaterThan(0);
        expect(step.checks.length, step.id).toBeGreaterThan(0);
        expect(JSON.stringify({ ...step, code: null }), step.id).not.toMatch(/undefined|NaN/);
        step.links.forEach(link => expect(link.url).toMatch(/^https:\/\//));
      });
      expect(config.text.length).toBeGreaterThan(200);
    }
  });

  it('tells how to make the frame with the chosen process, not always by printing', () => {
    const wiring = buildWiring(QUAD);
    const madeBy = process => {
      const madeParts = [{ name: 'Kol', count: 4, process }];
      return {
        step: buildGuide(wiring, { madeParts }).steps.find(step => step.id === 'print'),
        row: buildBom(wiring, { madeParts }).find(row => row.category === 'made'),
      };
    };
    for (const { id } of PROCESSES) expect(madeBy(id).step.actions.length, id).toBeGreaterThan(1);
    const plate = madeBy('cnc');
    expect(plate.step.title).toBe('Gövde parçalarını kestir');
    expect(JSON.stringify(plate)).not.toMatch(/PLA kullanma|Katmanlar|yatık bas/);
    expect(plate.row.why).toBe('CNC ile kestirilir.');
  });

  it('describes every wire exactly once', () => {
    const wiring = buildWiring(QUAD);
    const items = buildGuide(wiring).steps.flatMap(step => step.items ?? []);
    const wanted = wiring.wires.filter(wire => !wire.internal).map(wire => wire.id);
    expect(items.map(item => item.id).sort()).toEqual(wanted.sort());
  });

  it('keeps the propellers off until everything was tested', () => {
    const ids = guideOf({}).steps.map(step => step.id);
    const on = ids.indexOf('propellers-on');
    for (const id of ['propellers-off', 'short-test', 'smoke-stopper', 'motor-test', 'failsafe-test']) {
      expect(ids.indexOf(id), id).toBeGreaterThanOrEqual(0);
      expect(ids.indexOf(id), id).toBeLessThan(on);
    }
    expect(ids.indexOf('short-test')).toBeLessThan(ids.indexOf('smoke-stopper'));
    expect(on).toBeLessThan(ids.indexOf('first-flight'));
  });

  it('leaves out parts that are not in the design', () => {
    const ids = guideOf({ gps: null, video: null }).steps.map(step => step.id);
    for (const id of ['wire-gps', 'wire-video', 'return-test']) {
      expect(ids).not.toContain(id);
    }
    expect(buildGuide(buildWiring(change({ battery: null }))).steps).toEqual([]);
  });

  it('warns plainly about a self-designed board', () => {
    const { steps, config } = guideOf({ flightController: toFlightController(designBoard({})) });
    expect(config).toBeNull();
    expect(steps[0].warning).toBe(BOARD_WARNING);
    const step = steps.find(item => item.id === 'firmware-missing');
    expect(step.warning).toContain(BOARD_WARNING);
    expect(steps.some(item => item.id === 'first-flight')).toBe(false);
  });
});
