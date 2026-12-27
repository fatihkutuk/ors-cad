// Motor catalogue. mass g, resistance ohm (as printed, cold), currents A, power W,
// idleVoltage V, cells [min, max] in series, propellers [min, max] inches.
// effectiveResistance is the working value read back from the load table of the same product.

import { estimateMotor } from '../engine/motor.js';
import { SOURCES } from './sources.js';

function motor(id, name, kv, mass, electrical, use, sources, confidence = 'manufacturer') {
  const [resistance, idleCurrent, idleVoltage, maximumCurrent, maximumPower, poles, effectiveResistance] = electrical;
  const [cells, propellers, outerDiameter] = use;
  const item = {
    id, kind: 'motor', name, mass, kv, resistance, idleCurrent, idleVoltage, maximumCurrent, maximumPower,
    poles, cells, propellers, sources, confidence,
  };
  if (outerDiameter) item.outerDiameter = outerDiameter;
  if (effectiveResistance) item.effectiveResistance = effectiveResistance;
  return item;
}

function typical(id, statorDiameter, statorHeight, kv, cells, propellers, basis) {
  const estimated = estimateMotor({ statorDiameter, statorHeight, kv, cells });
  return { id, kind: 'motor', ...estimated, propellers, sources: basis, confidence: 'typical' };
}

// Values the product page does not give. They are filled from the class trend and shown as estimates.
const ESTIMATED_FIELDS = {
  'betafpv-1102-18000': ['resistance', 'idleCurrent'],
  'betafpv-1102-22000': ['resistance', 'idleCurrent', 'maximumCurrent', 'maximumPower'],
  'betafpv-1102-14000': ['resistance', 'idleCurrent'],
  'betafpv-1104-7200': ['resistance', 'idleCurrent'],
  'iflight-xing2-1404-3800': ['idleCurrent'],
  'iflight-xing-1504-3100': ['idleCurrent'],
  'iflight-xing-2005-1900': ['idleCurrent'],
  'iflight-xing-2005-2550': ['idleCurrent'],
  'iflight-xinge-2207-1800': ['idleCurrent'],
  'iflight-xinge-2207-2450': ['idleCurrent'],
  'iflight-xinge-2207-2750': ['idleCurrent'],
  'iflight-xing2-2306-1755': ['idleCurrent', 'maximumCurrent', 'maximumPower'],
  'iflight-xing2-2809-1250': ['idleCurrent'],
  'tmotor-f60pro5-1750': ['resistance'],
  'tmotor-f60pro5-1950': ['resistance', 'maximumPower'],
  'tmotor-f40pro4-1950': ['maximumCurrent'],
  'emax-rs3-2207-1800': ['maximumCurrent', 'maximumPower'],
  'emax-rs3-2207-2100': ['maximumCurrent', 'maximumPower'],
  'emax-rs3-2207-2500': ['maximumCurrent', 'maximumPower'],
};

const ITEMS = [
  // Tiny whoops, 31-40 mm propellers
  motor('betafpv-1102-18000', 'BETAFPV 1102 18000KV', 18000, 2.95, [0.07, 0.8, 4, 9.2, 35, 12], [[1, 1], [1.2, 1.7], 13.5], [SOURCES.beta1102], 'typical'),
  motor('betafpv-1102-22000', 'BETAFPV 1102 22000KV', 22000, 2.79, [0.055, 0.9, 4, 9.2, 35, 12], [[1, 1], [1.2, 1.7], 13.5], [SOURCES.beta1102], 'typical'),
  motor('betafpv-1102-14000', 'BETAFPV LAVA 1102 14000KV', 14000, 3.4, [0.11, 0.6, 4, 10.5, 84, 12], [[2, 2], [1.2, 1.7], 13.5], [SOURCES.beta1102], 'typical'),
  motor('betafpv-1104-7200', 'BETAFPV LAVA 1104 7200KV', 7200, 5.3, [0.16, 0.5, 10, 10.2, 122.5, 12], [[3, 3], [1.8, 2.5], 14], [SOURCES.beta1104], 'typical'),
  typical('class-1103-11000', 11, 3, 11000, 2, [1.6, 2.2], [SOURCES.beta1102]),
  typical('class-1106-4500', 11, 6, 4500, 3, [2, 3], [SOURCES.beta1104]),

  // Toothpicks and 3-4 inch
  motor('iflight-xing2-1404-3800', 'iFlight XING2 1404 3800KV', 3800, 9.1, [0.22, 0.5, 10, 15.8, 253, 14], [[3, 4], [3, 4], 18], [SOURCES.xing1404]),
  motor('iflight-xing-1504-3100', 'iFlight XING 1504 3100KV', 3100, 12.3, [0.247, 0.5, 10, 12.4, 207, 14], [[3, 4], [3, 4], 19.5], [SOURCES.xing1504]),
  typical('class-1404-4600', 14, 4, 4600, 4, [2.5, 3.5], [SOURCES.xing1404]),
  typical('class-1507-2800', 15, 7, 2800, 6, [3, 3.5], [SOURCES.xing1504]),
  motor('iflight-xing-2005-1900', 'iFlight XING 2005 1900KV', 1900, 21, [0.1253, 0.6, 10, 19.4, 465, 14], [[5, 6], [4, 5.1], 25], [SOURCES.xing2005]),
  motor('iflight-xing-2005-2550', 'iFlight XING 2005 2550KV', 2550, 21, [0.1308, 0.8, 10, 24.4, 391, 14], [[4, 4], [4, 5.1], 25], [SOURCES.xing2005]),
  motor('tmotor-f2203-1500', 'T-Motor F2203.5 1500KV', 1500, 19.7, [0.235, 0.3, 10, 19.5, 462, 14], [[4, 6], [4, 5.1], 27.5], [SOURCES.f2203]),
  motor('tmotor-f2203-2850', 'T-Motor F2203.5 2850KV', 2850, 19.7, [0.09, 0.75, 10, 31.4, 734, 14, 0.13], [[4, 6], [3, 5.1], 27.5], [SOURCES.f2203]),
  motor('tmotor-f2203-3550', 'T-Motor F2203.5 3550KV', 3550, 19.5, [0.076, 1.29, 10, 26.8, 412, 14, 0.17], [[3, 4], [3, 5.1], 27.5], [SOURCES.f2203]),

  // 5 inch
  motor('tmotor-f60pro5-1750', 'T-Motor F60 Pro V 1750KV', 1750, 34.3, [0.055, 1.0, 10, 40.5, 1003, 14], [[5, 6], [5, 5.5], 28.5], [SOURCES.readymade]),
  motor('tmotor-f60pro5-1950', 'T-Motor F60 Pro V 1950KV', 1950, 33.8, [0.05, 1.2, 10, 52.7, 1100, 14], [[5, 6], [5, 5.5], 28.5], [SOURCES.readymade]),
  motor('tmotor-f40pro4-1950', 'T-Motor F40 Pro IV 1950KV', 1950, 30.8, [0.065, 1.3, 10, 42, 1012, 14], [[5, 6], [5, 5.5], 28.5], [SOURCES.readymade]),
  motor('tmotor-f40pro4-2400', 'T-Motor F40 Pro IV 2400KV', 2400, 30.6, [0.045, 1.6, 10, 42, 666, 14], [[4, 4], [5, 5.5], 28.5], [SOURCES.readymade]),
  motor('iflight-xinge-2207-1800', 'iFlight XING-E Pro 2207 1800KV', 1800, 33.8, [0.0815, 1.0, 10, 35.2, 845, 14], [[5, 6], [5, 5.5], 28], [SOURCES.xinge]),
  motor('iflight-xinge-2207-2450', 'iFlight XING-E Pro 2207 2450KV', 2450, 33.8, [0.0468, 1.5, 10, 42.6, 682, 14], [[4, 4], [5, 5.5], 28], [SOURCES.xinge]),
  motor('iflight-xinge-2207-2750', 'iFlight XING-E Pro 2207 2750KV', 2750, 33.8, [0.041, 1.8, 10, 50, 800, 14], [[4, 4], [5, 5.5], 28], [SOURCES.xinge]),
  motor('iflight-xing2-2306-1755', 'iFlight XING2 2306 1755KV', 1755, 32.5, [0.0764, 1.0, 10, 38, 900, 14], [[5, 6], [5, 5.5], 28.5], [SOURCES.readymade]),
  motor('emax-rs3-2207-1800', 'EMAX RSIII 2207 1800KV', 1800, 29.3, [0.072, 1.1, 10, 38, 850, 14], [[5, 6], [5, 5.5], 28], [SOURCES.emaxRs3]),
  motor('emax-rs3-2207-2100', 'EMAX RSIII 2207 2100KV', 2100, 29.4, [0.054, 1.5, 10, 42, 850, 14], [[4, 6], [5, 5.5], 28], [SOURCES.emaxRs3]),
  motor('emax-rs3-2207-2500', 'EMAX RSIII 2207 2500KV', 2500, 29.4, [0.042, 2.1, 10, 45, 700, 14], [[4, 4], [5, 5.5], 28], [SOURCES.emaxRs3]),
  typical('class-2306-2400', 23, 6, 2400, 4, [5, 6], [SOURCES.bauersfeld]),
  typical('class-2306-1800', 23, 6, 1800, 6, [5, 6], [SOURCES.xinge]),

  // 6-8 inch long range
  typical('class-2806-1300', 28, 6.5, 1300, 6, [7, 8], [SOURCES.readymade]),
  typical('class-2807-1300', 28, 7, 1300, 6, [7, 8], [SOURCES.readymade]),
  typical('class-2807-1700', 28, 7, 1700, 4, [7, 8], [SOURCES.readymade]),
  motor('iflight-xing2-2809-1250', 'iFlight XING2 2809 1250KV', 1250, 60.7, [0.06546, 1.3, 10, 50, 1145, 14], [[4, 6], [7, 9], 35], [SOURCES.readymade]),
  typical('class-2212-920', 22, 12, 920, 4, [8, 10], [SOURCES.nasa]),
  typical('class-3115-900', 31, 15, 900, 6, [9, 10], [SOURCES.readymade]),

  // 10-15 inch camera and long endurance
  motor('tmotor-mn2806-400', 'T-Motor MN2806 400KV', 400, 46, [0.645, 0.2, 18, 9.4, 216, 14, 1.15], [[4, 6], [12, 13], 35], [SOURCES.mn2806]),
  motor('tmotor-mn2806-650', 'T-Motor MN2806 650KV', 650, 46, [0.275, 0.2, 18, 12.3, 187, 14, 0.478], [[3, 4], [11, 13], 35], [SOURCES.mn2806]),
  motor('tmotor-mn3110-470', 'T-Motor MN3110 470KV', 470, 98, [0.135, 0.3, 10, 15, 330, 14, 0.483], [[4, 6], [10, 15], 37.7], [SOURCES.mn3110]),
  motor('tmotor-mn3110-700', 'T-Motor MN3110 700KV', 700, 99, [0.092, 0.3, 10, 21, 466, 14, 0.28], [[3, 4], [10, 12], 37.7], [SOURCES.mn3110]),
  motor('tmotor-mn3110-780', 'T-Motor MN3110 780KV', 780, 100, [0.071, 0.4, 10, 26, 481, 14, 0.22], [[3, 4], [9, 11], 37.7], [SOURCES.mn3110]),
  motor('tmotor-mn3508-380', 'T-Motor MN3508 380KV', 380, 103, [0.205, 0.4, 10, 14, 310, 14, 0.45], [[4, 6], [12, 16], 41.8], [SOURCES.mn3508]),
  motor('tmotor-mn3508-580', 'T-Motor MN3508 580KV', 580, 103, [0.11, 0.4, 10, 18, 400, 14, 0.282], [[4, 4], [12, 14], 41.8], [SOURCES.mn3508]),
  motor('tmotor-mn3508-700', 'T-Motor MN3508 700KV', 700, 104, [0.072, 0.5, 10, 23, 510, 14, 0.2], [[3, 4], [11, 12], 41.8], [SOURCES.mn3508]),
  motor('tmotor-mn4014-330', 'T-Motor MN4014 330KV', 330, 171, [0.085, 1.1, 10, 25, 750, 24, 0.343], [[4, 6], [15, 17], 44.7], [SOURCES.mn4014]),
  motor('tmotor-mn4014-400', 'T-Motor MN4014 400KV', 400, 171, [0.067, 1.3, 10, 30, 900, 24, 0.28], [[4, 6], [15, 17], 44.7], [SOURCES.mn4014]),

  // 15 inch and larger lifters
  motor('tmotor-mn5008-170', 'T-Motor MN5008 170KV', 170, 128, [0.27, 0.4, 22, 15, 720, 28, 0.873], [[12, 12], [17, 18], 55.6], [SOURCES.mn5008]),
  motor('tmotor-mn5008-340', 'T-Motor MN5008 340KV', 340, 135, [0.055, 0.9, 22, 35, 760, 28, 0.139], [[6, 6], [15, 18], 55.6], [SOURCES.mn5008]),
  motor('tmotor-mn5008-400', 'T-Motor MN5008 400KV', 400, 132, [0.05, 1.1, 22, 35, 800, 28, 0.173], [[6, 6], [15, 17], 55.6], [SOURCES.mn5008]),
  motor('tmotor-mn501-240', 'T-Motor MN501-S 240KV', 240, 170, [0.085, 0.9, 18, 25, 1200, 28, 0.223], [[6, 12], [15, 22], 55.6], [SOURCES.mn501]),
  motor('tmotor-4214-380', 'T-Motor 4214 380KV', 380, 211.2, [0.0633, 1.3, 10, 48.7, 1058, 14], [[6, 6], [13, 15], 49.5], [SOURCES.tmotor4214]),
  motor('tmotor-4214-400', 'T-Motor 4214 400KV', 400, 211.2, [0.0633, 1.3, 10, 38.75, 886, 14], [[6, 6], [13, 15], 49.5], [SOURCES.tmotor4214]),
  motor('tmotor-mn605-170', 'T-Motor MN605-S 170KV', 170, 350, [0.065, 1, 20, 35, 1700, 28, 0.272], [[12, 12], [20, 22], 68.8], [SOURCES.mn605]),
  motor('tmotor-u8lite-85', 'T-Motor U8 Lite 85KV', 85, 243, [0.225, 0.5, 18, 19.1, 917, 42, 0.628], [[12, 12], [28, 29], 87.1], [SOURCES.u8lite]),
  motor('tmotor-u8lite-100', 'T-Motor U8 Lite 100KV', 100, 238, [0.17, 0.7, 18, 29.3, 1406, 42, 0.372], [[12, 12], [26, 28], 87.1], [SOURCES.u8lite]),
  motor('tmotor-u8lite-150', 'T-Motor U8 Lite 150KV', 150, 239, [0.085, 1, 18, 29.7, 1272, 42, 0.232], [[6, 12], [22, 28], 87.1], [SOURCES.u8lite]),
  motor('tmotor-u8lite-190', 'T-Motor U8 Lite 190KV', 190, 243, [0.048, 1.3, 18, 43.7, 1049, 42, 0.179], [[6, 6], [26, 28], 87.1], [SOURCES.u8lite]),
];

export const MOTORS = ITEMS.map((item) => ({ ...item, estimatedFields: ESTIMATED_FIELDS[item.id] ?? [] }));
