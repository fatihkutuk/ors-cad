import { describe, expect, it } from 'vitest';
import { createSketch, mirror, translate } from '../src/sketch/model.js';
import { dimensionGraphic, relationMarks } from '../src/sketch/annotations.js';
import { measure, solve } from '../src/sketch/constraints.js';
import { pickRef } from '../src/sketch/picking.js';
import { boxSizes, panelFields } from '../src/sketch/sizes.js';
import { findTrim } from '../src/sketch/trim.js';

const rectangle = { type: 'rect', a: [0, 0], b: [40, 20] };
const circle = { type: 'circle', m: [10, 10], r: 3 };
const old = {
  shapes: [
    rectangle,
    circle,
    {
      type: 'polygon',
      n: [
        [0, 30],
        [10, 30, 0.4],
        [20, 40],
      ],
      isOpen: true,
    },
  ],
};
const edge = (id, i) => [id, 'edge', i];

describe('sketch model', () => {
  it('opens old sketches without changing them', () => {
    const s = createSketch(old);
    expect(s.shapes.map(({ id, ...rest }) => rest)).toEqual(old.shapes);
    expect(new Set(s.shapes.map(q => q.id)).size).toBe(3);
    expect(s.isChanged).toBe(false);
    expect(s.value().constraints).toBeUndefined();
  });
  it('repairs repeated ids', () => {
    const s = createSketch({
      shapes: [
        { ...rectangle, id: 1 },
        { ...circle, id: 1 },
      ],
    });
    expect(new Set(s.shapes.map(q => q.id)).size).toBe(2);
  });
  it('undo and redo restore shapes and relations together', () => {
    const s = createSketch(old);
    s.change(() => s.relate('dimension', [edge(1, 0)], 50));
    const after = JSON.stringify(s.value());
    expect(s.undo()).toBe(true);
    expect(s.constraints).toHaveLength(0);
    expect(s.shapes[0].b).toEqual([40, 20]);
    s.redo();
    expect(JSON.stringify(s.value())).toBe(after);
    expect(s.redo()).toBe(false);
  });
  it('a refused relation leaves no undo step', () => {
    const s = createSketch(old);
    s.change(() => s.relate('fixed', [edge(1, 0)]));
    expect(() => s.change(() => s.relate('dimension', [edge(1, 0)], 90))).toThrow(/sabit/);
    s.undo();
    expect(s.canUndo).toBe(false);
  });
  it('moving a shape carries what is attached to it', () => {
    const s = createSketch(old);
    s.relate('dimension', [[2, 'point', 0], edge(1, 3)]);
    s.relate('dimension', [[2, 'point', 0], edge(1, 0)]);
    expect(s.replace(translate(s.shapeAt(1), 15, 7))).toBe(true);
    expect(s.shapeAt(2).m).toEqual([expect.closeTo(25, 3), expect.closeTo(17, 3)]);
  });
  it('a copy keeps its own dimensions and gets a new id', () => {
    const s = createSketch(old);
    s.relate('dimension', [edge(1, 0)]);
    s.relate('dimension', [[2, 'point', 0], edge(1, 3)]);
    const id = s.duplicate(1);
    expect(s.shapes.filter(q => q.id === id)).toHaveLength(1);
    expect(s.constraints).toHaveLength(3);
    expect(solve(s.shapes, s.constraints).ok).toBe(true);
  });
  it.each([
    [0, 45],
    [3, 45],
    [0, 30],
    [2, -20],
  ])('a rectangle with corner %s turned by %s keeps its sizes', (yr, angle) => {
    const s = createSketch({ shapes: [{ ...rectangle, ...(yr ? { yr } : {}) }] });
    s.relate('dimension', [edge(1, 0), edge(1, 2)]);
    s.begin();
    expect(s.rotate(structuredClone(s.shapeAt(1)), angle)).toBe(true);
    s.end();
    const across = yr ? [edge(1, 0), edge(1, 4)] : [edge(1, 0), edge(1, 2)];
    expect(measure(s.shapes, across).value).toBeCloseTo(20, 3);
    s.setDimension(0, 26);
    expect(measure(s.shapes, across).value).toBeCloseTo(26, 3);
    expect(solve(s.shapes, s.constraints).error).toBeLessThan(1e-4);
  });
  it('a quarter turn moves the relations with the sides', () => {
    const s = createSketch(old);
    s.relate('dimension', [edge(1, 0)]);
    expect(s.rotate(s.shapeAt(1), 90)).toBe(true);
    expect(measure(s.shapes, s.constraints[0].refs).value).toBeCloseTo(40, 5);
    expect(s.shapeAt(1).type).toBe('rect');
  });
  it('a trimmed rectangle stays level', () => {
    const s = createSketch({ shapes: [rectangle, { type: 'rect', a: [10, 10], b: [30, 50] }] });
    s.trim(findTrim(s.shapes, [20, 20], 1));
    const shape = s.shapes.find(q => q.type === 'polygon');
    expect(s.constraints.map(c => c.refs[0][2]).sort()).toEqual(shape.n.slice(1).map((_, i) => i));
    expect(solve(s.shapes, s.constraints).ok).toBe(true);
  });
  it('mirrors every kind of shape', () => {
    expect(mirror(rectangle, 0)).toMatchObject({ a: [-40, 0], b: [0, 20] });
    expect(mirror(old.shapes[2], 1).n[1]).toEqual([10, -30, -0.4]);
  });
});

describe('sketch window helpers', () => {
  it('points win over edges, edges over axes', () => {
    const { shapes } = createSketch(old);
    expect(pickRef(shapes, [0.4, 0.3], 1, ['point', 'line'])).toEqual([1, 'point', 0]);
    expect(pickRef(shapes, [20, 0.3], 1, ['point', 'line'])).toEqual([1, 'edge', 0]);
    expect(pickRef(shapes, [-20, 0.3], 1, ['point', 'line'])).toEqual(['xAxis']);
    expect(pickRef(shapes, [13.2, 10], 1, ['arc'])).toEqual([2, 'edge', 0]);
    expect(pickRef(shapes, [100, 100], 1, ['line'])).toBe(null);
  });
  it('every dimension kind can be drawn', () => {
    const s = createSketch({
      shapes: [
        rectangle,
        circle,
        { ...circle, m: [30, 8] },
        {
          type: 'polygon',
          n: [
            [50, 0],
            [70, 0],
            [60, 30],
          ],
        },
      ],
    });
    const refs = [
      [edge(1, 0)],
      [edge(2, 0)],
      [edge(2, 0), edge(3, 0)],
      [[2, 'point', 0], edge(1, 3)],
      [edge(1, 0), edge(1, 2)],
      [edge(4, 0), edge(4, 1)],
    ];
    for (const r of refs) {
      const c = { type: 'dimension', refs: r, ...measure(s.shapes, r) };
      const g = dimensionGraphic(s.shapes, c, 0.1);
      expect([...g.label, ...g.lines.flat(2), ...g.arrows.flat(2)].every(Number.isFinite)).toBe(true);
    }
  });
  it('marks on one edge do not cover each other', () => {
    const s = createSketch({ shapes: [old.shapes[2], rectangle] });
    s.relate('horizontal', [edge(1, 0)]);
    s.relate('equal', [edge(1, 0), edge(2, 1)]);
    const marks = relationMarks(s.shapes, s.constraints, 0.1);
    expect(marks).toHaveLength(3);
    expect(Math.hypot(marks[0].at[0] - marks[1].at[0], marks[0].at[1] - marks[1].at[1])).toBeGreaterThan(1.9);
  });
  it('typed sizes are what is read back', () => {
    for (const s of [
      rectangle,
      circle,
      { type: 'slot', a: [0, 0], b: [20, 10], r: 4 },
      { type: 'regular', m: [0, 0], r: 8, k: 6, angle: 10 },
      {
        type: 'polygon',
        n: [
          [0, 30],
          [10, 30],
          [20, 40],
        ],
        isOpen: true,
      },
    ]) {
      for (const f of [...boxSizes(s), ...panelFields(s)]) expect(f.read(f.write(17))).toBeCloseTo(17, 2);
    }
  });
});
