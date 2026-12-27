import { expect, it } from 'vitest';
import { distance } from '../src/sketch/geometry.js';
import { addConstraint, freedom, solve } from '../src/sketch/constraints.js';
import { offsetShape } from '../src/sketch/offset.js';
import { findTrim, trim } from '../src/sketch/trim.js';
import { pathPoint } from '../src/sketch/path.js';

// Deterministic random numbers
function random(seed) {
  let s = seed;
  return (a = 1, b = 0) => {
    s = (s * 16807) % 2147483647;
    return b + (s / 2147483647) * (a - b);
  };
}

it('random sketches: accepted relations hold together, refused ones leave the drawing alone', () => {
  const types = [
    'horizontal',
    'vertical',
    'parallel',
    'perpendicular',
    'equal',
    'tangent',
    'concentric',
    'coincident',
    'midpoint',
    'fixed',
    'dimension',
  ];
  let accepted = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const r = random(seed * 7919);
    const p = () => [Math.round(r(60, -60)), Math.round(r(60, -60))];
    const shapes = [
      { id: 1, type: 'polygon', n: [p(), p(), p(), p()] },
      { id: 2, type: 'circle', m: p(), r: r(20, 3) },
      { id: 3, type: 'rect', a: [0, 0], b: [r(50, 10), r(50, 10)] },
      { id: 4, type: 'polygon', n: [p(), [...p(), r(0.8, 0.1)], p()], isOpen: true },
      { id: 5, type: 'slot', a: p(), b: p(), r: r(8, 2) },
      { id: 6, type: 'regular', m: p(), r: r(20, 5), k: 6, angle: r(60) },
    ];
    let s = { shapes, constraints: [] };
    for (let i = 0; i < 14; i++) {
      const pick = () => [1 + Math.floor(r(6)), r(1) < 0.6 ? 'edge' : 'point', Math.floor(r(3))];
      const type = types[Math.floor(r(types.length))];
      const refs = r(1) < 0.35 ? [pick()] : [pick(), pick()];
      const before = JSON.stringify(s);
      try {
        s = addConstraint(s.shapes, s.constraints, type, refs);
        accepted++;
        expect(solve(s.shapes, s.constraints).error).toBeLessThan(1e-4);
        expect(freedom(s.shapes, s.constraints)).toBeGreaterThanOrEqual(0);
      } catch (e) {
        if (e.name === 'AssertionError') throw e;
        expect(e.message).not.toMatch(/undefined|null|NaN|not a function|Cannot/);
        expect(JSON.stringify(s)).toBe(before);
      }
    }
  }
  expect(accepted).toBeGreaterThan(130);
}, 60000);

it('random offsets keep their distance from the original', () => {
  let made = 0;
  for (let seed = 1; seed <= 80; seed++) {
    const r = random(seed * 104729);
    const count = 4 + Math.floor(r(5));
    const n = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * 2 * Math.PI;
      const q = r(30, 10);
      return [q * Math.cos(a), q * Math.sin(a), ...(r(1) < 0.35 ? [r(0.5, -0.5)] : [])];
    });
    const dense = pathPoint(n).flatMap((p, i, l) => {
      const q = l[(i + 1) % l.length];
      const steps = Math.ceil(distance(p, q) / 0.15);
      return Array.from({ length: steps }, (_, j) => [
        p[0] + ((q[0] - p[0]) * j) / steps,
        p[1] + ((q[1] - p[1]) * j) / steps,
      ]);
    });
    const d = r(6, -6);
    let parts;
    try {
      parts = offsetShape({ type: 'polygon', n }, d, { round: true });
    } catch (e) {
      expect(e.message).toMatch(d < 0 ? /yok oluyor|Kendini kesen/ : /Kendini kesen/);
      continue;
    }
    made++;
    for (const s of parts) {
      expect(s.isOpen).toBeUndefined();
      for (const p of pathPoint(s.n))
        expect(Math.min(...dense.map(q => distance(p, q)))).toBeGreaterThan(Math.abs(d) - 0.02);
    }
  }
  expect(made).toBeGreaterThan(50);
}, 60000);

it('random trims never lose or invent lines', () => {
  for (let seed = 1; seed <= 80; seed++) {
    const r = random(seed * 15485863);
    const p = () => [r(30, -30), r(30, -30)];
    let shapes = [
      { id: 1, type: 'circle', m: p(), r: r(20, 6) },
      { id: 2, type: 'polygon', n: [p(), [...p(), r(0.6, -0.6)], p(), p()] },
      { id: 3, type: 'rect', a: [-15, -12], b: [r(25, 5), r(25, 5)] },
      { id: 4, type: 'slot', a: p(), b: p(), r: r(8, 2) },
    ];
    const total = l => l.reduce((a, s) => a + size(s), 0);
    for (let i = 0; i < 6; i++) {
      const cut = findTrim(shapes, p(), 60);
      if (!cut) break;
      const removed = pieceSize(cut.piece);
      const before = total(shapes);
      shapes = trim(shapes, [], cut).shapes;
      expect(Math.abs(before - removed - total(shapes))).toBeLessThan(0.02 + before * 1e-3);
      expect(new Set(shapes.map(s => s.id)).size).toBe(shapes.length);
    }
  }
  function pieceSize(e) {
    return e.center ? Math.abs(e.sweep) * e.radius : distance(e.a, e.b);
  }
  function size(s) {
    if (s.type === 'circle') return 2 * Math.PI * s.r;
    if (s.type === 'rect') return 2 * (s.b[0] - s.a[0] + s.b[1] - s.a[1]);
    if (s.type === 'slot') return 2 * Math.PI * s.r + 2 * distance(s.a, s.b);
    const n = pathPoint(s.n, s.isOpen);
    return n.reduce((a, q, i) => (i < n.length - 1 || !s.isOpen ? a + distance(q, n[(i + 1) % n.length]) : a), 0);
  }
}, 60000);
