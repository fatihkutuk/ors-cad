import { beforeAll, describe, expect, it } from 'vitest';
import { massOf, principalAxes, solidProperties } from '../src/modes/physics/mass.js';
import { materialOf } from '../src/modes/physics/materials.js';
import { partSolid } from '../src/modes/physics/part-solid.js';
import { rotate } from '../src/modes/physics/vector.js';
import { bodyOf, meshOf, setup } from './physics-helpers.js';

let kit;
beforeAll(async () => {
  kit = await setup();
});
const properties = solid => solidProperties(...Object.values(meshOf(solid)));
const printed = solid => partSolid(kit.wasm, ...Object.values(meshOf(solid)));
/** Allowed: one part in ten thousand. */
const near = value => expect.closeTo(value, 4 - Math.floor(Math.log10(Math.abs(value) || 1)));
const boxInertia = (x, y, z) => [
  ((y * y + z * z) * x * y * z) / 12,
  ((x * x + z * z) * x * y * z) / 12,
  ((x * x + y * y) * x * y * z) / 12,
];

describe('kütle özellikleri', () => {
  it('kutu: tasarımın uzağında bile hacim, merkez ve atalet formüldeki gibi', () => {
    const { volume, centre, inertia } = properties(kit.solids.cube([10, 20, 40]).translate([500, -300, 70]));
    expect(volume).toEqual(near(8000));
    expect(centre).toEqual([505, -290, 90].map(near));
    expect([0, 1, 2].map(axis => inertia[axis][axis])).toEqual(boxInertia(10, 20, 40).map(near));
    expect(Math.abs(inertia[0][1]) + Math.abs(inertia[1][2]) + Math.abs(inertia[0][2])).toBeLessThan(1);
  });

  it('silindir: çok köşeli prizmanın kendi formülü', () => {
    const sides = 96;
    const { volume, inertia } = properties(kit.solids.cylinder(30, 12, 12, sides, true));
    const angle = (2 * Math.PI) / sides;
    const area = (sides / 2) * 144 * Math.sin(angle);
    expect(volume).toEqual(near(area * 30));
    expect(inertia[2][2]).toEqual(near((area * 30 * 144 * (2 + Math.cos(angle))) / 6));
  });

  it('L parça ve merkezden kaçık delik: parçaların toplamı', () => {
    const corner = properties(kit.solids.cube([40, 10, 10]).add(kit.solids.cube([10, 10, 50])));
    const [first, second] = [40 * 10 * 10, 10 * 10 * 40];
    expect(corner.volume).toEqual(near(first + second));
    const middle = [(first * 20 + second * 5) / (first + second), 5, (first * 5 + second * 30) / (first + second)];
    expect(corner.centre).toEqual(middle.map(near));
    // Steiner: every box about its own middle, moved to the common one
    const turning =
      boxInertia(40, 10, 10)[1] +
      first * ((20 - middle[0]) ** 2 + (5 - middle[2]) ** 2) +
      boxInertia(10, 10, 40)[1] +
      second * ((5 - middle[0]) ** 2 + (30 - middle[2]) ** 2);
    expect(corner.inertia[1][1]).toEqual(near(turning));

    const plate = properties(
      kit.solids.cube([60, 30, 10]).subtract(kit.solids.cube([10, 10, 30]).translate([40, 10, -5])),
    );
    const [whole, hole] = [18000, 1000];
    expect(plate.volume).toEqual(near(whole - hole));
    expect(plate.centre).toEqual([(whole * 30 - hole * 45) / (whole - hole), 15, 5].map(near));
  });

  it('ana eksenler: dönmüş kutunun ataletini geri verir', () => {
    const { inertia } = properties(kit.solids.cube([10, 20, 40], true).rotate([25, 40, 70]));
    const { moments, frame } = principalAxes(inertia);
    expect([...moments].sort((a, b) => a - b)).toEqual(
      boxInertia(10, 20, 40)
        .sort((a, b) => a - b)
        .map(near),
    );
    const axes = [0, 1, 2].map(axis =>
      rotate(
        frame,
        [0, 1, 2].map(other => +(other === axis)),
      ),
    );
    for (let row = 0; row < 3; row += 1)
      for (let column = 0; column < 3; column += 1) {
        const sum = moments.reduce((total, moment, axis) => total + moment * axes[axis][row] * axes[axis][column], 0);
        expect(Math.abs(sum - inertia[row][column])).toBeLessThan(moments[0] * 1e-4);
      }
  });

  it('malzeme, doluluk ve elle yazılan ağırlık', () => {
    const solid = printed(kit.solids.cube([40, 40, 40]));
    const steel = massOf(solid, { material: materialOf('steel'), infill: 10 });
    expect(steel.mass).toEqual(near(0.5024)); // infill means nothing for steel
    const full = massOf(solid, { material: materialOf('pla'), infill: 100 }).mass;
    expect(full).toEqual(near(0.07936));
    const typed = massOf(solid, { material: materialOf('pla'), infill: 20, massInGrams: 50 });
    expect(typed.mass).toBe(0.05);
    // 20 percent of the inner cube is filled; a heavier part of the same kind is harder to turn in the same measure
    const inner = 37.6 ** 3;
    const turning = (40 ** 5 - 0.8 * 37.6 ** 5) / 6;
    expect(Math.abs(typed.inertia[0][0] / ((0.05 * turning) / (64000 - 0.8 * inner)) - 1)).toBeLessThan(0.01);
  });

  // The answers are built by hand: the part less the same part drawn 1.2 mm smaller on every side
  it('seyrek baskı: duvar ve dolgu her biçimde %1 içinde doğru', () => {
    const { cube, cylinder, sphere } = kit.solids;
    const hole = radius => cylinder(60, radius, radius, 128, true).translate([20, 20, 0]);
    const cup = (outer, inner, floor, low, high) =>
      cylinder(high - low, outer, outer, 128)
        .translate([0, 0, low])
        .subtract(cylinder(60, inner, inner, 128).translate([0, 0, floor]));
    const cases = {
      'küp 10 mm': [cube([10, 10, 10]), cube([7.6, 7.6, 7.6]).translate([1.2, 1.2, 1.2])],
      'dönmüş büyük kutu': [
        cube([200, 180, 150], true).rotate([10, 20, 30]),
        cube([197.6, 177.6, 147.6], true).rotate([10, 20, 30]),
      ],
      'ince levha': [cube([100, 60, 3], true), cube([97.6, 57.6, 0.6], true)],
      'delikli kutu': [
        cube([40, 40, 20]).subtract(hole(8)),
        cube([37.6, 37.6, 17.6]).translate([1.2, 1.2, 1.2]).subtract(hole(9.2)),
      ],
      'içinde kapalı boşluk': [
        cube([40, 40, 40], true).subtract(sphere(12, 128)),
        cube([37.6, 37.6, 37.6], true).subtract(sphere(13.2, 128)),
      ],
      'kalın tabanlı bardak': [cup(20, 15, 10, 0, 40), cup(18.8, 16.2, 8.8, 1.2, 38.8)],
    };
    for (const [name, [part, inside]] of Object.entries(cases)) {
      for (const infill of [0, 20]) {
        const got = massOf(printed(part), { material: materialOf('pla'), infill });
        const [whole, gone] = [properties(part), properties(inside)];
        const empty = 1 - infill / 100;
        const volume = whole.volume - empty * gone.volume;
        const centre = whole.centre.map(
          (value, axis) => (value * whole.volume - empty * gone.centre[axis] * gone.volume) / volume,
        );
        expect(Math.abs(got.mass / (volume * 1240e-9) - 1), `${name}, ${infill}`).toBeLessThan(0.01);
        got.centre.forEach((value, axis) => expect(Math.abs(value - centre[axis]), name).toBeLessThan(0.05));
        const about = ({ volume: amount, centre: own, inertia }, axis) =>
          inertia[axis][axis] +
          amount * own.reduce((sum, value, other) => sum + (other === axis ? 0 : (value - centre[other]) ** 2), 0);
        for (const axis of [0, 1, 2]) {
          const turning = (about(whole, axis) - empty * about(gone, axis)) * 1240e-9;
          expect(Math.abs(got.inertia[axis][axis] / turning - 1), `${name}, ${infill}`).toBeLessThan(0.015);
        }
      }
    }
    const thin = kit.solids.cube([40, 40, 2]);
    expect(massOf(printed(thin), { material: materialOf('pla'), infill: 0 }).mass).toEqual(near(3200 * 1240e-9));
  });

  it('çarpışma şekli kütleyi değiştirmez', () => {
    const cup = kit.solids.cylinder(40, 20, 20, 64).subtract(kit.solids.cylinder(40, 18, 18, 64).translate([0, 0, 2]));
    const body = bodyOf(kit, cup);
    const world = new kit.engine.World({ x: 0, y: 0, z: 0 });
    world.free();
    expect(body.shape.pieces.length).toBeGreaterThan(20);
    expect(body.mass).toEqual(near(cup.volume() * 1240e-9));
  });
});

describe('çarpışma şekli', () => {
  it('basit parçayı tam şekliyle tanır', () => {
    const kind = solid => bodyOf(kit, solid).shape.kind;
    expect(kind(kit.solids.sphere(8, 64))).toBe('ball');
    expect(kind(kit.solids.cube([10, 20, 30]).rotate([20, 30, 40]))).toBe('box');
    expect(kind(kit.solids.cylinder(30, 8, 8, 64).rotate([20, 30, 40]))).toBe('cylinder');
    expect(kind(kit.solids.cylinder(30, 8, 4, 64))).toBe('convex');
    expect(kind(kit.solids.cube([20, 20, 20]).subtract(kit.solids.cube([10, 10, 30])))).toBe('pieces');
  });

  it('dönmüş kutunun yeri, ölçüsü ve yönü doğrudur', () => {
    const { shape } = bodyOf(kit, kit.solids.cube([10, 20, 30], true).rotate([20, 130, 40]).translate([5, 6, 7]));
    expect(shape.centre).toEqual([5, 6, 7].map(value => expect.closeTo(value, 3)));
    expect([...shape.half].sort((a, b) => a - b)).toEqual([5, 10, 15].map(value => expect.closeTo(value, 3)));
    const corner = rotate(shape.turn, shape.half).map((value, axis) => value + shape.centre[axis]);
    const { positions } = meshOf(kit.solids.cube([10, 20, 30], true).rotate([20, 130, 40]).translate([5, 6, 7]));
    const gaps = Array.from({ length: positions.length / 3 }, (_, index) =>
      Math.hypot(...corner.map((value, axis) => value - positions[index * 3 + axis])),
    );
    expect(Math.min(...gaps)).toBeLessThan(0.01);
  });

  it('delikler açık kalır, kapananın payını söyler', () => {
    let plate = kit.solids.cube([100, 60, 5], true);
    for (const x of [-40, -20, 0, 20, 40])
      for (const y of [-20, 20]) plate = plate.subtract(kit.solids.cylinder(30, 2, 2, 32, true).translate([x, y, 0]));
    const { shape } = bodyOf(kit, plate);
    expect(shape.complete).toBe(true);
    expect(shape.error).toBeLessThan(0.021);
    // The pieces together are as large as the part: nothing is filled and nothing is missing
    const volume = shape.pieces.reduce((sum, piece) => {
      const points = Array.from({ length: piece.length / 3 }, (_, index) => [...piece.slice(index * 3, index * 3 + 3)]);
      return sum + kit.solids.hull(points).volume();
    }, 0);
    expect(Math.abs(volume / plate.volume() - 1)).toBeLessThan(0.001);
  });
});
