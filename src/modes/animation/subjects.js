// Everything that can be animated. A subject: { label, skeleton(work, context), limbs(work), kind(work) }.
//   kind: which ready movements fit: 'biped', 'quadruped', 'chain' or null.
//   context: { parts }: the parts of the design, for the subjects that use them.

import { rigSkeleton } from './cad-rig.js';
import { CHARACTERS, optionsOf } from './characters/index.js';
import { fitLimbs, fitSkeleton } from './fit.js';
import { createSkeleton } from './skeleton.js';

const characters = Object.fromEntries(
  Object.entries(CHARACTERS).map(([id, { label, limbs, bones }]) => [
    id,
    {
      label,
      kind: () => (id === 'quadruped' ? 'quadruped' : 'biped'),
      limbs: () => limbs,
      skeleton: work => createSkeleton(bones(optionsOf(id, work.options))),
    },
  ]),
);

export const SUBJECTS = {
  ...characters,
  design: {
    label: 'Tasarımın, parça parça',
    kind: () => null,
    limbs: () => [],
    skeleton: (work, { parts = [] } = {}) => rigSkeleton(work.rig, parts),
  },
  bending: {
    label: 'Tasarımın, bükülen',
    kind: work => (work.fit.kind === 'human' ? 'biped' : work.fit.kind),
    limbs: work => fitLimbs(work.fit),
    skeleton: work => fitSkeleton(work.fit),
  },
};
