import { beforeAll, describe, expect, it } from 'vitest';
import { createRunner } from '../src/modes/physics/runner.js';
import { rotate } from '../src/modes/physics/vector.js';
import { createSimulation } from '../src/modes/physics/world.js';
import { block } from './physics-experiments.js';
import { bodyOf, FLOOR, meshOf, run, setup } from './physics-helpers.js';

let kit;
beforeAll(async () => {
  kit = await setup();
});

/** How deep the lowest corner of any body got below z = 0 at the end of any step, in mm. */
function deepest(scene, meshes, seconds) {
  let worst = 0;
  run(kit.engine, scene, seconds, state => {
    scene.bodies.forEach(({ centre }, index) => {
      const at = index * 13;
      const turn = [...state.slice(at + 3, at + 7)];
      const { positions } = meshes[index];
      for (let corner = 0; corner < positions.length; corner += 3) {
        const arm = [0, 1, 2].map(axis => positions[corner + axis] - centre[axis]);
        worst = Math.max(worst, -(state[at + 2] + rotate(turn, arm)[2]));
      }
    });
  });
  return worst;
}

describe('hızlı parça ve zemin', () => {
  it('on küp hangi hızla gelirse gelsin zeminin içine girmez', () => {
    for (const speed of [2, 5, 20, 40]) {
      const cubes = Array.from({ length: 10 }, (_, index) =>
        block(kit, 10).translate([index * 20, 0, 263 + index * 0.7]),
      );
      const bodies = cubes.map((cube, index) => bodyOf(kit, cube, { id: `c${index}`, speed: [0, 0, -speed] }));
      const depth = deepest({ floor: FLOOR, bodies }, cubes.map(meshOf), 0.3);
      expect(depth, `${speed} m/s`).toBeLessThan(0.25);
    }
  });

  it('dönerek düşen mil, bardak ve levha da girmez', () => {
    const { cube, cylinder } = kit.solids;
    const solids = [
      cylinder(30, 5, 5, 48, true),
      cylinder(40, 20, 20, 48, true).subtract(cylinder(40, 18, 18, 48, true).translate([0, 0, 2])),
      cube([60, 40, 1], true),
    ];
    for (const speed of [2, 10]) {
      const bodies = solids.map((solid, index) =>
        bodyOf(kit, solid, {
          id: `s${index}`,
          place: [index * 150, 0, 200],
          turn: [0.3, 0.2 * index, 0.1, Math.sqrt(1 - 0.1 - 0.04 * index * index)],
          speed: [0.3, 0, -speed],
          spin: [20, -35, 10],
        }),
      );
      expect(deepest({ floor: FLOOR, bodies }, solids.map(meshOf), 0.5), `${speed} m/s`).toBeLessThan(0.7);
    }
  });

  it('aynı anda inen otuz küp ince levhadan geçmez', () => {
    const plate = bodyOf(kit, kit.solids.cube([700, 40, 2], true).translate([300, 0, -1]), { id: 'p', fixed: true });
    const bodies = Array.from({ length: 30 }, (_, index) =>
      bodyOf(kit, block(kit, 10).translate([index * 20, 0, 263 + index * 0.7]), {
        id: `c${index}`,
        speed: [0, 0, -10],
      }),
    );
    let lowest = Infinity;
    run(kit.engine, { bodies: [plate, ...bodies] }, 0.12, state => {
      for (let index = 1; index <= 30; index += 1) lowest = Math.min(lowest, state[index * 13 + 2]);
    });
    expect(lowest).toBeGreaterThan(4.9);
  });

  it('havaya bağlı kızak ve menteşe zemine çarpar', () => {
    const cube = bodyOf(kit, block(kit, 10).translate([0, 0, 100]));
    const slider = { id: 'j', type: 'slider', first: 'a', second: null, point: [0, 0, 100], axis: [0, 0, 1] };
    const slid = run(kit.engine, { floor: FLOOR, bodies: [cube], joints: [slider] }, 0.6);
    expect(slid.state[2]).toBeCloseTo(5, 1);
    const arm = bodyOf(kit, kit.solids.cube([100, 10, 10], true).translate([50, 0, 40]));
    const hinge = { id: 'j', type: 'hinge', first: 'a', second: null, point: [0, 0, 40], axis: [0, 1, 0] };
    const { state } = run(kit.engine, { floor: FLOOR, bodies: [arm], joints: [hinge] }, 2);
    expect(state[2]).toBeGreaterThan(20); // hanging free it would be at -10
  });

  it('havaya bağlı parça zeminin içinde başlarsa söylenir', () => {
    const cube = bodyOf(kit, block(kit, 10).translate([0, 0, -3]));
    const runner = createRunner(kit.engine);
    const joint = {
      id: 'j',
      type: 'slider',
      first: 'a',
      second: null,
      point: [0, 0, 2],
      axis: [0, 0, 1],
      contacts: false,
    };
    runner.load({ gravity: 9.81, floor: FLOOR, bodies: [cube], joints: [joint], ignored: [] });
    expect(runner.overlaps()).toHaveLength(1);
    runner.dispose();
  });

  it('adımı bölmek sonucu bozmaz: baştan oynatınca her sayı aynıdır', () => {
    const play = () => {
      const bodies = [0, 1, 2].map(index =>
        bodyOf(kit, block(kit, 10).translate([index * 11, 0, 60 + 30 * index]), {
          id: `c${index}`,
          spin: [3, index, 1],
        }),
      );
      const simulation = createSimulation(kit.engine, { gravity: 9.81, floor: FLOOR, bodies });
      while (simulation.time < 0.5) simulation.advance();
      const state = [...simulation.read(new Float64Array(39))];
      simulation.free();
      return state;
    };
    expect(play()).toEqual(play());
  });
});

describe('ne zaman durdu sayılır', () => {
  /** A cube on a slider with a motor. Returns why and when playing ended, or null after `seconds`. */
  function drive({ speed, limits = null, wall = false, seconds = 6, type = 'slider' }) {
    let reason = null;
    const runner = createRunner(kit.engine, { now: () => 0, onStop: why => (reason = why) });
    const joint = {
      id: 'j',
      type,
      first: 'a',
      second: null,
      point: [0, 0, 0],
      axis: [1, 0, 0],
      limits,
      motor: { speed, force: 5 },
    };
    const bodies = [bodyOf(kit, block(kit, 20))];
    if (wall) bodies.push(bodyOf(kit, block(kit, 20).translate([20.5, 0, 0]), { id: 'w', fixed: true }));
    runner.load({ gravity: 9.81, floor: null, bodies, joints: [joint], ignored: [] });
    runner.play();
    for (let index = 0; index < seconds * 60 && !reason; index += 1) runner.frame(1 / 60);
    const { time } = runner;
    runner.dispose();
    return reason && { reason, time };
  }

  it('yavaş motor çalışırken durmuş sayılmaz', () => {
    for (const speed of [2, 0.2, -2]) expect(drive({ speed }), `${speed} mm/s`).toBe(null);
    expect(drive({ type: 'hinge', speed: 0.01 })).toBe(null); // a tenth of a turn a minute
  });

  it('sınırına ya da duvara dayanan motor durmuş sayılır', () => {
    expect(drive({ speed: 2, limits: [-5, 1] })).toMatchObject({ reason: 'rest' });
    expect(drive({ speed: 2, wall: true })).toMatchObject({ reason: 'rest' });
  });
});
