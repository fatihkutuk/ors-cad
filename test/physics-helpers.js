// Shared by the physics tests: the engine, simple solids and bodies made of them.

import RAPIER from '@dimforge/rapier3d-compat';
import Module from 'manifold-3d';
import { collisionShape } from '../src/modes/physics/collision-shape.js';
import { massOf, solidProperties } from '../src/modes/physics/mass.js';
import { materialOf } from '../src/modes/physics/materials.js';
import { createSimulation } from '../src/modes/physics/world.js';

export async function setup() {
  await RAPIER.init();
  const wasm = await Module();
  wasm.setup();
  return { engine: RAPIER, wasm, solids: wasm.Manifold };
}

export function meshOf(solid) {
  const { vertProperties, triVerts, numProp } = solid.getMesh();
  const positions = new Float32Array((vertProperties.length / numProp) * 3);
  for (let index = 0; index < positions.length / 3; index += 1)
    for (let axis = 0; axis < 3; axis += 1) positions[index * 3 + axis] = vertProperties[index * numProp + axis];
  return { positions, indices: Uint32Array.from(triVerts) };
}

/** A body of a scene from a solid. settings: material, friction, bounce, fixed, speed, spin, id. */
export function bodyOf({ wasm }, solid, { id = 'a', material = 'pla', ...settings } = {}) {
  const mesh = meshOf(solid);
  const properties = solidProperties(mesh.positions, mesh.indices);
  const made = materialOf(material);
  return {
    id,
    friction: made.friction,
    bounce: made.bounce,
    shape: collisionShape(wasm, mesh, properties),
    ...massOf(properties, { material: made }),
    ...settings,
  };
}

/** Runs a scene for `seconds`; look(state, time, simulation) after every step may return true to stop. */
export function run(engine, scene, seconds, look = () => false) {
  const simulation = createSimulation(engine, { gravity: 9.81, ...scene });
  const steps = Math.round(seconds / simulation.step);
  const state = new Float64Array(simulation.ids.length * simulation.values);
  simulation.read(state);
  for (let index = 0; index < steps; index += 1) {
    simulation.advance();
    simulation.read(state);
    if (look(state, simulation.time, simulation)) break;
  }
  return { state, simulation };
}

export const FLOOR = { height: 0, friction: 0.3, bounce: 0 };
