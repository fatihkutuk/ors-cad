// Experiments with a known answer. Each gives { name, unit, theory, measured, tolerance } and the tolerance was
// written down before measuring. `PHYSICS_TABLE=1 npx vitest run --dir test --silent=false physics-motion` prints them for docs/physics.md.

import { solidProperties } from '../src/modes/physics/mass.js';
import { tippingTest } from '../src/modes/physics/trials.js';
import { bodyOf, FLOOR, meshOf, run } from './physics-helpers.js';

export const G = 9.81;
const DEGREE = Math.PI / 180;
const wait = () => Promise.resolve();

/** percent: allowed difference from the theory; without it `tolerance` is in the unit itself. */
export const EXPERIMENTS = [
  {
    name: 'Serbest düşüş, 0,4 s',
    unit: 'mm',
    percent: 0.5,
    measure({ kit, step }) {
      const { state } = run(kit.engine, { step, bodies: [bodyOf(kit, block(kit, 20).translate([0, 0, 1000]))] }, 0.4);
      return [((G * 0.4 ** 2) / 2) * 1000, 1010 - state[2]];
    },
  },
  {
    name: 'Eğik atış, 3 m/s ve 45°, 0,4 s sonraki yatay yol',
    unit: 'mm',
    percent: 0.5,
    measure({ kit, step }) {
      const speed = [3 * Math.cos(45 * DEGREE), 0, 3 * Math.sin(45 * DEGREE)];
      const { state } = run(kit.engine, { step, bodies: [bodyOf(kit, block(kit, 20), { speed })] }, 0.4);
      return [speed[0] * 400, state[0]];
    },
  },
  {
    name: 'Eğik atış, tepe yüksekliği',
    unit: 'mm',
    percent: 1,
    measure({ kit, step }) {
      const up = 3 * Math.sin(45 * DEGREE);
      let top = 0;
      const body = bodyOf(kit, block(kit, 20), { speed: [up, 0, up] });
      run(kit.engine, { step, bodies: [body] }, 0.4, state => void (top = Math.max(top, state[2] - 10)));
      return [(up ** 2 / (2 * G)) * 1000, top];
    },
  },
  {
    name: 'Yokuşta kayma, 20°, sürtünme 0,3, 1 s',
    unit: 'mm',
    percent: 2,
    measure: options => slide(options, 20),
  },
  {
    name: 'Yokuşta durma, 16° (sınır 16,7°), 1 s',
    unit: 'mm',
    tolerance: 0.2,
    measure: options => slide(options, 16),
  },
  {
    name: 'Yokuşta kayma, 17,2° (sınırın hemen üstü), 1 s',
    unit: 'mm',
    percent: 5,
    measure: options => slide(options, 17.2),
  },
  {
    name: 'Top sıçraması, 500 mm, zıplama 0,8',
    unit: 'mm',
    percent: 2,
    measure({ kit, step }) {
      const body = bodyOf(kit, kit.solids.sphere(10, 64).translate([0, 0, 510]), { bounce: 0.8 });
      let [hit, top] = [false, 0];
      run(kit.engine, { step, floor: FLOOR, bodies: [body] }, 0.7, state => {
        hit ||= state[9] > 0.001;
        if (hit) top = Math.max(top, state[2] - 10);
      });
      return [500 * 0.8 ** 2, top];
    },
  },
  {
    name: 'Bilyenin yokuşta yuvarlanması, 10°, 1 s',
    unit: 'mm',
    percent: 2,
    measure({ kit, step }) {
      const body = bodyOf(kit, kit.solids.sphere(10, 64).translate([0, 0, 10]), { friction: 0.6 });
      const floor = { ...FLOOR, friction: 0.6 };
      const { state } = run(kit.engine, { step, tilt: 10, floor, bodies: [body] }, 1);
      return [((5 / 7) * G * Math.sin(10 * DEGREE) * 1000) / 2, state[0]];
    },
  },
  {
    name: 'Milin yokuşta yuvarlanması, 5°, 1 s',
    unit: 'mm',
    percent: 5,
    measure({ kit, step }) {
      const bar = kit.solids.cylinder(20, 10, 10, 96, true).rotate([90, 0, 0]).translate([0, 0, 10]);
      const floor = { ...FLOOR, friction: 0.6 };
      const { state } = run(kit.engine, { step, tilt: 5, floor, bodies: [bodyOf(kit, bar, { friction: 0.6 })] }, 1);
      return [((2 / 3) * G * Math.sin(5 * DEGREE) * 1000) / 2, state[0]];
    },
  },
  {
    name: 'Ortası delikli tekerleğin yokuşta yuvarlanması, 5°, 1 s',
    unit: 'mm',
    percent: 5,
    measure({ kit, step }) {
      const hole = kit.solids.cylinder(12, 5, 5, 48, true);
      const wheel = kit.solids.cylinder(10, 20, 20, 96, true).subtract(hole).rotate([90, 0, 0]).translate([0, 0, 20]);
      const floor = { ...FLOOR, friction: 0.6 };
      const { state } = run(kit.engine, { step, tilt: 5, floor, bodies: [bodyOf(kit, wheel, { friction: 0.6 })] }, 1);
      const inertia = (20 ** 2 + 5 ** 2) / (2 * 20 ** 2);
      return [((G * Math.sin(5 * DEGREE)) / (1 + inertia)) * 500, state[0]];
    },
  },
  {
    name: 'Sarkaç periyodu, 100 mm çubuk, 5°',
    unit: 's',
    percent: 1,
    measure({ kit, step }) {
      const { body, joint, inertia } = pendulum(kit, 85);
      const crossings = [];
      let last = null;
      run(kit.engine, { step, bodies: [body], joints: [joint] }, 6, (state, time) => {
        const angle = Math.atan2(state[0], 100 - state[2]);
        if (last > 0 && angle <= 0) crossings.push(time - (step * angle) / (angle - last));
        last = angle;
      });
      const small = 2 * Math.PI * Math.sqrt(inertia / (body.mass * G * 0.05));
      // The swing is 5 degrees wide: the next term of the series is one in two thousand
      return [small * (1 + (5 * DEGREE) ** 2 / 16), (crossings.at(-1) - crossings[0]) / (crossings.length - 1)];
    },
  },
  {
    name: 'Sarkaç enerjisi, 90° salınım, 10 s sonraki en büyük sapma',
    unit: '%',
    tolerance: 2,
    measure({ kit, step }) {
      const { body, joint, inertia } = pendulum(kit, 0);
      const swing = body.mass * G * 0.05;
      let worst = 0;
      run(kit.engine, { step, bodies: [body], joints: [joint] }, 10, state => {
        const energy = (inertia * state[11] ** 2) / 2 + (body.mass * G * (state[2] - 100)) / 1000;
        worst = Math.max(worst, Math.abs(energy / swing) * 100);
      });
      return [0, worst];
    },
  },
  {
    name: 'Menteşenin en büyük kayması, aynı salınım',
    unit: 'mm',
    tolerance: 0.05,
    measure({ kit, step }) {
      const { body, joint } = pendulum(kit, 0);
      let gap = 0;
      run(kit.engine, { step, bodies: [body], joints: [joint] }, 10, (state, time, simulation) => {
        gap = Math.max(gap, simulation.jointGap('pin'));
      });
      return [0, gap];
    },
  },
  {
    name: 'Yay periyodu, 0,05 N/mm',
    unit: 's',
    percent: 1,
    measure({ kit, step }) {
      const body = bodyOf(kit, block(kit, 20));
      const spring = { id: 'spring', type: 'spring', first: 'a', second: null, point: body.centre, end: [0, 0, 110] };
      const joints = [{ ...spring, length: 100, stiffness: 0.05, damping: 0, contacts: true }];
      const middle = body.centre[2] - ((body.mass * G) / 50) * 1000;
      const crossings = [];
      let last = null;
      run(kit.engine, { step, bodies: [body], joints }, 3, (state, time) => {
        const away = state[2] - middle;
        if (last < 0 && away >= 0) crossings.push(time - (step * away) / (away - last));
        last = away;
      });
      const period = 2 * Math.PI * Math.sqrt(body.mass / 50);
      return [period, (crossings.at(-1) - crossings[0]) / (crossings.length - 1)];
    },
  },
  {
    name: 'Motor torku 1 mN m, 0,2 s sonraki dönme',
    unit: 'rad/s',
    percent: 1,
    measure({ kit, step }) {
      const body = bodyOf(kit, kit.solids.cylinder(10, 20, 20, 64));
      const joint = { id: 'axle', type: 'hinge', first: 'a', second: null, point: body.centre, axis: [0, 0, 1] };
      const joints = [{ ...joint, motor: { speed: 300, force: 0.001 } }];
      const { state } = run(kit.engine, { step, gravity: 0, bodies: [body], joints }, 0.2);
      return [(0.001 / (body.inertia[2][2] * 1e-6)) * 0.2, state[12]];
    },
  },
  ...[
    ['kutu 20 × 20 × 60 mm', kit => block(kit, 20, 20, 60), 3],
    ['mil Ø20 × 60 mm', kit => kit.solids.cylinder(60, 10, 10, 96), 5],
    [
      'boru Ø20/12 × 60 mm',
      kit => kit.solids.cylinder(60, 10, 10, 64).subtract(kit.solids.cylinder(140, 6, 6, 48, true)),
      5,
    ],
    ['L parça', kit => block(kit, 40, 20, 10).add(block(kit, 10, 20, 50).translate([-15, 0, 0])), 3],
  ].map(([name, make, percent]) => ({
    name: `Devrilme açısı, ${name}`,
    unit: '°',
    percent,
    async measure({ kit }) {
      const solid = make(kit);
      const body = bodyOf(kit, solid, { friction: 1.2 });
      const options = { body, positions: meshOf(solid).positions, floor: { ...FLOOR, friction: 1.2 }, gravity: G };
      const result = await tippingTest(kit.engine, options, wait);
      return [result.theory.tips, result.outcome === 'tips' ? result.angle : NaN];
    },
  })),
  {
    name: 'Kayma açısı, sürtünme 0,3',
    unit: '°',
    percent: 4,
    async measure({ kit }) {
      const solid = block(kit, 40, 40, 10);
      const options = { body: bodyOf(kit, solid), positions: meshOf(solid).positions, floor: FLOOR, gravity: G };
      const result = await tippingTest(kit.engine, options, wait);
      return [Math.atan(0.3) / DEGREE, result.outcome === 'slides' ? result.angle : NaN];
    },
  },
  {
    name: 'Mil deliğe düşer, Ø10 mil, Ø10,2 delik, 60 mm yol',
    unit: 's',
    percent: 5,
    measure: options => shaft(options, 0.2),
  },
  {
    name: 'Mil deliğe düşer, Ø10 mil, Ø10,3 delik, 60 mm yol',
    unit: 's',
    percent: 5,
    measure: options => shaft(options, 0.3),
  },
];

export const block = (kit, x, y = x, z = x) => kit.solids.cube([x, y, z], true).translate([0, 0, z / 2]);

function slide({ kit, step }, degrees) {
  const body = bodyOf(kit, block(kit, 40, 40, 10));
  const { state } = run(kit.engine, { step, tilt: degrees, floor: FLOOR, bodies: [body] }, 1);
  const pull = Math.sin(degrees * DEGREE) - 0.3 * Math.cos(degrees * DEGREE);
  return [Math.max(0, (G * pull * 1000) / 2), state[0]];
}

/** A rod of 100 mm that hangs from its end at a height of 100 mm. lean: degrees from level. */
function pendulum(kit, lean) {
  const rod = kit.solids.cube([100, 8, 8]).translate([0, -4, -4]).rotate([0, lean, 0]).translate([0, 0, 100]);
  const body = bodyOf(kit, rod);
  const { inertia } = solidProperties(...Object.values(meshOf(kit.solids.cube([100, 8, 8], true))));
  const own = (inertia[1][1] * body.mass) / 6400 / 1e6;
  const joint = { id: 'pin', type: 'hinge', first: 'a', second: null, point: [0, 0, 100], axis: [0, 1, 0] };
  return { body, joint, inertia: own + body.mass * 0.05 ** 2 };
}

function shaft({ kit, step }, clearance) {
  const hole = kit.solids.cylinder(30, 5 + clearance / 2, 5 + clearance / 2, 64, true);
  const plate = kit.solids.cube([40, 40, 20], true).subtract(hole).translate([0, 0, 50]);
  // Not quite in the middle, as a person would place it
  const bar = kit.solids.cylinder(40, 5, 5, 64, true).translate([0.05, 0, 80.5]);
  const bodies = [bodyOf(kit, plate, { id: 'plate', fixed: true }), bodyOf(kit, bar, { id: 'bar' })];
  let through = NaN;
  run(kit.engine, { step, bodies }, 1, (state, time) => {
    if (state[15] > 20.5) return false;
    through = time;
    return true;
  });
  return [Math.sqrt((2 * 0.06) / G), through];
}
