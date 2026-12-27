// Neutral description of the drone for the CAD side: solids with holes, in millimetres.
// The CAD app turns them into its own editable parts, so this file knows nothing about the document.

import { bladeMeshes, hubSize } from './propeller-mesh.js';

/** Moves everything so that the lowest point lies on the build plate. */
function onPlate(solids) {
  const lowest = Math.min(
    ...solids.filter(solid => !solid.hole).map(solid => solid.position[2] - (solid.size?.[2] ?? solid.height ?? 0) / 2),
  );
  return solids.map(solid => ({
    ...solid,
    position: [solid.position[0], solid.position[1], solid.position[2] - lowest],
  }));
}

/** onlyMade: leave out the motors, boards and other parts that are bought. */
export function airframeToSolids(airframe, { onlyMade = true } = {}) {
  const solids = airframe
    .filter(part => part.shape !== 'propeller' && (!onlyMade || part.make))
    .map(({ name, shape, size, radius, height, wall, corner, position, turn, color, hole, lying, id, of, joins }) => {
      return {
        id,
        name,
        shape,
        size,
        radius,
        height,
        wall,
        corner,
        position,
        turn,
        color,
        hole: Boolean(hole),
        lying: Boolean(lying),
        partOf: of ?? joins ?? null,
      };
    });
  return onPlate(solids);
}

/** A propeller as closed meshes plus its hub and shaft hole. */
export function propellerToSolids(propeller, spec, { spin = 1, shaft = 5, color = '#5b6b7d' } = {}) {
  const hub = hubSize(propeller, shaft);
  const blades = bladeMeshes(propeller, spec, spin).map((mesh, index) => ({
    id: `blade-${index}`,
    name: 'Kanat',
    shape: 'mesh',
    mesh,
    color,
    position: [0, 0, 0],
    turn: 0,
    hole: false,
    partOf: 'hub',
  }));
  return [
    {
      id: 'hub',
      name: 'Göbek',
      shape: 'cylinder',
      radius: hub.radius,
      height: hub.height,
      color,
      position: [0, 0, 0],
      turn: 0,
      hole: false,
      partOf: null,
    },
    ...blades,
    {
      id: 'shaft-hole',
      name: 'Mil deliği',
      shape: 'cylinder',
      radius: hub.bore / 2 + 0.1,
      height: hub.height + 4,
      color,
      position: [0, 0, 0],
      turn: 0,
      hole: true,
      partOf: 'hub',
    },
  ];
}
