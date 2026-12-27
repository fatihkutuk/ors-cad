// Gear commands of the headless workbench: mates, trains, checks, fitting and undo.
import { describe, it, expect } from 'vitest';
import { K } from './gearhelper.js';
import { tezgahKur, elle } from '../src/tezgah.js';

const start = () => {
  const T = tezgahKur(K);
  T.yeni('Deneme');
  return T;
};
const names = T => T.belge.dugum.map(d => d.ad);

describe('gear commands', () => {
  it('adds a mate, reports the pair and the motion agrees', () => {
    const T = start();
    T.is('parca_ekle', { tur: 'disli', ad: 'Pinyon', olculer: { z: 20 }, konum: [0, 0, 0] });
    const r = T.is('gear_mate', { gear: 'Pinyon', ratio: 3, name: 'Çark' });
    expect(r.gears).toMatchObject({ added: ['Çark'], mesh: true, ratio: 3, distance: 60 });
    expect(T.is('hareket', { motor: 'Pinyon', hiz: 30 }).hizlar['Çark']).toBe('-10 devir/dk');
    expect(T.kontrol()).toEqual([]);
    expect(T.gearCheck('Pinyon', 'Çark').mesh).toBe(true);
    expect(elle('gear_mate', {}).metin).toContain('Dişli');
  });

  it.each([
    ['bevelGear', { ratio: 1.5 }, 1.5], ['worm', { teeth: 40 }, 40], ['icdisli', { teeth: 20 }, 0.5], ['disli', { kind: 'crown', teeth: 40 }, 2], ['disli', { kind: 'ring', teeth: 50 }, 2.5],
  ])('%s %j: nothing sinks below the bed and "dagit" lays the parts flat', (tur, options, ratio) => {
    const T = start();
    T.is('parca_ekle', { tur, ad: 'Bir', konum: [0, 0, 0] });
    const r = T.is('gear_mate', { gear: 'Bir', ...options });
    expect(r.gears.mesh).toBe(true);
    expect(r.gears.ratio).toBeCloseTo(ratio, 2);
    expect(T.kontrol().filter(u => /iç içe|altına/.test(u))).toEqual([]);
    if (T.belge.montaj) T.is('montajla', { dagit: true });
    for (const d of T.belge.dugum) expect(T.incele(d.ad).kutu[0][2]).toBeCloseTo(0, 1);
    expect(T.kontrol()).toEqual([]);
  });

  it('a second mate goes to a free side', () => {
    const T = start();
    T.is('parca_ekle', { tur: 'disli', ad: 'Bir', konum: [0, 0, 0] });
    for (let i = 0; i < 3; i++) T.is('gear_mate', { gear: 'Bir', teeth: 20 });
    expect(T.belge.dugum.length).toBe(4);
    expect(T.kontrol()).toEqual([]);
  });

  it('completes a cycloid set', () => {
    const T = start();
    T.is('parca_ekle', { tur: 'cycloidHousing', ad: 'Gövde', konum: [0, 0, 0] });
    expect(T.is('gear_mate', { gear: 'Gövde' }).gears.added.length).toBe(3);
    expect(T.kontrol().filter(u => /iç içe/.test(u))).toEqual([]);
  });

  it('explains a misfit and fits it', () => {
    const T = start();
    T.is('parca_ekle', { tur: 'disli', ad: 'A', konum: [0, 0, 0] });
    T.is('parca_ekle', { tur: 'disli', ad: 'B', olculer: { mod: 2, z: 30 }, konum: [70, 0, 0] });
    const before = T.gearCheck('A', 'B');
    expect(before.mesh).toBe(false);
    expect(before.reasons.join()).toMatch(/Modül/i);
    expect(T.is('gear_fit', { first: 'A', second: 'B' }).gears).toMatchObject({ mesh: true, distance: 37.5 });
    expect(T.is('degistir', { parca: 'A', olculer: { z: 25 } }).uyari[0]).toMatch(/B artık kavramıyor/);
    expect(T.is('gear_fit', { first: 'A', second: 'B' }).gears.distance).toBe(41.25);
  });

  it('designs and builds a train beside what is there, undo removes it', () => {
    const T = start();
    T.is('parca_ekle', { tur: 'kutu', ad: 'Kutu', konum: [0, 0, 0] });
    const r = T.is('gear_train', { input_rpm: 1200, output_rpm: 100, worm: false });
    expect(r.gears.ratio).toBe(12);
    expect(r.gears.choices.length).toBeGreaterThan(1);
    const speeds = T.is('hareket', { motor: r.gears.motor, hiz: 60 }).hizlar;
    expect(Math.abs(parseFloat(speeds['Çıkış dişlisi']))).toBe(5);
    expect(T.kontrol().filter(u => /iç içe|altına/.test(u))).toEqual([]);
    T.is('montajla', { dagit: true });
    expect(T.kontrol().filter(u => /iç içe|altına|havada|desteksiz/.test(u))).toEqual([]);
    T.geriAl();
    T.geriAl();
    T.geriAl();
    expect(names(T)).toEqual(['Kutu']);
  });

  it('refuses nonsense in Turkish and keeps the document', () => {
    const T = start();
    T.is('parca_ekle', { tur: 'disli', ad: 'A' });
    T.is('parca_ekle', { tur: 'kutu', ad: 'K' });
    const was = JSON.stringify(T.belge);
    expect(() => T.is('gear_mate', { gear: 'K' })).toThrow(/dişli değil/);
    expect(() => T.is('gear_mate', { gear: 'A', kind: 'worm' })).toThrow(/kind/);
    expect(() => T.is('gear_mate', { gear: 'A', teeth: 900 })).toThrow(/arasında/);
    expect(() => T.is('gear_train', {})).toThrow(/ratio/);
    expect(() => T.is('gear_train', { ratio: 9, choice: 40 })).toThrow(/choice/);
    expect(() => T.gearCheck('A', 'K')).toThrow(/dişli değil/);
    expect(JSON.stringify(T.belge)).toBe(was);
  });
});
