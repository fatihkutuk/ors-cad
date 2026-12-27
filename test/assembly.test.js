// Montaj: parçalar ağlarından tanınıp yerine oturur, kesişmez; tam turda çarpmaz.
import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';
import { TEMPLATES } from '../src/gallery/templates.js';
import { cylinders, assemble, rotatingParts, moveNode, positive, apply } from '../src/assembly/solver.js';
import { partInput, applyAssembly, explodeAssembly } from '../src/assembly/input.js';
import { mechanism, solve, solidList, colliders, typePaths } from '../src/motion/engine.js';
import * as B from '../src/core/document.js';
const wasm = await Module();
wasm.setup();
const K = createKernel(wasm);
const n = (id, type, p = {}, position = [0, 0, 0], extra = {}) => ({
    id,
    name: id,
    type,
    position,
    rotation: [0, 0, 0],
    p,
    ...extra,
  }),
  hole = { operation: 'hole' },
  input = l => l.map(d => partInput(K, d, K.single(d, []).m, {}));
function build(l) {
  const r = assemble(input(l)),
    y = l.map(d => {
      const T = d.id === r.root ? r.rootT : r.steps.find(a => a.id === d.id)?.T;
      return T ? moveNode(d, T, d.position, d.rotation) : d;
    });
  return { r, y, g: input(y), take: name => y.find(d => d.name === name) };
}
function interlocked(g) {
  let wide = 0;
  for (let i = 0; i < g.length; i++)
    for (let j = i + 1; j < g.length; j++)
      if (!g[i].soft && !g[j].soft) {
        const k = g[i].m.intersect(g[j].m);
        wide = Math.max(wide, k.volume());
        k.delete();
      }
  return wide;
}
function type(y, g) {
  const M = mechanism(y, { part: t => PARTS[t], linked: Object.fromEntries(rotatingParts(g)) }),
    C = solve(M, (M.body.find(q => q.kind === 'motor') || M.body.find(q => q.kind === 'outer')).id),
    c = solidList(M, C, new Map(g.map(q => [q.id, q.m])), new Set(g.filter(q => q.soft).map(q => q.id)));
  return { M, C, c, hit: typePaths(C, 24).flatMap(q => colliders(c, q)) };
}
const sheet = (id, position, extra = []) => ({
    ...n(id, 'group', {}, position),
    children: [n(id + 'l', 'box', { x: 60, y: 40, z: 5 }), ...extra],
  }),
  four = (id, d, bx = 24, by = 14) =>
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].map(([a, b], i) => n(id + 'd' + i, 'cylinder', { d, z: 9 }, [a * bx, b * by, -2], hole));
describe('assembly', () => {
  it('ağdan mil ve deliği çapıyla bulur, düz kutuda bulmaz', () => {
    const s = d => cylinders(K.mesh(K.single(d, []).m));
    expect(s(n('k', 'box', { x: 20, y: 20, z: 20 }))).toEqual([]);
    const c = s(n('c', 'cylinder', { d: 8, z: 20 }, [5, 0, 0], { rotation: [30, 40, 0] }));
    expect(c.length).toBe(1);
    expect(c[0].r).toBeCloseTo(4, 1);
    expect(c[0].b).toBeCloseTo(20, 1);
    expect(c[0].hole).toBe(false);
    expect(s(sheet('a', [0, 0, 0], four('a', 3.4))).filter(q => q.hole).length).toBe(4);
  });
  it('peristaltik pompa seti eksiksiz birleşir ve bir turda çarpmaz', () => {
    const { r, g, y, take } = build(TEMPLATES.find(s => s.name === 'Peristaltik pompa').build());
    expect(r.remaining).toEqual([]);
    expect(interlocked(g)).toBeLessThan(0.4);
    const o = take('Pompa gövdesi').position;
    expect(take('NEMA 17 motor').position[0]).toBeCloseTo(o[0], 1);
    expect(take('NEMA 17 motor').position[1]).toBeCloseTo(o[1], 1);
    const ru = [1, 2, 3].map(i => take(`Rulman ${i}`).position).map(k => Math.hypot(k[0] - o[0], k[1] - o[1]));
    for (const u of ru) expect(u).toBeCloseTo(19.5, 0);
    const t = type(y, g);
    expect(Object.keys(t.M.linked).length).toBe(4);
    expect(t.c.filter(q => q.g).length).toBe(5);
    expect(t.hit).toEqual([]);
  }, 30000);
  it('santrifüj ve dişli pompa birleşir, dişliler birbirini çevirir', () => {
    for (const name of ['Santrifüj pompa', 'Dişli pompa']) {
      const { r, g, y, take } = build(TEMPLATES.find(s => s.name === name).build());
      expect(r.remaining, name).toEqual([]);
      expect(interlocked(g), name).toBeLessThan(1);
      const t = type(y, g);
      expect(t.hit, name).toEqual([]);
      if (name === 'Dişli pompa') {
        expect(Math.abs(take('Döndüren dişli').position[2] - take('Dönen dişli').position[2])).toBeLessThan(0.6);
        expect(t.M.link.some(b => b.kind === 'gear')).toBe(true);
        expect(take('Kapak').position[2]).toBeGreaterThan(take('Dönen dişli').position[2]);
      } else expect(Object.keys(t.M.linked).length).toBe(1);
    }
  }, 40000);
  it('kullanıcının çizdiği levhalar vida deliklerinden, pim deliğinden birleşir', () => {
    const a = build([
      sheet('bottom', [0, 0, 0], four('a', 3.4)),
      sheet('top', [120, 30, 0], four('u', 4)).children && {
        ...sheet('top', [120, 30, 0], four('u', 4)),
        rotation: [0, 0, 90],
      },
    ]);
    expect(a.r.remaining).toEqual([]);
    expect(interlocked(a.g)).toBeLessThan(0.4);
    const k = a.g.map(q => q.m.boundingBox());
    expect(Math.abs(k[1].min[2] - k[0].max[2])).toBeLessThan(0.05);
    expect(k[1].min[0]).toBeCloseTo(k[0].min[0], 0);
    const b = build([
      sheet('base', [0, 0, 0], [n('p', 'cylinder', { d: 10, z: 20 })]),
      {
        ...n('ring', 'group', {}, [90, 0, 0]),
        children: [n('h1', 'cylinder', { d: 24, z: 6 }), n('h2', 'cylinder', { d: 10.4, z: 12 }, [0, 0, -2], hole)],
      },
    ]);
    expect(b.r.remaining).toEqual([]);
    expect(b.take('ring').position[2]).toBeCloseTo(5, 1);
    expect(Math.hypot(b.take('ring').position[0], b.take('ring').position[1])).toBeLessThan(0.05);
  });
  it('uymayan parçayı zorlamaz, söyler', () => {
    const { r } = build([
      sheet('a', [0, 0, 0], four('a', 3.4)),
      sheet('b', [90, 0, 0], four('b', 3.4, 20, 10)),
      n('k', 'box', { x: 9, y: 9, z: 9 }, [0, 70, 0]),
    ]);
    expect(r.steps).toEqual([]);
    expect(r.remaining.length).toBe(2);
  });
  it('kilitli parça yerinden oynamaz, ötekiler ona gelir', () => {
    const { r, y } = build([
      sheet('a', [0, 0, 0], four('a', 3.4)),
      { ...sheet('b', [90, 5, 0], four('b', 3.4)), locked: true },
    ]);
    expect(r.root).toBe('b');
    expect(y[1].position).toEqual([90, 5, 0]);
    expect(y[0].position[0]).toBeCloseTo(90, 1);
  });
  it('sıkı duran çark bilerek çarptırılınca denetim yakalar', () => {
    const { y } = build(TEMPLATES.find(s => s.name === 'Santrifüj pompa').build()),
      g0 = y.find(d => d.name === 'Pompa gövdesi').position,
      l = [...y, n('engel', 'box', { x: 6, y: 6, z: 30 }, [g0[0] + 18, g0[1], g0[2] + 12])];
    expect(type(l, input(l)).hit.some(k => k.a === 'engel' || k.b === 'engel')).toBe(true);
  }, 30000);
  it('dolu yuvaya ikinci mil girmez, ikinci kilitli parça da oynamaz', () => {
    const l = TEMPLATES.find(s => s.name === 'Dişli pompa').build(),
      gv = l[0],
      ml = l.find(d => d.name === 'Uzun mil');
    const { r } = build([gv, ml, { ...ml, id: 'two', name: 'two', position: [0, 90, 0] }]);
    expect(r.steps.length).toBe(1);
    expect(r.remaining.length).toBe(1);
    const k = assemble(
      input([{ ...gv, locked: true }, { ...ml, locked: true }, l.find(d => d.name === 'Döndüren dişli')]),
    );
    expect(k.steps.some(a => a.id === ml.id)).toBe(false);
  });
  it('uygulama yalnız montaja giren dişliyi çevirir; dağıtınca hareket bağı kalkar, kilitli yerinde kalır', () => {
    const long = [
        n('u1', 'gear', { module: 1, z: 12 }, [200, 0, 0]),
        n('u2', 'gear', { module: 1, z: 24 }, [218, 0, 0], { rotation: [0, 0, 4] }),
      ],
      b = {
        nodes: [...TEMPLATES.find(s => s.name === 'Dişli pompa').build(), ...long],
        vars: [],
        motion: { motor: 'u1', speed: 20 },
      },
      r = assemble(input(b.nodes.slice(0, 6)));
    applyAssembly(b, r, {});
    expect(b.nodes.slice(6)).toEqual(long);
    expect(b.motion).toBeUndefined();
    expect(Object.keys(b.assembly).length).toBe(6);
    b.motion = { motor: 'u1', speed: 20 };
    b.nodes[1] = { ...b.nodes[1], locked: true };
    const place = b.nodes[1].position;
    expect(explodeAssembly(b)).toBe(1);
    expect(b.nodes[1].position).toEqual(place);
    expect(Object.keys(b.assembly)).toEqual([b.nodes[1].id]);
    expect(b.motion).toBeUndefined();
    delete b.nodes[1].locked;
    expect(explodeAssembly(b)).toBe(0);
    expect(b.assembly).toBeUndefined();
    expect(explodeAssembly(b)).toBe(null);
  }, 20000);
  it('ölçekli motorun mili de döner, gruptaki motor uyarı verir', () => {
    const l = [
        n('m', 'dcMotor', {}, [0, 0, 0], { scale: 3 }),
        {
          ...n('c', 'group', {}, [0, 0, 220]),
          children: [n('c1', 'cylinder', { d: 40, z: 10 }), n('c2', 'cylinder', { d: 15.2, z: 20 }, [0, 0, -2], hole)],
        },
      ],
      t = type(l, input(l));
    expect(t.M.linked).toEqual({ c: 'm' });
    expect(t.c.filter(q => q.g).length).toBe(2);
    const M = mechanism([{ ...n('g', 'group'), children: [n('m', 'stepperMotor'), n('d', 'gear', {}, [0, 0, 45])] }], {
      part: t => PARTS[t],
    });
    expect(M.body).toEqual([]);
    expect(M.warning[0]).toMatch(/motor birleşik/);
  });
  it('önizleme yerinden başlar, montajda biter', () => {
    const a = { T: { q: [0, 0, Math.SQRT1_2, Math.SQRT1_2], t: [10, 20, 30] }, n: [0, 0, 1] },
      o = [4, 5, 6];
    expect(apply(positive(a, o, 0), o)).toEqual(o);
    expect(positive(a, o, 1)).toBe(a.T);
    const y = apply(positive(a, o, 0.9999), o),
      s = apply(a.T, o);
    y.forEach((v, i) => expect(v).toBeCloseTo(s[i], 1));
  });
  it('montaj öncesi yer dosyada saklanır, bozuk olan atılır', () => {
    const q = B.validate({
      nodes: [n('a', 'box')],
      assembly: { a: { position: [1, 2, 3], rotation: [0, 0, 90] }, none: { position: [1, 1, 1] } },
    });
    expect(Object.values(q.doc.assembly)).toEqual([{ position: [1, 2, 3], rotation: [0, 0, 90] }]);
  });
});
