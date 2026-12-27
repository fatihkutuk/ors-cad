// Propeller catalogue. diameter and pitch in mm, mass in g, chordRatio = chord / radius at 75 % radius.
//
// aero holds our own reduction of the cited points:
//   staticPoints  [rpm, CT, CP] of a UIUC run (two of the published points)
//   benchPoints   [rpm, thrust g, torque N m] of a manufacturer load table
// Coefficients use the propeller convention: T = CT rho n^2 D^4, P = CP rho n^3 D^5.

import { SOURCES } from './sources.js';

const INCH = 25.4;
const REFERENCE_DENSITY = 1.2;
const REFERENCE_VISCOSITY = 1.81e-5;

function reynolds(rpm, diameterInch, chordRatio) {
  const radius = (diameterInch * 0.0254) / 2;
  const tipSpeed = ((rpm * Math.PI) / 30) * radius;
  return (REFERENCE_DENSITY * 0.75 * tipSpeed * chordRatio * radius) / REFERENCE_VISCOSITY;
}

function limit(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

// Zero-thrust advance ratio from pitch, straight line through 12 UIUC wind tunnel runs.
export function zeroThrustAdvanceRatio(pitchToDiameter) {
  return 0.3 + 0.66 * pitchToDiameter;
}

function aeroFromPoints(points, diameterInch, pitchInch, chordRatio, measuredAdvance) {
  const [rpm, ct0, cp0] = points[points.length - 1];
  let ctExponent = 0.05;
  let cpExponent = -0.05;
  if (points.length > 1) {
    const [slowRpm, slowCt, slowCp] = points[0];
    const ratio = Math.log(rpm / slowRpm);
    ctExponent = limit(Math.log(ct0 / slowCt) / ratio, -0.05, 0.25);
    cpExponent = limit(Math.log(cp0 / slowCp) / ratio, -0.25, 0.15);
  }
  return {
    ct0,
    cp0,
    j0: measuredAdvance ?? zeroThrustAdvanceRatio(pitchInch / diameterInch),
    referenceReynolds: Math.round(reynolds(rpm, diameterInch, chordRatio)),
    ctExponent: Number(ctExponent.toFixed(3)),
    cpExponent: Number(cpExponent.toFixed(3)),
  };
}

// Class average when nobody published a measurement. Shape follows the UIUC runs, about 15 % scatter.
export function classAero({ diameterInch, pitchInch, blades, chordRatio }) {
  const pitchRatio = pitchInch / diameterInch;
  const ct0 = 0.113 * (blades / 2) ** 0.75 * (pitchRatio / 0.5) ** 0.5 * (chordRatio / 0.18) ** 0.5;
  const sizeMerit = limit(0.5 + 0.022 * (diameterInch - 3), 0.44, 0.76);
  const merit = sizeMerit * (1 - 0.35 * Math.max(pitchRatio - 0.5, 0));
  const cp0 = (Math.sqrt(2 / Math.PI) * ct0 ** 1.5) / merit;
  const rpm = (120 / ((diameterInch * 0.0254) / 2)) * (30 / Math.PI);
  return aeroFromPoints([[rpm, Number(ct0.toFixed(4)), Number(cp0.toFixed(4))]], diameterInch, pitchInch, chordRatio);
}

// Mass trend of ready made propellers, g. Items with a weighed mass override it.
function trendMass(diameterInch, blades) {
  return Number((0.1 * diameterInch ** 2.1 * (blades / 2)).toFixed(2));
}

function propeller(id, name, size, details) {
  const [diameterInch, pitchInch, blades, chordRatio] = size;
  const {
    points,
    bench,
    advance,
    sources,
    confidence,
    mass,
    limitFactor,
    pair = true,
    folding = false,
    brushed = false,
    note = '',
  } = details;
  let aero;
  if (points) aero = aeroFromPoints(points, diameterInch, pitchInch, chordRatio, advance);
  else if (bench)
    aero = aeroFromPoints(
      bench.map(row => benchCoefficients(row, diameterInch)),
      diameterInch,
      pitchInch,
      chordRatio,
    );
  else aero = classAero({ diameterInch, pitchInch, blades, chordRatio });
  return {
    id,
    kind: 'propeller',
    name,
    mass: mass ?? trendMass(diameterInch, blades),
    massEstimated: mass === undefined,
    diameter: Number((diameterInch * INCH).toFixed(1)),
    pitch: Number((pitchInch * INCH).toFixed(1)),
    diameterInch,
    pitchInch,
    blades,
    chordRatio,
    folding,
    brushed, // fits the thin shaft of brushed motors only
    pairAvailable: pair, // sold in both turning directions, needed on a multirotor
    maximumRpm: limitFactor ? Math.round(limitFactor / diameterInch) : null,
    aero,
    sources,
    confidence,
    note,
  };
}

function benchCoefficients([rpm, thrustGram, torque], diameterInch) {
  const n = rpm / 60;
  const diameter = diameterInch * 0.0254;
  const thrust = (thrustGram / 1000) * 9.80665;
  const ct = thrust / (REFERENCE_DENSITY * n ** 2 * diameter ** 4);
  const cp = (2 * Math.PI * torque) / (REFERENCE_DENSITY * n ** 2 * diameter ** 5);
  return [rpm, Number(ct.toFixed(4)), Number(cp.toFixed(4))];
}

// Speed limits usually quoted for APC series, rpm = value / diameter in inches
const THIN_ELECTRIC_LIMIT = 145000;
const SLOW_FLYER_LIMIT = 65000;
const APC_NOTE = 'Ters dönen eşi "P" ekiyle ayrı satılır; siparişte kontrol et.';

function apcThin(size, chordRatio, points, volume, advance) {
  const [diameterInch, pitchInch] = size;
  return propeller(
    `apc-e-${diameterInch}x${pitchInch}`,
    `APC ${diameterInch}x${pitchInch}E`,
    [diameterInch, pitchInch, 2, chordRatio],
    {
      points,
      advance,
      sources: [volume],
      confidence: 'measured',
      limitFactor: THIN_ELECTRIC_LIMIT,
      note: APC_NOTE,
    },
  );
}

function apcSlow(size, chordRatio, points, advance) {
  const [diameterInch, pitchInch] = size;
  return propeller(
    `apc-sf-${diameterInch}x${pitchInch}`,
    `APC ${diameterInch}x${pitchInch}SF`,
    [diameterInch, pitchInch, 2, chordRatio],
    {
      points,
      advance,
      sources: [SOURCES.uiuc1],
      confidence: 'measured',
      limitFactor: SLOW_FLYER_LIMIT,
      note: APC_NOTE,
    },
  );
}

function camFolding(size, points) {
  const [diameterInch, pitchInch] = size;
  return propeller(
    `aeronaut-cam-${diameterInch}x${pitchInch}`,
    `aero-naut CAM katlanır ${diameterInch}x${pitchInch}`,
    [diameterInch, pitchInch, 2, 0.14],
    {
      points,
      sources: [SOURCES.uiuc3],
      confidence: 'measured',
      pair: false,
      folding: true,
      note: 'Uçak pervanesidir; ters dönen eşi yoktur.',
    },
  );
}

function airplane(id, name, size, points, advance) {
  return propeller(id, name, [...size.slice(0, 2), 2, size[2]], {
    points,
    advance,
    sources: [SOURCES.uiuc],
    confidence: 'measured',
    pair: false,
    note: 'Uçak pervanesidir; ters dönen eşini bulmak zordur.',
  });
}

function tmotor(id, name, size, bench, source) {
  return propeller(id, name, size, { bench, sources: [source], confidence: 'manufacturer' });
}

function typical(id, name, size, source, extra = {}) {
  return propeller(id, name, size, { sources: [source], confidence: 'typical', ...extra });
}

export const PROPELLERS = [
  // Whoops and micro
  typical('class-31mm-3', '31 mm 3 kanat sınıfı', [1.22, 0.9, 3, 0.36], SOURCES.beta1102),
  typical('class-40mm-3', '40 mm 3 kanat (1635 sınıfı)', [1.6, 1.4, 3, 0.34], SOURCES.beta1102, { mass: 0.4 }),
  propeller('crazyflie-47', 'Crazyflie 47 mm', [1.85, 1.1, 2, 0.38], {
    points: [
      [11933, 0.1466, 0.1068],
      [20047, 0.1581, 0.1039],
    ],
    sources: [SOURCES.uiuc2],
    confidence: 'measured',
    brushed: true,
    note: 'Fırçalı mikro drone pervanesi.',
  }),
  typical('class-2x1.9x3', '2 inç 3 kanat sınıfı (2x1.9)', [2, 1.9, 3, 0.3], SOURCES.uiuc),
  typical('class-2.5x2.5x3', '2,5 inç 3 kanat sınıfı (2.5x2.5)', [2.5, 2.5, 3, 0.28], SOURCES.uiuc),
  airplane(
    'gws-2.5x1',
    'GWS 2.5x1',
    [2.5, 1, 0.32],
    [
      [14993, 0.0754, 0.0341],
      [26953, 0.0736, 0.0319],
    ],
  ),
  airplane(
    'gws-3x2',
    'GWS 3x2',
    [3, 2, 0.281],
    [
      [11013, 0.1354, 0.0687],
      [18937, 0.1379, 0.0687],
    ],
  ),

  // 3-4 inch
  typical('class-3x2.5x3', '3 inç 3 kanat sınıfı (3x2.5)', [3, 2.5, 3, 0.25], SOURCES.uiuc),
  typical('class-3.5x2.5x3', '3,5 inç 3 kanat sınıfı (3.5x2.5)', [3.5, 2.5, 3, 0.24], SOURCES.uiuc),
  typical('class-3x1.8x2', '3 inç 2 kanat sınıfı (3x1.8)', [3, 1.8, 2, 0.24], SOURCES.uiuc),
  typical('class-4x2.5x3', '4 inç 3 kanat sınıfı (4x2.5)', [4, 2.5, 3, 0.22], SOURCES.uiuc),
  typical('gemfan-4023', 'Gemfan 4023 (4x2.3, 3 kanat)', [4, 2.3, 3, 0.22], SOURCES.f2203),
  airplane(
    'gws-4x2.5',
    'GWS 4x2.5',
    [4, 2.5, 0.243],
    [
      [7947, 0.1275, 0.0646],
      [13957, 0.1281, 0.059],
    ],
    0.617,
  ),
  airplane(
    'apc-sport-4.2x2',
    'APC Sport 4.2x2',
    [4.2, 2, 0.165],
    [
      [7963, 0.0823, 0.0446],
      [15000, 0.0903, 0.0417],
    ],
  ),

  // 5-6 inch
  typical('gemfan-5125', 'Gemfan 5125 (5.1x2.5, 2 kanat)', [5.1, 2.5, 2, 0.2], SOURCES.f2203),
  typical('gemfan-51466', 'Gemfan 51466 (5.1x4.66, 3 kanat)', [5.1, 4.66, 3, 0.21], SOURCES.readymade, { mass: 4.13 }),
  typical('class-5.1x4.1x3', '5,1 inç 3 kanat sınıfı (5.1x4.1)', [5.1, 4.1, 3, 0.21], SOURCES.uiuc2),
  typical('class-5.1x3.6x3', '5,1 inç 3 kanat sınıfı (5.1x3.6)', [5.1, 3.6, 3, 0.21], SOURCES.uiuc2),
  typical('class-5.1x5x2', '5,1 inç 2 kanat sınıfı (5.1x5)', [5.1, 5, 2, 0.2], SOURCES.bauersfeld),
  airplane(
    'gws-5x3',
    'GWS 5x3',
    [5, 3, 0.197],
    [
      [5410, 0.1113, 0.0473],
      [9477, 0.1125, 0.0447],
    ],
  ),
  airplane(
    'gws-5x4.3',
    'GWS 5x4.3',
    [5, 4.3, 0.21],
    [
      [4500, 0.1493, 0.0775],
      [7897, 0.1493, 0.0743],
    ],
    0.794,
  ),
  typical('class-6x3x2', '6 inç 2 kanat sınıfı (6x3)', [6, 3, 2, 0.18], SOURCES.uiuc),
  typical('class-6x4x3', '6 inç 3 kanat sınıfı (6x4)', [6, 4, 3, 0.2], SOURCES.uiuc),

  // 7-9 inch
  typical('class-7x3.5x2', '7 inç 2 kanat sınıfı (7x3.5)', [7, 3.5, 2, 0.17], SOURCES.uiuc),
  typical('class-7x4x3', '7 inç 3 kanat sınıfı (7x4)', [7, 4, 3, 0.18], SOURCES.uiuc),
  typical('class-8x4.5x3', '8 inç 3 kanat sınıfı (8x4.5)', [8, 4.5, 3, 0.18], SOURCES.uiuc),
  apcSlow([8, 3.8], 0.2, [
    [4861, 0.1025, 0.0437],
    [7015, 0.1143, 0.0481],
  ]),
  apcThin(
    [8, 4],
    0.15,
    [
      [4868, 0.0936, 0.0393],
      [6989, 0.0978, 0.0401],
    ],
    SOURCES.uiuc1,
  ),
  apcSlow(
    [9, 4.7],
    0.199,
    [
      [4687, 0.1176, 0.0482],
      [6768, 0.1199, 0.0483],
    ],
    0.641,
  ),
  apcThin(
    [9, 4.5],
    0.15,
    [
      [4569, 0.0971, 0.0385],
      [6922, 0.1012, 0.0392],
    ],
    SOURCES.uiuc1,
  ),
  airplane(
    'mas-9x5',
    'Master Airscrew 9x5',
    [9, 5, 0.14],
    [
      [4569, 0.0722, 0.0397],
      [6913, 0.0828, 0.0398],
    ],
  ),
  camFolding(
    [9, 4],
    [
      [3933, 0.0826, 0.0337],
      [7447, 0.0876, 0.0306],
    ],
  ),
  typical('class-9450', '9450 sınıfı (Phantom 3 ölçüsü)', [9.45, 5, 2, 0.19], SOURCES.nasa, { mass: 13 }),

  // 10-13 inch
  apcSlow(
    [10, 4.7],
    0.197,
    [
      [4319, 0.1177, 0.0474],
      [6528, 0.1299, 0.0531],
    ],
    0.658,
  ),
  apcThin(
    [10, 5],
    0.128,
    [
      [4446, 0.0956, 0.0368],
      [6708, 0.0994, 0.0379],
    ],
    SOURCES.uiuc1,
    0.678,
  ),
  typical('class-10x5x3', '10 inç 3 kanat sınıfı (10x5)', [10, 5, 3, 0.17], SOURCES.uiuc),
  airplane(
    'graupner-10x6',
    'Graupner Super Nylon 10x6',
    [10, 6, 0.16],
    [
      [4326, 0.1133, 0.0474],
      [6648, 0.1155, 0.0472],
    ],
  ),
  airplane(
    'gws-sf-10x4.7',
    'GWS SF 10x4.7',
    [10, 4.7, 0.206],
    [
      [4122, 0.1313, 0.0552],
      [6298, 0.1374, 0.0577],
    ],
  ),
  airplane(
    'mas-10x5',
    'Master Airscrew 10x5',
    [10, 5, 0.135],
    [
      [4368, 0.0891, 0.0467],
      [6617, 0.1021, 0.0468],
    ],
  ),
  camFolding(
    [10, 5],
    [
      [4027, 0.0929, 0.0324],
      [7440, 0.0958, 0.0322],
    ],
  ),
  apcSlow([11, 4.7], 0.199, [
    [3728, 0.1114, 0.0426],
    [6021, 0.1259, 0.0493],
  ]),
  apcThin(
    [11, 5.5],
    0.121,
    [
      [4043, 0.0861, 0.0312],
      [6473, 0.0903, 0.0323],
    ],
    SOURCES.uiuc1,
  ),
  apcThin(
    [12, 6],
    0.13,
    [
      [3960, 0.0998, 0.0316],
      [7547, 0.1055, 0.0336],
    ],
    SOURCES.uiuc3,
    0.633,
  ),
  camFolding(
    [12, 5],
    [
      [3967, 0.082, 0.027],
      [7453, 0.0846, 0.0261],
    ],
  ),
  tmotor(
    'tmotor-p12x4',
    'T-Motor P12x4',
    [12, 4, 2, 0.14],
    [
      [3755, 344, 0.06],
      [6235, 958, 0.15],
    ],
    SOURCES.mn2806,
  ),
  apcThin(
    [13, 6.5],
    0.13,
    [
      [3960, 0.0976, 0.0308],
      [7467, 0.1033, 0.0327],
    ],
    SOURCES.uiuc3,
  ),
  tmotor('tmotor-p13x4.4', 'T-Motor P13x4.4', [13, 4.4, 2, 0.14], [[5902, 1068, 0.17]], SOURCES.mn2806),
  tmotor('tmotor-c13x10x3', 'T-Motor C13x10x3', [13, 10, 3, 0.16], [[7966, 4414, 1.06]], SOURCES.tmotor4214),

  // 14-20 inch and larger
  apcThin(
    [14, 7],
    0.13,
    [
      [3980, 0.0944, 0.0287],
      [7480, 0.1003, 0.0312],
    ],
    SOURCES.uiuc3,
    0.616,
  ),
  camFolding(
    [14, 6],
    [
      [3973, 0.0752, 0.0227],
      [7473, 0.0784, 0.0222],
    ],
  ),
  tmotor('tmotor-p14x4.8', 'T-Motor P14x4.8', [14, 4.8, 2, 0.14], [[9870, 3891, 0.68]], SOURCES.mn501),
  tmotor(
    'tmotor-p15x5',
    'T-Motor P15x5',
    [15, 5, 2, 0.14],
    [
      [5151, 1409, 0.26],
      [7502, 3027, 0.55],
    ],
    SOURCES.mn5008,
  ),
  tmotor('tmotor-c15x8x3', 'T-Motor C15x8x3', [15, 8, 3, 0.16], [[7538, 5641, 1.34]], SOURCES.tmotor4214),
  apcThin(
    [16, 8],
    0.13,
    [
      [3967, 0.0922, 0.0276],
      [6953, 0.1018, 0.0308],
    ],
    SOURCES.uiuc3,
    0.659,
  ),
  camFolding(
    [16, 6],
    [
      [3507, 0.0659, 0.0184],
      [5953, 0.066, 0.0173],
    ],
  ),
  tmotor(
    'tmotor-p16x5.4',
    'T-Motor P16x5.4',
    [16, 5.4, 2, 0.14],
    [
      [4303, 1259, 0.24],
      [7165, 3591, 0.67],
    ],
    SOURCES.mn5008,
  ),
  tmotor(
    'tmotor-p17x5.8',
    'T-Motor P17x5.8',
    [17, 5.8, 2, 0.14],
    [
      [4511, 1697, 0.34],
      [6482, 3556, 0.69],
    ],
    SOURCES.mn5008,
  ),
  apcThin(
    [18, 8],
    0.12,
    [
      [3460, 0.0882, 0.0256],
      [5947, 0.0947, 0.0272],
    ],
    SOURCES.uiuc3,
    0.62,
  ),
  tmotor(
    'tmotor-p18x6.1',
    'T-Motor P18x6.1',
    [18, 6.1, 2, 0.14],
    [
      [3677, 1541, 0.32],
      [6049, 4215, 0.89],
    ],
    SOURCES.mn5008,
  ),
  apcThin(
    [20, 10],
    0.13,
    [
      [2460, 0.0975, 0.0306],
      [4473, 0.104, 0.0322],
    ],
    SOURCES.uiuc3,
  ),
  tmotor('tmotor-p21x6.3', 'T-Motor P21x6.3', [21, 6.3, 2, 0.13], [[6650, 7651, 1.71]], SOURCES.mn605),
  tmotor(
    'tmotor-p22x6.6',
    'T-Motor P22x6.6',
    [22, 6.6, 2, 0.13],
    [
      [4386, 3736, 0.94],
      [6469, 8626, 2.06],
    ],
    SOURCES.mn605,
  ),
  tmotor(
    'tmotor-g28x9.2',
    'T-Motor G28x9.2',
    [28, 9.2, 2, 0.13],
    [
      [2190, 2957, 0.9],
      [3200, 6352, 1.8],
    ],
    SOURCES.u8lite,
  ),
];
