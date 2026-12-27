import { describe, expect, it } from 'vitest';
import {
  buildMotorLayout,
  buildWiring,
  checkWiring,
  ELECTRONICS_CATALOGUE,
  LAYOUT_TYPES,
  recommendElectronics,
  validateNetlist,
} from '../src/modes/drone/electronics/index.js';
import { BATTERY, change, MOTOR, PROPELLER, QUAD, randomizer } from './drone-electronics-helpers.js';

const CATALOGUE = ELECTRONICS_CATALOGUE;
const idsOf = design => checkWiring(buildWiring(design)).map(finding => finding.id);

/** A random design whose parts were chosen by the recommender, so it has to be right. */
function validDesign(random) {
  const cells = random.pick([4, 6]);
  const type = random.pick(LAYOUT_TYPES);
  const battery = { ...BATTERY, cells, capacity: random.pick([1500, 5000, 10000]), dischargeC: 120, connector: 'XT90' };
  const motor = { ...MOTOR, maxCurrent: 8 + random.next() * 32 };
  const layout = { type, wheelbase: 500 + random.next() * 300 };
  const purpose = random.pick(['freestyle', 'mapping', 'long-range']);
  const chosen = recommendElectronics({ motor, battery, propeller: PROPELLER, layout, purpose });
  return { ...QUAD, ...chosen, motor, battery, layout, purpose };
}

describe('motor layouts', () => {
  it('follows the Betaflight order and spin for a quad', () => {
    const { motors } = buildMotorLayout({ type: 'quad-x', wheelbase: 225 }, { firmware: 'betaflight' });
    const summary = motors.map(motor => [motor.number, motor.label, motor.direction]);
    expect(summary).toEqual([
      [1, 'sağ arka', 'CW'],
      [2, 'sağ ön', 'CCW'],
      [3, 'sol arka', 'CCW'],
      [4, 'sol ön', 'CW'],
    ]);
  });

  it('turns every direction around when the propellers spin outwards', () => {
    const inwards = buildMotorLayout({ type: 'quad-x', wheelbase: 225 }, { firmware: 'betaflight' }).motors;
    const outwards = buildMotorLayout(
      { type: 'quad-x', wheelbase: 225 },
      { firmware: 'betaflight', propsOut: true },
    ).motors;
    outwards.forEach((motor, index) => expect(motor.direction).not.toBe(inwards[index].direction));
  });

  it('balances the spin directions', () => {
    for (const type of LAYOUT_TYPES.filter(item => item !== 'tri')) {
      for (const firmware of ['betaflight', 'ardupilot']) {
        const { motors } = buildMotorLayout({ type, wheelbase: 500 }, { firmware });
        const clockwise = motors.filter(motor => motor.direction === 'CW').length;
        expect(clockwise, type).toBe(motors.length / 2);
        const numbers = motors.map(motor => motor.firmwareNumber).sort((a, b) => a - b);
        expect(numbers).toEqual(motors.map((_, index) => index + 1));
      }
    }
  });
});

describe('netlist', () => {
  it('connects every required pad of 400 valid designs', () => {
    const random = randomizer(11);
    for (let index = 0; index < 400; index += 1) {
      const design = validDesign(random);
      const wiring = buildWiring(design);
      const label = `${design.layout.type} ${design.esc} ${design.flightController} ${design.gps} ${design.video}`;
      expect(wiring.complete, label).toBe(true);
      expect(validateNetlist(wiring), label).toEqual([]);
      expect(wiring.components.filter(component => component.kind === 'motor')).toHaveLength(
        wiring.layout.motors.length,
      );
      const errors = checkWiring(wiring).filter(finding => finding.severity === 'error');
      expect(
        errors.map(finding => finding.message),
        label,
      ).toEqual([]);
    }
  });

  it('never shorts supplies or joins outputs, even for mismatched parts', () => {
    const random = randomizer(23);
    const dangerous = ['short', 'supply-conflict', 'output-conflict', 'output-supply', 'pin-twice', 'unknown-pad'];
    const videos = CATALOGUE.videoSystems.filter(item => item.role !== 'camera');
    for (let index = 0; index < 1500; index += 1) {
      const board = random.pick(CATALOGUE.flightControllers);
      const design = change({
        layout: { type: random.pick(LAYOUT_TYPES), wheelbase: 200 + random.next() * 800 },
        battery: { ...BATTERY, cells: random.pick([1, 2, 3, 4, 6, 8, 12]) },
        esc: board.escBuiltIn ? null : random.pick(CATALOGUE.escs).id,
        flightController: board.id,
        receiver: random.pick(CATALOGUE.receivers).id,
        video: random.pick([null, ...videos])?.id,
        gps: random.pick([null, ...CATALOGUE.gpsModules])?.id,
      });
      const problems = validateNetlist(buildWiring(design)).filter(problem => dangerous.includes(problem.rule));
      expect(problems, JSON.stringify(design)).toEqual([]);
    }
  });

  it('uses every serial port once and crosses TX with RX', () => {
    const wiring = buildWiring(QUAD);
    const used = Object.values(wiring.ports.assignments).map(uart => uart.id);
    expect(new Set(used).size).toBe(used.length);
    for (const name of ['RC_TX', 'GPS_TX', 'VTX_TX']) {
      const pads = wiring.nets.find(net => net.name === name).nodes.map(node => node.pad);
      expect(pads.some(pad => pad.startsWith('TX'))).toBe(true);
      expect(pads).toContain('RX');
    }
  });

  it('finds a planted short, conflict and overload', () => {
    const pad = (id, type, extra = {}) => ({ id, name: id, type, ...extra });
    const netlist = pads => ({
      components: pads.map((item, index) => ({ ref: `X${index}`, pads: [item] })),
      nets: [{ id: 'N', name: 'N', nodes: pads.map((item, index) => ({ ref: `X${index}`, pad: item.id })) }],
    });
    const rules = pads => validateNetlist(netlist(pads)).map(problem => problem.rule);
    const supply = pad('5V', 'powerOut', { voltage: { min: 5, max: 5 } });
    expect(rules([supply, pad('GND', 'ground')])).toContain('short');
    expect(rules([supply, supply])).toContain('supply-conflict');
    expect(rules([pad('TX', 'output'), pad('TX', 'output')])).toContain('output-conflict');
    expect(rules([pad('TX', 'output', { level: 5 }), pad('RX', 'input', { tolerates: 3.3 })])).toEqual(['level']);
    expect(rules([pad('TX', 'output', { level: 3.3 }), pad('RX', 'input', { tolerates: 3.3 })])).toEqual([]);
    expect(rules([supply, pad('V+', 'powerIn', { voltage: { min: 3, max: 3.6 } })])).toEqual(['over-voltage']);
    expect(rules([supply, pad('V+', 'powerIn', { voltage: { min: 7, max: 26 } })])).toEqual(['under-voltage']);
  });
});

const battery = patch => ({ battery: { ...BATTERY, ...patch } });
const electronics = patch => ({ electronics: patch });
const customBoard = patch => {
  const base = CATALOGUE.flightControllers.find(item => item.id === 'speedybee-f405-v4');
  return { flightController: { ...base, id: 'custom', ...patch } };
};
const customPart = (list, id, patch) => ({ ...CATALOGUE[list].find(item => item.id === id), id: 'custom', ...patch });

// [rule, a design with the mistake, a design without it]
const RULE_CASES = [
  ['missing-part', { receiver: null }, {}],
  ['unknown-part', { esc: 'no-such-esc' }, {}],
  ['esc-voltage', battery({ cells: 8 }), {}],
  ['board-voltage', battery({ cells: 8 }), {}],
  ['board-voltage-unknown', customBoard({ maxCells: null }), {}],
  ['motor-cells', { motor: { ...MOTOR, maxCells: 4 } }, {}],
  ['esc-current', { motor: { ...MOTOR, maxCurrent: 80 } }, {}],
  ['battery-discharge', battery({ dischargeC: 25 }), {}],
  ['connector-current', battery({ connector: 'XT30' }), { motor: { ...MOTOR, maxCurrent: 12 } }],
  ['main-wire', electronics({ mainWireGauge: 20 }), { motor: { ...MOTOR, maxCurrent: 20 } }],
  ['phase-wire', electronics({ motorWireGauge: 28 }), {}],
  [
    'bec-overload',
    customBoard({
      bec: [
        { voltage: 5, current: 0.1 },
        { voltage: 9, current: 3 },
      ],
    }),
    {},
  ],
  ['uart-missing', customBoard({ uarts: [{ id: 'UART1', tx: true, rx: true, role: null }] }), {}],
  [
    'uart-optional',
    {
      video: 'rush-tank-ultimate-mini',
      ...customBoard({ uarts: ['UART1', 'UART2'].map(id => ({ id, tx: true, rx: true, role: null })) }),
    },
    { video: 'rush-tank-ultimate-mini' },
  ],
  [
    'motor-outputs',
    { layout: { type: 'octo-x', wheelbase: 700 }, ...customBoard({ motorOutputs: 4 }) },
    { layout: { type: 'octo-x', wheelbase: 700 } },
  ],
  [
    'logic-level',
    { receiver: customPart('receivers', 'radiomaster-rp1-v2', { logicLevel: 5 }), ...customBoard({ ioTolerant: 3.3 }) },
    { receiver: customPart('receivers', 'radiomaster-rp1-v2', { logicLevel: 5 }) },
  ],
  ['stack-mount', customBoard({ mount: [20, 20] }), {}],
  ['frame-mount', { frame: { stackMounts: [20] } }, { frame: { stackMounts: [30.5] } }],
  ['prop-clearance', { layout: { type: 'quad-x', wheelbase: 160 } }, {}],
  ['esc-protocol', electronics({ motorProtocol: 'DShot1200' }), electronics({ motorProtocol: 'DShot300' })],
  ['esc-analogue', { esc: customPart('escs', 'speedybee-bls-55a', { protocols: ['PWM'] }) }, {}],
  [
    'radio-mismatch',
    { receiver: 'flysky', electronics: { transmitter: 'radiomaster-pocket' } },
    electronics({ transmitter: 'radiomaster-pocket' }),
  ],
  ['firmware-support', { ...customBoard({ ardupilotBoard: null }), electronics: { firmware: 'ardupilot' } }, {}],
  ['no-current-sensor', { esc: customPart('escs', 'speedybee-bls-55a', { currentSensor: false }) }, {}],
  ['half-current', { layout: { type: 'x8', wheelbase: 300 }, flightController: 'matek-h743-slim-v3' }, {}],
  ['capacitor-missing', electronics({ capacitor: false }), {}],
  [
    'capacitor-voltage',
    electronics({ capacitor: { id: 'c', name: '25 V', voltage: 25, capacitance: 470, mass: 2 } }),
    {},
  ],
  ['gps-needed', { purpose: 'mapping', gps: null }, { purpose: 'mapping' }],
];

describe('design checks', () => {
  for (const [rule, wrong, right] of RULE_CASES) {
    it(`finds ${rule} and stays quiet without the mistake`, () => {
      const wrongPatch = { ...wrong };
      if (wrongPatch.receiver === 'flysky') {
        wrongPatch.receiver = CATALOGUE.receivers.find(item => /FlySky/.test(item.system)).id;
      }
      expect(idsOf(change(wrongPatch))).toContain(rule);
      expect(idsOf(change(right))).not.toContain(rule);
    });
  }

  it('warns about reversed polarity on every complete design', () => {
    expect(idsOf(QUAD)).toContain('polarity');
    expect(idsOf(change({ battery: null }))).not.toContain('polarity');
  });

  it('refuses a CAN-only GPS on a board without CAN', () => {
    const canOnly = CATALOGUE.gpsModules.find(item => !item.interface.includes('UART'));
    expect(canOnly).toBeTruthy();
    expect(idsOf(change({ gps: canOnly.id }))).toContain('can-missing');
    expect(idsOf(change({ gps: canOnly.id, flightController: 'holybro-pixhawk-6c', video: null }))).not.toContain(
      'can-missing',
    );
  });

  it('warns about an inverted SBUS receiver on an old processor', () => {
    const sbus = CATALOGUE.receivers.find(item => item.inverted);
    const plain = ['UART1', 'UART2', 'UART3'].map(id => ({ id, tx: true, rx: true, role: null }));
    const marked = plain.map(uart => (uart.id === 'UART2' ? { ...uart, role: 'receiver' } : uart));
    expect(idsOf(change({ receiver: sbus.id, ...customBoard({ uarts: plain }) }))).toContain('sbus-inverter');
    expect(idsOf(change({ receiver: sbus.id, ...customBoard({ uarts: marked }) }))).not.toContain('sbus-inverter');
  });

  it('refuses a video transmitter that no supply can feed', () => {
    const picky = customPart('videoSystems', 'dji-o3-air-unit', { voltageMin: 27, voltageMax: 28 });
    expect(idsOf(change({ video: picky }))).toContain('video-supply');
    expect(idsOf(QUAD)).not.toContain('video-supply');
  });

  it('explains every finding in one title, one message and one fix', () => {
    for (const [, wrong] of RULE_CASES) {
      for (const finding of checkWiring(buildWiring(change(wrong)))) {
        expect(finding.title, finding.id).toBeTruthy();
        expect(finding.message.length, finding.id).toBeGreaterThan(10);
        expect(finding.fix.text.length, finding.id).toBeGreaterThan(5);
        expect(`${finding.title} ${finding.message} ${finding.fix.text}`, finding.id).not.toMatch(/undefined|NaN|null/);
      }
    }
  });
});
