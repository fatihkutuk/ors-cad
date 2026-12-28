// Designs saved before the names became English must open with every size, choice, sketch and operation.
// The files in old-files/ were written by that older version; never regenerate them with the current one.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import Module from 'manifold-3d';
import { validate } from '../src/core/document.js';
import { fromStored, toStored } from '../src/core/file-format.js';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';

const read = name => JSON.parse(readFileSync(`test/old-files/${name}`, 'utf8'));
const VOLUMES = read('volumes.json');
let K;

beforeAll(async () => {
  const wasm = await Module();
  wasm.setup();
  K = createKernel(wasm);
});

describe('eski dosyalar', () => {
  it.each(Object.keys(VOLUMES))('%s aynı hacimle açılır, kaydedilip yeniden açılır', name => {
    const volumes = stored => {
      const { doc } = validate(fromStored(stored));
      return K.build(doc.nodes, doc.vars).result.map(r => {
        expect(r.fail).toBeUndefined();
        return r.m.volume();
      });
    };
    const stored = read(`${name}.ors`);
    for (const version of [stored, toStored(fromStored(stored))]) {
      const found = volumes(version);
      expect(found).toHaveLength(VOLUMES[name].length);
      found.forEach((v, i) => expect(Math.abs(v - VOLUMES[name][i])).toBeLessThan(0.02 + v * 1e-5));
    }
  });

  it('her parçanın her ölçüsü ve seçeneği okunur', () => {
    const lost = [];
    for (const [type, sizes] of Object.entries(read('parts.json'))) {
      const longest = Math.max(1, ...Object.values(sizes).map(v => (Array.isArray(v) ? v.length : 1)));
      for (let i = 0; i < longest; i++) {
        const p = Object.fromEntries(
          Object.entries(sizes).map(([key, v]) => [key, Array.isArray(v) ? v[i % v.length] : v]),
        );
        const node = fromStored({ tur: type, p });
        const fields = PARTS[node.type]?.fields;
        if (!fields) {
          lost.push(type);
          break;
        }
        for (const [key, v] of Object.entries(node.p)) {
          const options = fields[key]?.options?.map(o => String(Array.isArray(o) ? o[0] : o));
          if (!fields[key] || (options && !options.includes(String(v)))) lost.push(`${type}.${key} = ${v}`);
        }
      }
    }
    expect([...new Set(lost)]).toEqual([]);
  });
});

describe('tarayıcı deposu', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('tablo adları değişmez, yoksa kayıtlı tasarımlar görünmez', async () => {
    const tables = [];
    const request = {
      result: { objectStoreNames: { contains: () => false }, createObjectStore: name => tables.push(name) },
    };
    vi.stubGlobal('indexedDB', { open: (name, version) => (tables.push(name, version), request) });
    const { all } = await import('../src/storage/database.js');
    all();
    request.onupgradeneeded();
    expect(tables).toEqual(['ors', 2, 'tasarim', 'bulut']);
  });
});
