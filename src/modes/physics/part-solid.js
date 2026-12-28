// Everything massOf() needs to know about a part: the whole of it and the inside behind the wall. No DOM.

import { cavityOf } from './cavity.js';
import { solidProperties } from './mass.js';
import { cross, dot, subtract, unit } from './vector.js';

export const WALL = 1.2; // mm of solid wall, floor and roof in a printed part: three lines of a 0.4 mm nozzle
const MOST_FACES = 300; // more of them are quicker on the grid
const FLAT = 0.002; // mm

/** solidProperties() of a mesh together with those of its cavity: null when the part is nothing but wall. wasm: the Manifold module. */
export function partSolid(wasm, positions, indices) {
  const faces = convexFaces(positions, indices);
  const cavity = faces ? shrunk(wasm, positions, faces) : cavityOf(positions, indices, WALL);
  return { ...solidProperties(positions, indices), cavity };
}

/** The planes [{ normal, away }] of a part without any dent, or null. */
function convexFaces(positions, indices) {
  const corner = index => [positions[index * 3], positions[index * 3 + 1], positions[index * 3 + 2]];
  const faces = [];
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(offset => corner(indices[index + offset]));
    const outward = cross(subtract(b, a), subtract(c, a));
    if (Math.hypot(...outward) < 1e-9) continue;
    const normal = unit(outward);
    const away = dot(normal, a);
    if (faces.some(face => dot(face.normal, normal) > 1 - 1e-9 && Math.abs(face.away - away) < FLAT)) continue;
    faces.push({ normal, away });
    if (faces.length > MOST_FACES) return null;
  }
  for (let index = 0; index < positions.length / 3; index += 1) {
    const point = corner(index);
    if (faces.some(({ normal, away }) => dot(normal, point) > away + FLAT)) return null;
  }
  return faces;
}

/** A convex part keeps its shape when the wall is taken off: every face just moves inwards. That is exact. */
function shrunk(wasm, positions, faces) {
  const middle = [0, 1, 2].map(axis => positions[axis]);
  const points = Array.from({ length: positions.length / 3 }, (_, index) =>
    [0, 1, 2].map(axis => positions[index * 3 + axis] - middle[axis]),
  );
  let inside = wasm.Manifold.hull(points);
  for (const { normal, away } of faces) {
    const next = inside.trimByPlane(
      normal.map(value => -value),
      WALL - away + dot(normal, middle),
    );
    inside.delete();
    inside = next;
  }
  try {
    if (inside.isEmpty()) return null;
    const { vertProperties, triVerts, numProp } = inside.getMesh();
    if (numProp !== 3) throw new Error('unexpected mesh');
    const { volume, centre, inertia } = solidProperties(vertProperties, triVerts);
    return { volume, centre: centre.map((value, axis) => value + middle[axis]), inertia };
  } finally {
    inside.delete();
  }
}
