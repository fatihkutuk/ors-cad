// Two stage planetary gearbox: tooth counts and the motion that follows from them.
// The model builder and the page share this file, so the drawing and the animation cannot drift apart.
const FULL_TURN = Math.PI * 2;

export const GEARBOX = {
  module: 1,
  sunTeeth: 12,
  planetTeeth: 18,
  ringTeeth: 48,
  planetCount: 3,
  stageHeights: [46, 58.2],
};

export const PLANET_ORBIT_RADIUS = (GEARBOX.module * (GEARBOX.sunTeeth + GEARBOX.planetTeeth)) / 2;

// The ring is fixed, the sun drives, the carrier is the output.
export const STAGE_RATIO = 1 + GEARBOX.ringTeeth / GEARBOX.sunTeeth;

// Ring rotation that lets the planet teeth fall into the ring gaps.
export const RING_PHASE = (Math.PI * (GEARBOX.planetTeeth - 1)) / GEARBOX.ringTeeth;

/** Angles of one stage for a given sun angle (radians). */
export function stagePose(sunAngle) {
  const carrierAngle = sunAngle / STAGE_RATIO;
  const planetSpin = (-(sunAngle - carrierAngle) * GEARBOX.sunTeeth) / GEARBOX.planetTeeth;
  const planets = [];
  for (let index = 0; index < GEARBOX.planetCount; index++) {
    const seat = (index / GEARBOX.planetCount) * FULL_TURN;
    const meshPhase = seat + Math.PI + (seat * GEARBOX.sunTeeth - Math.PI) / GEARBOX.planetTeeth;
    const orbit = seat + carrierAngle;
    planets.push({
      x: PLANET_ORBIT_RADIUS * Math.cos(orbit),
      y: PLANET_ORBIT_RADIUS * Math.sin(orbit),
      angle: meshPhase + planetSpin + carrierAngle,
    });
  }
  return { sunAngle, carrierAngle, planets };
}

/** Both stages: the first carrier carries the second sun. */
export function gearboxPose(motorAngle) {
  const first = stagePose(motorAngle);
  const second = stagePose(first.carrierAngle);
  return { first, second };
}
