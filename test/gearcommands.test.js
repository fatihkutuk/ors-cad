// Gear commands of the headless workbench: mates, trains, checks, fitting and undo.
import { describe, it, expect } from 'vitest';
import { K } from './gearhelper.js';
import { createWorkbench, manual } from '../src/core/workbench.js';

const start = () => {
  const T = createWorkbench(K);
  T.fresh('Deneme');
  return T;
};
const names = T => T.doc.nodes.map(d => d.name);

describe('gear commands', () => {
  it('adds a mate, reports the pair and the motion agrees', () => {
    const T = start();
    T.is('add_part', { type: 'gear', name: 'Pinyon', sizes: { z: 20 }, position: [0, 0, 0] });
    const r = T.is('gear_mate', { gear: 'Pinyon', ratio: 3, name: 'Çark' });
    expect(r.gears).toMatchObject({ added: ['Çark'], mesh: true, ratio: 3, distance: 60 });
    expect(T.is('motion', { motor: 'Pinyon', speed: 30 }).speeds['Çark']).toBe('-10 devir/dk');
    expect(T.check()).toEqual([]);
    expect(T.gearCheck('Pinyon', 'Çark').mesh).toBe(true);
    expect(manual('gear_mate', {}).caption).toContain('Dişli');
  });

  it.each([
    ['bevelGear', { ratio: 1.5 }, 1.5],
    ['worm', { teeth: 40 }, 40],
    ['ringGear', { teeth: 20 }, 0.5],
    ['gear', { kind: 'crown', teeth: 40 }, 2],
    ['gear', { kind: 'ring', teeth: 50 }, 2.5],
  ])('%s %j: nothing sinks below the bed and "lay_out" lays the parts flat', (type, options, ratio) => {
    const T = start();
    T.is('add_part', { type, name: 'Bir', position: [0, 0, 0] });
    const r = T.is('gear_mate', { gear: 'Bir', ...options });
    expect(r.gears.mesh).toBe(true);
    expect(r.gears.ratio).toBeCloseTo(ratio, 2);
    expect(T.check().filter(u => /iç içe|altına/.test(u))).toEqual([]);
    if (T.doc.assembly) T.is('assemble', { lay_out: true });
    for (const d of T.doc.nodes) expect(T.inspect(d.name).box[0][2]).toBeCloseTo(0, 1);
    expect(T.check()).toEqual([]);
  });

  it('a second mate goes to a free side', () => {
    const T = start();
    T.is('add_part', { type: 'gear', name: 'Bir', position: [0, 0, 0] });
    for (let i = 0; i < 3; i++) T.is('gear_mate', { gear: 'Bir', teeth: 20 });
    expect(T.doc.nodes.length).toBe(4);
    expect(T.check()).toEqual([]);
  });

  it('completes a cycloid set', () => {
    const T = start();
    T.is('add_part', { type: 'cycloidHousing', name: 'Gövde', position: [0, 0, 0] });
    expect(T.is('gear_mate', { gear: 'Gövde' }).gears.added.length).toBe(3);
    expect(T.check().filter(u => /iç içe/.test(u))).toEqual([]);
  });

  it('explains a misfit and fits it', () => {
    const T = start();
    T.is('add_part', { type: 'gear', name: 'A', position: [0, 0, 0] });
    T.is('add_part', { type: 'gear', name: 'B', sizes: { module: 2, z: 30 }, position: [70, 0, 0] });
    const before = T.gearCheck('A', 'B');
    expect(before.mesh).toBe(false);
    expect(before.reasons.join()).toMatch(/Modül/i);
    expect(T.is('gear_fit', { first: 'A', second: 'B' }).gears).toMatchObject({ mesh: true, distance: 37.5 });
    expect(T.is('modify', { part: 'A', sizes: { z: 25 } }).warning[0]).toMatch(/B artık kavramıyor/);
    expect(T.is('gear_fit', { first: 'A', second: 'B' }).gears.distance).toBe(41.25);
  });

  it('designs and builds a train beside what is there, undo removes it', () => {
    const T = start();
    T.is('add_part', { type: 'box', name: 'Kutu', position: [0, 0, 0] });
    const r = T.is('gear_train', { input_rpm: 1200, output_rpm: 100, worm: false });
    expect(r.gears.ratio).toBe(12);
    expect(r.gears.choices.length).toBeGreaterThan(1);
    const speeds = T.is('motion', { motor: r.gears.motor, speed: 60 }).speeds;
    expect(Math.abs(parseFloat(speeds['Çıkış dişlisi']))).toBe(5);
    expect(T.check().filter(u => /iç içe|altına/.test(u))).toEqual([]);
    T.is('assemble', { lay_out: true });
    expect(T.check().filter(u => /iç içe|altına|havada|desteksiz/.test(u))).toEqual([]);
    T.undo();
    T.undo();
    T.undo();
    expect(names(T)).toEqual(['Kutu']);
  });

  it('refuses nonsense in Turkish and keeps the document', () => {
    const T = start();
    T.is('add_part', { type: 'gear', name: 'A' });
    T.is('add_part', { type: 'box', name: 'K' });
    const was = JSON.stringify(T.doc);
    expect(() => T.is('gear_mate', { gear: 'K' })).toThrow(/dişli değil/);
    expect(() => T.is('gear_mate', { gear: 'A', kind: 'worm' })).toThrow(/kind/);
    expect(() => T.is('gear_mate', { gear: 'A', teeth: 900 })).toThrow(/arasında/);
    expect(() => T.is('gear_train', {})).toThrow(/ratio/);
    expect(() => T.is('gear_train', { ratio: 9, choice: 40 })).toThrow(/choice/);
    expect(() => T.gearCheck('A', 'K')).toThrow(/dişli değil/);
    expect(JSON.stringify(T.doc)).toBe(was);
  });
});
