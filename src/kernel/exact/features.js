// Edge and face operations on exact solids. The mesh decides which edge or face is meant, exactly as on the screen;
// here the matching OCCT edges and faces are looked up. When they cannot be told apart for certain, nothing is guessed.

import { JoinType } from 'occt-wasm';
import { applyOperation } from '../operations.js';
import { findFace, nearestChain, topology } from '../topology.js';

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const list = ({ x, y, z }) => [x, y, z];

function distanceToPath(point, path) {
  let nearest = Infinity;
  for (let index = 1; index < path.length; index += 1) {
    const [a, b] = [path[index - 1], path[index]];
    const along = b.map((value, axis) => value - a[axis]);
    const place = Math.max(
      0,
      Math.min(
        1,
        dot(
          point.map((value, axis) => value - a[axis]),
          along,
        ) / (dot(along, along) || 1),
      ),
    );
    nearest = Math.min(
      nearest,
      distance(
        point,
        a.map((value, axis) => value + along[axis] * place),
      ),
    );
  }
  return nearest;
}

export function createFeatures({ wasm, exactWasm, Solid, brep, difference, track }) {
  const { occt } = brep;

  const meshOf = flat => {
    const { numProp, numVert, vertProperties, triVerts } = flat.getMesh();
    const v = new Float32Array(numVert * 3);
    for (let vertex = 0; vertex < numVert; vertex += 1)
      v.set(vertProperties.subarray(vertex * numProp, vertex * numProp + 3), vertex * 3);
    return { v, u: triVerts };
  };
  const spotOf = (flat, ratio) => {
    const { min, max } = flat.boundingBox();
    return ratio.map((value, axis) => min[axis] + value * (max[axis] - min[axis] || 1));
  };

  /** The OCCT edges that together cover one chain of mesh edges. */
  function edgesAlong(shape, path) {
    const length = path.slice(1).reduce((sum, point, index) => sum + distance(point, path[index]), 0);
    const longest = path.slice(1).reduce((most, point, index) => Math.max(most, distance(point, path[index])), 0);
    const near = Math.max(0.01, longest * 0.08); // a short line stands this far from the arc it replaces
    const found = [];
    let covered = 0;
    for (const edge of occt.getSubShapes(shape, 'edge')) {
      const { first, last } = occt.curveParameters(edge);
      const lies = [0, 0.25, 0.5, 0.75, 1].every(place => {
        const point = list(occt.curvePointAtParam(edge, first + (last - first) * place));
        return distanceToPath(point, path) <= near;
      });
      const own = occt.curveLength(edge);
      if (!lies || own < 1e-6 || found.some(other => occt.isSame(other, edge))) continue;
      found.push(edge);
      covered += own;
    }
    if (!found.length || Math.abs(covered - length) > Math.max(0.02, length * 0.02))
      throw new Error('edges do not match the mesh');
    return found;
  }

  function planeOf(shape, flat, [ratio, normal]) {
    const face = findFace(topology(meshOf(flat)), spotOf(flat, ratio), normal);
    if (!face) throw new Error('face is gone');
    const [origin] = face.ring[0];
    const found = occt.getSubShapes(shape, 'face').filter(candidate => {
      if (occt.surfaceType(candidate) !== 'plane') return false;
      const { uMin, uMax, vMin, vMax } = occt.uvBounds(candidate);
      const [u, v] = [(uMin + uMax) / 2, (vMin + vMax) / 2];
      const point = list(occt.pointOnSurface(candidate, u, v));
      const facing = Math.abs(dot(list(occt.surfaceNormal(candidate, u, v)), face.n));
      const height = Math.abs(
        dot(
          point.map((value, axis) => value - origin[axis]),
          face.n,
        ),
      );
      if (facing < 0.99999 || height > 1e-3) return false;
      const box = occt.getBoundingBox(candidate);
      const corners = face.ring.flat();
      return [0, 1, 2].every(axis => {
        const values = corners.map(corner => corner[axis]);
        const key = 'xyz'[axis];
        return (
          Math.abs(Math.min(...values) - box[`${key}min`]) < 0.05 &&
          Math.abs(Math.max(...values) - box[`${key}max`]) < 0.05
        );
      });
    });
    if (found.length !== 1) throw new Error('face does not match the mesh');
    return { face: found[0], normal: face.n };
  }

  const EXACT = {
    fillet: (solid, operation, number) => roundEdges(solid, operation, number, 'fillet'),
    chamfer: (solid, operation, number) => roundEdges(solid, operation, number, 'chamfer'),
    pull(solid, operation, number) {
      const far = number(operation.m);
      let { flat } = solid;
      let shape = occt.unifySameDomain(solid.shape);
      if (operation.y.length > 1) throw new Error('several faces');
      const { face, normal } = planeOf(shape, flat, operation.y[0]);
      const block = occt.extrude(face, ...normal.map(value => value * far));
      return far > 0 ? occt.fuse(shape, block) : occt.cut(shape, block);
    },
    shell(solid, operation, number) {
      const shape = occt.unifySameDomain(solid.shape);
      const faces = (operation.y ?? []).map(place => planeOf(shape, solid.flat, place).face);
      const wall = number(operation.wall);
      if (faces.length) return occt.shell(shape, faces, wall, 1e-4, JoinType.Intersection);
      return occt.cut(shape, occt.offset(shape, -wall, 1e-4, JoinType.Intersection));
    },
  };

  function roundEdges(solid, operation, number, name) {
    const shape = occt.unifySameDomain(solid.shape);
    const mesh = topology(meshOf(solid.flat));
    const chains = new Map(
      operation.k.map(ratio => {
        const { z: chain, i: index } = nearestChain(mesh, spotOf(solid.flat, ratio));
        return [index, chain];
      }),
    );
    const edges = [...chains.values()].flatMap(chain =>
      edgesAlong(
        shape,
        chain.point.map(index => mesh.P[index]),
      ),
    );
    const single = edges.filter((edge, index) => !edges.slice(0, index).some(other => occt.isSame(other, edge)));
    return occt[name](shape, single, number(operation.r));
  }

  /** Same arguments as applyOperation of operations.js; solid is a Solid. */
  return function applyExact(_, scope, solid, operation, number) {
    const exact = EXACT[operation.t];
    // Cutting, tapering and closed forms are made of planes: the ordinary recipe works on exact solids too
    if (!exact) return applyOperation(exactWasm, scope, solid, operation, number);
    const flat = applyOperation(wasm, { trash: track }, solid.flat, operation, number);
    if (flat === solid.flat) return solid;
    return new Solid(
      flat,
      solid.make
        ? () => {
            const shape = exact(solid, operation, number);
            const reason = difference(shape, flat, solid.slack);
            if (reason) throw new Error(reason);
            return shape;
          }
        : null,
      solid.facets,
      [solid],
    ).withSlack(solid.slack);
  };
}
