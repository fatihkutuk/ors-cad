import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';
const wasm = await Module();
wasm.setup();
const K = createKernel(wasm),
  single = (type, p) => K.single({ id: 'x', type, p, position: [0, 0, 0], rotation: [0, 0, 0] }).m;
describe('bağlantı elemanları', () => {
  it('her metal parça listedeki her ölçüde tek gövde çıkar', () => {
    for (const [t, P] of Object.entries(PARTS))
      if (P.metal && P.fields.m)
        for (const m of P.fields.m.options) {
          let k;
          try {
            k = single(t, { m, ...(P.fields.len ? { len: Math.max(12, m * 3) } : {}) });
          } catch (e) {
            throw new Error(`${t} M${m}: ${e.message}`);
          }
          expect(k.decompose().length, `${t} M${m}`).toBe(1);
        }
  });
  it('M2 ve M2,5 eski parçalarda da çalışır', () => {
    for (const t of [
      'bolt',
      'nut',
      'socketHead',
      'boltHole',
      'nutPocket',
      'countersunkHole',
      'threadedHole',
      'threadedRod',
    ])
      for (const m of ['2', '2.5'])
        expect(
          single(t, {
            m,
            ...(PARTS[t].fields.len ? { len: 4 } : PARTS[t].fields.z ? { z: 6 } : {}),
            ...(PARTS[t].fields.hd ? { hd: 2 } : {}),
            ...(PARTS[t].fields.h ? { h: 2 } : {}),
          }).volume(),
          t + m,
        ).toBeGreaterThan(0);
  });
  it('vida yuvası her baş ve uçta geçerli', () => {
    for (const [press] of PARTS.screwPocket.fields.head.options)
      for (const [end] of PARTS.screwPocket.fields.end.options)
        for (const m of ['3', '8'])
          expect(
            single('screwPocket', { m, head: press, end, hold: 10, z: end === 'heatset' ? 24 : 16, h: 7 }).decompose()
              .length,
            [press, end, m].join(),
          ).toBe(1);
  });
});
import {
  account,
  layers,
  placeIt,
  refresh,
  groupMembers,
  overflow,
  circles,
  validateScrewRef,
  direction,
  DEFAULTS,
  splitScrewGroup,
  hasMetal,
  withoutMetal,
} from '../src/fasteners/engine.js';
import { topology } from '../src/kernel/topology.js';
import { rotateVector } from '../src/core/tree.js';
const B = extra => ({ ...DEFAULTS, ...extra }),
  box = (id, x, y, z, position, extra = {}) => ({
    id,
    name: id,
    type: 'box',
    p: { x, y, z, r: 0 },
    position,
    rotation: [0, 0, 0],
    ...extra,
  });
let counter = 0;
const fresh = () => 'y' + counter++;
const solid = d => K.single(d).m,
  solids = l => l.filter(d => d.operation !== 'hole').map(d => ({ id: d.id, mesh: K.mesh(solid(d)) }));
const crossing = l => {
  let wide = 0;
  for (let i = 0; i < l.length; i++)
    for (let j = i + 1; j < l.length; j++) {
      const x = solid(l[i]).intersect(solid(l[j]));
      wide = Math.max(wide, x.volume());
      x.delete();
    }
  return wide;
};
describe('akıllı vida', () => {
  const pair = () => [box('body', 40, 40, 20, [0, 0, 0]), box('lid', 40, 40, 5, [0, 0, 20])],
    build = (l, b, o = [10, 10, 25], n = [0, 0, -1], first = 'lid', no = 1) => {
      const layer = layers(solids(l), first, o, n, +b.m);
      return placeIt(l, { o, n, layer, b, g: 'g1', no }, fresh);
    };
  it('yön dördeyi z eksenini n yönüne çevirir', () => {
    for (const n of [
      [0, 0, -1],
      [0, 0, 1],
      [1, 0, 0],
      [0, -1, 0],
      [0.6, 0, 0.8],
      [-0.48, 0.6, -0.64],
    ])
      rotateVector(direction(n), [0, 0, 1]).forEach((v, i) => expect(v).toBeCloseTo(n[i], 9));
  });
  it('katmanları sırayla bulur; arada boşluk varsa durur', () => {
    const l = [...pair(), box('far', 40, 40, 5, [0, 0, -10])];
    expect(layers(solids(l), 'lid', [10, 10, 25], [0, 0, -1], 3)).toEqual([
      { id: 'lid', t: 5 },
      { id: 'body', t: 20 },
    ]);
  });
  it('önceden açılmış kılavuz deliğin üstünde de kalınlığı bulur', () => {
    const l = pair();
    l[0] = {
      id: 'body',
      name: 'g',
      type: 'group',
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      children: [
        l[0],
        {
          id: 's',
          name: 's',
          type: 'cylinder',
          operation: 'hole',
          p: { d: 2.8, z: 30 },
          position: [10, 10, -5],
          rotation: [0, 0, 0],
        },
      ],
    };
    expect(layers(solids(l), 'lid', [10, 10, 25], [0, 0, -1], 3).map(k => k.t)).toEqual([5, 20]);
  });
  for (const press of ['socketHead', 'countersunk', 'hexagon', 'top', 'buttonHead'])
    for (const end of ['nut', 'heatset', 'tapHole', 'outer', 'backlash'])
      it(`${press} + ${end}: vida ve somun parçalara girmez`, () => {
        const y = build(pair(), B({ m: '3', head: press, end }));
        const k = y.filter(d => d.type === 'group'),
          me = y.filter(d => d.metal);
        expect(k.length).toBe(2);
        expect(me.length).toBe(end === 'nut' || end === 'heatset' ? 2 : 1);
        const g = crossing([...k, me[0]]);
        if (end === 'tapHole') expect(g).toBeLessThan(35);
        else if (end === 'outer') expect(g).toBeLessThan(6);
        else expect(g).toBeLessThan(0.02);
        if (end === 'nut') expect(crossing([...k, me[1]])).toBeLessThan(0.02);
      });
  it('somunlu vidanın ucu dışarı taşmaz', () => {
    for (const m of ['3', '4', '5', '6', '8'])
      for (const t of [
        [5, 20],
        [6, 9],
        [8, 31],
      ]) {
        const h = account(B({ m, head: 'top' }), t),
          z = t[0] + t[1];
        expect(h.screw.z + +m + h.len, `M${m} ${t}`).toBeLessThanOrEqual(z + 0.01 + (h.warning.length ? 20 : 0));
        expect(h.nut.z).toBeGreaterThanOrEqual(t[0] + 1);
      }
  });
  it('ince kapakta gömülü silindir baş reddedilir, havşa kabul edilir', () => {
    expect(() => account(B({ head: 'socketHead' }), [3, 20])).toThrow(/ince/);
    expect(account(B({ head: 'countersunk' }), [3, 20]).socket.head).toBe('countersunk');
  });
  it('M3 yerine M5: bütün vidalar, somunlar ve delikler birlikte büyür', () => {
    let l = build(pair(), B({}));
    l = build(l, B({}), [-10, -10, 25], [0, 0, -1], l.find(d => d.name === 'lid').id, 2);
    expect(l.filter(d => d.type === 'group').every(d => d.children.length === 3)).toBe(true);
    expect(groupMembers(l, 'g1').length).toBe(8);
    const id = l.find(d => d.screwRef?.role === 'screw').id,
      y = refresh(l, 'g1', B({ m: '5', head: 'top' }), fresh);
    expect(groupMembers(y, 'g1').every(d => String(d.p.m) === '5')).toBe(true);
    expect(y.some(d => d.id === id)).toBe(true);
    for (const role of ['screw', 'nut'])
      expect(crossing(y.filter(d => !d.metal || d.screwRef.role === role))).toBeLessThan(0.05);
    const t = refresh(l, 'g1', B({ m: '4', head: 'top' }), fresh, {}, 2);
    expect(
      groupMembers(t, 'g1')
        .map(d => `${d.screwRef.no}${d.p.m}`)
        .sort()
        .join(),
    ).toBe('13,13,13,13,24,24,24,24');
    const s = refresh(y, 'g1', B({ m: '5', head: 'top', add: false }), fresh);
    expect(s.length).toBe(2);
    const g = refresh(s, 'g1', B({ m: '5', head: 'top' }), fresh),
      glaze = l =>
        l
          .filter(d => d.metal)
          .map(d => d.position.map(v => +v.toFixed(3)).join())
          .sort();
    expect(glaze(g)).toEqual(glaze(y));
  });
  it('tek parçada açılan delik yüzeyden başlar', () => {
    for (const end of ['heatset', 'tapHole', 'outer']) {
      const y = placeIt(
          [
            {
              id: 'a',
              type: 'box',
              name: 'K',
              p: { x: 20, y: 20, z: 20, r: 0 },
              position: [0, 0, 0],
              rotation: [0, 0, 0],
            },
          ],
          { o: [0, 0, 20], n: [0, 0, -1], layer: [{ id: 'a', t: 20 }], b: B({ end }), g: 'g', no: 1 },
          fresh,
        ),
        m = solid(y[0]),
        top = m.trimByPlane([0, 0, 1], 19.98);
      expect(top.volume() / 0.02, end).toBeLessThan(400 - 4);
    }
  });
  it('2 derece eğik yüze de dik girer', () => {
    const a = (2 * Math.PI) / 180,
      n = [Math.sin(a), 0, -Math.cos(a)],
      q = direction(n),
      [x, y, z, w] = q,
      e = [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
    for (const i of [0, 1, 2]) expect(e[i]).toBeCloseTo(n[i], 5);
  });
  it('kilitli parçanın deliğini değiştirmez', () => {
    const y = placeIt(
      [{ id: 'a', type: 'box', name: 'K', p: { x: 20, y: 20, z: 20, r: 0 }, position: [0, 0, 0], rotation: [0, 0, 0] }],
      { o: [0, 0, 20], n: [0, 0, -1], layer: [{ id: 'a', t: 20 }], b: B({}), g: 'g', no: 1 },
      fresh,
    );
    y[0].locked = true;
    expect(() => refresh(y, 'g', B({ m: '4' }), fresh)).toThrow(/kilitli/);
  });
  it('kopya özgün vidadan ayrılır, etiketi başka parçaya takılamaz', () => {
    const y = placeIt(
        [
          {
            id: 'a',
            type: 'box',
            name: 'K',
            p: { x: 20, y: 20, z: 20, r: 0 },
            position: [0, 0, 0],
            rotation: [0, 0, 0],
          },
        ],
        { o: [0, 0, 20], n: [0, 0, -1], layer: [{ id: 'a', t: 20 }], b: B({}), g: 'g', no: 1 },
        fresh,
      ),
      entire = splitScrewGroup(structuredClone(y), fresh),
      halfOf = splitScrewGroup(structuredClone([y[1]]), fresh);
    expect(groupMembers(entire, 'g')).toEqual([]);
    expect(entire[1].screwRef.g).toBe(entire[0].children[1].screwRef.g);
    expect(halfOf[0].screwRef).toBeUndefined();
    expect(validateScrewRef(y[1].screwRef, y[1])).not.toBeNull();
    expect(validateScrewRef(y[1].screwRef, { type: 'box', metal: true })).toBeNull();
  });
  it('birleşik parçadaki vida baskı çıktısından çıkar', () => {
    const g = {
      id: 'g',
      type: 'group',
      children: [
        { id: 'k', type: 'box', p: {} },
        { id: 'v', type: 'socketScrew', metal: true, p: {} },
      ],
    };
    expect(hasMetal(g)).toBe(true);
    expect(withoutMetal(g).children.map(c => c.id)).toEqual(['k']);
    expect(withoutMetal({ ...g, children: [g.children[1]] })).toBeNull();
  });
  it('döndürülmüş gruba da doğru yerden girer', () => {
    let l = [box('a', 30, 30, 10, [0, 0, 0])];
    l = [
      {
        id: 'g',
        name: 'g',
        type: 'group',
        children: [l[0], { ...box('k', 4, 4, 4, [10, 10, 8]), operation: 'hole' }],
        position: [5, 6, 7],
        rotation: [90, 0, 30],
      },
    ];
    const m = solid(l[0]),
      c = Math.cos(Math.PI / 6),
      s = Math.sin(Math.PI / 6),
      n = [-s, c, 0],
      o = [5 + 10 * s, 6 - 10 * c, 7];
    const n0 = m.volume();
    const layer = layers([{ id: 'g', mesh: K.mesh(m) }], 'g', o, n, 3);
    expect(layer[0]?.t).toBeCloseTo(10, 2);
    const y = placeIt(l, { o, n, layer, b: B({ end: 'backlash', head: 'top' }), g: 'q', no: 1 }, fresh);
    expect(y[0].id).toBe('g');
    expect((n0 - solid(y[0]).volume()) / (Math.PI * 1.7 ** 2 * 10)).toBeGreaterThan(0.96);
  });
  it('kenardan taşan baş ve daire merkezi bulunur', () => {
    const a = K.mesh(solid(box('k', 20, 20, 5, [0, 0, 0])));
    expect(overflow(a, [0, 0, 5], [0, 0, -1], 3)).toBe(false);
    expect(overflow(a, [8, 0, 5], [0, 0, -1], 3)).toBe(true);
    const T = topology(
        K.mesh(solid({ id: 'b', type: 'pipe', p: { d: 20, wall: 5, z: 6 }, position: [3, 4, 0], rotation: [0, 0, 0] })),
      ),
      d = circles(T).filter(q => q.n[2] > 0.9);
    expect(d.length).toBe(2);
    expect(d.find(q => q.hole).r).toBeCloseTo(5, 1);
    expect(d.find(q => !q.hole).r).toBeCloseTo(10, 1);
    expect(d[0].c[0]).toBeCloseTo(3, 3);
  });
  it('bozuk etiket atılır', () => {
    expect(validateScrewRef({ g: 'a', no: 1, role: 'screw', layer: [3], b: B({}) })).toBeTruthy();
    for (const v of [
      null,
      {},
      { g: 'a', no: 1, role: 'x', layer: [3], b: B({}) },
      { g: 'a', no: 1, role: 'screw', layer: [-3], b: B({}) },
      { g: 'a', no: 1, role: 'screw', layer: [3], b: B({ m: '99' }) },
    ])
      expect(validateScrewRef(v)).toBe(null);
  });
});
