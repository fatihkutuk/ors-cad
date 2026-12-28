// Clips: named movements made of keys. A key: [time in seconds, value, ease of the way to the next key].
// tracks: { boneId: { turn: keys, angle: keys, move: keys } }. Nothing here changes its input.

import { slerp } from './math.js';

export const EASES = ['smooth', 'linear', 'step'];
const SAME_TIME = 0.0005;
const DIGITS = { turn: 1e5, angle: 1e3, move: 1e2 };

export const roundTime = time => Math.round(time * 1000) / 1000;
export function roundValue(channel, value) {
  const digits = DIGITS[channel];
  return Array.isArray(value)
    ? value.map(item => Math.round(item * digits) / digits || 0)
    : Math.round(value * digits) / digits || 0;
}

const toList = value => (Array.isArray(value) ? value : [value]);

/** The same orientation can be written with two signs; this picks the one next to `near`, the shorter way round. */
function facing(channel, value, near) {
  if (channel !== 'turn') return toList(value);
  const cosine = value.reduce((sum, item, index) => sum + item * near[index], 0);
  return cosine < 0 ? value.map(item => -item) : value;
}

/** The slope at a key: through its neighbours, flat at turning points, never overshooting. */
function slope(before, key, after, channel) {
  const middle = toList(key[1]);
  if (!before || !after) return middle.map(() => 0);
  const low = facing(channel, before[1], middle);
  const high = facing(channel, after[1], middle);
  const [first, second] = [Math.max(1e-6, key[0] - before[0]), Math.max(1e-6, after[0] - key[0])];
  return middle.map((value, index) => {
    const incoming = (value - low[index]) / first;
    const outgoing = (high[index] - value) / second;
    if (incoming * outgoing <= 0) return 0;
    const mean = (high[index] - low[index]) / (first + second);
    const limit = 3 * Math.min(Math.abs(incoming), Math.abs(outgoing));
    return Math.sign(mean) * Math.min(Math.abs(mean), limit);
  });
}

function normal(list) {
  const size = Math.hypot(...list) || 1;
  return list.map(item => item / size);
}

/** The value of one track at a time. A looping track runs from its last key back into its first one. */
export function sampleKeys(keys, time, channel, { loop = false, duration = 0 } = {}) {
  const count = keys.length;
  if (count === 1) return keys[0][1];
  const shifted = (key, by) => [key[0] + by, key[1], key[2]];
  // A key on the first and one on the last moment are the same moment of a loop
  const doubled = loop && keys[0][0] < SAME_TIME && Math.abs(keys[count - 1][0] - duration) < SAME_TIME;
  const at = index => {
    if (index >= 0 && index < count) return keys[index];
    if (!loop) return undefined;
    if (index < 0) return shifted(keys[count + index - (doubled ? 1 : 0)] ?? keys[0], -duration);
    return shifted(keys[index - count + (doubled ? 1 : 0)] ?? keys[count - 1], duration);
  };
  let index = keys.findIndex(key => key[0] > time) - 1;
  if (index === -2) index = count - 1;
  const from = at(index);
  const to = at(index + 1);
  if (!from) return to[1];
  if (!to || from[2] === 'step') return from[1];
  const span = to[0] - from[0];
  if (span < 1e-6) return to[1];
  const t = Math.min(1, Math.max(0, (time - from[0]) / span));
  if (from[2] === 'linear') {
    if (channel === 'turn') return slerp(from[1], to[1], t);
    if (channel === 'angle') return from[1] + (to[1] - from[1]) * t;
    return from[1].map((value, axis) => value + (to[1][axis] - value) * t);
  }
  const start = toList(from[1]);
  const end = facing(channel, to[1], start);
  const leave = slope(at(index - 1), from, to, channel);
  const arrive = slope([from[0], start], [to[0], end], at(index + 2), channel);
  const [t2, t3] = [t * t, t * t * t];
  const value = start.map(
    (item, axis) =>
      item * (2 * t3 - 3 * t2 + 1) +
      leave[axis] * span * (t3 - 2 * t2 + t) +
      end[axis] * (3 * t2 - 2 * t3) +
      arrive[axis] * span * (t3 - t2),
  );
  if (channel === 'turn') return normal(value);
  return channel === 'angle' ? value[0] : value;
}

/** The pose of a clip at a time. Bones without keys stay as they are in the rest pose. */
export function samplePose(clip, time) {
  const at = clip.loop ? wrap(time, clip.duration) : Math.min(clip.duration, Math.max(0, time));
  const pose = {};
  for (const [bone, channels] of Object.entries(clip.tracks)) {
    const entry = {};
    for (const [channel, keys] of Object.entries(channels))
      if (keys.length) entry[channel] = sampleKeys(keys, at, channel, clip);
    pose[bone] = entry;
  }
  return pose;
}

/** The end of a loop stays its end; everything after it starts again. */
export function wrap(time, duration) {
  if (time >= 0 && time <= duration) return time;
  return ((time % duration) + duration) % duration;
}

/** Leaves out the keys that a joint can no longer use: a hinge has an angle, a free joint a turn. Places stay. */
export function fitTracks(clips, bones) {
  const useless = new Map(bones.map(bone => [bone.id, bone.hinge ? 'turn' : 'angle']));
  return clips.map(clip => {
    if (!Object.entries(clip.tracks).some(([id, channels]) => channels[useless.get(id)])) return clip;
    const tracks = {};
    for (const [id, channels] of Object.entries(clip.tracks)) {
      const { [useless.get(id)]: gone, ...rest } = channels;
      if (Object.keys(rest).length) tracks[id] = rest;
    }
    return { ...clip, tracks };
  });
}

const withTracks = (clip, tracks) => ({ ...clip, tracks });

/** entries: { boneId: { turn, angle, move } }, the values to write at this time. An existing key keeps its ease. */
export function setKeys(clip, time, entries, ease) {
  const at = roundTime(time);
  const tracks = { ...clip.tracks };
  for (const [bone, entry] of Object.entries(entries)) {
    const channels = { ...tracks[bone] };
    for (const [channel, value] of Object.entries(entry)) {
      if (value === undefined) continue;
      const keys = channels[channel] ?? [];
      const old = keys.find(key => Math.abs(key[0] - at) < SAME_TIME);
      const kept = ease ?? old?.[2];
      const key = [at, roundValue(channel, value), ...(kept && kept !== 'smooth' ? [kept] : [])];
      channels[channel] = [...keys.filter(other => other !== old), key].sort((a, b) => a[0] - b[0]);
    }
    tracks[bone] = channels;
  }
  return withTracks(clip, tracks);
}

/** A key on the timeline is every value of one bone at one time. */
export const keyId = (bone, time) => `${bone}@${roundTime(time)}`;
const readId = id => {
  const cut = id.lastIndexOf('@');
  return [id.slice(0, cut), Number(id.slice(cut + 1))];
};

/** { boneId: [times] } */
export function keyTimes(clip) {
  return Object.fromEntries(
    Object.entries(clip.tracks)
      .map(([bone, channels]) => [
        bone,
        [...new Set(Object.values(channels).flatMap(keys => keys.map(key => key[0])))].sort((a, b) => a - b),
      ])
      .filter(([, times]) => times.length),
  );
}

function mapTracks(clip, change) {
  const tracks = {};
  for (const [bone, channels] of Object.entries(clip.tracks)) {
    const kept = {};
    for (const [channel, keys] of Object.entries(channels)) {
      const next = change(keys, bone, channel);
      if (next.length) kept[channel] = next;
    }
    if (Object.keys(kept).length) tracks[bone] = kept;
  }
  return withTracks(clip, tracks);
}

export function removeKeys(clip, ids) {
  const gone = new Set(ids);
  return mapTracks(clip, (keys, bone) => keys.filter(key => !gone.has(keyId(bone, key[0]))));
}

/** Moves keys in time. A moved key replaces the one it lands on. The whole group stays inside the clip. */
export function moveKeys(clip, ids, seconds) {
  const moving = new Set(ids);
  const times = ids.map(id => readId(id)[1]);
  const by = Math.min(clip.duration - Math.max(...times), Math.max(-Math.min(...times), seconds));
  const next = mapTracks(clip, (keys, bone) => {
    const moved = keys
      .filter(key => moving.has(keyId(bone, key[0])))
      .map(key => [roundTime(key[0] + by), ...key.slice(1)]);
    const still = keys.filter(
      key => !moving.has(keyId(bone, key[0])) && !moved.some(other => Math.abs(other[0] - key[0]) < SAME_TIME),
    );
    return [...still, ...moved].sort((a, b) => a[0] - b[0]);
  });
  return { clip: next, ids: ids.map(id => keyId(readId(id)[0], readId(id)[1] + by)) };
}

/** Keys to put on the clipboard; times count from the first one. */
export function copyKeys(clip, ids) {
  const wanted = new Set(ids);
  const picked = mapTracks(clip, (keys, bone) => keys.filter(key => wanted.has(keyId(bone, key[0]))));
  const first = Math.min(...ids.map(id => readId(id)[1]));
  return mapTracks(picked, keys => keys.map(key => [roundTime(key[0] - first), ...key.slice(1)])).tracks;
}

export function pasteKeys(clip, copied, time) {
  let next = clip;
  const ids = [];
  for (const [bone, channels] of Object.entries(copied))
    for (const [channel, keys] of Object.entries(channels))
      for (const [offset, value, ease] of keys) {
        const at = roundTime(time + offset);
        if (at > clip.duration + SAME_TIME) continue;
        next = setKeys(next, at, { [bone]: { [channel]: value } }, ease ?? 'smooth');
        ids.push(keyId(bone, at));
      }
  return { clip: next, ids: [...new Set(ids)] };
}

export function setEase(clip, ids, ease) {
  const wanted = new Set(ids);
  return mapTracks(clip, (keys, bone) =>
    keys.map(key => (wanted.has(keyId(bone, key[0])) ? [key[0], key[1], ...(ease === 'smooth' ? [] : [ease])] : key)),
  );
}

export function easeOf(clip, ids) {
  const found = new Set();
  const wanted = new Set(ids);
  for (const [bone, channels] of Object.entries(clip.tracks))
    for (const keys of Object.values(channels))
      for (const key of keys) if (wanted.has(keyId(bone, key[0]))) found.add(key[2] ?? 'smooth');
  return found.size === 1 ? [...found][0] : null;
}

/** stretch: the keys keep their share of the clip; otherwise keys after the new end are dropped. */
export function setDuration(clip, duration, stretch) {
  const factor = stretch ? duration / clip.duration : 1;
  const next = mapTracks(clip, keys =>
    keys.map(key => [roundTime(key[0] * factor), ...key.slice(1)]).filter(key => key[0] <= duration + SAME_TIME),
  );
  const travel = next.travel && stretch ? { travel: next.travel.map(speed => speed / factor) } : {};
  return { ...next, ...travel, duration: roundTime(duration) };
}

export const countKeys = clip => Object.values(keyTimes(clip)).reduce((sum, times) => sum + times.length, 0);
