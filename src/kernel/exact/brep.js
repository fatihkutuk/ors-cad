// Small layer over the OCCT kernel: points as arrays, flat faces from polygons, solids from meshes.

import { findArcs } from './outline.js';
import { planarFaces } from './facets.js';
import { bodiesOf } from './bodies.js';

const RADIANS = Math.PI / 180;
const ORIGIN = { x: 0, y: 0, z: 0 };
const AXES = [
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
  { x: 0, y: 0, z: 1 },
];
export const vector = ([x, y, z = 0]) => ({ x, y, z });

export function createBrep(occt) {
  const line = (from, to) => occt.makeLineEdge(vector(from), vector(to));

  function wireOf(edges) {
    return occt.makeWire(
      edges.map(edge => {
        if (edge.type === 'circle') return occt.makeCircleEdge(vector([edge.x, edge.y]), AXES[2], edge.radius);
        if (edge.type === 'arc') return occt.makeArcEdge(vector(edge.from), vector(edge.middle), vector(edge.to));
        return line(edge.from, edge.to);
      }),
    );
  }

  const together = shapes => (shapes.length === 1 ? shapes[0] : occt.makeCompound(shapes));

  const straight = polygon => polygon.map((from, index) => ({ from, to: polygon[(index + 1) % polygon.length] }));

  /** islands: [[outer polygon, ...holes]] in the xy plane. cornered: short lines are meant to stay lines. */
  function faceOf(islands, cornered = false) {
    const edgesOf = cornered ? straight : findArcs;
    return together(
      islands.map(([outer, ...holes]) => {
        const face = occt.makeFace(wireOf(edgesOf(outer)));
        if (!holes.length) return face;
        return occt.fixFaceOrientations(
          occt.addHolesInFace(
            face,
            holes.map(hole => wireOf(edgesOf(hole))),
          ),
        );
      }),
    );
  }

  /** Solids whose faces are the flat faces of a closed mesh. */
  function solidOf(mesh) {
    return together(
      bodiesOf(mesh).map(({ outer, hollows }) => {
        const solid = skinOf(outer);
        return hollows.length ? occt.cutAll(solid, hollows.map(skinOf)) : solid;
      }),
    );
  }

  function skinOf(mesh) {
    const faces = planarFaces(mesh).flatMap(({ loops, triangles }) => {
      try {
        return [polygonFace(loops)];
      } catch {
        // Corners a hair out of plane: three points always lie in one
        return triangles.flatMap(corners => {
          try {
            return [occt.buildTriFace(...corners.map(vector))];
          } catch {
            return []; // a sliver without area; sewing closes the gap
          }
        });
      }
    });
    return occt.sewAndSolidify(faces, 1e-4);
  }

  function polygonFace(loops) {
    const [outer, ...holes] = loops.map(loop =>
      occt.makeWire(loop.map((point, index) => line(point, loop[(index + 1) % loop.length]))),
    );
    const face = occt.makeFace(outer);
    return holes.length ? occt.fixFaceOrientations(occt.addHolesInFace(face, holes)) : face;
  }

  return {
    occt,
    AXES,
    ORIGIN,
    faceOf,
    solidOf,
    together,
    circle: (x, y, radius) => occt.makeFace(wireOf([{ type: 'circle', x, y, radius }])),
    faceFromEdges: edges => occt.makeFace(wireOf(edges)),
    move: (shape, [x, y, z = 0]) => (x || y || z ? occt.translate(shape, x, y, z) : shape),
    /** Turns around x, then y, then z, as Manifold does. */
    turn: (shape, degrees) =>
      degrees.reduce(
        (turned, angle, axis) =>
          angle ? occt.rotate(turned, { point: ORIGIN, direction: AXES[axis] }, angle * RADIANS) : turned,
        shape,
      ),
    mesh(shape, precision) {
      const { positions, indices } = occt.tessellate(shape, { linearDeflection: precision, angularDeflection: 0.15 });
      return { positions, indices };
    },
  };
}
