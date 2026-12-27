// Known places of a mechanism set: the base part lists a seat for every other piece, so nothing has to be guessed.
import { IDENTITY, compose, inverse } from '../motion/transform.js';

const same = (a, b) => a === b || (Number.isFinite(+a) && Number.isFinite(+b) && Math.abs(a - b) < 1e-9);

/** Overlap a screw may have with the plastic it cuts its thread into, mm³ */
export function threadAllowance(seat, piece) {
  if (
    !seat?.threads ||
    (piece.type !== seat.threads && !piece.type.endsWith(seat.threads[0].toUpperCase() + seat.threads.slice(1)))
  )
    return 0;
  return 0.3 * seat.p.m ** 2 * seat.p.len;
}

/** Does the piece have the values the seat asks for? Fields the seat does not name are free. */
function fits(seat, piece) {
  return Object.entries(seat.p).every(([key, value]) => {
    const own = piece.size?.[key];
    if (typeof value === 'boolean') return own === value || String(own) === String(value);
    return own !== undefined && (same(own, value) || String(own) === String(value));
  });
}

/**
 * pieces: input of the assembly (see montajla). Returns null when there is no base part, otherwise
 * { roots: [ids], steps: [{ id, T, n, bag }], wrong: [ids with other sizes] }. T moves the piece from where it is now.
 */
export function seatPlan(pieces) {
  const roots = pieces.filter(p => p.seats);
  if (!roots.length) return null;
  // A base part may also be a second piece of another base (two equal hinge leaves), so it is taken only when its turn comes
  const used = new Set();
  const shared = root => new Set(root.seats.slice(1).map(s => s.type));
  const steps = [];
  const wrong = [];
  const placed = [];
  for (const root of roots) {
    if (used.has(root.id)) continue;
    used.add(root.id);
    const types = shared(root);
    const seats = root.seats.slice(1);
    // A locked piece stays, the base comes to it
    let shift = IDENTITY;
    const locked = root.locked
      ? null
      : pieces.find(p => p.locked && !used.has(p.id) && seats.some(s => s.type === p.type && fits(s, p)));
    if (locked) {
      const seat = seats.find(s => s.type === locked.type && fits(s, locked));
      shift = compose(locked.place, inverse(seat.T), inverse(root.place));
    }
    placed.push({ id: root.id, T: shift });
    for (const seat of seats) {
      const free = pieces.filter(
        p => !used.has(p.id) && p.type === seat.type && p.size && (!p.seats || types.has(p.type)),
      );
      const piece = (locked && free.find(p => p === locked)) || free.find(p => !p.locked && fits(seat, p));
      if (!piece) continue;
      used.add(piece.id);
      const world = compose(shift, root.place, seat.T);
      const direction = compose(shift, root.place);
      const T = piece.locked ? IDENTITY : compose(world, inverse(piece.place));
      const n = compose({ q: direction.q, t: [0, 0, 0] }, { q: IDENTITY.q, t: seat.from }).t;
      steps.push({ id: piece.id, T, n, seat, link: [{ with: root.id, kind: 'socket' }], root: root.id });
    }
  }
  const known = new Set(roots.flatMap(r => r.seats.map(s => s.type)));
  for (const p of pieces) if (!used.has(p.id) && known.has(p.type) && p.fromSet) wrong.push(p.id);
  return { roots: placed, steps, wrong };
}
