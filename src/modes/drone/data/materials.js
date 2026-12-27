// Frame materials and the ways to make them.
// Modulus and strength are in Pa for bending along the arm, density in kg/m^3.

import { SOURCES } from './sources.js';

function material(id, name, values, sources, confidence, note = '') {
  return { id, kind: 'material', name, mass: 0, ...values, sources, confidence, note };
}

export const MATERIALS = [
  material(
    'pla',
    'PLA',
    {
      density: 1240,
      bendingModulus: 2.3e9,
      bendingStrength: 51e6,
      layerStrength: 17e6,
      serviceTemperature: 55,
      processes: ['fdm'],
    },
    [SOURCES.prusaPla],
    'manufacturer',
    'Sıcakta yumuşar; yaz güneşinde ve motor dibinde kullanma.',
  ),
  material(
    'petg',
    'PETG',
    {
      density: 1270,
      bendingModulus: 1.5e9,
      bendingStrength: 47e6,
      layerStrength: 18e6,
      serviceTemperature: 68,
      processes: ['fdm'],
    },
    [SOURCES.prusaPetg],
    'manufacturer',
    'Darbeye dayanır ama esnektir.',
  ),
  material(
    'asa',
    'ASA',
    {
      density: 1070,
      bendingModulus: 1.6e9,
      bendingStrength: 42e6,
      layerStrength: 11e6,
      serviceTemperature: 93,
      processes: ['fdm'],
    },
    [SOURCES.prusaAsa],
    'manufacturer',
    'Güneşe ve sıcağa dayanır.',
  ),
  material(
    'abs',
    'ABS',
    {
      density: 1060,
      bendingModulus: 2.0e9,
      bendingStrength: 40e6,
      layerStrength: 12e6,
      serviceTemperature: 90,
      processes: ['fdm', 'injection'],
    },
    [SOURCES.absWiki],
    'typical',
    'Genel ABS değeridir; marka veri sayfası daha doğrudur.',
  ),
  material(
    'pc',
    'PC karışımı',
    {
      density: 1220,
      bendingModulus: 1.9e9,
      bendingStrength: 63e6,
      layerStrength: 21e6,
      serviceTemperature: 110,
      processes: ['fdm', 'injection'],
    },
    [SOURCES.prusaPc],
    'manufacturer',
    'Tok ve sıcağa dayanıklı.',
  ),
  material(
    'pa-cf',
    'PA6-CF (karbon katkılı naylon)',
    {
      density: 1090,
      bendingModulus: 3.56e9,
      bendingStrength: 95e6,
      layerStrength: 50e6,
      serviceTemperature: 120,
      processes: ['fdm'],
    },
    [SOURCES.bambuPa],
    'manufacturer',
    'Nem almış haldeki sertlik kullanılır; kurusu daha serttir.',
  ),
  material(
    'pa12',
    'PA12',
    {
      density: 930,
      bendingModulus: 1.65e9,
      bendingStrength: 48e6,
      layerStrength: 42e6,
      serviceTemperature: 100,
      processes: ['sls'],
    },
    [SOURCES.eosPa],
    'manufacturer',
    'Her yönde yakın dayanım verir.',
  ),
  material(
    'pa6-gf30',
    'PA6-GF30 (cam elyaflı naylon)',
    {
      density: 1360,
      bendingModulus: 6.2e9,
      bendingStrength: 115e6,
      layerStrength: 60e6,
      serviceTemperature: 130,
      processes: ['injection'],
    },
    [SOURCES.ultramid],
    'manufacturer',
    'Nem almış haldeki değerlerdir. Birleşme izleri dayanımı düşürür.',
  ),
  material(
    'carbon-plate',
    'Karbon fiber plaka',
    {
      density: 1550,
      bendingModulus: 55e9,
      bendingStrength: 450e6,
      layerStrength: 40e6,
      serviceTemperature: 100,
      processes: ['cnc'],
    },
    [SOURCES.dragonPlate],
    'typical',
    '0/90 dokuma plaka. Kaynaktaki 70 GPa ve 600 MPa, ±45 katlar için düşürüldü.',
  ),
  material(
    'carbon-tube',
    'Karbon fiber boru',
    {
      density: 1550,
      bendingModulus: 70e9,
      bendingStrength: 450e6,
      layerStrength: 40e6,
      serviceTemperature: 100,
      processes: ['tube'],
    },
    [SOURCES.dragonPlate],
    'typical',
    'Uzun kollu büyük gövdeler için.',
  ),
];

export const PROCESSES = [
  {
    id: 'fdm',
    kind: 'process',
    name: 'Filamentle 3B baskı (FDM)',
    mass: 0,
    layered: true,
    confidence: 'typical',
    strengthFactor: 0.7,
    fatigueFactor: 0.35,
    minimumWall: 1.2,
    bestQuantity: [1, 20],
    sources: [SOURCES.prusaPla],
    advice: 'Kolu yatık bas: katmanlar kol boyunca uzansın.',
  },
  {
    id: 'sls',
    kind: 'process',
    name: 'Tozdan lazerle baskı (SLS)',
    mass: 0,
    layered: false,
    confidence: 'typical',
    strengthFactor: 0.85,
    fatigueFactor: 0.4,
    minimumWall: 0.8,
    bestQuantity: [1, 200],
    sources: [SOURCES.eosPa],
    advice: 'Baskı servisine yaptırılır, destek istemez.',
  },
  {
    id: 'injection',
    kind: 'process',
    name: 'Plastik enjeksiyon',
    mass: 0,
    layered: false,
    confidence: 'typical',
    strengthFactor: 0.8,
    fatigueFactor: 0.4,
    minimumWall: 1.0,
    bestQuantity: [500, 1000000],
    sources: [SOURCES.eosPa],
    advice: 'Kalıp pahalıdır; yüzlerce adet yapmayacaksan seçme.',
  },
  {
    id: 'cnc',
    kind: 'process',
    name: 'Plakadan CNC kesim',
    mass: 0,
    layered: false,
    confidence: 'typical',
    strengthFactor: 0.8,
    fatigueFactor: 0.5,
    minimumWall: 1.5,
    bestQuantity: [1, 5000],
    sources: [SOURCES.dragonPlate],
    advice: 'Kenarları zımparala; tozunu soluma. Karbon elektrik iletir.',
  },
  {
    id: 'tube',
    kind: 'process',
    name: 'Hazır boru kesimi',
    mass: 0,
    layered: false,
    confidence: 'typical',
    strengthFactor: 0.7,
    fatigueFactor: 0.5,
    minimumWall: 1.0,
    bestQuantity: [1, 1000],
    sources: [SOURCES.dragonPlate],
    advice: 'Ucu sıkarken içine dolgu koy, yoksa boru ezilir.',
  },
];

// frame.buildDirection 'upright' means the layers lie across the arm, the weakest way to print it.
export function resolveMaterial(materialId = 'carbon-plate', processId = null, buildDirection = 'flat') {
  const chosen = MATERIALS.find(item => item.id === materialId);
  if (!chosen) throw new Error(`Malzeme bulunamadı: ${materialId}`);
  const wanted = processId ?? chosen.processes[0];
  const process = PROCESSES.find(item => item.id === wanted);
  if (!process) throw new Error(`Üretim yöntemi bulunamadı: ${wanted}`);
  const upright = process.layered && buildDirection === 'upright';
  return {
    ...chosen,
    process,
    processFits: chosen.processes.includes(process.id),
    layered: process.layered,
    processFactor: process.strengthFactor,
    fatigueFactor: process.fatigueFactor,
    bendingStrength: upright ? chosen.layerStrength : chosen.bendingStrength,
  };
}
