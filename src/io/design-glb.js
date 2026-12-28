// The design as one GLB: every part is a separate object with its own colour, standing where it stands here.

import { readParts } from '../modes/cad-reader.js';
import { glb } from './glb.js';

/**
 * document: the whole design, { nodes, vars }; the kernel forgets the parts that a shorter list leaves out.
 * ids: Set of the parts to write; all of them without it.
 */
export function designGlb(document, kernel, ids = null) {
  const read = readParts(document, kernel);
  if (read.skipped.length) throw new Error(`Önce düzelt: ${read.skipped.join(', ')}`);
  const parts = read.parts.filter(({ id }) => !ids || ids.has(id));
  if (!parts.length) throw new Error('İndirilecek katı parça yok');
  const local = ({ positions, position }) => positions.map((value, index) => value - position[index % 3]);
  return glb({
    nodes: parts.map(({ name, position }, index) => ({ name, position, mesh: index })),
    meshes: parts.map(part => ({ ...part, positions: local(part) })),
  });
}
