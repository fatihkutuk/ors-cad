// Reads the setups saved in a design. The file may come from someone else or may be edited by hand:
// what cannot be understood is left out, so the screen opens with the rest. No DOM.

import { EXAMPLES } from './examples.js';
import { JOINT_TYPES } from './joints.js';
import { GRAVITIES, MATERIALS } from './materials.js';
import { WORLD_DEFAULTS } from './project.js';
import { length } from './vector.js';

const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isText = value => typeof value === 'string' && value !== '';
const within = (value, low, high) => Number.isFinite(value) && value >= low && value <= high;
const number = (low, high) => value => within(value, low, high);
const oneOf = list => value => list.includes(value);
const orNothing = check => value => value === null || check(value);
const vector =
  (limit = Infinity) =>
  value =>
    Array.isArray(value) && value.length === 3 && value.every(item => Number.isFinite(item) && Math.abs(item) <= limit);
const isPoint = vector();
const isAxis = value => isPoint(value) && length(value) > 1e-6;

// The same limits as the fields on the screen
const PART = {
  role: oneOf(['free', 'fixed', 'off']),
  material: oneOf(MATERIALS.map(material => material.id)),
  infill: number(0, 100),
  mass: orNothing(number(0.01, 1e5)),
  friction: orNothing(number(0, 1.5)),
  bounce: orNothing(number(0, 1)),
  speed: vector(40),
  spin: vector(3000),
  revision: isText,
};
const WORLD = {
  gravity: oneOf([...GRAVITIES.map(gravity => gravity.id), 'own']),
  ownGravity: number(0, 100),
  floor: value => typeof value === 'boolean',
  floorAt: oneOf(['lowest', 'zero']),
  friction: number(0, 1.5),
  bounce: number(0, 1),
  slope: number(0, 60),
  direction: Number.isFinite,
};
const SPRING = { length: number(0, 5000), stiffness: number(0.001, 100), damping: number(0, 100) };

/** The fields that pass their check. */
const understood = (item, checks) =>
  Object.fromEntries(Object.entries(isObject(item) ? item : {}).filter(([key, value]) => checks[key]?.(value)));

/** The joint, or null when it cannot work. */
function readJoint(joint) {
  if (!isObject(joint) || !isText(joint.id) || !isText(joint.first)) return null;
  const { id, type, first, at } = joint;
  const second = joint.second ?? null;
  if (!JOINT_TYPES.some(item => item.id === type) || (second !== null && !isText(second)) || first === second)
    return null;
  const moves = type === 'hinge' || type === 'slider';
  if (!isPoint(at?.point) || (moves && !isAxis(at.axis))) return null;
  const revisions = [0, 1].map(index => (isText(joint.revisions?.[index]) ? joint.revisions[index] : null));
  const read = {
    id,
    type,
    first,
    second,
    revisions,
    at: { point: at.point, axis: isAxis(at.axis) ? at.axis : null },
    contacts: joint.contacts === true,
  };
  if (moves) {
    const { limits, motor } = joint;
    const isRange = Array.isArray(limits) && limits.length === 2 && limits.every(Number.isFinite);
    const isMotor = Number.isFinite(motor?.speed) && within(motor.force, 0, 10000);
    return {
      ...read,
      limits: isRange && limits[0] <= limits[1] ? limits : null,
      motor: isMotor ? { speed: motor.speed, force: motor.force } : null,
    };
  }
  if (type !== 'spring') return read;
  if (!isPoint(joint.end?.point) || Object.entries(SPRING).some(([key, check]) => !check(joint[key]))) return null;
  const { end, length: rest, stiffness, damping } = joint;
  return {
    ...read,
    end: { point: end.point, axis: isAxis(end.axis) ? end.axis : null },
    length: rest,
    stiffness,
    damping,
  };
}

function readSetup({ parts, joints, ignored, world }) {
  const seen = new Set();
  const isNew = joint => joint && !seen.has(joint.id) && seen.add(joint.id);
  return {
    parts: Object.fromEntries(
      Object.entries(isObject(parts) ? parts : {}).map(([id, item]) => [id, understood(item, PART)]),
    ),
    joints: (Array.isArray(joints) ? joints : []).map(readJoint).filter(isNew),
    ignored: (Array.isArray(ignored) ? ignored : []).filter(
      pair => Array.isArray(pair) && pair.length === 2 && pair.every(isText),
    ),
    world: { ...WORLD_DEFAULTS, ...understood(world, WORLD) },
  };
}

/** Reads saved data; anything missing or not understood gets its usual value. */
export function readProject(data) {
  const sources = ['design', ...EXAMPLES.map(example => example.id)];
  const setups = Object.entries(isObject(data?.setups) ? data.setups : {})
    .filter(([source, setup]) => sources.includes(source) && isObject(setup))
    .map(([source, setup]) => [source, readSetup(setup)]);
  return { source: sources.includes(data?.source) ? data.source : 'design', setups: Object.fromEntries(setups) };
}
