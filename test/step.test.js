// STEP: the file carries true surfaces, the same size and place as on the screen, and comes back whole.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import manifoldModule from 'manifold-3d';
import { OcctKernel } from 'occt-wasm';
import { createExactKernel } from '../src/kernel/exact/index.js';
import { findArcs } from '../src/kernel/exact/outline.js';
import { largestGap } from '../src/kernel/exact/distance.js';
import { FONTS, addFont } from '../src/io/fonts.js';
import { readStep, writeStep } from '../src/io/step.js';

let wasm;
let occt;
let kernel;
beforeAll(async () => {
  wasm = await manifoldModule();
  wasm.setup();
  occt = await OcctKernel.init();
  for (const font of Object.keys(FONTS)) {
    const bytes = readFileSync(new URL(`../public/yazi/${font}.ttf`, import.meta.url));
    addFont(font, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  }
});
afterEach(() => {
  kernel?.clear();
  kernel = null;
});

const box = { id: 1, type: 'box', p: { x: 30, y: 20, z: 10, r: 0 } };
const kinds = shape => {
  const count = {};
  for (const face of occt.getSubShapes(shape, 'face'))
    count[occt.surfaceType(face)] = (count[occt.surfaceType(face)] ?? 0) + 1;
  return count;
};
const build = (node, variables) => {
  kernel ??= createExactKernel(wasm, occt);
  return kernel.solid({ id: 1, p: {}, ...node }, variables);
};
const middle = [0.5, 0.5];

test('arcs are found back from short lines, wherever their centre is', () => {
  const arc = Array.from({ length: 13 }, (_, index) => {
    const angle = (index / 12) * (Math.PI / 2);
    return [30 + 5 * Math.cos(angle), 7 + 5 * Math.sin(angle)];
  });
  const edges = findArcs([[0, 0], [35, 0], ...arc, [0, 12]]);
  expect(edges.filter(edge => edge.type === 'arc')).toHaveLength(1);
  expect(edges.filter(edge => edge.type === 'line')).toHaveLength(4);
  const round = Array.from({ length: 32 }, (_, index) => [
    3 + 2 * Math.cos((index * Math.PI) / 16),
    2 * Math.sin((index * Math.PI) / 16),
  ]);
  const [circle] = findArcs(round);
  expect(circle.type).toBe('circle');
  expect(circle.radius).toBeCloseTo(2, 6);
  const hexagon = Array.from({ length: 6 }, (_, index) => [
    Math.cos((index * Math.PI) / 3),
    Math.sin((index * Math.PI) / 3),
  ]);
  expect(findArcs(hexagon).every(edge => edge.type === 'line')).toBe(true);
});

test('the distance check sees a missing piece', () => {
  const mesh = solid => {
    const { vertProperties, triVerts } = solid.getMesh();
    return { positions: vertProperties, indices: triVerts };
  };
  const whole = wasm.Manifold.cube([10, 10, 10]);
  const cut = whole.subtract(wasm.Manifold.cube([2, 2, 2]));
  expect(largestGap(mesh(whole), mesh(whole))).toBeLessThan(1e-9);
  expect(largestGap(mesh(whole), mesh(cut))).toBeCloseTo(2, 1);
});

describe('true surfaces', () => {
  test.each([
    ['cylinder', { cylinder: 1, plane: 2 }],
    ['sphere', { sphere: 1 }],
    ['torus', { torus: 1 }],
  ])('%s', (type, faces) => {
    const { shape, approximate } = build({ type });
    expect(approximate).toBe(false);
    expect(kinds(shape)).toEqual(faces);
  });

  test.each(['bolt', 'nut', 'spring', 'herringboneGear', 'elbow', 'projectBox', 'gear', 'capsule', 'hinge', 'text'])(
    '%s keeps its volume without flat pieces',
    type => {
      const { shape, approximate, reason, solid } = build({ type });
      expect(reason).toBeFalsy();
      expect(approximate).toBe(false);
      expect(occt.isValid(shape)).toBe(true);
      expect(Math.abs(occt.getVolume(shape) / solid.volume() - 1)).toBeLessThan(0.05);
      expect(occt.getSubShapes(shape, 'face').length).toBeLessThan(1200);
    },
  );

  test('a shape without curves is exact even when it is drawn from points', () => {
    expect(build({ type: 'pyramid' }).approximate).toBe(false);
  });
});

describe('placing', () => {
  const same = node => {
    const { shape, solid, approximate, reason } = build(node);
    expect(reason).toBeFalsy();
    const { min, max } = solid.boundingBox();
    const own = occt.getBoundingBox(shape);
    'xyz'.split('').forEach((axis, index) => {
      expect(Math.abs(own[`${axis}min`] - min[index])).toBeLessThan(0.15);
      expect(Math.abs(own[`${axis}max`] - max[index])).toBeLessThan(0.15);
    });
    return { shape, solid, approximate };
  };
  test('turned, moved and mirrored', () => {
    same({ type: 'bracket', position: [10, -5, 3], rotation: [30, 40, 50] });
    same({ type: 'bracket', position: [10, -5, 3], rotation: [30, 40, 50], mirrorAxis: 'y' });
  });
  test('equal scale keeps cylinders, unequal scale stays the right size', () => {
    expect(kinds(same({ type: 'cylinder', scale: 2 }).shape).cylinder).toBe(1);
    const { shape, solid } = same({ type: 'cylinder', scale: [2, 1, 0.5] });
    expect(occt.getVolume(shape) / solid.volume()).toBeCloseTo(1, 2);
  });
  test('groups inside groups with holes', () => {
    const inner = {
      id: 2,
      type: 'group',
      position: [5, 0, 0],
      rotation: [0, 0, 30],
      children: [
        { ...box, id: 3 },
        { id: 4, type: 'cylinder', operation: 'hole', p: { d: 6, z: 40 }, position: [0, 0, -5] },
      ],
    };
    const { shape } = same({ type: 'group', children: [inner, { id: 5, type: 'sphere', position: [40, 0, 0] }] });
    expect(kinds(shape)).toMatchObject({ cylinder: 1, sphere: 1 });
    expect(occt.getSubShapes(shape, 'solid')).toHaveLength(2);
  });
});

describe('operations on edges and faces', () => {
  const top = [0.5, 0, 1]; // middle of an upper edge of the box
  const upper = [
    [...middle, 1],
    [0, 0, 1],
  ];
  test('rounding makes a true cylinder of the asked radius', () => {
    const { shape, approximate, reason } = build({ ...box, features: [{ t: 'fillet', k: [top], r: 3 }] });
    expect(reason).toBeFalsy();
    expect(approximate).toBe(false);
    const round = occt.getSubShapes(shape, 'face').find(face => occt.surfaceType(face) === 'cylinder');
    expect(occt.getFaceCylinderData(round).radius).toBeCloseTo(3, 6);
  });
  test('two different edges are not mixed up', () => {
    const { shape, solid } = build({ ...box, features: [{ t: 'chamfer', k: [top, [0, 0.5, 1]], r: 2 }] });
    expect(occt.getVolume(shape)).toBeCloseTo(solid.volume(), 0);
    expect(kinds(shape)).toEqual({ plane: 8 });
  });
  test('rounding the rim of a cylinder gives a torus', () => {
    const { shape, approximate } = build({
      type: 'cylinder',
      p: { d: 20, z: 10 },
      features: [{ t: 'fillet', k: [[1, 0.5, 1]], r: 2 }],
    });
    expect(approximate).toBe(false);
    expect(kinds(shape).torus).toBe(1);
  });
  test.each([
    ['pull', { t: 'pull', y: [upper], m: 5 }],
    ['push', { t: 'pull', y: [upper], m: -4 }],
    ['shell', { t: 'shell', y: [upper], wall: 2 }],
    ['closed shell', { t: 'shell', y: [], wall: 2 }],
  ])('%s', (_, operation) => {
    const { shape, solid, reason, approximate } = build({ ...box, features: [operation] });
    expect(reason).toBeFalsy();
    expect(approximate).toBe(false);
    expect(occt.getVolume(shape)).toBeCloseTo(solid.volume(), 1);
  });
});

test('a hollowed cylinder has round walls inside and outside', () => {
  const { shape, approximate, solid } = build({
    type: 'cylinder',
    features: [
      {
        t: 'shell',
        y: [
          [
            [0.5, 0.5, 1],
            [0, 0, 1],
          ],
        ],
        wall: 1,
      },
    ],
  });
  expect(solid.trouble).toBeFalsy();
  expect(approximate).toBe(false);
  expect(kinds(shape)).toEqual({ cylinder: 2, plane: 3 });
});

test('a drawing becomes exact: rounded rectangle with a round hole, raised, turned and as a pipe', () => {
  const sketch = {
    shapes: [
      { type: 'rect', a: [0, 0], b: [30, 20], yr: 4 },
      { type: 'circle', m: [15, 10], r: 5, hole: true },
    ],
  };
  const { shape, approximate, reason } = build({ type: 'sketch', sketch, p: { h: 6 } });
  expect(reason).toBeFalsy();
  expect(approximate).toBe(false);
  expect(kinds(shape)).toEqual({ plane: 6, cylinder: 5 });
  const ring = { shapes: [{ type: 'circle', m: [20, 0], r: 3 }] };
  expect(kinds(build({ type: 'sketch', sketch: ring, p: { module: 'revolve' } }).shape)).toEqual({ torus: 1 });
  const path = {
    shapes: [
      {
        type: 'polygon',
        isOpen: true,
        n: [
          [0, 0],
          [30, 0],
          [30, 20],
        ],
      },
    ],
  };
  const pipe = build({ type: 'sketch', sketch: path, p: { module: 'pipe', diameter: 6, inner: 3 } });
  expect(pipe.reason).toBeFalsy();
  expect(pipe.approximate).toBe(false);
});

describe('the file', () => {
  const design = [
    { ...box, name: 'Kutu ğüşıöç İĞ', color: '#ff3300', position: [0, 0, 0] },
    { id: 2, type: 'cylinder', p: { d: 10, z: 25 }, name: "Mil 'a'", color: '#0080ff', position: [50, 5, 0] },
  ];
  test('names, colours, size and place come back', () => {
    const progress = [];
    const { text, parts } = writeStep({ wasm, occt, nodes: design, onProgress: step => progress.push(step.done) });
    expect(parts.map(part => part.state)).toEqual(['exact', 'exact']);
    expect(progress).toEqual([0, 1, 2]);
    expect(text).toContain('CYLINDRICAL_SURFACE');
    expect(text).toMatch(/SI_UNIT\(\.MILLI\.,\.METRE\.\)/);
    const back = readStep({ occt, text }).parts;
    expect(back.map(part => part.name)).toEqual(['Kutu ğüşıöç İĞ', "Mil 'a'"]);
    expect(back.map(part => part.color)).toEqual(['#ff3300', '#0080ff']);
    const across = [...back[1].v].filter((_, index) => index % 3 === 0);
    expect(Math.min(...across)).toBeCloseTo(45, 1);
    expect(Math.max(...across)).toBeCloseTo(55, 1);
    const mesh = new wasm.Mesh({ numProp: 3, vertProperties: back[1].v, triVerts: back[1].u });
    mesh.merge();
    expect(new wasm.Manifold(mesh).volume() / (Math.PI * 25 * 25)).toBeCloseTo(1, 1);
  });

  test('a part with several bodies keeps its colour on each of them', () => {
    const nodes = [{ id: 1, type: 'ioBox', p: {}, name: 'Kutu', color: '#f59e0b' }];
    const back = readStep({ occt, text: writeStep({ wasm, occt, nodes }).text }).parts;
    expect(back).toHaveLength(4);
    expect(new Set(back.map(part => part.color))).toEqual(new Set(['#f59e0b']));
    expect(new Set(back.map(part => part.name)).size).toBe(4);
  });

  test.each(['ballLiftScrew', 'archimedesPumpScrew', 'windTurbineRotor'])(
    '%s has smooth blades',
    type => {
      const { text, parts } = writeStep({ wasm, occt, nodes: [{ id: 1, type, p: {}, name: type }] });
      expect(parts[0].state).toBe('exact');
      expect(text.length).toBeLessThan(3e6);
    },
    60000,
  );

  test('an assembly in inches keeps turned parts in place', () => {
    const file = occt.createXCAFDocument();
    const root = file.addShape(occt.makeBox(1, 1, 1), { name: 'gövde', color: [1, 0, 0] });
    const inside = occt.createXCAFDocument();
    inside.close();
    const location = { tx: 10, ty: 0, tz: 5, rx: 0, ry: Math.PI / 2, rz: 0 };
    file.addChild(root, occt.makeCylinder(2, 5), { name: 'mil', location, color: [0, 1, 0] });
    const back = readStep({ occt, text: file.exportSTEP({ unit: 'inch' }) }).parts;
    expect(back.map(part => part.name)).toEqual(['gövde', 'mil']);
    const across = [...back[1].v].filter((_, index) => index % 3 === 0);
    expect(Math.min(...across)).toBeCloseTo(10, 2);
    expect(Math.max(...across)).toBeCloseTo(15, 2);
  });

  test('an imported mesh is written flat and says so; only-true-surfaces leaves it out', () => {
    const ball = wasm.Manifold.sphere(5, 32).getMesh();
    const nodes = [design[0], { id: 7, type: 'mesh', mesh: 'm1', name: 'Tarama' }];
    const meshes = { m1: { v: Array.from(ball.vertProperties), u: Array.from(ball.triVerts) } };
    const { parts } = writeStep({ wasm, occt, nodes, meshes });
    expect(parts.map(part => part.state)).toEqual(['exact', 'approximate']);
    const strict = writeStep({ wasm, occt, nodes, meshes, exactOnly: true });
    expect(strict.parts.map(part => part.state)).toEqual(['exact', 'skipped']);
    expect(readStep({ occt, text: strict.text }).parts).toHaveLength(1);
  });

  test('says plainly when the file is something else, broken or without a body', () => {
    expect(() => readStep({ occt, text: 'solid x' })).toThrow('STEP dosyası değil');
    expect(() => readStep({ occt, text: 'ISO-10303-21;\nHEADER;\nENDSEC;\nDATA;\n#1=' })).toThrow();
    const line = occt.exportStep(occt.makeLineEdge({ x: 0, y: 0, z: 0 }, { x: 5, y: 0, z: 0 }));
    expect(() => readStep({ occt, text: line })).toThrow('kapalı gövde yok');
  });

  /** Joins solids given as Manifold objects into one mesh, as an imported STL holds them. */
  const meshOf = (...solids) => {
    const { vertProperties, triVerts } = wasm.Manifold.union(solids).getMesh();
    return { v: Float32Array.from(vertProperties), u: Uint32Array.from(triVerts) };
  };
  const cube = (size, x = 0) => wasm.Manifold.cube([size, size, size], true).translate([x, 0, 0]);
  const volumeOf = ({ v, u }) =>
    new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: v, triVerts: u })).volume();

  test.each([24, 40, 60])('a prism with %i sides keeps its flat sides', n => {
    const { shape, approximate } = build({ type: 'prism', p: { n, sw: 20, z: 10 } });
    expect(kinds(shape)).toEqual({ plane: n + 2 });
    expect(approximate).toBe(false);
  });

  test('a drawn polygon with many sides stays a polygon, also when twisted', () => {
    const sketch = { shapes: [{ type: 'regular', m: [0, 0], r: 20, k: 36, angle: 0 }] };
    expect(kinds(build({ type: 'sketch', sketch, p: { h: 5 } }).shape)).toEqual({ plane: 38 });
    const tower = build({ type: 'twistedTower', p: { n: 24 } });
    expect(occt.getSubShapes(tower.shape, 'face').length).toBeGreaterThan(24);
  });

  test('a mesh with two bodies, and one with a hollow inside, stay solid', () => {
    const inside = cube(10);
    const meshes = {
      two: meshOf(cube(10), cube(6, 30)),
      hollow: meshOf(cube(20).subtract(inside)),
      ball: meshOf(cube(20).subtract(inside), cube(4)),
    };
    const nodes = Object.keys(meshes).map((mesh, id) => ({ id, type: 'mesh', mesh, name: mesh }));
    const { text, parts } = writeStep({ wasm, occt, nodes, meshes });
    expect(parts.map(part => part.state)).toEqual(['exact', 'exact', 'exact']);
    const back = readStep({ occt, text }).parts;
    const total = name =>
      back.filter(part => part.name.startsWith(name)).reduce((sum, part) => sum + volumeOf(part), 0);
    expect(total('two')).toBeCloseTo(1216, 1);
    expect(total('hollow')).toBeCloseTo(7000, 1);
    expect(total('ball')).toBeCloseTo(7064, 1);
  });

  test('two equal parts in the same place are both written', () => {
    const nodes = ['Bir', 'İki'].map((name, id) => ({ ...box, id, name }));
    const back = readStep({ occt, text: writeStep({ wasm, occt, nodes }).text }).parts;
    expect(back.map(part => part.name).sort()).toEqual(['Bir', 'İki']);
  });

  test('a closed skin beside a real solid is read too, an open surface is counted', () => {
    const skin = occt.getSubShapes(occt.translate(occt.makeBox(10, 10, 10), 40, 0, 0), 'shell')[0];
    const open = occt.getSubShapes(occt.translate(occt.makeBox(10, 10, 10), 80, 0, 0), 'face')[0];
    const file = occt.createXCAFDocument();
    file.addShape(occt.makeCompound([occt.makeBox(5, 5, 5), skin, open]), { name: 'Karışık' });
    const { parts, left } = readStep({ occt, text: file.exportSTEP() });
    expect(parts.map(volumeOf).map(Math.round).sort()).toEqual([1000, 125]);
    expect(left).toBe(1);
  });
});
