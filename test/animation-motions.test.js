import { describe, expect, it } from 'vitest';
import { CHARACTERS, optionsOf } from '../src/modes/animation/characters/index.js';
import { samplePose } from '../src/modes/animation/clips.js';
import { angleBetween, distance } from '../src/modes/animation/math.js';
import { makeMotion, motionsOf } from '../src/modes/animation/motions/index.js';
import { footOf } from '../src/modes/animation/motions/steps.js';
import { copySide, holdFeet } from '../src/modes/animation/posing.js';
import {
  activeWork,
  changeClip,
  changeFigure,
  createWork,
  freeName,
  readProject,
} from '../src/modes/animation/project.js';
import { carry, createSkeleton, mirrorPose, worldPose } from '../src/modes/animation/skeleton.js';

const skeletonOf = (id, options) => createSkeleton(CHARACTERS[id].bones(optionsOf(id, options)));
const kindOf = id => (id === 'quadruped' ? 'quadruped' : 'biped');
const legsOf = id => CHARACTERS[id].limbs.filter(limb => limb.kind === 'leg');

/** The points of the sole at a time: height over their rest place, and place over the ground that was covered. */
function soleAt(skeleton, clip, limb, time) {
  const foot = footOf(skeleton, limb);
  const world = worldPose(skeleton, samplePose(clip, time));
  const point = (bone, rest) => {
    const [x, y, z] = carry(skeleton, world, skeleton.index.get(bone), rest);
    return { height: z - rest[2], place: [x, y + (clip.travel?.[1] ?? 0) * time, 0] };
  };
  return {
    ball: point(limb.toe, foot.ball),
    tip: point(limb.toe, foot.tip),
    ...(foot.heel ? { heel: point(limb.end, foot.heel) } : {}),
  };
}

const PHASES = { LeftLeg: 0, RightLeg: 0.5 };
const ANIMAL = {
  walk: { LeftBackLeg: 0, LeftFrontLeg: 0.75, RightBackLeg: 0.5, RightFrontLeg: 0.25 },
  trot: { LeftBackLeg: 0, LeftFrontLeg: 0.5, RightBackLeg: 0.5, RightFrontLeg: 0 },
};
const DUTY = { biped: { walk: 0.62, run: 0.33 }, quadruped: { walk: 0.66, trot: 0.44 } };

/** How far the ball of a standing foot wanders over the ground, and how deep any foot goes into it. */
function footing(id, skeleton, clip, motion) {
  const duty = DUTY[kindOf(id)][motion];
  let [slide, sink] = [0, 0];
  for (const limb of legsOf(id)) {
    const phase = (kindOf(id) === 'biped' ? PHASES : ANIMAL[motion])[limb.id];
    let first = null;
    for (let index = 0; index <= 120; index += 1) {
      const share = duty * (0.24 + (0.74 * index) / 120);
      const { ball } = soleAt(skeleton, clip, limb, (share - phase + 1) * clip.duration);
      first ??= ball.place;
      slide = Math.max(slide, distance(first, ball.place));
    }
    for (let index = 0; index < 160; index += 1)
      for (const { height } of Object.values(soleAt(skeleton, clip, limb, (index / 160) * clip.duration)))
        sink = Math.max(sink, -height);
  }
  return { slide, sink };
}

describe('walking and running', () => {
  it.each([
    ['human', 'walk', {}, {}],
    ['human', 'walk', {}, { speed: 1.6, stride: 1.2 }],
    ['human', 'walk', { height: 1200, legs: 0.85, head: 1.5 }, { speed: 0.6, stride: 0.7 }],
    ['human', 'run', {}, {}],
    ['robot', 'walk', {}, {}],
    ['quadruped', 'walk', {}, {}],
    ['quadruped', 'trot', {}, {}],
  ])('%s %s %o %o: feet stand still and stay above the floor', (id, motion, options, settings) => {
    const skeleton = skeletonOf(id, options);
    const clip = makeMotion(kindOf(id), motion, skeleton, settings);
    const { slide, sink } = footing(id, skeleton, clip, motion);
    // Millimetres for a figure of about 1700 mm
    expect(slide).toBeLessThan(2);
    expect(sink).toBeLessThan(2);
  });

  it('goes faster and wider when asked', () => {
    const skeleton = skeletonOf('human');
    const usual = makeMotion('biped', 'walk', skeleton);
    const fast = makeMotion('biped', 'walk', skeleton, { speed: 1.5 });
    const wide = makeMotion('biped', 'walk', skeleton, { stride: 1.25 });
    expect(fast.travel[1] / usual.travel[1]).toBeCloseTo(1.5, 1);
    expect(fast.duration).toBeLessThan(usual.duration);
    expect((wide.travel[1] * wide.duration) / (usual.travel[1] * usual.duration)).toBeCloseTo(1.25, 1);
    expect(usual.made).toEqual({ motion: 'walk', settings: { speed: 1, stride: 1 } });
  });
});

describe('ready movements', () => {
  const all = ['human', 'quadruped'].flatMap(id => motionsOf(kindOf(id)).map(({ id: motion }) => [id, motion]));

  it.each(all)('%s %s: closes its loop, keeps the feet out of the floor and stays small', (id, motion) => {
    const skeleton = skeletonOf(id);
    const clip = makeMotion(kindOf(id), motion, skeleton);
    expect(JSON.stringify(clip).length).toBeLessThan(40000);
    if (clip.loop) {
      const small = 0.004;
      const at = time => worldPose(skeleton, samplePose(clip, time));
      const [start, end] = [at(0), at(clip.duration)];
      const [after, before] = [at(small), at(clip.duration - small)];
      skeleton.bones.forEach((_, index) => {
        expect(distance(start.places[index], end.places[index])).toBeLessThan(0.01);
        expect(angleBetween(start.turns[index], end.turns[index])).toBeLessThan(0.01);
        // The speed is the same on both sides of the seam
        const change = [0, 1, 2].map(
          axis =>
            (after.places[index][axis] - 2 * start.places[index][axis] + before.places[index][axis]) / small / small,
        );
        expect(Math.hypot(...change) * small).toBeLessThan(1500);
      });
    }
    for (const limb of legsOf(id))
      for (let index = 0; index <= 150; index += 1)
        for (const { height } of Object.values(soleAt(skeleton, clip, limb, (index / 150) * clip.duration)))
          expect(height).toBeGreaterThan(motion === 'jump' ? -4 : -1.5);
  });

  it('jumps off the floor and lands on it', () => {
    const skeleton = skeletonOf('human');
    const clip = makeMotion('biped', 'jump', skeleton);
    const heights = Array.from(
      { length: 60 },
      (_, index) => soleAt(skeleton, clip, legsOf('human')[0], (index / 59) * clip.duration).tip.height,
    );
    expect(Math.max(...heights)).toBeGreaterThan(200);
    expect(Math.abs(heights.at(-1))).toBeLessThan(1);
  });

  it('turns to the chosen side', () => {
    const skeleton = skeletonOf('human');
    for (const [side, sign] of [
      ['left', 1],
      ['right', -1],
    ]) {
      const clip = makeMotion('biped', 'turn', skeleton, { side });
      const [, , z, w] = worldPose(skeleton, samplePose(clip, clip.duration)).turns[0];
      expect((2 * Math.atan2(z, w) * 180) / Math.PI).toBeCloseTo(90 * sign, 0);
    }
  });
});

describe('work on poses', () => {
  const skeleton = skeletonOf('human');
  const limbs = CHARACTERS.human.limbs;
  const feet = pose => {
    const world = worldPose(skeleton, pose);
    return ['LeftFoot', 'RightFoot'].map(id => world.places[skeleton.index.get(id)]);
  };

  it('keeps the feet where they stand while the body moves', () => {
    const start = holdFeet(skeleton, limbs, {}, { Hips: { move: [20, 10, -160], turn: [0, 0, 0.1, 0.995] } });
    const [left, right] = feet(start);
    const [oldLeft, oldRight] = feet({});
    expect(distance(left, oldLeft)).toBeLessThan(0.1);
    expect(distance(right, oldRight)).toBeLessThan(0.1);
    // Something that does not carry the legs leaves them out
    expect(Object.keys(holdFeet(skeleton, limbs, {}, { Head: { turn: [0, 0, 0.1, 0.995] } }))).toEqual(['Head']);
  });

  it('mirrors a pose and copies one side', () => {
    const pose = { LeftUpperArm: { turn: [0.3, 0.2, 0.1, 0.927] }, Hips: { move: [30, 0, 0] } };
    const mirrored = mirrorPose(pose);
    const hand = (bones, id) => worldPose(skeleton, bones).places[skeleton.index.get(id)];
    const [x, y, z] = hand(pose, 'LeftHand');
    expect(distance(hand(mirrored, 'RightHand'), [-x, y, z])).toBeLessThan(0.01);
    expect(mirrorPose(mirrored)).toEqual(pose);
    expect(Object.keys(copySide(pose, 'Left'))).toEqual(['RightUpperArm']);
  });
});

describe('movements inside a project', () => {
  it('numbers the copies of a movement', () => {
    const names = ['Koşu'];
    for (let copy = 0; copy < 3; copy += 1) names.push(freeName(names.map(name => ({ name })), names.at(-1))); // prettier-ignore
    expect(names).toEqual(['Koşu', 'Koşu 2', 'Koşu 3', 'Koşu 4']);
  });

  const project = () => {
    const work = createWork('human', { options: {} });
    return { active: 'human', works: { human: work } };
  };

  it('starts with a walk and fits it to new legs, but not after a change by hand', () => {
    let now = project();
    expect(activeWork(now).clips.map(clip => clip.name)).toEqual(['Yürüyüş', 'Bekleme']);
    const before = activeWork(now).clips[0].travel[1];
    now = { ...now, ...changeFigure({ options: { height: 1200 } })(now) };
    const small = activeWork(now).clips[0];
    expect(Math.abs(small.travel[1])).toBeLessThan(Math.abs(before) * 0.75);
    now = { ...now, ...changeClip(clip => ({ ...clip, tracks: { ...clip.tracks } }))(now) };
    expect(activeWork(now).clips[0].edited).toBe(true);
    now = { ...now, ...changeFigure({ options: { height: 2000 } })(now) };
    expect(activeWork(now).clips[0].travel).toEqual(small.travel);
    expect(activeWork(now).clips[1].edited).toBeUndefined();
  });

  it('stays far below the limit of the file with every movement of a person', () => {
    const now = project();
    const skeleton = skeletonOf('human');
    const work = activeWork(now);
    const clips = motionsOf('biped').map(({ id, label }) => ({
      id,
      name: label,
      ...makeMotion('biped', id, skeleton),
    }));
    const text = JSON.stringify({ ...now, works: { human: { ...work, clips, clip: 'walk' } } });
    expect(text.length).toBeLessThan(200000);
    expect(readProject(JSON.parse(text)).works.human.clips).toHaveLength(7);
  });
});
