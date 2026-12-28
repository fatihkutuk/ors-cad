// The parts of the design as one body. Every vertex belongs wholly to the bone of its part, so nothing bends.

import { withNormals } from '../../../io/glb.js';

const finished = new Map(); // part id -> { revision, positions, normals, indices }

function smoothShaded(part) {
  const known = finished.get(part.id);
  if (known?.revision === part.revision) return known;
  const { positions, normals, indices } = withNormals(part.positions, part.indices);
  const made = { revision: part.revision, positions, normals, indices };
  finished.set(part.id, made);
  return made;
}

/** skeleton: the skeleton of the same rig. Loose parts follow the first bone. */
export function rigidBody(parts, rig, skeleton) {
  return {
    meshes: parts.map(part => {
      const { positions, normals, indices } = smoothShaded(part);
      const bone = skeleton.index.get(rig.parts[part.id]?.bone) ?? 0;
      const joints = new Uint16Array((positions.length / 3) * 4);
      const weights = new Float32Array(joints.length);
      for (let slot = 0; slot < joints.length; slot += 4) {
        joints[slot] = bone;
        weights[slot] = 1;
      }
      return { id: part.id, name: part.name, color: part.color, positions, normals, indices, joints, weights };
    }),
  };
}
