import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
let K;
beforeAll(async () => {
  const w = await Module();
  w.setup();
  K = createKernel(w);
});
const single = d => {
  const r = K.build([{ id: 1, ...d }]).result[0];
  if (r.fail) throw new Error(r.fail);
  return r.m;
};
const box = { type: 'box', p: { x: 40, y: 30, z: 20, r: 0 } },
  front = [
    [0.5, 0, 0.5],
    [0, -1, 0],
  ],
  arcSweep = [
    [0.5, 1, 0.5],
    [0, 1, 0],
  ],
  right = [
    [1, 0.5, 0.5],
    [1, 0, 0],
  ],
  left = [
    [0, 0.5, 0.5],
    [-1, 0, 0],
  ],
  t = a => Math.tan((a * Math.PI) / 180);
describe('yüz eğimi', () => {
  it('tek yüz: taban yerinde, üst içeri gelir', () => {
    const m = single({ ...box, features: [{ t: 'taper', a: 10, y: [front] }] }),
      d = 20 * t(10);
    expect(m.volume()).toBeCloseTo(24000 - (40 * 20 * d) / 2, 1);
    expect(m.slice(0.001).area()).toBeCloseTo(1200, 0);
    expect(m.slice(19.999).area()).toBeCloseTo(40 * (30 - d), 0);
  });
  it('üst sabitken alt içeri gelir', () => {
    const m = single({ ...box, features: [{ t: 'taper', a: 10, y: [front], top: true }] });
    expect(m.slice(19.999).area()).toBeCloseTo(1200, 0);
    expect(m.slice(0.001).area()).toBeCloseTo(40 * (30 - 20 * t(10)), 0);
  });
  it('dört yüz birden kesik piramit', () => {
    const m = single({ ...box, features: [{ t: 'taper', a: 5, y: [front, arcSweep, right, left] }] }),
      d = 2 * 20 * t(5),
      A = (40 - d) * (30 - d);
    expect(m.volume()).toBeCloseTo((20 / 6) * (1200 + A + 4 * (40 - d / 2) * (30 - d / 2)), 1);
    expect(m.genus()).toBe(0);
  });
  it('altıgenin köşelerinde kıymık kalmaz', () => {
    const p = { type: 'prism', p: { d: 40, z: 20, n: 6 } },
      m0 = single(p),
      T = K.mesh(m0),
      y = [];
    for (let i = 0; i < T.u.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map(j => T.v.slice(T.u[i + j] * 3, T.u[i + j] * 3 + 3)),
        e = b.map((v, q) => v - a[q]),
        f = c.map((v, q) => v - a[q]),
        n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
        L = Math.hypot(...n);
      if (Math.abs(n[2] / L) > 0.5 || y.some(q => q[1].every((v, j) => Math.abs(v - n[j] / L) < 0.01))) continue;
      const o = K.size(m0);
      y.push([[0, 1, 2].map(j => ((a[j] + b[j] + c[j]) / 3 - o.box.min[j]) / o.dimension[j]), n.map(v => v / L)]);
    }
    expect(y.length).toBe(6);
    const m = single({ ...p, features: [{ t: 'taper', a: 15, y }] }),
      r = Math.sqrt(m0.slice(1).area() / (2 * Math.sqrt(3))),
      q = r - 20 * t(15);
    expect(m.slice(19.999).area()).toBeCloseTo(2 * Math.sqrt(3) * q * q, 0);
    expect(m.volume()).toBeCloseTo(((2 * Math.sqrt(3) * 20) / 3) * (r * r + q * q + r * q), -1);
  });
  it('iç köşede komşu kola girmez', () => {
    const l = {
        type: 'sketch',
        sketch: {
          shapes: [
            {
              type: 'polygon',
              n: [
                [0, 0],
                [40, 0],
                [40, 15],
                [15, 15],
                [15, 40],
                [0, 40],
              ],
            },
          ],
        },
        p: { h: 20 },
      },
      m = single({
        ...l,
        features: [
          {
            t: 'taper',
            a: 10,
            y: [
              [
                [0.7, 0.375, 0.5],
                [0, 1, 0],
              ],
            ],
          },
        ],
      });
    expect(m.volume()).toBeCloseTo((40 * 15 + 15 * 25) * 20 - (25 * 20 * 20 * t(10)) / 2, 0);
  });
  it('aynı düzlemdeki öteki yüz ellenmez', () => {
    const g = {
        type: 'group',
        children: [
          { id: 2, type: 'box', p: { x: 40, y: 10, z: 4, r: 0 }, position: [0, 5, 0] },
          { id: 3, type: 'box', p: { x: 10, y: 10, z: 20, r: 0 }, position: [-8, 0, 0] },
          { id: 4, type: 'box', p: { x: 10, y: 10, z: 20, r: 0 }, position: [8, 0, 0] },
        ],
      },
      m0 = single(g).volume(),
      m = single({
        ...g,
        features: [
          {
            t: 'taper',
            a: 10,
            y: [
              [
                [12 / 40, 0, 0.5],
                [0, -1, 0],
              ],
            ],
          },
        ],
      });
    expect(m0 - m.volume()).toBeCloseTo((10 * 20 * 20 * t(10)) / 2, 0);
  });
  it('üst yüze, eğri yüzeye ve aşırı açıya hata verir', () => {
    expect(() =>
      single({
        ...box,
        features: [
          {
            t: 'taper',
            a: 10,
            y: [
              [
                [0.5, 0.5, 1],
                [0, 0, 1],
              ],
            ],
          },
        ],
      }),
    ).toThrow(/yan yüz/);
    expect(() => single({ ...box, features: [{ t: 'taper', a: 70, y: [front] }] })).toThrow(/60/);
    expect(() =>
      single({
        type: 'cylinder',
        p: { d: 30, z: 20 },
        features: [
          {
            t: 'taper',
            a: 10,
            y: [
              [
                [0.5, 0, 0.5],
                [0, -1, 0],
              ],
            ],
          },
        ],
      }),
    ).toThrow(/[Ee]ğri/);
  });
});
it('karşı duvarı geçen açı reddedilir', () => {
  const e = (a, y, extra) => () => single({ ...box, features: [{ t: 'taper', a, y, ...extra }] });
  expect(e(60, [front])).toThrow('karşı duvarı');
  expect(e(60, [front], { top: true })).toThrow('karşı duvarı');
  expect(e(50, [front])).not.toThrow();
  expect(e(40, [front, arcSweep])).toThrow('kısalıyor');
});
it('ince duvarlı kutunun dış yüzü duvarı delmez', () => {
  const k = {
    ...box,
    features: [
      {
        t: 'shell',
        wall: 2,
        y: [
          [
            [0.5, 0.5, 1],
            [0, 0, 1],
          ],
        ],
      },
      { t: 'taper', a: 15, y: [front] },
    ],
  };
  expect(() => single(k)).toThrow('karşı duvarı');
  k.features[1].a = 3;
  expect(() => single(k)).not.toThrow();
});
