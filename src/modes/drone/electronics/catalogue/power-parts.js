// Connectors, wires, regulators, power modules and capacitors.
// Currents in A, resistance in ohm per km, areas in mm2.

const WIRE_TABLE = {
  title: 'PowerStream wire gauge table (chassis wiring column)',
  url: 'https://www.powerstream.com/Wire_Size.htm',
  year: 2026,
};
const CONNECTOR_GUIDE = {
  title: 'Unmanned Tech: XT30, XT60, XT90 ratings',
  url: 'https://www.unmannedtechshop.co.uk/blogs/knowledge-base/fpv-drone-battery-connector-guide-xt30-xt60-xt90-ratings',
  year: 2026,
};
const HOLYBRO_RATING = {
  title: 'Holybro: connector and wire rating',
  url: 'https://docs.holybro.com/power-module-and-pdb/power-module/connector-and-wire-rating',
  year: 2026,
};

export const CONNECTORS = [
  {
    id: 'xt30',
    kind: 'connector',
    name: 'XT30',
    mass: 3,
    continuousCurrent: 15,
    burstCurrent: 30,
    maxWire: 16,
    sources: [
      CONNECTOR_GUIDE,
      { title: 'Pimoroni: Amass XT30', url: 'https://shop.pimoroni.com/products/amass-xt30-connector' },
    ],
    confidence: 'typical',
  },
  {
    id: 'xt60',
    kind: 'connector',
    name: 'XT60',
    mass: 8,
    continuousCurrent: 30,
    burstCurrent: 60,
    maxWire: 12,
    sources: [HOLYBRO_RATING],
    confidence: 'manufacturer',
  },
  {
    id: 'xt90',
    kind: 'connector',
    name: 'XT90',
    mass: 17,
    continuousCurrent: 40,
    burstCurrent: 90,
    maxWire: 10,
    note: 'Kaynaklar 40–45 A arasında değişiyor; düşük olan alındı.',
    sources: [CONNECTOR_GUIDE],
    confidence: 'typical',
  },
  {
    id: 'as150',
    kind: 'connector',
    name: 'AS150 (kıvılcım önleyicili)',
    mass: 30,
    continuousCurrent: 75,
    burstCurrent: 150,
    maxWire: 8,
    note: 'Sınıf değeri. Aldığın ürünün verisine bak.',
    sources: [],
    confidence: 'typical',
  },
  {
    id: 'bt20',
    kind: 'connector',
    name: 'BT2.0',
    mass: 1,
    continuousCurrent: 7,
    burstCurrent: 12,
    maxWire: 20,
    note: 'Sınıf değeri. Üretici sayısı doğrulanamadı.',
    sources: [],
    confidence: 'typical',
  },
  {
    id: 'ph20',
    kind: 'connector',
    name: 'JST-PH 2.0',
    mass: 0.6,
    continuousCurrent: 2,
    burstCurrent: 4,
    maxWire: 24,
    sources: [{ title: 'JST PH datasheet', url: 'https://www.mouser.com/datasheet/2/813/ePH-2487508.pdf' }],
    confidence: 'manufacturer',
  },
  {
    id: 'jst-xh',
    kind: 'connector',
    name: 'JST-XH (denge fişi)',
    mass: 1,
    continuousCurrent: 3,
    burstCurrent: 3,
    maxWire: 22,
    sources: [{ title: 'JST XH datasheet', url: 'https://pcb.mit.edu/labs/lab_01_KiCAD/eXH.pdf' }],
    confidence: 'manufacturer',
  },
  {
    id: 'jst-gh',
    kind: 'connector',
    name: 'JST-GH 1.25',
    mass: 0.3,
    continuousCurrent: 1,
    burstCurrent: 1,
    maxWire: 26,
    sources: [
      {
        title: 'JST GH connectors',
        url: 'https://www.mouser.fr/new/jst-connectors/jst-connectors-gh-wire-to-board-connectors',
      },
    ],
    confidence: 'manufacturer',
  },
  {
    id: 'jst-sh',
    kind: 'connector',
    name: 'JST-SH 1.0',
    mass: 0.2,
    continuousCurrent: 1,
    burstCurrent: 1,
    maxWire: 28,
    sources: [
      {
        title: 'JST product guide (GAM)',
        url: 'https://www.gam-gec.com/wp-content/uploads/2024/04/2024-Product-Guide.pdf',
        year: 2024,
      },
    ],
    confidence: 'manufacturer',
  },
  {
    id: 'mr30',
    kind: 'connector',
    name: 'MR30 (motor fişi, 3 uçlu)',
    mass: 4,
    continuousCurrent: 15,
    burstCurrent: 30,
    maxWire: 18,
    sources: [
      {
        title: 'TME: AMASS DC connectors',
        url: 'https://www.tme.com/us/en-us/landing/22484/amass-dc-power-connectors/',
      },
    ],
    confidence: 'typical',
  },
];

// [gauge, area, ohm per km, continuous current]
const WIRE_ROWS = [
  [8, 8.37, 2.06, 73],
  [10, 5.26, 3.28, 55],
  [12, 3.31, 5.21, 41],
  [14, 2.08, 8.28, 32],
  [16, 1.31, 13.2, 22],
  [18, 0.823, 20.9, 16],
  [20, 0.519, 33.3, 11],
  [22, 0.327, 52.9, 7],
  [24, 0.205, 84.2, 3.5],
  [26, 0.128, 134, 2.2],
  [28, 0.08, 213, 1.4],
  [30, 0.0507, 338, 0.86],
];

// Copper heated for 10 s with no cooling, limited to a 100 K rise.
// J = sqrt(density * heat capacity * rise / (resistivity * time))
const COPPER_DENSITY = 8960;
const COPPER_HEAT_CAPACITY = 385;
const HOT_COPPER_RESISTIVITY = 2.1e-8;
const BURST_RISE = 100;
const BURST_SECONDS = 10;
export const BURST_CURRENT_DENSITY =
  Math.sqrt((COPPER_DENSITY * COPPER_HEAT_CAPACITY * BURST_RISE) / (HOT_COPPER_RESISTIVITY * BURST_SECONDS)) / 1e6;

function makeWire([gauge, area, resistance, continuousCurrent]) {
  const copperMass = (area * COPPER_DENSITY) / 1000;
  return {
    id: `awg${gauge}`,
    kind: 'wire',
    name: `${gauge} AWG silikon kablo`,
    gauge,
    area,
    resistance,
    continuousCurrent,
    burstCurrent: Math.round(area * BURST_CURRENT_DENSITY * 10) / 10,
    // Silicone insulation adds about 40 % to the copper mass.
    mass: Math.round(copperMass * 1.4 * 10) / 10,
    massUnit: 'g/m',
    sources: [WIRE_TABLE],
    confidence: 'typical',
  };
}

export const WIRES = WIRE_ROWS.map(makeWire);

export const REGULATORS = [
  {
    id: 'matek-micro-bec-5v',
    kind: 'regulator',
    name: 'Matek Micro BEC 6–30 V → 5 V',
    mass: 1.5,
    voltageMin: 6,
    voltageMax: 30,
    outputs: [5],
    current: 1.5,
    burstCurrent: 2.5,
    sources: [
      {
        title: 'Pyrodrone: Matek Micro BEC 6-30V',
        url: 'https://pyrodrone.com/collections/in-stock-items-only/products/matek-micro-bec-6-30v-to-5v-9v-adj',
      },
    ],
    confidence: 'typical',
  },
  {
    id: 'pololu-d24v25f5',
    kind: 'regulator',
    name: 'Pololu D24V25F5',
    mass: 3,
    voltageMin: 6,
    voltageMax: 38,
    outputs: [5],
    current: 2.5,
    burstCurrent: 2.5,
    sources: [{ title: 'Pololu D24V25F5', url: 'https://www.pololu.com/product/2850' }],
    confidence: 'manufacturer',
  },
  {
    id: 'pololu-d24v50f5',
    kind: 'regulator',
    name: 'Pololu D24V50F5',
    mass: 3,
    voltageMin: 6,
    voltageMax: 38,
    outputs: [5],
    current: 5,
    burstCurrent: 5,
    sources: [{ title: 'Pololu D24V50F5', url: 'https://www.pololu.com/product/2851' }],
    confidence: 'manufacturer',
  },
  {
    id: 'matek-bec12s-pro',
    kind: 'regulator',
    name: 'Matek BEC12S-PRO',
    mass: 15,
    voltageMin: 9,
    voltageMax: 55,
    outputs: [5, 8, 12],
    current: 5,
    burstCurrent: 9,
    note: 'Girişinde ters kutup koruması yok.',
    sources: [
      {
        title: 'Matek BEC12S-PRO manual',
        url: 'https://www.rotorama.com/assets/docs/df0737cc5bd1b2b1a162b5981e68d0cf/47121-1/manual-bec12s-pro-en.pdf',
      },
    ],
    confidence: 'manufacturer',
  },
  {
    id: 'generic-bec-12v-2a',
    kind: 'regulator',
    name: '12 V / 2 A düşürücü BEC (4S–8S)',
    mass: 5,
    voltageMin: 13.5,
    voltageMax: 36,
    outputs: [12],
    current: 2,
    burstCurrent: 2.5,
    note: 'Sınıf değeri; marka değildir.',
    sources: [],
    confidence: 'typical',
  },
  {
    id: 'generic-bec-9v-2a',
    kind: 'regulator',
    name: '9 V / 2 A düşürücü BEC (3S–8S)',
    mass: 5,
    voltageMin: 10,
    voltageMax: 36,
    outputs: [9],
    current: 2,
    burstCurrent: 2.5,
    note: 'Sınıf değeri; marka değildir.',
    sources: [],
    confidence: 'typical',
  },
  {
    id: 'generic-boost-5v-1a',
    kind: 'regulator',
    name: '5 V / 1 A yükseltici (1S–2S)',
    mass: 1,
    voltageMin: 2.5,
    voltageMax: 9,
    outputs: [5],
    current: 1,
    burstCurrent: 1.5,
    note: 'Sınıf değeri; marka değildir.',
    sources: [],
    confidence: 'typical',
  },
];

export const POWER_MODULES = [
  {
    id: 'holybro-pm02-v3',
    kind: 'powerModule',
    name: 'Holybro PM02 V3',
    mass: 20,
    minCells: 2,
    maxCells: 12,
    continuousCurrent: 60,
    burstCurrent: 120,
    output: 5.2,
    outputCurrent: 3,
    sources: [
      { title: 'PX4: Holybro PM02 (V3) Power Module', url: 'https://docs.px4.io/main/en/power_module/holybro_pm02' },
    ],
    confidence: 'manufacturer',
  },
  {
    id: 'generic-power-module-200a',
    kind: 'powerModule',
    name: '200 A güç modülü (14S sınıfı)',
    mass: 60,
    minCells: 3,
    maxCells: 14,
    continuousCurrent: 150,
    burstCurrent: 200,
    output: 5.2,
    outputCurrent: 3,
    note: 'Sınıf değeri; marka değildir.',
    sources: [],
    confidence: 'typical',
  },
];

// Low-ESR electrolytic capacitors for the ESC battery pads.
const CAPACITOR_SOURCE = {
  title: 'UAVModel: battery wiring guide (1000 µF 35 V low ESR, short leads)',
  url: 'https://blog.uavmodel.com/fpv-drone-battery-wiring-guide-awg-selection-xt-connectors-and-ripple-voltage/',
  year: 2026,
};

function makeCapacitor([voltage, capacitance, mass]) {
  return {
    id: `cap-${voltage}v-${capacitance}uf`,
    kind: 'capacitor',
    name: `${capacitance} µF ${voltage} V düşük ESR kondansatör`,
    mass,
    voltage,
    capacitance,
    sources: voltage === 35 ? [CAPACITOR_SOURCE] : [],
    confidence: 'typical',
  };
}

export const CAPACITORS = [
  [16, 220, 0.6],
  [25, 470, 1.4],
  [25, 1000, 2.6],
  [35, 470, 2.2],
  [35, 1000, 4.5],
  [50, 470, 4.2],
  [50, 1000, 8],
  [63, 470, 6],
  [63, 1000, 11],
  [80, 1000, 16],
].map(makeCapacitor);
