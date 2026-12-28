// Where the skin goes: the same sum the graphics card does. Used for measuring, for the floor and in the tests.

import { rotate, subtract } from './math.js';

/** Vertex positions of a mesh for a world pose. */
export function skinned(mesh, skeleton, world, target = new Float32Array(mesh.positions.length)) {
  const { positions, joints, weights } = mesh;
  const count = positions.length / 3;
  // place - turn * head, so that every vertex needs one turn and one sum
  const shifts = skeleton.bones.map((bone, index) =>
    subtract(world.places[index], rotate(world.turns[index], bone.head)),
  );
  for (let vertex = 0; vertex < count; vertex += 1) {
    const point = [positions[vertex * 3], positions[vertex * 3 + 1], positions[vertex * 3 + 2]];
    let [x, y, z] = [0, 0, 0];
    for (let slot = vertex * 4; slot < vertex * 4 + 4; slot += 1) {
      const weight = weights[slot];
      if (!weight) continue;
      const bone = joints[slot];
      const moved = rotate(world.turns[bone], point);
      x += (moved[0] + shifts[bone][0]) * weight;
      y += (moved[1] + shifts[bone][1]) * weight;
      z += (moved[2] + shifts[bone][2]) * weight;
    }
    target[vertex * 3] = x;
    target[vertex * 3 + 1] = y;
    target[vertex * 3 + 2] = z;
  }
  return target;
}
