import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { readFileSync } from 'node:fs';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS, PRESETS, GROUPS } from '../src/parts/index.js';
import { FONTS, addFont } from '../src/io/fonts.js';
import { TEMPLATES } from '../src/gallery/templates.js';
import { resizePart, axisState, movedValue } from '../src/core/dimensions.js';
import { ungroup, mirrorMerge, eulerToQuaternion, quaternionToEuler } from '../src/core/tree.js';
import { stl, obj, threeMf } from '../src/io/export.js';
import { stlOku, objOku, readThreeMf, sit } from '../src/io/import.js';
let K;
beforeAll(async () => {
  const w = await Module();
  w.setup();
  K = createKernel(w);
  for (const t of Object.keys(FONTS)) {
    const b = readFileSync(`public/yazi/${t}.ttf`);
    addFont(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  }
});
const single = (d, vars) => {
    const r = K.build([{ id: 1, ...d }], vars).result[0];
    if (r.fail) throw new Error(r.fail);
    return r.m;
  },
  len = m => K.size(m).dimension,
  difference = (a, b) => a.subtract(b).volume() + b.subtract(a).volume();
describe('kitaplık', () => {
  it('her parçanın grubu listede, adı tek', () => {
    const name = Object.values(PARTS).map(P => P.name);
    expect(new Set(name).size).toBe(name.length);
    for (const P of Object.values(PARTS)) expect(GROUPS).toContain(P.group);
  });
  it('küçük resim listesi güncel', () =>
    expect([...JSON.parse(readFileSync('src/assets/thumbnails.json'))].sort()).toEqual(
      [...Object.keys(PARTS), ...Object.keys(PRESETS)].sort(),
    ));
  it('planet dişlileri birbirine değmiyor', () => {
    for (const [g, p] of [
      [12, 12],
      [15, 12],
      [18, 15],
    ]) {
      const l = single({ type: 'planetarySet', p: { g, p } }).decompose();
      expect(l.length).toBe(5);
    }
  });
  it('kavanoz kapağı gövdeye çakışmadan oturuyor', () => {
    const [a, b] = single({ type: 'screwJar' })
        .decompose()
        .sort((x, y) => y.boundingBox().max[2] - x.boundingBox().max[2]),
      M = m => {
        const q = m.boundingBox();
        return m.translate([-(q.min[0] + q.max[0]) / 2, -(q.min[1] + q.max[1]) / 2, 0]);
      },
      g = M(a),
      k = M(b).rotate([180, 0, 0]);
    let wide = 1e9;
    const z = g.boundingBox().max[2] + 2.4 + 0.1;
    for (let i = 0; i < 90; i++)
      wide = Math.min(wide, g.intersect(k.rotate([0, 0, i * 4]).translate([0, 0, z])).volume());
    expect(wide).toBeLessThan(3);
  }, 60000);
  it('kremayer dişliyle eşleşiyor', () => {
    const d = single({ type: 'gear', p: { z: 20, module: 1.5, shaft: 0 } }),
      k = single({ type: 'rack', p: { module: 1.5, n: 16 } });
    const kr = k.rotate([90, 0, 0]).translate([0, 15 + 5.875, 4]);
    let wide = 1e9;
    for (let x = -2.4; x < 2.4; x += 0.05) wide = Math.min(wide, d.intersect(kr.translate([x, 0, 0])).volume());
    expect(wide).toBeLessThan(1);
  });
  it('uç değerler ya katı verir ya anlaşılır hata', () => {
    for (const [t, P] of Object.entries(PARTS))
      for (const k of [0.4, 2.5]) {
        const p = {};
        for (const [a, b] of Object.entries(P.fields))
          if (typeof b.v === 'number' && !b.options) p[a] = b.whole ? Math.max(1, Math.round(b.v * k)) : b.v * k;
        const r = K.build([{ id: 1, type: t, p }]).result[0];
        if (r.fail) expect(r.fail, t).toMatch(/[a-zçğıöşü]{3}/i);
        else expect(K.size(r.m).volumeOf, t).toBeGreaterThan(0);
      }
  }, 120000);
  it('hazır projeler hatasız, tabladan taşmıyor', () => {
    for (const s of TEMPLATES) {
      const r = K.build(s.build()).result;
      for (const q of r) expect(q.fail, s.name).toBeUndefined();
      const m = K.union(r.map(q => q.m)).m,
        b = K.size(m).box;
      expect(Math.max(...b.max.slice(0, 2), ...b.min.slice(0, 2).map(v => -v)), s.name).toBeLessThan(110);
      expect(b.min[2], s.name).toBeGreaterThan(-0.03);
      let t = 0;
      r.forEach(q => {
        t += K.size(q.m).volumeOf;
      });
      expect(t - K.size(m).volumeOf, s.name).toBeLessThan(1);
      expect(m.decompose().length, s.name).toBeGreaterThanOrEqual(r.length);
    }
  });
  it('metin parçaya sığmıyorsa söyler', () =>
    expect(() => single({ type: 'label', p: { caption: 'ÇOK UZUN BİR ETİKET METNİ' } })).toThrow(/sığmıyor/));
  it('Türkçe harfler çiziliyor', () => {
    for (const h of 'ğĞşŞıİçÇöÖüÜ')
      for (const t of Object.keys(FONTS))
        expect(K.size(single({ type: 'text', p: { caption: h, kind: t } })).volumeOf, h + t).toBeGreaterThan(20);
  });
});
describe('tutamaçla boyutlandırma', () => {
  const bd = (d, h, c) => resizePart(K, [], {}, { id: 1, position: [0, 0, 0], rotation: [0, 0, 0], ...d }, h, c);
  it('eşlenen her eksen istenen ölçüye gelir', () => {
    for (const [t, P] of Object.entries(PARTS))
      for (const i of [0, 1, 2]) {
        if (!axisState({ type: t }, i) || (P.len?.[i] && P.fields[P.len[i]].whole)) continue;
        const b0 = len(K.single({ type: t }).m)[i],
          T = Math.round(b0 * 1.3),
          h = [null, null, null];
        h[i] = T;
        const d = bd({ type: t }, h);
        expect(Math.abs(len(K.single(d).m)[i] - T), `${t} ${i}`).toBeLessThan(0.08);
      }
  }, 120000);
  it('karşı kenar yerinde kalır', () => {
    const d = bd({ type: 'box', rotation: [0, 0, 90], position: [5, 5, 0] }, [60, null, null], [-1, 0, -1]),
      a = K.single({ type: 'box', rotation: [0, 0, 90], position: [5, 5, 0] }).m.boundingBox(),
      b = K.single(d).m.boundingBox();
    expect(b.min[1]).toBeCloseTo(a.min[1], 3);
    expect(b.max[1] - a.max[1]).toBeCloseTo(20, 3);
  });
  it('cıvatanın dişi ölçeklenmez', () => {
    const d = bd({ type: 'bolt' }, [null, null, 40]);
    expect(d.scale).toBeUndefined();
    expect(d.p.len).toBeCloseTo(34.7, 1);
  });
  it('formüle bağlı ölçü ezilmez', () =>
    expect(() =>
      resizePart(K, [{ name: 'best', expression: '40' }], { best: 40 }, { id: 1, type: 'box', p: { x: 'best' } }, [
        50,
        null,
        null,
      ]),
    ).toThrow(/formül/));
  it('formüllü konum korunur', () => {
    expect(movedValue('en/2', 5)).toBe('(en/2) + 5');
    expect(movedValue('(en/2) + 5', -5)).toBe('en/2');
  });
});
describe('ağaç, ayna', () => {
  it('eşit olmayan ölçekli grup çözülünce şekil aynı', () => {
    const g = {
      type: 'group',
      scale: [2, 1, 0.5],
      rotation: [10, 20, 30],
      position: [5, 6, 7],
      mirrorAxis: 'y',
      children: [
        { type: 'wedge', p: {}, position: [10, 5, 0], rotation: [15, 40, 70] },
        { type: 'box', p: {}, position: [-20, 0, 3], mirrorAxis: 'x', scale: [1, 2, 1] },
      ],
    };
    const a = single(g),
      b = single({ type: 'group', children: ungroup(g, {}) });
    expect(difference(a, b)).toBeLessThan(a.volume() * 0.002);
  });
  it('dünya ekseninde aynalama', () => {
    for (const e of ['x', 'y', 'z'])
      for (const leg of [undefined, 'x', 'z']) {
        const d = { type: 'wedge', rotation: [20, 30, 40], position: [0, 0, 0], mirrorAxis: leg },
          y = mirrorMerge(eulerToQuaternion(d.rotation), leg, e),
          a = single(d).mirror([+(e === 'x'), +(e === 'y'), +(e === 'z')]),
          b = single({ ...d, rotation: quaternionToEuler(y.q), mirrorAxis: y.mirrorAxis });
        expect(difference(a, b)).toBeLessThan(5);
      }
  });
  it('kesişim', () => {
    const m = single({
      type: 'group',
      mode: 'intersection',
      children: [
        { type: 'box', p: { x: 20, y: 20, z: 20, r: 0 } },
        { type: 'box', p: { x: 20, y: 20, z: 20, r: 0 }, position: [10, 0, 0] },
      ],
    });
    expect(K.size(m).volumeOf).toBeCloseTo(4000, 1);
  });
});
describe('sketch', () => {
  const e = (s, p = { h: 5 }) => ({ type: 'sketch', sketch: { shapes: s }, p });
  it('saat yönünde çizilen şekil de katı olur', () => {
    const n = [
      [0, 0],
      [0, 10],
      [10, 10],
      [10, 0],
    ];
    expect(K.size(single(e([{ type: 'polygon', n }]))).volumeOf).toBeCloseTo(500, 3);
    expect(K.size(single(e([{ type: 'polygon', n: [...n].reverse() }]))).volumeOf).toBeCloseTo(500, 3);
  });
  it('yarım daire yay', () =>
    expect(
      K.size(
        single(
          e([
            {
              type: 'polygon',
              n: [
                [-10, 0],
                [10, 0, 1],
              ],
            },
          ]),
        ),
      ).volumeOf,
    ).toBeCloseTo(Math.PI * 50 * 5, -1.5));
  it('kanal ve çokgen', () => {
    expect(K.size(single(e([{ type: 'slot', a: [0, 0], b: [20, 0], r: 4 }]))).volumeOf).toBeCloseTo(
      (160 + Math.PI * 16) * 5,
      -1,
    );
    expect(len(single(e([{ type: 'regular', m: [0, 0], r: 10, k: 4, angle: 45 }])))[0]).toBeCloseTo(14.142, 2);
  });
  it('açık çizgi boru olur, içi boş olabilir', () => {
    const n = [
      [0, 0],
      [40, 0],
      [40, 30],
    ];
    expect(single(e([{ type: 'polygon', n, isOpen: true }], { module: 'pipe', diameter: 8 })).genus()).toBe(0);
    expect(single(e([{ type: 'polygon', n, isOpen: true }], { module: 'pipe', diameter: 8, inner: 5 })).genus()).toBe(
      1,
    );
    expect(() => single(e([{ type: 'polygon', n, isOpen: true }]))).toThrow(/Boru/);
  });
});
describe('dosya alma', () => {
  const box = () => single({ type: 'projectBox' });
  it('STL, OBJ, 3MF gidiş dönüş aynı hacim', () => {
    const m = box(),
      a = K.mesh(m),
      h = K.size(m).volumeOf;
    for (const [name, q] of [
      ['stl', stlOku(stl(a).buffer)],
      ['obj', objOku(new TextDecoder().decode(obj(a)))],
      ['3mf', readThreeMf(threeMf([{ name: 'x', color: '#112233', ...a }]).buffer)[0]],
    ]) {
      K.meshes.set(name, sit(q));
      expect(Math.abs(K.size(single({ type: 'mesh', mesh: name })).volumeOf - h), name).toBeLessThan(2);
    }
  });
  it('açık yüzey anlaşılır hata verir', () => {
    K.meshes.set('isOpen', { v: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), u: new Uint32Array([0, 1, 2]) });
    expect(() => single({ type: 'mesh', mesh: 'isOpen' })).toThrow(/kapalı/);
  });
});
