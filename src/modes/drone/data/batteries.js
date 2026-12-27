// Battery catalogue. capacity mAh, mass g with leads, dischargeRate is the printed continuous C.
// Packs marked 'typical' are size classes: mass from the trend of the weighed packs.

import { estimateBatteryMass } from '../engine/battery.js';
import { SOURCES } from './sources.js';

function battery(
  id,
  name,
  chemistry,
  cells,
  capacity,
  dischargeRate,
  mass,
  sources,
  confidence = 'manufacturer',
  extra = {},
) {
  return { id, kind: 'battery', name, mass, chemistry, cells, capacity, dischargeRate, sources, confidence, ...extra };
}

const LABEL = { lipo: 'LiPo', lihv: 'LiHV', liion: 'Li-ion' };

function typical(chemistry, cells, capacity, dischargeRate, source) {
  const mass = Number(estimateBatteryMass({ chemistry, cells, capacity }).toFixed(1));
  const id = `class-${chemistry}-${cells}s-${capacity}`;
  const name = `${cells}S ${capacity} mAh ${LABEL[chemistry]} sınıfı`;
  return battery(id, name, chemistry, cells, capacity, dischargeRate, mass, [source], 'typical');
}

// Welded packs of 21700 cells: 70 g each, plus about 6 % for nickel, wire and wrap.
function cellPack(series, parallel, cell) {
  const mass = Number((series * parallel * 70 * 1.06).toFixed(0));
  return {
    id: `${cell.id}-${series}s${parallel}p`,
    kind: 'battery',
    name: `${cell.name} ${series}S${parallel}P`,
    mass,
    chemistry: 'liion',
    cells: series,
    parallel,
    capacity: cell.capacity * parallel,
    dischargeRate: Number((cell.maximumCurrent / (cell.capacity / 1000)).toFixed(1)),
    resistance: Number(((series * cell.resistance) / parallel + 0.004).toFixed(4)),
    sources: [SOURCES.molicel],
    confidence: cell.confidence,
  };
}

const P42A = {
  id: 'molicel-p42a',
  name: 'Molicel P42A',
  capacity: 4200,
  maximumCurrent: 45,
  resistance: 0.016,
  confidence: 'manufacturer',
};

export const BATTERIES = [
  // 1S-2S whoops
  battery('betafpv-lava-1s-300', 'BETAFPV 1S 300 mAh LiHV', 'lihv', 1, 300, 75, 8.3, [SOURCES.betaLava], 'typical'),
  battery('betafpv-lava-1s-450', 'BETAFPV LAVA 1S 450 mAh 75C', 'lihv', 1, 450, 75, 12.2, [SOURCES.betaLava]),
  battery('betafpv-lava-1s-550', 'BETAFPV 1S 550 mAh LiHV', 'lihv', 1, 550, 75, 14, [SOURCES.betaLava], 'typical'),
  typical('lihv', 2, 300, 75, SOURCES.betaLava),
  typical('lipo', 2, 450, 75, SOURCES.gensWiki),
  typical('lipo', 2, 650, 75, SOURCES.gensWiki),

  // 3S
  battery('tattu-3s-450', 'Tattu 3S 450 mAh 75C', 'lipo', 3, 450, 75, 45, [SOURCES.gensWiki]),
  typical('lipo', 3, 650, 75, SOURCES.gensWiki),
  typical('lipo', 3, 850, 75, SOURCES.gensWiki),
  battery('gensace-3s-2200', 'Gens Ace 3S 2200 mAh 25C', 'lipo', 3, 2200, 25, 169, [SOURCES.gensWiki]),
  typical('lipo', 3, 5000, 25, SOURCES.gensWiki),

  // 4S
  battery('tattu-4s-450', 'Tattu 4S 450 mAh 75C', 'lipo', 4, 450, 75, 53, [SOURCES.gensWiki]),
  typical('lipo', 4, 650, 75, SOURCES.gensWiki),
  typical('lipo', 4, 850, 75, SOURCES.gensWiki),
  battery('tattu-4s-1050', 'Tattu 4S 1050 mAh 95C', 'lipo', 4, 1050, 95, 119.5, [SOURCES.gensWiki]),
  battery('tattu-4s-1300', 'Tattu 4S 1300 mAh 75C', 'lipo', 4, 1300, 75, 156, [SOURCES.gensWiki]),
  battery('tattu-rline-4s-1550', 'Tattu R-Line V3 4S 1550 mAh 120C', 'lipo', 4, 1550, 120, 176, [SOURCES.gensWiki]),
  typical('lipo', 4, 1800, 75, SOURCES.bauersfeld),
  battery('gensace-4s-2200', 'Gens Ace 4S 2200 mAh', 'lipo', 4, 2200, 45, 223, [SOURCES.gensWiki]),
  typical('lipo', 4, 3300, 35, SOURCES.gensWiki),
  battery('gensace-4s-4000', 'Gens Ace 4S 4000 mAh', 'lipo', 4, 4000, 35, 381, [SOURCES.gensWiki]),
  typical('lipo', 4, 5000, 25, SOURCES.gensWiki),
  typical('lipo', 4, 8000, 25, SOURCES.gensWiki),
  typical('lihv', 4, 5000, 15, SOURCES.bauersfeld),

  // 5S-6S
  battery('tattu-5s-1800', 'Tattu 5S 1800 mAh', 'lipo', 5, 1800, 75, 237, [SOURCES.gensWiki]),
  typical('lipo', 6, 650, 75, SOURCES.rline),
  typical('lipo', 6, 850, 75, SOURCES.rline),
  typical('lipo', 6, 1100, 100, SOURCES.rline),
  battery('tattu-rline-6s-1300', 'Tattu R-Line V3 6S 1300 mAh 120C', 'lipo', 6, 1300, 120, 208, [SOURCES.rline]),
  typical('lipo', 6, 1550, 100, SOURCES.rline),
  typical('lipo', 6, 1800, 75, SOURCES.rline),
  typical('lipo', 6, 2200, 75, SOURCES.rline),
  battery('gensace-6s-3300', 'Gens Ace 6S 3300 mAh', 'lipo', 6, 3300, 45, 485, [SOURCES.gensWiki]),
  typical('lipo', 6, 4500, 45, SOURCES.gensWiki),
  typical('lipo', 6, 6000, 35, SOURCES.gensWiki),
  typical('lipo', 6, 8000, 25, SOURCES.grepow),
  battery('tattu-6s-10000', 'Tattu 6S 10000 mAh 25C', 'lipo', 6, 10000, 25, 1442, [SOURCES.gensWiki]),
  battery('tattu-6s-16000', 'Tattu 6S 16000 mAh 15C', 'lipo', 6, 16000, 15, 2040, [SOURCES.grepow]),
  battery('tattu-hv-6s-23000', 'Tattu Plus HV 6S 23000 mAh', 'lihv', 6, 23000, 15, 2470, [SOURCES.grepow]),
  battery('tattu-hv-6s-25000', 'Tattu Plus HV 6S 25000 mAh', 'lihv', 6, 25000, 15, 2577, [SOURCES.grepow]),

  // 12S lifters
  typical('lipo', 12, 5000, 25, SOURCES.grepow),
  typical('lipo', 12, 10000, 25, SOURCES.grepow),
  typical('lipo', 12, 16000, 15, SOURCES.grepow),
  typical('lipo', 12, 22000, 15, SOURCES.grepow),

  // Li-ion for range
  cellPack(3, 1, P42A),
  cellPack(4, 1, P42A),
  cellPack(4, 2, P42A),
  cellPack(6, 1, P42A),
  cellPack(6, 2, P42A),
  cellPack(6, 3, P42A),
  battery(
    'dogcom-6s1p-5000',
    'DOGCOM 6S1P 5000 mAh Li-ion',
    'liion',
    6,
    5000,
    9,
    445,
    [SOURCES.dogcom],
    'manufacturer',
    { parallel: 1, resistance: 0.13 },
  ),
  cellPack(12, 2, P42A),
  cellPack(12, 4, P42A),
];
