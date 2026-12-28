// What a picture or a video shows over time: one movement repeated, or several in a row that flow into each other.

import { samplePose } from '../clips.js';
import { add, axisTurn, mix, multiply, normalized, rotate, scaled, slerp, smoothstep, twistDegrees } from '../math.js';
import { localTurn } from '../skeleton.js';

const BLEND = 0.35; // seconds two movements overlap
const UP = [0, 0, 1];

/** The pose of the root in the world: { turn, move }, the rest of the pose stays as it is. */
function placed(skeleton, pose, base) {
  const root = skeleton.bones[0];
  const entry = pose[root.id];
  const move = rotate(base.turn, entry?.move ?? [0, 0, 0]);
  // Turning happens around the middle of the figure on the floor, not around the hips
  const offset = [root.head[0], root.head[1], 0];
  const swing = add(rotate(base.turn, offset), offset, -1);
  return {
    ...pose,
    [root.id]: { turn: normalized(multiply(base.turn, localTurn(root, entry))), move: add(move, swing) },
  };
}

function mixPoses(skeleton, a, b, share) {
  const result = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const bone = skeleton.bones[skeleton.index.get(id)];
    if (!bone) continue;
    if (bone.hinge) {
      const [from, to] = [a[id]?.angle ?? 0, b[id]?.angle ?? 0];
      result[id] = { angle: from + (to - from) * share };
      continue;
    }
    result[id] = { turn: slerp(localTurn(bone, a[id]), localTurn(bone, b[id]), share) };
    if (a[id]?.move || b[id]?.move) result[id].move = mix(a[id]?.move ?? [0, 0, 0], b[id]?.move ?? [0, 0, 0], share);
  }
  return result;
}

/**
 * wanted: [{ clip, repeat }]. Returns { duration, at(time): { pose, way } }: way is how far the figure has walked.
 * One movement alone keeps its keys exactly; a loop then ends where it began.
 */
export function createShow(skeleton, wanted) {
  // Only a loop runs on into itself. Anything else starts anew from where it ended
  const list = wanted.flatMap(item =>
    item.clip.loop ? [item] : Array.from({ length: item.repeat }, () => ({ clip: item.clip, repeat: 1 })),
  );
  if (list.length === 1) {
    const [{ clip, repeat }] = list;
    return {
      duration: clip.duration * repeat,
      at(time) {
        const inside = clip.loop ? time % clip.duration : time;
        return { pose: samplePose(clip, inside), way: scaled(clip.travel ?? [0, 0, 0], time) };
      },
    };
  }
  const root = skeleton.bones[0];
  const parts = [];
  let base = { turn: [0, 0, 0, 1], way: [0, 0, 0] };
  let start = 0;
  list.forEach(({ clip, repeat }, index) => {
    const span = clip.duration * repeat;
    const next = list[index + 1];
    const blend = next ? Math.min(BLEND, span / 2, (next.clip.duration * next.repeat) / 2) : 0;
    const part = { clip, start, end: start + span, from: base, blendOut: blend };
    parts.push(part);
    // A movement that turned the figure hands its new direction on
    const last = clip.loop ? undefined : samplePose(clip, clip.duration)[root.id];
    const turned = last && !root.hinge ? twistDegrees(localTurn(root, last), UP) : 0;
    base = {
      turn: Math.abs(turned) > 15 ? normalized(multiply(axisTurn(UP, turned), base.turn)) : base.turn,
      way: wayOf(part, start + span - blend),
    };
    start += span - blend;
  });
  const duration = parts.at(-1).end;

  function wayOf(part, time) {
    return add(part.from.way, rotate(part.from.turn, scaled(part.clip.travel ?? [0, 0, 0], time - part.start)));
  }
  function poseOf(part, time) {
    const { clip } = part;
    const passed = Math.max(0, time - part.start);
    const whole = Math.floor((passed + 1e-6) / clip.duration);
    const inside = Math.min(
      clip.duration,
      passed - (time >= part.end - 1e-6 && whole ? whole - 1 : whole) * clip.duration,
    );
    const pose = samplePose(clip, Math.max(0, inside));
    return root.hinge ? pose : placed(skeleton, pose, part.from);
  }
  return {
    duration,
    parts: parts.map(({ start: from, end }) => ({ from, end })),
    at(time) {
      let index = parts.findIndex(part => time < part.end);
      if (index < 0) index = parts.length - 1;
      const part = parts[index];
      const next = parts[index + 1];
      const pose = poseOf(part, time);
      const way = wayOf(part, time);
      if (!next || time <= next.start) return { pose, way };
      const share = smoothstep(next.start, part.end, time);
      return { pose: mixPoses(skeleton, pose, poseOf(next, time), share), way: mix(way, wayOf(next, time), share) };
    },
  };
}
