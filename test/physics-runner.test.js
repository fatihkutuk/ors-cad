import { beforeAll, describe, expect, it } from 'vitest';
import { createRunner } from '../src/modes/physics/runner.js';
import { bodyOf, FLOOR, setup } from './physics-helpers.js';

let kit;
beforeAll(async () => {
  kit = await setup();
});
const cube = (z, settings) => bodyOf(kit, kit.solids.cube([20, 20, 20], true).translate([0, 0, z]), settings);
const scene = (bodies, changes = {}) => ({
  gravity: 9.81,
  tilt: 0,
  direction: 0,
  floor: FLOOR,
  joints: [],
  ignored: [],
  bodies,
  ...changes,
});
const make = onStop => createRunner(kit.engine, { onStop, now: () => 0 }); // a computer that is always fast enough
const play = (runner, seconds, rate = 60) => {
  for (let index = 0; index < seconds * rate && runner.playing; index += 1) runner.frame(1 / rate);
};

describe('oynatma', () => {
  it('ekran hızı sonucu değiştirmez', () => {
    const heights = [24, 60, 144].map(rate => {
      const runner = make();
      runner.load(scene([cube(100, { bounce: 0.5 })]));
      runner.play();
      play(runner, 0.5, rate);
      const { place } = runner.recording.at(0.45, 'a');
      runner.dispose();
      return place[2];
    });
    expect(heights[1]).toBe(heights[0]);
    expect(heights[2]).toBe(heights[0]);
  });

  it('ağır çekim aynı hareketi yavaş gösterir', () => {
    const runner = make();
    runner.load(scene([cube(500)]));
    runner.speed = 0.1;
    runner.play();
    play(runner, 1);
    expect(runner.time).toBeCloseTo(0.1, 3);
    runner.dispose();
  });

  it('geri sar, yeniden oynat: kaldığı yerden sürer; dokunuş kaydın sonunda olur', () => {
    const runner = make();
    runner.load(scene([cube(500)]));
    runner.play();
    play(runner, 0.2);
    const { duration } = runner.recording;
    runner.seek(0.05);
    expect(runner.playing).toBe(false);
    runner.play();
    play(runner, 0.1);
    expect(runner.recording.duration).toBe(duration);
    runner.hit('a', [0, 0, 500], [0.01, 0, 0]);
    expect(runner.time).toBe(duration);
    runner.rewind();
    expect([runner.time, runner.recording.duration]).toEqual([0, 0]);
    runner.dispose();
  });

  it('durunca nedenini söyler, yeniden oynatınca kaydı baştan gösterir', () => {
    const reasons = [];
    const runner = make(reason => reasons.push(reason));
    runner.load(scene([cube(10)]));
    runner.play();
    play(runner, 5);
    runner.load(scene([cube(60)]));
    runner.play();
    play(runner, 5);
    const { duration } = runner.recording;
    runner.play();
    expect(runner.time).toBe(0);
    play(runner, 5);
    expect(runner.recording.duration).toBe(duration);
    runner.load(scene([cube(60)], { floor: null }));
    runner.play();
    play(runner, 5);
    expect(reasons).toEqual(['still', 'rest', 'end', 'falling']);
    runner.dispose();
  });

  it('iç içe başlayanları sayar; eklemli, kapatılmış ve iki sabit parçayı saymaz', () => {
    const runner = make();
    const [low, high] = [cube(10, { id: 'low' }), cube(25, { id: 'high' })];
    const found = changes => {
      runner.load(scene([low, high], changes));
      return runner.overlaps().length;
    };
    expect(found()).toBe(1);
    expect(found({ ignored: [['high', 'low']] })).toBe(0);
    const joint = { id: 'j', type: 'fixed', first: 'low', second: 'high', point: [0, 0, 17], contacts: false };
    expect(found({ joints: [joint] })).toBe(0);
    runner.load(scene([low, high].map(body => ({ ...body, fixed: true }))));
    expect(runner.overlaps()).toEqual([]);
    runner.dispose();
  });
});
