import Module from 'manifold-3d';
import { beforeAll, describe, expect, it } from 'vitest';
import { validate } from '../src/core/document.js';
import { createKernel } from '../src/kernel/manifold.js';
import { fromStored, toStored } from '../src/core/file-format.js';
import { solidsToNodes } from '../src/modes/cad-bridge.js';
import { readModes } from '../src/modes/mode-data.js';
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

describe('drone projesi', () => {
  const propose = purpose => completeElectronics(proposeCombinations({ purpose }, 1).proposals[0].design);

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
