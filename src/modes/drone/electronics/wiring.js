// Builds the whole wiring of a drone from its design.
import { buildMotorLayout } from './layout.js';
import { NetlistBuilder } from './netlist.js';
import { POWER_MODULES } from './catalogue/power-parts.js';
import { assignPorts } from './ports.js';
import { chooseCapacitor, chooseRegulator, chooseWire, estimateCurrents, fuseAdvice, inRange } from './power.js';
import { packVoltage, resolveDesign } from './resolve.js';

const LOGIC_LEVEL = 3.3;
const FIVE_VOLT_TOLERANT = 5;
const FLIGHT_CONTROLLER_LOAD = 0.25;
const DEFAULT_RECEIVER_LOAD = 0.1;
const DEFAULT_GPS_LOAD = 0.05;
const DEFAULT_CAMERA_LOAD = 0.2;
const DEFAULT_VIDEO_LOAD = 1;
const SERVO_LOAD = 0.8;
const CHANNELS_PER_BOARD = 4;
const SIGNAL_GAUGE = 28;
// Part limits are given in cells. These bounds cover every supported chemistry.
const LOWEST_CELL = 2.6;
const HIGHEST_CELL = 4.35;
const PHASES = ['A', 'B', 'C'];
const RX_ONLY_PROTOCOLS = ['SBUS', 'IBUS', 'SUMD', 'SPEKTRUM'];
const ONE_WIRE_PROTOCOLS = ['SRXL2', 'FPORT'];

const DISTRIBUTION_BOARD = {
  id: 'generic-pdb',
  kind: 'powerDistribution',
  name: 'Güç dağıtım kartı',
  mass: 12,
  sources: [],
  confidence: 'typical',
};
const TAIL_SERVO = {
  id: 'generic-tail-servo',
  kind: 'servo',
  name: 'Kuyruk servosu (dijital, metal dişli, 5 V)',
  mass: 14,
  sources: [],
  confidence: 'typical',
};

/** True when the board exposes a CAN bus. */
export function hasCan(flightController) {
  return (flightController?.connectors ?? []).some(name => /\bCAN\b/i.test(name));
}

/**
 * Builds the wiring.
 * options: { motors, propellers, batteries, currents }
 */
export function buildWiring(design, options = {}) {
  const parts = resolveDesign(design, options);
  const layout = buildMotorLayout(design.layout, {
    firmware: parts.firmware,
    propsOut: Boolean(parts.extras.propsOut),
  });
  const currents = estimateCurrents(parts, layout.motors.length, options.currents);
  const context = {
    parts,
    layout,
    currents,
    builder: new NetlistBuilder(),
    wheelbase: design.layout.wheelbase,
    rails: {},
    notes: [],
    ports: { assignments: {}, missing: [] },
    capacitor: null,
    powerModule: null,
    regulators: [],
  };
  const complete = parts.motor && parts.battery && parts.flightController && (parts.esc || parts.usesBuiltInEsc);
  if (complete) {
    addPowerInput(context);
    addEscs(context);
    addFlightController(context);
    connectFlightPower(context);
    connectEscSignals(context);
    addSerialDevices(context);
    addVideo(context);
    addBuzzer(context);
    addLeds(context);
    addTailServo(context);
    nameNets(context);
  }
  const netlist = context.builder.build();
  return {
    complete: Boolean(complete),
    parts,
    layout,
    currents,
    ports: context.ports,
    rails: context.rails,
    capacitor: context.capacitor,
    powerModule: context.powerModule,
    regulators: context.regulators,
    fuse: fuseAdvice(currents),
    notes: context.notes,
    ...netlist,
  };
}

// ---------- battery, power module, capacitor ----------

function addPowerInput(context) {
  const { builder, parts, currents } = context;
  const voltage = packVoltage(parts.battery);
  builder.add({
    ref: 'BAT',
    kind: 'battery',
    title: 'Pil',
    item: parts.battery,
    subtitle: `${parts.battery.cells}S ${parts.battery.capacity} mAh`,
    pads: [
      { id: '+', name: '+', type: 'powerOut', voltage: { min: voltage.min, max: voltage.max }, required: true },
      { id: '-', name: '−', type: 'ground', required: true },
    ],
  });
  builder.add({
    ref: 'J1',
    kind: 'connector',
    title: parts.connector?.name ?? 'Pil fişi',
    item: parts.connector,
    pads: [
      { id: '+', name: '+', type: 'passive', required: true },
      { id: '-', name: '−', type: 'passive', required: true },
    ],
  });
  const thickest = parts.connector?.maxWire ?? 8;
  const limit = currents.batteryLimit ?? Infinity;
  const burst = Math.min(currents.maxTotal, limit);
  const mainWire = chooseWire(currents.hoverTotal, burst, { thickest });
  context.mainWire = { gauge: mainWire.gauge, current: currents.hoverTotal, burst };
  const lead = { gauge: mainWire.gauge, lengthMm: 100, current: currents.hoverTotal, burst, step: 'power' };
  builder.connect(['BAT', '+'], ['J1', '+'], { ...lead, supplied: true });
  builder.connect(['BAT', '-'], ['J1', '-'], { ...lead, supplied: true });
  context.supply = { plus: ['J1', '+'], minus: ['J1', '-'], lead };
  if (needsPowerModule(parts)) {
    addPowerModule(context);
  }
}

function needsPowerModule(parts) {
  const board = parts.flightController;
  return !board.directBattery && !board.bec.length && !board.betaflightTarget;
}

function addPowerModule(context) {
  const { builder, parts, currents, supply } = context;
  const cells = parts.battery.cells;
  const usable = POWER_MODULES.filter(item => cells >= item.minCells && cells <= item.maxCells);
  const module =
    usable.find(item => item.burstCurrent >= currents.maxTotal) ?? usable[usable.length - 1] ?? POWER_MODULES[0];
  context.powerModule = module;
  const pack = packVoltage(parts.battery);
  const input = { min: module.minCells * LOWEST_CELL, max: module.maxCells * HIGHEST_CELL };
  builder.add({
    ref: 'PM1',
    kind: 'powerModule',
    title: 'Güç modülü',
    item: module,
    subtitle: module.name,
    pads: [
      { id: 'IN+', name: 'GİR+', type: 'powerIn', voltage: input, required: true },
      { id: 'IN-', name: 'GİR−', type: 'ground', required: true },
      { id: 'OUT+', name: 'ÇIK+', type: 'powerOut', voltage: { min: pack.min, max: pack.max }, required: true },
      { id: 'OUT-', name: 'ÇIK−', type: 'ground', required: true },
      { id: '5V', name: '5V', type: 'powerOut', voltage: { min: module.output, max: module.output }, required: true },
      { id: 'V', name: 'VOLT', type: 'output', level: LOGIC_LEVEL },
      { id: 'I', name: 'AKIM', type: 'output', level: LOGIC_LEVEL },
      { id: 'GND', name: 'GND', type: 'ground' },
    ],
  });
  builder.connect(supply.plus, ['PM1', 'IN+'], supply.lead);
  builder.connect(supply.minus, ['PM1', 'IN-'], supply.lead);
  context.supply = { plus: ['PM1', 'OUT+'], minus: ['PM1', 'OUT-'], lead: supply.lead };
}

function addCapacitor(context, target) {
  const { builder, parts, currents } = context;
  const chosen = parts.extras.capacitor ?? chooseCapacitor(parts.battery, currents.maxTotal);
  if (!chosen || parts.extras.capacitor === false) {
    return;
  }
  context.capacitor = chosen;
  builder.add({
    ref: 'C1',
    kind: 'capacitor',
    title: 'Kondansatör',
    item: chosen,
    subtitle: `${chosen.capacitance} µF ${chosen.voltage} V`,
    pads: [
      { id: '+', name: '+', type: 'powerIn', voltage: { min: 0, max: chosen.voltage }, required: true },
      { id: '-', name: '−', type: 'ground', required: true },
    ],
  });
  const lead = { gauge: 18, lengthMm: 10, current: 0, step: 'power', supplied: true };
  builder.connect([target, 'VBAT'], ['C1', '+'], lead);
  builder.connect([target, 'GND'], ['C1', '-'], lead);
}

// ---------- ESCs and motors ----------

function addEscs(context) {
  const { parts } = context;
  if (parts.usesBuiltInEsc) {
    addBoardEscs(context, builtInEsc(parts.flightController), true);
  } else if (parts.esc.type === '4in1') {
    addBoardEscs(context, parts.esc, false);
  } else {
    addSingleEscs(context);
  }
}

/** Describes the ESC half of an all-in-one board as if it were its own part. */
export function builtInEsc(board) {
  return {
    ...board.escBuiltIn,
    id: `${board.id}-esc`,
    kind: 'esc',
    type: '4in1',
    name: `${board.name} (kart üstü ESC)`,
    minCells: board.minCells,
    maxCells: board.maxCells,
    protocols: ['DShot300', 'DShot600'],
    mount: board.mount,
    currentSensor: true,
    currentScale: board.currentScale,
    telemetry: false,
    bec: [],
    sources: board.sources,
    confidence: board.confidence,
  };
}

function escSupply(esc) {
  const cellMin = LOWEST_CELL;
  const cellMax = HIGHEST_CELL;
  return {
    min: esc.minCells ? esc.minCells * cellMin : null,
    max: esc.maxCells * cellMax,
  };
}

function addMotor(context, motor) {
  const { builder, parts } = context;
  builder.add({
    ref: `M${motor.number}`,
    kind: 'motor',
    title: `Motor ${motor.number}`,
    subtitle: `${motor.label}, ${motor.direction}`,
    item: parts.motor,
    motor,
    pads: PHASES.map(phase => ({ id: phase, name: phase, type: 'passive', required: true })),
  });
}

function phaseWire(context, share) {
  const { currents, wheelbase } = context;
  const wire = chooseWire(currents.hoverPerMotor, currents.maxPerMotor, { thickest: 12, thinnest: 24 });
  const lengthMm = roundTo5((wheelbase / 2) * share + 15);
  return {
    gauge: wire.gauge,
    lengthMm,
    current: currents.hoverPerMotor,
    burst: currents.maxPerMotor,
    step: 'motors',
  };
}

function addBoardEscs(context, esc, builtIn) {
  const { builder, layout, supply } = context;
  const count = Math.ceil(layout.motors.length / CHANNELS_PER_BOARD);
  context.escRefs = [];
  context.escChannels = [];
  for (let board = 0; board < count; board += 1) {
    const ref = `ESC${board + 1}`;
    const motors = layout.motors.slice(board * CHANNELS_PER_BOARD, (board + 1) * CHANNELS_PER_BOARD);
    const pads = [
      { id: 'VBAT', name: 'PİL+', type: 'powerIn', voltage: escSupply(esc), required: true },
      { id: 'GND', name: 'PİL−', type: 'ground', required: true },
    ];
    motors.forEach((motor, channel) => {
      for (const phase of PHASES) {
        const id = `M${channel + 1}${phase}`;
        pads.push({ id, name: `${channel + 1}${phase}`, type: 'passive', required: true });
      }
    });
    motors.forEach((motor, channel) => {
      const id = `S${channel + 1}`;
      pads.push({ id, name: id, type: 'input', tolerates: FIVE_VOLT_TOLERANT, required: true });
    });
    pads.push({ id: 'SGND', name: 'GND', type: 'ground', required: true });
    pads.push({ id: 'BATOUT', name: 'VBAT', type: 'passive' });
    if (esc.currentSensor) {
      pads.push({ id: 'CURR', name: 'CUR', type: 'output', level: LOGIC_LEVEL });
    }
    if (esc.telemetry) {
      pads.push({ id: 'TLM', name: 'TLM', type: 'triState', level: LOGIC_LEVEL });
    }
    builder.add({
      ref,
      kind: 'esc',
      title: count > 1 ? `ESC ${board + 1}` : 'ESC',
      subtitle: esc.name,
      item: esc,
      builtIn,
      pads,
    });
    context.escRefs.push(ref);
    builder.connect(supply.plus, [ref, 'VBAT'], supply.lead);
    builder.connect(supply.minus, [ref, 'GND'], supply.lead);
    // The plug pads are joined to the battery pads on the ESC board itself.
    builder.connect([ref, 'VBAT'], [ref, 'BATOUT'], { internal: true });
    builder.connect([ref, 'GND'], [ref, 'SGND'], { internal: true });
    motors.forEach((motor, channel) => {
      addMotor(context, motor);
      const wire = phaseWire(context, 0.85);
      for (const phase of PHASES) {
        builder.connect([ref, `M${channel + 1}${phase}`], [`M${motor.number}`, phase], wire);
      }
      context.escChannels.push({ motor, ref, signal: `S${channel + 1}` });
    });
  }
  addCapacitor(context, 'ESC1');
  context.batteryTap = { plus: ['ESC1', 'BATOUT'], minus: ['ESC1', 'SGND'] };
}

function addSingleEscs(context) {
  const { builder, parts, layout, supply, currents, wheelbase } = context;
  const pack = packVoltage(parts.battery);
  const pads = [
    { id: 'VBAT', name: 'PİL+', type: 'powerIn', voltage: { min: 0, max: Math.max(60, pack.max) }, required: true },
    { id: 'GND', name: 'PİL−', type: 'ground', required: true },
  ];
  for (const motor of layout.motors) {
    pads.push({ id: `P${motor.number}+`, name: `${motor.number}+`, type: 'passive', required: true });
    pads.push({ id: `P${motor.number}-`, name: `${motor.number}−`, type: 'passive', required: true });
  }
  pads.push({ id: 'FC+', name: 'VBAT', type: 'passive' });
  pads.push({ id: 'FC-', name: 'GND', type: 'passive' });
  builder.add({ ref: 'PDB1', kind: 'powerDistribution', title: 'Güç dağıtım kartı', item: DISTRIBUTION_BOARD, pads });
  builder.connect(supply.plus, ['PDB1', 'VBAT'], supply.lead);
  builder.connect(supply.minus, ['PDB1', 'GND'], supply.lead);
  builder.connect(['PDB1', 'VBAT'], ['PDB1', 'FC+'], { internal: true });
  builder.connect(['PDB1', 'GND'], ['PDB1', 'FC-'], { internal: true });
  const feedWire = chooseWire(currents.hoverPerMotor, currents.maxPerMotor, { thickest: 10, thinnest: 22 });
  const feed = {
    gauge: feedWire.gauge,
    lengthMm: roundTo5(wheelbase / 4 + 25),
    current: currents.hoverPerMotor,
    burst: currents.maxPerMotor,
    step: 'power',
  };
  context.escRefs = [];
  context.escChannels = [];
  for (const motor of layout.motors) {
    const ref = `ESC${motor.number}`;
    const escPads = [
      { id: 'VBAT', name: 'PİL+', type: 'powerIn', voltage: escSupply(parts.esc), required: true },
      { id: 'GND', name: 'PİL−', type: 'ground', required: true },
      ...PHASES.map(phase => ({ id: phase, name: phase, type: 'passive', required: true })),
      { id: 'S', name: 'SİNYAL', type: 'input', tolerates: FIVE_VOLT_TOLERANT, required: true },
      { id: 'SGND', name: 'GND', type: 'ground', required: true },
    ];
    if (parts.esc.telemetry) {
      escPads.push({ id: 'TLM', name: 'TLM', type: 'triState', level: LOGIC_LEVEL });
    }
    builder.add({
      ref,
      kind: 'esc',
      title: `ESC ${motor.number}`,
      subtitle: parts.esc.name,
      item: parts.esc,
      pads: escPads,
    });
    context.escRefs.push(ref);
    builder.connect(['PDB1', 'VBAT'], ['PDB1', `P${motor.number}+`], { internal: true });
    builder.connect(['PDB1', 'GND'], ['PDB1', `P${motor.number}-`], { internal: true });
    builder.connect(['PDB1', `P${motor.number}+`], [ref, 'VBAT'], feed);
    builder.connect(['PDB1', `P${motor.number}-`], [ref, 'GND'], feed);
    builder.connect([ref, 'GND'], [ref, 'SGND'], { internal: true });
    addMotor(context, motor);
    for (const phase of PHASES) {
      builder.connect([ref, phase], [`M${motor.number}`, phase], phaseWire(context, 0.5));
    }
    context.escChannels.push({ motor, ref, signal: 'S' });
  }
  addCapacitor(context, 'PDB1');
  context.batteryTap = { plus: ['PDB1', 'FC+'], minus: ['PDB1', 'FC-'] };
}

// ---------- flight controller ----------

function fiveVoltBecs(board) {
  return board.bec.filter(item => item.voltage >= 4.9 && item.voltage <= 5.5 && item.current);
}

function railName(voltage) {
  return `${voltage}V`;
}

function addFlightController(context) {
  const { builder, parts, layout } = context;
  const board = parts.flightController;
  const pads = [{ id: 'GND', name: 'GND', type: 'ground', required: true }];
  const five = fiveVoltBecs(board);
  if (board.directBattery) {
    const range = {
      min: board.minCells ? board.minCells * LOWEST_CELL : null,
      max: board.maxCells ? board.maxCells * HIGHEST_CELL : null,
    };
    pads.push({ id: 'VBAT', name: 'VBAT', type: 'powerIn', voltage: range, required: true });
  }
  if (five.length) {
    pads.push({ id: '5V', name: '5V', type: 'powerOut', voltage: { min: 5, max: 5 } });
    addRail(context, '5V', { voltage: 5, limit: five[0].current, source: ['FC', '5V'] });
  } else {
    pads.push({ id: '5V', name: '5V', type: 'powerIn', voltage: { min: 4.5, max: 5.5 }, required: true });
  }
  for (const bec of board.bec) {
    const name = railName(bec.voltage);
    if (bec.voltage > 5.5 && bec.current && !context.rails[name]) {
      pads.push({ id: name, name, type: 'powerOut', voltage: { min: bec.voltage, max: bec.voltage } });
      addRail(context, name, { voltage: bec.voltage, limit: bec.current, source: ['FC', name] });
    }
  }
  for (let output = 1; output <= board.motorOutputs; output += 1) {
    pads.push({ id: `S${output}`, name: `S${output}`, type: 'output', level: LOGIC_LEVEL });
  }
  for (const uart of board.uarts) {
    const number = uart.id.replace('UART', '');
    if (uart.tx) {
      pads.push({ id: `TX${number}`, name: `TX${number}`, type: 'output', level: LOGIC_LEVEL });
    }
    if (uart.rx) {
      pads.push({
        id: `RX${number}`,
        name: `RX${number}`,
        type: 'input',
        tolerates: board.ioTolerant ?? FIVE_VOLT_TOLERANT,
      });
    }
  }
  pads.push({ id: 'CURR', name: 'CUR', type: 'input', tolerates: LOGIC_LEVEL });
  pads.push({ id: 'VSENSE', name: 'VOLT', type: 'input', tolerates: LOGIC_LEVEL });
  if (board.i2c.length) {
    pads.push({ id: 'SDA', name: 'SDA', type: 'bidirectional', level: LOGIC_LEVEL });
    pads.push({ id: 'SCL', name: 'SCL', type: 'bidirectional', level: LOGIC_LEVEL });
  }
  if (hasCan(board)) {
    pads.push({ id: 'CANH', name: 'CAN-H', type: 'bidirectional' });
    pads.push({ id: 'CANL', name: 'CAN-L', type: 'bidirectional' });
  }
  if (board.buzzer) {
    pads.push({ id: 'BZ-', name: 'BZ−', type: 'openDrain' });
  }
  if (board.ledStrip) {
    pads.push({ id: 'LED', name: 'LED', type: 'output', level: LOGIC_LEVEL });
  }
  if (board.osd) {
    pads.push({ id: 'CAM', name: 'CAM', type: 'input' });
    pads.push({ id: 'VTX', name: 'VTX', type: 'output' });
  }
  builder.add({
    ref: 'FC',
    kind: 'flightController',
    title: 'Uçuş kartı',
    subtitle: board.name,
    item: board,
    pads,
    servoOutputs: layout.needsServo ? 1 : 0,
  });
}

function addRail(context, name, rail) {
  context.rails[name] = { load: 0, users: [], ...rail };
}

function useRail(context, name, user, current) {
  const rail = context.rails[name];
  rail.load = Math.round((rail.load + current) * 1000) / 1000;
  rail.users.push({ user, current });
}

function connectFlightPower(context) {
  const { builder, parts, batteryTap } = context;
  const board = parts.flightController;
  const thin = { gauge: 24, lengthMm: 40, current: 0.5, step: 'flightController', internal: parts.usesBuiltInEsc };
  builder.connect(batteryTap.minus, ['FC', 'GND'], thin);
  if (board.directBattery) {
    builder.connect(batteryTap.plus, ['FC', 'VBAT'], thin);
  }
  if (context.powerModule) {
    const cable = { gauge: 24, lengthMm: 150, current: 1, step: 'flightController' };
    builder.connect(['PM1', '5V'], ['FC', '5V'], cable);
    builder.connect(['PM1', 'GND'], ['FC', 'GND'], cable);
    builder.connect(['PM1', 'V'], ['FC', 'VSENSE'], { ...cable, gauge: SIGNAL_GAUGE, current: 0 });
    builder.connect(['PM1', 'I'], ['FC', 'CURR'], { ...cable, gauge: SIGNAL_GAUGE, current: 0 });
    builder.connect(['PM1', 'OUT-'], ['PM1', 'GND'], { internal: true });
    builder.connect(['PM1', 'IN-'], ['PM1', 'OUT-'], { internal: true });
    addRail(context, '5V', { voltage: 5, limit: context.powerModule.outputCurrent, source: ['FC', '5V'] });
  } else if (!context.rails['5V']) {
    const output = addRegulator(context, { min: 4.9, max: 5.3 }, 2, 'Uçuş kartı ve 5 V parçalar');
    if (output) {
      builder.connect(output.pad, ['FC', '5V'], { gauge: 22, lengthMm: 60, current: 2, step: 'regulator' });
      addRail(context, '5V', { voltage: 5, limit: output.regulator.current, source: ['FC', '5V'] });
    }
  }
  if (context.rails['5V']) {
    useRail(context, '5V', 'Uçuş kartı', FLIGHT_CONTROLLER_LOAD);
  }
}

function addRegulator(context, range, current, purpose) {
  const { builder, parts, batteryTap } = context;
  const wanted = parts.extras.regulator;
  const choice = chooseRegulator(parts.battery, range, current) ?? null;
  const picked = typeof wanted === 'object' && wanted ? { regulator: wanted, output: wanted.outputs[0] } : choice;
  if (!picked) {
    context.notes.push({ id: 'no-regulator', purpose });
    return null;
  }
  const { regulator, output } = picked;
  const ref = `REG${context.regulators.length + 1}`;
  context.regulators.push({ ref, item: regulator, output, purpose });
  builder.add({
    ref,
    kind: 'regulator',
    title: `${output} V regülatör`,
    subtitle: regulator.name,
    item: regulator,
    pads: [
      {
        id: 'IN+',
        name: 'GİR+',
        type: 'powerIn',
        voltage: { min: regulator.voltageMin, max: regulator.voltageMax },
        required: true,
      },
      { id: 'GND', name: 'GND', type: 'ground', required: true },
      { id: 'OUT', name: `${output}V`, type: 'powerOut', voltage: { min: output, max: output }, required: true },
    ],
  });
  const lead = { gauge: 22, lengthMm: 60, current, step: 'regulator' };
  builder.connect(batteryTap.plus, [ref, 'IN+'], lead);
  builder.connect(batteryTap.minus, [ref, 'GND'], lead);
  return { pad: [ref, 'OUT'], regulator, output };
}

function connectEscSignals(context) {
  const { builder, parts, layout, escRefs, escChannels } = context;
  const internal = parts.usesBuiltInEsc;
  const single = !internal && parts.esc.type === 'single';
  const lengthMm = single ? roundTo5(context.wheelbase / 4 + 40) : 40;
  const wire = { gauge: SIGNAL_GAUGE, lengthMm, current: 0, step: 'flightController', internal };
  for (const channel of escChannels) {
    const pad = `S${channel.motor.number}`;
    if (builder.has('FC', pad)) {
      builder.connect(['FC', pad], [channel.ref, channel.signal], wire);
    }
    if (single) {
      builder.connect(['FC', 'GND'], [channel.ref, 'SGND'], wire);
    }
  }
  if (!single && escRefs.length > 1) {
    for (const ref of escRefs.slice(1)) {
      builder.connect(['FC', 'GND'], [ref, 'SGND'], wire);
    }
    context.notes.push({ id: 'half-current', boards: escRefs.length });
  }
  if (builder.has('ESC1', 'CURR') && !context.powerModule) {
    builder.connect(['ESC1', 'CURR'], ['FC', 'CURR'], wire);
    context.currentSensor = 'ESC1';
  }
  context.telemetryWire = wire;
  context.outputsMissing = Math.max(0, layout.motors.length - parts.flightController.motorOutputs);
  if (context.outputsMissing) {
    context.notes.push({ id: 'outputs-missing', count: context.outputsMissing });
  }
}

// ---------- serial devices ----------

function serialNeeds(parts, context) {
  const needs = [];
  if (parts.receiver) {
    const protocol = parts.receiver.protocol;
    const receiveOnly = RX_ONLY_PROTOCOLS.includes(protocol);
    const oneWire = ONE_WIRE_PROTOCOLS.includes(protocol);
    needs.push({ id: 'receiver', rx: !oneWire, tx: !receiveOnly });
  }
  if (parts.gps && parts.gps.interface.includes('UART')) {
    needs.push({ id: 'gps', rx: true, tx: true });
  }
  if (parts.video?.osd === 'MSP DisplayPort') {
    needs.push({ id: 'digitalVideo', rx: true, tx: true });
  }
  if (parts.video?.control === 'SmartAudio' || parts.video?.control === 'Tramp') {
    needs.push({ id: 'videoControl', rx: false, tx: true, optional: true });
  }
  if (context.escRefs.some(ref => context.builder.has(ref, 'TLM'))) {
    needs.push({ id: 'escTelemetry', rx: true, tx: false, optional: true });
  }
  return needs;
}

function uartNumber(uart) {
  return uart.id.replace('UART', '');
}

function addSerialDevices(context) {
  const { builder, parts } = context;
  const needs = serialNeeds(parts, context);
  context.ports = assignPorts(parts.flightController.uarts, needs);
  const { assignments } = context.ports;
  if (assignments.escTelemetry) {
    const pad = `RX${uartNumber(assignments.escTelemetry)}`;
    for (const ref of context.escRefs) {
      builder.connect([ref, 'TLM'], ['FC', pad], context.telemetryWire);
    }
  }
  if (parts.receiver) {
    addReceiver(context, assignments.receiver);
  }
  if (parts.gps) {
    addGps(context, assignments.gps);
  }
}

/** Finds a supply for a part: a rail of the board, the battery, or a new regulator. */
function choosePower(context, range, current, user, preferHigh = false) {
  const { rails, parts, batteryTap } = context;
  const usable = Object.entries(rails).filter(([, rail]) => inRange(rail.voltage, range));
  usable.sort(([, first], [, second]) =>
    preferHigh ? second.voltage - first.voltage : first.voltage - second.voltage,
  );
  const roomy = usable.find(([, rail]) => rail.load + current <= rail.limit);
  if (roomy) {
    useRail(context, roomy[0], user, current);
    return { pad: roomy[1].source, name: roomy[0], voltage: roomy[1].voltage };
  }
  const pack = packVoltage(parts.battery);
  if (inRange(pack.min, range) && inRange(pack.max, range)) {
    return { pad: batteryTap.plus, name: 'VBAT', voltage: pack.nominal };
  }
  const extra = addRegulator(context, range, current, user);
  if (extra) {
    return { pad: extra.pad, name: `${extra.output}V`, voltage: extra.output };
  }
  if (usable.length) {
    useRail(context, usable[0][0], user, current);
    return { pad: usable[0][1].source, name: usable[0][0], voltage: usable[0][1].voltage };
  }
  return null;
}

function connectPower(context, ref, padId, supply, current, step, lengthMm) {
  const gauge = chooseWire(current, current, { thickest: 20, thinnest: 26 }).gauge;
  const wire = { gauge, lengthMm, current, step };
  if (supply) {
    context.builder.connect(supply.pad, [ref, padId], wire);
  }
  context.builder.connect(['FC', 'GND'], [ref, 'GND'], wire);
}

function supplyRange(item) {
  return { min: item.voltageMin, max: item.voltageMax };
}

function addReceiver(context, uart) {
  const { builder, parts } = context;
  const receiver = parts.receiver;
  const oneWire = ONE_WIRE_PROTOCOLS.includes(receiver.protocol);
  const receiveOnly = RX_ONLY_PROTOCOLS.includes(receiver.protocol);
  const level = receiver.logicLevel ?? LOGIC_LEVEL;
  const pads = [
    { id: 'V+', name: 'V+', type: 'powerIn', voltage: supplyRange(receiver), required: true },
    { id: 'GND', name: 'GND', type: 'ground', required: true },
  ];
  if (oneWire) {
    pads.push({ id: 'DATA', name: receiver.protocol, type: 'bidirectional', level, required: true });
  } else {
    pads.push({ id: 'TX', name: receiveOnly ? receiver.protocol : 'TX', type: 'output', level, required: true });
  }
  if (!oneWire && !receiveOnly) {
    pads.push({ id: 'RX', name: 'RX', type: 'input', tolerates: level, required: true });
  }
  builder.add({ ref: 'RX1', kind: 'receiver', title: 'Alıcı', subtitle: receiver.name, item: receiver, pads });
  const current = receiver.current ? receiver.current / 1000 : DEFAULT_RECEIVER_LOAD;
  const lengthMm = 70;
  connectPower(
    context,
    'RX1',
    'V+',
    choosePower(context, supplyRange(receiver), current, 'Alıcı'),
    current,
    'receiver',
    lengthMm,
  );
  if (!uart) {
    return;
  }
  const signal = { gauge: SIGNAL_GAUGE, lengthMm, current: 0, step: 'receiver' };
  const number = uartNumber(uart);
  if (oneWire) {
    builder.connect(['FC', `TX${number}`], ['RX1', 'DATA'], signal);
    return;
  }
  builder.connect(['RX1', 'TX'], ['FC', `RX${number}`], signal);
  if (!receiveOnly) {
    builder.connect(['FC', `TX${number}`], ['RX1', 'RX'], signal);
  }
}

function addGps(context, uart) {
  const { builder, parts } = context;
  const gps = parts.gps;
  const level = gps.logicLevel ?? LOGIC_LEVEL;
  const usesUart = gps.interface.includes('UART');
  const usesI2c = gps.interface.includes('I2C');
  const usesCan = !usesUart && gps.interface.includes('CAN');
  const pads = [
    { id: 'V+', name: 'V+', type: 'powerIn', voltage: supplyRange(gps), required: true },
    { id: 'GND', name: 'GND', type: 'ground', required: true },
  ];
  if (usesUart) {
    pads.push({ id: 'TX', name: 'TX', type: 'output', level, required: true });
    pads.push({ id: 'RX', name: 'RX', type: 'input', tolerates: level, required: true });
  }
  if (usesI2c) {
    pads.push({ id: 'SDA', name: 'SDA', type: 'bidirectional', level });
    pads.push({ id: 'SCL', name: 'SCL', type: 'bidirectional', level });
  }
  if (usesCan) {
    pads.push({ id: 'CANH', name: 'CAN-H', type: 'bidirectional', required: true });
    pads.push({ id: 'CANL', name: 'CAN-L', type: 'bidirectional', required: true });
  }
  builder.add({
    ref: 'GPS1',
    kind: 'gps',
    title: gps.compass ? 'GPS ve pusula' : 'GPS',
    subtitle: gps.name,
    item: gps,
    pads,
  });
  const current = gps.current ? gps.current / 1000 : DEFAULT_GPS_LOAD;
  const lengthMm = 120;
  connectPower(context, 'GPS1', 'V+', choosePower(context, supplyRange(gps), current, 'GPS'), current, 'gps', lengthMm);
  const signal = { gauge: SIGNAL_GAUGE, lengthMm, current: 0, step: 'gps' };
  if (uart) {
    const number = uartNumber(uart);
    builder.connect(['GPS1', 'TX'], ['FC', `RX${number}`], signal);
    builder.connect(['FC', `TX${number}`], ['GPS1', 'RX'], signal);
  }
  if (usesI2c && builder.has('FC', 'SDA')) {
    builder.connect(['FC', 'SDA'], ['GPS1', 'SDA'], signal);
    builder.connect(['FC', 'SCL'], ['GPS1', 'SCL'], signal);
  }
  if (usesCan && builder.has('FC', 'CANH')) {
    builder.connect(['FC', 'CANH'], ['GPS1', 'CANH'], signal);
    builder.connect(['FC', 'CANL'], ['GPS1', 'CANL'], signal);
  }
}

// ---------- video ----------

function videoCurrent(video, voltage) {
  if (video.power) {
    return video.power / voltage;
  }
  if (video.currentAt) {
    return (video.currentAt.current * video.currentAt.voltage) / voltage;
  }
  return DEFAULT_VIDEO_LOAD;
}

function addVideo(context) {
  const { builder, parts, ports } = context;
  const video = parts.video;
  if (!video) {
    return;
  }
  const range = supplyRange(video);
  const usesMsp = video.osd === 'MSP DisplayPort';
  const usesControl = video.control === 'SmartAudio' || video.control === 'Tramp';
  const pads = [
    { id: 'V+', name: 'V+', type: 'powerIn', voltage: range, required: true },
    { id: 'GND', name: 'GND', type: 'ground', required: true },
  ];
  if (usesMsp) {
    pads.push({ id: 'TX', name: 'TX', type: 'output', level: LOGIC_LEVEL, required: true });
    pads.push({ id: 'RX', name: 'RX', type: 'input', tolerates: LOGIC_LEVEL, required: true });
  }
  if (usesControl) {
    pads.push({
      id: 'CTL',
      name: video.control === 'SmartAudio' ? 'SA' : 'TRAMP',
      type: 'bidirectional',
      level: LOGIC_LEVEL,
    });
  }
  if (!video.digital) {
    pads.push({ id: 'VIN', name: 'VİDEO', type: 'input', required: true });
  }
  builder.add({
    ref: 'VTX1',
    kind: 'video',
    title: video.digital ? 'Dijital video' : 'Video vericisi',
    subtitle: video.name,
    item: video,
    pads,
  });
  // The low end of the range gives the highest current, so size the rail with it.
  const railVoltages = Object.values(context.rails)
    .filter(rail => inRange(rail.voltage, range))
    .map(rail => rail.voltage);
  const designVoltage = Math.max(...railVoltages, range.min);
  const current = Math.round(videoCurrent(video, designVoltage) * 100) / 100;
  const supply = choosePower(context, range, current, 'Video', true);
  connectPower(context, 'VTX1', 'V+', supply, current, 'video', 80);
  const signal = { gauge: SIGNAL_GAUGE, lengthMm: 80, current: 0, step: 'video' };
  if (usesMsp && ports.assignments.digitalVideo) {
    const number = uartNumber(ports.assignments.digitalVideo);
    builder.connect(['VTX1', 'TX'], ['FC', `RX${number}`], signal);
    builder.connect(['FC', `TX${number}`], ['VTX1', 'RX'], signal);
  }
  if (usesControl && ports.assignments.videoControl) {
    builder.connect(['FC', `TX${uartNumber(ports.assignments.videoControl)}`], ['VTX1', 'CTL'], signal);
  }
  if (parts.camera) {
    addCamera(context, signal);
  }
}

function addCamera(context, signal) {
  const { builder, parts } = context;
  const camera = parts.camera;
  builder.add({
    ref: 'CAM1',
    kind: 'camera',
    title: 'Kamera',
    subtitle: camera.name,
    item: camera,
    pads: [
      { id: 'V+', name: 'V+', type: 'powerIn', voltage: supplyRange(camera), required: true },
      { id: 'GND', name: 'GND', type: 'ground', required: true },
      { id: 'VOUT', name: 'VİDEO', type: 'output', required: true },
    ],
  });
  const current = camera.currentAt?.current ?? DEFAULT_CAMERA_LOAD;
  connectPower(
    context,
    'CAM1',
    'V+',
    choosePower(context, supplyRange(camera), current, 'Kamera'),
    current,
    'video',
    80,
  );
  if (builder.has('FC', 'CAM')) {
    builder.connect(['CAM1', 'VOUT'], ['FC', 'CAM'], signal);
    builder.connect(['FC', 'VTX'], ['VTX1', 'VIN'], signal);
  } else {
    builder.connect(['CAM1', 'VOUT'], ['VTX1', 'VIN'], signal);
    context.notes.push({ id: 'no-osd' });
  }
}

// ---------- small parts ----------

function addBuzzer(context) {
  const { builder, parts, rails } = context;
  if (!parts.buzzer || !builder.has('FC', 'BZ-') || !rails['5V']) {
    return;
  }
  builder.add({
    ref: 'BZ1',
    kind: 'buzzer',
    title: 'Buzzer',
    subtitle: parts.buzzer.name,
    item: parts.buzzer,
    pads: [
      { id: '+', name: '+', type: 'powerIn', voltage: { min: 4, max: 5.5 }, required: true },
      { id: '-', name: '−', type: 'passive', required: true },
    ],
  });
  const current = parts.buzzer.current / 1000;
  const wire = { gauge: SIGNAL_GAUGE, lengthMm: 40, current, step: 'accessories' };
  useRail(context, '5V', 'Buzzer', current);
  builder.connect(rails['5V'].source, ['BZ1', '+'], wire);
  builder.connect(['FC', 'BZ-'], ['BZ1', '-'], wire);
}

function addLeds(context) {
  const { builder, parts } = context;
  if (!parts.leds || !builder.has('FC', 'LED')) {
    return;
  }
  const range = { min: 4.5, max: 5.3 };
  builder.add({
    ref: 'LED1',
    kind: 'leds',
    title: 'LED şerit',
    subtitle: `${parts.leds.count} LED`,
    item: parts.leds,
    pads: [
      { id: 'V+', name: '5V', type: 'powerIn', voltage: range, required: true },
      { id: 'GND', name: 'GND', type: 'ground', required: true },
      { id: 'DIN', name: 'DIN', type: 'input', tolerates: FIVE_VOLT_TOLERANT, required: true },
    ],
  });
  const current = parts.leds.current / 1000;
  connectPower(context, 'LED1', 'V+', choosePower(context, range, current, 'LED şerit'), current, 'accessories', 150);
  builder.connect(['FC', 'LED'], ['LED1', 'DIN'], {
    gauge: SIGNAL_GAUGE,
    lengthMm: 150,
    current: 0,
    step: 'accessories',
  });
}

function addTailServo(context) {
  const { builder, layout } = context;
  if (!layout.needsServo) {
    return;
  }
  const output = `S${layout.motors.length + 1}`;
  const range = { min: 4.5, max: 6 };
  builder.add({
    ref: 'SV1',
    kind: 'servo',
    title: 'Kuyruk servosu',
    item: TAIL_SERVO,
    pads: [
      { id: 'V+', name: '5V', type: 'powerIn', voltage: range, required: true },
      { id: 'GND', name: 'GND', type: 'ground', required: true },
      { id: 'SIG', name: 'SİNYAL', type: 'input', tolerates: FIVE_VOLT_TOLERANT, required: true },
    ],
  });
  connectPower(
    context,
    'SV1',
    'V+',
    choosePower(context, range, SERVO_LOAD, 'Kuyruk servosu'),
    SERVO_LOAD,
    'accessories',
    200,
  );
  if (builder.has('FC', output)) {
    builder.connect(['FC', output], ['SV1', 'SIG'], {
      gauge: SIGNAL_GAUGE,
      lengthMm: 200,
      current: 0,
      step: 'accessories',
    });
  }
}

// ---------- names ----------

function nameNets(context) {
  const { builder, layout, escChannels, ports } = context;
  builder.name(['BAT', '-'], 'GND', 'ground');
  builder.name(['BAT', '+'], context.powerModule ? 'BATT' : 'VBAT', 'battery');
  if (context.powerModule) {
    builder.name(['PM1', 'OUT+'], 'VBAT', 'battery');
  }
  for (const [name, rail] of Object.entries(context.rails)) {
    builder.name(rail.source, `+${name}`, name === '5V' ? 'supply5' : 'supplyHigh');
  }
  for (const regulator of context.regulators) {
    const isBoardRail = builder.root(`${regulator.ref}.OUT`) === builder.root('FC.5V');
    if (!isBoardRail) {
      builder.name([regulator.ref, 'OUT'], `+${regulator.output}V_${regulator.ref}`, 'supplyHigh');
    }
  }
  for (const motor of layout.motors) {
    for (const phase of PHASES) {
      builder.name([`M${motor.number}`, phase], `M${motor.number}_${phase}`, 'phase');
    }
  }
  for (const channel of escChannels) {
    builder.name([channel.ref, channel.signal], `MOTOR${channel.motor.number}`, 'motorSignal');
  }
  const named = [
    ['RX1', 'TX', 'RC_RX', 'serial'],
    ['RX1', 'RX', 'RC_TX', 'serial'],
    ['RX1', 'DATA', 'RC_DATA', 'serial'],
    ['GPS1', 'TX', 'GPS_RX', 'serial'],
    ['GPS1', 'RX', 'GPS_TX', 'serial'],
    ['VTX1', 'TX', 'VTX_RX', 'serial'],
    ['VTX1', 'RX', 'VTX_TX', 'serial'],
    ['VTX1', 'CTL', 'VTX_CTL', 'serial'],
    ['VTX1', 'VIN', 'VIDEO_OUT', 'video'],
    ['CAM1', 'VOUT', 'VIDEO_IN', 'video'],
    ['GPS1', 'SDA', 'I2C_SDA', 'i2c'],
    ['GPS1', 'SCL', 'I2C_SCL', 'i2c'],
    ['GPS1', 'CANH', 'CAN_H', 'i2c'],
    ['GPS1', 'CANL', 'CAN_L', 'i2c'],
    ['BZ1', '-', 'BUZZER', 'control'],
    ['LED1', 'DIN', 'LED_DATA', 'control'],
    ['SV1', 'SIG', 'TAIL_SERVO', 'motorSignal'],
  ];
  for (const [ref, pad, name, kind] of named) {
    if (builder.has(ref, pad)) {
      builder.name([ref, pad], name, kind);
    }
  }
  if (builder.has('FC', 'CURR')) {
    builder.name(['FC', 'CURR'], 'CURRENT', 'control');
    builder.name(['FC', 'VSENSE'], 'VOLTAGE', 'control');
  }
  if (ports.assignments.escTelemetry) {
    builder.name(['FC', `RX${uartNumber(ports.assignments.escTelemetry)}`], 'ESC_TLM', 'serial');
  }
}

function roundTo5(value) {
  return Math.max(10, Math.round(value / 5) * 5);
}
