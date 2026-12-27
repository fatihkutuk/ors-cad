// One catalogue for the whole mode. The flight engine and the wiring engine were written with slightly
// different field names; this file is the only place that knows about it.

import { MOTORS, PROPELLERS, BATTERIES, estimateMotor } from './engine/index.js';
import { ELECTRONICS_CATALOGUE } from './electronics/catalogue/index.js';
import { recommendElectronics } from './electronics/recommend.js';

const WIRING_PURPOSES = { longrange: 'long-range', lifting: 'delivery', camera: 'photo' };

/** The usual plug for a pack. The maker may fit another one, so the UI tells the user to check it. */
export function usualConnector(battery) {
  if (battery.connector) return battery.connector;
  if (battery.cells === 1) return 'BT2.0';
  if (battery.capacity >= 16000) return 'AS150';
  if (battery.capacity > 6500) return 'XT90';
  if (battery.capacity <= 900 && battery.cells <= 4) return 'XT30';
  return 'XT60';
}

function withWiringFields(item) {
  if (item.kind === 'motor')
    return { ...item, maxCurrent: item.maxCurrent ?? item.maximumCurrent, maxCells: item.maxCells ?? item.cells[1] };
  if (item.kind === 'battery') {
    return { ...item, dischargeC: item.dischargeC ?? item.dischargeRate, connector: usualConnector(item) };
  }
  return item;
}

function withFlightFields(item) {
  if (item.kind === 'esc') return { ...item, channels: item.type === '4in1' ? 4 : 1 };
  return item;
}

/** What the user can pick, in the order of the parts list. */
export const SLOTS = [
  { key: 'motor', title: 'Motor', items: MOTORS, required: true },
  { key: 'propeller', title: 'Pervane', items: PROPELLERS, required: true },
  { key: 'battery', title: 'Pil', items: BATTERIES, required: true },
  { key: 'esc', title: 'Motor sürücü (ESC)', items: ELECTRONICS_CATALOGUE.escs, required: true },
  { key: 'flightController', title: 'Uçuş kartı', items: ELECTRONICS_CATALOGUE.flightControllers, required: true },
  { key: 'receiver', title: 'Alıcı', items: ELECTRONICS_CATALOGUE.receivers, required: true },
  { key: 'video', title: 'Görüntü sistemi', items: ELECTRONICS_CATALOGUE.videoSystems, required: false },
  { key: 'gps', title: 'GPS', items: ELECTRONICS_CATALOGUE.gpsModules, required: false },
  {
    key: 'transmitter',
    title: 'Kumanda',
    items: ELECTRONICS_CATALOGUE.transmitters,
    required: false,
    inElectronics: true,
  },
];

const SLOT_BY_KEY = new Map(SLOTS.map(slot => [slot.key, slot]));

export function readSlot(design, key) {
  return SLOT_BY_KEY.get(key).inElectronics ? design.electronics?.[key] : design[key];
}

export function writeSlot(design, key, value) {
  if (!SLOT_BY_KEY.get(key).inElectronics) return { ...design, [key]: value };
  return { ...design, electronics: { ...design.electronics, [key]: value } };
}

/** The part itself: from the catalogue, or the object the user typed in. */
export function partOf(design, key) {
  const value = readSlot(design, key);
  if (!value) return null;
  if (typeof value === 'object') return value;
  return SLOT_BY_KEY.get(key).items.find(item => item.id === value) ?? null;
}

/** The design as the flight engine wants it: electronics as objects with their real mass. */
export function flightDesign(design) {
  const flightController = partOf(design, 'flightController');
  let esc = partOf(design, 'esc');
  if (!esc && flightController?.escBuiltIn) {
    // The board carries the ESC, so its mass is already counted
    esc = {
      ...flightController.escBuiltIn,
      id: 'built-in-esc',
      kind: 'esc',
      name: 'Karttaki ESC',
      mass: 0,
      channels: 4,
    };
  }
  return {
    ...design,
    esc: esc ? withFlightFields(esc) : '',
    flightController: flightController ?? '',
    receiver: partOf(design, 'receiver') ?? '',
    video: partOf(design, 'video'),
    gps: partOf(design, 'gps'),
  };
}

/** Catalogues and measured currents in the form the wiring engine wants. */
export function wiringOptions(design, performance) {
  const own = (key, items) => {
    const part = partOf(design, key);
    const list = part && !items.includes(part) ? [...items, part] : items;
    return list.map(withWiringFields);
  };
  const currents = performance?.canHover
    ? { hoverTotal: performance.hover.batteryCurrent, maxPerMotor: performance.fullThrottle.motorCurrent }
    : undefined;
  return {
    motors: own('motor', MOTORS),
    propellers: own('propeller', PROPELLERS),
    batteries: own('battery', BATTERIES),
    ...(currents ? { currents } : {}),
  };
}

/** The design as the wiring engine wants it: custom parts as objects with its own field names. */
export function wiringDesign(design) {
  const typed = value => (value && typeof value === 'object' ? withWiringFields(value) : value);
  return { ...design, motor: typed(design.motor), battery: typed(design.battery) };
}

/** Adds an ESC, flight controller, receiver and the rest that suit the motor and the battery. */
export function completeElectronics(design) {
  const wanted = recommendElectronics({
    motor: withWiringFields(partOf(design, 'motor')),
    battery: withWiringFields(partOf(design, 'battery')),
    propeller: partOf(design, 'propeller'),
    layout: design.layout,
    purpose: WIRING_PURPOSES[design.purpose] ?? design.purpose,
  });
  const { electronics, ...slots } = wanted;
  return { ...design, ...slots, electronics: { ...design.electronics, ...electronics } };
}

const NUMBER = (value, low, high) => {
  const number = Number(value);
  return Number.isFinite(number) && number >= low && number <= high ? number : null;
};

/**
 * Builds a motor from what is printed on it. size is the stator size, for example 2207.
 * Mass and current are estimated when they are left empty. Returns { part } or { error }.
 */
export function customMotor({ name, size, kv, cells, mass, maximumCurrent }) {
  const stator = /^(\d{2})(\d{2}(?:\.\d)?)$/.exec(String(size ?? '').trim());
  const speed = NUMBER(kv, 20, 30000);
  const pack = NUMBER(cells, 1, 14);
  if (!stator) return { error: 'Motor ölçüsünü dört rakamla yaz. Örnek: 2207.' };
  if (speed === null || pack === null) return { error: 'KV ve hücre sayısını sayı olarak yaz.' };
  const known = {};
  if (mass) known.mass = NUMBER(mass, 1, 5000);
  if (maximumCurrent) known.maximumCurrent = NUMBER(maximumCurrent, 1, 400);
  if (Object.values(known).includes(null)) return { error: 'Kütle ya da akım sayı değil.' };
  const base = estimateMotor({
    statorDiameter: Number(stator[1]),
    statorHeight: Number(stator[2]),
    kv: speed,
    cells: pack,
  });
  const estimatedFields = ['resistance', 'idleCurrent', 'maximumPower'];
  if (!known.mass) estimatedFields.push('mass');
  if (!known.maximumCurrent) estimatedFields.push('maximumCurrent');
  const part = {
    ...base,
    ...known,
    id: 'own-motor',
    kind: 'motor',
    name: name || base.name,
    estimatedFields,
    sources: [],
  };
  return { part };
}

export function customBattery({ name, mass, cells, capacity, dischargeRate, chemistry = 'lipo' }) {
  const fields = {
    mass: NUMBER(mass, 1, 50000),
    cells: NUMBER(cells, 1, 24),
    capacity: NUMBER(capacity, 50, 200000),
    dischargeRate: NUMBER(dischargeRate, 1, 200),
  };
  if (Object.values(fields).includes(null))
    return { error: 'Kütle, hücre sayısı, kapasite ve C değerini sayı olarak yaz.' };
  return {
    part: {
      ...fields,
      chemistry,
      id: 'own-battery',
      kind: 'battery',
      name: name || 'Kendi pilim',
      confidence: 'typical',
      sources: [],
    },
  };
}

/** Why a part cannot be used with the rest of the design, or null when it fits. */
export function misfit(design, key, item) {
  const motor = key === 'motor' ? item : partOf(design, 'motor');
  const propeller = key === 'propeller' ? item : partOf(design, 'propeller');
  const battery = key === 'battery' ? item : partOf(design, 'battery');
  if (['motor', 'battery'].includes(key) && motor && battery) {
    const [low, high] = motor.cells;
    if (battery.cells > high) return `Motor en çok ${high}S ister`;
    if (battery.cells < low - 1) return `Motor en az ${low}S ister`;
  }
  if (['motor', 'propeller'].includes(key) && motor?.propellers && propeller) {
    const inches = propeller.diameter / 25.4;
    const [low, high] = motor.propellers;
    if (inches > high + 0.6) return 'Pervane bu motora büyük';
    if (inches < low - 0.6) return 'Pervane bu motora küçük';
  }
  if (['esc', 'flightController'].includes(key) && battery && item.maxCells) {
    const direct = key === 'esc' || item.directBattery;
    if (direct && (battery.cells > item.maxCells || battery.cells < (item.minCells ?? 1))) {
      return `${item.minCells}–${item.maxCells}S ister, pil ${battery.cells}S`;
    }
  }
  if (key === 'esc' && motor && item.continuousCurrent < motor.maximumCurrent * 0.9) {
    return `Motor ${Math.round(motor.maximumCurrent)} A çekebilir`;
  }
  if (key === 'transmitter' || key === 'receiver') {
    const other = partOf(design, key === 'receiver' ? 'transmitter' : 'receiver');
    if (other && (other.system !== item.system || other.band !== item.band))
      return 'Kumanda ile alıcı aynı sistem değil';
  }
  return null;
}
