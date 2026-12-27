// Checks a designed circuit board. The pin checks use the microcontroller tables again,
// so a wrong pin is found even when the circuit was changed by hand.
import { indexNetlist, padKey, validateNetlist } from '../netlist.js';
import { pinFunctions } from './mcus.js';
import { CAPACITORS_SMD, HEADER_CONTACT_CURRENT } from './parts.js';

const RAIL_LIMITS = { main33: 1, gyro33: 0.25, buck: 3 };
const LDO_THERMAL_RESISTANCE = 100.8;
const LARGEST_HEAT_RISE = 65;
const BUCK_EFFICIENCY = 0.88;
const CAPACITOR_DERATING = 0.8;
const LOWEST_PACK = 9;
const DIODE_DROP = 0.45;

// Largest current in amps, from data sheets where they give one, otherwise a careful estimate.
const LOADS_33 = { DPS310: 0.002, W25Q128JV: 0.025, microSD: 0.1 };
const LOADS_5 = { AT7456E: 0.1 };

/** Receiver, GPS, buzzer and a short LED strip on the 5 V pads. */
export const DEFAULT_EXTERNAL_CURRENT = 0.8;

export function powerBudget(board, { externalCurrent = DEFAULT_EXTERNAL_CURRENT } = {}) {
  const sum = table => board.netlist.components.reduce((total, component) => total + (table[component.name] ?? 0), 0);
  const logic = board.mcu.current33 / 1000 + sum(LOADS_33);
  const gyro = 0.002;
  const total5 = logic + gyro + sum(LOADS_5) + externalCurrent;
  const inputCurrent = (total5 * 5) / BUCK_EFFICIENCY / LOWEST_PACK;
  const regulatorHeat = (5.1 - DIODE_DROP - 3.3) * logic;
  return {
    estimated: true,
    logic: { current: logic, limit: RAIL_LIMITS.main33 },
    gyro: { current: gyro, limit: RAIL_LIMITS.gyro33 },
    supply5: { current: total5, limit: RAIL_LIMITS.buck },
    inputCurrent,
    regulatorHeat,
    regulatorRise: regulatorHeat * LDO_THERMAL_RESISTANCE,
  };
}

/** Returns findings { id, severity, title, message, fix, refs }. */
export function checkBoard(board, options = {}) {
  const findings = [];
  const report = (id, severity, title, message, fix, refs = []) => {
    findings.push({ id, severity, title, message, fix, refs });
  };
  for (const problem of validateNetlist(board.netlist)) {
    report(`netlist-${problem.rule}`, 'error', 'Devre hatası', problem.message, 'Bağlantıyı düzelt.', problem.refs);
  }
  checkPins(board, report);
  checkBuses(board, report);
  checkDecoupling(board, report);
  checkCapacitorVoltage(board, report);
  checkStart(board, report);
  checkPower(board, options, report);
  checkFit(board, report);
  return findings;
}

function checkPins({ mcu, pins }, report) {
  const usedPins = new Map();
  const channels = new Map();
  const streams = new Map();
  const timers = new Map();
  for (const [signal, entry] of Object.entries(pins)) {
    const { pin, function: name, dma } = entry;
    if (usedPins.has(pin)) {
      report(
        'pin-twice',
        'error',
        'Bacak iki işte',
        `${pin} hem ${usedPins.get(pin)} hem ${signal} için kullanılmış.`,
        'Birini başka bacağa al.',
      );
    }
    usedPins.set(pin, signal);
    const isPlain = name === 'GPIO';
    if (!mcu.pins[pin] || (!isPlain && !pinFunctions(mcu, pin).includes(name))) {
      report(
        'pin-function',
        'error',
        'Bacak bu işi yapamaz',
        `${mcu.name} işlemcisinde ${pin} bacağı ${name} işini yapamaz (${signal}).`,
        'Bu işi yapan bir bacak seç.',
      );
      continue;
    }
    if (mcu.reserved.includes(pin)) {
      report(
        'pin-reserved',
        'error',
        'Bacak ayrılmış',
        `${pin} bacağı ${signal} için uygun değil.`,
        'Başka bacak seç.',
      );
    }
    const needsTimer = /^MOTOR|^LED_STRIP$/.test(signal);
    if (!needsTimer || mcu.usesPio) {
      continue;
    }
    if (!name.startsWith('TIM')) {
      report(
        'motor-timer',
        'error',
        'Zamanlayıcı yok',
        `${signal} için ${pin} bacağında zamanlayıcı çıkışı yok.`,
        'Zamanlayıcısı olan bacak seç.',
      );
      continue;
    }
    if (channels.has(name)) {
      report(
        'timer-channel',
        'error',
        'Zamanlayıcı kanalı iki işte',
        `${name} hem ${channels.get(name)} hem ${signal} için kullanılmış.`,
        'Birini başka kanala al.',
      );
    }
    channels.set(name, signal);
    const timer = name.split('_')[0];
    const use = signal === 'LED_STRIP' ? 'led' : 'motor';
    if (timers.has(timer) && timers.get(timer) !== use) {
      report(
        'timer-shared',
        'error',
        'Zamanlayıcı paylaşılıyor',
        `${timer} hem motor hem LED sürüyor. İkisinin hızı farklıdır.`,
        'LED’i başka zamanlayıcıya al.',
      );
    }
    timers.set(timer, use);
    if (!mcu.timerDma) {
      continue;
    }
    if (!(mcu.timerDma[name] ?? []).includes(dma)) {
      report(
        'dma-invalid',
        'error',
        'DMA yolu yanlış',
        `${name} için ${dma ?? 'boş'} DMA yolu yok. DShot bu yol olmadan çalışmaz.`,
        'Listedeki bir DMA yolunu seç.',
      );
    } else if (streams.has(dma)) {
      report(
        'dma-shared',
        'error',
        'DMA yolu çakışıyor',
        `DMA ${dma} hem ${streams.get(dma)} hem ${signal} için kullanılmış.`,
        'Motorlardan birini başka bacağa al.',
      );
    }
    streams.set(dma, signal);
  }
}

function checkBuses({ pins }, report) {
  const groups = {
    GYRO: ['SCK', 'MISO', 'MOSI'],
    STORAGE: ['SCK', 'MISO', 'MOSI'],
    OSD: ['SCK', 'MISO', 'MOSI'],
    I2C: ['SCL', 'SDA'],
  };
  const owners = new Map();
  for (const [group, lines] of Object.entries(groups)) {
    const entries = lines.map(line => pins[`${group}_${line}`]);
    if (entries.every(entry => !entry)) {
      continue;
    }
    const names = new Set(entries.map(entry => entry?.function.split('_')[0]));
    if (names.size !== 1 || names.has(undefined)) {
      report(
        'bus-split',
        'error',
        'Veri yolu bölünmüş',
        `${group} hatları aynı veri yolunda değil.`,
        'Hatların hepsini tek SPI ya da I²C yolundan seç.',
      );
      continue;
    }
    const [bus] = names;
    if (owners.has(bus)) {
      report(
        'bus-shared',
        'error',
        'Veri yolu iki işte',
        `${bus} hem ${owners.get(bus)} hem ${group} için kullanılmış.`,
        'Birini başka yola al.',
      );
    }
    owners.set(bus, group);
  }
}

function capacitorsOn(board, netId) {
  const { netByPad } = indexNetlist(board.netlist);
  return board.netlist.components.filter(component => {
    if (component.kind !== 'capacitor') {
      return false;
    }
    const nets = component.pads.map(pad => netByPad.get(padKey(component.ref, pad.id))?.id);
    return nets.includes(netId) && nets.includes('GND');
  });
}

function checkDecoupling(board, report) {
  const { netByPad } = indexNetlist(board.netlist);
  const needed = new Map();
  for (const component of board.netlist.components) {
    if (component.kind !== 'ic') {
      continue;
    }
    const supplies = component.pads.filter(pad => pad.type === 'powerIn');
    const isController = component.name === board.mcu.name;
    const nets = new Map();
    for (const pad of supplies) {
      const net = netByPad.get(padKey(component.ref, pad.id));
      // The backup pin sits beside a normal supply pin and shares its capacitor.
      if (net && pad.name !== 'VBAT') {
        nets.set(net.id, (nets.get(net.id) ?? 0) + 1);
      }
    }
    for (const [net, count] of nets) {
      const entry = needed.get(net) ?? { count: 0, refs: [] };
      entry.count += isController ? count : 1;
      entry.refs.push(component.ref);
      needed.set(net, entry);
    }
  }
  for (const [net, { count, refs }] of needed) {
    const found = capacitorsOn(board, net).length;
    if (found < count) {
      report(
        'decoupling',
        'error',
        'Kapasitör eksik',
        `${net} hattında ${count} kapasitör gerekir, ${found} tane var. Eksik olursa işlemci kendiliğinden kapanıp açılabilir.`,
        `${net} ile GND arasına 100 nF ekle.`,
        refs,
      );
    }
  }
}

function checkCapacitorVoltage(board, report) {
  const { pads } = indexNetlist(board.netlist);
  const ratings = new Map(Object.values(CAPACITORS_SMD).map(item => [item.mpn, item.volts]));
  for (const net of board.netlist.nets) {
    const highest = Math.max(0, ...net.nodes.map(node => pads.get(padKey(node.ref, node.pad))?.voltage?.max ?? 0));
    const isSupply = net.nodes.some(node => pads.get(padKey(node.ref, node.pad))?.type === 'powerOut');
    if (!isSupply) {
      continue;
    }
    const source = net.nodes.map(node => pads.get(padKey(node.ref, node.pad))).find(pad => pad.type === 'powerOut');
    const volts = source.voltage?.max ?? highest;
    for (const capacitor of capacitorsOn(board, net.id)) {
      const rating = ratings.get(capacitor.mpn);
      if (rating && volts > rating * CAPACITOR_DERATING) {
        report(
          'capacitor-voltage',
          'error',
          'Kapasitör voltajı düşük',
          `${capacitor.ref} ${rating} V’luk, hatta ${volts.toFixed(1)} V var.`,
          'Voltajı daha yüksek kapasitör seç.',
          [capacitor.ref],
        );
      }
    }
  }
}

function hasPart(board, kind, firstNet, secondNet) {
  const { netByPad } = indexNetlist(board.netlist);
  return board.netlist.components.some(component => {
    if (component.kind !== kind) {
      return false;
    }
    const nets = component.pads.map(pad => netByPad.get(padKey(component.ref, pad.id))?.name);
    return nets.includes(firstNet) && nets.includes(secondNet);
  });
}

function checkStart(board, report) {
  const isStm32 = board.mcu.family === 'stm32';
  if (isStm32 && !hasPart(board, 'resistor', 'BOOT0', 'GND')) {
    report(
      'boot',
      'error',
      'BOOT0 boşta',
      'BOOT0 ucu dirençle toprağa bağlı değil. Kart bazen açılmaz.',
      'BOOT0 ile GND arasına 10 kΩ ekle.',
    );
  }
  if (isStm32 && !hasPart(board, 'capacitor', 'NRST', 'GND')) {
    report(
      'reset',
      'error',
      'Sıfırlama kapasitörü yok',
      'NRST ucunda kapasitör yok. Parazit kartı havada sıfırlayabilir.',
      'NRST ile GND arasına 100 nF ekle.',
    );
  }
  if (!isStm32 && !hasPart(board, 'resistor', '+3V3', 'RUN')) {
    report(
      'reset',
      'error',
      'RUN ucu boşta',
      'RUN ucunda direnç yok. Parazit kartı havada sıfırlayabilir.',
      'RUN ile 3,3 V arasına 10 kΩ ekle.',
    );
  }
  for (const line of ['I2C_SCL', 'I2C_SDA']) {
    if (!hasPart(board, 'resistor', '+3V3', line)) {
      report(
        'i2c-pullup',
        'error',
        'I²C direnci yok',
        `${line} hattında çekme direnci yok. Barometre ve pusula görünmez.`,
        `${line} ile 3,3 V arasına 2,2 kΩ ekle.`,
      );
    }
  }
}

function checkPower(board, options, report) {
  const budget = powerBudget(board, options);
  const amps = value => `${value.toFixed(2).replace('.', ',')} A`;
  if (budget.logic.current > budget.logic.limit * 0.8) {
    report(
      'rail-33',
      'error',
      '3,3 V yetmiyor',
      `3,3 V hattı ${amps(budget.logic.current)} ister, besleme ${amps(budget.logic.limit)} verir.`,
      'Daha güçlü besleme seç.',
    );
  }
  if (budget.supply5.current > budget.supply5.limit * 0.8) {
    report(
      'rail-5',
      'error',
      '5 V yetmiyor',
      `5 V hattı ${amps(budget.supply5.current)} ister, besleme ${amps(budget.supply5.limit)} verir.`,
      'Video vericisi gibi büyük yükleri ayrı beslemeye al.',
    );
  }
  if (budget.inputCurrent > HEADER_CONTACT_CURRENT) {
    report(
      'input-contact',
      'warning',
      'Fiş akımı yüksek',
      `ESC fişindeki pil ucundan ${amps(budget.inputCurrent)} geçer, bir uç ${amps(HEADER_CONTACT_CURRENT)} taşır.`,
      'Pil için ayrı lehim ucu ekle.',
    );
  }
  if (budget.regulatorRise > LARGEST_HEAT_RISE) {
    report(
      'regulator-heat',
      'error',
      '3,3 V beslemesi ısınır',
      `Besleme ortamdan ${Math.round(budget.regulatorRise)} °C fazla ısınır.`,
      'Daha büyük kılıf ya da anahtarlamalı besleme kullan.',
    );
  }
}

function checkFit({ config, mcu }, report) {
  if (config.mount === 20 && mcu.package === 'LQFP-100') {
    report(
      'board-size',
      'warning',
      'Kart sıkışık olur',
      '100 bacaklı işlemci 20 × 20 mm delik aralığına zor sığar.',
      '30,5 mm delik aralığı seç.',
    );
  }
}

/** What an expert has to look at before the board is ordered. */
export const REVIEW_LIST = [
  'Bu yalnız devre şemasıdır. Kart çizimi (yolların yerleşimi) yapılmadı.',
  'Her parçanın bacak numarasını üreticinin güncel belgesiyle karşılaştır.',
  '5 V dönüştürücünün bobin ve kapasitörlerini çipe çok yakın koy.',
  'Jiroskobu titreşimden ve sıcak parçalardan uzağa, vida deliklerine değmeden koy.',
  'Kristallerin kapasitörlerini kart yoluna göre yeniden hesapla.',
  'USB hatlarını 90 Ω diferansiyel çiz.',
  'ESC fişinin sırası markaya göre değişir. Kendi ESC’nin sırasıyla karşılaştır.',
  'AT7456E görüntü çipinin kristal ve çıkış parçalarını kendi belgesinden bak.',
  'microSD yuvasının gövde ve algılama bacaklarını kendi belgesinden bak.',
  'Yazılım için karta özel tanım dosyası gerekir; Betaflight bu kartı hazır tanımaz.',
];
