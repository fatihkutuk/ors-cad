// Dişliler gerçek katılarla döndürülür: kavrayan dişler hiçbir açıda birbirine girmemeli.
import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';
import { mechanism, solve, bodyMatrix, align, motorAngle, innerMotion, threadShift } from '../src/motion/engine.js';
const wasm = await Module();
wasm.setup();
const K = createKernel(wasm),
  setting = { part: t => PARTS[t] };
const n = (id, type, position = [0, 0, 0], p = {}, extra = {}) => ({
    id,
    name: id,
    type,
    position,
    rotation: [0, 0, 0],
    p,
    ...extra,
  }),
  ratio = (l, motor, x) => solve(mechanism(l, setting), motor).speed.get(x);
// Motor bir diş adımı dönerken en büyük iç içe girme (mm³)
function penetration(l, motor, step = 7, type = 2) {
  const M = mechanism(l, setting),
    { speed } = solve(M, motor),
    z = M.body.find(g => g.id === motor).og[0].z,
    layer = l.map(d => K.single(d).m);
  let wide = 0;
  for (let i = 0; i < step; i++) {
    const q = ((i / step) * type * Math.PI * 2) / z,
      y = l.map((d, j) => {
        const g = M.body.find(x => x.id === d.id);
        return g ? layer[j].transform(bodyMatrix(g, speed.get(d.id) || 0, q)) : layer[j].translate([0, 0, 0]);
      });
    for (let a = 0; a < y.length; a++)
      for (let b = a + 1; b < y.length; b++) {
        const x = y[a].intersect(y[b]);
        wide = Math.max(wide, x.volume());
        x.delete();
      }
    y.forEach(m => m.delete());
  }
  return wide;
}
describe('motion', () => {
  const double = () => [
    n('large', 'gear', [12, 0, 10], { module: 1, z: 60, h: 8, shaft: 8 }),
    n('small', 'gear', [-25.5, 0, 10], { module: 1, z: 15, h: 8 }, { rotation: [0, 0, 12] }),
  ];
  it('iki dişli bağlanır: 15 diş dört tur, 60 diş ters yönde bir tur', () => {
    const M = mechanism(double(), setting);
    expect(M.link.length).toBe(1);
    expect(solve(M, 'small').speed.get('large')).toBeCloseTo(-0.25, 9);
    expect(solve(M, 'large').speed.get('small')).toBeCloseTo(-4, 9);
  });
  it('dönerken dişler birbirine girmez', () => {
    expect(Math.abs(threadShift(mechanism(double(), setting).link[0]))).toBeLessThan(1e-6);
    expect(penetration(double(), 'small')).toBeLessThan(0.05);
  });
  it('yanlış açıyla çizilen dişler hizalanınca girmez, hizasızken girer', () => {
    const l = [
      n('a', 'gear', [0, 0, 0], { module: 2, z: 17 }, { rotation: [0, 0, 7] }),
      n(
        'b',
        'gear',
        [18.0278 * 1.5 * Math.cos(0.6) * 0 + 41 * Math.cos(0.6), 41 * Math.sin(0.6), 1],
        { module: 2, z: 24 },
        { rotation: [0, 0, 3] },
      ),
    ];
    expect(penetration(l, 'a')).toBeGreaterThan(5);
    const y = align(l, setting, 'a');
    expect(y[0]).toBe(l[0]);
    expect(penetration(y, 'a')).toBeLessThan(0.05);
  });
  it('eğik düzlemde duran ve ters çevrilmiş dişli de hizalanır', () => {
    const l = [
      n('a', 'gear', [0, 0, 0], { module: 1.5, z: 14 }, { rotation: [90, 0, 25] }),
      n('b', 'gear', [0, 0, 0], { module: 1.5, z: 21 }, { rotation: [-90, 0, 25] }),
    ];
    const D = (1.5 * 35) / 2,
      c = Math.cos((25 * Math.PI) / 180),
      s = Math.sin((25 * Math.PI) / 180);
    l[1].position = [D * c * 0.8 + 8 * s, D * s * 0.8 - 8 * c, D * 0.6];
    const M = mechanism(l, setting);
    expect(M.link.length).toBe(1);
    expect(solve(M, 'a').speed.get('b')).toBeCloseTo(14 / 21, 6);
    expect(penetration(align(l, setting, 'a'), 'a')).toBeLessThan(0.05);
  });
  it('helis çifti: zıt helisler çalışır, aynı helisler uyarı verir', () => {
    const l = h => [
      n('a', 'gear', [0, 0, 0], { module: 2, z: 15, helixAngle: 20 }),
      n('b', 'gear', [35, 0, 0], { module: 2, z: 20, helixAngle: h }),
    ];
    expect(penetration(align(l(-20), setting, 'a'), 'a')).toBeLessThan(0.3);
    const M = mechanism(l(20), setting);
    expect(M.link).toEqual([]);
    expect(M.warning[0]).toMatch(/helis/);
  });
  it('iç dişli aynı yöne döner', () => {
    const l = [
      n('i', 'ringGear', [0, 0, 0], { module: 1.5, z: 40 }),
      n('d', 'gear', [(1.5 * (40 - 16)) / 2, 0, 0], { module: 1.5, z: 16 }, { rotation: [0, 0, 5] }),
    ];
    expect(ratio(l, 'd', 'i')).toBeCloseTo(0.4, 9);
    expect(penetration(align(l, setting, 'd'), 'd')).toBeLessThan(0.1);
    expect(penetration(align(l, setting, 'i'), 'i')).toBeLessThan(0.1);
  });
  it('kremayer kayar, uca gelince geri döner', () => {
    const y = 4 + 1.25 * 1.5 + 15,
      l = [
        n('k', 'rack', [3, 0, 0], { n: 16 }),
        n('d', 'gear', [0, 4, y], { module: 1.5, z: 20 }, { rotation: [90, 0, 0] }),
      ],
      M = mechanism(l, setting);
    expect(M.link.map(b => b.kind)).toEqual(['rack']);
    expect(Math.abs(solve(M, 'd').speed.get('k'))).toBeCloseTo(15, 9);
    expect(penetration(align(l, setting, 'd'), 'd')).toBeLessThan(0.1);
    const { spacing } = solve(M, 'd'),
      q = Array.from({ length: 200 }, (_, i) => motorAngle(i / 10, spacing));
    expect(motorAngle(0, spacing)).toBeCloseTo(0, 9);
    expect(Math.min(...q)).toBeGreaterThanOrEqual(spacing[0] - 1e-9);
    expect(Math.max(...q)).toBeLessThanOrEqual(spacing[1] + 1e-9);
  });
  it('aynı mildeki dişliler birlikte döner, iki kademe çarpılır', () => {
    const l = [
      n('m', 'gear', [0, 0, 0], { module: 1, z: 12 }),
      n('b', 'gear', [30, 0, 0], { module: 1, z: 48 }),
      n('p', 'gear', [30, 0, 8], { module: 1, z: 12 }),
      n('c', 'gear', [30, 30, 8], { module: 1, z: 48 }),
    ];
    expect(ratio(l, 'm', 'c')).toBeCloseTo(1 / 16, 9);
    expect(ratio([...l, n('shaft', 'cylinder', [30, 30, -5], { d: 5, z: 40 })], 'm', 'shaft')).toBeCloseTo(1 / 16, 9);
  });
  it('kasnaklar kayışla aynı yöne döner', () => {
    expect(
      ratio([n('a', 'gt2Pulley', [0, 0, 0], { z: 20 }), n('b', 'gt2Pulley', [60, 0, 0], { z: 40 })], 'a', 'b'),
    ).toBeCloseTo(0.5, 9);
  });
  it('üçgen kurulmuş üç dişli kilitlenir', () => {
    const R = 40,
      l = [
        n('a', 'gear', [0, 0, 0], { module: 2, z: 20 }),
        n('b', 'gear', [R, 0, 0], { module: 2, z: 20 }),
        n('c', 'gear', [R / 2, (R * Math.sqrt(3)) / 2, 0], { module: 2, z: 20 }),
      ];
    expect(solve(mechanism(l, setting), 'a').locked.size).toBeGreaterThan(1);
  });
  it('uzak, iç içe ve modülü farklı dişliler uyarı verir', () => {
    const l = x =>
      mechanism(
        [n('a', 'gear', [0, 0, 0], { module: 1, z: 20 }), n('b', 'gear', [x, 0, 0], { module: 1, z: 20 })],
        setting,
      );
    expect(l(20).link.length).toBe(1);
    expect(l(17).warning[0]).toMatch(/iç içe.*20 mm/);
    expect(l(21.5).warning[0]).toMatch(/tam kavramıyor/);
    expect(l(40).warning).toEqual([]);
    expect(
      mechanism(
        [n('a', 'gear', [0, 0, 0], { module: 1, z: 20 }), n('b', 'gear', [25, 0, 0], { module: 1.5, z: 20 })],
        setting,
      ).warning[0],
    ).toMatch(/modül/);
  });
  it('delik açılmış (grup) dişli de tanınır; kesici ve gizli parça dönmez', () => {
    const [b, k] = double(),
      g = n(
        'g',
        'group',
        [0, 0, 0],
        {},
        { children: [b, n('s', 'cylinder', [31, 0, 9], { d: 10 }, { operation: 'hole' })] },
      );
    expect(ratio([g, k], 'small', 'g')).toBeCloseTo(-0.25, 9);
    expect(mechanism([b, { ...k, hidden: true }], setting).body.length).toBe(1);
    expect(mechanism([{ ...b, operation: 'hole' }], setting).body).toEqual([]);
  });
  it('planet: güneş dönerken gezegenler çembere ve güneşe girmez', () => {
    const d = n('p', 'planetarySet', [5, 3, 0]),
      m = K.single(d).m,
      o = mechanism([d], setting).body[0].og[0],
      l = m.decompose();
    expect(l.length).toBe(5);
    const f = l.map(q => {
      const b = q.boundingBox();
      return innerMotion(
        o,
        [0, 1, 2].map(i => (b.min[i] + b.max[i]) / 2),
        b.max[0] - b.min[0],
      );
    });
    let wide = 0;
    for (const q of [0, 0.13, 0.4, 1.1, 2.7]) {
      const y = l.map((x, i) => x.transform(f[i](q)));
      for (let a = 0; a < 5; a++)
        for (let b = a + 1; b < 5; b++) {
          const x = y[a].intersect(y[b]);
          wide = Math.max(wide, x.volume());
          x.delete();
        }
      y.forEach(x => x.delete());
    }
    expect(wide).toBeLessThan(0.3);
  });
});
it('kilitli dişliyi hizalarken döndürmez', () => {
  const l = [
    { id: 'a', type: 'gear', name: 'A', p: { module: 1, z: 20 }, position: [0, 0, 0], rotation: [0, 0, 3] },
    {
      id: 'b',
      type: 'gear',
      name: 'B',
      p: { module: 1, z: 20 },
      position: [20, 0, 0],
      rotation: [0, 0, 0],
      locked: true,
    },
  ];
  const y = align(l, setting, 'a');
  expect(y[1].rotation).toEqual([0, 0, 0]);
  expect(y[0].rotation).not.toEqual([0, 0, 3]);
});
