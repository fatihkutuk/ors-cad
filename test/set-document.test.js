// Ready sets inside a document: adding, resizing, copying and the command interface.
import { describe, expect, it } from 'vitest';
import * as T from './set-tools.js';
import { SETS, resizeSet, setNodes, splitKits } from '../src/kitaplik/mechanisms-core.js';
import LAYOUTS from '../src/kitaplik/mechanism-layouts.js';
import { HAZIR, coz } from '../src/kitaplik/index.js';
import { packBoxes } from '../src/assembly/packing.js';
import { denetle } from '../src/belge.js';
import { bul } from '../src/arama.js';
import { elle, parcaAra, parcaBilgi, tezgahKur } from '../src/tezgah.js';
import { PARCALAR } from '../src/kitaplik/index.js';

let count = 0;
const newId = () => `n${++count}`;

describe('hazır takımlar belgede', () => {
  it('her takımın baskı dizilimi güncel', () => {
    for (const [id, set] of Object.entries(SETS)) expect(LAYOUTS[id]?.length, id).toBe(set.seats({}).length);
    expect(Object.keys(LAYOUTS).length).toBe(Object.keys(SETS).length);
  });

  it('kutular üst üste binmeden dizilir, sığmayan için boş döner', () => {
    const boxes = [60, 50, 40, 30, 20, 10].map(w => ({ min: [-w / 2, -w, -3], max: [w / 2, w, 5] }));
    const shifts = packBoxes(boxes, 216, 216);
    const placed = boxes.map((b, i) => [b.min[0] + shifts[i][0], b.max[0] + shifts[i][0], b.min[1] + shifts[i][1], b.max[1] + shifts[i][1], b.min[2] + shifts[i][2]]);
    placed.forEach((a, i) => {
      expect(a[4]).toBe(0);
      expect(Math.max(-a[0], a[1], -a[2], a[3])).toBeLessThanOrEqual(108.01);
      for (const b of placed.slice(i + 1)) expect(a[1] <= b[0] || b[1] <= a[0] || a[3] <= b[2] || b[3] <= a[2]).toBe(true);
    });
    expect(packBoxes([{ min: [0, 0, 0], max: [300, 5, 5] }], 216, 216)).toBe(null);
  });

  it('takımın ölçüsü değişince vida, mil ve parça sayısı da uyar', () => {
    const nodes = setNodes('vise', newId);
    const other = { id: 'x', tur: 'kutu', ad: 'Kutu', kon: [0, 0, 0], don: [0, 0, 0], p: {} };
    const { nodes: next, changed } = resizeSet([...nodes, other], nodes[0].kit, {}, { open: 70 }, newId);
    expect(next.length).toBe(nodes.length + 1);
    expect(next.at(-1)).toBe(other);
    const rod = list => list.find(d => d.tur === 'leadScrew');
    expect(rod(changed).p.L).toBeGreaterThan(rod(nodes).p.L);
    expect(rod(changed).id).toBe(rod(nodes).id);
    const chain = setNodes('dragChain', newId);
    const longer = resizeSet(chain, chain[0].kit, {}, { links: 18 }, newId);
    expect(longer.nodes.length).toBe(chain.length + 4);
    expect(new Set(longer.nodes.map(d => d.id)).size).toBe(longer.nodes.length);
    const shorter = resizeSet(longer.nodes, chain[0].kit, { links: 18 }, { links: 12 }, newId);
    expect(shorter.nodes.length).toBe(chain.length - 2);
  });

  it('silinen parça ölçü değişince geri gelmez, geçersiz ölçü belgeye girmez', () => {
    const nodes = setNodes('dragChain', newId).slice(1);
    expect(resizeSet(nodes, nodes[0].kit, {}, { inside: 20 }, newId).nodes.length).toBe(nodes.length);
    expect(() => resizeSet(nodes, nodes[0].kit, {}, { inside: 90 }, newId)).toThrow(/en çok/);
  });

  it('kopyalanan takım ayrı değişir, dosyadan açılınca bağ korunur', () => {
    const nodes = setNodes('pinHinge', newId);
    const copy = structuredClone(nodes);
    splitKits(copy, newId);
    expect(new Set(copy.map(d => d.kit)).size).toBe(1);
    expect(copy[0].kit).not.toBe(nodes[0].kit);
    const { belge } = denetle({ surum: 2, ad: 'a', dugum: nodes, deg: [] });
    expect(belge.dugum[0].kit).toBe(nodes[0].kit);
    const broken = denetle({ surum: 2, ad: 'a', dugum: [{ ...nodes[0], kit: { a: 1 } }], deg: [] });
    expect(broken.belge.dugum[0].kit).toBeUndefined();
  });

  it('aramada takım, parçalarından önce çıkar', () => {
    for (const [word, id] of [['mengene', 'vise'], ['iris', 'iris'], ['enjektör pompası', 'syringePump'], ['kablo zinciri', 'dragChain']]) {
      expect(bul(word, { parcalar: PARCALAR, hazir: HAZIR })[0].id, word).toBe(`set:${id}`);
      expect(parcaAra(word)[0], word).toBe(`set:${id}`);
    }
    for (const key of Object.keys(HAZIR).filter(k => HAZIR[k].set)) expect(PARCALAR[coz(key)[0]].set).toBe(HAZIR[key].set);
  });

  it('komutla eklenir, ölçüsüyle birleşir ve çalışır', () => {
    const bench = tezgahKur(T.kernel);
    bench.yeni('Deneme');
    expect(parcaBilgi('set:vise').olculer.open.varsayilan).toBe(50);
    expect(elle('parca_ekle', { tur: 'set:vise' }).metin).toMatch(/Vidalı mengene/);
    expect(() => bench.is('parca_ekle', { tur: 'set:vise', olculer: { nope: 3 } })).toThrow(/ölçüsü yok/);
    expect(bench.belge.dugum.length).toBe(0);
    const added = bench.is('parca_ekle', { tur: 'set:vise', olculer: { open: 60 } });
    expect(added.idler.length).toBe(SETS.vise.seats({}).length);
    expect(new Set(bench.belge.dugum.map(d => d.ad)).size).toBe(added.idler.length);
    expect(bench.is('montajla', {}).uyari || []).toEqual([]);
    const motion = bench.is('hareket', { motor: 'Çevirme topuzu' });
    expect(JSON.stringify(motion.uyari || [])).not.toMatch(/çarp/);
  });
});
