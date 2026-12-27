import { describe, it, expect } from 'vitest';
import { kutu, kareler, karele, sigdir, rotateShape } from '../src/eskizsekil.js';
const dik = { tur: 'dortgen', a: [0, 0], b: [40, 20] }, daire = { tur: 'daire', m: [0, 0], r: 10 }, kanal = { tur: 'kanal', a: [0, 0], b: [30, 0], r: 5 }, uc = { tur: 'cokgen', n: [[0, 0], [30, 0], [0, 20]] };
describe('eskiz şekli boyutlandırma', () => {
  it('kutu ve kareler', () => { expect(kutu(kanal)).toEqual([-5, -5, 35, 5]); expect(kareler(dik)).toHaveLength(8); expect(kareler({ tur: 'cokgen', acik: true, n: [[0, 0], [30, 0]] }).map(k => k[0])).toEqual(['-1,0', '1,0']); });
  it('köşe çekilince karşı köşe durur', () => { expect(kutu(karele(dik, '1,1', [55.5, 32.25]))).toEqual([0, 0, 55.5, 32.25]); expect(kutu(karele(dik, '-1,0', [10, 99]))).toEqual([10, 0, 40, 20]); });
  it('ters çekilen kare kutuyu çevirmez', () => { const k = kutu(karele(dik, '1,0', [-50, 0])); expect(k[2] - k[0]).toBeCloseTo(.1); });
  it('daire yuvarlak kalır, karşı kenar durur', () => { const d = karele(daire, '1,0', [20, 3]); expect(d.r).toBe(15); expect(d.m).toEqual([5, 0]); const e = karele(daire, '-1,-1', [-30, -12]); expect(kutu(e)[2]).toBeCloseTo(10); expect(kutu(e)[3]).toBeCloseTo(10); expect(e.r).toBe(20); });
  it('kanal boyu ve genişliği', () => { expect(karele(kanal, 'ub', [45, 7])).toMatchObject({ a: [0, 0], b: [40, 0], r: 5 }); expect(karele(kanal, 'ua', [-25, 0])).toMatchObject({ a: [-20, 0], b: [30, 0] }); expect(karele(kanal, 'ug', [15, 8.5]).r).toBe(8.5); });
  it('çokgen ölçeklenir, yay kavisi korunur', () => { const s = { tur: 'cokgen', n: [[0, 0, .4], [10, 0], [10, 10]] }, e = kutu(s), y = sigdir(s, e, [e[0], e[1], e[0] + 2 * (e[2] - e[0]), e[3]]); expect(y.n[0][2]).toBe(.4); expect(y.n[1][0] - y.n[0][0]).toBeCloseTo(20); });
  it('döndürme: çeyrek turda dikdörtgen kalır, arada köşe kavisiyle çizgiye döner', () => { const y = { ...dik, yr: 3, delik: true }; expect(rotateShape(y, 90)).toMatchObject({ tur: 'dortgen', yr: 3 }); const q = rotateShape(y, 30); expect(q).toMatchObject({ tur: 'cokgen', delik: true }); expect(q.n).toHaveLength(8); const g = rotateShape(q, -30), k = kutu(g); [0, 0, 40, 20].forEach((v, i) => expect(k[i]).toBeCloseTo(v, 1)); });
  it('üçgenin girdisi değişmez', () => { const o = JSON.stringify(uc); karele(uc, '1,1', [60, 60]); rotateShape(uc, 45); expect(JSON.stringify(uc)).toBe(o); });
});
describe('küsuratlı yuvarlatma ve pah', async () => {
  const Module = (await import('manifold-3d')).default, { cekirdekKur } = await import('../src/cekirdek.js'), w = await Module(); w.setup(); const K = cekirdekKur(w);
  for (const [t, f] of [['yuvarla', r => 1 - Math.PI / 4], ['pah', () => .5]]) it.each([.1, .3, .75, 1.25, 2.4])(`${t} %s mm`, r => { const d = { tur: 'kutu', p: { x: 40, y: 30, z: 20, r: 0 }, kon: [0, 0, 0], don: [0, 0, 0] }, a = K.tek(d, []), b = K.tek({ ...d, isl: [{ t, r, k: [[1, 1, .5]] }] }, []); expect(K.olcu(a.m).hacim - K.olcu(b.m).hacim).toBeCloseTo(f(r) * r * r * 20, r > 1 ? 0 : 1); });
});
