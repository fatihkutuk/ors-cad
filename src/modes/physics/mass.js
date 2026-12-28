// Mass, centre of mass and inertia of a closed mesh, worked out exactly from its triangles.
// The collision shape is only an approximation, so it never decides how heavy a part is.
// Lengths in millimetres, mass in kilograms, inertia in kg mm².

const DENSITY_UNIT = 1e-9; // kg/m³ to kg/mm³

/** { volume, centre, inertia }: inertia is a 3x3 matrix about the centre for a density of 1 (mm⁵). */
export function solidProperties(positions, indices) {
  // Around the first point instead of the origin: a part far away would lose digits
  const origin = [positions[0], positions[1], positions[2]];
  let volume = 0;
  const first = [0, 0, 0];
  const second = [0, 0, 0]; // integrals of x², y², z²
  const mixed = [0, 0, 0]; // integrals of xy, yz, zx
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [0, 1, 2].map(corner =>
      [0, 1, 2].map(axis => positions[indices[index + corner] * 3 + axis] - origin[axis]),
    );
    // Six times the tetrahedron between the triangle and the origin
    const six =
      a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    volume += six / 6;
    for (let axis = 0; axis < 3; axis += 1) {
      const next = (axis + 1) % 3;
      const sum = a[axis] + b[axis] + c[axis];
      const other = a[next] + b[next] + c[next];
      first[axis] += (six / 24) * sum;
      second[axis] += (six / 120) * (a[axis] ** 2 + b[axis] ** 2 + c[axis] ** 2 + sum ** 2);
      mixed[axis] += (six / 120) * (a[axis] * a[next] + b[axis] * b[next] + c[axis] * c[next] + sum * other);
    }
  }
  const middle = first.map(value => value / volume);
  const square = second.map((value, axis) => value - volume * middle[axis] ** 2);
  const product = mixed.map((value, axis) => value - volume * middle[axis] * middle[(axis + 1) % 3]);
  return {
    volume,
    centre: middle.map((value, axis) => value + origin[axis]),
    inertia: [
      [square[1] + square[2], -product[0], -product[2]],
      [-product[0], square[0] + square[2], -product[1]],
      [-product[2], -product[1], square[0] + square[1]],
    ],
  };
}

/** { volume, centre, inertia } when only a share of the cavity is filled: the whole part less what is missing inside. */
function withInfill(solid, share) {
  const { cavity } = solid;
  if (!cavity || share >= 1) return solid;
  const missing = cavity.volume * (1 - share);
  const volume = solid.volume - missing;
  const centre = solid.centre.map((value, axis) => (value * solid.volume - cavity.centre[axis] * missing) / volume);
  // Steiner: each about its own middle, moved to the common one
  const moved = (own, amount, scale) => {
    const arm = own.centre.map((value, axis) => value - centre[axis]);
    const square = arm.reduce((sum, value) => sum + value * value, 0);
    return own.inertia.map((row, r) =>
      row.map((value, c) => value * scale + amount * ((r === c ? square : 0) - arm[r] * arm[c])),
    );
  };
  const [whole, gone] = [moved(solid, solid.volume, 1), moved(cavity, missing, 1 - share)];
  return { volume, centre, inertia: whole.map((row, r) => row.map((value, c) => value - gone[r][c])) };
}

/**
 * { mass, centre, inertia } of a part. solid: partSolid() of part-solid.js. material: see materials.js. infill (0 to 100) counts only for printed
 * materials: the wall is solid, the inside is filled evenly. massInGrams, when given, replaces the calculated mass; the inertia follows it.
 */
export function massOf(solid, { material, infill = 100, massInGrams = null }) {
  const { volume, centre, inertia } = withInfill(solid, material.printed ? infill / 100 : 1);
  const mass = massInGrams ? massInGrams / 1000 : volume * material.density * DENSITY_UNIT;
  return { mass, centre, inertia: inertia.map(row => row.map(value => (value * mass) / volume)) };
}

/** Turns a symmetric matrix into { moments: [3], frame: [x, y, z, w] } by Jacobi rotations. */
export function principalAxes(matrix) {
  const a = matrix.map(row => [...row]);
  const axes = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const size = Math.abs(a[0][0]) + Math.abs(a[1][1]) + Math.abs(a[2][2]);
  for (let round = 0; round < 30; round += 1) {
    const [p, q] = [
      [0, 1],
      [0, 2],
      [1, 2],
    ].reduce((best, pair) => (Math.abs(a[pair[0]][pair[1]]) > Math.abs(a[best[0]][best[1]]) ? pair : best));
    if (Math.abs(a[p][q]) <= size * 1e-14) break;
    const angle = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]);
    const [cosine, sine] = [Math.cos(angle), Math.sin(angle)];
    for (let k = 0; k < 3; k += 1) {
      const [left, right] = [a[k][p], a[k][q]];
      a[k][p] = cosine * left - sine * right;
      a[k][q] = sine * left + cosine * right;
    }
    for (let k = 0; k < 3; k += 1) {
      const [upper, lower] = [a[p][k], a[q][k]];
      a[p][k] = cosine * upper - sine * lower;
      a[q][k] = sine * upper + cosine * lower;
      const [left, right] = [axes[k][p], axes[k][q]];
      axes[k][p] = cosine * left - sine * right;
      axes[k][q] = sine * left + cosine * right;
    }
  }
  return { moments: [a[0][0], a[1][1], a[2][2]], frame: matrixToQuaternion(axes) };
}

/** A rotation matrix given row by row, to [x, y, z, w]. */
function matrixToQuaternion(m) {
  const trace = m[0][0] + m[1][1] + m[2][2];
  if (trace > 0) {
    const s = 2 * Math.sqrt(trace + 1);
    return [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4];
  }
  const i = [0, 1, 2].reduce((best, axis) => (m[axis][axis] > m[best][best] ? axis : best));
  const j = (i + 1) % 3;
  const k = (i + 2) % 3;
  const s = 2 * Math.sqrt(1 + m[i][i] - m[j][j] - m[k][k]);
  const result = [0, 0, 0, (m[k][j] - m[j][k]) / s];
  result[i] = s / 4;
  result[j] = (m[j][i] + m[i][j]) / s;
  result[k] = (m[k][i] + m[i][k]) / s;
  return result;
}
