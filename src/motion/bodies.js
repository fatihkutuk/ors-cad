// Connects the mechanism sets of a document to the motion panel: finds the assembled pieces and gives each a matrix.
import { angleBetween, compose, inverse, multiply, stretchMatrix, toMatrix } from './transform.js';
import { eulerToQuaternion } from '../core/tree.js';
import { threadAllowance } from '../assembly/seats.js';
import { evaluate } from '../core/expressions.js';

const NEAR = 0.05;
const TAU = Math.PI * 2;

function placeOf(node, variables) {
  const read = list => [0, 1, 2].map(i => evaluate(list?.[i] ?? 0, variables));
  return { q: eulerToQuaternion(read(node.rotation)), t: read(node.position) };
}

function valuesOf(node, part, variables) {
  return Object.fromEntries(
    Object.entries(part.fields).map(([key, field]) => {
      const value = node.p?.[key] ?? field.v;
      if (typeof field.v === 'boolean') return [key, !!value];
      return [key, field.options || field.caption ? String(value) : evaluate(value, variables)];
    }),
  );
}

const plain = node =>
  (node.scale === undefined || node.scale === 1) && !node.mat && !node.mirrorAxis && !node.hidden && !node.children;

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Short description of how a body moves, measured from its poses */
function describe(pose, body, range) {
  const from = range ? range[0] : 0;
  const to = range ? range[1] : TAU;
  const start = pose(from)[body];
  let turn = 0;
  let travel = 0;
  let previous = start;
  let total = 0;
  // Screws turn many times: at least twelve samples a turn
  const samples = Math.max(48, Math.min(600, Math.ceil(((to - from) / TAU) * 12)));
  for (let i = 1; i <= samples; i++) {
    const now = pose(from + ((to - from) * i) / samples)[body];
    turn = Math.max(turn, angleBetween(start, now));
    travel = Math.max(travel, distance(start.t, now.t));
    total += angleBetween(previous, now);
    previous = now;
  }
  const text = value => String(Math.round(value * 10) / 10).replace('.', ',');
  if (start.stretch) return 'esner';
  if (turn < 0.002) return travel < 0.01 ? 'arada bir oynar' : `${text(travel)} mm gider gelir`;
  if (!range && total > TAU * 0.99) return 'tam tur döner';
  if (range && total > TAU * 1.01) return `${text(total / TAU)} tur döner`;
  return `${text((turn * 180) / Math.PI)}° oynar`;
}

/**
 * nodes: document nodes. part(type): part definition.
 * Returns { bodies: [entries for the motion list], links: [driver → body], warnings }.
 */
export function mechanismBodies(nodes, { vars = {}, part }) {
  const bodies = [];
  const links = [];
  const warnings = [];
  const taken = new Set();
  const still = new Set();
  for (const root of nodes) {
    const definition = part(root.type);
    if (!definition?.motionOf || !plain(root) || taken.has(root.id)) continue;
    let motion;
    let seats;
    try {
      const values = valuesOf(root, definition, vars);
      motion = definition.motionOf(values);
      seats = definition.seats(values);
    } catch {
      continue;
    }
    if (!motion) continue;
    const base = placeOf(root, vars);
    const back = inverse(base);
    const found = [];
    for (const seat of seats.slice(1)) {
      const world = compose(base, seat.T);
      const node = nodes.find(
        n => n !== root && !taken.has(n.id) && n.type === seat.type && plain(n) && near(placeOf(n, vars), world),
      );
      if (!node) continue;
      taken.add(node.id);
      found.push({ seat, node });
    }
    const driver = found.find(q => q.seat.driver);
    if (!driver) {
      if (found.length) warnings.push(`${root.name}: döndüren parça yerinde değil. Önce Montajla`);
      continue;
    }
    const start = motion.pose(0);
    const startBack = Object.fromEntries(Object.entries(start).map(([body, T]) => [body, inverse(T)]));
    let lastValue = null;
    let lastPose = null;
    const poseAt = value => {
      if (value !== lastValue) {
        lastValue = value;
        lastPose = motion.pose(value);
      }
      return lastPose;
    };
    const matrix = body => value => {
      const now = poseAt(value)[body];
      if (!now.stretch) return toMatrix(compose(base, now, startBack[body], back));
      return multiply(multiply(toMatrix(base), stretchMatrix(now)), toMatrix(compose(startBack[body], back)));
    };
    // A screw that turns in its nut or in plastic bites a little into it
    const bites = seat => {
      const list = found
        .map(q => q.node)
        .concat(root)
        .map(n => [n.id, threadAllowance(seat, n)]);
      return new Map(list.filter(q => q[1] > 0));
    };
    const texts = {};
    const isMotor = !!part(driver.node.type)?.drive;
    const ratio = isMotor ? driver.seat.driver : 1;
    for (const { seat, node } of found) {
      if (!seat.body) continue;
      const ownMotor = !!part(node.type)?.drive;
      if (node === driver.node && isMotor) continue;
      texts[seat.body] ??= describe(motion.pose, seat.body, motion.range);
      bodies.push({
        id: node.id,
        name: node.name,
        kind: 'link',
        og: [{ kind: 'link' }],
        mat: matrix(seat.body),
        rigid: `${root.id}:${seat.body}`,
        text: texts[seat.body],
        drive: node === driver.node,
        carried: ownMotor,
        ...(seat.threads ? { bites: bites(seat) } : {}),
      });
      if (node !== driver.node) links.push({ a: driver.node.id, b: node.id, kind: 'link', ratio: ratio });
    }
    // A mechanism with one moving piece still needs its range
    if (!links.some(l => l.a === driver.node.id))
      links.push({ a: driver.node.id, b: driver.node.id, kind: 'link', ratio: ratio });
    for (const { seat, node } of found) if (!seat.body && node !== driver.node) still.add(node.id);
    still.add(root.id);
    const range = motion.range && motion.range.map(v => v / ratio).sort((a, b) => a - b);
    for (const link of links)
      if (link.a === driver.node.id) Object.assign(link, { range, cycles: (motion.cycles || 1) / Math.abs(ratio) });
  }
  return { bodies, links, warnings, still };
}

function near(a, b) {
  return distance(a.t, b.t) < NEAR && angleBetween(a, b) < 0.01;
}
