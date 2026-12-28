// What the animation mode saves: choices, joints and keys. Meshes and weights are always worked out again.
// { active: subject id | null, works: { [subject id]: work } }. Every subject keeps its own movements, so trying
// another character never loses anything. A work: { clips, clip: id } and { options } for a ready character, { rig } for
// the parts of the design, { fit } for a design that bends. weights: the version of the method that made the skin.

import { makeMotion } from './motions/index.js';
import { WEIGHTS_VERSION } from './body/weights.js';
import { SUBJECTS } from './subjects.js';

let counter = 0;
export const newId = prefix => `${prefix}${Date.now().toString(36)}${(counter += 1).toString(36)}`;

export const createClip = (name, extra = {}) => ({
  id: newId('clip'),
  name,
  duration: 2,
  loop: true,
  tracks: {},
  ...extra,
});

/** A name that no clip has yet: Hareket, Hareket 2, ... */
export function freeName(clips, name) {
  const taken = new Set(clips.map(clip => clip.name));
  if (!taken.has(name)) return name;
  const stem = name.replace(/ \d+$/, '');
  let number = 2;
  while (taken.has(`${stem} ${number}`)) number += 1;
  return `${stem} ${number}`;
}

/** What a new figure can do from the start. */
const FIRST = {
  biped: [
    ['walk', 'Yürüyüş'],
    ['idle', 'Bekleme'],
  ],
  quadruped: [
    ['walk', 'Yürüyüş'],
    ['idle', 'Bekleme'],
  ],
  chain: [['sway', 'Dalgalanma']],
};

export function createWork(subject, extra = {}) {
  const { kind, skeleton } = SUBJECTS[subject];
  const clips = (FIRST[kind(extra)] ?? []).map(([motion, name]) =>
    createClip(name, makeMotion(kind(extra), motion, skeleton(extra))),
  );
  if (!clips.length) clips.push(createClip('Hareket'));
  return { ...extra, ...(extra.rig ? {} : { weights: WEIGHTS_VERSION }), clips, clip: clips[0].id };
}

const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** Takes saved data over; anything not understood is left out instead of breaking the screen. */
export function readProject(data) {
  const works = {};
  for (const [id, work] of Object.entries(isObject(data?.works) ? data.works : {})) {
    if (!SUBJECTS[id] || !isObject(work) || !Array.isArray(work.clips)) continue;
    const clips = work.clips.filter(clip => isObject(clip) && clip.id && clip.duration > 0 && isObject(clip.tracks));
    if (!clips.length || (id === 'design' && !work.rig) || (id === 'bending' && !work.fit?.points)) continue;
    works[id] = { ...work, clips, clip: clips.some(clip => clip.id === work.clip) ? work.clip : clips[0].id };
  }
  return { ...(isObject(data) ? data : {}), works, active: works[data?.active] ? data.active : null };
}

export const activeWork = project => project.works[project.active] ?? null;
export const activeClip = project => {
  const work = activeWork(project);
  return work?.clips.find(clip => clip.id === work.clip) ?? null;
};

/** For store.update: change the open work or the open clip. */
export const changeWork = changes => project => {
  const work = activeWork(project);
  const next = { ...work, ...(typeof changes === 'function' ? changes(work) : changes) };
  return { works: { ...project.works, [project.active]: next } };
};
export const changeClip = change =>
  changeWork(work => ({ clips: work.clips.map(clip => (clip.id === work.clip ? touched(clip, change(clip)) : clip)) }));

/** A ready movement whose keys were changed by hand is not made anew when the figure changes. */
const touched = (clip, next) => (clip.made && next.tracks !== clip.tracks ? { ...next, edited: true } : next);

/** Changes the figure itself. Ready movements that nobody touched are fitted to the new legs. */
export const changeFigure = changes => project => {
  const work = { ...activeWork(project), ...changes };
  const { kind, skeleton } = SUBJECTS[project.active];
  const shape = skeleton(work);
  const clips = work.clips.map(clip =>
    clip.made && !clip.edited
      ? { ...clip, ...makeMotion(kind(work), clip.made.motion, shape, clip.made.settings) }
      : clip,
  );
  return { works: { ...project.works, [project.active]: { ...work, clips } } };
};
