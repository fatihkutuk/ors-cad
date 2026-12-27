// Walks from the motor through all links and finds how every body turns.
// The field names of the result are shared with the older motion code: hiz speed, kilit locked bodies, aralik travel range.
import { sectorRoom, unit, sub, add, dot } from './links.js';
import { rotationAbout } from './matrix.js';

/**
 * hiz: turn of each body for one radian of the motor (mm for a rack; the average for stepping drives)
 * egri: Map(id → { angle(q) } | { pose(q) }) for bodies that do not turn evenly
 * kilit: bodies that cannot move as asked, neden: why, in Turkish
 * cycles: motor turns after which a ready-made mechanism repeats
 * aralik: how far the motor may turn, yon: the only direction it may turn (+1, -1, or 0 when either is fine)
 */
export function solveMotion(M, motor) {
  const bodies = new Map(M.body.map(g => [g.id, g]));
  const speedValue = new Map();
  const curveValue = new Map();
  const locked = new Set();
  const cause = [];
  const result = { speed: speedValue, curve: curveValue, locked, cause, cycles: 1, spacing: null, direction: 0 };
  if (!bodies.has(motor) || bodies.get(motor).kind === 'straight') return result;
  speedValue.set(motor, 1);
  const angleAt = (id, q) => {
    const c = curveValue.get(id);
    return c?.angle ? c.angle(q) : speedValue.get(id) * q;
  };
  const block = (link, text) => {
    locked.add(link.a);
    locked.add(link.b);
    if (text && !cause.includes(text)) cause.push(text);
  };
  const queue = [motor];
  while (queue.length) {
    const id = queue.shift();
    for (const link of M.link) {
      if ((link.a !== id && link.b !== id) || link.a === link.b) continue;
      const other = link.a === id ? link.b : link.a;
      const forward = link.kind === 'rack' ? link.rotating === id : link.a === id;
      if (link.oneWay && link.driver !== id) {
        if (!speedValue.has(other)) block(link, link.blocked);
        continue;
      }
      const ratio = forward ? link.ratio : 1 / link.ratio;
      const speed = speedValue.get(id) * ratio;
      const curve = curveOf(link, id, ratio);
      if (!speedValue.has(other)) {
        speedValue.set(other, speed);
        if (curve) curveValue.set(other, curve);
        queue.push(other);
      } else if (!sameMotion(other, speed, curve)) block(link);
    }
  }

  function curveOf(link, id, ratio) {
    if (link.orbit) {
      const { o, n } = link.orbit;
      const disc = link.db;
      return {
        pose: q => {
          const turn = angleAt(id, q);
          const from = add(disc.o, n, -dot(sub(disc.o, o), n));
          return orbitPose(o, n, sub(from, o), turn, disc, turn * link.ratio);
        },
      };
    }
    if (link.law) return { angle: q => link.law(angleAt(id, q)) };
    if (curveValue.has(id)) return { angle: q => angleAt(id, q) * ratio };
    return null;
  }

  function sameMotion(id, speed, curve) {
    if (Math.abs(speedValue.get(id) - speed) > 1e-6 * Math.max(1, Math.abs(speed))) return false;
    if (!curve && !curveValue.has(id)) return true;
    if (curve?.pose || curveValue.get(id)?.pose) return !!curve?.pose && !!curveValue.get(id)?.pose;
    const other = curve?.angle || (q => speed * q);
    return [0.4, 1.1, 2.3, 3.9, 5.2].every(q => Math.abs(other(q) - angleAt(id, q)) < 1e-6);
  }

  limitTravel(M, result);
  limitDirection(M, result, block);
  return result;
}

/** A rack or a sector gear runs out of teeth: the motor has to turn back before that */
function limitTravel(M, result) {
  let from = -Infinity;
  let to = Infinity;
  const keep = (a, b) => {
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
  };
  for (const link of M.link) {
    if (link.kind === 'rack') {
      const speed = result.speed.get(link.rotating === link.a ? link.b : link.a);
      if (speed) keep((link.x - link.L / 2) / speed, (link.x + link.L / 2) / speed);
    }
    if (link.kind === 'link' && result.speed.get(link.a)) {
      const speed = result.speed.get(link.a);
      result.cycles = Math.max(result.cycles, link.cycles / Math.abs(speed));
      if (link.range) keep(link.range[0] / speed, link.range[1] / speed);
    }
    for (const [g, id, other] of [
      [link.da, link.a, link.db],
      [link.db, link.b, link.da],
      [link.d, link.rotating, link.k],
    ]) {
      const speed = result.speed.get(id);
      if (!g?.arc || !speed) continue;
      const room = sectorRoom(g, contactDirection(g, other));
      keep(room.from / speed, room.to / speed);
    }
  }
  if (Number.isFinite(from) && Number.isFinite(to)) result.spacing = [from, to];
}

/** Direction from the axis of g to the point where the other gear touches it */
export function contactDirection(g, other) {
  if (other.kind === 'straight') return other.top.map(v => -v);
  const w = sub(other.o, g.o);
  const u = unit(add(w, g.n, -dot(w, g.n)));
  return other.kind === 'inner' ? u.map(v => -v) : u; // inside a ring the contact lies on the far side
}

/** A ratchet only turns one way */
function limitDirection(M, result, block) {
  for (const link of M.link) {
    if (!link.freeTurn) continue;
    const speed = result.speed.get(link.a);
    if (!speed) continue;
    const allowed = Math.sign(link.freeTurn * speed);
    if (result.spacing || (result.direction && result.direction !== allowed))
      block(link, 'Cırcır çarkı geri dönemez, bu düzende mekanizma kilitlenir');
    result.direction = allowed;
  }
}

/** Disc of a cycloidal drive: its centre goes round the cam axis while the disc turns slowly back */
function orbitPose(o, n, arm, orbit, disc, turn) {
  const spin = rotationAbout(disc.o, disc.n, turn);
  const swing = rotationAbout([0, 0, 0], n, orbit);
  const moved = [0, 1, 2].map(r => swing[r] * arm[0] + swing[r + 4] * arm[1] + swing[r + 8] * arm[2] - arm[r]);
  for (let i = 0; i < 3; i++) spin[12 + i] += moved[i];
  return spin;
}
