// The joints a person can add, in the words and units of the screen, and their translation for world.js. No DOM.
//
// A stored joint: { id, type, first, second (null: the world), revisions, at: { point, axis } in the axes of the first part,
//   end (spring only): { point } in the axes of the second part or of the world,
//   contacts, limits: null or [low, high], motor: null or { speed, force }, length, stiffness, damping }.
// Screen units: hinge limits in degrees, speed in turns a minute, torque in N cm; slider in mm, mm/s and N.

import { length, subtract } from './vector.js';
import { fromPart, toPart } from './project.js';

const DEGREE = Math.PI / 180;

export const JOINT_TYPES = [
  { id: 'hinge', name: 'Menteşe', hint: 'Bir eksen etrafında döner: kapı, tekerlek, sarkaç' },
  { id: 'slider', name: 'Kızak', hint: 'Bir doğru boyunca kayar, dönmez: çekmece, piston' },
  { id: 'ball', name: 'Küresel', hint: 'Bir nokta etrafında her yöne döner: bilyeli mafsal' },
  { id: 'fixed', name: 'Sabit', hint: 'İki parça birbirine yapışır: vida, yapıştırıcı' },
  { id: 'spring', name: 'Yay', hint: 'İki noktayı birbirine çeker ya da iter' },
];

export const jointName = type => JOINT_TYPES.find(item => item.id === type).name;

/** place: { point, axis } in the world. end: the second point of a spring in the world. */
export function newJoint({ id, type, first, second = null, place, end = null }) {
  const joint = {
    id,
    type,
    first: first.id,
    second: second?.id ?? null,
    revisions: [first.revision, second?.revision ?? null],
    at: toPart(first, place.point, place.axis ?? null),
    contacts: false,
  };
  if (type === 'hinge' || type === 'slider') return { ...joint, limits: null, motor: null };
  if (type !== 'spring') return joint;
  return {
    ...joint,
    end: second ? toPart(second, end) : { point: end, axis: null },
    contacts: true,
    length: Math.round(length(subtract(place.point, end)) * 10) / 10,
    stiffness: 0.05, // N/mm
    damping: 0.02, // N s/m
  };
}

/** Where a joint stands in the drawn design. */
export function jointPlace(joint, partOf) {
  const place = fromPart(partOf(joint.first), joint.at);
  if (!joint.end) return place;
  return { ...place, end: joint.second ? fromPart(partOf(joint.second), joint.end).point : joint.end.point };
}

export const MOTOR_DEFAULTS = { hinge: { speed: 60, force: 5 }, slider: { speed: 20, force: 2 } };
export const LIMIT_DEFAULTS = { hinge: [-45, 45], slider: [-20, 20] };

/** The joint in the units of world.js. */
export function solverJoint(joint, partOf) {
  const { id, type, first, second, contacts, limits, motor } = joint;
  const turning = type === 'hinge';
  return {
    id,
    type,
    first,
    second,
    contacts,
    ...jointPlace(joint, partOf),
    limits: limits && limits.map(value => (turning ? value * DEGREE : value)),
    motor:
      motor &&
      (turning
        ? { speed: (motor.speed * 2 * Math.PI) / 60, force: motor.force / 100 }
        : { speed: motor.speed, force: motor.force }),
    length: joint.length,
    stiffness: joint.stiffness,
    damping: joint.damping,
  };
}
