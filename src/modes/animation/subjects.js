// Everything that can be animated. A subject: { label, skeleton(work, context), limbs, firstClips? }.
//   context: { parts }: the parts of the design, for the subject that uses them.

import { rigSkeleton } from './cad-rig.js';

export const SUBJECTS = {
  design: {
    label: 'Tasarımın',
    limbs: () => [],
    skeleton: (work, { parts = [] } = {}) => rigSkeleton(work.rig, parts),
  },
};
