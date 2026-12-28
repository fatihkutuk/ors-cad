import { describe, expect, it } from 'vitest';
import { bendingBody } from '../src/modes/animation/body/bending.js';
import { skinOf } from '../src/modes/animation/body/skin-mesh.js';
import { buildSkinned } from '../src/modes/animation/characters/build.js';
import { CHARACTERS, optionsOf, shapeOptions } from '../src/modes/animation/characters/index.js';
import { facingParts, fitPoints, fitSkeleton, movePoint, proposeFit } from '../src/modes/animation/fit.js';
import { distance } from '../src/modes/animation/math.js';
import { createSkeleton, worldPose } from '../src/modes/animation/skeleton.js';
import { skinned } from '../src/modes/animation/skin.js';
import { openEdges, reachOf, sharesOf, volumeOf } from './animation-mesh.js';

const made = {};
function character(id, options = {}) {
  const key = id + JSON.stringify(options);
  if (!made[key]) {
    const { plan, bones } = CHARACTERS[id];
    const all = optionsOf(id, options);
    made[key] = { ...buildSkinned(plan(all)), skeleton: createSkeleton(bones(all)) };
  }
  return made[key];
}
const triangles = body => body.meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0);

function checkWeights(body) {
  for (const { weights, joints, positions } of body.meshes) {
    expect(joints.length).toBe((positions.length / 3) * 4);
    for (let at = 0; at < weights.length; at += 4) {
      const sum = weights[at] + weights[at + 1] + weights[at + 2] + weights[at + 3];
      if (Math.abs(sum - 1) > 1e-5) throw new Error(`Sum of the weights is ${sum}`);
    }
  }
}
function checkRest(body) {
  const world = worldPose(body.skeleton);
  for (const mesh of body.meshes) {
    const moved = skinned(mesh, body.skeleton, world);
    let most = 0;
    for (let at = 0; at < moved.length; at += 1) most = Math.max(most, Math.abs(moved[at] - mesh.positions[at]));
    expect(most).toBeLessThan(0.001);
  }
}

describe('ready characters', () => {
  it.each(['human', 'quadruped'])('%s has one closed skin', id => {
    const plan = CHARACTERS[id].plan(optionsOf(id));
    const { whole } = skinOf(plan.regions, { step: plan.step, sizeAt: plan.sizeAt, onProgress: () => {} });
    expect(openEdges(whole.indices)).toBe(0);
    expect(volumeOf(whole.positions, whole.indices)).toBeGreaterThan(0);
  });

  it.each(['human', 'robot', 'quadruped'])('%s: size, weights and rest pose', id => {
    const body = character(id);
    expect(triangles(body)).toBeGreaterThan(5000);
    expect(triangles(body)).toBeLessThan(20000);
    checkWeights(body);
    checkRest(body);
    const [low, high] = reachOf(body.meshes, 2);
    expect(Math.abs(low)).toBeLessThan(6);
    if (id !== 'quadruped') expect(high / CHARACTERS[id].defaults.height).toBeCloseTo(1, 1);
    const names = body.skeleton.bones.map(bone => bone.nodeName);
    expect(new Set(names).size).toBe(names.length);
  });

  it('gives a robot hard parts only', () => {
    for (const { weights } of character('robot').meshes)
      expect(weights.every(value => value === 0 || value === 1)).toBe(true);
  });

  it('keeps the legs apart and the arms off the chest', () => {
    const body = character('human');
    for (const mesh of body.meshes)
      for (const shares of sharesOf(mesh, body.skeleton)) {
        const legs = side => Object.keys(shares).some(id => id.startsWith(side) && /Leg|Foot|Toes/.test(id));
        expect(legs('Left') && legs('Right')).toBe(false);
        const hand = Object.keys(shares).some(id => /Hand|Middle|LowerArm/.test(id));
        expect(hand && ('Hips' in shares || 'Spine' in shares)).toBe(false);
      }
  });

  it('has the same skin on both sides', () => {
    const body = character('human');
    const [low, high] = reachOf(body.meshes, 0);
    expect(Math.abs(low + high)).toBeLessThan(3);
  });

  it('is the same every time', () => {
    const plan = CHARACTERS.quadruped.plan(optionsOf('quadruped'));
    const again = buildSkinned(plan);
    expect(again.meshes[0].weights).toEqual(character('quadruped').meshes[0].weights);
  });

  it('follows the sliders and stays inside them', () => {
    const small = character('human', { height: 1200, head: 1.5, hair: 'long', sleeves: 'long' });
    checkWeights(small);
    expect(reachOf(small.meshes, 2)[1]).toBeLessThan(1260);
    expect(optionsOf('human', { height: 99999, build: 'x', hair: 'green' })).toMatchObject({
      height: 2200,
      build: 0.4,
      hair: 'short',
    });
    expect(shapeOptions('human', optionsOf('human'))).not.toHaveProperty('skin');
  });

  it('bends a knee without folding the skin away', () => {
    const body = character('human');
    const world = worldPose(body.skeleton, { LeftLowerLeg: { turn: [Math.SQRT1_2, 0, 0, Math.SQRT1_2] } });
    let [before, after] = [0, 0];
    for (const mesh of body.meshes) {
      const moved = skinned(mesh, body.skeleton, world);
      before += volumeOf(mesh.positions, mesh.indices);
      after += volumeOf(moved, mesh.indices);
      // The other leg did not move
      mesh.positions.forEach((value, at) => {
        if (at % 3 === 0 && value < -40) expect(Math.abs(moved[at] - value)).toBeLessThan(0.01);
      });
    }
    expect(Math.abs(after / before - 1)).toBeLessThan(0.02);
  });
});

/** A box as a closed mesh. */
function box(id, [x0, y0, z0], [x1, y1, z1]) {
  const positions = Float32Array.from(
    [0, 1, 2, 3, 4, 5, 6, 7].flatMap(at => [at & 1 ? x1 : x0, at & 2 ? y1 : y0, at & 4 ? z1 : z0]),
  );
  const indices = Uint32Array.from(
    [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5], // prettier-ignore
  );
  return { id, name: id, color: '#888888', revision: '1', positions, indices };
}
const FIGURE = [
  box('trunk', [-12, -7, 42], [12, 7, 74]),
  box('neck', [-4, -4, 72], [4, 4, 80]),
  box('head', [-10, -10, 79], [10, 10, 100]),
  box('arms', [-46, -4, 63], [46, 4, 71]),
  box('leftLeg', [2, -5, 0], [11, 5, 44]),
  box('rightLeg', [-11, -5, 0], [-2, 5, 44]),
];

describe('a drawn figure that bends', () => {
  it('lays the skeleton into the body', () => {
    const { points } = proposeFit(FIGURE, 'human');
    expect(points['LeftMiddleProximal:end'][0]).toBeGreaterThan(42);
    expect(points.LeftLowerArm[2]).toBeGreaterThan(62);
    expect(points.LeftLowerLeg[0]).toBeGreaterThan(3);
    expect(points.LeftLowerLeg[0]).toBeLessThan(10);
    expect(points.Neck[2]).toBeGreaterThan(68);
    expect(points.Head[2]).toBeLessThan(84);
  });

  it('bends with the same rules as a ready character', () => {
    const fit = proposeFit(FIGURE, 'human');
    const skeleton = fitSkeleton(fit);
    const body = { ...bendingBody(FIGURE, skeleton), skeleton };
    checkWeights(body);
    checkRest(body);
    for (const mesh of body.meshes)
      for (const shares of sharesOf(mesh, skeleton)) {
        const legs = side => Object.keys(shares).some(id => id.startsWith(side) && /Leg|Foot|Toes/.test(id));
        expect(legs('Left') && legs('Right')).toBe(false);
      }
    const leg = body.meshes.find(mesh => mesh.id === 'leftLeg');
    expect(sharesOf(leg, skeleton).some(shares => shares.LeftLowerLeg > 0.9)).toBe(true);
    expect(sharesOf(leg, skeleton).some(shares => shares.LeftUpperLeg > 0.9)).toBe(true);
  });

  it('moves both sides together and turns the figure to the front', () => {
    const fit = proposeFit(FIGURE, 'human');
    const moved = movePoint(fit, 'LeftLowerArm', [30, 1, 66]);
    expect(moved.points.RightLowerArm[0]).toBeCloseTo(2 * fit.points.Hips[0] - 30);
    expect(movePoint({ ...fit, mirror: false }, 'LeftLowerArm', [30, 1, 66]).points.RightLowerArm).toEqual(
      fit.points.RightLowerArm,
    );
    const [turned] = facingParts([box('nose', [10, 0, 0], [20, 2, 2])], 1);
    expect(reachOf([turned], 1)[0]).toBeCloseTo(-20);
    expect(fitPoints(fit).every(point => point.label && point.place)).toBe(true);
  });

  it('holds hanging arms beside a wide body', () => {
    const fit = proposeFit(FIGURE, 'human');
    expect(fit.girth).toBeGreaterThan(10);
    expect(fit.girth).toBeLessThan(15);
    const slim = fitSkeleton({ ...fit, girth: 3 });
    const wide = fitSkeleton({ ...fit, girth: 18 });
    expect(slim.armsOut).toBe(0);
    expect(wide.armsOut).toBeGreaterThan(10);
    // Files from before this measure still open
    expect(fitSkeleton({ ...fit, girth: undefined }).armsOut).toBe(0);
  });

  it('makes a chain along a long body', () => {
    const { points } = proposeFit([box('tail', [0, 0, 0], [200, 10, 10])], 'chain');
    expect(distance(points.Bone1, [0, 5, 5])).toBeLessThan(2);
    expect(points['Bone5:end'][0]).toBeCloseTo(200, 0);
  });
});
