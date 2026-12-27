// Mass, centre of gravity and inertia tensor from a list of simple bodies.

import { add, scale, subtract } from './math.js';

function boxInertia(mass, size) {
  const [x, y, z] = size;
  return [
    [(mass / 12) * (y * y + z * z), 0, 0],
    [0, (mass / 12) * (x * x + z * z), 0],
    [0, 0, (mass / 12) * (x * x + y * y)],
  ];
}

// Slender rod from one point to another
function rodInertia(mass, from, to) {
  const direction = subtract(to, from);
  const squared = direction[0] ** 2 + direction[1] ** 2 + direction[2] ** 2;
  return [0, 1, 2].map(row => {
    return [0, 1, 2].map(column => {
      const identity = row === column ? squared : 0;
      return (mass / 12) * (identity - direction[row] * direction[column]);
    });
  });
}

function shiftInertia(inertia, mass, offset) {
  const squared = offset[0] ** 2 + offset[1] ** 2 + offset[2] ** 2;
  return inertia.map((row, i) => {
    return row.map((value, j) => value + mass * ((i === j ? squared : 0) - offset[i] * offset[j]));
  });
}

// body: { name, mass kg, position m, size m } or { name, mass, from, to }
export function combineBodies(bodies) {
  let mass = 0;
  let weighted = [0, 0, 0];
  for (const body of bodies) {
    const centre = body.from ? scale(add(body.from, body.to), 0.5) : body.position;
    mass += body.mass;
    weighted = add(weighted, scale(centre, body.mass));
  }
  const centreOfGravity = mass > 0 ? scale(weighted, 1 / mass) : [0, 0, 0];
  let inertia = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (const body of bodies) {
    const centre = body.from ? scale(add(body.from, body.to), 0.5) : body.position;
    const own = body.from ? rodInertia(body.mass, body.from, body.to) : boxInertia(body.mass, body.size ?? [0, 0, 0]);
    const moved = shiftInertia(own, body.mass, subtract(centre, centreOfGravity));
    inertia = inertia.map((row, i) => row.map((value, j) => value + moved[i][j]));
  }
  return { mass, centreOfGravity, inertia };
}
