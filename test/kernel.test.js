import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { unzipSync, strFromU8 } from 'fflate';
import { createKernel } from '../src/kernel/manifold.js';
import { evaluate, solveVariables } from '../src/core/expressions.js';
import { PARTS } from '../src/parts/index.js';
import { FONTS, addFont } from '../src/io/fonts.js';
import { readFileSync } from 'node:fs';
import { ungroup } from '../src/core/tree.js';
import { stl, threeMf } from '../src/io/export.js';
let K;
beforeAll(async () => {
  const w = await Module();
  w.setup();
  K = createKernel(w);
  for (const t of Object.keys(FONTS)) {
    const b = readFileSync(`public/yazi/${t}.ttf`);
    addFont(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  }
});
const single = (d, vars) => {
  const r = K.build([{ id: 1, ...d }], vars).result[0];
  if (r.fail) throw new Error(r.fail);
  return r.m;
};
describe('expression', () => {
  it('öncelik, üs, işlev', () => {
    expect(evaluate('2+3*4')).toBe(14);
    expect(evaluate('-2^2')).toBe(-4);
    expect(evaluate('max(1, 5)/2')).toBe(2.5);
    expect(evaluate('2,5*2')).toBe(5);
    expect(evaluate('sin(90)')).toBe(1);
  });
  it('hatalar', () => {
    for (const s of ['2+', '(1', '1/0', 'yok', '2 3', 'constructor']) expect(() => evaluate(s)).toThrow();
  });
  it('değişken sırası ve döngü', () => {
    expect(
      solveVariables([
        { name: 'b', expression: 'a*2' },
        { name: 'a', expression: '5' },
      ]).b,
    ).toBe(10);
    expect(() =>
      solveVariables([
        { name: 'a', expression: 'b' },
        { name: 'b', expression: 'a' },
      ]),
    ).toThrow();
  });
});
describe('parçalar', () => {
  for (const [t, P] of Object.entries(PARTS))
    it(P.name, () => {
      const m = single({ type: t }),
        o = K.size(m);
      expect(o.volumeOf).toBeGreaterThan(1);
      expect(o.box.min[2]).toBeGreaterThan(-0.02);
      expect(o.dimension.every(x => x > 0 && x < 300)).toBe(true);
    });
  it('kutu hacmi', () =>
    expect(K.size(single({ type: 'box', p: { x: 10, y: 20, z: 5, r: 0 } })).volumeOf).toBeCloseTo(1000, 3));
  it('M8 cıvata tek parça ve ölçüsünde', () => {
    const m = single({ type: 'bolt', p: { m: 8, len: 25, allowance: 0 } });
    expect(m.decompose().length).toBe(1);
    expect(m.genus()).toBe(0);
    expect(K.size(m).dimension[2]).toBeCloseTo(30.3, 1);
  });
  it('cıvata somuna çakışmadan giriyor', () => {
    const c = single({ type: 'bolt', p: { m: 8, len: 25, allowance: 0.15 } }),
      s = single({ type: 'nut', p: { m: 8, allowance: 0.2 } });
    let wide = 1e9;
    for (let i = 0; i < 12; i++) {
      const x = s.rotate([0, 0, i * 30]).translate([0, 0, 12]);
      wide = Math.min(wide, c.intersect(x).volume());
    }
    expect(wide).toBeLessThan(0.5);
  });
  it('dişliler çakışmadan eşleşiyor', () => {
    const a = single({ type: 'gear', p: { z: 20, module: 1.5, shaft: 0 } }),
      b = single({ type: 'gear', p: { z: 12, module: 1.5, shaft: 0 } })
        .rotate([0, 0, 180 / 12 + 180])
        .translate([1.5 * 16, 0, 0]);
    expect(a.intersect(b).volume()).toBeLessThan(0.5);
  });
  it('menteşe iki ayrı parça', () => expect(single({ type: 'hinge' }).decompose().length).toBe(2));
  it('vazonun içi boş, üstü açık', () => {
    const m = single({ type: 'twistedVase' });
    expect(m.genus()).toBe(0);
    expect(K.size(m).volumeOf).toBeLessThan(45000);
  });
  it('elektronik kutusu gövde ve kapak', () => expect(single({ type: 'projectBox' }).decompose().length).toBe(2));
});
describe('ağaç', () => {
  const g = {
    type: 'group',
    children: [
      { type: 'box', p: { x: 20, y: 20, z: 10, r: 0 } },
      { type: 'cylinder', operation: 'hole', p: { d: 10, z: 30 }, position: [0, 0, -5] },
    ],
  };
  it('delik açma', () => {
    const m = single(g);
    expect(m.genus()).toBe(1);
    expect(K.size(m).volumeOf).toBeCloseTo(4000 - Math.PI * 25 * 10, -1.2);
  });
  it('değişkenle ölçü', () =>
    expect(
      K.size(single({ type: 'box', p: { x: 'en', y: 'en/2', z: 10, r: 0 } }, [{ name: 'en', expression: '40' }]))
        .volumeOf,
    ).toBeCloseTo(8000, 2));
  it('hata tüm modeli düşürmüyor', () => {
    const r = K.build([
      { id: 1, type: 'box', p: { x: -5 } },
      { id: 2, type: 'sphere' },
    ]).result;
    expect(r[0].fail).toMatch(/büyük/);
    expect(r[1].m).toBeTruthy();
  });
  it('eskiz: çıkar ve döndür', () => {
    const e = {
      shapes: [
        { type: 'rect', a: [5, 0], b: [15, 10] },
        { type: 'circle', m: [10, 5], r: 2, hole: true },
      ],
    };
    expect(K.size(single({ type: 'sketch', sketch: e, p: { h: 4 } })).volumeOf).toBeCloseTo(
      (100 - Math.PI * 4) * 4,
      -0.5,
    );
    expect(single({ type: 'sketch', sketch: e, p: { module: 'revolve' } }).genus()).toBeGreaterThanOrEqual(1);
  });
  it('önbellek sızdırmıyor', () => {
    for (let i = 0; i < 200; i++) K.build([{ id: 1, ...g, position: [i, 0, 0] }]);
    expect(K.cacheSize()).toBeLessThan(12);
  });
});
describe('dışa aktarma', () => {
  it('STL boyu ve üçgen sayısı', () => {
    const a = K.mesh(single({ type: 'gear' })),
      b = stl(a);
    expect(b.length).toBe(84 + (a.u.length / 3) * 50);
  });
  it('3MF açılıyor', () => {
    const z = unzipSync(threeMf([{ name: 'a<b', ...K.mesh(single({ type: 'box' })) }]));
    expect(strFromU8(z['3D/3dmodel.model'])).toContain('a&lt;b');
  });
});

describe('Codex incelemesinden çıkan hatalar', () => {
  it('işlev içinde virgül ayırıcıdır', () => {
    expect(evaluate('max(1,5)')).toBe(5);
    expect(evaluate('min(2,5, 7)')).toBe(2);
    expect(evaluate('(2,5+1)*2')).toBe(7);
    expect(evaluate('abs(1,5)')).toBe(1.5);
    expect(evaluate('sqrt(2,25)')).toBe(1.5);
    expect(evaluate('max(sqrt(2,25), 1)')).toBe(1.5);
    expect(() => evaluate('abs(1, 5)')).toThrow();
  });
  it('ters koninin üst çapı tam', () =>
    expect(K.size(single({ type: 'cone', p: { d1: 2, d2: 100, z: 20 } })).volumeOf).toBeGreaterThan(
      ((Math.PI * 20) / 3) * (1 + 50 + 2500) * 0.995,
    ));
  it('dar brakette büyük vida reddedilir', () => {
    expect(() => single({ type: 'bracket', p: { m: 12 } })).toThrow(/dar/);
  });
  for (const [name, extra] of [
    ['mirrorAxis', { mirrorAxis: 'x' }],
    ['ayna + dönüş + ölçek', { mirrorAxis: 'x', rotation: [20, -35, 110], scale: 'k', position: [7, -3, 4] }],
    ['yalnız konum', { position: [5, 6, 7] }],
  ])
    it(`çözmek şekli değiştirmez: ${name}`, () => {
      const vars = { k: 2 },
        l = [{ name: 'k', expression: '2' }],
        g = {
          type: 'group',
          children: [
            { type: 'wedge', p: {}, position: [10, 5, 0], rotation: [15, 40, 70] },
            { type: 'box', p: { x: 8, y: 14, z: 20 }, position: [-20, 3, 1], mirrorAxis: 'y', rotation: [0, 25, 10] },
          ],
          ...extra,
        };
      const a = single(g, l),
        b = single({ type: 'group', children: ungroup(g, vars) }, l);
      expect(a.subtract(b).volume() + b.subtract(a).volume()).toBeLessThan(a.volume() * 0.002);
    });
});
