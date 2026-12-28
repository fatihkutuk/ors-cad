// Everything that can be animated. A subject: { label, skeleton(work, context), limbs(work), firstClips? }.
//   context: { parts }: the parts of the design, for the subjects that use them.

import { rigSkeleton } from './cad-rig.js';
import { CHARACTERS, optionsOf } from './characters/index.js';
import { fitLimbs, fitSkeleton } from './fit.js';
import { createSkeleton } from './skeleton.js';

const characters = Object.fromEntries(
  Object.entries(CHARACTERS).map(([id, { label, limbs, bones }]) => [
    id,
    { label, limbs: () => limbs, skeleton: work => createSkeleton(bones(optionsOf(id, work.options))) },
  ]),
);

export const SUBJECTS = {
  ...characters,
  design: {
    label: 'Tasarımın, parça parça',
    limbs: () => [],
    skeleton: (work, { parts = [] } = {}) => rigSkeleton(work.rig, parts),
  },
  bending: {
    label: 'Tasarımın, bükülen',
    limbs: work => fitLimbs(work.fit),
    skeleton: work => fitSkeleton(work.fit),
  },
};
