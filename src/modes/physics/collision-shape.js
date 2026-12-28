// The shape the engine collides with. Balls, boxes and other convex parts are exact;
// a part with holes or pockets is cut into convex pieces. Lengths in world millimetres. No DOM.

import { cylinders } from '../../assembly/solver.js';
import { convexPieces, hullCorners } from './convex-pieces.js';
import { add, cross, dot, length, subtract, unit } from './vector.js';

const SIMPLIFY = 0.004; // mm: joins triangles that hardly differ, well under any printed gap

/** solid properties come from mass.js. Returns { kind, ..., error, complete }; error: how much a hole can be tighter, in mm. */
export function collisionShape(wasm, { positions, indices }, properties, limits) {
  const mesh = new wasm.Mesh({
    numProp: 3,
    vertProperties: Float32Array.from(positions),
    triVerts: Uint32Array.from(indices),
  });
  mesh.merge();
  const drawn = new wasm.Manifold(mesh);
  const solid = drawn.simplify(SIMPLIFY);
  drawn.delete();
  try {
    const ball = asBall(positions, properties);
    if (ball) return { kind: 'ball', ...ball, error: 0, complete: true };
    const { pieces, convex, error, complete } = convexPieces(solid, limits);
    const bar = convex && asCylinder(positions, indices, properties);
    if (bar) return { kind: 'cylinder', ...bar, error: 0, complete: true };
    const box = convex && pieces.length === 1 && asBox(pieces[0]);
    if (box) return { kind: 'box', ...box, error: 0, complete: true };
    return { kind: convex ? 'convex' : 'pieces', pieces, ...onFloor(solid), error, complete };
  } finally {
    solid.delete();
  }
}

/** How the part meets a flat floor: a wheel or a tube as a true cylinder, so it rolls well, anything else by its corners. */
function onFloor(solid) {
  const hull = solid.hull();
  const { vertProperties, triVerts, numProp } = hull.getMesh();
  const wheel = numProp === 3 && asCylinder(vertProperties, triVerts, { volume: hull.volume() });
  const result = wheel ? { wheel } : { corners: hullCorners(hull) };
  hull.delete();
  return result;
}

/** Every corner at the same distance from the middle, and as full as a ball. */
function asBall(positions, { centre, volume }) {
  if (positions.length < 40 * 3) return null;
  let [near, far] = [Infinity, 0];
  for (let index = 0; index < positions.length; index += 3) {
    const away = Math.hypot(
      positions[index] - centre[0],
      positions[index + 1] - centre[1],
      positions[index + 2] - centre[2],
    );
    near = Math.min(near, away);
    far = Math.max(far, away);
  }
  const full = (4 / 3) * Math.PI * far ** 3;
  return far - near < 0.01 + far * 0.001 && volume > full * 0.96 ? { radius: far, centre } : null;
}

/** A round bar with flat ends. Its true roundness matters: a bar with 96 flat sides rolls a sixth too slowly. */
function asCylinder(positions, indices, { volume }) {
  for (const { c: start, n: axis, r: radius, b: height, hole } of cylinders({ v: positions, u: indices })) {
    if (hole || Math.abs(Math.PI * radius ** 2 * height - volume) > volume * 0.03) continue;
    const slack = 0.02 + radius * 0.002;
    let fits = true;
    for (let index = 0; fits && index < positions.length; index += 3) {
      const from = subtract([positions[index], positions[index + 1], positions[index + 2]], start);
      const along = dot(from, axis);
      const away = length(add(from, axis, -along));
      fits = Math.abs(away - radius) < slack && Math.min(Math.abs(along), Math.abs(along - height)) < slack;
    }
    if (fits)
      return {
        centre: add(start, axis, height / 2),
        axis,
        radius,
        half: height / 2,
        feet: slices(start, axis, radius, height),
      };
  }
  return null;
}

/**
 * Twelve slices of the same bar, a hair thinner. The bar stands on them and rolls on the true cylinder:
 * the engine holds a cylinder up at four points only, which would tip it up to three degrees too early.
 */
function slices(start, axis, radius, height) {
  const side = unit(Math.abs(axis[0]) < 0.9 ? cross(axis, [1, 0, 0]) : cross(axis, [0, 1, 0]));
  const other = cross(axis, side);
  const thin = radius - Math.min(0.1, Math.max(0.02, radius * 0.01));
  const rim = step => {
    const angle = (step * Math.PI) / 12;
    return add(add(start, side, thin * Math.cos(angle)), other, thin * Math.sin(angle));
  };
  return Array.from({ length: 12 }, (_, index) => {
    const floor = [start, rim(index * 2), rim(index * 2 + 1), rim(index * 2 + 2)];
    return Float32Array.from([...floor, ...floor.map(point => add(point, axis, height))].flat());
  });
}

function asBox(corners) {
  if (corners.length !== 24) return null;
  const points = Array.from({ length: 8 }, (_, index) => [...corners.slice(index * 3, index * 3 + 3)]);
  const [origin, ...others] = points;
  // The three corners next to the first one are at right angles to each other
  const steps = others.map(point => subtract(point, origin)).sort((a, b) => length(a) - length(b));
  const square = (a, b) => Math.abs(dot(unit(a), unit(b))) < 1e-4;
  for (let i = 0; i < 7; i += 1)
    for (let j = i + 1; j < 7; j += 1)
      for (let k = j + 1; k < 7; k += 1) {
        const [x, y] = [steps[i], steps[j]];
        let z = steps[k];
        if (!square(x, y) || !square(x, z) || !square(y, z)) continue;
        const centre = [0, 1, 2].map(axis => origin[axis] + (x[axis] + y[axis] + z[axis]) / 2);
        const reach = length(subtract(origin, centre));
        if (points.some(point => Math.abs(length(subtract(point, centre)) - reach) > 0.002 + reach * 1e-4)) continue;
        if (dot(cross(x, y), z) < 0) z = z.map(value => -value);
        return { centre, half: [x, y, z].map(edge => length(edge) / 2), turn: turnOf(unit(x), unit(y), unit(z)) };
      }
  return null;
}

/** The turn that carries the axes of the world onto three unit axes. */
function turnOf(x, y, z) {
  const w = Math.sqrt(Math.max(0, 1 + x[0] + y[1] + z[2])) / 2;
  if (w > 0.1) return [(y[2] - z[1]) / (4 * w), (z[0] - x[2]) / (4 * w), (x[1] - y[0]) / (4 * w), w];
  const size = [x[0], y[1], z[2]];
  const main = size.indexOf(Math.max(...size));
  const own = Math.sqrt(Math.max(0, 1 + 2 * size[main] - size[0] - size[1] - size[2])) / 2;
  if (main === 0) return [own, (x[1] + y[0]) / (4 * own), (x[2] + z[0]) / (4 * own), (y[2] - z[1]) / (4 * own)];
  if (main === 1) return [(x[1] + y[0]) / (4 * own), own, (y[2] + z[1]) / (4 * own), (z[0] - x[2]) / (4 * own)];
  return [(x[2] + z[0]) / (4 * own), (y[2] + z[1]) / (4 * own), own, (x[1] - y[0]) / (4 * own)];
}
