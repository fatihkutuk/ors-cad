// Published masses, batteries and flight times of ready made drones.
// Table III of Bauersfeld & Scaramuzza (arXiv 2109.04741) and the DJI Phantom 3 specification page.
// Their motors and propellers are not published in detail, so class values are used for those.

import { classAero } from '../../src/modes/drone/data/propellers.js';
import { estimateMotor, resolveDesign } from '../../src/modes/drone/engine/index.js';

// name, mass g, propeller radius cm, motors, cells, capacity Ah, drag area cm^2, published minutes
export const READY_DRONES = [
  ['Mavic 2', 910, 11.0, 4, 4, 3.9, 200, 31],
  ['Mavic 3', 900, 11.9, 4, 4, 5.0, 215, 46],
  ['Phantom 3', 1280, 12.0, 4, 4, 4.48, 195, 23],
  ['Matrice 200', 6140, 21.6, 4, 6, 15.3, 1700, 24],
  ['Matrice 600 Pro', 15500, 26.7, 6, 6, 34.2, 1760, 18],
  ['Skydio 2', 780, 8.5, 4, 3, 4.3, 268, 23],
];

const HOVER_TIP_SPEED = 75; // m/s, usual for camera drones
const HOVER_VOLTAGE_SHARE = 0.45;

export function resolveReadyDrone([name, mass, radius, motors, cells, capacity, dragArea]) {
  const diameter = radius * 20; // mm
  const inches = diameter / 25.4;
  const hoverRpm = (HOVER_TIP_SPEED / (radius / 100)) * (30 / Math.PI);
  const kv = Math.round(hoverRpm / (cells * 3.7 * HOVER_VOLTAGE_SHARE));
  const motorMass = Math.max(20, (0.13 * mass) / motors);
  const statorVolume = (motorMass / 0.0254) ** (1 / 0.903);
  // Stator three times as wide as high
  const statorDiameter = Math.cbrt((12 * statorVolume) / Math.PI);
  const motor = estimateMotor({ statorDiameter, statorHeight: statorDiameter / 3, kv, cells, maximumCurrent: 60 });
  const design = {
    version: 1,
    name,
    purpose: 'camera',
    layout: { type: motors === 6 ? 'hex-x' : 'quad-x', wheelbase: diameter * (motors === 6 ? 2.1 : 1.55) },
    frame: {
      material: 'pa6-gf30',
      process: 'injection',
      mass: 10,
      dragArea: dragArea / 1e4,
      armWidth: Math.max(12, diameter * 0.07),
      armThickness: Math.max(10, diameter * 0.05),
    },
    motor,
    propeller: {
      diameter,
      pitch: diameter / 2,
      blades: 2,
      chordRatio: 0.17,
      aero: classAero({ diameterInch: inches, pitchInch: inches / 2, blades: 2, chordRatio: 0.17 }),
    },
    battery: {
      chemistry: 'lihv',
      cells,
      capacity: capacity * 1000,
      mass: (cells * capacity * 3.8) / 0.17,
      dischargeRate: 15,
    },
    payload: [],
    avionicsPower: 6,
  };
  const light = resolveDesign(design);
  design.payload = [{ name: 'Kalan parçalar', mass: mass - light.mass * 1000, position: [0, 0, 0], dragArea: 0 }];
  return resolveDesign(design);
}
