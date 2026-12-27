import { describe, it, expect } from 'vitest';
import { topology } from '../src/kernel/topology.js';
import { places, relation, shortest, isFlat } from '../src/measurement/engine.js';
import { getMesh } from '../src/kernel/operations.js';
import Module from 'manifold-3d';
const w = await Module();
w.setup();
const { Manifold: M } = w,
  mesh = m => getMesh(m);
describe('ölçme', () => {
  it('kutunun köşe, kenar ve orta noktaları', () => {
    const y = places(topology(mesh(M.cube([20, 10, 5]))));
    expect([y.cornerRadius.length, y.edge.length, y.middle.length, y.centre.length]).toEqual([8, 12, 12, 0]);
    expect(
      y.edge
        .map(k => Math.round(k.long))
        .sort((a, b) => a - b)
        .join(),
    ).toBe('5,5,5,5,10,10,10,10,20,20,20,20');
  });
  it('delikli plakada iki merkez ve doğru çap', () => {
    const y = places(
      topology(mesh(M.cube([20, 20, 5], true).subtract(M.cylinder(10, 4, 4, 64, true).translate([3, 0, 0])))),
    );
    expect(y.centre.length).toBe(2);
    for (const m of y.centre) {
      expect(m.r).toBeCloseTo(4, 2);
      expect(m.p[0]).toBeCloseTo(3, 3);
    }
  });
  it('düz yüzü kavisli yüzden ayırır', () => {
    const T = topology(mesh(M.cylinder(10, 5, 5, 64)));
    expect(isFlat(T, [0, 0, 10], [0, 0, 1])).toBe(true);
    expect(isFlat(T, [5, 0, 5], [1, 0, 0])).toBe(false);
  });
  it('paralel yüzlerde dik uzaklık, eğik yüzlerde açı', () => {
    const a = { type: 'face', p: [0, 0, 0], n: [0, 0, 1] };
    expect(relation(a, { type: 'face', p: [30, 0, 12], n: [0, 0, -1] }).upright).toBeCloseTo(12);
    expect(relation(a, { type: 'face', p: [1, 1, 1], n: [0, Math.SQRT1_2, Math.SQRT1_2] }).angle).toBeCloseTo(45);
    expect(
      relation({ type: 'cornerRadius', p: [0, 0, 3] }, { type: 'plate', p: [4, 0, 0], n: [0, 0, 1] }),
    ).toMatchObject({ far: 5, upright: 3 });
  });
  it('iki gövdenin en kısa aralığı', () => {
    const k = M.cube([10, 10, 10], true),
      r = shortest(mesh(k), mesh(k.translate([13, 2, 0])));
    expect(r.far).toBeCloseTo(3);
    expect(r.b[0] - r.a[0]).toBeCloseTo(3);
    expect(shortest(mesh(k), mesh(k.translate([13, 14, 0]))).far).toBeCloseTo(5);
    expect(shortest(mesh(k), mesh(k.translate([4, 4, 4]))).far).toBe(0);
    expect(shortest(mesh(k), mesh(M.cube([30, 2, 2], true))).far).toBe(0);
    const t = performance.now(),
      s = shortest(mesh(M.sphere(10, 128)), mesh(M.sphere(5, 128).translate([20, 7, 3])));
    expect(s.far).toBeCloseTo(Math.hypot(20, 7, 3) - 15, 1);
    expect(performance.now() - t).toBeLessThan(1500);
    const y = M.cube([20, 20, 5], true).subtract(M.cylinder(10, 5, 5, 96, true));
    expect(shortest(mesh(y), mesh(M.cylinder(20, 4.7, 4.7, 96, true))).far).toBeCloseTo(0.3, 1);
  });
  it('Manifold’un kendi aralık hesabıyla aynı sonucu verir', () => {
    for (let i = 1; i < 7; i++) {
      const a = M.cylinder(12, 5, 2, 40).rotate([i * 31, i * 17, 0]),
        b = M.cube([8, 3, 14], true)
          .rotate([0, i * 23, i * 41])
          .translate([16, i * 2, 5]);
      expect(shortest(mesh(a), mesh(b)).far).toBeCloseTo(a.minGap(b, 60), 3);
    }
  });
});
