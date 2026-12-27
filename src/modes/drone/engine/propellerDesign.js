// Propeller design for a wanted thrust: minimum induced loss (Betz condition) with Prandtl tip loss.
// Method after Larrabee (SAE 790585) and Adkins & Liebeck (J. Propulsion and Power, 1994), written with the
// displacement velocity as unknown so that the static (hover) case works too.

import { STANDARD_AIR } from './atmosphere.js';
import { nacaOutline, sectionCoefficients, sectionZeroLiftAngle } from './airfoil.js';
import { analyseBlade } from './bladeElement.js';
import { bisect, clamp, DEG, interpolate, RAD } from './math.js';
import { resolveMaterial } from '../data/materials.js';

const STATIONS = [0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
const CAMBER_POSITION = 0.4;

function thicknessAt(r) {
  // Thick near the hub for strength, thin at the tip for low drag
  return interpolate(
    [
      [0.15, 0.18],
      [0.3, 0.13],
      [0.6, 0.1],
      [1, 0.08],
    ],
    r,
  );
}

function tipLoss(blades, r, inflowAngle) {
  const f = (blades / 2) * ((1 - r) / (r * Math.max(Math.sin(inflowAngle), 1e-3)));
  return (2 / Math.PI) * Math.acos(Math.min(1, Math.exp(-f)));
}

// Loading of the ideal rotor for one displacement velocity
function idealStation(r, displacement, input) {
  const { omega, radius, speed, blades, air } = input;
  const tangentialFree = omega * r * radius;
  const helix = Math.atan2(speed + displacement, tangentialFree);
  const axialInduced = displacement * Math.cos(helix) ** 2;
  const swirl = displacement * Math.cos(helix) * Math.sin(helix);
  const axial = speed + axialInduced;
  const tangential = tangentialFree - swirl;
  const loss = tipLoss(blades, r, helix);
  const thrustPerLength = 4 * Math.PI * air.density * r * radius * loss * axial * axialInduced;
  return { inflowAngle: Math.atan2(axial, tangential), resultant: Math.hypot(axial, tangential), thrustPerLength };
}

function idealThrust(displacement, input) {
  const count = 40;
  const width = (1 - STATIONS[0]) / count;
  let thrust = 0;
  for (let index = 0; index < count; index += 1) {
    const r = STATIONS[0] + (index + 0.5) * width;
    thrust += idealStation(r, displacement, input).thrustPerLength * width * input.radius;
  }
  return thrust;
}

function angleForLift(lift, reynolds, section) {
  const zero = sectionZeroLiftAngle(section.camber);
  return bisect(angle => sectionCoefficients(angle, reynolds, section).lift - lift, zero, zero + 14 * RAD, 30);
}

function shapeBlade(displacement, input) {
  const { radius, blades, air, designLift, section, chordLimit } = input;
  return STATIONS.map(r => {
    const inside = Math.min(r, 0.985);
    const { inflowAngle, resultant, thrustPerLength } = idealStation(inside, displacement, input);
    const pressure = 0.5 * air.density * resultant ** 2 * blades;
    const idealChord = thrustPerLength / (pressure * designLift * Math.cos(inflowAngle)) / radius;
    // A moulded or printed blade needs some width at the tip and must stay slim at the hub
    const chord = clamp(idealChord, 0.045, chordLimit);
    const lift = clamp((designLift * idealChord) / chord, 0.15, 1);
    const reynolds = (air.density * resultant * chord * radius) / air.viscosity;
    const angle = angleForLift(lift, reynolds, section);
    return { r, chord, twist: Math.min((inflowAngle + angle) * DEG, 45) };
  });
}

// Centrifugal pull and thrust bending along one blade. Stress in Pa.
function checkStrength(geometry, analysis, omega, material) {
  const radius = geometry.diameter / 2;
  const chordTable = geometry.stations.map(item => [item.r, item.chord]);
  const count = analysis.stations.length;
  const width = ((1 - geometry.hub) / count) * radius;
  let pull = 0;
  let mass = 0;
  let worst = { stress: 0, r: geometry.hub };
  for (let index = count - 1; index >= 0; index -= 1) {
    const r = analysis.stations[index].r;
    const chord = interpolate(chordTable, r) * radius;
    const thickness = chord * thicknessAt(r);
    const area = 0.68 * chord * thickness;
    const slice = material.density * area * width;
    mass += slice;
    pull += slice * omega ** 2 * r * radius;
    let moment = 0;
    for (let outer = index; outer < count; outer += 1) {
      const station = analysis.stations[outer];
      moment += (station.thrustPerLength / geometry.blades) * width * (station.r - r) * radius;
    }
    const sectionModulus = 0.076 * chord * thickness ** 2;
    const stress = pull / area + moment / sectionModulus;
    if (stress > worst.stress) worst = { stress, r };
  }
  const allowable = material.bendingStrength * material.processFactor * material.fatigueFactor;
  return {
    stress: worst.stress,
    weakestRadius: worst.r,
    allowableStress: allowable,
    safety: allowable / worst.stress,
    bladeMass: mass,
  };
}

// Closed outlines in millimetres, ready for lofting. The blade points along +x, the axis of rotation is z.
// direction 'ccw' turns counter-clockwise seen from above.
export function bladeSections(geometry, { direction = 'ccw', pointsPerSide = 20 } = {}) {
  const radius = (geometry.diameter / 2) * 1000;
  const camber = geometry.section.camber;
  return geometry.stations.map(station => {
    const outline = nacaOutline(camber, CAMBER_POSITION, thicknessAt(station.r), pointsPerSide);
    const chord = station.chord * radius;
    const twist = station.twist * RAD;
    // The leading edge looks toward +y for ccw. The quarter chord line stays on the x axis.
    const side = direction === 'ccw' ? 1 : -1;
    const points = outline.map(([along, up]) => {
      const back = (along - 0.25) * chord;
      const lift = up * chord;
      const y = -back * Math.cos(twist) + lift * -Math.sin(twist);
      const z = -back * Math.sin(twist) + lift * Math.cos(twist);
      return [station.r * radius, side * y, z];
    });
    return { radius: station.r * radius, chord, twist: station.twist, points };
  });
}

// input: { diameter mm, thrust N, rpm, blades, speed m/s axial, camber, designLift, material, process, air }
// 'thrust' is for one propeller. Returns null when the thrust cannot be reached at this speed.
export function designPropeller(input) {
  const diameter = input.diameter / 1000;
  const blades = input.blades ?? 2;
  const air = input.air ?? STANDARD_AIR;
  const section = { camber: input.camber ?? 0.05, thickness: 0.1 };
  const omega = (input.rpm * Math.PI) / 30;
  const context = {
    omega,
    radius: diameter / 2,
    speed: input.speed ?? 0,
    blades,
    air,
    section,
    designLift: input.designLift ?? 0.75,
    chordLimit: input.chordLimit ?? (blades > 2 ? 0.24 : 0.26),
  };
  const highest = 0.45 * omega * context.radius;
  if (idealThrust(highest, context) < input.thrust) return null;

  const geometryFor = displacement => ({
    diameter,
    blades,
    hub: STATIONS[0],
    section,
    stations: shapeBlade(displacement, context),
  });
  const analyse = geometry => analyseBlade(geometry, { rpm: input.rpm, speed: context.speed, air });
  // Clipped chords and drag shift the thrust a little, so the target is met on the analysed blade
  const top = analyse(geometryFor(highest));
  if (top.thrust < input.thrust) return null;
  const displacement = bisect(value => analyse(geometryFor(value)).thrust - input.thrust, 0.01, highest, 26);
  const geometry = geometryFor(displacement);
  const analysis = analyse(geometry);

  const material = resolveMaterial(input.material ?? 'pc', input.process);
  const strength = checkStrength(geometry, analysis, omega, material);
  const at75 = geometry.stations.find(station => station.r === 0.75);
  const pitch = 2 * Math.PI * 0.75 * (input.diameter / 2) * Math.tan(at75.twist * RAD);
  const idealPower = input.thrust ** 1.5 / Math.sqrt(2 * air.density * Math.PI * context.radius ** 2);
  const mass = blades * strength.bladeMass * 1000 * 1.35; // hub adds about a third
  const tipMach = (omega * context.radius) / air.soundSpeed;
  return {
    geometry,
    sections: bladeSections(geometry, { direction: input.direction ?? 'ccw' }),
    thrust: analysis.thrust,
    torque: analysis.torque,
    power: analysis.power,
    figureOfMerit: context.speed === 0 ? idealPower / analysis.power : null,
    efficiency: context.speed > 0 ? (analysis.thrust * context.speed) / analysis.power : null,
    pitch,
    mass,
    tipMach,
    strength,
    warnings: designWarnings({ strength, tipMach, material, analysis }),
    // Can be used as design.propeller directly
    propeller: {
      id: 'custom-design',
      kind: 'propeller',
      name: input.name ?? 'Kendi pervanem',
      diameter: input.diameter,
      pitch,
      blades,
      mass,
      chordRatio: at75.chord,
      geometry: { hub: geometry.hub, section, stations: geometry.stations },
    },
  };
}

function designWarnings({ strength, tipMach, material, analysis }) {
  const list = [];
  const push = (id, level, text) => list.push({ id, level, text });
  if (strength.safety < 1)
    push('blade-weak', 'error', 'Kanat bu devirde kopar. Devri düşür ya da daha güçlü malzeme seç.');
  else if (strength.safety < 2) push('blade-weak', 'warning', 'Kanadın dayanım payı az. En az 2 kat olmalı.');
  if (material.layered)
    push(
      'printed-blade',
      'warning',
      'Evde basılan pervane kopup yaralayabilir. İlk denemeyi kafes arkasında, uzaktan yap.',
    );
  if (tipMach > 0.7) push('tip-speed', 'warning', 'Pervane ucu çok hızlı. Çapı büyütüp devri düşür.');
  const stalled = analysis.stations.filter(station => station.r > 0.3 && station.stalled).length;
  if (stalled > 2)
    push('blade-stall', 'warning', 'Kanadın bir bölümü havayı tutamıyor. Kanat sayısını ya da çapı artır.');
  return list;
}
