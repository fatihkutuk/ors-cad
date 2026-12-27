import { describe, expect, it } from 'vitest';
import {
  addConstraint,
  freedom,
  lockedShapes,
  measure,
  nextKinds,
  pruneConstraints,
  readRef,
  refKind,
  setDimension,
  solve,
} from '../src/sketch/constraints.js';
import { cross, distance, dot, length, sub } from '../src/sketch/geometry.js';

const line = (id, ...n) => ({ id, type: 'polygon', n, isOpen: true });
const poly = (id, ...n) => ({ id, type: 'polygon', n });
const rect = (id, x0, y0, x1, y1) => ({ id, type: 'rect', a: [x0, y0], b: [x1, y1] });
const circle = (id, x, y, r) => ({ id, type: 'circle', m: [x, y], r });
const edge = (id, i = 0) => [id, 'edge', i];
const point = (id, i = 0) => [id, 'point', i];
const build = (shapes, ...steps) =>
  steps.reduce((s, [type, refs, value]) => addConstraint(s.shapes, s.constraints, type, refs, value), {
    shapes,
    constraints: [],
  });
const dir = (s, r) => {
  const e = readRef(s.shapes, r);
  const u = sub(e.b, e.a);
  return u.map(v => v / length(u));
};

describe('sketch constraints: single relations', () => {
  it('horizontal and vertical', () => {
    const s = build(
      [poly(1, [0, 0], [30, 2], [31, 20], [1, 18])],
      ['horizontal', [edge(1, 0)]],
      ['vertical', [edge(1, 1)]],
    );
    expect(dir(s, edge(1, 0))[1]).toBeCloseTo(0, 5);
    expect(dir(s, edge(1, 1))[0]).toBeCloseTo(0, 5);
  });
  it('parallel and perpendicular keep the first line in place', () => {
    const shapes = [line(1, [0, 0], [30, 10]), line(2, [0, 20], [30, 22])];
    const p = build(shapes, ['parallel', [edge(1), edge(2)]]);
    expect(cross(dir(p, edge(1)), dir(p, edge(2)))).toBeCloseTo(0, 6);
    expect(distance(p.shapes[0].n[1], [30, 10])).toBeLessThan(0.05);
    const q = build(shapes, ['perpendicular', [edge(1), edge(2)]]);
    expect(dot(dir(q, edge(1)), dir(q, edge(2)))).toBeCloseTo(0, 6);
    expect(length(sub(q.shapes[1].n[1], q.shapes[1].n[0]))).toBeGreaterThan(5);
  });
  it('equal lengths and equal radii', () => {
    const s = build([line(1, [0, 0], [30, 0]), line(2, [0, 5], [10, 9])], ['equal', [edge(1), edge(2)]]);
    expect(measure(s.shapes, [edge(2)]).value).toBeCloseTo(measure(s.shapes, [edge(1)]).value, 4);
    const c = build([circle(1, 0, 0, 5), circle(2, 30, 0, 9)], ['equal', [edge(1), edge(2)]]);
    expect(c.shapes[1].r).toBeCloseTo(5, 1);
    const square = build([rect(1, 0, 0, 40, 25)], ['equal', [edge(1, 0), edge(1, 1)]]);
    expect(square.shapes[0].b[0] - square.shapes[0].a[0]).toBeCloseTo(square.shapes[0].b[1] - square.shapes[0].a[1], 5);
  });
  it('tangent: line to circle, outer and inner circles', () => {
    const s = build([line(1, [-20, 0], [20, 0]), circle(2, 3, 9, 5)], ['tangent', [edge(1), edge(2)]]);
    expect(s.shapes[1].m[1]).toBeCloseTo(s.shapes[1].r + s.shapes[0].n[0][1], 1);
    const outer = build([circle(1, 0, 0, 5), circle(2, 9, 0, 3)], ['tangent', [edge(1), edge(2)]]);
    expect(distance(outer.shapes[0].m, outer.shapes[1].m)).toBeCloseTo(outer.shapes[0].r + outer.shapes[1].r, 5);
    const inner = build([circle(1, 0, 0, 10), circle(2, 5, 0, 3)], ['tangent', [edge(1), edge(2)]]);
    expect(inner.constraints[0].inner).toBe(true);
    expect(distance(inner.shapes[0].m, inner.shapes[1].m)).toBeCloseTo(inner.shapes[0].r - inner.shapes[1].r, 5);
  });
  it('tangent at a shared corner is smooth', () => {
    const s = build([line(1, [0, 0], [10, 0, 0.3], [20, 10])], ['tangent', [edge(1, 0), edge(1, 1)]]);
    const arc = readRef(s.shapes, edge(1, 1));
    const radius = sub(arc.a, arc.center);
    expect(Math.abs(dot(radius, dir(s, edge(1, 0)))) / arc.radius).toBeLessThan(1e-4);
    expect(s.shapes[0].n[1][2]).toBeGreaterThan(0);
  });
  it('concentric, coincident, midpoint and fixed', () => {
    expect(
      distance(
        ...build([circle(1, 0, 0, 5), circle(2, 8, 3, 2)], ['concentric', [edge(1), edge(2)]]).shapes.map(s => s.m),
      ),
    ).toBeLessThan(1e-5);
    const c = build([line(1, [0, 0], [10, 0]), line(2, [12, 1], [20, 20])], ['coincident', [point(1, 1), point(2, 0)]]);
    expect(distance(c.shapes[0].n[1], c.shapes[1].n[0])).toBeLessThan(1e-5);
    const m = build([line(1, [0, 0], [20, 0]), circle(2, 7, 6, 2)], ['midpoint', [point(2), edge(1)]]);
    expect(m.shapes[1].m[0]).toBeCloseTo((m.shapes[0].n[0][0] + m.shapes[0].n[1][0]) / 2, 5);
    const f = build(
      [circle(1, 4, 4, 5), circle(2, 9, 4, 2)],
      ['fixed', [point(1)]],
      ['concentric', [edge(2), edge(1)]],
    );
    expect(f.shapes[0].m).toEqual([4, 4]);
    expect(f.shapes[1].m).toEqual([4, 4]);
  });
  it('origin and axes can be used', () => {
    const s = build([circle(1, 7, 3, 5)], ['coincident', [point(1), ['origin']]]);
    expect(s.shapes[0].m).toEqual([0, 0]);
    const t = build([circle(1, 7, 4, 5)], ['tangent', [['xAxis'], edge(1)]]);
    expect(Math.abs(t.shapes[0].m[1])).toBeCloseTo(t.shapes[0].r, 5);
  });
});

describe('sketch constraints: dimensions', () => {
  it('a dimension changes, relations stay', () => {
    const start = build(
      [poly(1, [0, 0], [40, 0], [40, 20], [0, 20])],
      ['horizontal', [edge(1, 0)]],
      ['parallel', [edge(1, 0), edge(1, 2)]],
      ['perpendicular', [edge(1, 0), edge(1, 1)]],
      ['parallel', [edge(1, 1), edge(1, 3)]],
      ['dimension', [edge(1, 0)]],
      ['dimension', [edge(1, 1)]],
    );
    const s = setDimension(start.shapes, start.constraints, 4, 95);
    expect(s.shapes[0].n[0]).toEqual([expect.closeTo(0, 1), expect.closeTo(0, 1)]);
    expect(measure(s.shapes, [edge(1, 0)]).value).toBeCloseTo(95, 4);
    expect(measure(s.shapes, [edge(1, 2)]).value).toBeCloseTo(95, 3);
    expect(measure(s.shapes, [edge(1, 1)]).value).toBeCloseTo(20, 4);
    expect(freedom(s.shapes, s.constraints)).toBe(2);
  });
  it('angles, distances, diameters', () => {
    const a = build(
      [line(1, [0, 0], [30, 0]), line(2, [0, 0], [20, 12])],
      ['coincident', [point(1, 0), point(2, 0)]],
      ['dimension', [edge(1), edge(2)], 60],
    );
    expect(measure(a.shapes, [edge(1), edge(2)]).value).toBeCloseTo(60, 3);
    const wide = setDimension(a.shapes, a.constraints, 1, 135);
    expect(measure(wide.shapes, [edge(1), edge(2)]).value).toBeCloseTo(45, 2); // measured as the smaller angle, driven at 135
    const d = build(
      [rect(1, 0, 0, 40, 20), circle(2, 12, 11, 3)],
      ['dimension', [point(2), edge(1, 3)], 10],
      ['dimension', [point(2), edge(1, 0)], 8],
      ['dimension', [edge(2)], 5],
    );
    const { m, r } = d.shapes[1];
    expect([m[0] - d.shapes[0].a[0], m[1] - d.shapes[0].a[1], r]).toEqual([
      expect.closeTo(10, 4),
      expect.closeTo(8, 4),
      expect.closeTo(2.5, 4),
    ]);
  });
  it('interior corner angle of a polygon', () => {
    expect(measure([poly(1, [0, 0], [30, 0], [30, 20])], [edge(1, 0), edge(1, 1)]).value).toBeCloseTo(90, 6);
    expect(measure([poly(1, [0, 0], [30, 0], [0, 20])], [edge(1, 0), edge(1, 1)]).value).toBeCloseTo(33.69, 2);
  });
  it('parallel edges measure the distance between them', () => {
    expect(measure([rect(1, 0, 0, 40, 25)], [edge(1, 0), edge(1, 2)])).toMatchObject({
      measure: 'distance',
      value: 25,
    });
  });
  it('a slot keeps its shape', () => {
    const s = build(
      [{ id: 1, type: 'slot', a: [0, 0], b: [30, 0], r: 5 }],
      ['dimension', [point(1, 0), point(1, 1)]],
      ['dimension', [edge(1, 1)], 8],
    );
    expect(s.shapes[0].r).toBeCloseTo(8, 5);
    expect(distance(s.shapes[0].a, s.shapes[0].b)).toBeCloseTo(30, 5);
  });
});

describe('sketch constraints: conflicts', () => {
  it('a second length on a locked edge is refused and named', () => {
    const s = build([line(1, [0, 0], [10, 0])], ['fixed', [edge(1)]]);
    expect(() => addConstraint(s.shapes, s.constraints, 'dimension', [edge(1)], 15)).toThrow(/çelişiyor: sabit/);
  });
  it('conflict list points at the culprit and nothing changes', () => {
    const s = build(
      [line(1, [0, 0], [30, 0]), line(2, [0, 10], [30, 10])],
      ['horizontal', [edge(1)]],
      ['horizontal', [edge(2)]],
    );
    const before = JSON.stringify(s);
    try {
      addConstraint(s.shapes, s.constraints, 'perpendicular', [edge(1), edge(2)]);
      expect.unreachable();
    } catch (e) {
      expect(e.conflicts).toEqual([0, 1]);
    }
    expect(JSON.stringify(s)).toBe(before);
  });
  it('relations work from the worst starting angle', () => {
    const cross90 = [line(1, [0, 0], [30, 0]), line(2, [5, 5], [5, 25])];
    const p = build(cross90, ['parallel', [edge(1), edge(2)]]);
    expect(Math.abs(dir(p, edge(2))[1])).toBeLessThan(1e-5);
    expect(measure(p.shapes, [edge(2)]).value).toBeGreaterThan(10);
    const same = [line(1, [0, 0], [30, 0]), line(2, [5, 5], [25, 5])];
    expect(Math.abs(dir(build(same, ['perpendicular', [edge(1), edge(2)]]), edge(2))[0])).toBeLessThan(1e-5);
    expect(
      measure(build([line(1, [0, 0], [0, 20])], ['horizontal', [edge(1)]]).shapes, [edge(1)]).value,
    ).toBeGreaterThan(10);
  });
  it('repeated and implied relations are not added', () => {
    const s = build(
      [line(1, [0, 0], [30, 0]), line(2, [0, 10], [30, 10])],
      ['horizontal', [edge(1)]],
      ['horizontal', [edge(2)]],
    );
    expect(() => addConstraint(s.shapes, s.constraints, 'horizontal', [edge(1)])).toThrow(/zaten var/);
    expect(() => addConstraint(s.shapes, s.constraints, 'parallel', [edge(1), edge(2)])).toThrow(/zaten sağlıyor/);
    expect(() => addConstraint([rect(1, 0, 0, 10, 10)], [], 'perpendicular', [edge(1, 0), edge(1, 1)])).toThrow(
      /zaten sağlıyor/,
    );
  });
  it('a relation that only looks implied at a singular position is accepted', () => {
    const s = build(
      [circle(1, 0, 0, 5), line(2, [0, 5], [20, 9])],
      ['fixed', [edge(1)]],
      ['coincident', [point(2, 0), edge(1)]],
    );
    const t = addConstraint(s.shapes, s.constraints, 'dimension', [point(2, 0), ['xAxis']]);
    expect(t.constraints).toHaveLength(3);
  });
  it('edges never collapse to satisfy a relation', () => {
    expect(() => addConstraint([rect(1, 0, 0, 10, 10)], [], 'parallel', [edge(1, 0), edge(1, 1)])).toThrow();
  });
  it('wrong picks are refused in words', () => {
    expect(() =>
      addConstraint([circle(1, 0, 0, 5), line(2, [0, 0], [5, 5])], [], 'parallel', [edge(1), edge(2)]),
    ).toThrow(/Paralel/);
  });
});

describe('sketch constraints: dragging and bookkeeping', () => {
  it('the dragged point stays under the pointer when it can', () => {
    const s = build(
      [line(1, [0, 0], [30, 0]), line(2, [30, 0], [30, 20])],
      ['coincident', [point(1, 1), point(2, 0)]],
      ['perpendicular', [edge(1), edge(2)]],
    );
    const moved = structuredClone(s.shapes);
    moved[1].n[1] = [45, 25];
    const r = solve(moved, s.constraints, { held: [point(2, 1)] });
    expect(r.ok).toBe(true);
    expect(distance(r.shapes[1].n[1], [45, 25])).toBeLessThan(0.1);
    expect(distance(r.shapes[0].n[1], r.shapes[1].n[0])).toBeLessThan(1e-4);
  });
  it('locked shapes and remaining freedom', () => {
    const s = build(
      [rect(1, 0, 0, 40, 20)],
      ['fixed', [point(1, 0)]],
      ['dimension', [edge(1, 0)]],
      ['dimension', [edge(1, 1)]],
    );
    expect(freedom(s.shapes, s.constraints)).toBe(0);
    expect(lockedShapes(s.shapes, s.constraints).has(1)).toBe(true);
  });
  it('constraints of missing or changed geometry are dropped', () => {
    const s = build([line(1, [0, 0], [30, 0]), line(2, [0, 10], [30, 13])], ['parallel', [edge(1), edge(2)]]);
    expect(pruneConstraints([s.shapes[0]], s.constraints)).toHaveLength(0);
    const bent = structuredClone(s.shapes);
    bent[1].n[0][2] = 0.4;
    expect(pruneConstraints(bent, s.constraints)).toHaveLength(0);
    expect(refKind(s.shapes, edge(2))).toBe('line');
  });
  it('what can be picked next', () => {
    const shapes = [line(1, [0, 0], [30, 0]), circle(2, 0, 0, 4)];
    expect(nextKinds(shapes, 'tangent', []).sort()).toEqual(['arc', 'line']);
    expect(nextKinds(shapes, 'tangent', [edge(1)])).toEqual(['arc']);
    expect(nextKinds(shapes, 'parallel', [edge(1)])).toEqual(['line']);
    expect(nextKinds(shapes, 'horizontal', [edge(1)])).toEqual([]);
  });
  it('a formula-sized circle is left alone', () => {
    expect(refKind([{ id: 1, type: 'circle', m: [0, 0], r: 'w/2' }], edge(1))).toBe(null);
  });
  it('a large sketch solves quickly', () => {
    let s = {
      shapes: Array.from({ length: 24 }, (_, i) => rect(i + 1, i * 12, 0, i * 12 + 10, 8 + (i % 3))),
      constraints: [],
    };
    for (let i = 1; i < 24; i++) s = addConstraint(s.shapes, s.constraints, 'equal', [edge(1, 1), edge(i + 1, 1)]);
    s = addConstraint(s.shapes, s.constraints, 'dimension', [edge(1, 1)], 8);
    const t = performance.now();
    s = setDimension(s.shapes, s.constraints, 23, 14);
    expect(performance.now() - t).toBeLessThan(1500);
    for (const r of s.shapes) expect(r.b[1] - r.a[1]).toBeCloseTo(14, 3);
  });
});
