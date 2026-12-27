// Builds a flight controller circuit from a few choices.
// The result is a netlist with real pin numbers, ready for the rules, the drawing and KiCad.
import { NetlistBuilder } from '../netlist.js';
import { MCUS, pinNumber } from './mcus.js';
import { CAPACITORS_SMD, CRYSTALS, headerPart, IMUS, MAGNETICS, RESISTORS, SEMICONDUCTORS } from './parts.js';
import { assignPins } from './pin-solver.js';

export const BOARD_WARNING =
  'Bu kart üretilmedi ve denenmedi. Üretmeden önce bir elektronik uzmanına incelet. İlk dronunda hazır kart kullan.';

export const BOARD_OPTIONS = {
  mcu: Object.keys(MCUS),
  imu: Object.keys(IMUS),
  logging: ['none', 'flash', 'sdcard'],
  motors: [4, 6, 8],
  maxCells: [3, 4, 5, 6],
  mount: [20, 25.5, 30.5],
};

export const DEFAULT_BOARD = {
  name: 'Uçuş kartım',
  mcu: 'STM32F405',
  imu: 'ICM-42688-P',
  barometer: true,
  logging: 'flash',
  osd: false,
  maxCells: 6,
  motors: 4,
  uarts: 4,
  ledStrip: true,
  buzzer: true,
  currentSensor: true,
  mount: 30.5,
  fixedPins: {},
};

/** Parts of the circuit in reading order. */
export const BOARD_BLOCKS = {
  power: 'Güç',
  usb: 'USB',
  controller: 'İşlemci',
  sensors: 'Sensörler',
  storage: 'Kayıt belleği',
  osd: 'Görüntü yazısı',
  outputs: 'Buzzer ve ışıklar',
  ports: 'Seri portlar',
};

const HIGHEST_CELL = 4.35;
const LOWEST_CELL = 3;
const LOWEST_CELLS = 3;
const LOGIC = 3.3;

const PIN_ERRORS = {
  UART: 'Bu işlemcide bu kadar seri port için bacak kalmıyor. Port sayısını azalt ya da STM32H743 seç.',
  OSD: 'Görüntü yazısı için boş SPI hattı kalmadı. Kayıt belleğini kaldır ya da başka işlemci seç.',
  STORAGE: 'Kayıt belleği için boş SPI hattı kalmadı.',
  MOTOR: 'Motor çıkışları için uygun zamanlayıcı kalmadı. Seçtiğin bacakları değiştir.',
};

function pinErrorText(id) {
  const key = Object.keys(PIN_ERRORS).find(prefix => id.startsWith(prefix));
  return key ? PIN_ERRORS[key] : `${id} için uygun bacak kalmadı. Seçtiğin bacakları değiştir.`;
}

/** Checks the choices. Returns a list of Turkish messages. */
export function checkBoardConfig(config) {
  const errors = [];
  for (const [key, allowed] of Object.entries(BOARD_OPTIONS)) {
    if (!allowed.includes(config[key])) {
      errors.push(`“${key}” için ${allowed.join(', ')} seçilebilir.`);
    }
  }
  if (!Number.isInteger(config.uarts) || config.uarts < 1) {
    errors.push('En az 1 seri port gerekir: kumanda alıcısı ona bağlanır.');
  }
  const mcu = MCUS[config.mcu];
  if (mcu && config.uarts > mcu.uarts.length) {
    errors.push(`${mcu.name} işlemcisinde en çok ${mcu.uarts.length} seri port var.`);
  }
  for (const [signal, pin] of Object.entries(config.fixedPins ?? {})) {
    if (mcu && !mcu.pins[pin]) {
      errors.push(`${signal} için yazılan ${pin} bacağı bu işlemcide yok.`);
    }
  }
  return errors;
}

/**
 * Returns { config, mcu, netlist, pins, buses, warning } or { config, errors }.
 */
export function designBoard(choices = {}) {
  const config = { ...DEFAULT_BOARD, ...choices };
  const errors = checkBoardConfig(config);
  if (errors.length > 0) {
    return { config, errors };
  }
  const mcu = MCUS[config.mcu];
  const assignment = assignPins(mcu, {
    motors: config.motors,
    uarts: config.uarts,
    ledStrip: config.ledStrip,
    buzzer: config.buzzer,
    currentSensor: config.currentSensor,
    storageBus: config.logging !== 'none',
    osdBus: config.osd,
    fixed: config.fixedPins,
  });
  if (assignment.error) {
    return { config, errors: [pinErrorText(assignment.error)] };
  }
  const circuit = new Circuit(config, mcu, assignment);
  return {
    config,
    errors: [],
    mcu,
    pins: assignment.pins,
    buses: assignment.buses,
    netlist: circuit.build(),
    warning: BOARD_WARNING,
  };
}

const PREFIX_KINDS = {
  R: 'resistor',
  C: 'capacitor',
  L: 'inductor',
  D: 'diode',
  Y: 'crystal',
  Q: 'transistor',
  SW: 'button',
  J: 'connector',
  U: 'ic',
};

class Circuit {
  constructor(config, mcu, assignment) {
    this.config = config;
    this.mcu = mcu;
    this.pins = assignment.pins;
    this.buses = assignment.buses;
    this.builder = new NetlistBuilder();
    this.counts = {};
    this.netAnchors = new Map();
  }

  build() {
    const steps = [
      ['power', () => this.addPowerInput()],
      ['power', () => this.addBuck()],
      ['usb', () => this.addUsb()],
      ['power', () => this.addLogicSupplies()],
      ['controller', () => this.addController()],
      ['sensors', () => this.addGyro()],
      ['sensors', () => this.addI2c()],
      ['storage', () => this.addStorage()],
      ['osd', () => this.addOsd()],
      ['outputs', () => this.addOutputs()],
      ['ports', () => this.addPorts()],
    ];
    for (const [block, step] of steps) {
      this.block = block;
      step();
    }
    return this.builder.build();
  }

  // ---------- helpers ----------

  part(prefix, item, pads) {
    this.counts[prefix] = (this.counts[prefix] ?? 0) + 1;
    const ref = `${prefix}${this.counts[prefix]}`;
    const component = {
      ref,
      kind: PREFIX_KINDS[prefix],
      block: this.block,
      name: item.name,
      value: item.value ?? item.name,
      mpn: item.mpn,
      manufacturer: item.manufacturer,
      footprint: item.footprint,
      purpose: item.purpose,
      pads: pads.map(pad => ({
        type: 'passive',
        required: true,
        ...pad,
        id: String(pad.id),
        name: pad.name ?? String(pad.id),
      })),
    };
    for (const pad of component.pads) {
      if (pad.type === 'noConnect') {
        pad.required = false;
      }
    }
    this.builder.add(component);
    for (const pad of component.pads) {
      if (pad.net) {
        this.join(pad.net, ref, pad.id);
      }
    }
    return ref;
  }

  join(netName, ref, padId) {
    const anchor = this.netAnchors.get(netName);
    if (!anchor) {
      this.netAnchors.set(netName, [ref, padId]);
      this.builder.name([ref, padId], netName, netKind(netName));
      return;
    }
    this.builder.connect(anchor, [ref, padId]);
  }

  resistor(value, first, second, purpose, secondPad = {}) {
    const item = RESISTORS[value];
    return this.part('R', { name: `${value}`, ...item, purpose }, [
      { id: 1, net: first },
      { id: 2, net: second, ...secondPad },
    ]);
  }

  capacitor(value, first, purpose, second = 'GND') {
    const item = CAPACITORS_SMD[value];
    return this.part('C', { name: value, ...item, purpose }, [
      { id: 1, net: first },
      { id: 2, net: second },
    ]);
  }

  header(purpose, name, pads) {
    const item = { name, ...headerPart(pads.length), purpose };
    return this.part(
      'J',
      item,
      pads.map((pad, index) => ({ id: index + 1, ...pad })),
    );
  }

  crystal(frequency, input, output) {
    const item = CRYSTALS[frequency];
    this.part('Y', { ...item, purpose: 'Saat' }, [
      { id: 1, net: input },
      { id: 2, net: 'GND' },
      { id: 3, net: output },
      { id: 4, net: 'GND' },
    ]);
    this.capacitor(item.load, input, 'Kristal yük kapasitörü');
    this.capacitor(item.load, output, 'Kristal yük kapasitörü');
  }

  // ---------- blocks ----------

  addPowerInput() {
    const { maxCells, motors, currentSensor } = this.config;
    const voltage = { min: LOWEST_CELL * LOWEST_CELLS, max: HIGHEST_CELL * maxCells };
    const signals = [];
    for (let number = 1; number <= 4; number += 1) {
      signals.push({ name: `M${number}`, net: `MOTOR${number}` });
    }
    this.header('ESC kartı', 'ESC 1–4', [
      { name: 'VBAT', net: 'VBAT', type: 'powerOut', voltage },
      { name: 'GND', net: 'GND', type: 'ground' },
      currentSensor ? { name: 'CUR', net: 'ESC_CURRENT' } : { name: 'CUR', type: 'noConnect' },
      { name: 'TLM', type: 'noConnect' },
      ...signals,
    ]);
    if (motors > 4) {
      const pads = [{ name: 'GND', net: 'GND', type: 'ground' }];
      for (let number = 5; number <= motors; number += 1) {
        pads.push({ name: `M${number}`, net: `MOTOR${number}` });
      }
      this.header('İkinci ESC kartı', `ESC 5–${motors}`, pads);
    }
    this.part('D', { ...SEMICONDUCTORS.tvs, purpose: 'Pil hattındaki sıçramaları kırpar' }, [
      { id: 1, name: 'K', net: 'VBAT' },
      { id: 2, name: 'A', net: 'GND' },
    ]);
    this.resistor('100k', 'VBAT', 'VBAT_SENSE', 'Pil voltajı bölücü');
    this.resistor('10k', 'VBAT_SENSE', 'GND', 'Pil voltajı bölücü');
    this.capacitor('100nF', 'VBAT_SENSE', 'Ölçüm süzgeci');
    if (currentSensor) {
      this.resistor('1k', 'ESC_CURRENT', 'CURRENT_SENSE', 'Akım ölçümü süzgeci');
      this.capacitor('100nF', 'CURRENT_SENSE', 'Akım ölçümü süzgeci');
    }
  }

  // 5 V, 3 A step-down after the 400 kHz example in the TI data sheet.
  addBuck() {
    const item = {
      name: 'LMR33630',
      mpn: 'LMR33630ADDAR',
      manufacturer: 'Texas Instruments',
      footprint: 'Package_SO:Texas_HSOP-8-1EP_3.9x4.9mm_P1.27mm_ThermalVias',
      purpose: '5 V dönüştürücü, 3 A',
    };
    this.part('U', item, [
      { id: 1, name: 'PGND', net: 'GND', type: 'ground' },
      { id: 2, name: 'VIN', net: 'VBAT', type: 'powerIn', voltage: { min: 3.8, max: 36 } },
      { id: 3, name: 'EN', net: 'VBAT', type: 'input', tolerates: 36 },
      { id: 4, name: 'PG', type: 'noConnect' },
      { id: 5, name: 'FB', net: 'BUCK_FB', type: 'input' },
      { id: 6, name: 'VCC', net: 'BUCK_VCC' },
      { id: 7, name: 'BOOT', net: 'BUCK_BOOT' },
      { id: 8, name: 'SW', net: 'BUCK_SW' },
      { id: 9, name: 'EP', net: 'GND', type: 'ground' },
    ]);
    this.capacitor('10uF/50V', 'VBAT', '5 V dönüştürücü girişi');
    this.capacitor('220nF/50V', 'VBAT', '5 V dönüştürücü girişi');
    this.capacitor('1uF', 'BUCK_VCC', 'Dönüştürücü iç beslemesi');
    this.capacitor('100nF', 'BUCK_BOOT', 'Dönüştürücü anahtarı', 'BUCK_SW');
    this.part('L', { ...MAGNETICS.buck, purpose: '5 V bobini' }, [
      { id: 1, net: 'BUCK_SW' },
      { id: 2, net: '+5V', type: 'powerOut', voltage: { min: 4.9, max: 5.1 } },
    ]);
    for (let index = 0; index < 4; index += 1) {
      this.capacitor('22uF/25V', '+5V', '5 V çıkışı');
    }
    this.resistor('100k', '+5V', 'BUCK_FB', '5 V ayarı');
    this.resistor('24.9k', 'BUCK_FB', 'GND', '5 V ayarı');
  }

  addUsb() {
    const pads = [];
    for (const id of ['A1', 'A12', 'B1', 'B12']) {
      pads.push({ id, name: 'GND', net: 'GND', type: 'ground' });
    }
    for (const id of ['A4', 'A9', 'B4', 'B9']) {
      pads.push({ id, name: 'VBUS', net: 'VBUS' });
    }
    pads[4] = { ...pads[4], type: 'powerOut', voltage: { min: 4.4, max: 5.25 } };
    pads.push({ id: 'A5', name: 'CC1', net: 'USB_CC1' }, { id: 'B5', name: 'CC2', net: 'USB_CC2' });
    pads.push({ id: 'A6', name: 'D+', net: 'USB_CON_DP' }, { id: 'B6', name: 'D+', net: 'USB_CON_DP' });
    pads.push({ id: 'A7', name: 'D-', net: 'USB_CON_DM' }, { id: 'B7', name: 'D-', net: 'USB_CON_DM' });
    pads.push({ id: 'A8', name: 'SBU1', type: 'noConnect' }, { id: 'B8', name: 'SBU2', type: 'noConnect' });
    pads.push({ id: 'S1', name: 'SHIELD', net: 'GND', type: 'ground' });
    const item = {
      name: 'USB-C',
      mpn: 'USB4105-GF-A',
      manufacturer: 'GCT',
      footprint: 'Connector_USB:USB_C_Receptacle_GCT_USB4105-xx-A_16P_TopMnt_Horizontal',
      purpose: 'Bilgisayar bağlantısı',
    };
    this.part('J', item, pads);
    this.resistor('5.1k', 'USB_CC1', 'GND', 'USB-C tanıma');
    this.resistor('5.1k', 'USB_CC2', 'GND', 'USB-C tanıma');
    const guard = {
      name: 'USBLC6-2SC6',
      mpn: 'USBLC6-2SC6',
      manufacturer: 'STMicroelectronics',
      footprint: 'Package_TO_SOT_SMD:SOT-23-6',
      purpose: 'USB’yi statik elektrikten korur',
    };
    this.part('U', guard, [
      { id: 1, name: 'I/O1', net: 'USB_CON_DP' },
      { id: 2, name: 'GND', net: 'GND', type: 'ground' },
      { id: 3, name: 'I/O2', net: 'USB_CON_DM' },
      { id: 4, name: 'I/O2', net: 'USB_CON_DM' },
      { id: 5, name: 'VBUS', net: 'VBUS' },
      { id: 6, name: 'I/O1', net: 'USB_CON_DP' },
    ]);
    // Two diodes let either the battery or the USB port feed the logic, never each other.
    const { schottky } = SEMICONDUCTORS;
    this.part('D', { ...schottky, purpose: '5 V hattından besler' }, [
      { id: 1, name: 'K', net: 'VSYS', type: 'powerOut', voltage: { min: 3.95, max: 5.25 } },
      { id: 2, name: 'A', net: '+5V' },
    ]);
    this.part('D', { ...schottky, purpose: 'USB’den besler' }, [
      { id: 1, name: 'K', net: 'VSYS' },
      { id: 2, name: 'A', net: 'VBUS' },
    ]);
    this.capacitor('10uF', 'VSYS', 'Mantık beslemesi girişi');
  }

  addLogicSupplies() {
    const main = {
      name: 'TLV75733P',
      mpn: 'TLV75733PDRVR',
      manufacturer: 'Texas Instruments',
      footprint: 'Package_SON:WSON-6-1EP_2x2mm_P0.65mm_EP1x1.6mm',
      purpose: '3,3 V beslemesi, 1 A',
    };
    this.part('U', main, [
      { id: 1, name: 'OUT', net: '+3V3', type: 'powerOut', voltage: { min: 3.23, max: 3.37 } },
      { id: 2, name: 'NC', type: 'noConnect' },
      { id: 3, name: 'GND', net: 'GND', type: 'ground' },
      { id: 4, name: 'EN', net: 'VSYS', type: 'input', tolerates: 5.5 },
      { id: 5, name: 'NC', type: 'noConnect' },
      { id: 6, name: 'IN', net: 'VSYS', type: 'powerIn', voltage: { min: 3.8, max: 5.5 } },
      { id: 7, name: 'EP', net: 'GND', type: 'ground' },
    ]);
    this.capacitor('1uF', 'VSYS', '3,3 V girişi');
    this.capacitor('10uF', '+3V3', '3,3 V çıkışı');
    const quiet = {
      name: 'LP5907-3.3',
      mpn: 'LP5907MFX-3.3/NOPB',
      manufacturer: 'Texas Instruments',
      footprint: 'Package_TO_SOT_SMD:SOT-23-5',
      purpose: 'Jiroskop için ayrı, sessiz 3,3 V',
    };
    this.part('U', quiet, [
      { id: 1, name: 'IN', net: 'VSYS', type: 'powerIn', voltage: { min: 3.6, max: 5.5 } },
      { id: 2, name: 'GND', net: 'GND', type: 'ground' },
      { id: 3, name: 'EN', net: 'VSYS', type: 'input', tolerates: 5.5 },
      { id: 4, name: 'NC', type: 'noConnect' },
      { id: 5, name: 'OUT', net: '+3V3G', type: 'powerOut', voltage: { min: 3.23, max: 3.37 } },
    ]);
    this.capacitor('1uF', 'VSYS', 'Jiroskop beslemesi girişi');
    this.capacitor('1uF', '+3V3G', 'Jiroskop beslemesi çıkışı');
  }

  addController() {
    const signalByPin = new Map(Object.entries(this.pins).map(([signal, entry]) => [entry.pin, signal]));
    const pads = Object.keys(this.mcu.pins).map(pin => this.controllerPad(pin, signalByPin.get(pin)));
    if (this.mcu.family === 'stm32') {
      this.addStm32(pads);
    } else {
      this.addRp2350(pads);
    }
  }

  controllerPad(pin, signal) {
    const pad = { id: pinNumber(this.mcu, pin), name: pin };
    if (this.mcu.bootLowPins.includes(pin)) {
      return { ...pad, net: `${pin}_BOOT1`, type: 'input' };
    }
    if (!signal) {
      return { ...pad, type: 'noConnect' };
    }
    const tolerates = this.pins[signal].function.startsWith('ADC') ? LOGIC : this.mcu.ioTolerant;
    return { ...pad, net: signal, signal, ...signalType(signal), tolerates };
  }

  addStm32(pads) {
    const { supply, coreCapacitor, crystal } = this.mcu;
    const power = { type: 'powerIn', voltage: { min: 3, max: 3.6 } };
    supply.vdd.forEach(id => pads.push({ id, name: 'VDD', net: '+3V3', ...power }));
    supply.ground.forEach(id => pads.push({ id, name: 'VSS', net: 'GND', type: 'ground' }));
    supply.analogSupply.forEach(id => pads.push({ id, name: 'VDDA', net: 'VDDA', ...power }));
    supply.analogGround.forEach(id => pads.push({ id, name: 'VSSA', net: 'GND', type: 'ground' }));
    supply.backup.forEach(id => pads.push({ id, name: 'VBAT', net: '+3V3', ...power }));
    supply.core.forEach((id, index) => pads.push({ id, name: `VCAP${index + 1}`, net: `VCAP${index + 1}` }));
    pads.push({ id: supply.reset, name: 'NRST', net: 'NRST' });
    pads.push({ id: supply.boot, name: 'BOOT0', net: 'BOOT0', type: 'input' });
    pads.sort((a, b) => a.id - b.id);
    this.part('U', { ...this.mcu, purpose: 'İşlemci' }, pads);

    supply.vdd.forEach(() => this.capacitor('100nF', '+3V3', 'İşlemci beslemesi'));
    this.capacitor('4.7uF', '+3V3', 'İşlemci beslemesi');
    this.part('L', { ...MAGNETICS.bead, purpose: 'Analog beslemeyi temizler' }, [
      { id: 1, net: '+3V3' },
      { id: 2, net: 'VDDA', type: 'powerOut', voltage: { min: 3.2, max: 3.37 } },
    ]);
    this.capacitor('1uF', 'VDDA', 'Analog besleme');
    this.capacitor('100nF', 'VDDA', 'Analog besleme');
    supply.core.forEach((id, index) => this.capacitor(coreCapacitor, `VCAP${index + 1}`, 'Çekirdek beslemesi'));
    this.capacitor('100nF', 'NRST', 'Açılış sıfırlaması');
    this.resistor('10k', 'BOOT0', 'GND', 'Normal açılış');
    this.button('BOOT0', '+3V3');
    this.mcu.bootLowPins.forEach(pin => this.resistor('10k', `${pin}_BOOT1`, 'GND', 'Normal açılış'));
    this.crystal(crystal.frequency, 'HSE_IN', 'HSE_OUT');
    this.joinUsbLine('USB_CON_DP', 'USB_DP');
    this.joinUsbLine('USB_CON_DM', 'USB_DM');
    this.debugHeader();
  }

  // The STM32 needs no series resistor on USB, so the two names are one net.
  joinUsbLine(connectorNet, controllerNet) {
    this.builder.connect(this.netAnchors.get(connectorNet), this.netAnchors.get(controllerNet));
  }

  button(first, second) {
    const item = {
      name: 'BOOT',
      mpn: 'PTS810 SJM 250 SMTR LFS',
      manufacturer: 'C&K',
      footprint: 'Button_Switch_SMD:SW_SPST_PTS810',
      purpose: 'Basılı tutarak takınca yazılım yükleme açılır',
    };
    this.part('SW', item, [
      { id: 1, net: first },
      { id: 2, net: second },
    ]);
  }

  debugHeader() {
    this.header('Hata ayıklama (SWD)', 'SWD', [
      { name: '3V3', net: '+3V3' },
      { name: 'SWDIO', net: 'SWDIO' },
      { name: 'SWCLK', net: 'SWCLK' },
      { name: 'GND', net: 'GND', type: 'ground' },
    ]);
  }

  // Power, crystal and flash follow "Hardware design with RP2350".
  addRp2350(pads) {
    const io = { type: 'powerIn', voltage: { min: 3, max: 3.6 } };
    const core = { type: 'powerIn', voltage: { min: 1.05, max: 1.15 } };
    [1, 11, 20, 30, 38, 45].forEach(id => pads.push({ id, name: 'IOVDD', net: '+3V3', ...io }));
    [6, 23, 39].forEach(id => pads.push({ id, name: 'DVDD', net: '+1V1', ...core }));
    pads.push(
      { id: 21, name: 'XIN', net: 'XIN' },
      { id: 22, name: 'XOUT', net: 'XOUT' },
      { id: 24, name: 'SWCLK', net: 'SWCLK', type: 'input' },
      { id: 25, name: 'SWDIO', net: 'SWDIO', type: 'bidirectional' },
      { id: 26, name: 'RUN', net: 'RUN', type: 'input' },
      { id: 44, name: 'ADC_AVDD', net: '+3V3', ...io },
      { id: 46, name: 'VREG_AVDD', net: 'VREG_AVDD', ...io },
      { id: 47, name: 'VREG_PGND', net: 'GND', type: 'ground' },
      { id: 48, name: 'VREG_LX', net: 'VREG_LX' },
      { id: 49, name: 'VREG_VIN', net: '+3V3', ...io },
      { id: 50, name: 'VREG_FB', net: '+1V1' },
      { id: 51, name: 'USB_DM', net: 'USB_DM', type: 'bidirectional' },
      { id: 52, name: 'USB_DP', net: 'USB_DP', type: 'bidirectional' },
      { id: 53, name: 'USB_OTP_VDD', net: '+3V3', ...io },
      { id: 54, name: 'QSPI_IOVDD', net: '+3V3', ...io },
      { id: 55, name: 'QSPI_SD3', net: 'QSPI_SD3', type: 'bidirectional' },
      { id: 56, name: 'QSPI_SCLK', net: 'QSPI_SCLK', type: 'output', level: LOGIC },
      { id: 57, name: 'QSPI_SD0', net: 'QSPI_SD0', type: 'bidirectional' },
      { id: 58, name: 'QSPI_SD2', net: 'QSPI_SD2', type: 'bidirectional' },
      { id: 59, name: 'QSPI_SD1', net: 'QSPI_SD1', type: 'bidirectional' },
      { id: 60, name: 'QSPI_SS', net: 'QSPI_SS', type: 'bidirectional' },
      { id: 61, name: 'GND', net: 'GND', type: 'ground' },
    );
    pads.sort((a, b) => a.id - b.id);
    this.part('U', { ...this.mcu, purpose: 'İşlemci' }, pads);
    for (let index = 0; index < 9; index += 1) {
      this.capacitor('100nF', '+3V3', 'İşlemci beslemesi');
    }
    this.capacitor('4.7uF', '+3V3', 'Çekirdek dönüştürücü girişi');
    this.part('L', { ...MAGNETICS.core, purpose: 'Çekirdek bobini. Nokta işaretinin yönü önemli' }, [
      { id: 1, net: 'VREG_LX' },
      { id: 2, net: '+1V1', type: 'powerOut', voltage: { min: 1.08, max: 1.12 } },
    ]);
    this.capacitor('4.7uF', '+1V1', 'Çekirdek beslemesi');
    this.capacitor('100nF', '+1V1', 'Çekirdek beslemesi');
    this.capacitor('100nF', '+1V1', 'Çekirdek beslemesi');
    this.resistor('33', '+3V3', 'VREG_AVDD', 'Dönüştürücü süzgeci', {
      type: 'powerOut',
      voltage: { min: 3.2, max: 3.37 },
    });
    this.capacitor('4.7uF', 'VREG_AVDD', 'Dönüştürücü süzgeci');
    this.crystal(this.mcu.crystal.frequency, 'XIN', 'XTAL');
    this.resistor('1k', 'XOUT', 'XTAL', 'Kristali korur');
    this.resistor('10k', '+3V3', 'RUN', 'Açık tutar');
    this.resistor('27', 'USB_CON_DP', 'USB_DP', 'USB uyumu');
    this.resistor('27', 'USB_CON_DM', 'USB_DM', 'USB uyumu');
    this.flash('Program belleği', {
      cs: 'QSPI_SS',
      do: 'QSPI_SD1',
      wp: 'QSPI_SD2',
      di: 'QSPI_SD0',
      clk: 'QSPI_SCLK',
      hold: 'QSPI_SD3',
      quad: true,
    });
    this.resistor('1k', 'QSPI_SS', 'BOOT_SW', 'BOOT düğmesi');
    this.button('BOOT_SW', 'GND');
    this.debugHeader();
  }

  flash(purpose, nets) {
    const item = {
      name: 'W25Q128JV',
      mpn: 'W25Q128JVSIQ',
      manufacturer: 'Winbond',
      footprint: 'Package_SO:SOIC-8_5.3x5.3mm_P1.27mm',
      purpose,
    };
    const data = nets.quad ? 'bidirectional' : 'triState';
    this.part('U', item, [
      { id: 1, name: 'CS', net: nets.cs, type: 'input', tolerates: 3.6 },
      { id: 2, name: 'DO', net: nets.do, type: data, level: LOGIC, tolerates: 3.6 },
      { id: 3, name: 'WP', net: nets.wp, type: nets.quad ? 'bidirectional' : 'input', tolerates: 3.6 },
      { id: 4, name: 'GND', net: 'GND', type: 'ground' },
      { id: 5, name: 'DI', net: nets.di, type: nets.quad ? 'bidirectional' : 'input', tolerates: 3.6 },
      { id: 6, name: 'CLK', net: nets.clk, type: 'input', tolerates: 3.6 },
      { id: 7, name: 'HOLD', net: nets.hold, type: nets.quad ? 'bidirectional' : 'input', tolerates: 3.6 },
      { id: 8, name: 'VCC', net: '+3V3', type: 'powerIn', voltage: { min: 2.7, max: 3.6 } },
    ]);
    this.capacitor('100nF', '+3V3', purpose);
  }

  addGyro() {
    const imu = IMUS[this.config.imu];
    const { pins } = imu;
    const supply = { net: '+3V3G', type: 'powerIn', voltage: { min: 1.71, max: 3.6 } };
    const pads = [
      { id: pins.miso, name: 'SDO', net: 'GYRO_MISO', type: 'triState', level: LOGIC },
      { id: pins.int, name: 'INT1', net: 'GYRO_INT', type: 'output', level: LOGIC },
      { id: pins.vddio, name: 'VDDIO', ...supply },
      { id: pins.vdd, name: 'VDD', ...supply },
      { id: pins.cs, name: 'CS', net: 'GYRO_CS', type: 'input', tolerates: 3.6 },
      { id: pins.sck, name: 'SCLK', net: 'GYRO_SCK', type: 'input', tolerates: 3.6 },
      { id: pins.mosi, name: 'SDI', net: 'GYRO_MOSI', type: 'input', tolerates: 3.6 },
      ...pins.ground.map(id => ({ id, name: 'GND', net: 'GND', type: 'ground' })),
      ...pins.open.map(id => ({ id, name: 'NC', type: 'noConnect' })),
      ...pins.high.map(id => ({ id, name: 'AUX', net: '+3V3G' })),
    ];
    if (pins.clkin) {
      pads.push({ id: pins.clkin, name: 'FSYNC', net: 'GND', type: 'ground' });
    }
    pads.sort((a, b) => a.id - b.id);
    this.part('U', { ...imu, purpose: 'Jiroskop ve ivmeölçer' }, pads);
    this.capacitor('100nF', '+3V3G', 'Jiroskop beslemesi');
    this.capacitor('2.2uF', '+3V3G', 'Jiroskop beslemesi');
    this.capacitor('10nF', '+3V3G', 'Jiroskop beslemesi');
    this.resistor('10k', '+3V3G', 'GYRO_CS', 'Açılışta jiroskobu sessiz tutar');
  }

  addI2c() {
    this.resistor('2.2k', '+3V3', 'I2C_SCL', 'I²C hattı');
    this.resistor('2.2k', '+3V3', 'I2C_SDA', 'I²C hattı');
    if (!this.config.barometer) {
      return;
    }
    const item = {
      name: 'DPS310',
      mpn: 'DPS310XTSA1',
      manufacturer: 'Infineon',
      footprint: 'Package_LGA:Infineon_PG-VLGA-8-2_2x2.5mm_P0.65mm',
      purpose: 'Barometre: yükseklik',
    };
    const supply = { net: '+3V3', type: 'powerIn', voltage: { min: 1.7, max: 3.6 } };
    this.part('U', item, [
      { id: 1, name: 'GND', net: 'GND', type: 'ground' },
      { id: 2, name: 'CSB', net: '+3V3' },
      { id: 3, name: 'SDA', net: 'I2C_SDA', type: 'openDrain' },
      { id: 4, name: 'SCK', net: 'I2C_SCL', type: 'input', tolerates: 3.6 },
      { id: 5, name: 'SDO', net: 'BARO_ADDRESS' },
      { id: 6, name: 'VDDIO', ...supply },
      { id: 7, name: 'GND', net: 'GND', type: 'ground' },
      { id: 8, name: 'VDD', ...supply },
    ]);
    this.resistor('10k', 'BARO_ADDRESS', 'GND', 'Barometre adresi 0x76');
    this.capacitor('100nF', '+3V3', 'Barometre beslemesi');
  }

  addStorage() {
    const { logging } = this.config;
    if (logging === 'none') {
      return;
    }
    this.resistor('10k', '+3V3', 'STORAGE_CS', 'Açılışta belleği sessiz tutar');
    if (logging === 'flash') {
      this.flash('Uçuş kaydı', {
        cs: 'STORAGE_CS',
        do: 'STORAGE_MISO',
        wp: '+3V3',
        di: 'STORAGE_MOSI',
        clk: 'STORAGE_SCK',
        hold: '+3V3',
      });
      return;
    }
    const item = {
      name: 'microSD',
      mpn: 'DM3AT-SF-PEJM5',
      manufacturer: 'Hirose',
      footprint: 'Connector_Card:microSD_HC_Hirose_DM3AT-SF-PEJM5',
      purpose: 'Uçuş kaydı',
    };
    this.part('J', item, [
      { id: 1, name: 'DAT2', net: 'SD_DAT2' },
      { id: 2, name: 'CS', net: 'STORAGE_CS', type: 'input', tolerates: 3.6 },
      { id: 3, name: 'DI', net: 'STORAGE_MOSI', type: 'input', tolerates: 3.6 },
      { id: 4, name: 'VDD', net: '+3V3', type: 'powerIn', voltage: { min: 2.7, max: 3.6 } },
      { id: 5, name: 'SCLK', net: 'STORAGE_SCK', type: 'input', tolerates: 3.6 },
      { id: 6, name: 'VSS', net: 'GND', type: 'ground' },
      { id: 7, name: 'DO', net: 'STORAGE_MISO', type: 'triState', level: LOGIC },
      { id: 8, name: 'DAT1', net: 'SD_DAT1' },
      { id: 9, name: 'SHIELD', net: 'GND', type: 'ground' },
    ]);
    this.resistor('10k', '+3V3', 'SD_DAT1', 'Kullanılmayan kart hattı');
    this.resistor('10k', '+3V3', 'SD_DAT2', 'Kullanılmayan kart hattı');
    this.resistor('10k', '+3V3', 'STORAGE_MISO', 'Kart takılı değilken hattı tutar');
    this.capacitor('10uF', '+3V3', 'Kart beslemesi');
    this.capacitor('100nF', '+3V3', 'Kart beslemesi');
  }

  addOsd() {
    if (!this.config.osd) {
      return;
    }
    const supply = { net: '+5V', type: 'powerIn', voltage: { min: 3.15, max: 5.25 } };
    const open = (id, name = 'NC') => ({ id, name, type: 'noConnect' });
    const item = {
      name: 'AT7456E',
      mpn: 'AT7456E',
      manufacturer: 'Zhongke Microelectronics',
      footprint: 'Package_SO:TSSOP-28-1EP_4.4x9.7mm_P0.65mm_EP2.85x5.4mm',
      purpose: 'Analog görüntünün üstüne yazı yazar',
    };
    this.part('U', item, [
      open(1),
      open(2),
      { id: 3, name: 'DVDD', ...supply },
      { id: 4, name: 'DGND', net: 'GND', type: 'ground' },
      { id: 5, name: 'CLKIN', net: 'OSD_XIN' },
      { id: 6, name: 'XFB', net: 'OSD_XOUT' },
      open(7, 'CLKOUT'),
      { id: 8, name: 'CS', net: 'OSD_CS', type: 'input' },
      { id: 9, name: 'SDIN', net: 'OSD_MOSI', type: 'input' },
      { id: 10, name: 'SCLK', net: 'OSD_SCK', type: 'input' },
      { id: 11, name: 'SDOUT', net: 'OSD_MISO', type: 'triState', level: 5 },
      open(12, 'LOS'),
      open(13),
      open(14),
      open(15),
      open(16),
      open(17, 'VSYNC'),
      open(18, 'HSYNC'),
      { id: 19, name: 'RESET', net: 'OSD_RESET', type: 'input' },
      { id: 20, name: 'AGND', net: 'GND', type: 'ground' },
      { id: 21, name: 'AVDD', ...supply },
      { id: 22, name: 'VIN', net: 'OSD_VIN', type: 'input' },
      { id: 23, name: 'PGND', net: 'GND', type: 'ground' },
      { id: 24, name: 'PVDD', ...supply },
      { id: 25, name: 'SAG', net: 'OSD_VOUT' },
      { id: 26, name: 'VOUT', net: 'OSD_VOUT', type: 'output' },
      open(27),
      open(28),
      { id: 29, name: 'EP', net: 'GND', type: 'ground' },
    ]);
    this.crystal(27, 'OSD_XIN', 'OSD_XOUT');
    this.resistor('10k', '+5V', 'OSD_RESET', 'Çipi açık tutar');
    this.resistor('10k', '+3V3', 'OSD_CS', 'Açılışta çipi sessiz tutar');
    this.capacitor('100nF', '+5V', 'Yazı çipi beslemesi');
    this.capacitor('100nF', '+5V', 'Yazı çipi beslemesi');
    this.capacitor('100nF', '+5V', 'Yazı çipi beslemesi');
    this.resistor('75', 'VIDEO_IN', 'GND', 'Kamera hattı sonu');
    this.capacitor('100nF', 'VIDEO_IN', 'Kamera hattı', 'OSD_VIN');
    this.resistor('75', 'OSD_VOUT', 'VIDEO_OUT', 'Verici hattı');
    this.header('Kamera ve video vericisi', 'Video', [
      { name: '5V', net: '+5V' },
      { name: 'GND', net: 'GND', type: 'ground' },
      { name: 'CAM', net: 'VIDEO_IN' },
      { name: 'VTX', net: 'VIDEO_OUT' },
    ]);
  }

  addOutputs() {
    this.resistor('1k', 'STATUS_LED', 'LED_ANODE', 'Durum ışığı');
    this.part('D', { ...SEMICONDUCTORS.led, purpose: 'Durum ışığı' }, [
      { id: 1, name: 'K', net: 'GND' },
      { id: 2, name: 'A', net: 'LED_ANODE' },
    ]);
    if (this.config.buzzer) {
      this.resistor('1k', 'BUZZER', 'BUZZER_GATE', 'Buzzer anahtarı');
      this.resistor('10k', 'BUZZER_GATE', 'GND', 'Açılışta buzzer’ı susturur');
      this.part('Q', { ...SEMICONDUCTORS.mosfet, purpose: 'Buzzer anahtarı' }, [
        { id: 1, name: 'G', net: 'BUZZER_GATE' },
        { id: 2, name: 'S', net: 'GND', type: 'ground' },
        { id: 3, name: 'D', net: 'BUZZER_MINUS', type: 'openDrain' },
      ]);
      this.header('Buzzer', 'Buzzer', [
        { name: 'BZ+', net: '+5V' },
        { name: 'BZ-', net: 'BUZZER_MINUS' },
      ]);
    }
    if (this.config.ledStrip) {
      this.resistor('330', 'LED_STRIP', 'LED_DATA', 'LED şerit hattı');
      this.header('LED şerit', 'LED', [
        { name: '5V', net: '+5V' },
        { name: 'DATA', net: 'LED_DATA' },
        { name: 'GND', net: 'GND', type: 'ground' },
      ]);
    }
  }

  addPorts() {
    const uarts = usedUarts(this.pins);
    uarts.forEach((uart, index) => {
      const pads = [
        { name: '5V', net: '+5V' },
        { name: 'GND', net: 'GND', type: 'ground' },
        { name: 'TX', net: `${uart}_TX` },
        { name: 'RX', net: `${uart}_RX` },
      ];
      const hasCompass = index === 1 || uarts.length === 1;
      if (hasCompass) {
        pads.push({ name: 'SCL', net: 'I2C_SCL' }, { name: 'SDA', net: 'I2C_SDA' });
      }
      const use = ['Kumanda alıcısı', 'GPS ve pusula', 'Video'][index] ?? 'Boş seri port';
      this.header(use, uart, pads);
    });
  }
}

/** Names of the serial ports the board uses, in order. */
export function usedUarts(pins) {
  return Object.keys(pins)
    .filter(signal => /^UART\d+_TX$/.test(signal))
    .map(signal => signal.replace('_TX', ''))
    .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)));
}

function signalType(signal) {
  if (/_(MISO|RX|INT|SENSE)$/.test(signal)) {
    return { type: 'input' };
  }
  if (/^(I2C|USB|SWDIO)/.test(signal)) {
    return { type: 'bidirectional', level: LOGIC };
  }
  if (/^(SWCLK|HSE)/.test(signal)) {
    return { type: 'passive' };
  }
  return { type: 'output', level: LOGIC };
}

export function netKind(name) {
  if (name === 'GND') {
    return 'ground';
  }
  if (name === 'VBAT') {
    return 'battery';
  }
  if (/^(\+5V|VSYS|VBUS)$/.test(name)) {
    return 'supply5';
  }
  if (/^(\+3V3G?|\+1V1|VDDA|VREG_AVDD)$/.test(name)) {
    return 'supplyHigh';
  }
  if (/^MOTOR/.test(name)) {
    return 'motorSignal';
  }
  if (/^UART/.test(name)) {
    return 'serial';
  }
  if (/^I2C/.test(name)) {
    return 'i2c';
  }
  if (/^(VIDEO|OSD_V)/.test(name)) {
    return 'video';
  }
  return 'control';
}
