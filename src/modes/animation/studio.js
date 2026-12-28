// The state of the animation screen without the screen: which bone, which moment, the pose being changed.
// way: how far a walking clip has carried the figure, for the floor under it.
// Changes go to the store as one undo step each; the open pose and the playhead are not part of the undo history.

import { removeKeys, roundTime, samplePose, setKeys, wrap } from './clips.js';
import { activeClip, activeWork, changeClip } from './project.js';
import { SUBJECTS } from './subjects.js';

export const FRAME = 1 / 30;

export function createStudio(store, context = {}) {
  const listeners = new Set();
  const state = { time: 0, playing: false, bone: null, keys: [], autoKey: true, lockFeet: true, way: [0, 0, 0] };
  let draft = null; // entries changed but not yet written as keys
  let kept = {}; // skeleton of the last work
  /** A walking figure covers ground: how far it has come since the screen was opened. */
  const walk = seconds => {
    const { travel } = studio.clip;
    if (travel) state.way = state.way.map((value, axis) => value + travel[axis] * seconds);
  };
  const changed = what => {
    for (const listener of listeners) listener(what);
  };

  const studio = {
    store,
    context,
    state,
    get work() {
      return activeWork(store.project);
    },
    get clip() {
      return activeClip(store.project);
    },
    get subject() {
      return SUBJECTS[store.project.active] ?? null;
    },
    get skeleton() {
      const { work, subject } = studio;
      if (!work) return null;
      const key = work.rig ?? work.fit ?? work.options;
      if (kept.key !== key || kept.subject !== subject || kept.parts !== context.parts)
        kept = { key, subject, parts: context.parts, skeleton: subject.skeleton(work, context) };
      return kept.skeleton;
    },
    get limbs() {
      return studio.subject?.limbs(studio.work) ?? [];
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    changed,

    /** The pose on screen: the clip at the playhead with the open change on top. */
    pose() {
      const { clip } = studio;
      if (!clip) return {};
      const pose = samplePose(clip, state.time);
      for (const [bone, entry] of Object.entries(draft ?? {})) pose[bone] = { ...pose[bone], ...entry };
      return pose;
    },
    hasDraft: () => draft !== null,

    setTime(time, { snap = false } = {}) {
      const { clip } = studio;
      if (!clip) return;
      const limited = Math.min(clip.duration, Math.max(0, time));
      const next = snap ? roundTime(Math.min(clip.duration, Math.round(limited / FRAME) * FRAME)) : limited;
      walk(next - state.time);
      state.time = next;
      draft = null;
      changed('time');
    },
    /** Moves the playhead while playing. A clip that does not loop stops at its end. */
    advance(seconds) {
      const { clip } = studio;
      if (!state.playing || !clip) return false;
      const next = state.time + seconds;
      walk(seconds);
      if (next < clip.duration) state.time = next;
      else if (clip.loop) state.time = wrap(next, clip.duration);
      else {
        state.time = clip.duration;
        state.playing = false;
      }
      changed('play');
      return true;
    },
    play(on = !state.playing) {
      const { clip } = studio;
      if (!clip) return;
      state.playing = on;
      draft = null;
      if (on && state.time >= clip.duration - 1e-3) state.time = 0;
      if (!on) state.time = roundTime(state.time);
      changed('time');
    },

    selectBone(id) {
      if (state.bone === id) return;
      state.bone = id;
      changed('bone');
    },
    selectKeys(ids) {
      state.keys = ids;
      changed('keys');
    },

    /** Shows a changed pose without saving it. */
    preview(entries) {
      draft = { ...draft, ...entries };
      state.playing = false;
      changed('pose');
    },
    /** The end of a change: writes keys when that is on, otherwise the pose waits for a key. */
    commit(entries) {
      if (entries) draft = { ...draft, ...entries };
      if (!draft) return;
      if (state.autoKey) studio.writeKeys(draft);
      else changed('pose');
    },
    discard() {
      draft = null;
      changed('pose');
    },
    writeKeys(entries) {
      const { time } = state;
      draft = null;
      state.playing = false;
      store.update(
        changeClip(clip => {
          let next = clip;
          // The first key of a bone later in the clip would freeze it everywhere: it starts from the rest pose instead
          if (time > FRAME / 2)
            for (const [bone, entry] of Object.entries(entries))
              for (const channel of Object.keys(entry))
                if (!next.tracks[bone]?.[channel])
                  next = setKeys(next, 0, { [bone]: { [channel]: restValue(channel) } });
          return setKeys(next, time, entries);
        }),
      );
      changed('pose');
    },
    /** Writes the pose on screen for the given bones, or for every bone that moves in this clip. */
    addKey(bones) {
      const pose = studio.pose();
      const wanted = bones ?? [...new Set([...Object.keys(pose), state.bone].filter(Boolean))];
      const entries = {};
      for (const id of wanted) {
        const bone = studio.skeleton.bones[studio.skeleton.index.get(id)];
        if (!bone) continue;
        const channel = bone.hinge ? 'angle' : 'turn';
        entries[id] = { [channel]: restValue(channel), ...pose[id] };
      }
      if (Object.keys(entries).length) studio.writeKeys(entries);
    },
    removeSelectedKeys() {
      if (!state.keys.length) return;
      const ids = state.keys;
      state.keys = [];
      draft = null;
      store.update(changeClip(clip => removeKeys(clip, ids)));
      changed('keys');
    },
  };
  store.subscribe(() => {
    const { clip, skeleton } = studio;
    if (clip && state.time > clip.duration) state.time = clip.duration;
    if (state.bone && !skeleton?.index.has(state.bone)) state.bone = null;
    draft = null;
    changed('project');
  });
  return studio;
}

export const restValue = channel => ({ turn: [0, 0, 0, 1], angle: 0, move: [0, 0, 0] })[channel];
