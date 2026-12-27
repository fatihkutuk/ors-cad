// Closed triangle mesh of a propeller, from the blade sections of the flight engine.
// Used by the 3D view, the simulator and the CAD export.

import { bladeSections, typicalGeometry } from './engine/index.js';

/** geometry of the blade in the form bladeSections wants it. */
export function bladeGeometry(propeller, spec) {
  if (spec?.geometry) return { diameter: propeller.diameter, blades: propeller.blades, ...spec.geometry };
  return typicalGeometry(propeller);
}

function pushLoft(positions, indices, sections, turn) {
  const first = positions.length / 3;
  const count = sections[0].points.length;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  for (const section of sections) {
    for (const [x, y, z] of section.points) positions.push(x * cos - y * sin, x * sin + y * cos, z);
  }
  const at = (ring, point) => first + ring * count + (point % count);
  for (let ring = 0; ring + 1 < sections.length; ring += 1) {
    for (let point = 0; point < count; point += 1) {
      indices.push(at(ring, point), at(ring + 1, point), at(ring + 1, point + 1));
      indices.push(at(ring, point), at(ring + 1, point + 1), at(ring, point + 1));
    }
  }
  for (const [ring, flip] of [
    [0, true],
    [sections.length - 1, false],
  ]) {
    for (let point = 1; point + 1 < count; point += 1) {
      const triangle = [at(ring, 0), at(ring, point), at(ring, point + 1)];
      indices.push(...(flip ? triangle : triangle.reverse()));
    }
  }
}

/** Signed volume; negative when the triangles face inward. */
export function meshVolume({ positions, indices }) {
  let volume = 0;
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(corner =>
      positions.slice(indices[index + corner] * 3, indices[index + corner] * 3 + 3),
    );
    volume +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return volume / 6;
}

function faceOutward(mesh) {
  if (meshVolume(mesh) >= 0) return mesh;
  const { indices } = mesh;
  for (let index = 0; index < indices.length; index += 3) {
    [indices[index + 1], indices[index + 2]] = [indices[index + 2], indices[index + 1]];
  }
  return mesh;
}

/** One closed mesh per blade, in mm, around the z axis. spin: 1 counter-clockwise, -1 clockwise. */
export function bladeMeshes(propeller, spec, spin = 1) {
  const sections = bladeSections(bladeGeometry(propeller, spec), { direction: spin >= 0 ? 'ccw' : 'cw' })
    // The outline ends where it starts; drop the repeated point so that the ring closes once
    .map(section => ({ ...section, points: dropRepeat(section.points) }));
  return Array.from({ length: propeller.blades }, (_, blade) => {
    const mesh = { positions: [], indices: [] };
    pushLoft(mesh.positions, mesh.indices, sections, (blade * 2 * Math.PI) / propeller.blades);
    return faceOutward(mesh);
  });
}

function dropRepeat(points) {
  const [first] = points;
  const last = points[points.length - 1];
  const same = first.every((value, axis) => Math.abs(value - last[axis]) < 1e-6);
  return same ? points.slice(0, -1) : points;
}

/** Radius and height of the hub in mm. */
export function hubSize(propeller, shaftDiameter = 5) {
  const radius = Math.max(shaftDiameter / 2 + 2, propeller.radius * 1000 * 0.11);
  const root = propeller.radius * 1000 * 0.15;
  return {
    radius: Math.max(radius, root * 0.9),
    height: Math.max(4, propeller.radius * 1000 * 0.075),
    bore: shaftDiameter,
  };
}
