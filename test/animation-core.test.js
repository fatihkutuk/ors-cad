import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  angleBetween,
  axisTurn,
  distance,
  dot,
  fromEuler,
  length,
  multiply,
  rotate,
  subtract,
  toEuler,
} from '../src/modes/animation/math.js';
import { carry, createSkeleton, mirrorPose, worldPose } from '../src/modes/animation/skeleton.js';
import { bendAxis, solveHinges, solveLimb, swivelLimb } from '../src/modes/animation/ik.js';
import {
  copyKeys,
  keyId,
  keyTimes,
  moveKeys,
  pasteKeys,
  removeKeys,
  sampleKeys,
  samplePose,
  setDuration,
  setEase,
  setKeys,
} from '../src/modes/animation/clips.js';

const leg = createSkeleton([
  { id: 'LeftFoot', parent: 'LeftLowerLeg', head: [90, 0, 80], tail: [90, -120, 20], bend: [-1, 0, 0] },
  { id: 'Hips', parent: null, head: [0, 0, 900], tail: [0, 0, 1000], bend: [1, 0, 0] },
  { id: 'LeftUpperLeg', parent: 'Hips', head: [90, 0, 860], tail: [90, -6, 470], bend: [1, 0, 0] },
  { id: 'LeftLowerLeg', parent: 'LeftUpperLeg', head: [90, -6, 470], tail: [90, 0, 80], bend: [1, 0, 0] },
]);
const limb = { upper: 'LeftUpperLeg', lower: 'LeftLowerLeg', end: 'LeftFoot' };
const place = (pose, id) => worldPose(leg, pose).places[leg.index.get(id)];
const near = (a, b, digits = 3) => a.forEach((value, index) => expect(value).toBeCloseTo(b[index], digits));

describe('iskelet', () => {
  it('ebeveyni önce dizer, döngülü bağı kabul etmez', () => {
    expect(leg.bones.map(bone => bone.id)).toEqual(['Hips', 'LeftUpperLeg', 'LeftLowerLeg', 'LeftFoot']);
    expect(() =>
      createSkeleton([
        { id: 'a', parent: 'b', head: [0, 0, 0] },
        { id: 'b', parent: 'a', head: [0, 0, 0] },
      ]),
    ).toThrow('kendi kendine');
  });

  it('bağlama pozunda her nokta yerinde kalır, dönüş alt kemikleri taşır', () => {
    const rest = worldPose(leg);
    leg.bones.forEach((bone, index) => near(carry(leg, rest, index, [3, 4, 5]), [3, 4, 5]));
    const world = worldPose(leg, { LeftUpperLeg: { turn: axisTurn([1, 0, 0], 90) } });
    // The thigh pointed down; a quarter turn around x sends down (-z) to +y
    expect(world.places[3][1]).toBeGreaterThan(700);
    expect(world.places[3][2]).toBeCloseTo(860, 0);
  });

  it('açı kutuları ile dördey birbirine döner, three.js ile aynıdır', () => {
    for (const angles of [
      [10, 20, 30],
      [-80, 45, 170],
      [0, -60, 0],
    ]) {
      const turn = fromEuler(angles);
      const other = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(...angles.map(value => (value * Math.PI) / 180), 'ZYX'),
      );
      expect(angleBetween(turn, other.toArray())).toBeLessThan(0.01);
      expect(angleBetween(fromEuler(toEuler(turn)), turn)).toBeLessThan(0.01);
    }
  });

  it('ayna: sol ile sağ yer değiştirir, noktalar x düzleminde yansır', () => {
    const bones = ['Left', 'Right'].map((side, index) => ({
      id: `${side}UpperArm`,
      parent: null,
      head: [index ? -150 : 150, 0, 1400],
    }));
    const arms = createSkeleton(bones);
    const pose = { LeftUpperArm: { turn: fromEuler([20, 50, -30]), move: [5, 6, 7] } };
    const left = carry(arms, worldPose(arms, pose), 0, [300, 10, 1300]);
    const right = carry(arms, worldPose(arms, mirrorPose(pose)), 1, [-300, 10, 1300]);
    near(right, [-left[0], left[1], left[2]]);
    expect(mirrorPose(mirrorPose(pose)).LeftUpperArm.turn).toEqual(pose.LeftUpperArm.turn);
  });
});

describe('ters kinematik', () => {
  it('ayak hedefe gider, yönünü korur, diz öne bükülür', () => {
    const target = [120, -200, 260];
    const pose = solveLimb(leg, {}, limb, { place: target });
    near(place(pose, 'LeftFoot'), target);
    expect(angleBetween(worldPose(leg, pose).turns[3], [0, 0, 0, 1])).toBeLessThan(0.01);
    expect(place(pose, 'LeftLowerLeg')[1]).toBeLessThan(-250);
    expect(distance(place(pose, 'LeftUpperLeg'), place(pose, 'LeftLowerLeg'))).toBeCloseTo(
      distance(leg.bones[1].head, leg.bones[2].head),
      3,
    );
  });

  it('ulaşılmaz hedefte bacak hedefe doğru düz uzanır ve sıçramaz', () => {
    let before = null;
    for (let step = 0; step <= 200; step += 1) {
      const target = [90, -4 * step, 200 - 2 * step];
      const pose = solveLimb(leg, {}, limb, { place: target });
      const knee = place(pose, 'LeftLowerLeg');
      if (before) expect(distance(knee, before)).toBeLessThan(45);
      before = knee;
    }
    const far = solveLimb(leg, {}, limb, { place: [90, -3000, 860] });
    const [hip, knee, foot] = ['LeftUpperLeg', 'LeftLowerLeg', 'LeftFoot'].map(id => place(far, id));
    expect(distance(hip, knee) + distance(knee, foot) - distance(hip, foot)).toBeLessThan(0.01);
    expect(foot[1]).toBeLessThan(-750);
  });

  it('bükülme yönü döndürülünce ayak yerinde kalır', () => {
    const pose = solveLimb(leg, {}, limb, { place: [90, 0, 300] });
    const turned = { ...pose, ...swivelLimb(leg, pose, limb, 60) };
    near(place(turned, 'LeftFoot'), [90, 0, 300], 2);
    const [before, after] = [pose, turned].map(item => bendAxis(leg, worldPose(leg, item), limb));
    expect((Math.acos(dot(before, after) / length(before) / length(after)) * 180) / Math.PI).toBeCloseTo(60, 1);
    expect(place(turned, 'LeftLowerLeg')[0]).not.toBeCloseTo(90, 0);
  });

  it('menteşeli kol ucunu hedefe götürür, sınırı aşmaz', () => {
    const arm = createSkeleton([
      { id: 'a', parent: null, head: [0, 0, 0], hinge: { axis: [0, 0, 1] } },
      { id: 'b', parent: 'a', head: [0, 0, 60], hinge: { axis: [0, 1, 0], min: -90, max: 90 } },
      { id: 'c', parent: 'b', head: [0, 0, 160], hinge: { axis: [0, 1, 0], min: -20, max: 120 } },
    ]);
    const target = [70, 60, 110];
    const pose = solveHinges(arm, {}, ['c', 'b', 'a'], [0, 0, 250], target, 80);
    near(carry(arm, worldPose(arm, pose), 2, [0, 0, 250]), target, 0);
    expect(pose.c.angle).toBeGreaterThanOrEqual(-20);
    expect(pose.c.angle).toBeLessThanOrEqual(120);
  });
});

describe('klip', () => {
  const empty = { id: 'a', name: 'Deneme', duration: 2, loop: false, tracks: {} };
  const turns = [0, 90].map(angle => axisTurn([0, 0, 1], angle));

  it('dönüş en kısa yoldan gider', () => {
    const flipped = turns[1].map(value => -value);
    for (const ease of ['linear', undefined]) {
      const keys = [
        [0, turns[0], ease],
        [1, flipped],
      ];
      const middle = sampleKeys(keys, 0.5, 'turn');
      expect(angleBetween(middle, axisTurn([0, 0, 1], 45))).toBeLessThan(0.5);
    }
    const quarter = sampleKeys([[0, turns[0], 'linear'], [1, flipped]], 0.25, 'turn'); // prettier-ignore
    expect(angleBetween(quarter, axisTurn([0, 0, 1], 22.5))).toBeLessThan(0.01);
  });

  it('menteşe açısı 180 dereceyi aşınca da doğru yönden döner', () => {
    const keys = [
      [0, 0, 'linear'],
      [1, 300],
    ];
    expect(sampleKeys(keys, 0.5, 'angle')).toBe(150);
  });

  it('yumuşak geçiş yavaş başlar, hedefi aşmaz; sıçramalı geçiş bekler', () => {
    const smooth = [
      [0, 0],
      [1, 90],
      [2, 90],
    ];
    expect(sampleKeys(smooth, 0.1, 'angle')).toBeLessThan(5);
    for (let time = 0; time <= 2; time += 0.05) expect(sampleKeys(smooth, time, 'angle')).toBeLessThanOrEqual(90.0001);
    const step = [
      [0, 0, 'step'],
      [1, 90],
    ];
    expect(sampleKeys(step, 0.99, 'angle')).toBe(0);
    expect(sampleKeys(step, 1, 'angle')).toBe(90);
  });

  it('döngünün başı ile sonu aynı yerde ve aynı hızdadır', () => {
    const wave = [0, 0.3, 0.9, 1.4].map(time => [time, 40 * Math.sin((time / 2) * 2 * Math.PI)]);
    for (const keys of [wave, [...wave, [2, 0]]]) {
      const read = time => sampleKeys(keys, time, 'angle', { loop: true, duration: 2 });
      expect(read(0)).toBeCloseTo(read(2), 6);
      const speed = [read(0.001) - read(0), read(2) - read(1.999)].map(value => value / 0.001);
      expect(speed[0]).toBeCloseTo(speed[1], 0);
      expect(Math.abs(speed[0])).toBeGreaterThan(10);
    }
  });

  it('anahtar ekler, taşır, kopyalar, siler', () => {
    let clip = setKeys(empty, 0, { arm: { turn: turns[0] }, hand: { angle: 5 } });
    clip = setKeys(clip, 1, { arm: { turn: turns[1] } });
    expect(keyTimes(clip)).toEqual({ arm: [0, 1], hand: [0] });
    expect(Object.keys(samplePose(clip, 0.5))).toEqual(['arm', 'hand']);
    const moved = moveKeys(clip, [keyId('arm', 1)], 5);
    expect(keyTimes(moved.clip).arm).toEqual([0, 2]);
    expect(moved.ids).toEqual(['arm@2']);
    const onto = moveKeys(clip, [keyId('arm', 0)], 1);
    expect(onto.clip.tracks.arm.turn).toHaveLength(1);
    const pasted = pasteKeys(clip, copyKeys(clip, [keyId('arm', 0), keyId('arm', 1)]), 0.5);
    expect(keyTimes(pasted.clip).arm).toEqual([0, 0.5, 1, 1.5]);
    expect(keyTimes(removeKeys(clip, [keyId('hand', 0)]))).not.toHaveProperty('hand');
    expect(setEase(clip, ['arm@0'], 'step').tracks.arm.turn[0][2]).toBe('step');
    expect(keyTimes(setDuration(clip, 1, true)).arm).toEqual([0, 0.5]);
    expect(keyTimes(setDuration(clip, 0.5, false)).arm).toEqual([0]);
    expect(Object.keys(empty.tracks)).toHaveLength(0);
  });

  it('uç yönü ile dönüş çarpımı tutarlıdır', () => {
    const [a, b] = [fromEuler([10, 0, 40]), fromEuler([0, 30, 5])];
    near(rotate(multiply(a, b), [1, 2, 3]), rotate(a, rotate(b, [1, 2, 3])));
    expect(length(subtract(rotate(a, [0, 0, 1]), [0, 0, 1]))).toBeGreaterThan(0.1);
  });
});
