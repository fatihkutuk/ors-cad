import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { readFileSync } from 'node:fs';
import { fromStored } from '../src/core/file-format.js';
import { createKernel } from '../src/kernel/manifold.js';
import { loadFonts } from '../src/io/fonts.js';
import { createWorkbench, searchParts, manual } from '../src/core/workbench.js';
import { validate } from '../src/core/document.js';
import { PARTS } from '../src/parts/index.js';
const wasm = await Module();
wasm.setup();
await loadFonts(async a => {
  const b = readFileSync(`public/yazi/${a}.ttf`);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
});
const build = () => {
    const T = createWorkbench(createKernel(wasm));
    T.fresh('Deneme');
    return T;
  },
  volumeOf = (T, name) => T.inspect(name).volume_cm3 * 1000;
describe('arayüzsüz tezgâh', () => {
  it('kutu, delik, yuvarlatma, kabuk: hacimler doğru', () => {
    const T = build();
    T.is('add_part', { type: 'box', name: 'Gövde', sizes: { x: 40, y: 30, z: 20, r: 0 }, position: [0, 0, 0] });
    expect(volumeOf(T, 'Gövde')).toBeCloseTo(24000, 0);
    T.is('add_part', { type: 'cylinder', name: 'Delik', sizes: { d: 10, z: 40 }, position: [0, 0, -5], cutter: true });
    T.is('combine', { parts: ['Gövde'], cutters: ['Delik'], name: 'Delikli' });
    expect(volumeOf(T, 'Delikli')).toBeGreaterThan(24000 - Math.PI * 25 * 20 - 5);
    expect(volumeOf(T, 'Delikli')).toBeLessThan(24000 - Math.PI * 25 * 20 + 25);
    const v = volumeOf(T, 'Delikli');
    T.is('processFeature', { part: 'Delikli', type: 'fillet', size: 4, edges: 'vertical' });
    expect(v - volumeOf(T, 'Delikli')).toBeCloseTo((4 - Math.PI) * 16 * 20, -1);
    T.is('modify', { part: 'Delik', sizes: { d: 6 } });
    expect(volumeOf(T, 'Delikli')).toBeGreaterThan(v);
    expect(T.check()).toEqual([]);
  });
  it('dönük ve taşınmış parçada üst yüz ve üst kenar doğru bulunur', () => {
    const T = build();
    T.is('add_part', {
      type: 'box',
      name: 'K',
      sizes: { x: 40, y: 30, z: 20, r: 0 },
      position: [13, -7, 40],
      rotation: [90, 0, 0],
    });
    const [, , z] = T.inspect('K').size_mm;
    expect(z).toBeCloseTo(30, 3);
    T.is('processFeature', { part: 'K', type: 'pull', size: 5, faces: ['top'] });
    expect(T.inspect('K').size_mm[2]).toBeCloseTo(35, 2);
    T.is('processFeature', { part: 'K', type: 'shell', size: 2, faces: ['top'] });
    expect(volumeOf(T, 'K')).toBeCloseTo(40 * 20 * 35 - 36 * 16 * 33, -1);
    T.is('processFeature', { part: 'K', type: 'chamfer', size: 1, edges: 'bottom_outer' });
    expect(T.doc.nodes[0].features.at(-1).k.length).toBe(4);
  });
  it('üst yüz en üstteki düzlemdir, geniş olan değil', () => {
    const T = build();
    T.is('add_part', { type: 'box', name: 'A', sizes: { x: 50, y: 50, z: 10, r: 0 }, position: [0, 0, 0] });
    T.is('add_part', { type: 'box', name: 'B', sizes: { x: 4, y: 4, z: 2.5, r: 0 }, position: [0, 0, 8] });
    T.is('combine', { parts: ['A', 'B'], name: 'G' });
    T.is('processFeature', { part: 'G', type: 'pull', size: 2, faces: ['top'] });
    expect(T.inspect('G').size_mm[2]).toBeCloseTo(12.5, 2);
  });
  it('hatalı adım belgeyi bozmaz ve nedenini söyler', () => {
    const T = build();
    T.is('add_part', { type: 'box', name: 'K', sizes: { x: 20, y: 20, z: 5, r: 0 } });
    const o = JSON.stringify(T.doc);
    expect(() => T.is('processFeature', { part: 'K', type: 'fillet', size: 50, edges: 'top' })).toThrow();
    expect(() => T.is('add_part', { type: 'box', sizes: { best: 5 } })).toThrow(/x \(/);
    expect(() => T.is('add_part', { type: 'yokboyle' })).toThrow(/yok/);
    expect(() => T.is('modify', { part: 'Z', sizes: { x: 5 } })).toThrow(/Tasarımdakiler: K/);
    expect(() => T.is('combine', { parts: ['K'], cutters: ['K'] })).toThrow();
    expect(JSON.stringify(T.doc)).toBe(o);
    expect(volumeOf(T, 'K')).toBeCloseTo(2000, 0);
  });
  it('akıllı vida iki parçayı birleştirir, vida çıktıya girmez', () => {
    const T = build();
    T.is('add_part', { type: 'box', name: 'Alt', sizes: { x: 60, y: 40, z: 20, r: 0 }, position: [0, 0, 0] });
    T.is('add_part', { type: 'box', name: 'Kapak', sizes: { x: 60, y: 40, z: 4, r: 0 }, position: [0, 0, 20] });
    const r = T.is('screw', {
      places: [
        [22, 12],
        [-22, 12, 0],
        [-22, -12],
        [22, -12],
      ],
      diameter: 'M3',
    });
    expect(r.screws.length).toBe(4);
    expect(r.ids.length).toBe(8);
    expect(T.check()).toEqual([]);
    const last = T.inspect(),
      m = last.parts.filter(p => p.purchased);
    expect(m.length).toBe(8);
    expect(T.output('stl').byteLength ?? T.output('stl').length).toBeGreaterThan(1000);
  });
  it('eskiz: bütün yöntemler katı verir', () => {
    const T = build(),
      e = (name, method, shapes, extra = {}) => {
        T.is('add_sketch', { name, method, shapes, ...extra });
        return volumeOf(T, name);
      };
    expect(
      e(
        'A',
        'extrude',
        [
          { type: 'rectangle', width: 20, height: 10 },
          { type: 'circle', diameter: 4, hole: true },
        ],
        { height: 5 },
      ),
    ).toBeCloseTo((200 - Math.PI * 4) * 5, -1);
    expect(
      e('B', 'revolve', [
        {
          type: 'line',
          points: [
            [5, 0],
            [10, 0],
            [10, 8],
            [5, 8],
          ],
        },
      ]),
    ).toBeCloseTo(Math.PI * 75 * 8, -1.5);
    expect(
      e(
        'C',
        'pipe',
        [
          {
            type: 'line',
            open: true,
            points: [
              [0, 0],
              [30, 0],
              [30, 20],
            ],
          },
        ],
        { diameter: 6, inner_diameter: 4 },
      ),
    ).toBeGreaterThan(500);
    expect(
      e(
        'D',
        'loft',
        [
          { type: 'rectangle', width: 20, height: 20 },
          { type: 'circle', diameter: 10 },
        ],
        { height: 15 },
      ),
    ).toBeGreaterThan(2000);
    expect(
      e('F', 'sweep', [
        {
          type: 'line',
          open: true,
          points: [
            [0, 0],
            [40, 0],
          ],
        },
        { type: 'regular', centre: [0, 20], sides: 6, diameter: 8 },
      ]),
    ).toBeGreaterThan(1000);
  });
  it('çoğaltma, değişken, geri alma', () => {
    const T = build();
    T.is('variable', { name: 'len', value: 30 });
    T.is('add_part', { type: 'cylinder', name: 'Ayak', sizes: { d: 6, z: 'len' }, position: [20, 0, 0] });
    T.is('duplicate', { parts: ['Ayak'], count: 4, centre: [0, 0] });
    expect(T.doc.nodes.length).toBe(4);
    expect(T.doc.nodes[2].position[0]).toBeCloseTo(-20, 3);
    T.is('variable', { name: 'len', value: 12 });
    expect(T.doc.nodes.every(d => Math.abs(T.inspect(d.name).size_mm[2] - 12) < 0.01)).toBe(true);
    T.undo();
    expect(T.inspect('Ayak').size_mm[2]).toBeCloseTo(30, 2);
    T.undo();
    expect(T.doc.nodes.length).toBe(1);
  });
  it('montajla: set birleşir, motor döndürür, dagit eski yerlerine koyar', () => {
    const T = build();
    for (const [type, name, position, sizes] of [
      ['pumpVolute', 'Gövde', [0, 0, 0], { t: 12, gd: 17.5, gh: 5 }],
      ['impeller', 'Çark', [80, 0, 0], { flat: false }],
      ['dcMotor', 'Motor', [0, 90, 0], {}],
      ['centrifugalCover', 'Kapak', [-90, 0, 0], {}],
    ])
      T.is('add_part', { type, name, position, sizes });
    const once = JSON.stringify(T.doc.nodes.map(d => d.position)),
      r = T.is('assemble', {});
    expect(r.base).toBe('Gövde');
    expect(r.order).toEqual(['Motor', 'Çark', 'Kapak']);
    expect(r.warning).toEqual([]);
    T.is('motion', { motor: 'Motor' });
    expect(Object.keys(T.doc.motion.linked).length).toBe(1);
    T.is('assemble', { lay_out: true });
    expect(JSON.stringify(T.doc.nodes.map(d => d.position))).toBe(once);
    expect(() => T.is('assemble', { lay_out: true })).toThrow(/birleşik değil/);
  }, 20000);
  it('dişli hareketi: oran doğru, dişler oturur', () => {
    const T = build();
    T.is('add_part', { type: 'gear', name: 'Küçük', sizes: { module: 1, z: 12, h: 6 }, position: [0, 0, 0] });
    T.is('add_part', { type: 'gear', name: 'Büyük', sizes: { module: 1, z: 36, h: 6 }, position: [24, 0, 0] });
    const r = T.is('motion', { motor: 'Küçük', speed: 30 });
    expect(r.speeds['Büyük']).toBe('-10 devir/dk');
    expect(T.check()).toEqual([]);
  });
  it('kaydedilen dosya açılır, kimlikler korunur; bozuk kimlik yenilenir', () => {
    const T = build();
    T.is('add_part', { type: 'box', name: 'A' });
    T.is('add_part', { type: 'cylinder', name: 'B' });
    T.is('combine', { parts: ['A', 'B'], name: 'AB' }).ids;
    const j = fromStored(JSON.parse(T.output('ors'))),
      ids = l => l.flatMap(d => [d.id, ...(d.children ? ids(d.children) : [])]);
    expect(ids(validate(j).doc.nodes)).toEqual(ids(T.doc.nodes));
    const T2 = build();
    T2.load(j);
    expect(volumeOf(T2, 'AB')).toBeCloseTo(volumeOf(T, 'AB'), 1);
    const b = validate({
      nodes: [
        { id: 'a', type: 'box' },
        { id: 'a', type: 'box' },
        { id: '"><img', type: 'box' },
        { id: 5, type: 'box' },
        { type: 'box' },
      ],
    }).doc.nodes.map(d => d.id);
    expect(new Set(b).size).toBe(5);
    expect(b[0]).toBe('a');
    expect(b.every(i => /^[A-Za-z][\w-]*$/.test(i))).toBe(true);
  });
  it('arama ve elle anlatım her parçada çalışır', () => {
    expect(searchParts('raspberry').length).toBeGreaterThan(0);
    expect(searchParts('dişli')[0]).toBe('gear');
    for (const t of Object.keys(PARTS)) expect(manual('add_part', { type: t }).caption).toContain(PARTS[t].name);
  });
});
