// Shopping list of the whole drone. No shop links and no prices: both go out of date.
import { CONNECTORS, WIRES } from './catalogue/power-parts.js';
import { CONSUMABLES, TOOLS } from './catalogue/accessories.js';
import { propellerDiameterMm } from './resolve.js';

export const BOM_CATEGORIES = {
  drone: 'Drone parçaları',
  wiring: 'Kablo ve fiş',
  control: 'Kumanda ve görüntü',
  made: 'Yapılacak parçalar',
  consumable: 'Sarf malzemesi',
  tool: 'Aletler',
};

const MADE_HOW = {
  fdm: '3B yazıcıda basılır.',
  sls: 'Baskı servisine yaptırılır.',
  injection: 'Kalıpta basılır.',
  cnc: 'CNC ile kestirilir.',
  tube: 'Hazır borudan kesilir.',
};
const WIRE_SLACK = 1.3;
const SHORTEST_PURCHASE_MM = 500;
const MM_PER_INCH = 25.4;
const SPARE_PROPELLER_SETS = 2;

// Turkish decimal comma for texts.
function decimal(value, digits = 1) {
  return String(Math.round(value * 10 ** digits) / 10 ** digits).replace('.', ',');
}

function range(min, max) {
  return min === max ? `${max}S` : `${min}–${max}S`;
}

/**
 * options: { madeParts: [{ name, count, material, process, mass }] }
 * Returns rows: { id, category, name, count, unit, why, spec, search, refs, mass, estimated }.
 * mass is the mass of one piece in grams, or null when it does not fly or is unknown.
 */
export function buildBom(wiring, { madeParts = [] } = {}) {
  const rows = [];
  const add = row => rows.push({ unit: 'adet', refs: [], mass: null, ...row });
  addDroneParts(wiring, add);
  addWires(wiring, add);
  addControlParts(wiring, add);
  for (const part of madeParts) {
    add({
      id: `made-${rows.length}`,
      category: 'made',
      name: part.name,
      count: part.count ?? 1,
      why: MADE_HOW[part.process ?? 'fdm'],
      spec: part.material ? `Malzeme: ${part.material}` : '',
      search: '',
      mass: part.mass ?? null,
    });
  }
  addShared(wiring, add);
  return rows;
}

function refsOf(wiring, kind) {
  return wiring.components.filter(component => component.kind === kind).map(component => component.ref);
}

function addDroneParts(wiring, add) {
  const { parts, layout } = wiring;
  const { motor, propeller, battery, flightController, esc } = parts;
  const motorCount = layout.motors.length;
  if (motor) {
    const holes = motor.mount ? `, delik aralığı ${motor.mount.map(value => decimal(value)).join(' × ')} mm` : '';
    add({
      id: 'motor',
      category: 'drone',
      name: motor.name,
      count: motorCount,
      why: `Drone ${motorCount} motorla uçar. Bir de yedek almak iyi olur.`,
      spec: `${motor.kv} KV, en çok ${motor.maxCells}S, en az ${decimal(motor.maxCurrent)} A${holes}`,
      search: `fırçasız drone motoru ${motor.kv}KV`,
      refs: refsOf(wiring, 'motor'),
      mass: motor.mass ?? null,
    });
  }
  if (propeller) {
    addPropellers(wiring, propeller, add);
  }
  if (esc && !parts.usesBuiltInEsc) {
    const refs = refsOf(wiring, 'esc');
    const isFourInOne = esc.type === '4in1';
    add({
      id: 'esc',
      category: 'drone',
      name: esc.name,
      count: refs.length,
      why: 'Pilin gücünü motorlara dağıtır, hızlarını ayarlar.',
      spec: `${isFourInOne ? '4’ü bir arada' : 'Tekli'}, ${range(esc.minCells, esc.maxCells)}, sürekli ${decimal(esc.continuousCurrent)} A`,
      search: `${isFourInOne ? '4in1 ESC' : 'ESC'} ${Math.round(esc.continuousCurrent)}A ${esc.maxCells}S`,
      refs,
      mass: esc.mass ?? null,
    });
  }
  if (flightController) {
    add({
      id: 'flight-controller',
      category: 'drone',
      name: flightController.name,
      count: 1,
      why: parts.usesBuiltInEsc
        ? 'Drone’un beyni. ESC de bu kartın üstünde.'
        : 'Drone’un beyni. Dengeyi bu kart sağlar.',
      spec: `${flightController.mcu ?? 'Kart'}, delik aralığı ${flightController.mount ? decimal(flightController.mount[0]) : '?'} mm, ${flightController.uarts.length} seri port`,
      search: flightController.custom ? 'uçuş kontrol kartı F405' : flightController.name,
      refs: ['FC'],
      mass: flightController.mass ?? null,
    });
  }
  if (battery) {
    add({
      id: 'battery',
      category: 'drone',
      name: battery.name,
      count: 1,
      why: 'Enerji kaynağı. İkinci pil uçuş süreni iki katına çıkarır.',
      spec: `${battery.cells}S ${battery.capacity} mAh, en az ${battery.dischargeC}C, ${battery.connector ?? wiring.parts.connector?.name} fişli`,
      search: `${battery.cells}S ${battery.capacity}mAh ${battery.chemistry ?? 'LiPo'} pil ${battery.dischargeC}C`,
      refs: ['BAT'],
      mass: battery.mass ?? null,
    });
  }
  if (wiring.capacitor) {
    const { capacitance, voltage } = wiring.capacitor;
    add({
      id: 'capacitor',
      category: 'drone',
      name: wiring.capacitor.name,
      count: 1,
      why: 'Motorların yaptığı voltaj sıçramasını yutar, kartları korur.',
      spec: `${capacitance} µF, en az ${voltage} V, düşük ESR`,
      search: `${capacitance}uF ${voltage}V low esr kondansatör`,
      refs: ['C1'],
      mass: wiring.capacitor.mass ?? null,
    });
  }
  if (wiring.powerModule) {
    add({
      id: 'power-module',
      category: 'drone',
      name: wiring.powerModule.name,
      count: 1,
      why: 'Uçuş kartını besler, pil voltajını ve akımı ölçer.',
      spec: 'Pilinin hücre sayısını ve akımını taşıyan',
      search: 'drone güç modülü power module',
      refs: refsOf(wiring, 'powerModule'),
      mass: wiring.powerModule.mass ?? null,
    });
  }
  wiring.regulators.forEach((entry, index) => {
    const item = entry.regulator ?? entry.item ?? entry;
    add({
      id: `regulator-${index + 1}`,
      category: 'drone',
      name: item.name,
      count: 1,
      why: 'Uçuş kartının veremediği voltajı üretir.',
      spec: 'Giriş voltajı pilin tam dolu halinden yüksek olmalı',
      search: 'BEC voltaj düşürücü',
      refs: entry.ref ? [entry.ref] : [],
      mass: item.mass ?? null,
    });
  });
}

function addPropellers(wiring, propeller, add) {
  const motorCount = wiring.layout.motors.length;
  const inches = propellerDiameterMm(propeller) / MM_PER_INCH;
  const size = `${decimal(inches)} inç`;
  const directions = { CW: 'saat yönü (CW)', CCW: 'ters yön (CCW)' };
  for (const [direction, label] of Object.entries(directions)) {
    const needed = wiring.layout.motors.filter(motor => motor.direction === direction).length;
    if (needed === 0) {
      continue;
    }
    add({
      id: `propeller-${direction.toLowerCase()}`,
      category: 'drone',
      name: `${propeller.name ?? `${size} pervane`} – ${label}`,
      count: needed * (1 + SPARE_PROPELLER_SETS),
      installed: needed,
      why: `Drone’a ${needed} tane takılır, kalanı yedek. Pervane çok kırılır.`,
      spec: `${size}${propeller.pitchIn ? `, hatve ${decimal(propeller.pitchIn)} inç` : ''}, ${label}, mil deliği motorunla aynı`,
      search: `${decimal(inches)} inç drone pervanesi CW CCW`,
      mass: propeller.mass ?? null,
    });
  }
  if (motorCount % 2 === 1) {
    add({
      id: 'tail-servo',
      category: 'drone',
      name: 'Metal dişli dijital servo',
      count: 1,
      why: 'Arka motoru sağa sola yatırır, drone’u döndürür.',
      spec: 'En az 2 kg·cm, 5 V, 0,10 sn/60° ya da daha hızlı',
      search: 'dijital metal dişli mikro servo',
      refs: ['SV1'],
    });
  }
}

/** Total length by gauge and colour group, with slack for mistakes. */
export function wireTotals(wiring) {
  const totals = new Map();
  for (const wire of wiring.wires) {
    if (wire.internal || wire.supplied || !wire.gauge || !wire.lengthMm) {
      continue;
    }
    const kind = wiring.nets.find(net => net.id === wire.net)?.kind;
    const entry = totals.get(wire.gauge) ?? { gauge: wire.gauge, lengthMm: 0, red: 0, black: 0, other: 0 };
    entry.lengthMm += wire.lengthMm;
    if (['battery', 'supply5', 'supplyHigh'].includes(kind)) {
      entry.red += wire.lengthMm;
    } else if (kind === 'ground') {
      entry.black += wire.lengthMm;
    } else {
      entry.other += wire.lengthMm;
    }
    totals.set(wire.gauge, entry);
  }
  return [...totals.values()].sort((a, b) => a.gauge - b.gauge);
}

function addWires(wiring, add) {
  for (const total of wireTotals(wiring)) {
    const length = Math.max(SHORTEST_PURCHASE_MM, Math.ceil((total.lengthMm * WIRE_SLACK) / 100) * 100);
    const colors = [total.red && 'kırmızı', total.black && 'siyah', total.other && 'başka renk'].filter(Boolean);
    add({
      id: `wire-${total.gauge}`,
      category: 'wiring',
      name: `${total.gauge} AWG silikon kablo`,
      count: decimal(length / 1000),
      quantity: length / 1000,
      unit: 'm',
      why: total.gauge <= 18 ? 'Yüksek akım taşıyan hatlar.' : 'Sinyal ve kart beslemesi.',
      spec: `Silikon kaplı, çok telli. Renk: ${colors.join(', ')}`,
      search: `${total.gauge}AWG silikon kablo`,
    });
  }
  const { connector } = wiring.parts;
  if (connector) {
    const item = CONNECTORS.find(entry => entry.id === connector.id) ?? connector;
    add({
      id: 'battery-plug',
      category: 'wiring',
      name: `${item.name} fiş, erkek`,
      count: 1,
      why: 'Drone tarafına lehimlenir. Pilin fişi dişidir.',
      spec: `Sürekli ${item.continuousCurrent} A. Pilinin fişiyle aynı tür`,
      search: `${item.name.split(' ')[0]} erkek fiş`,
      refs: ['J1'],
      mass: item.mass ? item.mass / 2 : null,
    });
  }
}

function addControlParts(wiring, add) {
  const { parts } = wiring;
  if (parts.receiver) {
    add({
      id: 'receiver',
      category: 'control',
      name: parts.receiver.name,
      count: 1,
      why: 'Kumandanın komutunu drone’da alır.',
      spec: `${parts.receiver.system ?? parts.receiver.protocol}, ${parts.receiver.band ?? ''}`.replace(/, $/, ''),
      search: `${parts.receiver.system ?? ''} alıcı ${parts.receiver.band ?? ''}`.trim(),
      refs: ['RX1'],
      mass: parts.receiver.mass ?? null,
    });
    const system = parts.transmitter?.system ?? parts.receiver.system;
    add({
      id: 'transmitter',
      category: 'control',
      name: parts.transmitter?.name ?? `${system ?? 'Alıcıyla aynı sistemde'} kumanda`,
      count: 1,
      why: 'Elindeki kumanda. USB ile bilgisayara bağlanıp simülatörde de kullanılır.',
      spec: `Sistemi alıcıyla aynı olmalı: ${system ?? parts.receiver.protocol}, ${parts.receiver.band ?? ''}. USB oyun kolu özelliği olsun`,
      search: `${system ?? ''} rc kumanda`.trim(),
      stays: true,
    });
  }
  if (parts.gps) {
    add({
      id: 'gps',
      category: 'control',
      name: parts.gps.name,
      count: 1,
      why: 'Konumu bulur; eve dönüş ve havada durma bununla çalışır.',
      spec: parts.gps.compass ? 'Pusulalı, 5 V' : '5 V, pusulasız',
      search: parts.gps.compass ? 'drone gps pusula M10' : 'drone gps M10',
      refs: ['GPS1'],
      mass: parts.gps.mass ?? null,
    });
  }
  if (parts.video) {
    add({
      id: 'video',
      category: 'control',
      name: parts.video.name,
      count: 1,
      why: 'Kameranın görüntüsünü gözlüğüne yollar.',
      spec: parts.video.digital ? 'Gözlüğünle aynı marka ve sistem' : 'Analog 5,8 GHz, gücü yasal sınıra ayarlanabilen',
      search: parts.video.name,
      refs: ['VTX1'],
      mass: parts.video.mass ?? null,
    });
    add({
      id: 'goggles',
      category: 'control',
      name: parts.video.digital ? 'Aynı sistemden dijital gözlük' : 'Analog 5,8 GHz gözlük ya da ekran',
      count: 1,
      why: 'Görüntüyü bunda izlersin. Gözlükle uçarken yanında drone’a bakan biri olmalı.',
      spec: parts.video.digital ? `${parts.video.name} ile çalıştığı yazılı olsun` : 'DVR kaydı olan, 40+ kanal',
      search: parts.video.digital ? 'dijital fpv gözlük' : 'analog fpv gözlük 5.8ghz',
      stays: true,
    });
  }
  const small = [
    [
      parts.camera,
      'camera',
      'Verici için görüntü çeker.',
      'Analog, 19 mm genişlik, 5 V',
      'fpv kamera analog 19mm',
      'CAM1',
    ],
    [parts.buzzer, 'buzzer', 'Düşen drone’u sesinden bulursun.', '5 V, aktif (kendi öten)', 'drone buzzer 5v', 'BZ1'],
    [parts.leds, 'leds', 'Drone’un yönünü uzaktan görürsün.', 'WS2812, 5 V', 'ws2812 led şerit', 'LED1'],
  ];
  for (const [item, id, why, spec, search, ref] of small) {
    if (item) {
      add({
        id,
        category: 'drone',
        name: item.name,
        count: 1,
        why,
        spec,
        search,
        refs: [ref],
        mass: item.mass ?? null,
      });
    }
  }
}

function addShared(wiring, add) {
  const { flightController, motor } = wiring.parts;
  const screws = motor ? wiring.layout.motors.length * 4 : 0;
  if (screws) {
    add({
      id: 'motor-screws',
      category: 'consumable',
      name: 'Motor vidası',
      count: screws + 4,
      why: 'Her motor 4 vidayla bağlanır. 4 tanesi yedek.',
      spec: 'Çap motorun belgesinde yazar (çoğunda M3 ya da M2). Boy: kol kalınlığı + 3 mm. Uzun vida sargıyı keser',
      search: 'alyan başlı çelik vida M3 M2 seti',
    });
  }
  for (const item of CONSUMABLES) {
    const isStandoff = item.id === 'rubber-standoffs';
    const hole = flightController?.hole;
    const spec = isStandoff && hole ? `${hole >= 3.5 ? 'M3' : 'M2'}, kart deliği ${decimal(hole)} mm` : item.spec;
    add({ ...item, category: 'consumable', spec, count: isStandoff ? 4 : item.count });
  }
  for (const item of TOOLS) {
    add({ ...item, category: 'tool', count: 1, stays: true });
  }
}

/** Mass of the listed electronics that fly, in grams. Rows without a known mass are named. */
export function bomFlyingMass(rows, wiring) {
  let mass = 0;
  const unknown = [];
  for (const row of rows) {
    if (row.stays || ['tool', 'consumable', 'wiring'].includes(row.category)) {
      continue;
    }
    if (row.mass === null || row.mass === undefined) {
      unknown.push(row.name);
      continue;
    }
    mass += row.mass * (row.installed ?? row.count);
  }
  const wires = wiring.wires.reduce((sum, wire) => {
    const isExtra = !wire.internal && !wire.supplied && wire.lengthMm;
    const perMetre = WIRES.find(item => item.gauge === wire.gauge)?.mass ?? 0;
    return sum + (isExtra ? (perMetre * wire.lengthMm) / 1000 : 0);
  }, 0);
  return { mass: Math.round((mass + wires) * 10) / 10, wireMass: Math.round(wires * 10) / 10, unknown };
}

const CSV_COLUMNS = [
  ['Grup', row => BOM_CATEGORIES[row.category]],
  ['Parça', row => row.name],
  ['Adet', row => row.count],
  ['Birim', row => row.unit],
  ['Neden gerekli', row => row.why],
  ['Alırken bak', row => row.spec],
  ['Arama sözü', row => row.search],
  ['Şemadaki adı', row => row.refs.join(' ')],
];

function csvCell(value) {
  let text = String(value ?? '');
  // A leading sign would run as a formula in a spreadsheet.
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Semicolons and a byte order mark, so that a Turkish Excel opens it in columns. */
export function bomToCsv(rows) {
  const lines = [CSV_COLUMNS.map(([title]) => csvCell(title)).join(';')];
  for (const row of rows) {
    lines.push(CSV_COLUMNS.map(([, read]) => csvCell(read(row))).join(';'));
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
