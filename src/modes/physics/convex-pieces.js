// Splits a closed solid into convex pieces, because the engine is only reliable with convex shapes.
// The piece that fills the deepest pocket is cut first, so stopping early always leaves the smallest possible error.
// Units of the input are kept: millimetres everywhere in this file.

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => {
  const length = Math.hypot(...a);
  return length > 1e-12 ? a.map(value => value / length) : null;
};

export const LIMITS = {
  tolerance: 0.02, // mm: a pocket shallower than this may stay filled
  pieces: 500,
  milliseconds: 4000,
};

const OTHER_EDGES = 8; // tried when the nearest one gives no cut
const MANY = 400; // corners of a hull: with more the engine gets slow and nothing gets better
const SLICES = 6; // cuts through a round face, twice as many slices

function readMesh(solid) {
  const mesh = solid.getMesh();
  const { vertProperties, triVerts, numProp } = mesh;
  const points = [];
  for (let index = 0; index < vertProperties.length; index += numProp)
    points.push([vertProperties[index], vertProperties[index + 1], vertProperties[index + 2]]);
  return { points, triangles: triVerts };
}

const cornersOf = hull => Float32Array.from(readMesh(hull).points.flat());

/** The outer planes of a convex mesh, coplanar triangles counted once. */
function planesOf({ points, triangles }) {
  const planes = new Map();
  for (let index = 0; index < triangles.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(corner => points[triangles[index + corner]]);
    const normal = unit(cross(minus(b, a), minus(c, a)));
    if (!normal) continue;
    const offset = dot(normal, a);
    const key = [...normal.map(value => Math.round(value * 5000)), Math.round(offset * 1000)].join();
    if (!planes.has(key)) planes.set(key, [...normal, offset]);
  }
  return [...planes.values()];
}

const depthIn = (planes, point) => {
  let depth = Infinity;
  for (const plane of planes) {
    const distance = plane[3] - plane[0] * point[0] - plane[1] * point[1] - plane[2] * point[2];
    if (distance < depth) depth = distance;
  }
  return depth;
};

/** Corners, middles of the edges and middles of the triangles: a through hole has all its corners on the outside. */
function* samplesOf({ points, triangles }) {
  yield* points;
  for (let index = 0; index < triangles.length; index += 3) {
    const corners = [0, 1, 2].map(corner => points[triangles[index + corner]]);
    yield [0, 1, 2].map(axis => (corners[0][axis] + corners[1][axis] + corners[2][axis]) / 3);
    for (let corner = 0; corner < 3; corner += 1) {
      const next = (corner + 1) % 3;
      // Every edge has two triangles: take it once
      if (triangles[index + corner] < triangles[index + next])
        yield [0, 1, 2].map(axis => (corners[corner][axis] + corners[next][axis]) / 2);
    }
  }
}

/** Edges that point inwards: { from, to, normals }. Vertices at the same place count as one. */
function hollowEdges({ points, triangles }) {
  const same = new Map();
  const number = points.map((point, index) => {
    const key = point.map(value => Math.round(value * 20000)).join();
    if (!same.has(key)) same.set(key, index);
    return same.get(key);
  });
  const half = new Map();
  const result = [];
  for (let index = 0; index < triangles.length; index += 3) {
    const corners = [0, 1, 2].map(corner => number[triangles[index + corner]]);
    const [a, b, c] = corners.map(corner => points[corner]);
    const normal = unit(cross(minus(b, a), minus(c, a)));
    if (!normal) continue;
    for (let corner = 0; corner < 3; corner += 1) {
      const from = corners[corner];
      const to = corners[(corner + 1) % 3];
      const opposite = corners[(corner + 2) % 3];
      const other = half.get(`${to}/${from}`);
      half.set(`${from}/${to}`, { normal, opposite });
      if (!other || dot(normal, other.normal) > 0.99999) continue;
      if (dot(normal, minus(points[other.opposite], points[from])) > 1e-6)
        result.push({ from: points[from], to: points[to], normals: [normal, other.normal] });
    }
  }
  return result;
}

function measure(solid) {
  const mesh = readMesh(solid);
  const hull = solid.hull();
  const planes = planesOf(readMesh(hull));
  const extra = hull.volume() - solid.volume();
  let depth = 0;
  let deepest = null;
  for (const point of samplesOf(mesh)) {
    const inside = depthIn(planes, point);
    if (inside > depth) {
      depth = inside;
      deepest = point;
    }
  }
  return { solid, hull, mesh, planes, extra, depth, deepest, hollow: depth > 0 ? hollowEdges(mesh) : [] };
}

/**
 * Planes worth trying, group after group: through the hollow edge nearest to the deepest point, halving its angle or going
 * on with a face; then the next nearest edges; at last straight through the deepest point.
 */
function* cutsFor(piece) {
  const near = edge => {
    const away = point => Math.hypot(...minus(point, piece.deepest));
    const middle = edge.from.map((value, axis) => (value + edge.to[axis]) / 2);
    return Math.min(away(edge.from), away(edge.to), away(middle)) - 0.001 * Math.max(0, depthIn(piece.planes, middle));
  };
  const edges = piece.hollow
    .map(edge => ({ ...edge, near: near(edge), direction: unit(minus(edge.to, edge.from)) }))
    .filter(edge => edge.direction)
    .sort((a, b) => a.near - b.near)
    .slice(0, OTHER_EDGES);
  for (const { from, direction, normals } of edges) {
    const [first, second] = normals;
    const sum = [0, 1, 2].map(axis => first[axis] + second[axis]);
    const planes = [unit(cross(direction, sum)), first, second].filter(Boolean);
    yield planes.map(normal => [normal, dot(normal, from)]);
  }
  yield [0, 1, 2].map(axis => [[0, 1, 2].map(other => Number(other === axis)), piece.deepest[axis]]);
}

function split(piece) {
  for (const cuts of cutsFor(piece)) {
    const parts = bestCut(piece, cuts);
    if (parts) return parts;
  }
  return null;
}

function bestCut(piece, cuts) {
  let best = null;
  for (const [normal, offset] of cuts) {
    const halves = piece.solid.splitByPlane(normal, offset);
    const parts = halves.flatMap(half => {
      const list = half.isEmpty() ? [] : half.decompose();
      half.delete();
      return list;
    });
    const measured = parts.filter(part => part.volume() > 1e-7).map(measure);
    parts.filter(part => !measured.some(item => item.solid === part)).forEach(part => part.delete());
    // Fewest hollow edges left; between equal cuts the one that empties more of the pockets
    const cost =
      measured.reduce((sum, part) => sum + part.hollow.length, 0) +
      0.02 * measured.length +
      measured.reduce((sum, part) => sum + part.extra, 0) / (piece.extra * 2 + 1e-9);
    if (measured.length > 1 && (!best || cost < best.cost - 1e-6)) {
      best?.measured.forEach(discard);
      best = { cost, measured };
    } else measured.forEach(discard);
  }
  return best?.measured ?? null;
}

function discard(piece) {
  piece.solid.delete();
  piece.hull.delete();
}

/** The flat faces of a convex mesh: [{ normal, corners }]. */
function facesOf({ points, triangles }) {
  const faces = new Map();
  for (let index = 0; index < triangles.length; index += 3) {
    const numbers = [0, 1, 2].map(corner => triangles[index + corner]);
    const [a, b, c] = numbers.map(number => points[number]);
    const normal = unit(cross(minus(b, a), minus(c, a)));
    if (!normal) continue;
    const key = [...normal.map(value => Math.round(value * 2000)), Math.round(dot(normal, a) * 200)].join();
    if (!faces.has(key)) faces.set(key, { normal, numbers: new Set() });
    for (const number of numbers) faces.get(key).numbers.add(number);
  }
  return [...faces.values()].map(({ normal, numbers }) => ({ normal, corners: [...numbers].map(n => points[n]) }));
}

/** Directions from the middle of a face to its corners, in order around it, and the area inside them. */
function around({ normal, corners }) {
  const middle = [0, 1, 2].map(axis => corners.reduce((sum, point) => sum + point[axis], 0) / corners.length);
  const x = unit(minus(corners[0], middle));
  const y = cross(normal, x);
  const flat = corners
    .map(point => [dot(minus(point, middle), x), dot(minus(point, middle), y), point])
    .sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  const areaOf = list =>
    list.reduce((sum, [a, b], index) => {
      const [c, d] = list[(index + 1) % list.length];
      return sum + (a * d - b * c) / 2;
    }, 0);
  return { middle, flat, area: areaOf(flat), areaOf };
}

/**
 * The engine holds a flat face up at four points only, so a round foot would stand on a square and tip too early.
 * A piece with such a face is cut like a cake: every slice then stands on its own points.
 */
function cutRoundFaces(hull) {
  let round = null;
  for (const face of facesOf(readMesh(hull))) {
    if (face.corners.length < 5) continue;
    const { middle, flat, area, areaOf } = around(face);
    const quarter = flat.length / 4;
    const best = Math.max(
      ...Array.from({ length: Math.ceil(quarter) }, (_, shift) =>
        areaOf([0, 1, 2, 3].map(index => flat[Math.floor(shift + index * quarter) % flat.length])),
      ),
    );
    if ((best < area * 0.85 || flat.length > 8) && area > (round?.area ?? 0))
      round = { area, middle, flat, normal: face.normal };
  }
  if (!round) return [cornersOf(hull)];
  const cuts = Math.min(SLICES, Math.ceil(round.flat.length / 2));
  let slices = [hull];
  for (let index = 0; index < cuts; index += 1) {
    const toward = minus(round.flat[Math.floor((index * round.flat.length) / (2 * cuts))][2], round.middle);
    const normal = unit(cross(round.normal, toward));
    const offset = dot(normal, round.middle);
    slices = slices.flatMap(slice => {
      const halves = slice.splitByPlane(normal, offset);
      if (slice !== hull) slice.delete();
      return halves.filter(half => half.volume() > 1e-6 || half.delete());
    });
  }
  const pieces = slices.map(cornersOf);
  slices.forEach(slice => slice !== hull && slice.delete());
  return pieces;
}

/** What a flat floor feels of a part, whatever pockets it has: the corners of its hull. */
export function hullCorners(solid) {
  const full = solid.hull();
  const { min, max } = full.boundingBox();
  // Finely rounded corners would only add points
  const plain = full.simplify(Math.max(0.01, Math.hypot(...minus(max, min)) * 0.0002));
  const hull = plain.hull();
  const { points } = readMesh(hull);
  for (const item of [full, plain, hull]) item.delete();
  return Float32Array.from((points.length > MANY ? outermost(points, MANY * 4) : points).flat());
}

/** The points that lie farthest out in some direction: all sharp corners and an even share of the round ones. */
function outermost(points, directions) {
  const kept = new Set();
  for (let index = 0; index < directions; index += 1) {
    // Spread evenly over a sphere by the golden angle
    const height = 1 - (2 * index + 1) / directions;
    const around = index * Math.PI * (3 - Math.sqrt(5));
    const flat = Math.sqrt(1 - height * height);
    const direction = [flat * Math.cos(around), flat * Math.sin(around), height];
    let [best, far] = [0, -Infinity];
    points.forEach((point, number) => {
      const reach = dot(direction, point);
      if (reach > far) [best, far] = [number, reach];
    });
    kept.add(points[best]);
  }
  return [...kept];
}

/**
 * solid: a Manifold; it is not changed. Returns { pieces: [Float32Array of hull corners], convex, error, complete }.
 * error: the depth in mm of the deepest pocket that is still filled, so a hole can be this much tighter than drawn.
 */
export function convexPieces(solid, limits = {}) {
  const { tolerance, pieces, milliseconds } = { ...LIMITS, ...limits };
  const start = performance.now();
  const open = solid.decompose().map(measure);
  const done = [];
  let complete = true;
  while (open.length) {
    let index = 0;
    for (let other = 1; other < open.length; other += 1) if (open[other].depth > open[index].depth) index = other;
    const [piece] = open.splice(index, 1);
    if (piece.depth <= tolerance) {
      done.push(piece);
      continue;
    }
    const spent = open.length + done.length >= pieces || performance.now() - start > milliseconds;
    const parts = spent ? null : split(piece);
    if (!parts) {
      complete = false;
      done.push(piece);
      continue;
    }
    discard(piece);
    open.push(...parts);
  }
  const error = Math.max(0, ...done.map(piece => piece.depth));
  const total = done.reduce((sum, piece) => sum + piece.hull.volume(), 0);
  const result = done.flatMap(({ hull }) =>
    done.length < 200 && hull.volume() > total * 0.02 ? cutRoundFaces(hull) : [cornersOf(hull)],
  );
  done.forEach(discard);
  return {
    pieces: result,
    convex: done.length === 1 && error < 0.001,
    error,
    complete: complete || error <= tolerance,
  };
}
