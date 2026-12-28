// Turns the parts of a design and the choices of a person into a scene for world.js. No DOM.

import { solverJoint } from './joints.js';
import { massOf } from './mass.js';
import { GRAVITIES, materialOf } from './materials.js';
import { settingsOf } from './project.js';

const TURNS = (2 * Math.PI) / 60; // turns a minute to rad/s

export const gravityOf = world =>
  world.gravity === 'own' ? world.ownGravity : GRAVITIES.find(item => item.id === world.gravity).value;

export function lowestOf(positions) {
  let lowest = Infinity;
  for (let index = 2; index < positions.length; index += 3) lowest = Math.min(lowest, positions[index]);
  return lowest;
}

/** Height of the floor in mm. Parts that are switched off do not count. */
export function floorHeight(setup, parts) {
  if (setup.world.floorAt === 'zero') return 0;
  const present = parts.filter(part => settingsOf(setup, part.id).role !== 'off');
  return present.length ? Math.min(...present.map(part => lowestOf(part.positions))) : 0;
}

/** The mass, centre, inertia, friction and bounce of a part with its settings. solid: solidProperties() of its mesh. */
export function partBody(settings, solid) {
  const material = materialOf(settings.material);
  return {
    ...massOf(solid, { material, infill: settings.infill, massInGrams: settings.mass }),
    friction: settings.friction ?? material.friction,
    bounce: settings.bounce ?? material.bounce,
  };
}

/** prepared: Map of part id to { solid, shape }, see mass.js and collision-shape.js. */
export function buildScene(setup, parts, prepared) {
  const { world } = setup;
  const present = parts.filter(part => settingsOf(setup, part.id).role !== 'off');
  const ids = new Set(present.map(part => part.id));
  const partOf = id => parts.find(part => part.id === id);
  return {
    gravity: gravityOf(world),
    tilt: world.slope,
    direction: world.direction,
    floor: world.floor ? { height: floorHeight(setup, parts), friction: world.friction, bounce: world.bounce } : null,
    bodies: present.map(part => {
      const settings = settingsOf(setup, part.id);
      const { solid, shape } = prepared.get(part.id);
      return {
        id: part.id,
        fixed: settings.role === 'fixed',
        shape,
        ...partBody(settings, solid),
        speed: settings.speed,
        spin: settings.spin.map(value => value * TURNS),
      };
    }),
    joints: setup.joints
      .filter(joint => ids.has(joint.first) && (!joint.second || ids.has(joint.second)))
      .map(joint => solverJoint(joint, partOf)),
    ignored: setup.ignored.filter(pair => pair.every(id => ids.has(id))),
  };
}
