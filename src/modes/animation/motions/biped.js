// Ready movements for figures on two legs. Each one is a function from the share of its time to a pose.
// Sizes come from the skeleton, so a child, a robot and a drawn figure all walk with their own legs.

import { HUMAN_LIMBS } from '../characters/human.js';
import { solveLimb } from '../ik.js';
import {
  add,
  axisTurn,
  chain,
  distance,
  inverse,
  multiply,
  rotate,
  smoothstep,
  subtract,
  turnBetween,
  unit,
} from '../math.js';
import { worldPose } from '../skeleton.js';
import { footOf, hermite, placeFoot, sinkFor, stepAt } from './steps.js';

const X = [1, 0, 0];
const Y = [0, 1, 0];
const Z = [0, 0, 1];
const TAU = Math.PI * 2;
const wave = (share, shift = 0) => Math.cos(TAU * (share - shift));
const SIDES = [
  ['Left', 1, 0],
  ['Right', -1, 0.5],
];

/** Lengths and joint places of a skeleton, measured once for a movement. */
export function measureBiped(skeleton) {
  const bone = id => skeleton.bones[skeleton.index.get(id)];
  const feet = Object.fromEntries(
    HUMAN_LIMBS.filter(limb => limb.kind === 'leg').map(limb => [limb.id.replace('Leg', ''), footOf(skeleton, limb)]),
  );
  const leg = distance(feet.Left.hip, feet.Left.knee) + distance(feet.Left.knee, feet.Left.ankle);
  return { skeleton, bone, feet, leg, hips: bone('Hips').head };
}

/**
 * goal: { move, hips, spine, chest, neck, head: turns, arms: { Left: { forward, out, twist, elbow, hand, curl } }, feet }.
 * Arms are degrees: forward and out from hanging straight down.
 */
function assemble(body, goal) {
  const { skeleton, bone, feet } = body;
  const none = [0, 0, 0, 1];
  let pose = {
    Hips: { turn: goal.hips ?? none, move: goal.move ?? [0, 0, 0] },
    Spine: { turn: goal.spine ?? none },
    Chest: { turn: goal.chest ?? none },
    Neck: { turn: goal.neck ?? none },
    Head: { turn: goal.head ?? none },
  };
  for (const [side, sign] of SIDES) {
    const { forward = 0, out = 9, twist = 0, elbow = 12, hand = 6, curl = 18, shrug = 0 } = goal.arms?.[side] ?? {};
    const upper = bone(`${side}UpperArm`);
    const angle = (Math.max(out, skeleton.armsOut ?? 0) * Math.PI) / 180;
    const hanging = [sign * Math.sin(angle), 0, -Math.cos(angle)];
    const down = turnBetween(unit(subtract(upper.tail, upper.head)), hanging);
    const raise = axisTurn(Y, -sign * shrug);
    pose[`${side}Shoulder`] = { turn: raise };
    pose[`${side}UpperArm`] = {
      turn: chain(inverse(raise), axisTurn(X, -forward), axisTurn(hanging, -sign * twist), down),
    };
    pose[`${side}LowerArm`] = { turn: axisTurn(bone(`${side}LowerArm`).bend, elbow) };
    pose[`${side}Hand`] = { turn: axisTurn(bone(`${side}Hand`).bend, hand) };
    pose[`${side}MiddleProximal`] = { turn: axisTurn(bone(`${side}MiddleProximal`).bend, curl) };
  }
  for (const [side] of SIDES) {
    const { place, turn, toes, yaw = 0 } = goal.feet?.[side] ?? placeFoot(feet[side], {});
    const normal = rotate(axisTurn(Z, yaw), X);
    pose = { ...pose, ...solveLimb(skeleton, pose, feet[side].limb, { place, turn }, normal) };
    pose[`${side}Toes`] = { turn: toes };
  }
  return pose;
}

/** Walking and running share one way of moving; the numbers differ. */
function gait(body, settings, style) {
  const { feet, leg, skeleton } = body;
  const stride = leg * style.stride * settings.stride;
  // A round length reads better; the speed follows from it, so the feet still stand
  const duration = Math.max(0.2, Math.round((100 * stride) / (leg * style.speed * settings.speed)) / 100);
  const speed = stride / duration;
  // Long steps need more of everything, short ones less
  const size = Math.min(1.35, settings.stride) * (0.75 + 0.25 * Math.min(1.5, settings.speed));
  const middle = style.duty / 2;
  const step = {
    stride,
    duty: style.duty,
    strike: style.strike * size,
    off: style.off * Math.min(1.1, size),
    lift: leg * style.lift * size,
    rise: style.rise,
    bias: leg * style.bias,
  };
  const trunk = share => ({
    move: [
      leg * style.sway * wave(share, middle),
      0,
      leg * style.bob * size * wave(2 * share, 2 * middle) * (style.flying ? -1 : 1),
    ],
    hips: chain(axisTurn(Z, -style.twist * size * wave(share)), axisTurn(Y, -style.roll * wave(share, middle)), axisTurn(X, style.lean * 0.35)), // prettier-ignore
  });
  const footAt = (side, sign, shift, share) =>
    stepAt(feet[side], share + shift, { ...step, side: -sign * Math.abs(feet[side].ankle[0] - body.hips[0]) * style.narrow }); // prettier-ignore

  // How deep the body hangs is settled once, or it would tremble
  const samples = [];
  for (let index = 0; index < 64; index += 1) {
    const share = index / 64;
    const world = worldPose(skeleton, { Hips: { move: trunk(share).move, turn: trunk(share).hips } });
    for (const [side, sign, shift] of SIDES) {
      const foot = footAt(side, sign, shift, share);
      if (foot.standing) samples.push({ hip: world.places[skeleton.index.get(`${side}UpperLeg`)], ankle: foot.place });
    }
  }
  const sink = Math.max(sinkFor(samples, leg * style.reach), leg * style.least);

  return {
    duration,
    loop: true,
    travel: [0, -speed, 0],
    poseAt(share) {
      const { move, hips } = trunk(share);
      const arm = shift => {
        const swing = wave(share, shift);
        return {
          forward: style.arm * size * swing + style.armBase,
          out: style.out,
          elbow: style.elbow + style.fold * size * swing,
          hand: 6,
          curl: style.curl,
          twist: style.armTwist ?? 0,
        };
      };
      const twist = style.twist * size * wave(share);
      return assemble(body, {
        move: [move[0], move[1], move[2] - sink],
        hips,
        spine: chain(axisTurn(Z, twist * 0.9), axisTurn(X, style.lean * 0.3), axisTurn(Y, style.roll * 0.7 * wave(share, middle))), // prettier-ignore
        chest: chain(axisTurn(Z, twist * 1.1), axisTurn(X, style.lean * 0.35)),
        neck: chain(axisTurn(Z, -twist * 0.5), axisTurn(X, -style.lean * 0.45)),
        head: chain(
          axisTurn(Z, -twist * 0.45),
          axisTurn(X, -style.lean * 0.4 + 1.2 * wave(2 * share, 2 * middle + 0.1)),
        ),
        // The left arm goes forward with the right leg
        arms: { Left: arm(0.5), Right: arm(0) },
        feet: Object.fromEntries(SIDES.map(([side, sign, shift]) => [side, footAt(side, sign, shift, share)])),
      });
    },
  };
}

const WALK = {
  stride: 1.52, speed: 1.5, duty: 0.62, strike: 20, off: -50, lift: 0.055, rise: 0.5, bias: -0.1, sway: 0.022, bob: 0.018,
  twist: 6, roll: 3, lean: 4, narrow: 0.34, reach: 0.985, least: 0.012, arm: 22, armBase: 2, out: 9, elbow: 15, fold: 7, curl: 20,
}; // prettier-ignore
const RUN = {
  stride: 2.5, speed: 3.9, duty: 0.33, strike: 6, off: -52, lift: 0.27, rise: 0.4, bias: -0.12, sway: 0.01, bob: 0.036,
  twist: 9, roll: 3, lean: 12, narrow: 0.62, reach: 0.965, least: 0.05, arm: 42, armBase: -6, out: 13, elbow: 88, fold: 14, curl: 62,
  flying: true, armTwist: 8,
}; // prettier-ignore

/** Standing, with whatever is asked for on top. The feet stay where they are. */
function standing(
  body,
  { breath = 0, sway = 0, sink = 0.004, arms, lean = 0, head, move = [0, 0, 0], feet, hips, chest },
) {
  const { leg } = body;
  return assemble(body, {
    move: add(move, [leg * 0.012 * sway, 0, -leg * (sink + 0.0025 * breath)]),
    hips: chain(hips ?? [0, 0, 0, 1], axisTurn(Y, -0.8 * sway), axisTurn(X, lean * 0.4)),
    spine: chain(axisTurn(X, lean * 0.3 - 0.4 * breath), axisTurn(Y, 0.9 * sway)),
    chest: chain(axisTurn(X, lean * 0.3 - 1.1 * breath), chest ?? [0, 0, 0, 1]),
    neck: axisTurn(X, 0.7 * breath - lean * 0.45),
    head: head ?? axisTurn(X, 0.6 * breath - lean * 0.4),
    arms: {
      Left: { elbow: 14, shrug: 1.1 * breath, forward: 1.5, ...arms?.Left },
      Right: { elbow: 14, shrug: 1.1 * breath, forward: 1.5, ...arms?.Right },
    },
    feet,
  });
}

const idle = (body, { speed }) => ({
  duration: 4 / speed,
  loop: true,
  poseAt: share =>
    standing(body, {
      breath: -wave(share),
      sway: Math.sin(TAU * share) * 0.8,
      head: chain(axisTurn(Z, 3 * Math.sin(TAU * share)), axisTurn(X, -0.6 * wave(share))),
    }),
});

/** From one height to another, with the speed given at both ends. */
function along(from, to, start, end, speedIn, speedOut, time) {
  const span = to - from;
  return hermite(start, end, speedIn * span, speedOut * span, (time - from) / span);
}

/** A value through given moments, at rest at every turning point: [[time, value], ...]. */
function curve(points, time) {
  if (time <= points[0][0]) return points[0][1];
  for (let index = 1; index < points.length; index += 1) {
    const [[before, low], [after, high]] = [points[index - 1], points[index]];
    if (time <= after) return low + (high - low) * smoothstep(before, after, time);
  }
  return points.at(-1)[1];
}

function waveHand(body, { speed }) {
  const length = 3.2;
  return {
    duration: length / speed,
    loop: false,
    poseAt(share) {
      const time = share * length;
      const up = curve([[0.1, 0], [0.75, 1], [2.45, 1], [3.1, 0]], time); // prettier-ignore
      const shake = curve([[0.6, 0], [0.95, 1], [2.2, 1], [2.55, 0]], time) * Math.sin(TAU * 1.9 * (time - 0.6)); // prettier-ignore
      return standing(body, {
        breath: Math.sin(TAU * share),
        chest: axisTurn(Z, -4 * up),
        head: chain(axisTurn(Z, -6 * up), axisTurn(Y, 4 * up)),
        arms: {
          Right: {
            out: 9 + 78 * up,
            forward: 1.5 + 14 * up,
            twist: 78 * up,
            elbow: 14 + 78 * up + 20 * shake,
            hand: 6 - 6 * up,
            curl: 18 - 16 * up,
          },
        },
      });
    },
  };
}

function crouch(body, { speed, depth }) {
  const length = 2.6;
  return {
    duration: length / speed,
    loop: false,
    poseAt(share) {
      const down = curve([[0.1, 0], [0.95, 1], [1.55, 1], [2.45, 0]], share * length) * depth; // prettier-ignore
      return standing(body, {
        sink: 0.004 + 0.43 * down,
        lean: 34 * down,
        move: [0, body.leg * 0.1 * down, 0],
        arms: Object.fromEntries(
          SIDES.map(([side]) => [side, { forward: 1.5 + 52 * down, elbow: 14 + 34 * down, out: 9 + 5 * down }]),
        ),
      });
    },
  };
}

function jump(body, { height, speed }) {
  const { leg, feet } = body;
  const rise = leg * 0.42 * height;
  // Falling takes as long as it does: a small figure lands sooner
  const flight = Math.max(0.24, 2 * Math.sqrt((2 * rise) / 9810)) / speed;
  const [begin, ready, leave] = [0.04, 0.42 / speed, 0.62 / speed];
  const land = leave + flight;
  const deep = land + 0.17 / speed;
  const duration = Math.round((deep + 0.55 / speed) * 100) / 100;
  const calm = duration - 0.05;
  const push = (4 * rise) / flight; // speed at which the body leaves and meets the floor
  // Height of the hips: one flowing line through crouch, flight and landing
  const heightAt = time => {
    if (time < ready) return -leg * (0.004 + 0.3 * smoothstep(begin, ready, time));
    if (time < leave) return along(ready, leave, -0.304 * leg, 0.02 * leg, 0, push, time);
    // It lands with bent knees, a little lower than it left
    const fall = (0.07 * leg * (time - leave)) / flight;
    if (time < land) return 0.02 * leg - fall + (4 * rise * (time - leave) * (land - time)) / flight ** 2;
    if (time < deep) return along(land, deep, -0.05 * leg, -0.24 * leg, -push - (0.07 * leg) / flight, 0, time);
    return -leg * (0.24 - 0.236 * smoothstep(deep, calm, time));
  };
  return {
    duration,
    loop: false,
    moments: [
      leave - 0.04,
      leave - 0.015,
      leave,
      leave + flight * 0.06,
      land - flight * 0.06,
      land,
      land + 0.02,
      land + 0.045,
    ],
    poseAt(share) {
      const time = share * duration;
      const air = Math.min(1, Math.max(0, (time - leave) / flight));
      const free = smoothstep(-0.12, 0.2, air) * smoothstep(-0.12, 0.2, 1 - air);
      const up = 4 * rise * air * (1 - air) * free * 1.12;
      const height = heightAt(time);
      const heel = curve(
        [
          [ready, 0],
          [leave, -46],
          [leave + flight * 0.5, -28],
          [land, -12],
          [land + 0.09, 0],
        ],
        time,
      );
      const arm = curve([[begin, 0], [ready, -48], [leave + 0.08, 128], [land, 62], [deep + 0.05, 18], [calm, 0]], time); // prettier-ignore
      const lean = curve(
        [
          [begin, 0],
          [ready, 30],
          [leave, 3],
          [land, 10],
          [deep, 26],
          [calm, 0],
        ],
        time,
      );
      return standing(body, {
        sink: 0,
        lean,
        move: [0, leg * 0.07 * Math.max(0, -height / leg) - leg * 0.035 * curve([[ready, 0], [leave, 1], [land, 0]], time), height], // prettier-ignore
        arms: Object.fromEntries(
          SIDES.map(([side]) => [side, { forward: 1.5 + arm, elbow: 16 + (22 * Math.abs(arm)) / 128, out: 11 }]),
        ),
        feet: Object.fromEntries(
          SIDES.map(([side]) => [
            side,
            placeFoot(feet[side], { up, pitch: heel, flat: 1 - 0.8 * Math.min(1, up / rise) }),
          ]),
        ),
      });
    },
  };
}

/** A quarter turn on the spot with two steps. */
function turnAround(body, { speed, side: way }) {
  const { feet, leg } = body;
  const length = 1.5;
  const sign = way === 'right' ? -1 : 1;
  const first = sign > 0 ? 'Left' : 'Right';
  return {
    duration: length / speed,
    loop: false,
    poseAt(share) {
      const time = share * length;
      const yaw = sign * 90 * smoothstep(0.12, 1.2, time);
      const look = sign * 90 * smoothstep(0, 0.95, time) - yaw;
      const step = side => {
        const [from, to] = side === first ? [0.2, 0.68] : [0.72, 1.2];
        const t = Math.min(1, Math.max(0, (time - from) / (to - from)));
        const own = sign * 90 * smoothstep(0, 1, t);
        const lift = Math.sin(Math.PI * t) ** 2;
        return {
          ...placeFoot(feet[side], { yaw: own, up: leg * 0.07 * lift, pitch: -14 * lift }),
          yaw: (own + yaw) / 2,
        };
      };
      // The weight is over the foot that stands
      const lean = curve([[0.05, 0], [0.4, 1], [0.94, -1], [1.35, 0]], time) * (first === 'Left' ? -1 : 1); // prettier-ignore
      const over = rotate(axisTurn(Z, yaw), [leg * 0.055 * lean, 0, 0]);
      return standing(body, {
        sink: 0.035,
        hips: axisTurn(Z, yaw),
        move: over,
        chest: axisTurn(Z, look * 0.3),
        head: axisTurn(Z, look * 0.6),
        arms: { Left: { forward: 5 * lean, out: 11 }, Right: { forward: -5 * lean, out: 11 } },
        feet: { Left: step('Left'), Right: step('Right') },
      });
    },
  };
}

export const BIPED = {
  idle: (body, settings) => idle(body, settings),
  walk: (body, settings) => gait(body, settings, WALK),
  run: (body, settings) => gait(body, settings, RUN),
  jump,
  wave: waveHand,
  crouch,
  turn: turnAround,
};
/** How far keys may lie from the movement itself. Feet that stand must not tremble. */
export const bipedTolerance = (bone, channel) => (channel === 'move' ? 0.8 : /Leg|Foot|Hips/.test(bone) ? 0.15 : 0.7);
