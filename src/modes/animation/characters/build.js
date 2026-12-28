// Makes the finished body of a ready character: skin, colours, face and weights.

import { createSkeleton } from '../skeleton.js';
import { simpleSkin, skinOf, skinParts } from '../body/skin-mesh.js';
import { softNormals } from '../body/regions.js';
import { bindSkin } from '../body/weights.js';

const wholly = (count, bone) => {
  const joints = new Uint16Array(count * 4);
  const weights = new Float32Array(count * 4);
  for (let vertex = 0; vertex < count; vertex += 1) {
    joints[vertex * 4] = bone;
    weights[vertex * 4] = 1;
  }
  return { joints, weights };
};

/**
 * plan: { bones, regions, step, sizeAt, weightStep, extras: [{ name, color, colorOf, shape, step, bone }] }.
 * Returns { meshes }: every mesh carries colorOf, the name of the colour choice it follows, or a fixed color.
 */
export function buildSkinned(plan, onProgress = () => {}) {
  if (plan.meshes) return { meshes: plan.meshes }; // hard parts are ready at once
  const skeleton = createSkeleton(plan.bones);
  const { whole } = skinOf(plan.regions, { step: plan.step, sizeAt: plan.sizeAt, onProgress });
  onProgress('Deri kemiklere bağlanıyor');
  const skin = { ...whole, normals: softNormals(whole.positions, whole.indices) };
  const bound = bindSkin(skin, skeleton, { step: plan.weightStep });
  const meshes = skinParts(whole, plan.regions).map(({ source, ...part }) => {
    const joints = new Uint16Array(source.length * 4);
    const weights = new Float32Array(source.length * 4);
    source.forEach((vertex, index) => {
      joints.set(bound.joints.subarray(vertex * 4, vertex * 4 + 4), index * 4);
      weights.set(bound.weights.subarray(vertex * 4, vertex * 4 + 4), index * 4);
    });
    return { ...part, joints, weights };
  });
  onProgress('Yüz çiziliyor');
  for (const { shape, step, bone, ...rest } of plan.extras ?? []) {
    const made = simpleSkin(shape, step);
    meshes.push({ ...rest, ...made, ...wholly(made.positions.length / 3, skeleton.index.get(bone)) });
  }
  return { meshes };
}
