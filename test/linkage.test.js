// Linkage solver and couplings against closed-form results.
import { describe, expect, it } from 'vitest';
import { createLinkage, crankTurnsFully, pointOn, reachableRange } from '../src/motion/linkage.js';
import {
  camLift,
  camOutline,
  genevaAngle,
  genevaCentre,
  ratchetStep,
  screwTravel,
  universalAngle,
} from '../src/motion/couplings.js';

const TAU = Math.PI * 2;

function crankSlider(r, l, offset = 0) {
  const reach = Math.sqrt(l * l - offset * offset);
  return createLinkage({
    bodies: { crank: [0, 0, 0], rod: [r, 0, Math.asin(-offset / l) * -1], slider: [r + reach, offset, 0] },
    joints: [
      {
        type: 'pin',
        a: 'ground',
        b: 'crank',
        at: [
          [0, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'crank',
        b: 'rod',
        at: [
          [r, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'rod',
        b: 'slider',
        at: [
          [l, 0],
          [0, 0],
        ],
      },
      {
        type: 'slide',
        a: 'ground',
        b: 'slider',
        line: [
          [0, offset],
          [1, 0],
        ],
        at: [0, 0],
      },
    ],
    drivers: [{ type: 'turn', body: 'crank' }],
  });
}

function fourBar(a, b, c, d) {
  // Crank a at the origin, rocker c on (d, 0), coupler b
  const start = 1;
  const p = [a * Math.cos(start), a * Math.sin(start)];
  const dx = d - p[0];
  const dy = -p[1];
  const s = Math.hypot(dx, dy);
  const lift = Math.acos((b * b + s * s - c * c) / (2 * b * s));
  const coupler = Math.atan2(dy, dx) + lift;
  const joint = [p[0] + b * Math.cos(coupler), p[1] + b * Math.sin(coupler)];
  const rocker = Math.atan2(joint[1], joint[0] - d);
  return createLinkage({
    bodies: { crank: [0, 0, start], coupler: [...p, coupler], rocker: [d, 0, rocker] },
    joints: [
      {
        type: 'pin',
        a: 'ground',
        b: 'crank',
        at: [
          [0, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'ground',
        b: 'rocker',
        at: [
          [d, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'crank',
        b: 'coupler',
        at: [
          [a, 0],
          [0, 0],
        ],
      },
      {
        type: 'pin',
        a: 'coupler',
        b: 'rocker',
        at: [
          [b, 0],
          [c, 0],
        ],
      },
    ],
    drivers: [{ type: 'turn', body: 'crank' }],
  });
}

describe('linkage solver', () => {
  it('crank slider position equals the closed form, also with an offset', () => {
    for (const [r, l, e] of [
      [20, 60, 0],
      [15, 50, 8],
    ]) {
      const pose = crankSlider(r, l, e).motion(0, TAU, { periodic: true });
      for (let i = 0; i < 97; i++) {
        const q = (i / 97) * 3 * TAU - TAU;
        const x = r * Math.cos(q) + Math.sqrt(l * l - (e - r * Math.sin(q)) ** 2);
        expect(pose(q).slider[0]).toBeCloseTo(x, 7);
        expect(pose(q).slider[1]).toBeCloseTo(e, 7);
      }
    }
  });

  it('four-bar satisfies the Freudenstein equation over a full turn', () => {
    const [a, b, c, d] = [15, 45, 35, 50];
    expect(crankTurnsFully(a, b, c, d)).toBe(true);
    const linkage = fourBar(a, b, c, d);
    const pose = linkage.motion(1, 1 + TAU, { periodic: true });
    const k1 = d / a;
    const k2 = d / c;
    const k3 = (a * a - b * b + c * c + d * d) / (2 * a * c);
    for (let i = 0; i < 100; i++) {
      const q = (i / 100) * TAU;
      const p = pose(q);
      const t = p.rocker[2];
      expect(k1 * Math.cos(t) - k2 * Math.cos(q) + k3 - Math.cos(q - t)).toBeCloseTo(0, 7);
      const joint = pointOn(p.coupler, [b, 0]);
      expect(Math.hypot(joint[0] - d, joint[1])).toBeCloseTo(c, 7);
    }
  });

  it('dead points of a double rocker are found where the links stretch out', () => {
    const [a, b, c, d] = [40, 30, 35, 60];
    expect(crankTurnsFully(a, b, c, d)).toBe(false);
    const linkage = fourBar(a, b, c, d);
    const [low, high] = reachableRange(linkage, 1, -TAU, TAU);
    const limit = Math.acos((a * a + d * d - (b + c) ** 2) / (2 * a * d));
    expect(high).toBeCloseTo(limit, 4);
    expect(low).toBeLessThan(1);
    expect(() => linkage.motion(1, 1 + TAU)).toThrow(/stops/);
  });

  it('pin in slot gives the quick return angle', () => {
    const [r, d] = [15, 40];
    const linkage = createLinkage({
      bodies: { crank: [0, d, 0], lever: [0, 0, Math.atan2(d, r)] },
      joints: [
        {
          type: 'pin',
          a: 'ground',
          b: 'crank',
          at: [
            [0, d],
            [0, 0],
          ],
        },
        {
          type: 'pin',
          a: 'ground',
          b: 'lever',
          at: [
            [0, 0],
            [0, 0],
          ],
        },
        {
          type: 'slot',
          a: 'lever',
          b: 'crank',
          line: [
            [0, 0],
            [1, 0],
          ],
          at: [r, 0],
        },
      ],
      drivers: [{ type: 'turn', body: 'crank' }],
    });
    const pose = linkage.motion(0, TAU, { periodic: true });
    for (let i = 0; i < 50; i++) {
      const q = (i / 50) * TAU;
      expect(pose(q).lever[2]).toBeCloseTo(Math.atan2(d + r * Math.sin(q), r * Math.cos(q)), 7);
    }
  });

  it('a wrong number of equations is an error, not a guess', () => {
    const linkage = createLinkage({ bodies: { a: [0, 0, 0] }, joints: [], drivers: [{ type: 'turn', body: 'a' }] });
    expect(() => linkage.solve(0)).toThrow(/equations/);
  });
});

describe('couplings', () => {
  it('Geneva wheel turns one slot per turn and holds still in between', () => {
    for (const n of [4, 5, 6, 8]) {
      const half = Math.PI / n;
      const engage = Math.PI / 2 - half;
      expect(genevaAngle(0, n)).toBeCloseTo(0, 12);
      expect(genevaAngle(engage, n)).toBeCloseTo(-half, 9);
      expect(genevaAngle(engage + 0.3, n)).toBeCloseTo(-half, 9);
      expect(genevaAngle(TAU, n)).toBeCloseTo(-2 * half, 9);
      const r = 10;
      const centre = genevaCentre(r, n);
      for (const q of [-0.5 * engage, 0.2, 0.8 * engage]) {
        // Direction from the wheel centre (centre, 0) to the pin
        const pin = [r * Math.cos(q) - centre, r * Math.sin(q)];
        expect(genevaAngle(q, n)).toBeCloseTo(Math.atan2(-pin[1], -pin[0]), 9);
      }
    }
  });

  it('cam outline keeps the roller in touch for every angle', () => {
    const lift = q => camLift(q, 8);
    const [base, roller] = [14, 5];
    const outline = camOutline(lift, base, roller, 720);
    for (let i = 0; i < 36; i++) {
      const q = (i / 36) * TAU;
      const centre = [0, base + roller + lift(q)];
      const gap = Math.min(
        ...outline.map(([x, y]) => {
          const px = x * Math.cos(q) - y * Math.sin(q);
          const py = x * Math.sin(q) + y * Math.cos(q);
          return Math.hypot(px - centre[0], py - centre[1]);
        }),
      );
      expect(gap).toBeCloseTo(roller, 1);
    }
  });

  it('screw, ratchet and universal joint', () => {
    expect(screwTravel(3 * TAU, 8)).toBeCloseTo(24, 12);
    const teeth = 12;
    expect(ratchetStep(0.5, teeth).wheel).toBeCloseTo(TAU / teeth, 12);
    expect(ratchetStep(0.8, teeth).wheel).toBeCloseTo(TAU / teeth, 12);
    expect(ratchetStep(3, teeth).wheel).toBeCloseTo((3 * TAU) / teeth, 12);
    expect(ratchetStep(3, teeth).arm).toBeCloseTo(0, 12);
    const bend = 0.5;
    expect(universalAngle(Math.PI / 2, bend)).toBeCloseTo(Math.PI / 2, 12);
    expect(Math.tan(universalAngle(0.7, bend))).toBeCloseTo(Math.tan(0.7) / Math.cos(bend), 12);
    expect(universalAngle(TAU + 0.1, bend)).toBeGreaterThan(TAU);
  });
});
