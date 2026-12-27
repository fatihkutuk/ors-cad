import { describe, expect, it } from 'vitest';
import { distance } from '../src/sketch/geometry.js';
import { addConstraint, measure } from '../src/sketch/constraints.js';
import { offsetDistance, offsetShape } from '../src/sketch/offset.js';
import { findTrim, trim } from '../src/sketch/trim.js';
import { pathPoint } from '../src/sketch/path.js';

const line = (id, ...n) => ({ id, type: 'polygon', n, isOpen: true });
const poly = (id, ...n) => ({ id, type: 'polygon', n });
const rect = (id, x0, y0, x1, y1) => ({ id, type: 'rect', a: [x0, y0], b: [x1, y1] });
const circle = (id, x, y, r) => ({ id, type: 'circle', m: [x, y], r });
const cutAt = (shapes, p, constraints = []) => trim(shapes, constraints, findTrim(shapes, p, 1));
const area = s => {
  const p = pathPoint(s.n);
  return Math.abs(p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - q[1] * p[(i + 1) % p.length][0], 0) / 2);
};

describe('trim', () => {
  it('removes the middle of a line between two crossings', () => {
    const shapes = [line(1, [0, 0], [10, 0]), line(2, [3, -5], [3, 5]), line(3, [7, -5], [7, 5])];
    const r = cutAt(shapes, [5, 0]);
    expect(r.shapes).toHaveLength(4);
    expect(r.shapes[0].n).toEqual([
      [0, 0],
      [3, 0],
    ]);
    expect(r.shapes[1].n).toEqual([
      [7, 0],
      [10, 0],
    ]);
  });
  it('drops the length of a trimmed edge but keeps its direction', () => {
    let s = { shapes: [line(1, [0, 0], [10, 0]), line(2, [3, -5], [3, 5])], constraints: [] };
    s = addConstraint(s.shapes, s.constraints, 'dimension', [[1, 'edge', 0]]);
    s = addConstraint(s.shapes, s.constraints, 'horizontal', [[1, 'edge', 0]]);
    const r = cutAt(s.shapes, [8, 0], s.constraints);
    expect(r.constraints.map(c => c.type)).toEqual(['horizontal']);
    expect(measure(r.shapes, [[1, 'edge', 0]]).value).toBeCloseTo(3, 6);
  });
  it('cuts a circle and keeps the other half', () => {
    const r = cutAt([circle(1, 0, 0, 5), line(2, [-10, 0], [10, 0])], [0, 5]);
    const half = r.shapes[0];
    expect(half.isOpen).toBe(true);
    expect(Math.min(...pathPoint(half.n, true).map(p => p[1]))).toBeCloseTo(-5, 2);
    expect(Math.max(...pathPoint(half.n, true).map(p => p[1]))).toBeCloseTo(0, 6);
  });
  it('a tangent line does not cut a circle in two', () => {
    const r = cutAt([circle(1, 0, 0, 5), line(2, [-10, 5], [10, 5])], [0, -5]);
    expect(r.shapes).toHaveLength(1);
  });
  it('two overlapping circles become one closed outline', () => {
    let s = { shapes: [circle(1, 0, 0, 10), circle(2, 12, 0, 10)], constraints: [] };
    s = cutAt(s.shapes, [10, 0]);
    s = cutAt(s.shapes, [2, 0]);
    expect(s.shapes).toHaveLength(1);
    expect(s.shapes[0].isOpen).toBeUndefined();
    const lens = 2 * 100 * Math.acos(0.6) - (12 / 2) * Math.sqrt(400 - 144);
    expect(area(s.shapes[0])).toBeCloseTo(2 * Math.PI * 100 - lens, -1);
  });
  it('an L is made from two rectangles', () => {
    let shapes = [rect(1, 0, 0, 40, 10), rect(2, 0, 0, 10, 30)];
    shapes = [rect(1, 0, 0, 40, 10), rect(2, 5, 5, 15, 30)];
    for (const p of [
      [10, 5],
      [5, 7],
      [15, 7],
      [10, 10],
    ])
      shapes = cutAt(shapes, p).shapes;
    expect(shapes).toHaveLength(1);
    expect(shapes[0].isOpen).toBeUndefined();
    expect(area(shapes[0])).toBeCloseTo(400 + 200, 6);
  });
  it('an edge without crossings goes completely', () => {
    const r = cutAt([rect(1, 0, 0, 10, 10)], [5, 10]);
    expect(r.shapes[0].n).toHaveLength(4);
    expect(r.shapes[0].isOpen).toBe(true);
  });
  it('concentric survives on the remaining arc', () => {
    const s = addConstraint([circle(1, 0, 0, 5), circle(2, 1, 1, 2), line(3, [-10, 0], [10, 0])], [], 'concentric', [
      [2, 'edge', 0],
      [1, 'edge', 0],
    ]);
    const r = cutAt(s.shapes, [s.shapes[0].m[0], s.shapes[0].m[1] + 5], s.constraints);
    expect(r.constraints).toHaveLength(1);
  });
  it('nothing near the pointer', () => expect(findTrim([circle(1, 0, 0, 5)], [30, 30], 1)).toBe(null));
});

describe('offset', () => {
  it('simple shapes stay simple', () => {
    expect(offsetShape(circle(1, 2, 3, 5), 2)).toEqual([{ type: 'circle', m: [2, 3], r: 7 }]);
    expect(offsetShape(rect(1, 0, 0, 40, 20), 3)[0]).toMatchObject({ a: [-3, -3], b: [43, 23] });
    expect(offsetShape(rect(1, 0, 0, 40, 20), 3, { round: true })[0].yr).toBe(3);
    expect(offsetShape({ ...rect(1, 0, 0, 40, 20), yr: 5 }, -2)[0].yr).toBe(3);
    expect(offsetShape({ type: 'regular', m: [0, 0], r: 10, k: 6, angle: 0 }, 2)[0].r).toBeCloseTo(12.3094, 4);
  });
  it('too far inside is an error', () => {
    expect(() => offsetShape(poly(1, [0, 0], [10, 0], [10, 10], [0, 10]), -6)).toThrow(/yok oluyor/);
    expect(() => offsetShape(circle(1, 0, 0, 5), -5)).toThrow();
    expect(() => offsetShape(poly(1, [0, 0], [10, 0], [10, 10], [0, 10]), -30)).toThrow();
  });
  it('sharp and rounded corners', () => {
    const square = poly(1, [0, 0], [10, 0], [10, 10], [0, 10]);
    const sharp = offsetShape(square, 2);
    expect(sharp).toHaveLength(1);
    expect(sharp[0].n).toHaveLength(4);
    expect(area(sharp[0])).toBeCloseTo(196, 6);
    const round = offsetShape(square, 2, { round: true })[0];
    expect(round.n).toHaveLength(8);
    expect(area(round)).toBeCloseTo(100 + 80 + Math.PI * 4, 0);
  });
  it('drawing direction does not matter', () => {
    expect(area(offsetShape(poly(1, [0, 10], [10, 10], [10, 0], [0, 0]), -2)[0])).toBeCloseTo(36, 6);
  });
  it('an L shape, inside and outside', () => {
    const l = poly(1, [0, 0], [40, 0], [40, 10], [10, 10], [10, 30], [0, 30]);
    expect(area(offsetShape(l, -2)[0])).toBeCloseTo(36 * 6 + 6 * 20, 5);
    expect(area(offsetShape(l, 2)[0])).toBeCloseTo(44 * 14 + 14 * 20, 5);
  });
  it('a narrow waist splits into two shapes', () => {
    const waist = poly(
      1,
      [0, 0],
      [20, 0],
      [20, 8],
      [30, 8],
      [30, 0],
      [50, 0],
      [50, 20],
      [30, 20],
      [30, 12],
      [20, 12],
      [20, 20],
      [0, 20],
    );
    const parts = offsetShape(waist, -3);
    expect(parts).toHaveLength(2);
    for (const p of parts) expect(area(p)).toBeCloseTo(14 * 14, 5);
  });
  it('arcs shrink and vanish', () => {
    const k = Math.tan(Math.PI / 8);
    const tab = poly(1, [0, 0], [20, 0], [20, 10, k], [15, 15], [0, 15]);
    expect(offsetShape(tab, -2)[0].n.filter(p => p[2])).toHaveLength(1);
    const deep = offsetShape(tab, -6)[0];
    expect(deep.n.filter(p => p[2])).toHaveLength(0);
    expect(area(deep)).toBeCloseTo(8 * 3, 3);
  });
  it('every point of the result is exactly d away', () => {
    const blob = poly(1, [0, 0, -0.2], [30, 0, 0.5], [40, 20], [22, 14], [10, 30, 0.3], [-5, 12]);
    const original = pathPoint(blob.n).flatMap((p, i, l) => {
      const q = l[(i + 1) % l.length];
      return Array.from({ length: 40 }, (_, j) => [p[0] + ((q[0] - p[0]) * j) / 40, p[1] + ((q[1] - p[1]) * j) / 40]);
    });
    for (const d of [-3, -1.5, 2, 6]) {
      for (const s of offsetShape(blob, d, { round: true })) {
        for (const p of pathPoint(s.n))
          expect(Math.abs(Math.min(...original.map(q => distance(p, q))) - Math.abs(d))).toBeLessThan(0.03);
      }
    }
  });
  it('open lines move to one side', () => {
    const [s] = offsetShape(line(1, [0, 0], [20, 0], [20, 20]), 3);
    expect(s.isOpen).toBe(true);
    expect(s.n).toEqual([
      [0, -3],
      [23, -3],
      [23, 20],
    ]);
    expect(offsetShape(line(1, [0, 0], [20, 0], [20, 20]), -3)[0].n).toEqual([
      [0, 3],
      [17, 3],
      [17, 20],
    ]);
  });
  it('the pointer side gives the sign', () => {
    expect(offsetDistance(rect(1, 0, 0, 10, 10), [5, 13])).toBeCloseTo(3);
    expect(offsetDistance(rect(1, 0, 0, 10, 10), [5, 8])).toBeCloseTo(-2);
    expect(offsetDistance(line(1, [0, 0], [20, 0]), [5, -4])).toBeCloseTo(4);
  });
});
