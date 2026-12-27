import { describe, it, expect } from 'vitest';
import { box, squares, squareUp, fitInto, rotateShape } from '../src/sketch/shapeMath.js';
const upright = { type: 'rect', a: [0, 0], b: [40, 20] },
  circle = { type: 'circle', m: [0, 0], r: 10 },
  slot = { type: 'slot', a: [0, 0], b: [30, 0], r: 5 },
  end = {
    type: 'polygon',
    n: [
      [0, 0],
      [30, 0],
      [0, 20],
    ],
  };
describe('eskiz şekli boyutlandırma', () => {
  it('kutu ve kareler', () => {
    expect(box(slot)).toEqual([-5, -5, 35, 5]);
    expect(squares(upright)).toHaveLength(8);
    expect(
      squares({
        type: 'polygon',
        isOpen: true,
        n: [
          [0, 0],
          [30, 0],
        ],
      }).map(k => k[0]),
    ).toEqual(['-1,0', '1,0']);
  });
  it('köşe çekilince karşı köşe durur', () => {
    expect(box(squareUp(upright, '1,1', [55.5, 32.25]))).toEqual([0, 0, 55.5, 32.25]);
    expect(box(squareUp(upright, '-1,0', [10, 99]))).toEqual([10, 0, 40, 20]);
  });
  it('ters çekilen kare kutuyu çevirmez', () => {
    const k = box(squareUp(upright, '1,0', [-50, 0]));
    expect(k[2] - k[0]).toBeCloseTo(0.1);
  });
  it('daire yuvarlak kalır, karşı kenar durur', () => {
    const d = squareUp(circle, '1,0', [20, 3]);
    expect(d.r).toBe(15);
    expect(d.m).toEqual([5, 0]);
    const e = squareUp(circle, '-1,-1', [-30, -12]);
    expect(box(e)[2]).toBeCloseTo(10);
    expect(box(e)[3]).toBeCloseTo(10);
    expect(e.r).toBe(20);
  });
  it('kanal boyu ve genişliği', () => {
    expect(squareUp(slot, 'ub', [45, 7])).toMatchObject({ a: [0, 0], b: [40, 0], r: 5 });
    expect(squareUp(slot, 'ua', [-25, 0])).toMatchObject({ a: [-20, 0], b: [30, 0] });
    expect(squareUp(slot, 'ug', [15, 8.5]).r).toBe(8.5);
  });
  it('çokgen ölçeklenir, yay kavisi korunur', () => {
    const s = {
        type: 'polygon',
        n: [
          [0, 0, 0.4],
          [10, 0],
          [10, 10],
        ],
      },
      e = box(s),
      y = fitInto(s, e, [e[0], e[1], e[0] + 2 * (e[2] - e[0]), e[3]]);
    expect(y.n[0][2]).toBe(0.4);
    expect(y.n[1][0] - y.n[0][0]).toBeCloseTo(20);
  });
  it('döndürme: çeyrek turda dikdörtgen kalır, arada köşe kavisiyle çizgiye döner', () => {
    const y = { ...upright, yr: 3, hole: true };
    expect(rotateShape(y, 90)).toMatchObject({ type: 'rect', yr: 3 });
    const q = rotateShape(y, 30);
    expect(q).toMatchObject({ type: 'polygon', hole: true });
    expect(q.n).toHaveLength(8);
    const g = rotateShape(q, -30),
      k = box(g);
    [0, 0, 40, 20].forEach((v, i) => expect(k[i]).toBeCloseTo(v, 1));
  });
  it('üçgenin girdisi değişmez', () => {
    const o = JSON.stringify(end);
    squareUp(end, '1,1', [60, 60]);
    rotateShape(end, 45);
    expect(JSON.stringify(end)).toBe(o);
  });
});
describe('küsuratlı yuvarlatma ve pah', async () => {
  const Module = (await import('manifold-3d')).default,
    { createKernel } = await import('../src/kernel/manifold.js'),
    w = await Module();
  w.setup();
  const K = createKernel(w);
  for (const [t, f] of [
    ['fillet', r => 1 - Math.PI / 4],
    ['chamfer', () => 0.5],
  ])
    it.each([0.1, 0.3, 0.75, 1.25, 2.4])(`${t} %s mm`, r => {
      const d = { type: 'box', p: { x: 40, y: 30, z: 20, r: 0 }, position: [0, 0, 0], rotation: [0, 0, 0] },
        a = K.single(d, []),
        b = K.single({ ...d, features: [{ t, r, k: [[1, 1, 0.5]] }] }, []);
      expect(K.size(a.m).volumeOf - K.size(b.m).volumeOf).toBeCloseTo(f(r) * r * r * 20, r > 1 ? 0 : 1);
    });
});
