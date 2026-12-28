// From shapes to a finished skin: surface, even triangles, colour areas, normals. Weights are added by weights.js.

import { cutRegions, pickRegion, softNormals } from './regions.js';
import { remesh } from './remesh.js';
import { extract } from './surface.js';
import { soften } from './shapes.js';

const boundsOf = shape => ({
  min: shape.center.map(value => value - shape.reach),
  max: shape.center.map(value => value + shape.reach),
});

/**
 * regions: [{ id, name, shape, plain? }]. plain: the shape without fine grooves, for the first coarse surface. crease: how sharply the areas meet. sizeAt: wanted edge length at a place.
 * Returns { whole: { positions, indices, labels }, distance }.
 */
export function skinOf(regions, { step, sizeAt, crease = 3, onProgress = () => {} }) {
  const shapes = regions.map(region => region.shape);
  const together = list => (x, y, z) => {
    let result = Infinity;
    for (const { center, reach, distance: own } of list) {
      const away = Math.hypot(x - center[0], y - center[1], z - center[2]) - reach;
      if (away > result + crease) continue;
      const value = own(x, y, z);
      result = result === Infinity ? value : soften(result, value, crease);
    }
    return result === Infinity ? 1e3 : result;
  };
  const distance = together(shapes);
  const boxes = shapes.map(boundsOf);
  const bounds = {
    min: [0, 1, 2].map(axis => Math.min(...boxes.map(box => box.min[axis]))),
    max: [0, 1, 2].map(axis => Math.max(...boxes.map(box => box.max[axis]))),
  };
  onProgress('Gövde çiziliyor');
  const rough = extract(together(regions.map(region => region.plain ?? region.shape)), bounds, step);
  onProgress('Yüzey düzenleniyor');
  const even = remesh(rough, distance, sizeAt);
  const labelAt = (x, y, z) => {
    let best = 0;
    let least = Infinity;
    shapes.forEach((shape, index) => {
      const value = shape.distance(x, y, z);
      if (value < least) [least, best] = [value, index];
    });
    return best;
  };
  return { whole: cutRegions(even, labelAt), distance };
}

/** A small body of one colour, such as an eye. */
export function simpleSkin(shape, step) {
  const rough = extract(shape.distance, boundsOf(shape), step);
  const { positions, indices } = remesh(rough, shape.distance, () => step * 1.25, { rounds: 3 });
  const points = Float32Array.from(positions);
  const corners = Uint32Array.from(indices);
  return { positions: points, indices: corners, normals: softNormals(points, corners) };
}

/** Splits the whole skin into one mesh for every colour area. */
export function skinParts(whole, regions) {
  return regions.flatMap(({ id, name, roughness }, label) => {
    const part = pickRegion(whole, label);
    if (!part.source.length) return [];
    return [{ name, colorOf: id, roughness, ...part, normals: softNormals(part.positions, part.indices) }];
  });
}
