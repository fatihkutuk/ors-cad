// Sketch constraints and their solver. DOM-free.
// A constraint is { type, refs, value?, ... } and is stored in the document next to the shapes (see shapes.js for references).
// The solver looks for the nearest drawing that satisfies every constraint: a minimum-movement Gauss-Newton iteration.
// "Held" references are made heavy, so they stay where they are while the others move to them.
import { arcInfo, cross, distance, dot, length, round6, sub } from './geometry.js';
import { edgeCount, isNumeric, normalizeShape, pointCount } from './shapes.js';

const DEG = Math.PI / 180;
const HEAVY = 1e-8;
const SOLVED = 1e-5;
const key = JSON.stringify;

export const CONSTRAINT_NAMES = {
  horizontal: 'Yatay',
  vertical: 'Dikey',
  parallel: 'Paralel',
  perpendicular: 'Dik',
  equal: 'Eşit',
  tangent: 'Teğet',
  concentric: 'Eş merkez',
  coincident: 'Çakışık',
  midpoint: 'Orta nokta',
  fixed: 'Sabit',
  dimension: 'Ölçü',
};

// What each constraint can be attached to
const RULES = {
  horizontal: ['line', 'point point'],
  vertical: ['line', 'point point'],
  parallel: ['line line'],
  perpendicular: ['line line'],
  equal: ['line line', 'arc arc'],
  tangent: ['line arc', 'arc line', 'arc arc'],
  concentric: ['arc arc', 'point arc', 'arc point'],
  coincident: ['point point', 'point line', 'point arc'],
  midpoint: ['point line'],
  fixed: ['point', 'line', 'arc'],
  dimension: [
    'line',
    'arc',
    'point point',
    'point line',
    'line point',
    'line line',
    'point arc',
    'arc point',
    'line arc',
    'arc line',
    'arc arc',
  ],
};

function fail(message, extra) {
  return Object.assign(new Error(message), extra);
}

// --- references

// 'point', 'line' or 'arc' (full circles too); null when the reference no longer exists
export function refKind(shapes, ref) {
  if (ref[0] === 'origin') return 'point';
  if (ref[0] === 'xAxis' || ref[0] === 'yAxis') return 'line';
  const s = shapes.find(q => q.id === ref[0]);
  if (!s || !isNumeric(s)) return null;
  const i = ref[2];
  if (ref[1] === 'point') return i < pointCount(s) ? 'point' : null;
  if (i >= edgeCount(s)) return null;
  const curved = s.type === 'circle' || (s.type === 'slot' && i % 2 === 1) || (s.type === 'polygon' && !!s.n[i][2]);
  if (ref[1] === 'center') return curved ? 'point' : null;
  return curved ? 'arc' : 'line';
}

// References of an edge's two end points; empty when the shape has no draggable points there
export function edgeEnds(shapes, ref) {
  const s = shapes.find(q => q.id === ref[0]);
  if (!s || ref[1] !== 'edge') return [];
  const i = ref[2];
  if (s.type === 'polygon')
    return [
      [s.id, 'point', i],
      [s.id, 'point', (i + 1) % s.n.length],
    ];
  if (s.type === 'rect')
    return [
      [s.id, 'point', i],
      [s.id, 'point', (i + 1) % 4],
    ];
  if (s.type === 'regular')
    return [
      [s.id, 'point', i + 1],
      [s.id, 'point', ((i + 1) % s.k) + 1],
    ];
  return [];
}

// --- shapes <-> solver variables

// mobility: how easily a variable moves. Bulges and angles are scaled so that they count in millimetres.
function openVariables(shapes) {
  const values = [];
  const mobility = [];
  const slots = new Map();
  const push = (v, m = 1) => {
    values.push(v);
    mobility.push(m);
  };
  for (const s of shapes) {
    const slot = { shape: s, offset: values.length, bulges: {} };
    slots.set(s.id, slot);
    if (s.type === 'polygon') {
      for (const p of s.n) {
        push(p[0]);
        push(p[1]);
      }
      s.n.forEach((p, i) => {
        if (!p[2]) return;
        const chord = distance(s.n[(i + 1) % s.n.length], p) || 1;
        slot.bulges[i] = values.length;
        push(p[2], (2 / chord) ** 2);
      });
    } else if (s.type === 'rect' || s.type === 'slot') {
      for (const v of [...s.a, ...s.b]) push(v);
      if (s.type === 'slot') push(s.r);
    } else {
      push(s.m[0]);
      push(s.m[1]);
      push(s.r);
      if (s.type === 'regular') push((s.angle || 0) * DEG, 1 / Math.max(1, s.r) ** 2);
    }
    slot.count = values.length - slot.offset;
  }
  return { values, mobility, slots };
}

function closeVariables(shapes, x, slots) {
  return shapes.map(s => {
    const slot = s.id == null ? null : slots.get(s.id);
    if (!slot) return s;
    const at = i => round6(x[slot.offset + i]);
    const out = structuredClone(s);
    if (s.type === 'polygon') {
      out.n = s.n.map((_, i) => {
        const bulge = slot.bulges[i];
        return bulge === undefined
          ? [at(2 * i), at(2 * i + 1)]
          : [at(2 * i), at(2 * i + 1), Math.round(x[bulge] * 1e9) / 1e9];
      });
    } else if (s.type === 'rect' || s.type === 'slot') {
      out.a = [at(0), at(1)];
      out.b = [at(2), at(3)];
      if (s.type === 'slot') out.r = at(4);
    } else {
      out.m = [at(0), at(1)];
      out.r = at(2);
      if (s.type === 'regular') out.angle = round6(x[slot.offset + 3] / DEG);
    }
    return out;
  });
}

// Reads a reference from the variables: { vars: indices it depends on, get: x => point | { a, b, bulge?, center?, radius? } }
function reader(slots, ref) {
  if (ref[0] === 'origin') return { vars: [], get: () => [0, 0] };
  if (ref[0] === 'xAxis') return { vars: [], get: () => ({ a: [0, 0], b: [10, 0] }) };
  if (ref[0] === 'yAxis') return { vars: [], get: () => ({ a: [0, 0], b: [0, 10] }) };
  const { shape: s, offset: o, bulges, count } = slots.get(ref[0]);
  const [, kind, i] = ref;
  const pair = j => [o + 2 * j, o + 2 * j + 1];
  const point = (x, j) => [x[o + 2 * j], x[o + 2 * j + 1]];
  const all = Array.from({ length: count }, (_, j) => o + j);

  if (s.type === 'polygon') {
    if (kind === 'point') return { vars: pair(i), get: x => point(x, i) };
    const j = (i + 1) % s.n.length;
    const bulge = bulges[i];
    if (bulge === undefined) return { vars: [...pair(i), ...pair(j)], get: x => ({ a: point(x, i), b: point(x, j) }) };
    const arc = x => ({
      a: point(x, i),
      b: point(x, j),
      bulge: x[bulge],
      ...arcInfo(point(x, i), point(x, j), x[bulge]),
    });
    return { vars: [...pair(i), ...pair(j), bulge], get: kind === 'center' ? x => arc(x).center : arc };
  }
  if (s.type === 'rect') {
    const corner = (x, j) => [x[o + (j === 1 || j === 2 ? 2 : 0)], x[o + (j > 1 ? 3 : 1)]];
    return {
      vars: all,
      get: kind === 'point' ? x => corner(x, i) : x => ({ a: corner(x, i), b: corner(x, (i + 1) % 4) }),
    };
  }
  if (s.type === 'circle') {
    return kind === 'edge'
      ? { vars: all, get: x => ({ center: point(x, 0), radius: x[o + 2] }) }
      : { vars: pair(0), get: x => point(x, 0) };
  }
  if (s.type === 'slot') {
    if (kind === 'point') return { vars: pair(i), get: x => point(x, i) };
    if (i % 2) {
      const end = i === 1 ? 1 : 0;
      if (kind === 'center') return { vars: pair(end), get: x => point(x, end) };
      return { vars: [...pair(end), o + 4], get: x => ({ center: point(x, end), radius: x[o + 4] }) };
    }
    return {
      vars: all,
      get: x => {
        const a = point(x, 0);
        const b = point(x, 1);
        const u = sub(b, a);
        const scale = ((i ? -1 : 1) * x[o + 4]) / (length(u) || 1);
        const n = [u[1] * scale, -u[0] * scale];
        const side = [
          [a[0] + n[0], a[1] + n[1]],
          [b[0] + n[0], b[1] + n[1]],
        ];
        return i ? { a: side[1], b: side[0] } : { a: side[0], b: side[1] };
      },
    };
  }
  const corner = (x, j) => {
    const angle = x[o + 3] + (j / s.k) * 2 * Math.PI;
    return [x[o] + x[o + 2] * Math.cos(angle), x[o + 1] + x[o + 2] * Math.sin(angle)];
  };
  if (kind === 'point') return i ? { vars: all, get: x => corner(x, i - 1) } : { vars: pair(0), get: x => point(x, 0) };
  return { vars: all, get: x => ({ a: corner(x, i), b: corner(x, (i + 1) % s.k) }) };
}

// Current geometry of a reference
export function readRef(shapes, ref) {
  const list = shapes.map(normalizeShape).filter(s => s.id != null && isNumeric(s));
  const { values, slots } = openVariables(list);
  return reader(slots, ref).get(values);
}

// --- constraint residuals: in millimetres, zero when satisfied

const span = e => sub(e.b, e.a);
const signedDistance = (p, line) => cross(span(line), sub(p, line.a)) / (length(span(line)) || 1);
const middle = e => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

// Travel direction of an edge at its start or end
function endDirection(e, atEnd) {
  const u = span(e);
  if (!e.bulge) return u;
  const turn = 2 * Math.atan(e.bulge) * (atEnd ? 1 : -1);
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return [u[0] * c - u[1] * s, u[0] * s + u[1] * c];
}

// Which ends two edges share, directly or through coincident points: [end of first, end of second] or null
function sharedEnd(shapes, constraints, first, second) {
  const parent = new Map();
  const root = k => {
    while (parent.has(k)) k = parent.get(k);
    return k;
  };
  for (const c of constraints) {
    if (c.type !== 'coincident' || c.refs.some(r => refKind(shapes, r) !== 'point')) continue;
    const [u, v] = c.refs.map(r => root(key(r)));
    if (u !== v) parent.set(u, v);
  }
  const ends = [first, second].map(r => edgeEnds(shapes, r).map(p => root(key(p))));
  for (const i of [0, 1]) {
    for (const j of [0, 1]) if (ends[0][i] && ends[0][i] === ends[1][j]) return [i, j];
  }
  return null;
}

// Which side of the line the other item lies on; kept in the constraint so that a long drag cannot flip it over
function sideOf(kinds, items) {
  if (kinds.length !== 2 || !kinds.includes('line')) return undefined;
  const sign = v => (v < 0 ? -1 : 1);
  if (kinds[0] === 'line' && kinds[1] === 'line') return sign(signedDistance(middle(items[1]), items[0]));
  const [line, other] = kinds[0] === 'line' ? items : [items[1], items[0]];
  return sign(signedDistance(other.center || other, line));
}

// Builds the residual function of a constraint. Branches (side of a line, inner or outer contact) are taken from the current drawing x0.
function compile(shapes, constraints, c, slots, x0) {
  const refs = c.refs.map(r => reader(slots, r));
  const kinds = c.refs.map(r => refKind(shapes, r));
  const [A, B] = refs.map(r => r.get);
  const now = refs.map(r => r.get(x0));
  const scale = Math.min(100, Math.max(5, ...now.map(e => (e.a ? length(span(e)) : 0))));
  // Angle from u to v minus its target. The target is chosen once, so the residual never jumps while solving.
  const turnTo = (u, v, targets) => {
    const angle = x => Math.atan2(cross(u(x), v(x)), dot(u(x), v(x)));
    const start = angle(x0);
    const target = targets.reduce((best, t) =>
      Math.abs(wrapAngle(start - t)) < Math.abs(wrapAngle(start - best)) - 1e-9 ? t : best,
    );
    return x => wrapAngle(angle(x) - target) * scale;
  };
  const along = get => x => span(get(x));
  const pointOf = i => (kinds[i] === 'point' ? refs[i].get : kinds[i] === 'arc' ? x => refs[i].get(x).center : null);
  const s = c.side ?? sideOf(kinds, now);
  const residual = () => {
    switch (c.type) {
      case 'horizontal':
      case 'vertical': {
        const axis = c.type === 'horizontal' ? 1 : 0;
        if (B) return x => [A(x)[axis] - B(x)[axis]];
        const turned = turnTo(() => (axis ? [1, 0] : [0, 1]), along(A), [0, Math.PI]);
        return x => [turned(x)];
      }
      case 'parallel':
      case 'perpendicular': {
        const turned = turnTo(along(A), along(B), c.type === 'parallel' ? [0, Math.PI] : [Math.PI / 2, -Math.PI / 2]);
        return x => [turned(x)];
      }
      case 'equal':
        return kinds[0] === 'line' ? x => [length(span(A(x))) - length(span(B(x)))] : x => [A(x).radius - B(x).radius];
      case 'concentric': {
        const [p, q] = [pointOf(0), pointOf(1)];
        return x => sub(p(x), q(x));
      }
      case 'midpoint':
        return x => sub(A(x), middle(B(x)));
      case 'coincident':
        if (kinds[1] === 'point') return x => sub(A(x), B(x));
        if (kinds[1] === 'line') return x => [signedDistance(A(x), B(x))];
        return x => [distance(A(x), B(x).center) - B(x).radius];
      case 'fixed':
        if (kinds[0] === 'point') return x => sub(A(x), c.at[0]);
        if (now[0].a) return x => [...sub(A(x).a, c.at[0]), ...sub(A(x).b, c.at[1])];
        return x => [...sub(A(x).center, c.at[0]), A(x).radius - c.at[1][0]];
      case 'tangent': {
        // At a shared end "distance = radius" is singular, so the directions are compared instead
        const shared = sharedEnd(shapes, constraints, c.refs[0], c.refs[1]);
        if (shared) {
          const turned = turnTo(
            x => endDirection(A(x), shared[0]),
            x => endDirection(B(x), shared[1]),
            [shared[0] === shared[1] ? Math.PI : 0],
          );
          return x => [turned(x)];
        }
        if (kinds[0] === 'line' || kinds[1] === 'line') {
          const [line, arc] = kinds[0] === 'line' ? [A, B] : [B, A];
          return x => [signedDistance(arc(x).center, line(x)) * s - arc(x).radius];
        }
        return x => {
          const [p, q] = [A(x), B(x)];
          const d = distance(p.center, q.center);
          return [c.inner ? d - Math.abs(p.radius - q.radius) : d - p.radius - q.radius];
        };
      }
      default:
        return dimensionResidual();
    }
  };
  const dimensionResidual = () => {
    const d = c.value;
    if (c.measure === 'length') return x => [length(span(A(x))) - d];
    if (c.measure === 'diameter') return x => [2 * A(x).radius - d];
    if (c.measure === 'radius') return x => [A(x).radius - d];
    if (c.measure === 'angle') {
      return x => {
        const flip = c.flip ? -1 : 1;
        const u = span(A(x));
        const v = span(B(x)).map(q => q * flip);
        return [wrapAngle(Math.atan2(cross(u, v), dot(u, v)) - c.turn * d * DEG) * scale];
      };
    }
    const [p, q] = [pointOf(0), pointOf(1)];
    if (p && q) return x => [distance(p(x), q(x)) - d];
    if (p || q) {
      const [point, line] = p ? [p, B] : [q, A];
      return x => [signedDistance(point(x), line(x)) * s - d];
    }
    const turned = turnTo(along(A), along(B), [0, Math.PI]);
    return x => [turned(x), signedDistance(middle(B(x)), A(x)) * s - d];
  };
  return { vars: [...new Set(refs.flatMap(r => r.vars))], evaluate: residual() };
}

// --- numerics

// Rows of the Jacobian as sparse maps
function jacobian(equation, x) {
  const rows = equation.evaluate(x).map(() => new Map());
  for (const i of equation.vars) {
    const h = 1e-5 * Math.max(1, Math.abs(x[i]) * 0.01);
    const keep = x[i];
    x[i] = keep + h;
    const up = equation.evaluate(x);
    x[i] = keep - h;
    const down = equation.evaluate(x);
    x[i] = keep;
    rows.forEach((row, j) => {
      const d = (up[j] - down[j]) / (2 * h);
      if (d) row.set(i, d);
    });
  }
  return rows;
}

// Symmetric positive semi-definite system by pivoting; dependent rows are skipped
function solveSymmetric(matrix, rhs) {
  const n = rhs.length;
  const m = matrix.map((row, i) => [...row, rhs[i]]);
  const used = new Set();
  const order = [];
  let first = 0;
  for (let step = 0; step < n; step++) {
    let pivot = -1;
    for (let i = 0; i < n; i++) if (!used.has(i) && (pivot < 0 || m[i][i] > m[pivot][pivot])) pivot = i;
    if (!step) first = m[pivot][pivot];
    if (m[pivot][pivot] <= Math.max(1e-300, first * 1e-13)) break;
    used.add(pivot);
    order.push(pivot);
    for (let i = 0; i < n; i++) {
      if (used.has(i)) continue;
      const c = m[i][pivot] / m[pivot][pivot];
      if (c) for (let j = 0; j <= n; j++) m[i][j] -= c * m[pivot][j];
    }
  }
  const y = new Array(n).fill(0);
  for (const p of order.reverse()) {
    let t = m[p][n];
    for (let j = 0; j < n; j++) if (j !== p) t -= m[p][j] * y[j];
    y[p] = t / m[p][p];
  }
  return y;
}

const maxAbs = list => list.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
const sumSquares = list => list.reduce((a, v) => a + v * v, 0);

// Orthonormal basis of the row space
function rowBasis(rows) {
  const basis = [];
  const norm = v => Math.sqrt([...v.values()].reduce((a, d) => a + d * d, 0));
  for (const row of rows) {
    const size = norm(row);
    if (size < 1e-7) continue;
    const v = new Map([...row].map(([i, d]) => [i, d / size]));
    for (let pass = 0; pass < 2; pass++) {
      for (const q of basis) {
        let c = 0;
        for (const [i, d] of q) c += d * (v.get(i) || 0);
        if (c) for (const [i, d] of q) v.set(i, (v.get(i) || 0) - c * d);
      }
    }
    const rest = norm(v);
    if (rest < 1e-5) continue;
    for (const [i, d] of v) v.set(i, d / rest);
    basis.push(v);
  }
  return basis;
}

const involved = (shapes, constraints) => {
  const ids = new Set(constraints.flatMap(c => c.refs.map(r => r[0])));
  return shapes.filter(s => ids.has(s.id));
};

// Collapsed edges, vanished radii and flipped rectangles or arcs are not solutions
function isSound(s, before) {
  if (s.type === 'rect') return s.b[0] - s.a[0] > 0.01 && s.b[1] - s.a[1] > 0.01;
  if (s.type === 'slot') return s.r > 0.01 && distance(s.a, s.b) > 0.01;
  if (s.type !== 'polygon') return typeof s.r !== 'number' || s.r > 0.01;
  return s.n.every((p, i) => {
    if (s.isOpen && i === s.n.length - 1) return true;
    const j = (i + 1) % s.n.length;
    if (distance(s.n[j], p) < 0.01 && distance(before.n[j], before.n[i]) >= 0.01) return false;
    return !p[2] || (Math.abs(p[2]) > 1e-5 && Math.abs(p[2]) < 1e4 && p[2] * before.n[i][2] > 0);
  });
}

// Moves the shapes until every constraint holds. When `ok` is false the shapes must not be used.
// held: references that should stay put; [id] holds the whole shape, [id, 'bulge', i] one arc's curvature.
export function solve(inputShapes, constraints, { held = [], maxSteps = 60 } = {}) {
  const shapes = inputShapes.map(normalizeShape);
  if (!constraints?.length) return { ok: true, shapes, error: 0 };
  const { values: x, mobility, slots } = openVariables(involved(shapes, constraints));
  for (const ref of held) {
    const slot = slots.get(ref[0]);
    if (!slot) continue;
    let vars;
    if (ref.length === 1) vars = Array.from({ length: slot.count }, (_, j) => slot.offset + j);
    else if (ref[1] === 'bulge') vars = [slot.bulges[ref[2]]];
    else vars = reader(slots, ref).vars;
    for (const i of vars) if (i !== undefined) mobility[i] *= HEAVY;
  }
  const equations = constraints.map(c => compile(shapes, constraints, c, slots, x));
  const evaluate = z => equations.flatMap(e => e.evaluate(z));
  let r = evaluate(x);
  let error = sumSquares(r);
  for (let step = 0; step < maxSteps && maxAbs(r) > 1e-9; step++) {
    const rows = equations.flatMap(e => jacobian(e, x));
    const normal = rows.map(p =>
      rows.map(q => {
        let t = 0;
        for (const [i, d] of p) {
          const other = q.get(i);
          if (other) t += d * other * mobility[i];
        }
        return t;
      }),
    );
    const weights = solveSymmetric(
      normal,
      r.map(v => -v),
    );
    const move = new Map();
    rows.forEach((row, i) => {
      if (weights[i]) for (const [j, d] of row) move.set(j, (move.get(j) || 0) + d * weights[i] * mobility[j]);
    });
    // Shorten the step until it really gets closer
    let factor = Math.min(1, 200 / (maxAbs([...move.values()]) || 1));
    let improved = false;
    for (let half = 0; half < 24 && !improved; half++, factor /= 2) {
      const z = [...x];
      for (const [j, v] of move) z[j] += v * factor;
      const next = evaluate(z);
      const nextError = sumSquares(next);
      if (Number.isFinite(nextError) && nextError < error) {
        for (const j of move.keys()) x[j] = z[j];
        r = next;
        error = nextError;
        improved = true;
      }
    }
    if (!improved) break;
  }
  const result = closeVariables(shapes, x, slots);
  const rest = maxAbs(r);
  return { ok: rest < SOLVED && result.every((s, i) => isSound(s, shapes[i])), shapes: result, error: rest };
}

// How many independent ways the constrained shapes can still move
export function freedom(inputShapes, constraints) {
  if (!constraints?.length) return 0;
  const shapes = inputShapes.map(normalizeShape);
  const { values: x, slots } = openVariables(involved(shapes, constraints));
  return x.length - rowBasis(constraints.flatMap(c => jacobian(compile(shapes, constraints, c, slots, x), x))).length;
}

// Shapes that cannot move any more
export function lockedShapes(inputShapes, constraints) {
  if (!constraints?.length) return new Set();
  const shapes = inputShapes.map(normalizeShape);
  const { values: x, slots } = openVariables(involved(shapes, constraints));
  const basis = rowBasis(constraints.flatMap(c => jacobian(compile(shapes, constraints, c, slots, x), x)));
  const isFixed = i => 1 - basis.reduce((a, q) => a + (q.get(i) || 0) ** 2, 0) < 1e-6;
  return new Set(
    [...slots]
      .filter(([, s]) => Array.from({ length: s.count }, (_, j) => s.offset + j).every(isFixed))
      .map(([id]) => id),
  );
}

// --- editing constraints

const isValid = (shapes, c) => {
  const kinds = c.refs.map(r => refKind(shapes, r));
  if (kinds.some(k => !k) || !RULES[c.type]?.includes(kinds.join(' '))) return false;
  if (c.type !== 'dimension') return true;
  if (c.measure === 'length' || c.measure === 'angle') return kinds.every(k => k === 'line');
  return c.measure === 'distance' ? kinds.length === 2 : kinds[0] === 'arc';
};

// Drops constraints whose geometry is gone or has changed its kind
export const pruneConstraints = (shapes, constraints) => (constraints || []).filter(c => isValid(shapes, c));
export const withoutShape = (constraints, id) => constraints.filter(c => !c.refs.some(r => r[0] === id));

export const canRelate = (shapes, type, refs) =>
  refs.some(r => r.length > 1) && !!RULES[type]?.includes(refs.map(r => refKind(shapes, r)).join(' '));

// Kinds of geometry that can be picked next for a constraint
export function nextKinds(shapes, type, picked) {
  const before = picked.map(r => refKind(shapes, r));
  const kinds = new Set();
  for (const rule of RULES[type]) {
    const parts = rule.split(' ');
    for (const order of parts.length > 1 ? [parts, [parts[1], parts[0]]] : [parts]) {
      if (order.length > before.length && before.every((k, i) => k === order[i])) kinds.add(order[before.length]);
    }
  }
  return [...kinds];
}

// What a dimension on these references would measure now
export function measure(shapes, refs) {
  const kinds = refs.map(r => refKind(shapes, r));
  const items = refs.map(r => readRef(shapes, r));
  if (refs.length === 1) {
    if (kinds[0] === 'line') return { measure: 'length', value: length(span(items[0])) };
    const full = shapes.find(s => s.id === refs[0][0]).type === 'circle';
    return { measure: full ? 'diameter' : 'radius', value: items[0].radius * (full ? 2 : 1) };
  }
  const [p, q] = items.map((e, i) => (kinds[i] === 'point' ? e : kinds[i] === 'arc' ? e.center : null));
  if (p && q) return { measure: 'distance', value: distance(p, q) };
  if (p || q) return { measure: 'distance', value: Math.abs(signedDistance(p || q, items[p ? 1 : 0])) };
  const [u, v] = items.map(span);
  if (Math.abs(cross(u, v)) / (length(u) * length(v) || 1) < 0.003)
    return { measure: 'distance', value: Math.abs(signedDistance(middle(items[1]), items[0])) };
  // Edges that meet show the angle inside their corner, others the smaller one
  const shared = sharedEnd(shapes, [], refs[0], refs[1]);
  const flip = shared ? shared[0] !== shared[1] : dot(u, v) < 0;
  const w = flip ? [-v[0], -v[1]] : v;
  const angle = Math.atan2(cross(u, w), dot(u, w));
  return { measure: 'angle', value: Math.abs(angle) / DEG, flip, turn: angle < 0 ? -1 : 1 };
}

const isSame = (p, q) =>
  p.type === q.type &&
  p.refs.length === q.refs.length &&
  (key(p.refs) === key(q.refs) || (p.refs.length === 2 && key(p.refs) === key([q.refs[1], q.refs[0]])));

// True when the other constraints already force this one: the drawing is shaken and solved without it, and it still holds.
// (Comparing ranks alone is wrong at singular positions, e.g. a point at the very top of its circle.)
function isImplied(shapes, constraints, c) {
  const all = [...constraints, c];
  const test = list => {
    const { values, slots } = openVariables(involved(list, all));
    return maxAbs(compile(list, all, c, slots, values).evaluate(values));
  };
  if (test(shapes) > 0.006) return false;
  let checked = 0;
  for (const seed of [1, 2, 3]) {
    const { values, slots } = openVariables(involved(shapes, all));
    const bulges = new Set([...slots.values()].flatMap(s => Object.values(s.bulges)));
    const size = Math.min(0.4, Math.max(1, maxAbs(values)) * 0.02);
    const shaken = values.map((v, i) => {
      const wave = Math.sin((i + 1) * 12.9898 * seed);
      return bulges.has(i) ? v * (1 + wave * 0.05) : v + wave * size;
    });
    const solved = solve(closeVariables(shapes, shaken, slots), constraints);
    if (!solved.ok) continue;
    checked++;
    if (test(solved.shapes) > 0.002) return false;
  }
  return checked > 0;
}

// Adds a constraint and returns { shapes, constraints }. Throws an explained error when it cannot hold;
// error.conflicts then lists the indices of the constraints it fights with.
export function addConstraint(inputShapes, constraints, type, refs, value) {
  const shapes = inputShapes.map(normalizeShape);
  if (refs.length === 2 && (type === 'coincident' || type === 'midpoint') && refKind(shapes, refs[0]) !== 'point')
    refs = [refs[1], refs[0]];
  if (refs.length === 2 && key(refs[0]) === key(refs[1])) throw fail('İki ayrı yer seç');
  const kinds = refs.map(r => refKind(shapes, r));
  if (!RULES[type]?.includes(kinds.join(' '))) throw fail(`${CONSTRAINT_NAMES[type]} ilişkisi bu seçimle kurulmaz`);
  if (refs.every(r => r.length === 1)) throw fail('Eksenler zaten sabit');
  const c = { type, refs };
  if (type === 'dimension') {
    const m = measure(shapes, refs);
    Object.assign(c, m, { value: round6(value ?? Math.round(m.value * 100) / 100) });
    if (!c.flip) delete c.flip;
    if (!(c.value > 0)) throw fail('Aralık sıfır. Değmeleri için Çakıştır kullan');
  }
  if (type === 'fixed') {
    const e = readRef(shapes, refs[0]);
    c.at =
      kinds[0] === 'point'
        ? [e.map(round6)]
        : e.a
          ? [e.a.map(round6), e.b.map(round6)]
          : [e.center.map(round6), [round6(e.radius)]];
  }
  if (type === 'tangent' && kinds.every(k => k === 'arc') && !sharedEnd(shapes, constraints, ...refs)) {
    const [p, q] = refs.map(r => readRef(shapes, r));
    const d = distance(p.center, q.center);
    if (d < 1e-6) throw fail('Eş merkezli iki daire teğet olamaz');
    if (Math.abs(d - Math.abs(p.radius - q.radius)) < Math.abs(d - p.radius - q.radius)) c.inner = true;
  }
  if (c.measure === 'distance' || (type === 'tangent' && !sharedEnd(shapes, constraints, ...refs))) {
    const side = sideOf(
      kinds,
      refs.map(r => readRef(shapes, r)),
    );
    if (side) c.side = side;
  }
  if (constraints.some(p => isSame(p, c)))
    throw fail(type === 'dimension' ? 'Bu ölçü zaten var. Değerine tıklayıp değiştir' : 'Bu ilişki zaten var');
  if (value == null && isImplied(shapes, constraints, c))
    throw fail(
      type === 'dimension' ? 'Bu ölçüyü öteki ilişkiler zaten belirliyor' : 'Öteki ilişkiler bunu zaten sağlıyor',
    );
  const next = [...constraints, c];
  // Prefer moving the later pick; if that would fold a shape over, move the other one instead
  const attempts = [[refs[0]], [[refs[0][0]]], ...(refs[1] ? [[refs[1]], [[refs[1][0]]]] : []), []];
  for (const held of attempts) {
    const result = solve(shapes, next, { held });
    if (result.ok) return { shapes: result.shapes, constraints: next };
  }
  throw conflictError(shapes, next, next.length - 1);
}

function conflictError(shapes, constraints, index) {
  const list = constraints.length > 60 ? [] : constraints.map((_, i) => i);
  const conflicts = list.filter(
    i =>
      i !== index &&
      solve(
        shapes,
        constraints.filter((_, j) => j !== i),
      ).ok,
  );
  const label = i => {
    const c = constraints[i];
    return c.type === 'dimension'
      ? `ölçü ${String(Math.round(c.value * 100) / 100).replace('.', ',')}`
      : CONSTRAINT_NAMES[c.type].toLocaleLowerCase('tr');
  };
  if (!conflicts.length) return fail('Bu ilişki bu çizimde sağlanamıyor', { conflicts });
  return fail(`Şununla çelişiyor: ${[...new Set(conflicts.map(label))].slice(0, 3).join(', ')}`, { conflicts });
}

// Changes a driving dimension. Large changes go in small steps so the drawing does not flip over.
export function setDimension(inputShapes, constraints, index, value) {
  const c = constraints[index];
  if (c.measure === 'angle' && !(value > 0 && value < 180)) throw fail('Açı 0 ile 180 arasında olmalı');
  if (!(value > 0)) throw fail('Ölçü sıfırdan büyük olmalı');
  const steps = Math.max(
    1,
    Math.min(
      40,
      Math.ceil(Math.abs(Math.log(value / c.value)) * 6),
      c.measure === 'angle' ? Math.ceil(Math.abs(value - c.value) / 10) : 1,
    ),
  );
  const withValue = v => constraints.map((p, i) => (i === index ? { ...p, value: v } : p));
  const ends = c.measure === 'length' ? edgeEnds(inputShapes, c.refs[0]) : [];
  for (const held of [[ends[0] || c.refs[0]], []]) {
    let shapes = inputShapes;
    let arrow = true;
    for (let i = 1; i <= steps && arrow; i++) {
      const result = solve(shapes, withValue(round6(c.value + ((value - c.value) * i) / steps)), { held });
      arrow = result.ok;
      shapes = result.shapes;
    }
    if (arrow) return { shapes, constraints: withValue(round6(value)) };
  }
  throw conflictError(inputShapes, withValue(value), index);
}

// Sides depend on the direction a line is drawn in; read them again after lines were turned around
export function refreshSides(shapes, constraints) {
  return constraints.map(c => {
    if (!c.side || !isValid(shapes, c)) return c;
    return {
      ...c,
      side: sideOf(
        c.refs.map(r => refKind(shapes, r)),
        c.refs.map(r => readRef(shapes, r)),
      ),
    };
  });
}

// Rewrites references after the drawing's topology changed. map(ref) returns { ref, reversed?, partial? } or null.
// Constraints that measure an edge's length are dropped when only a part of that edge is left.
export function remapConstraints(constraints, map) {
  const out = [];
  for (const c of constraints) {
    const targets = c.refs.map(r => (r.length === 1 ? { ref: r } : map(r)));
    if (targets.some(t => !t)) continue;
    const needsWhole =
      c.type === 'midpoint' ||
      c.type === 'fixed' ||
      (c.type === 'equal' && targets.some(t => t.line)) ||
      c.measure === 'length';
    if (needsWhole && targets.some(t => t.partial)) continue;
    const refs = targets.map(t => t.ref);
    if (refs.length === 2 && key(refs[0]) === key(refs[1])) continue;
    const next = { ...c, refs };
    if (c.measure === 'angle' && targets.filter(t => t.reversed).length === 1) {
      if (c.flip) delete next.flip;
      else next.flip = true;
    }
    if (c.type === 'fixed' && targets[0].reversed && c.at.length === 2 && c.at[1].length === 2)
      next.at = [c.at[1], c.at[0]];
    out.push(next);
  }
  return out;
}
