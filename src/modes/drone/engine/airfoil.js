// Low Reynolds number section model for small propeller blades.
// Linear lift up to a smooth stall, drag that grows as Reynolds number falls,
// and flat-plate behaviour (Viterna-Corrigan idea) far beyond stall.

import { clamp, RAD } from './math.js';

// Fitted once to 23 UIUC propellers with published geometry, see docs/drone-physics.md.
export const SECTION_CONSTANTS = {
  liftSlope: 6.3, // 1/rad at Reynolds 100 000 and above
  slopeExponent: 0.3, // lift slope loss at low Reynolds number
  baseDrag: 0.0226, // at Reynolds 100 000
  dragExponent: 0.1,
  liftDrag: 0.1, // growth with (cl - best cl)^2
  maximumLift: 1.33, // at Reynolds 100 000 and 5 % camber
  stallWidth: 27, // degrees over which a rotating section loses its lift
};

// camber and thickness are fractions of the chord, for example 0.05 and 0.10.
export function sectionZeroLiftAngle(camber) {
  // Thin airfoil theory gives -1 degree per percent of camber.
  // Small blades reach a little over half of it at these Reynolds numbers.
  return -0.55 * camber * 100 * RAD;
}

export function sectionCoefficients(angle, reynolds, section, constants = SECTION_CONSTANTS) {
  const camber = section.camber ?? 0.05;
  const re = clamp(reynolds, 5000, 2e6);
  const reynoldsRatio = re / 1e5;
  const zeroLift = sectionZeroLiftAngle(camber);
  const slope = constants.liftSlope * Math.min(1, reynoldsRatio ** constants.slopeExponent);
  const attached = slope * (angle - zeroLift);

  const maximumLift = clamp(constants.maximumLift * reynoldsRatio ** 0.1, 0.8, 1.5) + 2 * (camber - 0.05);
  const minimumLift = -0.6 * maximumLift;
  const stallAngle = zeroLift + maximumLift / slope;
  const negativeStallAngle = zeroLift + minimumLift / slope;

  const plateLift = 1.1 * Math.sin(2 * angle);
  const plateDrag = 0.05 + 1.8 * Math.sin(angle) ** 2;

  let beyondStall = 0;
  if (angle > stallAngle) beyondStall = clamp((angle - stallAngle) / (constants.stallWidth * RAD), 0, 1);
  if (angle < negativeStallAngle)
    beyondStall = clamp((negativeStallAngle - angle) / (constants.stallWidth * RAD), 0, 1);
  // Smooth step keeps the solver stable
  const blend = beyondStall * beyondStall * (3 - 2 * beyondStall);

  const limitedLift = clamp(attached, minimumLift, maximumLift);
  const bestLift = 0.2 + 3.3 * camber;
  const smoothDrag = constants.baseDrag * reynoldsRatio ** -constants.dragExponent;
  const attachedDrag = smoothDrag + constants.liftDrag * (limitedLift - bestLift) ** 2;

  return {
    lift: (1 - blend) * limitedLift + blend * plateLift,
    drag: (1 - blend) * attachedDrag + blend * plateDrag,
    stalled: beyondStall > 0,
  };
}

// NACA four digit outline, open list of [x, y] from trailing edge over the top to the leading edge and back.
export function nacaOutline(camber, camberPosition, thickness, pointsPerSide = 20) {
  const upper = [];
  const lower = [];
  for (let index = 0; index <= pointsPerSide; index += 1) {
    const x = (1 - Math.cos((Math.PI * index) / pointsPerSide)) / 2;
    const half =
      5 * thickness * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    let line;
    let slope;
    if (x < camberPosition) {
      line = (camber / camberPosition ** 2) * (2 * camberPosition * x - x * x);
      slope = ((2 * camber) / camberPosition ** 2) * (camberPosition - x);
    } else {
      const rest = (1 - camberPosition) ** 2;
      line = (camber / rest) * (1 - 2 * camberPosition + 2 * camberPosition * x - x * x);
      slope = ((2 * camber) / rest) * (camberPosition - x);
    }
    const tilt = Math.atan(slope);
    upper.push([x - half * Math.sin(tilt), line + half * Math.cos(tilt)]);
    lower.push([x + half * Math.sin(tilt), line - half * Math.cos(tilt)]);
  }
  return [...upper.reverse(), ...lower.slice(1)];
}
