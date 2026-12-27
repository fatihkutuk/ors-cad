import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';
import { loadFonts } from '../src/io/fonts.js';
import { overhangs, bestPose, poseCandidates } from '../src/printing/overhangs.js';
import { LIST, readPrinter, storePrinter, searchPrinter, validSize, writeSize } from '../src/printing/printers.js';

let K, w;
beforeAll(async () => {
  w = await Module();
  w.setup();
  K = createKernel(w);
  await loadFonts(async a => {
    const b = readFileSync(`public/yazi/${a}.ttf`);
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  });
});
const part = (t, p = {}) => K.single({ type: t, p, position: [0, 0, 0], rotation: [0, 0, 0] }, []).m,
  field = m => overhangs(K.mesh(m)).reduce((t, c) => t + c.fields, 0),
  box = (x, y, z, k) => w.Manifold.cube([x, y, z]).translate(k);

describe('desteksiz çıkıntı', () => {
  it('masa gibi taşan yüzü ve yerini bulur', () => {
    const c = overhangs(K.mesh(box(10, 10, 20, [0, 0, 0]).add(box(40, 10, 5, [0, 0, 20]))));
    expect(c).toHaveLength(1);
    expect(c[0].fields).toBeCloseTo(300, 0);
    expect(c[0].box.min).toEqual([10, 0, 20]);
    expect(c[0].box.max).toEqual([40, 10, 20]);
  });
  it('kısa köprüyü saymaz, uzununu sayar', () => {
    const bridge = b =>
      field(
        box(5, 10, 20, [-5, 0, 0])
          .add(box(5, 10, 20, [b, 0, 0]))
          .add(box(b + 10, 10, 5, [-5, 0, 20])),
      );
    expect(bridge(9)).toBe(0);
    expect(bridge(12)).toBeCloseTo(120, 0);
  });
  it('tek ucu boştaki kısa çıkma köprü değildir', () => {
    expect(field(box(10, 10, 20, [0, 0, 0]).add(box(18, 10, 5, [0, 0, 20])))).toBeCloseTo(80, 0);
  });
  it('ayrı yerleri ayrı verir', () => {
    expect(overhangs(K.mesh(box(10, 10, 20, [0, 0, 0]).add(box(50, 10, 5, [-20, 0, 20]))))).toHaveLength(2);
  });
  it('45 derece eğim ve vida dişi destek istemez', () => {
    expect(field(w.Manifold.cylinder(10, 5, 14.9, 64))).toBe(0);
    expect(field(part('bolt'))).toBe(0);
    expect(field(part('nut'))).toBe(0);
  });
  // Biçimi ya da işi gereği altı boş kalanlar. Yeni parça buraya düşüyorsa önce tasarımına bak.
  const NATURAL = [
    'elbow',
    'pipeTee',
    'spring',
    'handle',
    'bridgeTest',
    'overhangTest',
    'torus',
    'pipeClamp',
    'sphere',
    'pillowBlock',
    'capsule',
    'hinge',
  ];
  // metal: satın alınan vida ve somunlar, basılmaz
  it('hazır parçalar desteksiz basılır', () => {
    const l = Object.entries(PARTS)
      .filter(([t, P]) => !P.hole && !P.metal && !NATURAL.includes(t))
      .map(([t]) => [t, Math.round(field(part(t)))])
      .filter(([, a]) => a);
    expect(l).toEqual([]);
  });
  it('kulpu yan yatırır, uygun duranı ellemez', () => {
    const m = part('handle'),
      s = bestPose(K.mesh(m), poseCandidates(K.mesh(m.hull())));
    expect(s.once).toBeGreaterThan(500);
    expect(s.after).toBe(0);
    expect(Math.abs(s.n[1])).toBeCloseTo(1, 3);
    const k = part('box');
    expect(bestPose(K.mesh(k), poseCandidates(K.mesh(k.hull())))).toBeNull();
  });
});

describe('yazıcı listesi', () => {
  it('adlar tek, ölçüler geçerli', () => {
    expect(new Set(LIST.map(y => y.name)).size).toBe(LIST.length);
    for (const y of LIST) expect(validSize(y.o), y.name).toBe(true);
  });
  it('eski tercihi, listedekini ve özel ölçüyü okur', () => {
    expect(readPrinter('256x256x256').name).toBe('Bambu Lab A1');
    expect(readPrinter(null).o).toEqual([220, 220, 250]);
    expect(readPrinter('{bozuk').name).toBe('Creality Ender-3');
    for (const y of [
      LIST.at(-1),
      LIST.find(y => y.rounded),
      { name: 'Özel ölçü', custom: true, o: [90, 80.5, 100], rounded: false },
    ])
      expect(readPrinter(storePrinter(y))).toEqual(y);
  });
  it('ad ve ölçüyle arar', () => {
    expect(searchPrinter('ender 3 v3 ke')[0].name).toBe('Creality Ender-3 V3 KE');
    expect(searchPrinter('350x350').length).toBeGreaterThan(2);
    expect(searchPrinter('yok böyle')).toEqual([]);
    expect(writeSize(readPrinter('FLSun S1'))).toBe('Ø320 × 430');
  });
});
