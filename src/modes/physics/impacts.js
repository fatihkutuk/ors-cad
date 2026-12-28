// Finds the bodies that were just hit in a step of the engine and lets bounce.js send them back. No DOM.

import { solveBounce } from './bounce.js';
import { add, cross, dot, inverse, length, rotate, subtract } from './vector.js';

const SLOWEST = 0.05; // m/s: slower meetings do not bounce, or resting parts would tremble

const TOUCHING = 0.004; // engine units, 0.04 mm
const SAME = 0.01; // points closer than this count once

const list = ({ x, y, z }) => [x, y, z];
const turnOf = item => {
  const { x, y, z, w } = item.rotation();
  return [x, y, z, w];
};
const vector = ([x, y, z]) => ({ x, y, z });

/**
 * bodies: [{ rigid, fixed, mass, bounce, axes: { moments, frame } }] of world.js, in the units of the engine.
 * perMetre: engine units in a metre. Use: before() ahead of a step, after(its seconds) behind it; after() returns true when something bounced.
 */
export function createImpacts(world, bodies, { perMetre, ground }) {
  const slowest = SLOWEST * perMetre;
  const owner = new Map();
  for (const body of [...bodies, ground])
    for (let index = 0; index < body.rigid.numColliders(); index += 1)
      owner.set(body.rigid.collider(index).handle, body);
  const moving = bodies.filter(body => !body.fixed);

  function before() {
    for (const body of moving) {
      body.speedBefore = list(body.rigid.linvel());
      body.spinBefore = list(body.rigid.angvel());
    }
  }

  /** Did more than gravity change the speed of the body? */
  function wasHit({ rigid, speedBefore, spinBefore, reach }, step) {
    const fall = list(world.gravity).map(value => value * step);
    const change = length(subtract(subtract(list(rigid.linvel()), speedBefore), fall));
    return change + length(subtract(list(rigid.angvel()), spinBefore)) * reach > slowest * 0.5;
  }

  function after(step) {
    const hit = moving.filter(body => wasHit(body, step));
    if (!hit.length) return false;
    const numbers = new Map();
    const states = [];
    const stateOf = body => {
      if (!numbers.has(body)) {
        numbers.set(body, states.length);
        states.push(describe(body));
      }
      return numbers.get(body);
    };
    const points = [];
    const seen = new Set();
    let bounces = false;
    for (const body of hit)
      for (let index = 0; index < body.rigid.numColliders(); index += 1) {
        const collider = body.rigid.collider(index);
        world.contactPairsWith(collider, other => {
          const key = [collider.handle, other.handle].sort().join('/');
          const partner = owner.get(other.handle);
          if (seen.has(key) || !partner) return;
          seen.add(key);
          const bounce = Math.max(body.bounce, partner.bounce);
          const [first, second] = [stateOf(body), stateOf(partner)];
          const met = new Set();
          world.contactPair(collider, other, (manifold, flipped) => {
            const outward = list(manifold.normal());
            const normal = flipped ? outward.map(value => -value) : outward;
            const holder = flipped ? other : collider;
            // The contacts of the shapes, not those of the solver: a body caught in flight has none of the second kind
            for (let contact = 0; contact < manifold.numContacts(); contact += 1) {
              const place = add(
                list(holder.translation()),
                rotate(turnOf(holder), list(manifold.localContactPoint1(contact))),
              );
              const key = place.map(value => Math.round(value / SAME)).join('/');
              if (met.has(key)) continue;
              const arms = [first, second].map(number => subtract(place, states[number].centre));
              const closing = [first, second].reduce((sum, number, side) => {
                const state = states[number];
                if (state.still) return sum;
                const speed = add(state.speedBefore, cross(state.spinBefore, arms[side]));
                return sum + (side ? -1 : 1) * dot(speed, normal);
              }, 0);
              if (manifold.contactDist(contact) > TOUCHING) continue;
              met.add(key);
              const wanted = closing > slowest ? closing * bounce : 0;
              bounces ||= wanted > 0;
              points.push({ first, second, normal, arms, wanted });
            }
          });
        });
      }
    if (!bounces) return false;
    const start = states.map(state => (state.still ? null : { speed: [...state.speed], spin: [...state.spin] }));
    solveBounce(states, points);
    limitEnergy(states, start);
    for (const [body, number] of numbers) {
      if (body.fixed) continue;
      body.rigid.setLinvel(vector(states[number].speed), true);
      body.rigid.setAngvel(vector(states[number].spin), true);
    }
    return true;
  }

  return { before, after };
}

/** A knock never adds energy. Many parts meeting at one moment could, so their bounce is then taken back a little. */
function limitEnergy(states, start) {
  let [before, plain, mixed, bounced] = [0, 0, 0, 0];
  states.forEach((state, index) => {
    if (state.still) return;
    const { speed, spin } = start[index];
    before += state.energy(state.speedBefore, state.spinBefore, state.speedBefore, state.spinBefore);
    plain += state.energy(speed, spin, speed, spin);
    mixed += state.energy(speed, spin, state.speed, state.spin);
    bounced += state.energy(state.speed, state.spin, state.speed, state.spin);
  });
  if (bounced <= before) return;
  // The energy at a share of the bounce is a parabola: bend * share² + slope * share + plain
  const bend = plain - 2 * mixed + bounced;
  const slope = 2 * (mixed - plain);
  const room = Math.max(0, before - plain);
  const share = bend > 0 ? (-slope + Math.sqrt(slope * slope + 4 * bend * room)) / (2 * bend) : 0;
  const part = Math.max(0, Math.min(1, share));
  states.forEach((state, index) => {
    if (state.still) return;
    for (const name of ['speed', 'spin'])
      state[name] = state[name].map((value, axis) => start[index][name][axis] * (1 - part) + value * part);
  });
}

function describe({ rigid, fixed, mass, axes, speedBefore, spinBefore }) {
  const centre = list(rigid.translation());
  if (fixed) return { still: true, centre };
  const way = turnOf(rigid);
  return {
    still: false,
    centre,
    speed: list(rigid.linvel()),
    spin: list(rigid.angvel()),
    speedBefore,
    spinBefore,
    share: 1 / mass,
    energy(speed, spin, otherSpeed, otherSpin) {
      const own = value => rotate(inverse(axes.frame), rotate(inverse(way), value));
      const [first, second] = [own(spin), own(otherSpin)];
      const turning = axes.moments.reduce((sum, moment, axis) => sum + moment * first[axis] * second[axis], 0);
      return (mass * dot(speed, otherSpeed) + turning) / 2;
    },
    turning(lever) {
      const own = rotate(inverse(axes.frame), rotate(inverse(way), lever));
      const eased = own.map((value, axis) => value / axes.moments[axis]);
      return rotate(way, rotate(axes.frame, eased));
    },
  };
}
