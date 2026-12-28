// How a foot goes through one step: it stands and travels back under the body, rolls over the toes, swings forward.
// Everything is measured from the place of the foot in the rest pose; the figure walks on the spot towards -y.

import { add, axisTurn, clamp, multiply, rotate, smoothstep, subtract } from '../math.js';

const X = [1, 0, 0];

/** The places of a leg that matter for standing. ground: height of the floor. */
export function footOf(skeleton, limb) {
  const bone = id => skeleton.bones[skeleton.index.get(id)];
  const [upper, lower, foot, toes] = [bone(limb.upper), bone(limb.lower), bone(limb.end), bone(limb.toe)];
  const heel = foot.also?.[0][1];
  return {
    limb,
    hip: upper.head,
    knee: lower.head,
    ankle: foot.head,
    ball: toes.head,
    tip: toes.tail,
    heel: heel ? [foot.head[0], heel[1], skeleton.ground ?? 0] : null,
  };
}

/**
 * The foot on or above the floor. forward, side, up: how far from its rest place, pitch: degrees, toes up is positive.
 * It turns around the heel when the toes are up and around the ball when the heel is up; then the toes stay flat.
 * yaw: turning on the spot around the middle of the figure. Returns { place, turn, toes } for the ankle.
 */
export function placeFoot(foot, { forward = 0, side = 0, up = 0, pitch = 0, yaw = 0, flat = 1 }) {
  const pivot = pitch > 0 && foot.heel ? foot.heel : foot.ball;
  const tilt = axisTurn(X, -pitch);
  const around = axisTurn([0, 0, 1], yaw);
  const tilted = add(pivot, rotate(tilt, subtract(foot.ankle, pivot)));
  const place = add(rotate(around, add(tilted, [side, -forward, 0])), [0, 0, up]);
  return {
    place,
    turn: multiply(around, tilt),
    toes: pitch > 0 && foot.heel ? [0, 0, 0, 1] : axisTurn(X, pitch * flat),
  };
}

/** From a to b with the given slopes, t from 0 to 1. */
export const hermite = (a, b, slopeA, slopeB, t) => {
  const [t2, t3] = [t * t, t * t * t];
  return a * (2 * t3 - 3 * t2 + 1) + slopeA * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + slopeB * (t3 - t2);
};

/**
 * One leg over a whole cycle. phase 0: the foot touches the floor.
 * stride: way covered in a cycle, duty: share of the cycle the foot stands, strike and off: pitch at touch and leaving,
 * lift: height of the swinging foot, side: shift towards the middle line.
 */
export function stepAt(foot, phase, { stride, duty, strike, off, lift, side = 0, bias = 0, rise = 0.55 }) {
  const p = phase - Math.floor(phase);
  const standing = at => {
    const share = at / duty;
    const pitch = share < 0.22 ? strike * (1 - smoothstep(0, 0.22, share)) : off * smoothstep(rise, 1.12, share) * 1.2;
    return { forward: bias + stride * (duty / 2 - at), side, pitch };
  };
  if (p <= duty) return { ...placeFoot(foot, standing(p)), standing: true };
  const t = (p - duty) / (1 - duty);
  const small = 0.002;
  const [leave, before] = [standing(duty), standing(duty - small)];
  const [land, after] = [standing(0), standing(small)];
  const [from, earlier, to, later] = [leave, before, land, after].map(state => placeFoot(foot, state));
  const speed = (now, next, axis) => ((next.place[axis] - now.place[axis]) / small) * (1 - duty);
  const place = [0, 1, 2].map(axis =>
    hermite(from.place[axis], to.place[axis], speed(earlier, from, axis), speed(to, later, axis), t),
  );
  const pitch =
    t < 0.5
      ? hermite(leave.pitch, off * 0.35, ((leave.pitch - before.pitch) / small) * (1 - duty) * 0.5, strike * 0.6, t * 2)
      : hermite(off * 0.35, strike, strike * 0.6, ((after.pitch - land.pitch) / small) * (1 - duty) * 0.5, t * 2 - 1);
  const turn = axisTurn(X, -pitch);
  // The bent toes straighten soon after they leave the floor
  const toes = axisTurn(X, Math.min(0, leave.pitch) * (1 - smoothstep(0, 0.45, t)));
  place[2] += lift * Math.sin(Math.PI * clamp(t, 0, 1)) ** 2;
  // Nothing may dip into the floor on the way
  const clear = lift * 0.3 * Math.sin(Math.PI * t);
  const ball = add(place, rotate(turn, subtract(foot.ball, foot.ankle)));
  const tip = add(ball, rotate(multiply(turn, toes), subtract(foot.tip, foot.ball)));
  const heel = foot.heel && add(place, rotate(turn, subtract(foot.heel, foot.ankle)));
  const low = Math.max(
    foot.ball[2] + clear - ball[2],
    foot.tip[2] + clear - tip[2],
    heel ? foot.heel[2] + clear - heel[2] : 0,
    0,
  );
  place[2] += low;
  return { place, turn, toes, standing: false };
}

/**
 * How much the body has to sink so that every standing leg reaches its foot. samples: [{ hip, ankle }] in the world.
 */
export function sinkFor(samples, reach) {
  let sink = 0;
  for (const { hip, ankle } of samples) {
    const flat = Math.hypot(hip[0] - ankle[0], hip[1] - ankle[1]);
    const height = Math.sqrt(Math.max(0, reach * reach - flat * flat));
    sink = Math.max(sink, hip[2] - (ankle[2] + height));
  }
  return sink;
}
