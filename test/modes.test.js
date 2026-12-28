import Module from 'manifold-3d';
import { beforeAll, describe, expect, it } from 'vitest';
import { validate } from '../src/core/document.js';
import { createKernel } from '../src/kernel/manifold.js';
import { fromStored, toStored } from '../src/core/file-format.js';
import { solidsToNodes } from '../src/modes/cad-bridge.js';
import { fits, readModes } from '../src/modes/mode-data.js';
import { readParts } from '../src/modes/cad-reader.js';
import { createStore as createHistory } from '../src/modes/shared/history.js';
import { MODES } from '../src/modes/registry.js';
import { makeGroup, createNode } from '../src/core/document.js';
import { airframeToSolids, propellerToSolids } from '../src/modes/drone/cad-export.js';
import { proposeCombinations } from '../src/modes/drone/engine/index.js';
import { completeElectronics, partOf } from '../src/modes/drone/parts.js';
import { calculate, createStore } from '../src/modes/drone/ui/store.js';

const drone = {
  version: 1,
  data: { step: 'parts', design: { name: 'Deneme', layout: { type: 'quad-x' }, motor: 'x' } },
};

describe('mod verisi', () => {
  it('dosyaya yazılıp okununca değişmez', () => {
    const file = { version: 2, name: 'Kutu', nodes: [], modes: { drone } };
    const loaded = validate(fromStored(JSON.parse(JSON.stringify(toStored(file))))).doc;
    expect(loaded.modes).toEqual({ drone });
    expect(loaded.nodes).toEqual([]);
  });

  it('eski dosyaya mod alanı eklemez, bozuk veriyi atar', () => {
    expect(validate({ nodes: [] }).doc).not.toHaveProperty('modes');
    expect(readModes({ drone: { version: 'x', data: {} }, 'Kötü Ad': drone, other: { version: 1, data: [] } })).toEqual(
      {},
    );
    expect(readModes([drone])).toEqual({});
    expect(() => readModes({ drone: { version: 1, data: { text: 'a'.repeat(600_000) } } })).toThrow('çok büyük');
  });

  it('tanımadığı modun verisini saklar', () => {
    expect(readModes({ robot: { version: 7, data: { arm: 3 } } })).toEqual({ robot: { version: 7, data: { arm: 3 } } });
  });

  it('her modun kimliği tektir ve bilgisi tamdır', () => {
    expect(new Set(MODES.map(mode => mode.id)).size).toBe(MODES.length);
    for (const mode of MODES)
      expect(mode).toMatchObject({
        title: expect.any(String),
        hint: expect.any(String),
        version: expect.any(Number),
        load: expect.any(Function),
      });
  });
});

describe('modların ortak parçaları', () => {
  it('sığmayan veri kaydedilmeden önce anlaşılır', () => {
    expect(fits({ text: 'a'.repeat(499_000) })).toBe(true);
    expect(fits({ text: 'a'.repeat(500_000) })).toBe(false);
  });

  it('geri alma, yineleme; not geri alınmaz', () => {
    const saved = [];
    const store = createHistory({ speed: 1, tab: 'a' }, project => saved.push(project));
    store.update({ speed: 2 });
    store.note({ tab: 'b' });
    store.update(project => ({ speed: project.speed + 1 }));
    store.update({ speed: 3 }); // nothing changed: no step
    store.undo();
    expect(store.project).toEqual({ speed: 2, tab: 'b' });
    store.undo();
    expect(store.project.speed).toBe(1);
    expect(store.canUndo()).toBe(false);
    store.redo();
    store.redo();
    expect(store.project.speed).toBe(3);
    expect(saved.at(-1).speed).toBe(3);
  });

  it('kaydedilemeyen değişikliği almaz, ekranı eski hâline çağırır', () => {
    let limit = 10;
    let saved = null;
    let heard = null;
    const store = createHistory({ text: 'a' }, project => {
      if (JSON.stringify(project).length > limit + 11) return false;
      saved = project;
      return undefined;
    });
    store.subscribe(project => {
      heard = project;
    });
    expect(store.update({ text: 'abc' })).toBe(true);
    heard = null;
    expect(store.update({ text: 'a'.repeat(50) })).toBe(false);
    expect(heard).toEqual({ text: 'abc' });
    expect(store.project).toBe(saved);
    expect(store.canRedo()).toBe(false);
    store.undo();
    expect(store.project.text).toBe('a');
    expect(store.canUndo()).toBe(false);
    // A refused change also leaves the steps that can be taken again
    expect(store.update({ text: 'a'.repeat(50) })).toBe(false);
    expect(store.canRedo()).toBe(true);
    limit = -9;
    store.redo();
    expect(store.project.text).toBe('a');
    expect(store.canRedo()).toBe(true);
  });

  it('parçaları dünya ölçüsünde okur, tasarımı değiştirmez', async () => {
    const wasm = await Module();
    wasm.setup();
    const kernel = createKernel(wasm);
    const nodes = [
      createNode([], 'box', { id: 'a', name: 'Kutu', p: { x: 'en', y: 20, z: 10, r: 0 }, position: [100, 0, 5] }),
      createNode([], 'box', { id: 'b', name: 'Bozuk', p: { x: 'yok' } }),
      createNode([], 'box', { id: 'c', name: 'Gizli', hidden: true }),
      createNode([], 'box', { id: 'd', name: 'Delik', operation: 'hole' }),
    ];
    const document = { nodes, vars: [{ name: 'en', expression: '40' }] };
    const before = JSON.stringify(document);
    const { parts, skipped, absent } = readParts(document, kernel);
    expect(JSON.stringify(document)).toBe(before);
    expect(parts.map(part => part.id)).toEqual(['a']);
    expect(skipped).toEqual(['Bozuk']);
    // Not deleted: a mode must keep what it knows about them
    expect(absent).toEqual([
      { id: 'b', name: 'Bozuk' },
      { id: 'c', name: 'Gizli' },
      { id: 'd', name: 'Delik' },
    ]);
    const group = { ...createNode([], 'box', { id: 'g', name: 'Grup' }), type: 'group', children: [nodes[0]] };
    expect(readParts({ nodes: [group], vars: document.vars }, kernel).absent).toContainEqual({
      id: 'a',
      name: nodes[0].name,
    });
    const [box] = parts;
    const xs = [...box.positions].filter((_, index) => index % 3 === 0);
    expect(Math.min(...xs)).toBeCloseTo(80, 3);
    expect(Math.max(...xs)).toBeCloseTo(120, 3);
    expect(box.position).toEqual([100, 0, 5]);
    nodes[0].color = '#123456';
    expect(readParts(document, kernel).parts[0].revision).toBe(box.revision);
    nodes[0].position = [0, 0, 0];
    const moved = readParts(document, kernel).parts[0].revision;
    expect(moved).not.toBe(box.revision);
    // A size that comes from a variable, also through a second one; other variables do not matter
    document.vars = [
      { name: 'taban', expression: '35' },
      { name: 'en', expression: 'taban * 2' },
    ];
    const [wide] = readParts(document, kernel).parts;
    expect(Math.max(...wide.positions)).toBeCloseTo(35, 3);
    expect(wide.revision).not.toBe(moved);
    document.vars[0].expression = '45';
    const wider = readParts(document, kernel).parts[0].revision;
    expect(wider).not.toBe(wide.revision);
    document.vars.push({ name: 'x', expression: '7' });
    expect(readParts(document, kernel).parts[0].revision).toBe(wider);
  });
});

describe('drone projesi', () => {
  const propose = purpose => completeElectronics(proposeCombinations({ purpose }, 1).proposals[0].design);

  it('kaydedilemeyen değişikliği almaz', () => {
    let room = true;
    const store = createStore(null, () => room);
    const first = propose('learning');
    store.setDesign(first);
    store.setDesign({ ...first, name: 'İkinci' });
    room = false;
    expect(store.setDesign({ ...first, name: 'Üçüncü' })).toBe(false);
    store.setDone('step:a', true);
    expect(store.undo()).toBe(false);
    expect(store.design.name).toBe('İkinci');
    expect(store.project.done?.['step:a']).toBeUndefined();
    room = true;
    expect(store.undo()).toBe(true);
    expect(store.redo()).toBe(true);
    expect(store.design.name).toBe('İkinci');
  });

  it('geri alma ve yineleme tasarımı geri getirir, kaydı bildirir', () => {
    const saved = [];
    const store = createStore(null, data => saved.push(structuredClone(data)));
    const first = propose('learning');
    store.setDesign(first);
    store.setDesign({ ...first, environment: { ...first.environment, windSpeed: 9 } });
    store.undo();
    expect(store.design.environment.windSpeed).toBe(first.environment.windSpeed);
    store.redo();
    expect(store.design.environment.windSpeed).toBe(9);
    expect(saved.at(-1).design.environment.windSpeed).toBe(9);
  });

  describe('gövde tasarım ekranına', () => {
    let kernel;
    beforeAll(async () => {
      const wasm = await Module();
      wasm.setup();
      kernel = createKernel(wasm);
    });
    const toNodes = solids =>
      solidsToNodes(solids, {
        makeNode: (type, extra) => createNode([], type, extra),
        makeGroup: (nodes, extra) => makeGroup([], nodes, extra),
        registerMesh({ positions, indices }) {
          const id = `ag${kernel.meshes.size + 1}`;
          kernel.meshes.set(id, { v: Float32Array.from(positions), u: Uint32Array.from(indices) });
          return id;
        },
      });

    it.each(
      ['learning', 'whoop', 'longRange', 'lift'].filter(id => proposeCombinations({ purpose: id }, 1).proposals.length),
    )('%s: kapalı katı olur, kollar yerindedir', purpose => {
      const { airframe, resolved } = calculate(propose(purpose));
      const nodes = toNodes(airframeToSolids(airframe));
      const { result: results } = kernel.build(nodes, []);
      expect(results.filter(item => item.fail)).toEqual([]);
      const boxes = results.map(item => kernel.size(item.m));
      for (const measure of boxes) expect(measure.volumeOf).toBeGreaterThan(1);
      const reach = Math.max(...boxes.map(({ box }) => box.max[0]));
      const furthest = Math.max(...resolved.layout.rotors.map(rotor => rotor.position[0] * 1000));
      expect(reach).toBeGreaterThan(furthest);
      expect(reach).toBeLessThan(furthest + 60);
      expect(Math.min(...boxes.map(({ box }) => box.min[2]))).toBeCloseTo(0, 1);
    });

    it('pervane kapalı katı olur, mili geçer', () => {
      const design = propose('learning');
      const { resolved } = calculate(design);
      const [node] = toNodes(propellerToSolids(resolved.propeller, null, { spin: 1 }));
      const { m } = kernel.single(node, []);
      const { box, volumeOf } = kernel.size(m);
      expect(box.max[0] - box.min[0]).toBeGreaterThan(partOf(design, 'propeller').diameterInch * 25.4 * 0.9);
      expect(volumeOf).toBeGreaterThan(100);
    });
  });
});
