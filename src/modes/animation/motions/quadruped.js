// Ready movements for animals on four legs.

import { ANIMAL_LIMBS } from '../characters/quadruped.js';
import { solveLimb } from '../ik.js';
import { add, axisTurn, chain, distance } from '../math.js';
import { worldPose } from '../skeleton.js';
import { footOf, placeFoot, sinkFor, stepAt } from './steps.js';

const X = [1, 0, 0];
const Y = [0, 1, 0];
const Z = [0, 0, 1];
const TAU = Math.PI * 2;
const wave = (share, shift = 0) => Math.cos(TAU * (share - shift));

export function measureQuadruped(skeleton) {
  const feet = ANIMAL_LIMBS.map(limb => {
    const foot = footOf(skeleton, limb);
    return { ...foot, id: limb.id, reach: distance(foot.hip, foot.knee) + distance(foot.knee, foot.ankle) };
  });
  const leg = feet.reduce((sum, foot) => sum + (foot.hip[2] - (skeleton.ground ?? 0)), 0) / feet.length;
  return { skeleton, feet, leg };
}

/** goal: { move, hips, spine, chest, neck, head, tail: degrees sideways, tailUp, feet: { [limb id]: place } }. */
function assemble({ skeleton, feet }, goal) {
  const none = [0, 0, 0, 1];
  const tail = share => ({
    turn: chain(axisTurn(Z, (goal.tail ?? 0) * share), axisTurn(X, -(goal.tailUp ?? 0) * share)),
  });
  let pose = {
    Hips: { turn: goal.hips ?? none, move: goal.move ?? [0, 0, 0] },
    Spine: { turn: goal.spine ?? none },
    Chest: { turn: goal.chest ?? none },
    Neck: { turn: goal.neck ?? none },
    Head: { turn: goal.head ?? none },
    Tail1: tail(0.4),
    Tail2: tail(0.7),
    Tail3: tail(1),
  };
  for (const foot of feet) {
    const { place, turn, toes } = goal.feet?.[foot.id] ?? placeFoot(foot, {});
    const normal = foot.id.includes('Front') ? [-1, 0, 0] : X;
    pose = { ...pose, ...solveLimb(skeleton, pose, foot.limb, { place, turn }, normal) };
    pose[foot.limb.toe] = { turn: toes };
  }
  return pose;
}

function gait(body, settings, style) {
  const { skeleton, feet, leg } = body;
  const stride = leg * style.stride * settings.stride;
  const duration = Math.max(0.2, Math.round((100 * stride) / (leg * style.speed * settings.speed)) / 100);
  const speed = stride / duration;
  const size = Math.min(1.3, settings.stride) * (0.75 + 0.25 * Math.min(1.5, settings.speed));
  const trunk = share => ({
    move: [leg * style.sway * wave(share, style.duty / 2), 0, leg * style.bob * size * wave(2 * share, style.high)],
    hips: chain(axisTurn(Z, style.twist * size * wave(share, 0.05)), axisTurn(X, style.pitch * wave(2 * share, 0.3))),
    spine: axisTurn(Z, -style.twist * size * wave(share, 0.05)),
    chest: axisTurn(Z, -style.twist * size * wave(share, 0.05) * 0.8),
  });
  const footAt = (foot, share) =>
    stepAt(foot, share + style.phases[foot.id], {
      stride,
      duty: style.duty,
      strike: foot.id.includes('Front') ? style.frontStrike : style.backStrike,
      off: style.off * size,
      lift: leg * style.lift * size,
      side: -Math.sign(foot.ankle[0]) * Math.abs(foot.ankle[0]) * style.narrow,
      rise: 0.45,
    });
  const samples = [];
  let sink = leg * style.least;
  for (const foot of feet) {
    samples.length = 0;
    for (let index = 0; index < 48; index += 1) {
      const share = index / 48;
      const now = trunk(share);
      const world = worldPose(skeleton, {
        Hips: { move: now.move, turn: now.hips },
        Spine: { turn: now.spine },
        Chest: { turn: now.chest },
      });
      const step = footAt(foot, share);
      if (step.standing) samples.push({ hip: world.places[skeleton.index.get(foot.limb.upper)], ankle: step.place });
    }
    sink = Math.max(sink, sinkFor(samples, foot.reach * 0.985));
  }
  return {
    duration,
    loop: true,
    travel: [0, -speed, 0],
    poseAt(share) {
      const now = trunk(share);
      const nod = style.nod * wave(2 * share, style.high + 0.25);
      return assemble(body, {
        ...now,
        move: add(now.move, [0, 0, -sink]),
        neck: chain(axisTurn(Z, style.twist * 0.6 * wave(share, 0.05)), axisTurn(X, style.neck + nod)),
        head: axisTurn(X, -style.neck * 0.8 - nod * 0.7),
        tail: style.tail * Math.sin(TAU * share),
        tailUp: style.tailUp,
        feet: Object.fromEntries(feet.map(foot => [foot.id, footAt(foot, share)])),
      });
    },
  };
}

const WALK = {
  stride: 1.42, speed: 1.75, duty: 0.66, phases: { LeftBackLeg: 0, LeftFrontLeg: 0.75, RightBackLeg: 0.5, RightFrontLeg: 0.25 },
  frontStrike: 14, backStrike: 8, off: -42, lift: 0.1, narrow: 0.25, least: 0.012, bob: 0.008, high: 0.3, sway: 0.012, twist: 3.2, pitch: 0.5,
  neck: 10, nod: 2.5, tail: 9, tailUp: 4,
}; // prettier-ignore
const TROT = {
  stride: 1.95, speed: 3.7, duty: 0.44, phases: { LeftBackLeg: 0, LeftFrontLeg: 0.5, RightBackLeg: 0.5, RightFrontLeg: 0 },
  frontStrike: 10, backStrike: 5, off: -52, lift: 0.17, narrow: 0.32, least: 0.03, bob: 0.02, high: 0.94, sway: 0.004, twist: 1.6, pitch: 0.4,
  neck: 3, nod: 1.2, tail: 4, tailUp: 14,
}; // prettier-ignore

const idle = (body, { speed }) => ({
  duration: 4 / speed,
  loop: true,
  poseAt(share) {
    const breath = -wave(share);
    const look = Math.sin(TAU * share);
    return assemble(body, {
      move: [body.leg * 0.008 * look, 0, -body.leg * (0.012 + 0.004 * breath)],
      hips: axisTurn(Y, -0.6 * look),
      spine: axisTurn(X, 0.5 * breath),
      chest: axisTurn(X, -0.6 * breath),
      neck: chain(axisTurn(Z, 7 * look), axisTurn(X, 1.4 * breath)),
      head: chain(axisTurn(Z, 5 * look), axisTurn(X, -1.2 * breath)),
      tail: 16 * Math.sin(TAU * 4 * share),
      tailUp: 10,
    });
  },
});

export const QUADRUPED = {
  idle,
  walk: (body, settings) => gait(body, settings, WALK),
  trot: (body, settings) => gait(body, settings, TROT),
};
export const quadrupedTolerance = (bone, channel) =>
  channel === 'move' ? 0.5 : /Leg|Foot/.test(bone) ? 0.2 : /Hips|Spine|Chest/.test(bone) ? 0.12 : 0.8;
