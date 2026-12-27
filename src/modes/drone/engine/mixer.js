// Shares wanted total thrust and body torques among the rotors.

import { cross, invertMatrix, multiplyMatrices, transpose } from './math.js';

// Rows: thrust, roll, pitch, yaw. torqueRatio: rotor torque per newton of thrust, in metres.
function effectiveness(rotors, centreOfGravity, torqueRatio) {
  const rows = [[], [], [], []];
  for (const rotor of rotors) {
    const arm = rotor.position.map((value, axis) => value - centreOfGravity[axis]);
    const moment = cross(arm, rotor.axis);
    rows[0].push(rotor.axis[2]);
    rows[1].push(moment[0] - rotor.spin * torqueRatio * rotor.axis[0]);
    rows[2].push(moment[1] - rotor.spin * torqueRatio * rotor.axis[1]);
    rows[3].push(moment[2] - rotor.spin * torqueRatio * rotor.axis[2]);
  }
  return rows;
}

function pseudoInverse(matrix) {
  // Fewer rotors than controlled directions: no exact answer exists
  if (matrix[0].length < matrix.length) return null;
  const flipped = transpose(matrix);
  const square = invertMatrix(multiplyMatrices(matrix, flipped));
  return square === null ? null : multiplyMatrices(flipped, square);
}

// working: indices of rotors that still turn
export function createMixer(design, torqueRatio, working) {
  const rotors = design.layout.rotors.filter((rotor) => working.includes(rotor.index));
  const isTricopter = design.layout.type === 'tri';
  const matrix = effectiveness(rotors, design.centreOfGravity, torqueRatio);
  // A tricopter steers yaw with a tilting tail motor, not with rotor torque
  let rows = isTricopter ? 3 : 4;
  let inverse = pseudoInverse(matrix.slice(0, rows));
  if (inverse === null && rows === 4) {
    rows = 3;
    inverse = pseudoInverse(matrix.slice(0, rows));
  }
  const count = design.layout.rotors.length;
  const yawControl = rows === 4 || isTricopter;

  // Returns the thrust of each rotor in N, clamped to what it can give.
  function mix(thrust, torque, maximumPerRotor) {
    const result = new Array(count).fill(0);
    if (inverse === null) return result;
    const share = (row, values) => inverse[row][1] * values[0] + inverse[row][2] * values[1];
    const base = rotors.map((_, row) => inverse[row][0] * thrust);
    const lean = rotors.map((_, row) => share(row, torque));
    const turn = rotors.map((_, row) => (rows === 4 ? inverse[row][3] * torque[2] : 0));

    // Roll and pitch keep the drone upright, so they are served first and yaw last
    const leanScale = fitScale(lean, maximumPerRotor);
    const leaning = lean.map((value) => value * leanScale);
    const room = maximumPerRotor - (Math.max(...leaning) - Math.min(...leaning));
    const turnSpan = Math.max(...turn) - Math.min(...turn);
    const turnScale = turnSpan > 0 && turnSpan > room ? Math.max(room, 0) / turnSpan : 1;
    const wanted = leaning.map((value, row) => value + turn[row] * turnScale);
    const highest = Math.max(...wanted.map((value, row) => value + base[row]));
    const lowest = Math.min(...wanted.map((value, row) => value + base[row]));
    let shift = 0;
    if (highest > maximumPerRotor) shift = maximumPerRotor - highest;
    else if (lowest < 0) shift = Math.min(-lowest, maximumPerRotor - highest);
    rotors.forEach((rotor, row) => {
      result[rotor.index] = Math.min(Math.max(base[row] + wanted[row] + shift, 0), maximumPerRotor);
    });
    return result;
  }

  return { mix, yawControl, controllable: inverse !== null };
}

function fitScale(values, limit) {
  const span = Math.max(...values) - Math.min(...values);
  return span > limit ? limit / span : 1;
}
