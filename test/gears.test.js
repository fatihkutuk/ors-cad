// Gear maths and the judge that says whether two gears mesh. No solids here.
import { describe, it, expect } from 'vitest';
import * as inv from '../src/gears/involute.js';
import { bevelSpec, mateSpec, bevelContactRatio } from '../src/gears/bevel.js';
import { wormSpec, crownRange } from '../src/gears/envelope.js';
import { genevaAngle } from '../src/gears/mechanism.js';
import { judge, fitPair, addMate, elementsOf, refit, brokenLinks, mateKinds } from '../src/gears/ops.js';
import { designTrain, shaftPositions } from '../src/gears/train.js';
import { make } from './gearhelper.js';

const spur = (z, more = {}) => ({ kind: 'external', z, m: 1, alphaDeg: 20, backlash: 0.1, ...more });
const ring = (z, more) => spur(z, { kind: 'internal', ...more });
const rack = spur(20, { kind: 'rack' });
const at = (node, position, rotation = [0, 0, 0]) => ({ ...node, position, rotation });

describe('involute maths', () => {
  it('inverts the involute function', () => {
    for (const a of [0.05, 0.2, 0.349, 0.6, 1]) expect(inv.inverseInv(inv.inv(a))).toBeCloseTo(a, 9);
  });

  it('knows the textbook values', () => {
    expect(inv.undercutLimit(20)).toBeCloseTo(17.097, 2);
    expect(inv.minShift(10, 20)).toBeCloseTo(0.415, 3);
    expect(inv.centreDistance(spur(20), spur(40))).toBeCloseTo(30, 9);
    expect(inv.centreDistance(ring(60), spur(20))).toBeCloseTo(20, 9);
    // z 12 + 24, x 0.6 + 0.36, module 3: standard worked example, working angle 26.0886°, distance 56.4999
    const a = spur(12, { m: 3, shift: 0.6 });
    const b = spur(24, { m: 3, shift: 0.36 });
    expect(inv.centreDistance(a, b)).toBeCloseTo(56.4999, 3);
    expect(inv.workingAngle(a, b, 56.4999) / inv.RAD).toBeCloseTo(26.0886, 2);
    expect(inv.contactRatio(spur(20), spur(40), 30)).toBeCloseTo(1.635, 2);
  });

  it('finds the shift that reaches a wanted centre distance', () => {
    const sum = inv.shiftForDistance(18, 36, 1.5, 20, 41);
    expect(inv.centreDistance(spur(18, { m: 1.5, shift: sum / 2 }), spur(36, { m: 1.5, shift: sum / 2 }))).toBeCloseTo(
      41,
      6,
    );
  });

  it('gives exactly the designed play at the right distance and less when closer', () => {
    for (const [a, b] of [
      [spur(20), spur(33)],
      [ring(50), spur(18)],
      [rack, spur(20)],
      [spur(12, { shift: 0.3 }), spur(30, { shift: 0.2 })],
    ]) {
      const d = inv.centreDistance(a, b);
      expect(inv.pairBacklash(a, b, d)).toBeCloseTo(0.2, 2);
      expect(inv.sweepOverlap(a, b, d)).toBeLessThan(0.002);
    }
    expect(inv.pairBacklash(spur(20), spur(20), 19.5)).toBeLessThan(0);
    expect(inv.sweepOverlap(spur(20), spur(20), 19.5)).toBeGreaterThan(0.1);
  });

  it('sees undercut interference and that a cutter-made root removes it', () => {
    const tight = { backlash: 0 };
    expect(inv.sweepOverlap(spur(8, tight), spur(60, tight), 34)).toBeGreaterThan(0.02);
    expect(inv.sweepOverlap(spur(8, { ...tight, generated: true }), spur(60, tight), 34)).toBeLessThan(0.002);
  });

  it('sees that an internal gear needs enough teeth more than its pinion', () => {
    expect(inv.sweepOverlap(ring(40), spur(32), 4)).toBeLessThan(0.002);
    expect(inv.sweepOverlap(ring(40), spur(36), 2)).toBeGreaterThan(0.1);
  });

  it('gives cone angles and worm lead', () => {
    const b = bevelSpec({ z: 20, mate: 40, m: 2, alphaDeg: 20, shaftDeg: 90 });
    expect(b.delta / inv.RAD).toBeCloseTo(26.565, 3);
    expect(mateSpec(b).delta / inv.RAD).toBeCloseTo(63.435, 3);
    expect(b.cone).toBeCloseTo(44.721, 3);
    expect(bevelContactRatio(b)).toBeGreaterThan(1.4);
    const w = wormSpec({ m: 2, starts: 2, d: 20 });
    expect(w.lead).toBeCloseTo(4 * Math.PI, 9);
    expect(w.leadAngle / inv.RAD).toBeCloseTo(11.31, 2);
  });

  it('limits the teeth of a crown gear to the zone without undercut and points', () => {
    const r = crownRange(spur(16, { m: 1.5 }), 48);
    expect(r.inner).toBeLessThan(36);
    expect(r.outer).toBeGreaterThan(37);
  });

  it('moves a Geneva wheel by one step per turn and holds it in between', () => {
    expect(genevaAngle(6, 0)).toBeCloseTo(0, 9);
    const step = genevaAngle(6, Math.PI) - genevaAngle(6, -Math.PI + 1e-6);
    expect(step).toBeCloseTo((-2 * Math.PI) / 6, 6);
    expect(genevaAngle(6, 1.4)).toBeCloseTo(genevaAngle(6, 2.4), 9);
    expect(genevaAngle(6, 2 * Math.PI * 5)).toBeCloseTo((-5 * 2 * Math.PI) / 6, 9);
  });
});

describe('does this pair mesh?', () => {
  const says = (a, b) =>
    judge(a, b)
      .reasons.map(r => r.text)
      .join(' | ');
  const pair = (pa, pb, distance) => [
    make('gear', { module: 2, z: 20, ...pa }),
    at(make('gear', { module: 2, z: 30, ...pb }), [distance, 0, 0]),
  ];

  it('says yes and gives ratio, distance, contact and play', () => {
    const r = judge(...pair({}, {}, 50));
    expect(r.ok).toBe(true);
    expect(r.info.ratio).toBeCloseTo(2 / 3, 9);
    expect(r.info.ideal).toBeCloseTo(50, 9);
    expect(r.info.contact).toBeGreaterThan(1.5);
    expect(r.info.backlash).toBeCloseTo(0.3, 2);
    expect(r.fix).toBe(null);
  });

  it('names the reason: module, helix, distance, height', () => {
    expect(says(...pair({}, { module: 1.5 }, 50))).toMatch(/modülleri farklı \(2 ve 1,5\)/);
    expect(says(...pair({ helixAngle: 15 }, { helixAngle: 15 }, 50))).toMatch(/helisleri uymuyor/);
    expect(judge(...pair({ helixAngle: 15 }, { helixAngle: -15 }, 50)).ok).toBe(true);
    expect(says(...pair({}, {}, 53))).toMatch(/eksen aralığı 50 mm olmalı, şu an 53 mm/);
    expect(says(...pair({}, {}, 48))).toMatch(/birbirine giriyor/);
    const [a, b] = pair({}, {}, 50);
    expect(says(a, at(b, [50, 0, 20]))).toMatch(/aynı hizada değil/);
  });

  it('knows which kinds never work together', () => {
    expect(judge(make('ringGear'), make('ringGear')).possible).toBe(false);
    expect(says(make('bevelGear'), make('gear'))).toMatch(/konik dişliyle/);
    expect(says(make('worm'), make('gear'))).toMatch(/kendi çarkıyla/);
    expect(says(make('herringboneGear'), make('gear'))).toMatch(/balıksırtı/);
  });

  it('checks bevel, worm and crown pairs too', () => {
    expect(
      says(make('bevelGear', { z: 20, mate: 20 }), at(make('bevelGear', { z: 30, mate: 30 }), [100, 0, 0])),
    ).toMatch(/koni açıları/);
    expect(says(make('worm', { starts: 2 }), at(make('wormWheel'), [60, 0, 0]))).toMatch(
      /1 ağızlı vidaya göre, vida 2 ağızlı/,
    );
    expect(says(make('worm', { hand: 'left' }), at(make('wormWheel'), [60, 0, 0]))).toMatch(/sağ, öteki sol/);
    expect(says(make('crownGear', { pinion: 14 }), at(make('gear', { z: 18 }), [100, 0, 0]))).toMatch(
      /14 dişli eşe göre/,
    );
  });

  it('warns about a thin internal pair', () => {
    expect(says(make('ringGear', { z: 40 }), at(make('gear', { z: 37 }), [2.25, 0, 0]))).toMatch(
      /diş sayıları çok yakın/,
    );
  });

  it('one click makes the pair fit: module, helix, place, bevel cone, worm data', () => {
    const cases = [
      pair({}, { module: 1.5 }, 47),
      pair({ helixAngle: 20 }, { helixAngle: 20 }, 60),
      pair({}, {}, 80),
      [make('gear', { z: 18 }), at(make('ringGear', { z: 50, module: 2 }), [30, 20, 0])],
      [make('gear', { z: 18, helixAngle: 12 }), at(make('rack', { n: 14 }), [0, -40, 0])],
      [make('bevelGear', { z: 18, mate: 18 }), at(make('bevelGear', { z: 30, mate: 12 }), [40, 10, 30], [0, 80, 0])],
      [make('worm', { starts: 2, d: 20 }), at(make('wormWheel', { z: 40 }), [60, 5, 12])],
      [make('wormWheel', { z: 40 }), at(make('worm', { hand: 'left', d: 22 }), [60, 5, 12])],
      [make('gear', { z: 15, h: 6 }), at(make('crownGear', { z: 45, pinion: 12 }), [0, 0, -40])],
      [make('crownGear', { z: 45, pinion: 12 }), at(make('gear', { z: 15, h: 6 }), [40, 0, 40])],
      [make('genevaDriver', { n: 5 }), at(make('genevaWheel', { n: 6 }), [70, 0, 0])],
      [make('ratchetWheel', { d: 50 }), at(make('pawl'), [40, 40, 0])],
    ];
    for (const [a, b] of cases) {
      expect(judge(a, b).ok, `${a.type}+${b.type} should start broken`).toBe(false);
      const r = fitPair(a, b);
      const after = judge(r.a, r.b);
      expect(after.reasons, `${a.type}+${b.type}`).toEqual([]);
      expect(after.ok).toBe(true);
    }
  });
});

describe('mates and refitting', () => {
  it('offers only mates that can exist', () => {
    const kinds = node => mateKinds(elementsOf(node)[0], node).map(k => k[0]);
    expect(kinds(make('gear'))).toEqual(['spur', 'ring', 'rack', 'crown', 'sector']);
    expect(kinds(make('gear', { helixAngle: 20 }))).not.toContain('crown');
    expect(kinds(make('worm'))).toEqual(['wormWheel']);
    expect(kinds(make('cycloidCam'))).toEqual(['set']);
  });

  it('takes a ratio or a tooth count, and refuses an impossible one in Turkish', () => {
    const a = make('gear', { z: 20 });
    const element = elementsOf(a)[0];
    expect(addMate(a, element, { kind: 'spur', ratio: 2.5 }, make)[0].p.z).toBe(50);
    expect(() => addMate(a, element, { kind: 'ring', teeth: 22 }, make)).toThrow(/27 ile 200/);
    expect(() => addMate(a, element, { kind: 'bevel' }, make)).toThrow(/eş eklenemez/);
  });

  it('gives a small pinion a profile shift by itself', () => {
    const a = make('gear', { z: 40 });
    const [b] = addMate(a, elementsOf(a)[0], { kind: 'spur', teeth: 9 }, make);
    expect(b.p.shift).toBeGreaterThan(0.2);
    expect(judge(a, b).ok).toBe(true);
  });

  it('re-fits a whole train after a tooth count or a module changes', () => {
    const a = make('gear', { z: 16 });
    const [b] = addMate(a, elementsOf(a)[0], { kind: 'spur', teeth: 32, angle: 20 }, make);
    const [c] = addMate(b, elementsOf(b)[0], { kind: 'spur', teeth: 20, angle: -50 }, make);
    const shaft = { ...make('cylinder', { d: 4.8, z: 20 }), position: b.position };
    const before = [a, b, c, shaft];
    for (const p of [{ z: 22 }, { module: 2.5 }, { helixAngle: 18 }]) {
      const after = before.map(d => (d.id === a.id ? { ...d, p: { ...d.p, ...p } } : d));
      expect(brokenLinks(before, after, a.id).length).toBe(1);
      const r = refit(before, after, a.id);
      const [a2, b2, c2, shaft2] = r.nodes;
      expect(r.left).toEqual([]);
      expect(judge(a2, b2).ok).toBe(true);
      expect(judge(b2, c2).ok).toBe(true);
      expect(shaft2.position[0]).toBeCloseTo(b2.position[0], 3);
      expect(shaft2.position[1]).toBeCloseTo(b2.position[1], 3);
      expect(a2.position).toEqual(a.position);
    }
  });

  it('leaves a locked gear alone and reports it', () => {
    const a = make('gear', { z: 16 });
    const [b] = addMate(a, elementsOf(a)[0], { kind: 'spur', teeth: 32 }, make);
    const locked = { ...b, locked: true, name: 'Kilitli' };
    const r = refit([a, locked], [{ ...a, p: { ...a.p, z: 20 } }, locked], a.id);
    expect(r.nodes[1]).toBe(locked);
    expect(r.left).toEqual(['Kilitli']);
  });

  it('does not touch gears that still fit', () => {
    const a = make('gear', { z: 16 });
    const [b] = addMate(a, elementsOf(a)[0], { kind: 'spur', teeth: 32 }, make);
    expect(brokenLinks([a, b], [{ ...a, p: { ...a.p, h: 12, shaft: 6 } }, b], a.id)).toEqual([]);
  });
});

describe('train designer', () => {
  it('hits exact ratios with the fewest stages first', () => {
    const [best] = designTrain({ ratio: 3 });
    expect(best.stages.length).toBe(1);
    expect(best.ratio).toBeCloseTo(3, 9);
    expect(best.error).toBeCloseTo(0, 9);
    const twelve = designTrain({ ratio: 12, worm: false })[0];
    expect(twelve.stages.length).toBe(2);
    expect(twelve.ratio).toBeCloseTo(12, 9);
  });

  it('reports the real ratio and its error', () => {
    for (const ratio of [2.37, 7.3, 0.31, 45.5, 3.14159]) {
      for (const s of designTrain({ ratio })) {
        const real = s.stages.reduce((v, q) => v * (s.kind === 'worm' ? q.z2 / q.z1 : q.z2 / q.z1), 1);
        expect(s.ratio).toBeCloseTo(real, 9);
        expect(s.error).toBeCloseTo(Math.abs(real / ratio - 1) * 100, 3);
        for (const q of s.stages) if (s.kind === 'spur') expect(Math.min(q.z1, q.z2)).toBeGreaterThanOrEqual(14);
      }
    }
    expect(Math.min(...designTrain({ ratio: 7.3 }).map(s => s.error))).toBeLessThan(0.01);
  });

  it('keeps the wanted shaft distance', () => {
    for (const o of [
      { ratio: 3, distance: 47 },
      { ratio: 12, distance: 40 },
      { ratio: 60, distance: 55 },
    ]) {
      for (const s of designTrain(o)) {
        const last = shaftPositions(s.stages, o.distance).at(-1);
        expect(Math.hypot(...last)).toBeCloseTo(o.distance, 4);
      }
    }
  });

  it('says in Turkish when there is no solution', () => {
    expect(() => designTrain({ ratio: 5000 })).toThrow(/ulaşılamadı/);
    expect(() => designTrain({ ratio: 3, distance: 4 })).toThrow(/en az 8 mm/);
    expect(() => designTrain({ ratio: 3, distance: 900 })).toThrow(/çözüm yok/);
    expect(() => designTrain({ ratio: 0 })).toThrow(/sıfırdan büyük/);
  });
});
