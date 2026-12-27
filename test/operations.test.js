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
  },
  volume = d => K.size(single(d)).volumeOf;
const box = { type: 'box', p: { x: 40, y: 30, z: 20, r: 0 } },
  top = [
    [0.5, 0, 1],
    [1, 0.5, 1],
    [0.5, 1, 1],
    [0, 0.5, 1],
  ];
describe('işlemler', () => {
  it('tek kenar pah: 2 mm', () =>
    expect(volume({ ...box, features: [{ t: 'chamfer', r: 2, k: [top[0]] }] })).toBeCloseTo(24000 - 2 * 40, 0));
  it('tek kenar yuvarlatma: 3 mm', () =>
    expect(
      Math.abs(
        volume({ ...box, features: [{ t: 'fillet', r: 3, k: [top[0]] }] }) - (24000 - (9 - (Math.PI * 9) / 4) * 40),
      ),
    ).toBeLessThan(6));
  it('üst dört kenar', () => {
    const m = single({ ...box, features: [{ t: 'fillet', r: 3, k: top }] });
    expect(m.genus()).toBe(0);
    expect(m.decompose().length).toBe(1);
    expect(K.size(m).dimension.map(v => Math.round(v * 100) / 100)).toEqual([40, 30, 20]);
  });
  it('silindirin üst dairesi tek kenar', () => {
    const m = single({ type: 'cylinder', p: { d: 30, z: 20 }, features: [{ t: 'fillet', r: 4, k: [[1, 0.5, 1]] }] }),
      v = Math.PI * 225 * 20 - (16 - 4 * Math.PI) * 2 * Math.PI * (15 - 0.2234 * 4);
    expect(Math.abs(K.size(m).volumeOf - v)).toBeLessThan(60);
    expect(m.genus()).toBe(0);
  });
  it('yuvarlak köşeli kutunun üst çevresi tek zincir', () => {
    const m = single({
        type: 'box',
        p: { x: 40, y: 30, z: 20, r: 6 },
        features: [{ t: 'chamfer', r: 1.5, k: [[0.5, 0, 1]] }],
      }),
      s = K.size(m);
    expect(m.slice(19.999).area()).toBeLessThan(37.2 * 27.2);
    expect(s.volumeOf).toBeGreaterThan(20000);
    expect(m.genus()).toBe(0);
  });
  it('köşe kavisinden büyük ölçü yüzü katlamaz', () => {
    const layer = (m, z0) => {
      const g = m.getMesh(),
        n = g.numProp,
        v = g.vertProperties;
      let t = 0;
      for (let i = 0; i < g.triVerts.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map(j => {
            const q = g.triVerts[i + j] * n;
            return [v[q], v[q + 1], v[q + 2]];
          }),
          nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (nz < -1e-3 && Math.max(a[2], b[2], c[2]) > z0 + 0.01) t -= nz / 2;
      }
      return t;
    };
    for (const kind of ['fillet', 'chamfer'])
      for (const r of [2, 2.5, 5, 9, 12]) {
        const m = single({
            type: 'box',
            p: { x: 60, y: 66, z: 20, r: 2 },
            features: [{ t: kind, r, k: [[0.5, 0, 1]] }],
          }),
          not = kind + ' ' + r;
        expect(layer(m, 0), not).toBeLessThan(0.02);
        expect(m.genus()).toBe(0);
        expect(
          K.size(m).dimension.map(q => +q.toFixed(2)),
          not,
        ).toEqual([60, 66, 20]);
        for (const h of [0.25, 0.5, 0.75]) {
          const d = kind === 'chamfer' ? r * (1 - h) : r - Math.sqrt(r * r - (r - r * h) ** 2),
            expected = (60 - 2 * d) * (66 - 2 * d) - (4 - Math.PI) * Math.max(0, 2 - d) ** 2;
          expect(Math.abs(m.slice(20 - r * h).area() - expected) / expected, not + ' derinlik ' + h).toBeLessThan(
            0.004,
          );
        }
      }
    expect(
      raiseError({
        type: 'box',
        p: { x: 60, y: 66, z: 40, r: 2 },
        features: [{ t: 'fillet', r: 31, k: [[0.5, 0, 1]] }],
      }),
    ).toMatch(/sığmıyor/);
    const bottom = single({
      type: 'box',
      p: { x: 60, y: 66, z: 20, r: 2 },
      features: [
        {
          t: 'fillet',
          r: 5,
          k: [
            [0.5, 0, 1],
            [0.5, 0, 0],
          ],
        },
      ],
    });
    expect(bottom.slice(0.01).area()).toBeLessThan(51.5 * 57.5);
    expect(layer(bottom, 5)).toBeLessThan(0.02);
  });
  it('içbükey kenar dolar', () => {
    const L = { type: 'lProfile', p: { x: 30, y: 20, z: 30, t: 4 } };
    expect(volume({ ...L, features: [{ t: 'fillet', r: 5, k: [[4 / 30, 0.5, 4 / 30]] }] }) - volume(L)).toBeCloseTo(
      (25 - (Math.PI * 25) / 4) * 20,
      -1,
    );
  });
  it('yüz çekme: büyütür, küçültür', () => {
    const y = [
      [
        [0.5, 0.5, 1],
        [0, 0, 1],
      ],
    ];
    expect(volume({ ...box, features: [{ t: 'pull', m: 5, y }] })).toBeCloseTo(30000, 0);
    expect(volume({ ...box, features: [{ t: 'pull', m: -5, y }] })).toBeCloseTo(18000, 0);
  });
  it('delikli yüz çekilince delik korunur', () => {
    const g = {
      type: 'group',
      children: [box, { type: 'cylinder', operation: 'hole', p: { d: 10, z: 40 }, position: [0, 0, -5] }],
      features: [
        {
          t: 'pull',
          m: 6,
          y: [
            [
              [0.05, 0.5, 1],
              [0, 0, 1],
            ],
          ],
        },
      ],
    };
    const m = single(g);
    expect(m.genus()).toBe(1);
    expect(K.size(m).dimension[2]).toBeCloseTo(26, 2);
  });
  it('kabuk: üstü açık kutu', () => {
    const m = single({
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
      ],
    });
    expect(K.size(m).volumeOf).toBeCloseTo(24000 - 36 * 26 * 18, 0);
    expect(m.genus()).toBe(0);
  });
  it('kabuk: kapalı boşluk', () =>
    expect(volume({ ...box, features: [{ t: 'shell', wall: 2 }] })).toBeCloseTo(24000 - 36 * 26 * 16, 0));
  it('kabuk: dışbükey olmayan L gövde', () => {
    const e = {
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
        ...e,
        features: [
          {
            t: 'shell',
            wall: 2,
            y: [
              [
                [0.1, 0.1, 1],
                [0, 0, 1],
              ],
            ],
          },
        ],
      });
    expect(K.size(m).volumeOf).toBeLessThan(975 * 20 - 500 * 18);
    expect(m.genus()).toBe(0);
  });
  it('kesme: iki yarı, toplam hacim aynı', () => {
    const a = { t: 'cut', e: 0, o: 30 };
    expect(volume({ ...box, features: [a] })).toBeCloseTo(24000 * 0.3, 0);
    expect(volume({ ...box, features: [{ ...a, top: true }] })).toBeCloseTo(24000 * 0.7, 0);
  });
  it('pimli kesme: iki yarıda delikler karşılıklı', () => {
    const a = single({ ...box, features: [{ t: 'cut', e: 0, o: 50, dowelPin: 4 }] }),
      b = single({ ...box, features: [{ t: 'cut', e: 0, o: 50, dowelPin: 4, top: true }] });
    const place = m => (m.slice ? K.size(m).volumeOf : 0);
    expect(place(a)).toBeCloseTo(place(b), 0);
    expect(place(a)).toBeLessThan(11900);
  });
  it('parça büyüyünce işlem kenarda kalır', () => {
    const m = single({
      ...box,
      p: { x: 80, y: 30, z: 20, r: 0 },
      features: [{ t: 'chamfer', r: 2, k: [[1, 0.5, 1]] }],
    });
    expect(K.size(m).volumeOf).toBeCloseTo(48000 - 2 * 30, 0);
  });
  // Kapalı katı olması yetmez: bu işler eskiden hata vermeden bozuk katı üretiyordu
  const raiseError = d => K.build([{ id: 1, ...d }]).result[0].fail,
    every = [...top, ...top.map(([x, y]) => [x, y, 0]), [0, 0, 0.5], [1, 0, 0.5], [1, 1, 0.5], [0, 1, 0.5]];
  it('ince levhaya sığmayan yarıçap hata verir', () =>
    expect(
      raiseError({ type: 'box', p: { x: 40, y: 30, z: 2, r: 0 }, features: [{ t: 'fillet', r: 4, k: [[0.5, 0, 1]] }] }),
    ).toMatch(/sığmıyor/));
  it('karşılıklı yuvarlatmalar üst üste binerse hata verir, tam değerse vermez', () => {
    const viewCube = r => ({ type: 'box', p: { x: 10, y: 10, z: 10, r: 0 }, features: [{ t: 'fillet', r, k: every }] });
    expect(raiseError(viewCube(6))).toMatch(/sığmıyor/);
    for (const r of [4.9, 5]) expect(raiseError(viewCube(r))).toBeUndefined();
    expect(raiseError(viewCube(5.05))).toMatch(/sığmıyor/);
  });
  it('karşılıklı pahlar tam sınırda geçer, azıcık aşınca hata verir', () => {
    const p = r => ({
      type: 'box',
      p: { x: 40, y: 10, z: 10, r: 0 },
      features: [
        {
          t: 'chamfer',
          r,
          k: [
            [0.5, 0, 1],
            [0.5, 1, 1],
          ],
        },
      ],
    });
    expect(raiseError(p(5))).toBeUndefined();
    expect(raiseError(p(5.05))).toMatch(/sığmıyor/);
  });
  it('çok ince parçada küçük pah çalışır', () => {
    const m = single({
      type: 'box',
      p: { x: 40, y: 0.05, z: 10, r: 0 },
      features: [{ t: 'chamfer', r: 0.02, k: [[0.5, 0, 1]] }],
    });
    expect(K.size(m).volumeOf).toBeCloseTo(19.992, 3);
  });
  it('çapraz silindir birleşimi: bozuk katı yerine anlaşılır hata', () => {
    const c = hole => ({
      type: 'group',
      children: [
        { type: 'cylinder', p: { d: 24, z: 40 } },
        {
          type: 'cylinder',
          p: { d: 16, z: hole ? 60 : 30 },
          rotation: [0, 90, 0],
          position: [hole ? -30 : 0, 0, 20],
          ...(hole ? { operation: 'hole' } : {}),
        },
      ],
    });
    for (const hole of [false, true]) {
      const h = single(c(hole)).boundingBox(),
        p = [Math.sqrt(80), 8, 20],
        k = p.map((v, i) => (v - h.min[i]) / (h.max[i] - h.min[i]));
      expect(raiseError({ ...c(hole), features: [{ t: 'fillet', r: 2, k: [k] }] })).toMatch(/temiz bir sonuç/);
    }
  });
  it('silindir dibi, delik ağzı ve sivri kenar yuvarlanmaya devam eder', () => {
    const sheet = { type: 'box', p: { x: 40, y: 40, z: 5, r: 0 } },
      dip = single({
        type: 'group',
        children: [sheet, { type: 'cylinder', p: { d: 20, z: 20 } }],
        features: [{ t: 'fillet', r: 3, k: [[0.75, 0.5, 0.25]] }],
      });
    expect(K.size(dip).volumeOf).toBeCloseTo(12841.9, -1);
    expect(dip.genus()).toBe(0);
    const port = single({
      type: 'group',
      children: [sheet, { type: 'cylinder', operation: 'hole', p: { d: 12, z: 20 }, position: [0, 0, -5] }],
      features: [{ t: 'fillet', r: 2, k: [[0.65, 0.5, 1]] }],
    });
    expect(port.genus()).toBe(1);
    const wedge = { type: 'wedge', p: { x: 30, y: 20, z: 15 } },
      end = single({ ...wedge, features: [{ t: 'fillet', r: 1, k: [[1, 0.5, 0]] }] });
    expect(K.size(end).dimension[0]).toBeLessThan(29.5);
    expect(end.genus()).toBe(0);
  });
  it('sığmayan yarıçap hata verir ya da kapalı kalır', () => {
    const r = K.build([
      { id: 1, type: 'box', p: { x: 10, y: 10, z: 10, r: 0 }, features: [{ t: 'fillet', r: 0, k: [[0.5, 0, 1]] }] },
    ]).result[0];
    expect(r.fail).toMatch(/büyük/);
  });
});
