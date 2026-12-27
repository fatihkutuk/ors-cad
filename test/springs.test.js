// Yaylı takımlar takılı halde ölçülür: çalışırken parçalar birbirine girmez, yay yuvasına sığar, tutan yer gerçekten tutar
import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';
import { KITS } from '../src/parts/springs.js';
const wasm = await Module();
wasm.setup();
const K = createKernel(wasm),
  M = wasm.Manifold,
  k = { M, C: wasm.CrossSection, trash: m => m };
const make = (type, p = {}) => K.single({ type, p, position: [0, 0, 0], rotation: [0, 0, 0] }, []).m,
  vars = t => Object.fromEntries(Object.entries(PARTS[t].fields).map(([a, q]) => [a, q.v])),
  plugIn = (t, s, p = {}) => KITS[t](k, { ...vars(t), ...p }, s).map(q => q.m),
  shared = (a, b) => Math.max(0, a.intersect(b).volume()),
  U = l => M.union(l);
const clean = (t, s, p) => {
  const l = plugIn(t, s, p);
  for (let i = 0; i < l.length; i++)
    for (let j = i + 1; j < l.length; j++) expect(shared(l[i], l[j]), `${t} ${i}-${j} s=${s}`).toBeLessThan(0.5);
  return l;
};
const ring = (d, inner, h, z) =>
  M.cylinder(h, d / 2, d / 2, 64)
    .subtract(M.cylinder(h + 2, inner / 2, inner / 2, 48).translate([0, 0, -1]))
    .translate([0, 0, z]);
describe('yaylı takımlar', () => {
  it('yaylı ayak: yay sığar, sonuna kadar basılınca kilitlenmez, vida başı düşmesini önler', () => {
    for (const p of [{}, { yd: 14, yl: 30, stroke: 10 }, { yd: 8, yl: 16, stroke: 4 }]) {
      const q = { ...vars('springFoot'), ...p };
      for (const s of [0, q.stroke / 2, q.stroke]) {
        const l = clean('springFoot', s, p);
        expect(shared(U(l), ring(q.yd, q.yd - 3, q.yl * 0.9 - s - 0.1, 5.25 + q.stroke))).toBeLessThan(0.5);
      }
      const [foot] = plugIn('springFoot', 0, p),
        press = M.cylinder(3, 2.75, 2.75, 32);
      expect(shared(foot, press.translate([0, 0, q.stroke + 0.1]))).toBeLessThan(0.1);
      expect(shared(foot, press), 'basılınca baş ayağın içinde kalır').toBeLessThan(0.1);
      expect(shared(foot, press.translate([0, 0, q.stroke + 3]))).toBeGreaterThan(5);
    }
  });
  it('konum pimi: çekilince uç gövdeye girer, bırakınca kendi yerinde durur', () => {
    for (const p of [
      {},
      { end: 'konik' },
      { d: 5, yd: 8, yl: 25, stroke: 6, long: 6 },
      { d: 10, yd: 16, yl: 30, stroke: 12, long: 10 },
    ]) {
      const q = { ...vars('springPlunger'), ...p };
      for (const s of [0, q.stroke]) clean('springPlunger', s, p);
      const [body, dowelPin] = plugIn('springPlunger', 0, p);
      expect(shared(body, dowelPin.translate([0, 0, -0.6])), 'pim önden çıkmaz').toBeGreaterThan(1);
      expect(() => make('springPlunger', { long: 12 })).toThrow(/tamamen çekilemez/);
      expect(plugIn('springPlunger', q.stroke, p)[1].boundingBox().min[2]).toBeCloseTo(q.stroke - q.long, 2);
    }
  });
  it('ayar tablası, kayış gergisi, kapı dili ve amortisör yolu boyunca çarpışmaz', () => {
    for (const [t, y] of [
      ['springLeveler', 6],
      ['springTensioner', 6],
      ['springLatch', 8],
      ['damper', 12],
    ])
      for (const s of [0, y / 2, y]) clean(t, s);
    clean('damper', 0, { yd: 20, wire: 2, yl: 60, m: 4 });
    clean('springLatch', 10, { yd: 10, yl: 35, stroke: 10 });
    clean('springTensioner', 8, { yd: 10, yl: 35, stroke: 8 });
  });
  it('kayış gergisinin kızağı yukarı kalkmaz, kapı dili yana oynamaz', () => {
    const [t, z] = plugIn('springTensioner', 0);
    expect(shared(t, z.translate([0, 0, 1]))).toBeGreaterThan(5);
    const [g, d] = plugIn('springLatch', 0);
    expect(shared(g, d.translate([0, 1, 0]))).toBeGreaterThan(5);
  });
  it('kapı dili karşılık plakasından geçer; geri çekilince gövdenin içinde kalır', () => {
    const [, d0, r] = plugIn('springLatch', 0);
    expect(d0.boundingBox().max[0] - r.boundingBox().max[0], 'dil plakayı geçer').toBeGreaterThan(2);
    expect(shared(r, d0.translate([0, 0, -1.5])), 'kapı geri açılmaz').toBeGreaterThan(5);
    expect(shared(r, plugIn('springLatch', 8)[1])).toBeLessThan(0.01);
    const [g, d] = plugIn('springLatch', 8);
    expect(d.boundingBox().max[0]).toBeLessThanOrEqual(g.boundingBox().max[0] + 0.01);
  });
  it('kapı dilinin tutamak deliği yay yuvasına açılmaz', () => {
    for (const p of [{}, { yl: 50 }, { yl: 20, stroke: 6 }]) {
      const q = { ...vars('springLatch'), ...p },
        [, d] = plugIn('springLatch', 0, p);
      expect(d.genus(), JSON.stringify(p)).toBe(0);
      clean('springLatch', q.stroke, p);
    }
  });
  it('kayış gergisinin kızağı yandan vidayla tutulur, yolu boyunca vidaya çarpmaz', () => {
    for (const p of [{}, { yd: 10, yl: 35, stroke: 8 }]) {
      const q = { ...vars('springTensioner'), ...p },
        [t] = plugIn('springTensioner', 0, p),
        h = q.yd + 1.5,
        L = t.boundingBox().max[0],
        b = t.boundingBox().max[1],
        screw = M.cylinder(8, 1.5, 1.5, 24)
          .rotate([90, 0, 0])
          .translate([L - q.stroke - 7.5, b, 3 + h * 0.5]);
      for (const s of [0, q.stroke / 2, q.stroke])
        expect(shared(plugIn('springTensioner', s, p)[1], screw), `s=${s}`).toBeLessThan(0.1);
      expect(shared(plugIn('springTensioner', -4, p)[1], screw)).toBeGreaterThan(1);
    }
  });
  it('amortisörde mil kovandan çıkmaz, en az 8 mm içeridedir', () => {
    const [a, b] = plugIn('damper', 0),
      top = a.boundingBox().max[2],
      bottom = b.boundingBox().min[2];
    expect(top - bottom).toBeGreaterThan(8);
  });
  it('kıskaç kapalıyken çeneler değer, açılırken gövdeler çarpışmaz', () => {
    const l = clean('springClamp', 0);
    const b = l[0].boundingBox(),
      c = l[1].boundingBox();
    expect(b.max[0]).toBeCloseTo(c.max[0], 2);
    for (const a of [4, 8]) clean('springClamp', a);
    clean('springClamp', 6, { front: 60, rear: 50, w: 20, yd: 12 });
  });
  it('bilye önden düşmez, ucu dışarı çıkar', () => {
    for (const b of [5, 8, 12]) {
      const m = make('ballDetent', { b }),
        T = m.boundingBox().max[2],
        zc = 12 * 0.85 + b / 2,
        top = M.sphere(b / 2, 64);
      expect(shared(m, top.translate([0, 0, zc]))).toBeLessThan(0.5);
      expect(zc + b / 2 - T).toBeGreaterThan(b * 0.15);
      expect(shared(m, top.translate([0, 0, zc + 0.5]))).toBeGreaterThan(0.2);
    }
  });
});
describe('yaylar', () => {
  it('metal yaylar ölçüsündedir ve çıktıya girmez', () => {
    for (const t of ['compressionSpring', 'tensionSpring', 'torsionSpring']) {
      expect(PARTS[t].metal).toBe(true);
      expect(make(t).volume()).toBeGreaterThan(10);
    }
    const b = K.size(make('compressionSpring', { d: 12, t: 1.2, l: 30 })).dimension;
    expect(b[0]).toBeCloseTo(12, 0);
    expect(b[2]).toBeCloseTo(30, 0);
  });
  it('basma yayının hacmi tel uzunluğuyla tutar', () => {
    const L = 8 * Math.PI * 9 * 1.005;
    expect(make('compressionSpring').volume()).toBeGreaterThan(L * Math.PI * 0.25 * 0.94);
    expect(make('compressionSpring').volume()).toBeLessThan(L * Math.PI * 0.25 * 1.02);
  });
  it('kapanmış boydan kısa yay kabul edilmez', () =>
    expect(() => make('compressionSpring', { l: 7 })).toThrow(/sığmaz/));
  it('yay kendi yuvasına girer', () => {
    expect(
      shared(
        make('compressionSpring'),
        M.cylinder(20, 30, 30, 32).subtract(make('springPocket', { z: 22, dowelPin: 7 })),
      ),
    ).toBeLessThan(0.5);
  });
  it('esnek parçalar tek gövdedir, yapraklar kopuk değildir', () => {
    for (const t of ['zigzagSpring', 'flexureStage', 'flexureHinge']) expect(make(t).decompose().length).toBe(1);
    for (const p of [{ n: 1 }, { n: 8, t: 2, g: 5, w: 50 }]) expect(make('zigzagSpring', p).decompose().length).toBe(1);
  });
});
