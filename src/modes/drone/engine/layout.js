// Rotor positions and spin directions of the supported layouts.
// Body axes: x forward, y left, z up. Spin +1 is counter-clockwise seen from above.

import { RAD } from './math.js';

// Angle from the nose, positive toward the left side.
const ARMS = {
  'quad-x': [
    [-135, -1, 'arka sağ'],
    [-45, 1, 'ön sağ'],
    [135, 1, 'arka sol'],
    [45, -1, 'ön sol'],
  ],
  'quad-h': [
    [-135, -1, 'arka sağ'],
    [-45, 1, 'ön sağ'],
    [135, 1, 'arka sol'],
    [45, -1, 'ön sol'],
  ],
  'quad-plus': [
    [180, -1, 'arka'],
    [-90, 1, 'sağ'],
    [90, 1, 'sol'],
    [0, -1, 'ön'],
  ],
  'hex-x': [
    [-150, -1, 'arka sağ'],
    [-30, -1, 'ön sağ'],
    [150, 1, 'arka sol'],
    [30, 1, 'ön sol'],
    [-90, 1, 'sağ'],
    [90, -1, 'sol'],
  ],
  'octo-x': [
    [-22.5, 1, 'ön sağ'],
    [-67.5, -1, 'sağ ön'],
    [-112.5, 1, 'sağ arka'],
    [-157.5, -1, 'arka sağ'],
    [157.5, 1, 'arka sol'],
    [112.5, -1, 'sol arka'],
    [67.5, 1, 'sol ön'],
    [22.5, -1, 'ön sol'],
  ],
  tri: [
    [180, -1, 'arka'],
    [-60, 1, 'ön sağ'],
    [60, -1, 'ön sol'],
  ],
};

export const LAYOUT_TYPES = ['quad-x', 'quad-plus', 'quad-h', 'hex-x', 'octo-x', 'x8', 'tri'];

// Share of the free thrust that a coaxial pair keeps at the same speed: upper 0.90, lower 0.81
// (Lim, McAlister, Johnson, "Hover Performance Correlation for Full-Scale and Model-Scale
// Coaxial Rotors", JAHS 2009). It costs about 26 % more power, close to the 22-27 % loss measured
// on small coaxial pairs (University of Southampton, eprints 401416).
export const COAXIAL_THRUST = { upper: 0.9, lower: 0.81 };

export function rotorCount(type) {
  if (type === 'x8') return 8;
  return ARMS[type].length;
}

export function armCount(type) {
  if (type === 'x8') return 4;
  return ARMS[type].length;
}

// layout: { type, wheelbase mm, armTilt deg?, rotorHeight mm?, coaxialGap mm? }
export function createLayout(layout) {
  const type = LAYOUT_TYPES.includes(layout.type) ? layout.type : 'quad-x';
  const radius = layout.wheelbase / 2000;
  const height = (layout.rotorHeight ?? 15) / 1000;
  const tilt = (layout.armTilt ?? 0) * RAD;
  const arms = type === 'x8' ? ARMS['quad-x'] : ARMS[type];
  const rotors = [];
  arms.forEach(([angle, spin, label], arm) => {
    const x = radius * Math.cos(angle * RAD);
    const y = radius * Math.sin(angle * RAD);
    // Dihedral arms lean the thrust line toward the middle
    const axis = [-Math.sin(tilt) * Math.cos(angle * RAD), -Math.sin(tilt) * Math.sin(angle * RAD), Math.cos(tilt)];
    if (type !== 'x8') {
      rotors.push({
        index: rotors.length,
        arm,
        label,
        spin,
        axis,
        position: [x, y, height],
        thrustFactor: 1,
        coaxial: null,
      });
      return;
    }
    const gap = (layout.coaxialGap ?? 60) / 2000;
    rotors.push({
      index: rotors.length,
      arm,
      label: `${label} üst`,
      spin,
      axis,
      position: [x, y, height + gap],
      thrustFactor: COAXIAL_THRUST.upper,
      coaxial: 'upper',
    });
    rotors.push({
      index: rotors.length,
      arm,
      label: `${label} alt`,
      spin: -spin,
      axis,
      position: [x, y, height - gap],
      thrustFactor: COAXIAL_THRUST.lower,
      coaxial: 'lower',
    });
  });
  return { type, wheelbase: layout.wheelbase, armRadius: radius, armCount: arms.length, rotors };
}

// Smallest free distance between two propeller circles, in metres. Negative means they collide.
export function propellerClearance(layout, propellerDiameter) {
  let smallest = Infinity;
  for (const first of layout.rotors) {
    for (const second of layout.rotors) {
      if (second.index <= first.index || second.arm === first.arm) continue;
      const distance = Math.hypot(first.position[0] - second.position[0], first.position[1] - second.position[1]);
      smallest = Math.min(smallest, distance - propellerDiameter);
    }
  }
  return smallest;
}

// Smallest wheelbase in mm for a propeller, with the usual gap between the tips.
export function wheelbaseForPropeller(type, propellerDiameter, gapShare = 0.08) {
  const unit = createLayout({ type, wheelbase: 1000 });
  const spacing = propellerClearance(unit, 0);
  return (propellerDiameter * (1 + gapShare)) / spacing;
}
