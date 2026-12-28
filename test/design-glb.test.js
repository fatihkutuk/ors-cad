// The design as one GLB, and what happens to the parts that are not in it.
import { beforeAll, describe, expect, it } from 'vitest';
import manifoldModule from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { designGlb } from '../src/io/design-glb.js';

let kernel;
beforeAll(async () => {
  const wasm = await manifoldModule();
  wasm.setup();
  kernel = createKernel(wasm);
});
const part = (id, type, extra = {}) => ({
  id,
  type,
  name: id,
  p: {},
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  ...extra,
});
const namesIn = file => {
  const { length } = file;
  const size = new DataView(file.buffer, file.byteOffset, length).getUint32(12, true);
  return JSON.parse(new TextDecoder().decode(file.subarray(20, 20 + size))).nodes.map(node => node.name);
};

describe('Tasarımı GLB olarak yazma', () => {
  it('açılmamış delik dosyaya girmez ama ekrandaki katısı silinmez', () => {
    const design = { nodes: [part('Kutu', 'box'), part('Delik', 'cylinder', { operation: 'hole' })], vars: [] };
    const hole = kernel.build(design.nodes, []).result.find(({ id }) => id === 'Delik').m;
    for (let time = 0; time < 3; time += 1) expect(namesIn(designGlb(design, kernel))).toContain('Kutu');
    expect(namesIn(designGlb(design, kernel))).not.toContain('Delik');
    expect(hole.volume()).toBeGreaterThan(0);
  });

  it('yalnız istenen parçaları yazar', () => {
    const design = { nodes: [part('Bir', 'box'), part('İki', 'box')], vars: [] };
    const names = namesIn(designGlb(design, kernel, new Set(['İki'])));
    expect(names).toContain('İki');
    expect(names).not.toContain('Bir');
  });

  it('bozuk parça ya da boş tasarım varken dosya vermez', () => {
    const broken = { nodes: [part('Kutu', 'box'), part('Eksik ağ', 'mesh', { mesh: 'yok' })], vars: [] };
    expect(() => designGlb(broken, kernel)).toThrow('Eksik ağ');
    expect(() => designGlb({ nodes: [], vars: [] }, kernel)).toThrow('katı parça yok');
  });
});
