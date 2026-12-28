import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { validate } from '../src/core/document.js';
import { fromStored, toStored } from '../src/core/file-format.js';
import { collisionShape } from '../src/modes/physics/collision-shape.js';
import { EXAMPLES } from '../src/modes/physics/examples.js';
import { movementModel, movementTable, roomPose } from '../src/modes/physics/export.js';
import { jointPlace, newJoint, solverJoint } from '../src/modes/physics/joints.js';
import { partSolid } from '../src/modes/physics/part-solid.js';
import { pickAxis } from '../src/modes/physics/pick-axis.js';
import { emptySetup, matchParts, openSetup, settingsOf, withPart } from '../src/modes/physics/project.js';
import { createRecording, readings, tableTurn } from '../src/modes/physics/recording.js';
import { readProject } from '../src/modes/physics/saved.js';
import { buildScene, floorHeight } from '../src/modes/physics/scene.js';
import { dropTest, supportOutline } from '../src/modes/physics/trials.js';
import { rotate, turnAround } from '../src/modes/physics/vector.js';
import { createSimulation } from '../src/modes/physics/world.js';
import { createStore } from '../src/modes/shared/history.js';
import { bodyOf, FLOOR, meshOf, run, setup } from './physics-helpers.js';

globalThis.self ??= globalThis;
let kit;
beforeAll(async () => {
  kit = await setup();
});

const partFrom = (solid, id, extra = {}) => ({
  id,
  name: id,
  color: '#e0834a',
  revision: 'r1',
  position: [0, 0, 0],
  rotation: [0, 0, 0, 1],
  ...meshOf(solid),
  ...extra,
});
const prepare = parts =>
  new Map(
    parts.map(part => {
      const solid = partSolid(kit.wasm, part.positions, part.indices);
      return [part.id, { solid, shape: collisionShape(kit.wasm, part, solid) }];
    }),
  );
const exampleScene = id => {
  const { parts, setup: made } = EXAMPLES.find(item => item.id === id).make();
  return { parts, setup: made, scene: buildScene(made, parts, prepare(parts)) };
};

describe('kayıtlı ayarlar', () => {
  const cube = () => kit.solids.cube([20, 20, 20]);

  it('silinen parçanın ayarı, eklemi ve çifti düşer; değişen parça bildirilir', () => {
    const [a, b, c] = ['a', 'b', 'c'].map(id => partFrom(cube(), id));
    let made = emptySetup();
    for (const part of [a, b, c]) made = withPart(made, part, { material: 'steel' });
    const place = { point: [10, 10, 10], axis: [0, 0, 1] };
    made.joints = [
      newJoint({ id: 'ab', type: 'hinge', first: a, second: b, place }),
      newJoint({ id: 'bc', type: 'hinge', first: b, second: c, place }),
      newJoint({ id: 'a', type: 'hinge', first: a, place }),
    ];
    made.ignored = [
      ['a', 'b'],
      ['b', 'c'],
    ];
    const now = matchParts(made, [a, { ...b, revision: 'r2' }]);
    expect(Object.keys(now.setup.parts)).toEqual(['a', 'b']);
    expect(now.setup.joints.map(joint => joint.id)).toEqual(['ab', 'a']);
    expect(now.setup.ignored).toEqual([['a', 'b']]);
    expect(now.dropped).toBe(true);
    expect([...now.changed]).toEqual(['b']);
    expect([...now.changedJoints]).toEqual(['ab']);
    expect(settingsOf(now.setup, 'b').material).toBe('steel');
    expect(matchParts(now.setup, [a, b]).dropped).toBe(false);
  });

  it('gizlenen parçanın ayarı, eklemi ve çifti bekler, parça gelince değişikliği yine bildirilir', () => {
    const [a, b] = ['a', 'b'].map(id => partFrom(cube(), id));
    let made = emptySetup();
    for (const part of [a, b]) made = withPart(made, part, { material: 'steel' });
    made.joints = [
      newJoint({ id: 'ab', type: 'hinge', first: a, second: b, place: { point: [0, 0, 0], axis: [0, 0, 1] } }),
    ];
    made.ignored = [['a', 'b']];
    const away = matchParts(made, [a], [{ id: 'b', name: 'b' }]);
    expect(away.setup).toEqual(made);
    expect(away.dropped).toBe(false);
    expect(away.changed.size + away.changedJoints.size).toBe(0);
    // Without the hidden part the joint does nothing
    const scene = buildScene(away.setup, [a], prepare([a]));
    expect([scene.bodies.length, scene.joints.length, scene.ignored.length]).toEqual([1, 0, 0]);
    const back = matchParts(away.setup, [a, { ...b, revision: 'r2' }]);
    expect([...back.changed, ...back.changedJoints]).toEqual(['b', 'ab']);
    expect(matchParts(made, [a], []).dropped).toBe(true);
  });

  it('örnek açıldıktan sonra geri alınınca örnek yine eklemleriyle açılır', () => {
    const example = EXAMPLES.find(item => item.id === 'swing').make();
    const store = createStore(readProject(null), () => true);
    const open = source => {
      const { setup: made } = openSetup(store.project, source, example);
      store.note({ source, setups: { ...store.project.setups, [source]: made } });
      return made;
    };
    store.update({ setups: { design: emptySetup() } });
    expect(open('swing').joints.length).toBeGreaterThan(0);
    store.undo();
    expect(store.project.setups.swing).toBeUndefined();
    expect(open('swing').joints).toEqual(example.setup.joints);
    expect(openSetup(store.project, 'design', { parts: [] })).toBe(null);
  });

  it('taşınan ve dönen parçanın eklemi parçayla gider', () => {
    const part = partFrom(cube(), 'a');
    const joint = newJoint({ id: 'j', type: 'hinge', first: part, place: { point: [10, 0, 5], axis: [1, 0, 0] } });
    const moved = { ...part, position: [100, 0, 0], rotation: turnAround([0, 0, 1], Math.PI / 2) };
    const { point, axis } = jointPlace(joint, () => moved);
    expect(point).toEqual([100, 10, 5].map(value => expect.closeTo(value, 6)));
    expect(axis).toEqual([0, 1, 0].map(value => expect.closeTo(value, 6)));
  });

  it('tasarım dosyasına yazılıp aynı okunur, motorun adı ve üçgenler dosyada yoktur', () => {
    const { setup: made } = exampleScene('swing');
    const project = { source: 'design', setups: { design: made } };
    const file = { version: 2, name: 'Kutu', nodes: [], modes: { physics: { version: 1, data: project } } };
    const text = JSON.stringify(toStored(file));
    expect(text).not.toMatch(/rapier|positions|indices/i);
    const loaded = validate(fromStored(JSON.parse(text))).doc.modes.physics.data;
    expect(readProject(loaded)).toEqual(project);
    expect(readProject(null)).toEqual({ source: 'design', setups: {} });
  });

  it('örneklerin kurulumu okununca aynen kalır', () => {
    for (const { id, make } of EXAMPLES) {
      const { setup: made } = make();
      expect(readProject({ source: id, setups: { [id]: made } })).toEqual({ source: id, setups: { [id]: made } });
    }
  });

  it('bozuk kayıtta anlaşılmayan yer atılır, gerisi kalır', () => {
    const part = partFrom(cube(), 'a');
    const place = { point: [0, 0, 5], axis: [1, 0, 0] };
    const good = newJoint({ id: 'good', type: 'hinge', first: part, place });
    const spring = newJoint({ id: 'spring', type: 'spring', first: part, place, end: [0, 0, 50] });
    const { setups, source } = readProject({
      source: 'nowhere',
      setups: {
        nowhere: emptySetup(),
        design: {
          parts: { a: { role: 'fixed', infill: 'many', speed: [1, 2], material: 'cheese' }, b: 5 },
          joints: [
            null,
            { id: 'empty' },
            { ...good, id: 'place', at: undefined },
            { ...good, id: 'axis', at: { point: [0, 0, 0], axis: [0, 0, 0] } },
            { ...good, id: 'kind', type: 'magic' },
            { ...good, id: 'self', second: 'a' },
            { ...spring, id: 'length', length: null },
            { ...good, limits: [5], motor: { speed: 'fast' } },
            good,
            spring,
          ],
          ignored: [['a'], ['a', 'b'], 7],
          world: { slope: 999, friction: null, floor: 'yes', bounce: 0.5 },
        },
      },
    });
    expect(source).toBe('design');
    expect(Object.keys(setups)).toEqual(['design']);
    expect(setups.design).toEqual({
      parts: { a: { role: 'fixed' }, b: {} },
      joints: [good, spring],
      ignored: [['a', 'b']],
      world: { ...emptySetup().world, bounce: 0.5 },
    });
  });

  it('zemin en alttaki açık parçanın altındadır', () => {
    const parts = [partFrom(cube().translate([0, 0, 30]), 'a'), partFrom(cube().translate([0, 0, -50]), 'b')];
    expect(floorHeight(emptySetup(), parts)).toBe(-50);
    expect(floorHeight(withPart(emptySetup(), parts[1], { role: 'off' }), parts)).toBe(30);
  });
});

describe('kayıt ve geri sarma', () => {
  it('baştan oynatınca her sayı aynıdır', () => {
    const { scene } = exampleScene('stack');
    const play = () => {
      const simulation = createSimulation(kit.engine, scene);
      for (let index = 0; index < 700; index += 1) simulation.advance();
      const state = [...simulation.read(new Float64Array(simulation.ids.length * simulation.values))];
      simulation.free();
      return state;
    };
    expect(play()).toEqual(play());
  });

  it('kayıt iki kare arasını doldurur, eğik masada yükseklik ve enerji doğrudur', () => {
    const body = bodyOf(kit, kit.solids.cube([20, 20, 20]).translate([0, 0, 0]), { friction: 0 });
    const lean = { tilt: 30, direction: 90 };
    const simulation = createSimulation(kit.engine, {
      gravity: 9.81,
      ...lean,
      floor: { ...FLOOR, friction: 0 },
      bodies: [body],
    });
    const recording = createRecording(simulation);
    while (simulation.time < 0.5) {
      simulation.advance();
      recording.follow();
    }
    expect(recording.duration).toBeCloseTo(0.5, 2);
    const between = recording.at(recording.seconds * 10.5, 'a').place;
    const [before, after] = [10, 11].map(frame => recording.at(recording.seconds * frame, 'a').place);
    expect(between[1]).toBeCloseTo((before[1] + after[1]) / 2, 5);
    const environment = { gravity: 9.81, ...lean, base: [10, 10, 0] };
    const [start, end] = [0, 0.5].map(time => readings(recording.at(time, 'a'), body, environment));
    expect(end.speed).toBeCloseTo(9.81 * 0.5 * 0.5, 1);
    expect(end.height).toBeLessThan(start.height - 200);
    const total = value => value.kinetic + value.potential;
    expect(Math.abs(total(end) - total(start))).toBeLessThan(0.01 * end.kinetic);
    expect(rotate(tableTurn(lean), [0, 1, 0])[2]).toBeCloseTo(-0.5, 6);
  });
});

describe('dışa aktarma', () => {
  it('hareketli GLB başka okuyucuda aynı yerlerden geçer', async () => {
    const { scene, parts } = exampleScene('ramp');
    const simulation = createSimulation(kit.engine, { ...scene, tilt: 5, direction: 90 });
    const recording = createRecording(simulation);
    while (simulation.time < 0.8) {
      simulation.advance();
      recording.follow();
    }
    const pivot = [0, 0, 0];
    const file = movementModel({ name: 'Deneme', parts, bodies: scene.bodies, recording, direction: 90, pivot });
    const { scene: model, animations } = await new GLTFLoader().parseAsync(file.buffer, '');
    expect(animations).toHaveLength(1);
    const mixer = new THREE.AnimationMixer(model);
    mixer.clipAction(animations[0]).setLoop(THREE.LoopOnce).play().clampWhenFinished = true;
    for (const time of [0, 0.35, 0.8]) {
      mixer.setTime(time);
      model.updateMatrixWorld(true);
      for (const body of scene.bodies) {
        const part = parts.find(item => item.id === body.id);
        const { place, turn } = roomPose(recording.at(time, body.id), { tilt: 5, direction: 90 }, pivot);
        const corner = [0, 1, 2].map(axis => part.positions[axis] - body.centre[axis]);
        const expected = rotate(turn, corner).map((value, axis) => value + place[axis]);
        const node = model.getObjectByName(part.name.replace(/\s/g, '_'));
        const seen = new THREE.Vector3(corner[0], corner[2], -corner[1])
          .divideScalar(1000)
          .applyMatrix4(node.matrixWorld);
        expect([seen.x, -seen.z, seen.y].map(value => value * 1000)).toEqual(
          expected.map(value => expect.closeTo(value, 1)),
        );
      }
    }
  });

  it('hızlı dönen parça GLB dosyasında da aynı yöne ve aynı hızda döner', async () => {
    const part = partFrom(kit.solids.cube([20, 20, 20], true), 'a');
    for (const turns of [600, 3000, -3500]) {
      const body = bodyOf(kit, kit.solids.cube([20, 20, 20], true), { id: 'a', spin: [0, 0, (turns * Math.PI) / 30] });
      const simulation = createSimulation(kit.engine, { gravity: 0, bodies: [body] });
      const recording = createRecording(simulation);
      while (simulation.time < 0.2) {
        simulation.advance();
        recording.follow();
      }
      const file = movementModel({
        name: 'D',
        parts: [part],
        bodies: [body],
        recording,
        direction: 0,
        pivot: [0, 0, 0],
      });
      const { scene: model, animations } = await new GLTFLoader().parseAsync(file.buffer, '');
      const mixer = new THREE.AnimationMixer(model);
      mixer.clipAction(animations[0]).play();
      let [angle, last] = [0, null];
      for (let index = 0; index <= 1000; index += 1) {
        mixer.setTime((0.199 * index) / 1000);
        const { y, w } = model.getObjectByName('a').quaternion;
        const now = 2 * Math.atan2(y, w);
        if (last !== null) angle += Math.atan2(Math.sin(now - last), Math.cos(now - last));
        last = now;
      }
      expect(Math.abs((angle * 30) / Math.PI / 0.199 / turns - 1), String(turns)).toBeLessThan(0.01);
    }
  });

  it('tabloda her an ve her parça bir satırdır', () => {
    const { scene, parts } = exampleScene('ramp');
    const simulation = createSimulation(kit.engine, scene);
    const recording = createRecording(simulation);
    while (simulation.time < 0.5) {
      simulation.advance();
      recording.follow();
    }
    const environment = { gravity: 9.81, direction: 0, base: [0, 0, 0] };
    const lines = movementTable({ parts, bodies: scene.bodies, recording, environment }).trim().split('\r\n');
    const moving = scene.bodies.filter(body => !body.fixed).length;
    expect(lines).toHaveLength(1 + 31 * moving);
    expect(lines[0].split(';')).toHaveLength(10);
    expect(lines[1]).toMatch(/^0,0000;Bilye;-?\d+,\d{3};/);
    expect(lines.every(line => line.split(';').length === 10)).toBe(true);
  });
});

describe('eklem yeri', () => {
  const plate = () =>
    partFrom(
      kit.solids.cube([60, 30, 10]).subtract(kit.solids.cylinder(30, 4, 4, 48, true).translate([15, 15, 0])),
      'plate',
    );

  it('deliğin duvarına ya da kenarına tıklayınca ekseni bulur, uzağa tıklayınca yüzü', () => {
    const wall = pickAxis(plate(), [19, 15, 4], [-1, 0, 0]);
    expect(wall).toMatchObject({ kind: 'hole', radius: expect.closeTo(4, 2) });
    expect(wall.point).toEqual([15, 15, 5].map(value => expect.closeTo(value, 2)));
    expect(Math.abs(wall.axis[2])).toBeCloseTo(1, 5);
    expect(pickAxis(plate(), [20.5, 15, 10], [0, 0, 1]).kind).toBe('hole');
    expect(pickAxis(plate(), [50, 15, 10], [0, 0, 1])).toEqual({ kind: 'face', point: [50, 15, 10], axis: [0, 0, 1] });
  });

  it('milin ucuna tıklayınca milin eksenini bulur', () => {
    const bar = partFrom(kit.solids.cylinder(40, 6, 6, 48), 'bar');
    const end = pickAxis(bar, [2, 1, 40], [0, 0, 1]);
    expect(end).toMatchObject({ kind: 'shaft', radius: expect.closeTo(6, 2) });
    expect(end.point).toEqual([0, 0, 20].map(value => expect.closeTo(value, 2)));
  });

  it('menteşe sınırı, kızak sınırı ve küresel mafsal tutar', () => {
    const rod = partFrom(kit.solids.cube([60, 8, 8]).translate([0, -4, 96]), 'rod');
    const place = { point: [0, 0, 100], axis: [0, 1, 0] };
    const go = (type, changes, look, at = place) => {
      const joint = solverJoint({ ...newJoint({ id: 'j', type, first: rod, place: at }), ...changes }, () => rod);
      const body = bodyOf(kit, kit.solids.cube([60, 8, 8]).translate([0, -4, 96]), { id: 'rod' });
      return run(kit.engine, { bodies: [body], joints: [joint] }, 1.5, look);
    };
    let [low, high] = [Infinity, -Infinity];
    go('hinge', { limits: [-10, 30] }, state => {
      const angle = (Math.atan2(100 - state[2], state[0]) * 180) / Math.PI;
      [low, high] = [Math.min(low, angle), Math.max(high, angle)];
    });
    expect(high).toBeGreaterThan(29);
    expect(high).toBeLessThan(31);
    expect(low).toBeGreaterThan(-10.5);
    const slid = go('slider', { limits: [-25, 5] }, undefined, { point: [0, 0, 100], axis: [0, 0, 1] });
    expect(slid.state[2]).toBeCloseTo(75, 0);
    let gap = 0;
    go('ball', {}, (state, time, simulation) => {
      gap = Math.max(gap, simulation.jointGap('j'));
    });
    expect(gap).toBeLessThan(0.05);
    // Lifting its own weight the motor may lag behind by three percent
    const driven = go('hinge', { motor: { speed: 60, force: 100 } }, undefined);
    expect(Math.abs(driven.state[11] / (2 * Math.PI) - 1)).toBeLessThan(0.03);
  });
});

describe('denemeler ve örnekler', () => {
  it('düşürme: çarpma hızı kurama uyar, uzun kutu köşesinden düşünce yan yatar', async () => {
    const solid = kit.solids.cube([20, 20, 60], true).translate([0, 0, 30]);
    const options = {
      body: bodyOf(kit, solid),
      positions: meshOf(solid).positions,
      floor: { ...FLOOR, friction: 0.4 },
      gravity: 9.81,
      height: 300,
    };
    const flat = await dropTest(kit.engine, options, () => Promise.resolve());
    expect(Math.abs(flat.impact / flat.theory - 1)).toBeLessThan(0.02);
    expect(flat).toMatchObject({ height: 300, way: 'flat' }); // the answer says what was asked
    expect(flat.bounces).toBeGreaterThan(0);
    expect(flat.rebound).toBeGreaterThan(20);
    expect(flat.rebound).toBeLessThan(300 * 0.4 ** 2 * 1.3);
    expect(flat.rest).toBeGreaterThan(0.3);
    const corner = await dropTest(kit.engine, { ...options, way: 'corner' }, () => Promise.resolve());
    expect(corner.pose).toBe('side');
    expect(corner.leaned).toBeCloseTo(90, 0);
  });

  it('ayak izi yalnız yere değen köşelerden çıkar', () => {
    const table = kit.solids
      .cube([40, 30, 4])
      .translate([0, 0, 20])
      .add(kit.solids.cube([10, 10, 20]));
    const { lowest, outline } = supportOutline(meshOf(table).positions);
    expect(lowest).toBeCloseTo(0, 5);
    expect(outline).toHaveLength(4);
    expect(Math.max(...outline.map(([x]) => x))).toBeCloseTo(10, 5);
  });

  it('her örnek iç içe başlamaz ve bir şey olur', () => {
    for (const { id } of EXAMPLES) {
      const { scene } = exampleScene(id);
      const simulation = createSimulation(kit.engine, scene);
      const size = simulation.ids.length * simulation.values;
      const start = simulation.read(new Float64Array(size));
      simulation.advance();
      expect(simulation.overlaps(0.02)).toEqual([]);
      while (simulation.time < 1) simulation.advance();
      const end = simulation.read(new Float64Array(size));
      const moved = simulation.ids.filter(
        (_, index) => Math.hypot(...[0, 1, 2].map(axis => end[index * 13 + axis] - start[index * 13 + axis])) > 2,
      );
      expect(moved.length, id).toBeGreaterThanOrEqual(Math.floor(simulation.ids.length / 2));
      simulation.free();
    }
  });
});
