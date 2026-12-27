import { describe, it, expect } from 'vitest';
import { topoloji } from '../src/topoloji.js';
import { yerler, iliski, enKisa, duzMu } from '../src/olcum.js';
import { agAl } from '../src/islem.js';
import Module from 'manifold-3d';
const w = await Module(); w.setup(); const { Manifold: M } = w, ag = m => agAl(m);
describe('ölçme', () => {
  it('kutunun köşe, kenar ve orta noktaları', () => { const y = yerler(topoloji(ag(M.cube([20, 10, 5])))); expect([y.kose.length, y.kenar.length, y.orta.length, y.merkez.length]).toEqual([8, 12, 12, 0]); expect(y.kenar.map(k => Math.round(k.uz)).sort((a, b) => a - b).join()).toBe('5,5,5,5,10,10,10,10,20,20,20,20'); });
  it('delikli plakada iki merkez ve doğru çap', () => { const y = yerler(topoloji(ag(M.cube([20, 20, 5], true).subtract(M.cylinder(10, 4, 4, 64, true).translate([3, 0, 0]))))); expect(y.merkez.length).toBe(2); for (const m of y.merkez) { expect(m.r).toBeCloseTo(4, 2); expect(m.p[0]).toBeCloseTo(3, 3); } });
  it('düz yüzü kavisli yüzden ayırır', () => { const T = topoloji(ag(M.cylinder(10, 5, 5, 64))); expect(duzMu(T, [0, 0, 10], [0, 0, 1])).toBe(true); expect(duzMu(T, [5, 0, 5], [1, 0, 0])).toBe(false); });
  it('paralel yüzlerde dik uzaklık, eğik yüzlerde açı', () => { const a = { tur: 'yuz', p: [0, 0, 0], n: [0, 0, 1] }; expect(iliski(a, { tur: 'yuz', p: [30, 0, 12], n: [0, 0, -1] }).dik).toBeCloseTo(12); expect(iliski(a, { tur: 'yuz', p: [1, 1, 1], n: [0, Math.SQRT1_2, Math.SQRT1_2] }).aci).toBeCloseTo(45); expect(iliski({ tur: 'kose', p: [0, 0, 3] }, { tur: 'tabla', p: [4, 0, 0], n: [0, 0, 1] })).toMatchObject({ uzak: 5, dik: 3 }); });
  it('iki gövdenin en kısa aralığı', () => {
    const k = M.cube([10, 10, 10], true), r = enKisa(ag(k), ag(k.translate([13, 2, 0]))); expect(r.uzak).toBeCloseTo(3); expect(r.b[0] - r.a[0]).toBeCloseTo(3);
    expect(enKisa(ag(k), ag(k.translate([13, 14, 0]))).uzak).toBeCloseTo(5); expect(enKisa(ag(k), ag(k.translate([4, 4, 4]))).uzak).toBe(0); expect(enKisa(ag(k), ag(M.cube([30, 2, 2], true))).uzak).toBe(0);
    const t = performance.now(), s = enKisa(ag(M.sphere(10, 128)), ag(M.sphere(5, 128).translate([20, 7, 3]))); expect(s.uzak).toBeCloseTo(Math.hypot(20, 7, 3) - 15, 1); expect(performance.now() - t).toBeLessThan(1500);
    const y = M.cube([20, 20, 5], true).subtract(M.cylinder(10, 5, 5, 96, true)); expect(enKisa(ag(y), ag(M.cylinder(20, 4.7, 4.7, 96, true))).uzak).toBeCloseTo(.3, 1);
  });
  it('Manifold’un kendi aralık hesabıyla aynı sonucu verir', () => { for (let i = 1; i < 7; i++) { const a = M.cylinder(12, 5, 2, 40).rotate([i * 31, i * 17, 0]), b = M.cube([8, 3, 14], true).rotate([0, i * 23, i * 41]).translate([16, i * 2, 5]); expect(enKisa(ag(a), ag(b)).uzak).toBeCloseTo(a.minGap(b, 60), 3); } });
});
