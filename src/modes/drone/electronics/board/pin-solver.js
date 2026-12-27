// Gives every job of the board a microcontroller pin.
// A demand has several candidates. A candidate takes pins and shared resources (bus, timer, DMA stream).
// The solver walks through the demands and steps back when one cannot be met.
import { pinFunctions, pinsWith } from './mcus.js';

const STEP_LIMIT = 300000;

/**
 * request: { gyroBus, storageBus, osdBus, motors, uarts, ledStrip, buzzer, currentSensor, escTelemetry, fixed }
 * fixed: { signalName: pinName } forces a pin, for people who want their own layout.
 * Returns { pins: { signal: { pin, function, dma } }, buses } or { error }.
 */
export function assignPins(mcu, request) {
  // Some boards only work out when the scarce serial port pins are taken before the motors.
  let result = null;
  for (const uartsFirst of [false, true]) {
    result = solve(orderDemands(buildDemands(mcu, request), uartsFirst));
    if (!result.error) {
      return result;
    }
  }
  return result;
}

function orderDemands(demands, uartsFirst) {
  if (!uartsFirst) {
    return demands;
  }
  const isUart = demand => demand.id.startsWith('UART_SLOT');
  const isUsb = demand => demand.id === 'USB';
  const first = [...demands.filter(isUsb), ...demands.filter(isUart)];
  return [...first, ...demands.filter(demand => !first.includes(demand))];
}

function solve(demands) {
  const empty = demands.find(demand => demand.candidates.length === 0);
  if (empty) {
    return { error: empty.id };
  }
  const state = { pins: new Set(), resources: new Map(), chosen: [], steps: 0, deepest: 0 };
  if (!place(demands, 0, state)) {
    return { error: demands[Math.min(state.deepest, demands.length - 1)].id };
  }
  const pins = {};
  const buses = {};
  for (const [index, candidate] of state.chosen.entries()) {
    Object.assign(pins, candidate.signals);
    if (candidate.bus) {
      buses[demands[index].id] = candidate.bus;
    }
  }
  return { pins, buses };
}

function place(demands, index, state) {
  state.deepest = Math.max(state.deepest, index);
  if (index === demands.length) {
    return true;
  }
  const demand = demands[index];
  // Equal demands (motor 2 after motor 1) only look at later candidates; this avoids repeated work.
  const start = demand.follows ? demand.follows.position + 1 : 0;
  for (let position = start; position < demand.candidates.length; position += 1) {
    state.steps += 1;
    if (state.steps > STEP_LIMIT) {
      return false;
    }
    const candidate = demand.candidates[position];
    if (!fits(candidate, state)) {
      continue;
    }
    take(candidate, state);
    demand.position = position;
    state.chosen[index] = candidate;
    if (place(demands, index + 1, state)) {
      return true;
    }
    release(candidate, state);
  }
  return false;
}

function fits(candidate, state) {
  if (candidate.pinList.some(pin => state.pins.has(pin))) {
    return false;
  }
  return candidate.resources.every(({ name, use }) => {
    const current = state.resources.get(name);
    // The same use may share a resource: motors of one timer run at one speed.
    return !current || (use !== null && current.use === use);
  });
}

function take(candidate, state) {
  candidate.pinList.forEach(pin => state.pins.add(pin));
  for (const { name, use } of candidate.resources) {
    const current = state.resources.get(name);
    state.resources.set(name, { use, count: (current?.count ?? 0) + 1 });
  }
}

function release(candidate, state) {
  candidate.pinList.forEach(pin => state.pins.delete(pin));
  for (const { name } of candidate.resources) {
    const current = state.resources.get(name);
    if (current.count === 1) {
      state.resources.delete(name);
    } else {
      current.count -= 1;
    }
  }
}

function buildDemands(mcu, request) {
  const fixed = request.fixed ?? {};
  const usable = pin => !mcu.reserved.includes(pin);
  const allowed = (signal, pin) => usable(pin) && (!fixed[signal] || fixed[signal] === pin);
  const demands = [];
  const add = (id, candidates, extra = {}) => {
    const demand = { id, candidates, position: -1, ...extra };
    demands.push(demand);
    return demand;
  };
  const single = (signal, pin, functionName, resources = [], extra = {}) => ({
    signals: { [signal]: { pin, function: functionName, ...extra } },
    pinList: [pin],
    resources,
  });
  const context = { mcu, allowed, single };

  if (mcu.usbPins) {
    add('USB', [
      {
        signals: {
          USB_DM: { pin: mcu.usbPins.dm, function: 'USB_DM' },
          USB_DP: { pin: mcu.usbPins.dp, function: 'USB_DP' },
          SWDIO: { pin: mcu.debugPins.data, function: 'SWDIO' },
          SWCLK: { pin: mcu.debugPins.clock, function: 'SWCLK' },
          HSE_IN: { pin: mcu.crystal.pins[0], function: 'HSE_IN' },
          HSE_OUT: { pin: mcu.crystal.pins[1], function: 'HSE_OUT' },
        },
        pinList: [...Object.values(mcu.usbPins), ...Object.values(mcu.debugPins), ...mcu.crystal.pins],
        resources: mcu.adcDma.length ? [{ name: `DMA${mcu.adcDma[0]}`, use: null }] : [],
      },
    ]);
  }
  addMotors(context, request, add);
  add('GYRO', busCandidates(context, 'GYRO', mcu.spi, ['SCK', 'MISO', 'MOSI']));
  if (request.storageBus) {
    add('STORAGE', busCandidates(context, 'STORAGE', mcu.spi, ['SCK', 'MISO', 'MOSI']));
  }
  if (request.osdBus) {
    add('OSD', busCandidates(context, 'OSD', mcu.spi, ['SCK', 'MISO', 'MOSI']));
  }
  add('I2C', busCandidates(context, 'I2C', mcu.i2c, ['SCL', 'SDA']));
  addUarts(context, request, add);
  addAnalogue(context, request, add);
  addPlainPins(context, request, add);
  return demands;
}

function addMotors({ mcu, allowed, single }, request, add) {
  let previous = null;
  const hasFixed = Object.keys(request.fixed ?? {}).some(signal => /^MOTOR/.test(signal));
  for (let number = 1; number <= request.motors; number += 1) {
    const signal = `MOTOR${number}`;
    const candidates = timerCandidates(mcu, signal, allowed, single, 'motor');
    previous = add(signal, candidates, { follows: hasFixed ? null : previous });
  }
  if (request.ledStrip) {
    add('LED_STRIP', timerCandidates(mcu, 'LED_STRIP', allowed, single, 'led'));
  }
}

function timerCandidates(mcu, signal, allowed, single, use) {
  const result = [];
  for (const pin of Object.keys(mcu.pins)) {
    if (!allowed(signal, pin)) {
      continue;
    }
    for (const name of pinFunctions(mcu, pin)) {
      if (mcu.usesPio && name === 'PIO') {
        result.push(single(signal, pin, 'PIO'));
      }
      if (!name.startsWith('TIM')) {
        continue;
      }
      const timer = { name: name.split('_')[0], use };
      if (!mcu.timerDma) {
        // TIM channels cannot repeat even when two pins offer the same one.
        result.push(single(signal, pin, name, [timer, { name, use: null }]));
        continue;
      }
      for (const stream of mcu.timerDma[name] ?? []) {
        result.push(
          single(signal, pin, name, [timer, { name, use: null }, { name: `DMA${stream}`, use: null }], { dma: stream }),
        );
      }
    }
  }
  return result;
}

function busCandidates({ mcu, allowed }, prefix, instances, lines) {
  const result = [];
  for (const bus of instances) {
    let partial = [{ signals: {}, pinList: [] }];
    for (const line of lines) {
      const signal = `${prefix}_${line}`;
      const functionName = `${bus}_${line}`;
      const pins = pinsWith(mcu, functionName).filter(pin => allowed(signal, pin));
      partial = partial.flatMap(base =>
        pins.map(pin => ({
          signals: { ...base.signals, [signal]: { pin, function: functionName } },
          pinList: [...base.pinList, pin],
        })),
      );
    }
    for (const candidate of partial) {
      result.push({ ...candidate, bus, resources: [{ name: bus, use: null }] });
    }
  }
  return result;
}

function addUarts(context, request, add) {
  const { mcu, allowed } = context;
  let previous = null;
  for (let slot = 1; slot <= request.uarts; slot += 1) {
    const candidates = [];
    for (const uart of mcu.uarts) {
      const tx = pinsWith(mcu, `${uart}_TX`).filter(pin => allowed(`${uart}_TX`, pin));
      const rx = pinsWith(mcu, `${uart}_RX`).filter(pin => allowed(`${uart}_RX`, pin));
      for (const txPin of tx) {
        for (const rxPin of rx) {
          candidates.push({
            signals: {
              [`${uart}_TX`]: { pin: txPin, function: `${uart}_TX` },
              [`${uart}_RX`]: { pin: rxPin, function: `${uart}_RX` },
            },
            pinList: [txPin, rxPin],
            resources: [{ name: uart, use: null }],
            bus: uart,
          });
        }
      }
    }
    previous = add(`UART_SLOT${slot}`, candidates, { follows: previous });
  }
}

function addAnalogue({ mcu, allowed, single }, request, add) {
  const signals = ['VBAT_SENSE'];
  if (request.currentSensor) {
    signals.push('CURRENT_SENSE');
  }
  for (const signal of signals) {
    const candidates = [];
    for (const pin of Object.keys(mcu.pins)) {
      const channel = pinFunctions(mcu, pin).find(name => name.startsWith('ADC_'));
      if (channel && allowed(signal, pin)) {
        candidates.push(single(signal, pin, channel, [{ name: channel, use: null }]));
      }
    }
    add(signal, candidates);
  }
}

function addPlainPins({ mcu, allowed, single }, request, add) {
  const signals = ['GYRO_CS', 'GYRO_INT', 'STATUS_LED'];
  if (request.storageBus) {
    signals.push('STORAGE_CS');
  }
  if (request.osdBus) {
    signals.push('OSD_CS');
  }
  if (request.buzzer) {
    signals.push('BUZZER');
  }
  // Pins with few other uses go first, so that the useful ones stay free for later changes.
  const order = Object.keys(mcu.pins).sort((a, b) => pinFunctions(mcu, a).length - pinFunctions(mcu, b).length);
  for (const signal of signals) {
    add(
      signal,
      order.filter(pin => allowed(signal, pin)).map(pin => single(signal, pin, 'GPIO')),
    );
  }
}
