// The whole design as one GLB: every part is a separate object with its own colour, standing where it stands here.

import { readParts } from '../modes/cad-reader.js';
import { glb } from './glb.js';

/** document: { nodes, vars }. kernel: createKernel(). */
export function designGlb(document, kernel) {
  const { parts } = readParts(document, kernel);
  const local = ({ positions, position }) => positions.map((value, index) => value - position[index % 3]);
  return glb({
    nodes: parts.map(({ name, position }, index) => ({ name, position, mesh: index })),
    meshes: parts.map(part => ({ ...part, positions: local(part) })),
  });
}
