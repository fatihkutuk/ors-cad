// Motor positions, output order and spin direction.
// Angles run clockwise from the nose, seen from above. x is right, y is forward, both in mm.
// Sources: Betaflight 2026.12 mixer_init.c, ArduPilot 4.7 AP_MotorsMatrix.cpp and AP_MotorsTri.cpp.

const CW = 'CW';
const CCW = 'CCW';

// [angle, level, direction] in Betaflight motor order. Outputs always follow this order,
// so the same wiring works for both firmwares.
const BETAFLIGHT_ORDER = {
  'quad-x': [
    [135, 'top', CW],
    [45, 'top', CCW],
    [225, 'top', CCW],
    [315, 'top', CW],
  ],
  'quad-h': [
    [135, 'top', CW],
    [45, 'top', CCW],
    [225, 'top', CCW],
    [315, 'top', CW],
  ],
  'quad-plus': [
    [180, 'top', CW],
    [90, 'top', CCW],
    [270, 'top', CCW],
    [0, 'top', CW],
  ],
  'hex-x': [
    [150, 'top', CCW],
    [30, 'top', CCW],
    [210, 'top', CW],
    [330, 'top', CW],
    [90, 'top', CW],
    [270, 'top', CCW],
  ],
  'octo-x': [
    [292.5, 'top', CCW],
    [22.5, 'top', CCW],
    [112.5, 'top', CCW],
    [202.5, 'top', CCW],
    [337.5, 'top', CW],
    [67.5, 'top', CW],
    [157.5, 'top', CW],
    [247.5, 'top', CW],
  ],
  x8: [
    [135, 'top', CW],
    [45, 'top', CCW],
    [225, 'top', CCW],
    [315, 'top', CW],
    [135, 'bottom', CCW],
    [45, 'bottom', CW],
    [225, 'bottom', CW],
    [315, 'bottom', CCW],
  ],
  tri: [
    [180, 'top', CCW],
    [60, 'top', CCW],
    [300, 'top', CCW],
  ],
};

// ArduPilot motor number, angle, level and direction.
const ARDUPILOT_MOTORS = {
  'quad-x': [
    [1, 135, 'top', CW],
    [2, 45, 'top', CCW],
    [3, 225, 'top', CCW],
    [4, 315, 'top', CW],
  ],
  'quad-h': [
    [1, 45, 'top', CW],
    [2, 225, 'top', CW],
    [3, 315, 'top', CCW],
    [4, 135, 'top', CCW],
  ],
  'quad-plus': [
    [1, 90, 'top', CCW],
    [2, 270, 'top', CCW],
    [3, 0, 'top', CW],
    [4, 180, 'top', CW],
  ],
  'hex-x': [
    [1, 90, 'top', CW],
    [2, 270, 'top', CCW],
    [3, 330, 'top', CW],
    [4, 150, 'top', CCW],
    [5, 30, 'top', CCW],
    [6, 210, 'top', CW],
  ],
  'octo-x': [
    [1, 22.5, 'top', CW],
    [2, 202.5, 'top', CW],
    [3, 67.5, 'top', CCW],
    [4, 157.5, 'top', CCW],
    [5, 337.5, 'top', CCW],
    [6, 247.5, 'top', CCW],
    [7, 292.5, 'top', CW],
    [8, 112.5, 'top', CW],
  ],
  x8: [
    [1, 45, 'top', CCW],
    [2, 315, 'top', CW],
    [3, 225, 'top', CCW],
    [4, 135, 'top', CW],
    [5, 315, 'bottom', CCW],
    [6, 45, 'bottom', CW],
    [7, 135, 'bottom', CCW],
    [8, 225, 'bottom', CW],
  ],
  tri: [
    [1, 60, 'top', CCW],
    [2, 300, 'top', CCW],
    [4, 180, 'top', CCW],
  ],
};

const FRAMES = {
  'quad-x': { mixer: 'QUADX', frameClass: 1, frameType: 12, label: 'X dört motor' },
  'quad-h': { mixer: 'QUADX', frameClass: 1, frameType: 3, label: 'H dört motor' },
  'quad-plus': { mixer: 'QUADP', frameClass: 1, frameType: 0, label: '+ dört motor' },
  'hex-x': { mixer: 'HEX6X', frameClass: 2, frameType: 1, label: 'X altı motor' },
  'octo-x': { mixer: 'OCTOFLATX', frameClass: 3, frameType: 1, label: 'X sekiz motor' },
  x8: { mixer: 'OCTOX8', frameClass: 4, frameType: 1, label: 'X8 (üst ve alt motor)' },
  tri: { mixer: 'TRI', frameClass: 7, frameType: 0, label: 'Üç motor' },
};

const QUAD_X_REVERSED_TYPE = 18;

export const LAYOUT_TYPES = Object.keys(FRAMES);

const SIDE_NAMES = [
  [0, 'ön'],
  [22.5, 'ön sağ içi'],
  [30, 'sağ ön'],
  [45, 'sağ ön'],
  [60, 'sağ ön'],
  [67.5, 'ön sağ dışı'],
  [90, 'sağ'],
  [112.5, 'arka sağ dışı'],
  [135, 'sağ arka'],
  [150, 'sağ arka'],
  [157.5, 'arka sağ içi'],
  [180, 'arka'],
  [202.5, 'arka sol içi'],
  [210, 'sol arka'],
  [225, 'sol arka'],
  [247.5, 'arka sol dışı'],
  [270, 'sol'],
  [292.5, 'ön sol dışı'],
  [300, 'sol ön'],
  [315, 'sol ön'],
  [330, 'sol ön'],
  [337.5, 'ön sol içi'],
];
const SIDE_NAME_BY_ANGLE = new Map(SIDE_NAMES);

function reverse(direction) {
  return direction === CW ? CCW : CW;
}

/**
 * Returns the motors in output order.
 * number is the ESC and flight controller output; firmwareNumber is the motor number the firmware uses.
 */
export function buildMotorLayout(layout, { firmware = 'betaflight', propsOut = false } = {}) {
  const frame = FRAMES[layout.type];
  if (!frame) {
    throw new Error(`Unknown layout type: ${layout.type}`);
  }
  const radius = layout.wheelbase / 2;
  const canReverse = layout.type === 'quad-x' || firmware === 'betaflight';
  const reversed = propsOut && canReverse;
  const motors = BETAFLIGHT_ORDER[layout.type].map(([angle, level, direction], index) => {
    let firmwareNumber = index + 1;
    let spin = direction;
    if (firmware === 'ardupilot') {
      const match = ARDUPILOT_MOTORS[layout.type].find(motor => motor[1] === angle && motor[2] === level);
      firmwareNumber = match[0];
      spin = match[3];
    }
    const radians = (angle * Math.PI) / 180;
    const levelName = layout.type === 'x8' ? (level === 'top' ? ', üst' : ', alt') : '';
    return {
      number: index + 1,
      firmwareNumber,
      angle,
      level,
      direction: reversed ? reverse(spin) : spin,
      x: Math.round(Math.sin(radians) * radius * 10) / 10,
      y: Math.round(Math.cos(radians) * radius * 10) / 10,
      label: SIDE_NAME_BY_ANGLE.get(angle) + levelName,
    };
  });
  const frameType = reversed && layout.type === 'quad-x' ? QUAD_X_REVERSED_TYPE : frame.frameType;
  return {
    type: layout.type,
    label: frame.label,
    firmware,
    propsOut: reversed,
    mixer: frame.mixer,
    frameClass: frame.frameClass,
    frameType,
    needsServo: layout.type === 'tri',
    motors,
  };
}

/** Shortest distance between two motors on the same level, in mm. */
export function closestMotorDistance(motors) {
  let closest = Infinity;
  for (const first of motors) {
    for (const second of motors) {
      if (first === second || first.level !== second.level) {
        continue;
      }
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      closest = Math.min(closest, distance);
    }
  }
  return closest;
}
