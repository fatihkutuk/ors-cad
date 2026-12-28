// Every kind of pair is placed by the tool, then the real solids are turned: teeth must never enter each other and never lose touch.
import { describe, it, expect, vi } from 'vitest';
import { addMate, elementsOf, judge } from '../src/gears/ops.js';
import { designTrain } from '../src/gears/train.js';
import { buildTrain } from '../src/gears/trainbuild.js';
import { K, make, makeGroup, turnThrough } from './gearhelper.js';

const TILTED = { position: [5, -7, 30], rotation: [20, -35, 50] };
const pitch = node => (2 * Math.PI) / elementsOf(node)[0].z;

/** Places a mate and turns it. The overlap must stay zero, the gap small; a mate turned by a quarter pitch must clash */
function proves(source, options, { travel, speed, gap = 0.2, motor = 0, steps = 8, wrong = true } = {}) {
  const a = { ...source, ...TILTED };
  const nodes = [a, ...addMate(a, elementsOf(a)[0], options, make)];
  const b = nodes[1];
  const id = nodes[motor].id;
  expect(judge(a, b).reasons).toEqual([]);
  const run = turnThrough(nodes, id, { travel: travel ?? pitch(nodes[motor]), steps });
  expect(run.M.link.length).toBe(1);
  expect(run.C.locked.size).toBe(0);
  expect(run.overlap).toBeLessThan(0.01);
  expect(run.gap).toBeLessThan(gap);
  if (speed !== undefined) expect(run.C.speed.get(nodes[1 - motor].id)).toBeCloseTo(speed, 6);
  if (wrong) {
    const off = turnThrough(nodes, id, { travel: 0.01, steps: 1, extra: { [b.id]: pitch(b) / 4 } });
    expect(off.overlap).toBeGreaterThan(0.05);
  }
  return { nodes, run };
}

// Each pair turns through many exact cuts; a slow build machine needs more than the usual 30 seconds
vi.setConfig({ testTimeout: 180000 });

describe('pairs in mesh', () => {
  it.each([
    [{ z: 20 }, 33],
    [{ z: 12, module: 1 }, 60],
    [{ z: 40, module: 2 }, 9],
    [{ z: 17, helixAngle: 20 }, 31],
    [{ z: 24, helixAngle: -30, module: 1 }, 24],
    [{ z: 9, root: 'cut', backlash: 0.1 }, 45],
    [{ z: 14, shift: 0.4 }, 28],
  ])('spur %j with %i teeth', (p, teeth) => {
    proves(make('gear', p), { kind: 'spur', teeth, angle: 77 }, { speed: -p.z / teeth });
  });

  it('herringbone', () => {
    proves(make('herringboneGear', { z: 20, a: 25 }), { teeth: 32, angle: 10 }, { speed: -20 / 32 });
  });

  it.each([
    [{ z: 18 }, 44],
    [{ z: 18, helixAngle: 15 }, 60],
    [{ z: 25, module: 1 }, 33],
  ])('internal %j with %i teeth', (p, teeth) => {
    proves(make('gear', p), { kind: 'ring', teeth, angle: -40 }, { speed: p.z / teeth });
    proves(
      make('ringGear', { module: p.module ?? 1.5, z: teeth, helix: p.helixAngle ?? 0 }),
      { teeth: p.z, angle: 100 },
      { speed: teeth / p.z },
    );
  });

  it.each([{ z: 20 }, { z: 10, module: 2 }, { z: 17, helixAngle: 20 }])('rack with %j', p => {
    const { run, nodes } = proves(make('gear', p), { kind: 'rack', angle: 200 }, { wrong: false });
    expect(Math.abs(run.C.speed.get(nodes[1].id))).toBeCloseTo(((p.module ?? 1.5) * p.z) / 2, 6);
  });

  it('a gear on a slanted rack, away from the middle', () => {
    proves(make('rack', { n: 14, helix: -25 }), { teeth: 15, along: 11 }, { motor: 1 });
  });

  it.each([
    [20, 20, 90],
    [12, 36, 90],
    [36, 12, 90],
    [17, 25, 90],
    [20, 30, 60],
    [18, 18, 120],
    [10, 16, 75],
  ])('bevel %i with %i at %i degrees', (z, mate, shaft) => {
    proves(make('bevelGear', { z, mate, shaftAngle: shaft, w: 7 }), { angle: 40 }, { speed: -z / mate });
  });

  it.each([
    {},
    { starts: 2, d: 20 },
    { starts: 3, d: 22, hand: 'left' },
    { module: 1, d: 12 },
    { flank: 'standard', d: 22 },
  ])('worm and wheel %j', p => {
    const starts = p.starts ?? 1;
    const worm = make('worm', p);
    const { run, nodes } = proves(worm, { teeth: 30, angle: 25 }, { travel: (2 * Math.PI) / starts });
    expect(Math.abs(run.C.speed.get(nodes[1].id))).toBeCloseTo(starts / 30, 9);
    proves(make('wormWheel', { ...p, z: 41, h: 6 }), { angle: 125 }, { travel: (2 * Math.PI) / starts, motor: 1 });
  });

  it.each([
    [14, 42, 1.5],
    [18, 36, 2],
    [24, 60, 1],
  ])('crown: %i teeth on %i', (z, teeth, module) => {
    proves(make('gear', { z, module, h: 6 }), { kind: 'crown', teeth, angle: -60 }, { speed: z / teeth });
    proves(make('crownGear', { z: teeth, pinion: z, module, w: 3 }), { angle: 33 }, { speed: teeth / z });
  });

  it('sector gear', () => {
    const { run } = proves(make('sectorGear', {}), { kind: 'spur', teeth: 18 }, {});
    expect(run.C.spacing[0]).toBeLessThan(0);
    expect(run.C.spacing[1]).toBeGreaterThan(0);
    proves(make('gear', { z: 18 }), { kind: 'sector', teeth: 45, angle: 5 }, {});
  });

  it.each([{}, { n: 4 }, { n: 9, a: 60 }, { n: 5, a: 50, pin: 5 }])('Geneva drive %j through a whole turn', p => {
    const n = p.n ?? 6;
    const { run, nodes } = proves(
      make('genevaDriver', p),
      { angle: 30 },
      { travel: 2 * Math.PI, steps: 30, wrong: false },
    );
    const law = run.C.curve.get(nodes[1].id).angle;
    expect(Math.abs(law(2 * Math.PI))).toBeCloseTo((2 * Math.PI) / n, 6);
    expect(law(2.6)).toBeCloseTo(law(3.4), 6); // resting while the pin is away
  });

  it.each([{}, { n: 30, d: 60 }, { n: 12, d: 30, h: 4 }, { n: 8 }])('ratchet %j clicks one way only', p => {
    const n = p.n ?? 16;
    const { run } = proves(
      make('ratchetWheel', { shaft: 5, ...p }),
      { angle: 50 },
      { travel: (4 * Math.PI) / n, steps: 40, gap: 0.5, wrong: false },
    );
    // with the pawl dropped in, the wheel cannot turn the other way: it hits the pawl within a fraction of a tooth
    const pawl = make('pawl', { ...p, eye: 4, shaft: 3 });
    const seated = [pawl, ...addMate(pawl, elementsOf(pawl)[0], {}, make)];
    const blocked = turnThrough(seated, seated[1].id, {
      travel: 0.01,
      steps: 1,
      extra: { [seated[1].id]: (0.25 * 2 * Math.PI) / n },
    });
    expect(blocked.overlap).toBeGreaterThan(0.5);
    expect(run.C.direction).not.toBe(0);
  });

  it.each([{}, { pins: 16, radius: 35, ecc: 1.2, pinD: 5 }, { pins: 9, ecc: 2 }])('cycloidal drive %j', p => {
    for (const from of ['cycloidHousing', 'cycloidDisc', 'cycloidOutput']) {
      const a = { ...make(from, p), ...TILTED };
      const nodes = [a, ...addMate(a, elementsOf(a)[0], {}, make)];
      expect(nodes.length).toBe(4);
      const cam = nodes.find(d => d.type === 'cycloidCam').id;
      const disc = nodes.find(d => d.type === 'cycloidDisc').id;
      const run = turnThrough(nodes, cam, { travel: 2 * Math.PI * 1.3, steps: 16 });
      expect(run.overlap).toBeLessThan(0.01);
      expect(run.C.speed.get(nodes.find(d => d.type === 'cycloidOutput').id)).toBeCloseTo(1 / ((p.pins ?? 12) - 1), 6);
      const off = turnThrough(nodes, cam, {
        travel: 0.01,
        steps: 1,
        extra: { [disc]: Math.PI / ((p.pins ?? 12) - 1) },
      });
      expect(off.overlap).toBeGreaterThan(1);
    }
  });
});

describe('motion rules', () => {
  it('a worm wheel cannot drive its worm', () => {
    const wheel = make('wormWheel');
    const nodes = [wheel, ...addMate(wheel, elementsOf(wheel)[0], { angle: 0 }, make)];
    const { C } = turnThrough(nodes, wheel.id, { travel: 0, steps: 1 });
    expect(C.locked.size).toBe(2);
    expect(C.cause[0]).toMatch(/çarktan döndürülemez/);
    expect(C.speed.has(nodes[1].id)).toBe(false);
  });

  it('a Geneva wheel cannot drive its driver, a pawl cannot drive its wheel', () => {
    for (const [type, text] of [
      ['genevaWheel', /sürücüyü döndüremez/],
      ['pawl', /çarkı döndürmez/],
    ]) {
      const a = make(type);
      const nodes = [a, ...addMate(a, elementsOf(a)[0], { angle: 0 }, make)];
      expect(turnThrough(nodes, a.id, { travel: 0, steps: 1 }).C.cause[0]).toMatch(text);
    }
  });

  it('gears behind a Geneva wheel follow its steps', () => {
    const driver = make('genevaDriver', { n: 4 });
    const [wheel] = addMate(driver, elementsOf(driver)[0], { angle: 0 }, make);
    const gear = {
      ...make('gear', { z: 20, h: 5 }),
      position: [wheel.position[0], wheel.position[1], wheel.position[2] + 5],
    };
    const [last] = addMate(gear, elementsOf(gear)[0], { kind: 'spur', teeth: 40, angle: 0 }, make);
    const { C } = turnThrough([driver, wheel, gear, last], driver.id, { travel: 0, steps: 1 });
    expect(Math.abs(C.curve.get(last.id).angle(2 * Math.PI))).toBeCloseTo(Math.PI / 4, 6);
    expect(C.curve.get(last.id).angle(2.8)).toBeCloseTo(C.curve.get(last.id).angle(3.5), 9);
  });
});

describe('built trains', () => {
  it.each([
    [{ ratio: 3 }, {}],
    [
      { ratio: 12, worm: false },
      { helix: 15, height: 10 },
    ],
    [{ ratio: 0.1 }, {}],
    [{ ratio: 12, distance: 40, worm: false }, {}],
    [{ ratio: 60, distance: 55, worm: false }, {}],
    [{ ratio: 30 }, {}],
    [{ ratio: 4, minTeeth: 9 }, { bore: 3 }],
  ])('%j turns freely with the promised ratio', (wish, options) => {
    const [s] = designTrain(wish);
    const { nodes, motor, bed } = buildTrain(s, { ...options, distance: wish.distance ?? null }, { make, makeGroup });
    const run = turnThrough(nodes, motor, { travel: (2 * Math.PI) / 14, steps: 5 });
    const out = nodes.find(d => /^Çıkış (dişlisi|çarkı)$/.test(d.name));
    expect(run.overlap).toBeLessThan(0.01);
    expect(run.M.warning).toEqual([]);
    expect(run.C.locked.size).toBe(0);
    expect(run.C.speed.size).toBe(nodes.length);
    expect(1 / Math.abs(run.C.speed.get(out.id))).toBeCloseTo(s.ratio, 6);
    const flat = nodes.map(d => K.single({ ...d, ...bed[d.id] }).m);
    for (let a = 0; a < flat.length; a++) {
      expect(flat[a].boundingBox().min[2]).toBeCloseTo(0, 2);
      for (let b = a + 1; b < flat.length; b++) {
        const both = flat[a].intersect(flat[b]);
        expect(both.volume()).toBeLessThan(0.01);
        both.delete();
      }
    }
  });
});
