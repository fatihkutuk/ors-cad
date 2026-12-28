// What the physics mode keeps in a design: choices only, never shapes or results. No DOM.
// Each source (the design itself or an example) has its own setup, so trying an example loses nothing.

import { add, inverse, rotate, subtract } from './vector.js';

export const PART_DEFAULTS = {
  role: 'free', // 'free' | 'fixed' | 'off'
  material: 'pla',
  infill: 20, // percent, printed materials only
  mass: null, // grams typed by hand
  friction: null, // null: from the material
  bounce: null,
  speed: [0, 0, 0], // m/s
  spin: [0, 0, 0], // turns a minute
};

export const WORLD_DEFAULTS = {
  gravity: 'earth', // id of materials.js or 'own'
  ownGravity: 9.81,
  floor: true,
  floorAt: 'lowest', // 'lowest' part or 'zero'
  friction: 0.4, // a wooden table
  bounce: 0,
  slope: 0, // degrees
  direction: 0, // degrees, the way down
};

export const emptySetup = () => ({ parts: {}, joints: [], ignored: [], world: { ...WORLD_DEFAULTS } });

/** Reads saved data; anything missing gets its usual value. */
export function readProject(data) {
  const setups = {};
  for (const [source, setup] of Object.entries(data?.setups ?? {})) {
    if (!setup || typeof setup !== 'object') continue;
    setups[source] = {
      parts: { ...setup.parts },
      joints: Array.isArray(setup.joints) ? setup.joints : [],
      ignored: Array.isArray(setup.ignored) ? setup.ignored : [],
      world: { ...WORLD_DEFAULTS, ...setup.world },
    };
  }
  return { source: typeof data?.source === 'string' ? data.source : 'design', setups };
}

export const settingsOf = (setup, id) => ({ ...PART_DEFAULTS, ...setup.parts[id] });

/** The settings of a part with some changed. The revision tells later whether the part is still the same. */
export function withPart(setup, part, changes) {
  const settings = { ...setup.parts[part.id], ...changes, revision: part.revision };
  return { ...setup, parts: { ...setup.parts, [part.id]: settings } };
}

/**
 * Compares a setup with the parts of the design now. absent: [{ id }] of parts that are hidden, broken or in a group for now.
 * Settings, joints and pairs of parts that are gone are dropped, those of absent parts wait for them;
 * `changed` holds the ids of parts that are different.
 */
export function matchParts(setup, parts, absent = []) {
  const here = new Map(parts.map(part => [part.id, part]));
  const known = new Set([...here.keys(), ...absent.map(part => part.id)]);
  const kept = Object.entries(setup.parts).filter(([id]) => known.has(id));
  const joints = setup.joints.filter(joint => known.has(joint.first) && (!joint.second || known.has(joint.second)));
  const ignored = setup.ignored.filter(pair => pair.every(id => known.has(id)));
  const dropped =
    Object.keys(setup.parts).length - kept.length + setup.joints.length - joints.length > 0 ||
    ignored.length < setup.ignored.length;
  const changed = new Set(
    kept.filter(([id, item]) => here.has(id) && item.revision !== here.get(id).revision).map(([id]) => id),
  );
  const moved = joint =>
    [joint.first, joint.second].some((id, index) => here.has(id) && joint.revisions[index] !== here.get(id).revision);
  return {
    setup: { ...setup, parts: Object.fromEntries(kept), joints, ignored },
    dropped,
    changed,
    changedJoints: new Set(joints.filter(moved).map(joint => joint.id)),
  };
}

/**
 * The setup to show for a source: the saved one, or the one an example brings along.
 * Undo can take the project back to before the example was opened, so this is asked at every opening.
 */
export function openSetup(project, source, { parts, absent, setup }) {
  const saved = project.setups[source] ?? setup;
  return saved ? matchParts(saved, parts, absent) : null;
}

/** A place in the world written in the axes of a part, so a joint goes along when the part is moved in the design. */
export function toPart(part, point, axis = null) {
  const back = inverse(part.rotation);
  return { point: rotate(back, subtract(point, part.position)), axis: axis && rotate(back, axis) };
}

export function fromPart(part, { point, axis }) {
  return { point: add(rotate(part.rotation, point), part.position), axis: axis && rotate(part.rotation, axis) };
}
