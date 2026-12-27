// Arm strength and first bending frequency. The arm is a cantilever beam with the motor at its end.

import { GRAVITY } from './math.js';

const IMPACT_LOAD_FACTOR = 3; // quasi-static stand-in for hard landings, on full thrust

function rectangle(width, thickness) {
  return {
    area: width * thickness,
    inertiaVertical: (width * thickness ** 3) / 12,
    inertiaSide: (thickness * width ** 3) / 12,
    halfHeight: thickness / 2,
  };
}

function hollowTube(outer, wall) {
  const inner = Math.max(outer - 2 * wall, 0);
  const inertia = (Math.PI * (outer ** 4 - inner ** 4)) / 64;
  return {
    area: (Math.PI * (outer ** 2 - inner ** 2)) / 4,
    inertiaVertical: inertia,
    inertiaSide: inertia,
    halfHeight: outer / 2,
  };
}

// Printed parts have solid walls and a sparse core. Only walls are counted in bending.
function printedRectangle(width, thickness, wall, infill) {
  const outer = rectangle(width, thickness);
  const coreWidth = Math.max(width - 2 * wall, 0);
  const coreThickness = Math.max(thickness - 2 * wall, 0);
  const core = rectangle(coreWidth, coreThickness);
  // Gibson-Ashby: stiffness of a sparse core falls about with the square of the fill
  const coreStiffness = infill ** 2;
  return {
    area: outer.area - core.area * (1 - infill),
    inertiaVertical: outer.inertiaVertical - core.inertiaVertical * (1 - coreStiffness),
    inertiaSide: outer.inertiaSide - core.inertiaSide * (1 - coreStiffness),
    halfHeight: outer.halfHeight,
  };
}

// frame sizes in metres
export function armSection(frame) {
  if (frame.armProfile === 'tube') return hollowTube(frame.armWidth, frame.armWall);
  if (frame.material.layered && frame.infill < 1) {
    return printedRectangle(frame.armWidth, frame.armThickness, frame.printWall, frame.infill);
  }
  return rectangle(frame.armWidth, frame.armThickness);
}

// Strength along the arm after the knock-down of the process.
export function allowableStress(material) {
  return material.bendingStrength * material.processFactor * material.fatigueFactor;
}

export function analyseArm({ frame, armLength, tipMass, thrust, hoverRpm, maximumRpm, blades }) {
  const material = frame.material;
  const section = armSection(frame);
  const stiffness = material.bendingModulus * section.inertiaVertical;
  const sideStiffness = material.bendingModulus * section.inertiaSide;
  const armMass = section.area * armLength * material.density;

  const netForce = Math.max(thrust - tipMass * GRAVITY, 0);
  const moment = netForce * armLength;
  const stress = (moment * section.halfHeight) / section.inertiaVertical;
  const deflection = (netForce * armLength ** 3) / (3 * stiffness);
  const flightSafety = allowableStress(material) / Math.max(stress, 1);
  const crashStress = (IMPACT_LOAD_FACTOR * thrust * armLength * section.halfHeight) / section.inertiaVertical;
  const crashStrength = material.bendingStrength * material.processFactor;

  // Rayleigh estimate: tip mass plus 33/140 of the beam
  const movingMass = tipMass + (33 / 140) * armMass;
  const frequencyOf = (value) => Math.sqrt((3 * value) / (movingMass * armLength ** 3)) / (2 * Math.PI);
  const verticalFrequency = frequencyOf(stiffness);
  const sideFrequency = frequencyOf(sideStiffness);
  const firstFrequency = Math.min(verticalFrequency, sideFrequency);

  const hoverTurn = hoverRpm / 60;
  const topTurn = maximumRpm / 60;
  const resonance = firstFrequency > 0.8 * hoverTurn && firstFrequency < 1.2 * hoverTurn;
  const bladeResonance = firstFrequency > 0.85 * hoverTurn * blades && firstFrequency < 1.15 * hoverTurn * blades;

  return {
    armLength,
    armMass,
    stress,
    deflection,
    deflectionShare: deflection / armLength,
    flightSafety,
    crashSafety: crashStrength / Math.max(crashStress, 1),
    verticalFrequency,
    sideFrequency,
    firstFrequency,
    hoverTurnFrequency: hoverTurn,
    maximumTurnFrequency: topTurn,
    resonance,
    bladeResonance,
    // Below the turn frequency the frame passes a resonance on every throttle change
    crossedInFlight: firstFrequency < topTurn && firstFrequency > 0.5 * hoverTurn,
  };
}
