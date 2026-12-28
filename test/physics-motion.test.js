import { beforeAll, describe, expect, it } from 'vitest';
import { EXPERIMENTS, block } from './physics-experiments.js';
import { bodyOf, FLOOR, run, setup } from './physics-helpers.js';
import { createKernel } from '../src/kernel/manifold.js';
import { collisionShape } from '../src/modes/physics/collision-shape.js';
import { massOf, solidProperties } from '../src/modes/physics/mass.js';
import { materialOf } from '../src/modes/physics/materials.js';
import { lowestOf } from '../src/modes/physics/scene.js';
import { createSimulation, STEP } from '../src/modes/physics/world.js';

let kit;
beforeAll(async () => {
  kit = await setup();
});

describe('bilinen sonuçlu deneyler', () => {
  for (const { name, unit, percent, tolerance, measure } of EXPERIMENTS)
    it(name, async () => {
      const [theory, measured] = await measure({ kit, step: STEP });
      const allowed = tolerance ?? (Math.abs(theory) * percent) / 100;
      if (globalThis.process.env.PHYSICS_TABLE) {
        const show = value => value.toFixed(unit === 's' ? 4 : 2).replace('.', ',');
        const error = theory ? `${show(((measured - theory) / theory) * 100)} %` : show(measured - theory);
        const limit = percent ? `${percent} %` : `${tolerance} ${unit}`;
        console.log(`| ${name} | ${show(theory)} ${unit} | ${show(measured)} ${unit} | ${error} | ${limit} |`);
      }
      expect(Math.abs(measured - theory)).toBeLessThanOrEqual(allowed);
    });
});

describe('zaman adımı', () => {
  it('daha küçük adım sonucu değiştirmez, seçilen adım kurama en yakındır', async () => {
    const pick = EXPERIMENTS.filter(item =>
      /Serbest düşüş|kayma, 20°|Bilyenin|periyodu, 100|Menteşenin/.test(item.name),
    );
    const rows = [];
    for (const step of [1 / 120, 1 / 240, 1 / 480]) {
      const errors = [];
      for (const { measure } of pick) {
        const [theory, measured] = await measure({ kit, step });
        errors.push(theory ? Math.abs(measured / theory - 1) * 100 : measured);
      }
      rows.push(errors);
      if (globalThis.process.env.PHYSICS_TABLE)
        console.log(
          `| 1/${Math.round(1 / step)} | ${errors.map(value => value.toFixed(3).replace('.', ',')).join(' | ')} |`,
        );
    }
    rows[2].forEach((error, index) => {
      expect(error).toBeLessThan(1);
      expect(error).toBeLessThanOrEqual(rows[0][index] + 0.05);
    });
  });
});

describe('temas', () => {
  it('küçük hızlı cisim ince duvardan geçmez', () => {
    for (const speed of [5, 20, 39]) {
      const wall = bodyOf(kit, kit.solids.cube([1, 100, 100], true).translate([200, 0, 50]), { id: 'w', fixed: true });
      const ball = bodyOf(kit, kit.solids.sphere(2.5, 48).translate([0, 0, 50]), { speed: [speed, 0, 0] });
      let farthest = 0;
      run(kit.engine, { gravity: 0, bodies: [ball, wall] }, 0.3, state => {
        farthest = Math.max(farthest, state[0]);
      });
      expect(farthest).toBeGreaterThan(190);
      expect(farthest).toBeLessThan(199.5);
    }
  });

  it('düz düşen parça dönmeden sıçrar, sıçrayınca enerji kazanmaz', () => {
    const shapes = {
      tall: block(kit, 20, 20, 60),
      flat: block(kit, 40, 40, 8),
      bar: kit.solids.cylinder(60, 10, 10, 96),
      tube: kit.solids.cylinder(60, 10, 10, 64).subtract(kit.solids.cylinder(140, 6, 6, 48, true)),
    };
    for (const [name, solid] of Object.entries(shapes))
      for (const bounce of [0.4, 0.8]) {
        const body = bodyOf(kit, solid.translate([0, 0, 300]), { bounce });
        const start = body.centre[2];
        let [hit, top] = [false, 0];
        run(kit.engine, { floor: FLOOR, bodies: [body] }, 0.62, state => {
          hit ||= state[9] > 0.05;
          if (hit) top = Math.max(top, state[2] - (start - 300));
        });
        expect(Math.abs(top / (300 * bounce ** 2) - 1), `${name} ${bounce}`).toBeLessThan(0.05);
      }
  });

  it('kitaplıktan gelen karmaşık parçalar zeminde kıpırdamadan durur', () => {
    const kernel = createKernel(kit.wasm);
    // Each of these once jumped, crept or could not be built
    for (const type of [
      'box',
      'squareNut',
      'nutMetal',
      'parallelGripperCover',
      'threeWayValveLid',
      'quickReturnLever',
    ]) {
      const node = { id: 'n', type, p: {}, position: [0, 0, 0], rotation: [0, 0, 0], name: type };
      const { v: positions, u: indices } = kernel.mesh(kernel.build([node], []).result[0].m);
      const solid = solidProperties(positions, indices);
      const mass = massOf(solid, { material: materialOf('pla') });
      const shape = collisionShape(kit.wasm, { positions, indices }, solid);
      const floor = { ...FLOOR, height: lowestOf(positions) };
      let far = 0;
      run(kit.engine, { floor, bodies: [{ id: 'a', friction: 0.3, bounce: 0.4, shape, ...mass }] }, 0.6, state => {
        far = Math.max(far, Math.hypot(...[0, 1, 2].map(axis => state[axis] - solid.centre[axis])));
      });
      expect(far, type).toBeLessThan(0.05);
    }
  });

  it('daha ilk adımdan önce vurulan parça kıpırdar', () => {
    const body = bodyOf(kit, block(kit, 20));
    const simulation = createSimulation(kit.engine, { gravity: 0, bodies: [body] });
    simulation.hit('a', body.centre, [body.mass * 0.5, 0, 0]);
    simulation.advance();
    expect(simulation.read(new Float64Array(13))[7]).toBeCloseTo(0.5, 4);
    simulation.free();
  });

  it('hız sınırına kadar serbest cisim yavaşlatılmaz', () => {
    const body = bodyOf(kit, block(kit, 10), { speed: [39, 0, 0] });
    expect(run(kit.engine, { gravity: 0, bodies: [body] }, 0.2).state[7]).toBeCloseTo(39, 2);
  });

  it('on kutuluk yığın ayakta kalır, ağır parça hafif parçayı zemine gömmez', () => {
    const boxes = Array.from({ length: 10 }, (_, index) =>
      bodyOf(kit, block(kit, 20).translate([0, 0, 20 * index]), { id: `b${index}` }),
    );
    const { state } = run(kit.engine, { floor: FLOOR, bodies: boxes }, 4);
    expect(Math.hypot(state[9 * 13], state[9 * 13 + 1])).toBeLessThan(0.5);
    expect(Math.abs(state[9 * 13 + 2] - 190)).toBeLessThan(1);
    const heavy = bodyOf(kit, block(kit, 40).translate([0, 0, 20]), { id: 'h', material: 'steel' });
    const pressed = run(kit.engine, { floor: FLOOR, bodies: [boxes[0], heavy] }, 1).state;
    expect(heavy.mass / boxes[0].mass).toBeGreaterThan(50);
    expect(40 - pressed[15]).toBeLessThan(0.6);
  });

  it('içi delik plaka serbestken de mil geçer, delik kapanmaz', () => {
    const hole = kit.solids.cylinder(30, 5.1, 5.1, 64, true);
    const plate = bodyOf(kit, kit.solids.cube([40, 40, 20], true).subtract(hole).translate([0, 0, 50]), { id: 'p' });
    const legs = [-1, 1].map(side =>
      bodyOf(kit, block(kit, 4, 40, 40).translate([side * 18, 0, 0]), { id: `leg${side}`, fixed: true }),
    );
    const bar = bodyOf(kit, kit.solids.cylinder(40, 5, 5, 64, true).translate([0.05, 0, 80.5]), { id: 'bar' });
    const { state } = run(kit.engine, { bodies: [bar, plate, ...legs] }, 0.3);
    expect(plate.shape.error).toBeLessThan(0.02);
    expect(state[2]).toBeLessThan(0);
    expect(state[13 + 2]).toBeCloseTo(50, 0);
  });

  it('iç içe başlayan parçaları bulur; çarpışması kapatılanlar birbirinden geçer', () => {
    const low = bodyOf(kit, block(kit, 40, 40, 20), { id: 'low', fixed: true });
    const high = bodyOf(kit, block(kit, 20).translate([0, 0, 15]), { id: 'high' });
    const touching = run(kit.engine, { bodies: [low, high] }, 0.003).simulation.overlaps();
    expect(touching).toEqual([{ first: 'high', second: 'low', depth: expect.closeTo(5, 1) }]);
    const { state } = run(kit.engine, { floor: FLOOR, bodies: [low, high], ignored: [['high', 'low']] }, 1);
    expect(state[15]).toBeCloseTo(10, 0);
  });
});
