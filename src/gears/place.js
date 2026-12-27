// Puts one gear exactly beside another: axis, centre distance and height. The tooth phase is set afterwards by "hizala".
// No DOM. Frames are { o, n, e } like the elements in links.js.
import { evaluate } from '../core/expressions.js';
import { eulerToQuaternion, quaternionToEuler, quatMultiply } from '../core/tree.js';
import { TAU } from './involute.js';
import { add, sub, dot, cross, unit, len, idealDistance, angleOf } from './links.js';
import * as mech from './mechanism.js';

const across = (v, n) => add(v, n, -dot(v, n));
const back = v => v.map(q => -q);

/** Fixed zero direction around an axis: world X, or Y when the axis itself is X */
export function zeroDirection(n) {
  const x = across([1, 0, 0], n);
  return len(x) > 0.3 ? unit(x) : unit(across([0, 1, 0], n));
}

export function directionAt(n, vars) {
  const x = zeroDirection(n);
  const a = (vars * TAU) / 360;
  return add(
    x.map(v => v * Math.cos(a)),
    cross(n, x),
    Math.sin(a),
  );
}

export function angleOfDirection(n, u) {
  const x = zeroDirection(n);
  return (Math.atan2(dot(u, cross(n, x)), dot(u, x)) * 360) / TAU;
}

/** Direction in which b now stands, seen from a: the side on which the teeth touch */
export function currentDirection(a, b) {
  const n = a.n;
  const from = (p, q) => {
    const v = across(sub(p, q), n);
    return len(v) > 0.05 ? unit(v) : zeroDirection(n);
  };
  if (a.kind === 'straight') return unit(a.top);
  if (b.kind === 'straight') return from(b.o, a.o);
  if (a.kind === 'bevel') {
    const v = across(b.n, n);
    return len(v) > 0.05 ? back(unit(v)) : from(b.o, a.o);
  }
  if (b.kind === 'inner') return back(from(b.o, a.o));
  if (a.kind === 'outer' && b.kind === 'crown') {
    const v = across(b.n, n);
    return len(v) > 0.3 ? back(unit(v)) : from(b.o, a.o);
  }
  if (b.kind === 'outer' && a.kind === 'crown') return from(add(b.o, b.n, b.b / 2), a.o);
  if (a.kind === 'wormWheel') return from(add(b.o, b.n, b.b / 2), a.o);
  if (a.kind === 'worm') return from(add(b.o, b.n, b.b / 2), a.o);
  return from(b.o, a.o);
}

const middle = g => (g.a + g.b) / 2;

/** +X of a gear whose teeth look towards the contact; matters only for a sector gear */
const facing = (g, n, contact) => (g.arc ? turn(contact, n, -g.arcMiddle * g.el) : contact);

/**
 * Frame in which b meshes with a. u: direction of the contact seen from the axis of a.
 * along: where on a long part (rack, worm) the contact lies, 0 = its middle
 */
export function seatFrame(a, b, u, along = 0) {
  const pair = [a.kind, b.kind].join('+');
  const level = add(a.o, a.n, middle(a) - middle(b)); // both faces share their mid plane
  switch (pair) {
    case 'outer+outer': {
      return { o: add(add(a.o, a.n, a.a - b.a), u, idealDistance(a, b)), n: a.n, e: facing(b, a.n, back(u)) };
    }
    case 'outer+inner':
      return { o: add(add(a.o, a.n, a.a - b.a), u, -idealDistance(a, b)), n: a.n, e: u };
    case 'inner+outer':
      return { o: add(add(a.o, a.n, a.a - b.a), u, idealDistance(a, b)), n: a.n, e: facing(b, a.n, u) };
    case 'outer+straight':
      return { o: add(level, u, idealDistance(a, b)), n: a.n, e: cross(a.n, back(u)).map(v => v * (b.el ?? 1)) };
    case 'straight+outer':
      return {
        o: add(add(level, a.top, idealDistance(a, b)), a.direction, along),
        n: a.n,
        e: facing(b, a.n, back(a.top)),
      };
    case 'bevel+bevel': {
      const shaft = (a.shaftDeg * TAU) / 360;
      const n = add(
        a.n.map(v => v * Math.cos(shaft)),
        u,
        -Math.sin(shaft),
      );
      return { o: add(add(a.o, a.n, a.apex), n, -b.apex), n, e: unit(across(back(a.n), n)) };
    }
    case 'wormWheel+worm': {
      const n = cross(a.n, u);
      return { o: add(add(add(a.o, a.n, a.b / 2), u, a.r + b.r), n, -b.b / 2 - along), n, e: u };
    }
    case 'worm+wormWheel': {
      const n = cross(back(u), a.n);
      return { o: add(add(add(a.o, a.n, a.b / 2 + along), u, a.r + b.r), n, -b.b / 2), n, e: u };
    }
    case 'crown+outer': {
      const length = b.b - b.a;
      const start = (a.inner + a.outer) / 2 - length / 2;
      return { o: add(add(add(a.o, a.n, a.pitchZ + b.r), u, start), u, -b.a), n: u, e: a.n };
    }
    case 'outer+crown': {
      const n = back(u);
      const radius = (b.inner + b.outer) / 2;
      return { o: add(add(add(add(a.o, a.n, middle(a)), u, a.r), n, -b.pitchZ), a.n, -radius), n, e: a.n };
    }
    case 'genevaDriver+genevaWheel':
      return { o: add(add(a.o, u, a.reach), a.n, a.plate + 0.15), n: a.n, e: back(u) };
    case 'genevaWheel+genevaDriver':
      return { o: add(add(a.o, u, a.reach), a.n, -b.plate - 0.15), n: a.n, e: back(u) };
    case 'ratchet+pawl':
    case 'pawl+ratchet': {
      const pawl = a.kind === 'pawl' ? a : b;
      const { pivot } = mech.pawlShape({ d: a.d, n: a.teeth, eye: pawl.eye });
      const far = len(pivot);
      const psi = Math.atan2(pivot[1], pivot[0]) * a.el;
      if (a.kind === 'ratchet') return { o: add(add(a.o, a.n, a.a - b.a), u, far), n: a.n, e: turn(u, a.n, -psi) };
      const toPivot = turn(a.e, a.n, psi);
      return { o: add(add(a.o, a.n, a.a - b.a), toPivot, -far), n: a.n, e: a.e };
    }
  }
  return null;
}

export const turn = (v, n, q) =>
  add(
    add(
      v.map(x => x * Math.cos(q)),
      cross(n, v),
      Math.sin(q),
    ),
    n,
    dot(n, v) * (1 - Math.cos(q)),
  );

export const canMesh = (a, b) =>
  !!seatFrame({ ...a, top: a.top || [0, 0, 1], direction: a.direction || [1, 0, 0] }, b, zeroDirection(a.n));

// ---- moving document nodes

function quaternion(f) {
  const t = cross(f.n, f.e);
  const [a, b, c] = [f.e, t, f.n];
  const trace = a[0] + b[1] + c[2];
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    return [(b[2] - c[1]) / s, (c[0] - a[2]) / s, (a[1] - b[0]) / s, s / 4];
  }
  if (a[0] > b[1] && a[0] > c[2]) {
    const s = Math.sqrt(1 + a[0] - b[1] - c[2]) * 2;
    return [s / 4, (a[1] + b[0]) / s, (c[0] + a[2]) / s, (b[2] - c[1]) / s];
  }
  if (b[1] > c[2]) {
    const s = Math.sqrt(1 + b[1] - a[0] - c[2]) * 2;
    return [(a[1] + b[0]) / s, s / 4, (b[2] + c[1]) / s, (c[0] - a[2]) / s];
  }
  const s = Math.sqrt(1 + c[2] - a[0] - b[1]) * 2;
  return [(c[0] + a[2]) / s, (b[2] + c[1]) / s, s / 4, (a[1] - b[0]) / s];
}

const spin = (q, v) => {
  const [x, y, z, w] = q;
  const t = cross([x, y, z], v).map(k => 2 * k);
  return add(add(v, t, w), cross([x, y, z], t));
};

/** Rigid motion that carries frame "from" onto frame "to" */
export function motionBetween(from, to) {
  const a = quaternion(from);
  const q = quatMultiply(quaternion(to), [-a[0], -a[1], -a[2], a[3]]);
  return { q, t: sub(to.o, spin(q, from.o)) };
}

const round = v => Math.round(v * 1e4) / 1e4 || 0;

export function moveNode(node, motion, vars = {}) {
  const read = a => [0, 1, 2].map(i => evaluate(a?.[i] ?? 0, vars));
  return {
    ...node,
    position: add(spin(motion.q, read(node.position)), motion.t).map(round),
    rotation: quaternionToEuler(quatMultiply(motion.q, eulerToQuaternion(read(node.rotation)))).map(round),
  };
}

export { angleOf };
