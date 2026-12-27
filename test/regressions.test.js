import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { zipSync, strToU8 } from 'fflate';
import { createKernel } from '../src/kernel/manifold.js';
import { resizePart } from '../src/core/dimensions.js';
import { ungroup } from '../src/core/tree.js';
import { readThreeMf, sitAll } from '../src/io/import.js';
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
  len = d => K.size(single(d)).dimension,
  difference = (a, b) => a.subtract(b).volume() + b.subtract(a).volume(),
  box = { type: 'box', p: { x: 40, y: 30, z: 20, r: 0 } };
describe('Codex 2. inceleme', () => {
  it('ölçekli parçada işlem gerçek milimetre', () => {
    expect(
      len({
        ...box,
        scale: 2,
        features: [
          {
            t: 'pull',
            m: 5,
            y: [
              [
                [0.5, 0.5, 1],
                [0, 0, 1],
              ],
            ],
          },
        ],
      })[2],
    ).toBeCloseTo(45, 2);
    const v = K.size(
      single({ ...box, scale: [2, 1, 1], features: [{ t: 'chamfer', r: 2, k: [[1, 0.5, 1]] }] }),
    ).volumeOf;
    expect(v).toBeCloseTo(48000 - 60, 0);
  });
  it('matrisli parça doğru eksende boyutlanır', () => {
    const c = ungroup(
      {
        type: 'group',
        scale: [2, 1, 1],
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        children: [{ ...box, id: 1, rotation: [0, 0, 90], position: [0, 0, 0] }],
      },
      {},
    )[0];
    expect(c.mat).toBeTruthy();
    const b0 = len(c),
      d = resizePart(K, [], {}, c, [70, null, null]),
      b = len(d);
    expect(b[0]).toBeCloseTo(70, 1);
    expect(b[1]).toBeCloseTo(b0[1], 2);
  });
  it('işlemli çocuk, ölçekli gruptan çıkınca şekli aynı', () => {
    const g = {
      type: 'group',
      scale: [1.5, 1, 2],
      position: [3, 4, 5],
      rotation: [0, 0, 30],
      children: [{ ...box, id: 'a', position: [5, 0, 0], features: [{ t: 'fillet', r: 4, k: [[0.5, 0, 1]] }] }],
    };
    expect(difference(single(g), single({ type: 'group', children: ungroup(g, {}) }))).toBeLessThan(0.5);
  });
  it('kaybolan kenar başka kenara atlamaz', () => {
    const L = {
      type: 'lProfile',
      p: { x: 60, y: 20, z: 60, t: 4 },
      features: [{ t: 'chamfer', r: 1, k: [[0.5, 0.5, 0.5]] }],
    };
    expect(() => single(L)).toThrow(/artık yok/);
  });
  it('3MF: birim, yerleşim, bileşen', () => {
    const viewCube =
      '<mesh><vertices>' +
      [
        [0, 0, 0],
        [1, 0, 0],
        [1, 1, 0],
        [0, 1, 0],
        [0, 0, 1],
        [1, 0, 1],
        [1, 1, 1],
        [0, 1, 1],
      ]
        .map(p => `<vertex x="${p[0]}" y="${p[1]}" z="${p[2]}"/>`)
        .join('') +
      '</vertices><triangles>' +
      [
        [0, 2, 1],
        [0, 3, 2],
        [4, 5, 6],
        [4, 6, 7],
        [0, 1, 5],
        [0, 5, 4],
        [1, 2, 6],
        [1, 6, 5],
        [2, 3, 7],
        [2, 7, 6],
        [3, 0, 4],
        [3, 4, 7],
      ]
        .map(t => `<triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`)
        .join('') +
      '</triangles></mesh>';
    const m = `<model unit="centimeter"><resources><object id="1" name="küp">${viewCube}</object><object id="2"><components><component objectid="1"/><component objectid="1" transform="1 0 0 0 1 0 0 0 1 5 0 0"/></components></object></resources><build><item objectid="2"/><item objectid="1" transform="1 0 0 0 1 0 0 0 1 0 3 2"/></build></model>`,
      l = sitAll(readThreeMf(zipSync({ '3D/3dmodel.model': strToU8(m) }).buffer));
    expect(l.length).toBe(3);
    const x = l.map(q => q.position);
    expect(x[1][0] - x[0][0]).toBeCloseTo(50, 3);
    expect(x[2][1] - x[0][1]).toBeCloseTo(30, 3);
    expect(x[2][2]).toBeCloseTo(20, 3);
    l.forEach((q, i) => K.meshes.set('t' + i, q));
    expect(K.size(single({ type: 'mesh', mesh: 't0' })).volumeOf).toBeCloseTo(1000, 2);
  });
  it('3MF tek tırnaklı birim', () => {
    const m = `<model unit='inch'><resources><object id='1'><mesh><vertices><vertex x='0' y='0' z='0'/><vertex x='1' y='0' z='0'/><vertex x='0' y='1' z='0'/><vertex x='0' y='0' z='1'/></vertices><triangles><triangle v1='0' v2='2' v3='1'/><triangle v1='0' v2='1' v3='3'/><triangle v1='1' v2='2' v3='3'/><triangle v1='0' v2='3' v3='2'/></triangles></mesh></object></resources><build><item objectid='1'/></build></model>`;
    const [q] = readThreeMf(zipSync({ '3D/a.model': strToU8(m) }).buffer);
    expect(Math.max(...q.v)).toBeCloseTo(25.4, 4);
  });
  it('SVG: örtüşen dolular birleşir, evenodd boşluk açar', () => {
    const square = (x, y, w) => [
        [x, y],
        [x + w, y],
        [x + w, y + w],
        [x, y + w],
      ],
      volume = l => K.size(single({ type: 'drawing', drawing: K.infill(l), p: { h: 1 } })).volumeOf;
    expect(
      volume([
        { rule: 'nonzero', c: [square(0, 0, 10)] },
        { rule: 'nonzero', c: [square(5, 5, 10)] },
      ]),
    ).toBeCloseTo(175, 2);
    expect(volume([{ rule: 'nonzero', c: [square(0, 0, 10), square(2, 2, 4).reverse()] }])).toBeCloseTo(84, 2);
    expect(volume([{ rule: 'nonzero', c: [square(0, 0, 10).reverse(), square(2, 2, 4)] }])).toBeCloseTo(84, 2);
    expect(volume([{ rule: 'nonzero', c: [square(0, 0, 10), square(2, 2, 4)] }])).toBeCloseTo(100, 2);
    expect(volume([{ rule: 'evenodd', c: [square(0, 0, 10), square(2, 2, 4)] }])).toBeCloseTo(84, 2);
  });
});
