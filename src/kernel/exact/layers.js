// Twisted and bent bars. The CAD makes them from layers of one outline; here smooth surfaces run through those layers.

const CORNER = (28 * Math.PI) / 180; // a sharper turn in the outline stays an edge
const SUDDEN = (20 * Math.PI) / 180; // so does a turn that differs this much from the ones beside it
const LAYERS_AT_ONCE = 8; // longer pieces take much longer to compute
const MOST_FACES = 900;

/** The layers of Manifold.extrude(polygons, height, divisions, twist, scaleTop). */
export function layersOf(polygons, height, divisions, twist, [sx, sy], down) {
  const count = Math.max(1, Math.round(divisions) || 1);
  return Array.from({ length: count + 1 }, (_, index) => {
    const part = index / count;
    const angle = (twist * part * Math.PI) / 180;
    const [cosine, sine] = [Math.cos(angle), Math.sin(angle)];
    return polygons.map(polygon =>
      polygon.map(([x, y]) => {
        const [wide, deep] = [x * (1 + (sx - 1) * part), y * (1 + (sy - 1) * part)];
        return [wide * cosine - deep * sine, wide * sine + deep * cosine, down + height * part];
      }),
    );
  });
}

const FEW_POINTS = 48; // enough for one smooth closed curve

/** Leaves out points of a finely drawn outline that has no corners. */
export function thinned(polygons, layers, cornered) {
  const steps = polygons.map(polygon =>
    runsOf(polygon, cornered) ? 1 : Math.max(1, Math.floor(polygon.length / FEW_POINTS)),
  );
  const thin = contours => contours.map((points, contour) => points.filter((_, index) => index % steps[contour] === 0));
  return { polygons: thin(polygons), layers: layers.map(thin) };
}

/** How far the flat triangles between layers stand from the smooth surface. */
export function sagOf(layers) {
  let most = 0;
  for (let index = 1; index < layers.length; index += 1)
    layers[index].forEach((points, contour) =>
      points.forEach((point, number) => {
        const next = (number + 1) % points.length;
        const below = layers[index - 1][contour];
        const bend = point.map((value, axis) => value + below[next][axis] - points[next][axis] - below[number][axis]);
        most = Math.max(most, Math.hypot(...bend) / 4);
      }),
    );
  for (let index = 1; index < layers.length - 1; index += 1)
    layers[index].forEach((points, contour) =>
      points.forEach((point, number) => {
        const [before, after] = [layers[index - 1][contour][number], layers[index + 1][contour][number]];
        most = Math.max(most, Math.hypot(...point.map((value, axis) => before[axis] + after[axis] - 2 * value)) / 8);
      }),
    );
  return Math.min(most, 1);
}

/** Splits a closed outline at its corners: [[first, ..., last]] as point numbers. No corner: one closed run. */
function runsOf(polygon, cornered = false) {
  const count = polygon.length;
  const turns = polygon.map((point, index) => {
    const before = polygon[(index + count - 1) % count];
    const after = polygon[(index + 1) % count];
    const [ux, uy] = [point[0] - before[0], point[1] - before[1]];
    const [vx, vy] = [after[0] - point[0], after[1] - point[1]];
    return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  });
  const corners = turns.flatMap((turn, index) => {
    const beside = (turns[(index + count - 1) % count] + turns[(index + 1) % count]) / 2;
    return cornered || Math.abs(turn) > CORNER || Math.abs(turn - beside) > SUDDEN ? [index] : [];
  });
  if (!corners.length) return null;
  return corners.map((start, place) => {
    const end = place + 1 < corners.length ? corners[place + 1] : corners[0] + count;
    return Array.from({ length: end - start + 1 }, (_, step) => (start + step) % count);
  });
}

/** Layer numbers where one smooth piece ends: after a few layers, and wherever the bar turns or stretches at once. */
function stopsOf(layers) {
  const middle = layers.map(([points]) =>
    [0, 1, 2].map(axis => points.reduce((sum, point) => sum + point[axis], 0) / points.length),
  );
  const steps = middle.slice(1).map((point, index) => point.map((value, axis) => value - middle[index][axis]));
  const turn = index => {
    const [a, b] = [steps[index - 1], steps[index]];
    const [first, second] = [Math.hypot(...a), Math.hypot(...b)];
    const cosine = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (first * second || 1);
    return { angle: Math.acos(Math.max(-1, Math.min(1, cosine))), stretch: Math.max(first / second, second / first) };
  };
  const turns = steps.map((_, index) => (index ? turn(index) : { angle: 0, stretch: 1 }));
  const stops = [0];
  for (let index = 1; index < layers.length - 1; index += 1) {
    const { angle, stretch } = turns[index];
    const around = Math.min(turns[index - 1].angle, turns[index + 1]?.angle ?? 0);
    const sudden = stretch > 1.8 || angle - around > 0.12;
    if (sudden || index - stops.at(-1) >= LAYERS_AT_ONCE) stops.push(index);
  }
  return [...stops, layers.length - 1];
}

/** Returns a function that builds the solid, or nothing when the layers are too many for smooth surfaces. */
export function smoothBar(brep, outlines, allLayers, cornered = false) {
  const { polygons, layers } = thinned(outlines, allLayers, cornered);
  const { occt } = brep;
  const runs = polygons.map(polygon => runsOf(polygon, cornered));
  const stops = stopsOf(layers);
  const pieces = stops.length - 1;
  if (pieces * runs.reduce((sum, list) => sum + (list?.length ?? 1), 0) > MOST_FACES) return null;
  if (polygons.some((polygon, index) => !runs[index] && polygon.length < 8)) return null;

  const point = ([x, y, z]) => ({ x, y, z });
  function wire(layer, contour) {
    const points = layers[layer][contour];
    if (!runs[contour]) return occt.makeWire([occt.interpolatePoints(points.map(point), true)]);
    return occt.makeWire(
      runs[contour].map(run =>
        run.length === 2
          ? occt.makeLineEdge(point(points[run[0]]), point(points[run[1]]))
          : occt.interpolatePoints(
              run.map(number => point(points[number])),
              false,
            ),
      ),
    );
  }

  function tube(contour) {
    const sides = [];
    let [bottom, top] = [];
    for (let piece = 0; piece < pieces; piece += 1) {
      const [start, end] = [stops[piece], stops[piece + 1]];
      const wires = [];
      for (let layer = start; layer <= end; layer += 1) wires.push(wire(layer, contour));
      sides.push(...occt.getSubShapes(occt.loft(wires, false, wires.length === 2), 'face'));
      if (!start) [bottom] = wires;
      top = wires.at(-1);
    }
    return occt.sewAndSolidify([...sides, occt.makeFace(bottom), occt.makeFace(top)], 1e-3);
  }

  return () => {
    const tubes = polygons.map((_, contour) => tube(contour));
    return tubes.length > 1 ? occt.cutAll(tubes[0], tubes.slice(1)) : tubes[0];
  };
}
