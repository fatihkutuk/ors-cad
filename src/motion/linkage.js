// Planar closed-loop linkage solver. Bodies are [x, y, angle]; joints are equations between them.
// Positions come from Newton iteration, started from the last known pose while the driver moves in small steps.
// A driver value where the bodies can no longer follow (dead point, link too short) is reported as a limit.

const rotate = (angle, [x, y]) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c * x - s * y, s * x + c * y];
};

/** World position of a point drawn on a body */
export function pointOn(pose, local) {
  const [x, y] = rotate(pose[2], local);
  return [pose[0] + x, pose[1] + y];
}

// Every joint adds rows: value and derivative for each body it touches.
// dPoint/dAngle of a local point is its rotated vector turned by 90 degrees.
const JOINTS = {
  // Two points stay together: { type: 'pin', a, b, at: [point on a, point on b] }
  pin(joint, pose, row) {
    const ra = rotate(pose(joint.a)[2], joint.at[0]);
    const rb = rotate(pose(joint.b)[2], joint.at[1]);
    const a = pose(joint.a);
    const b = pose(joint.b);
    row(a[0] + ra[0] - b[0] - rb[0], [
      [joint.a, 1, 0, -ra[1]],
      [joint.b, -1, 0, rb[1]],
    ]);
    row(a[1] + ra[1] - b[1] - rb[1], [
      [joint.a, 0, 1, ra[0]],
      [joint.b, 0, -1, -rb[0]],
    ]);
  },
  // Point of b runs along a line of a: { type: 'slot', a, b, line: [point, direction], at: point on b }
  slot(joint, pose, row) {
    const a = pose(joint.a);
    const b = pose(joint.b);
    const base = rotate(a[2], joint.line[0]);
    const along = rotate(a[2], joint.line[1]);
    const normal = [-along[1], along[0]];
    const rb = rotate(b[2], joint.at);
    const gap = [b[0] + rb[0] - a[0] - base[0], b[1] + rb[1] - a[1] - base[1]];
    const value = gap[0] * normal[0] + gap[1] * normal[1];
    // d(normal)/d(angle) = -along, d(base)/d(angle) = [-base.y, base.x]
    const turnA = -(gap[0] * along[0] + gap[1] * along[1]) + base[1] * normal[0] - base[0] * normal[1];
    const turnB = -rb[1] * normal[0] + rb[0] * normal[1];
    row(value, [
      [joint.a, -normal[0], -normal[1], turnA],
      [joint.b, normal[0], normal[1], turnB],
    ]);
  },
  // Angles keep a ratio: angle(b) = ratio × angle(a) + offset
  ratio(joint, pose, row) {
    row(pose(joint.b)[2] - joint.ratio * pose(joint.a)[2] - (joint.offset || 0), [
      [joint.a, 0, 0, -joint.ratio],
      [joint.b, 0, 0, 1],
    ]);
  },
  // Straight guide without rotation: a slot plus equal angles
  slide(joint, pose, row) {
    JOINTS.slot(joint, pose, row);
    row(pose(joint.b)[2] - pose(joint.a)[2] - (joint.offset || 0), [
      [joint.a, 0, 0, -1],
      [joint.b, 0, 0, 1],
    ]);
  },
};

const DRIVERS = {
  // Body turns with the driver value
  turn(driver, q, pose, row) {
    row(pose(driver.body)[2] - (driver.start || 0) - q * (driver.ratio ?? 1), [[driver.body, 0, 0, 1]]);
  },
  // Point of the body is carried to path(q)
  carry(driver, q, pose, row) {
    const p = pose(driver.body);
    const r = rotate(p[2], driver.at);
    const target = driver.path(q);
    row(p[0] + r[0] - target[0], [[driver.body, 1, 0, -r[1]]]);
    row(p[1] + r[1] - target[1], [[driver.body, 0, 1, r[0]]]);
  },
};

/** Solves A x = b in place with partial pivoting. Returns null when the matrix is singular. */
export function solveLinear(A, b) {
  const n = b.length;
  const scale = Math.max(...A.map(line => Math.max(...line.map(Math.abs)))) || 1;
  let smallest = Infinity;
  for (let c = 0; c < n; c++) {
    let best = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[best][c])) best = r;
    const pivot = Math.abs(A[best][c]);
    smallest = Math.min(smallest, pivot / scale);
    if (pivot < 1e-10 * scale) return null;
    [A[c], A[best]] = [A[best], A[c]];
    [b[c], b[best]] = [b[best], b[c]];
    for (let r = c + 1; r < n; r++) {
      const k = A[r][c] / A[c][c];
      if (!k) continue;
      for (let j = c; j < n; j++) A[r][j] -= k * A[c][j];
      b[r] -= k * b[c];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = b[r];
    for (let j = r + 1; j < n; j++) sum -= A[r][j] * x[j];
    x[r] = sum / A[r][r];
  }
  return { x, smallest };
}

/**
 * bodies: { name: [x, y, angle] } first guess of every moving body. The body "ground" never moves.
 * joints: see JOINTS. drivers: see DRIVERS. As many equations as unknowns are needed (3 per body).
 */
export function createLinkage({ bodies, joints, drivers, tolerance = 1e-9 }) {
  const names = Object.keys(bodies);
  const index = new Map(names.map((name, i) => [name, i * 3]));
  const size = names.length * 3;
  const first = names.flatMap(name => bodies[name]);
  const lengthScale = Math.max(1, ...first.map(Math.abs));

  function equations(state, q) {
    const values = [];
    const matrix = [];
    const pose = name => {
      if (name === 'ground') return [0, 0, 0];
      const i = index.get(name);
      if (i === undefined) throw new Error(`Unknown body: ${name}`);
      return [state[i], state[i + 1], state[i + 2]];
    };
    const row = (value, parts) => {
      const line = new Array(size).fill(0);
      for (const [name, dx, dy, da] of parts) {
        const i = index.get(name);
        if (i === undefined) continue;
        line[i] += dx;
        line[i + 1] += dy;
        line[i + 2] += da;
      }
      values.push(value);
      matrix.push(line);
    };
    for (const joint of joints) JOINTS[joint.type](joint, pose, row);
    for (const driver of drivers) DRIVERS[driver.type](driver, q, pose, row);
    if (values.length !== size) throw new Error(`Linkage has ${values.length} equations for ${size} unknowns`);
    return { values, matrix };
  }

  /** One Newton solve from a nearby state. Returns null when it does not converge. */
  function solve(q, guess = first) {
    let state = [...guess];
    for (let i = 0; i < 30; i++) {
      const { values, matrix } = equations(state, q);
      const error = Math.max(...values.map(Math.abs));
      const step = solveLinear(
        matrix,
        values.map(v => -v),
      );
      if (error < tolerance * lengthScale) return { state, condition: step ? step.smallest : 0 };
      if (!step) return null;
      const largest = Math.max(...step.x.map(Math.abs));
      const damp = largest > lengthScale ? lengthScale / largest : 1;
      state = state.map((v, j) => v + step.x[j] * damp);
      if (!state.every(Number.isFinite)) return null;
    }
    return null;
  }

  // A jump much larger than the driver step means Newton landed on the other assembly mode
  const jumped = (a, b, dq) =>
    a.some(
      (v, i) =>
        Math.abs(v - b[i]) > (i % 3 === 2 ? 12 * Math.abs(dq) + 0.02 : (12 * Math.abs(dq) + 0.02) * lengthScale),
    );

  /**
   * Follows the driver from `from` to `to`. Steps are halved near trouble.
   * Returns { samples: [{ q, state, condition }], limit } where limit is the driver value it could not pass, or null.
   */
  function track(from, to, steps = 180, guess = first) {
    const start = solve(from, guess);
    if (!start) return { samples: [], limit: from };
    const samples = [{ q: from, ...start }];
    const full = (to - from) / steps;
    let q = from;
    let state = start.state;
    for (let i = 1; i <= steps; i++) {
      const target = from + full * i;
      let step = target - q;
      while (Math.abs(target - q) > 1e-12) {
        const next = Math.abs(target - q) < Math.abs(step) ? target : q + step;
        const found = solve(next, state);
        if (found && !jumped(found.state, state, next - q)) {
          q = next;
          state = found.state;
          samples.push({ q, ...found });
          continue;
        }
        step /= 2;
        if (Math.abs(step) < 1e-7) return { samples, limit: q };
      }
    }
    return { samples, limit: null };
  }

  const read = state =>
    Object.fromEntries(
      names.map(name => {
        const i = index.get(name);
        return [name, [state[i], state[i + 1], state[i + 2]]];
      }),
    );

  /**
   * Pose function over a driver range. Samples are kept once, later calls polish the nearest one.
   * periodic: the driver may turn for ever; the value is folded into one turn and the bodies come back to their place.
   */
  function motion(from, to, { steps = 240, periodic = false, guess } = {}) {
    const { samples, limit } = track(from, to, steps, guess);
    if (limit !== null) {
      const error = new Error(`Linkage stops at driver value ${limit}`);
      error.limit = limit;
      throw error;
    }
    const span = to - from;
    return q => {
      const turns = periodic ? Math.floor((q - from) / span) : 0;
      const value = periodic ? q - turns * span : Math.min(Math.max(q, Math.min(from, to)), Math.max(from, to));
      let low = 0;
      let high = samples.length - 1;
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if ((samples[middle].q - value) * Math.sign(span) <= 0) low = middle;
        else high = middle;
      }
      const near = Math.abs(samples[low].q - value) < Math.abs(samples[high].q - value) ? samples[low] : samples[high];
      return read((solve(value, near.state) || near).state);
    };
  }

  return {
    solve: (q, guess) => {
      const r = solve(q, guess);
      return r && read(r.state);
    },
    track,
    motion,
    read,
  };
}

/** Driver values between `from` and `to` that the linkage can really reach, starting at `start` */
export function reachableRange(linkage, start, from, to, steps = 180) {
  const down = linkage.track(start, from, steps);
  const up = linkage.track(start, to, steps);
  return [down.limit ?? from, up.limit ?? to];
}

/** True when a crank can turn all the way round (Grashof, crank shortest and next to the ground link) */
export function crankTurnsFully(crank, coupler, rocker, ground) {
  const lengths = [crank, coupler, rocker, ground];
  const short = Math.min(...lengths);
  const long = Math.max(...lengths);
  const sum = lengths.reduce((a, b) => a + b, 0);
  return short + long <= sum - short - long + 1e-9 && (short === crank || short === ground);
}
