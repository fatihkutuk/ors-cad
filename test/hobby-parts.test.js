// Takım parçaları birbirine uyuyor mu: kapak kutuya, fiş konektöre, çark gövdeye, kol plakaya, çene çeneye
import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { ENCLOSURES, CONNECTORS } from '../src/parts/enclosures.js';
const wasm = await Module();
wasm.setup();
const K = createKernel(wasm),
  M = wasm.Manifold;
const make = (type, p = {}, position = [0, 0, 0], rotation = [0, 0, 0]) =>
    K.single({ type, p, position, rotation }, []).m,
  shared = (a, b) => Math.max(0, a.intersect(b).volume());
const box = (x, y, z, X, Y, Z) => M.cube([X, Y, Z], true).translate([x, y, z + Z / 2]);
describe('hobi takımları', () => {
  for (const [no, C] of Object.entries(ENCLOSURES))
    it(`${C.name} kutusu: kart, fişler ve kapak sığar`, () => {
      const l = make('enclosure', { board: no }).decompose(),
        o = m => m.boundingBox();
      expect(l.length).toBe(2);
      const [g, kp] = o(l[0]).min[1] < o(l[1]).min[1] ? l : [l[1], l[0]],
        b = o(g),
        y = (b.min[1] + b.max[1]) / 2,
        D = b.max[1] - b.min[1],
        body = g.translate([0, -y, 0]),
        lid = kp
          .translate([0, y, 0])
          .rotate([0, 180, 0])
          .translate([0, 0, b.max[2] + 2]);
      expect(shared(body, lid)).toBeLessThan(0.5);
      const z0 = 2 + 5 + 1.6,
        [X, Y] = C.b,
        extra = C.extra || 0;
      expect(shared(body, box(-extra / 2, 0, z0 - 1.6, X - extra, Y, 1.6)), 'board').toBeLessThan(0.5);
      expect(shared(lid, box(0, 0, z0, X - 1, Y - 1, 12)), 'kapak karta değiyor').toBeLessThan(0.5);
      const closed = body.add(lid),
        W = b.max[0] - b.min[0];
      for (const [side, q] of [
        ['a', C.a],
        ['s', C.s],
        ['l', C.l],
      ])
        for (const [t, m] of q) {
          const [w, a, u] = CONNECTORS[t],
            n = w - 0.6,
            h = u - a - 0.4,
            plugSpace =
              side === 'a'
                ? box(m - X / 2, -D / 2, z0 + a + 0.2, n, 12, h)
                : box(((side === 's' ? 1 : -1) * W) / 2, m - Y / 2, z0 + a + 0.2, 12, n, h);
          expect(
            shared(closed, plugSpace.trimByPlane([0, 0, 1], 2.1).subtract(box(0, 0, 0, X, Y, z0))),
            `${t} ${m}`,
          ).toBeLessThan(0.5);
        }
    });
  it('sağ ve sol çenenin dişleri kavrar, parmaklar ortada buluşur', () => {
    const a = make('gripperJaw'),
      b = make('gripperJaw', { side: 'right' }, [30, 0, 0]);
    expect(shared(a, b)).toBeLessThan(1);
    const top = m => m.trimByPlane([0, 1, 0], 40).boundingBox();
    expect(top(b).min[0] - top(a).max[0]).toBeGreaterThan(0.2);
    expect(top(b).min[0] - top(a).max[0]).toBeLessThan(1);
  });
  it('peristaltik pompa: rotor gövdede döner, kapak vidaları denk gelir', () => {
    const g = make('peristalticBody'),
      r = make('peristalticRotor', {}, [0, 0, 4.3]);
    for (const a of [0, 40, 80]) expect(shared(g, r.rotate([0, 0, a]))).toBeLessThan(0.5);
    const k = make('peristalticCover').boundingBox(),
      o = g.boundingBox();
    for (const i of [0, 1]) {
      expect(k.min[i]).toBeCloseTo(o.min[i], 2);
      expect(k.max[i]).toBeCloseTo(o.max[i], 2);
    }
  });
  it('santrifüj pompa: çark gövdede döner, kapak örter', () => {
    const g = make('pumpVolute'),
      c = make('impeller', {}, [0, 0, 7.4]);
    for (const a of [0, 25]) expect(shared(g, c.rotate([0, 0, a]))).toBeLessThan(0.5);
  });
  it('dişli pompa: iki dişli gövdede döner', () => {
    const g = make('gearPumpBody'),
      t = g.boundingBox(),
      C = 27,
      d = x => make('gear', { module: 1.5, z: 18, h: 9.8, shaft: 5 }, [x, 0, 0]);
    const m = d(-C / 2);
    let z = 0;
    while (z < 12 && shared(g, m.translate([0, 0, z])) > 0.5) z += 0.5;
    expect(z).toBeLessThan(t.max[2] - 9.5);
  });
  it('drone: dört kol çakışmadan plakaya oturur, vidalar ikisinden de geçer', () => {
    const p = make('droneBottomPlate'),
      D = { 3: 145, 5: 225, 7: 330 };
    for (const s of ['3', '5', '7']) {
      const linkArm = a =>
          make('droneArm', { s })
            .translate([D[s] / 4, 0, 0])
            .rotate([0, 0, a]),
        k = [45, 135, 225, 315].map(linkArm);
      expect(shared(k[0], k[1])).toBeLessThan(0.5);
      expect(shared(k[0], k[2])).toBeLessThan(0.5);
      for (const r of [13, 15.25 * Math.SQRT2, 30]) {
        const v = M.cylinder(20, 1.5, 1.5, 24).translate([r, 0, -5]).rotate([0, 0, 45]);
        expect(shared(v, p) + shared(v, k[0]), `${s} inç ${r}`).toBeLessThan(0.01);
      }
    }
  });
});
