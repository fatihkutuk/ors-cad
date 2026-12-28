// Works out a body away from the screen, so that nothing freezes meanwhile.
// In: { job, character, options } or { job, parts, fit }. Out: { job, progress }, { job, body } or { job, error }.

import { buildSkinned } from '../characters/build.js';
import { CHARACTERS } from '../characters/index.js';
import { facingParts, fitSkeleton } from '../fit.js';
import { bendingBody } from './bending.js';

self.onmessage = ({ data }) => {
  const { job, character, options, parts, fit } = data;
  const onProgress = progress => self.postMessage({ job, progress });
  try {
    const body = character
      ? buildSkinned(CHARACTERS[character].plan(options), onProgress)
      : bendingBody(facingParts(parts, fit.facing), fitSkeleton(fit), onProgress);
    const moved = body.meshes.flatMap(mesh =>
      [mesh.positions, mesh.normals, mesh.indices, mesh.joints, mesh.weights].map(list => list.buffer),
    );
    self.postMessage({ job, body }, [...new Set(moved)]);
  } catch (error) {
    self.postMessage({ job, error: error.message });
  }
};
