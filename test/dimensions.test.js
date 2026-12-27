import { it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
let K;
beforeAll(async () => {
  const w = await Module();
  w.setup();
  K = createKernel(w);
});
const make = (type, p) => {
    const r = K.build([{ id: 1, type, p }]).result[0];
    if (r.fail) throw new Error(r.fail);
    return r.m;
  },
  tally = m => {
    const l = m.decompose(),
      n = l.length;
    l.forEach(q => q.delete());
    return n;
  },
  H = m => K.size(m).box.max[2];
it('Cenevre iki parçadır, yuvalar birbirine girerse söyler', () => {
  expect(tally(make('genevaDrive', {}))).toBe(2);
  expect(() => make('genevaDrive', { d: 20 })).toThrow('yuvaları');
  for (const n of [4, 5, 8, 10]) {
    let m;
    try {
      m = make('genevaDrive', { n, a: 60 });
    } catch {
      continue;
    }
    expect(tally(m)).toBe(2);
  }
});
it('rulman tutucu büyük vidada parçalanmaz', () => {
  for (const kind of ['6', '8', '10', '12'])
    for (const m of ['3', '6', '8', '10']) expect(tally(make('linearBearingHolder', { kind, m }))).toBe(1);
});
it('servo ayağı servonun gövdesine yer bırakır', () => {
  expect(H(make('servoMount', {}))).toBeCloseTo(21.5, 3);
  expect(H(make('servoMount', { kind: 'mg996' }))).toBeCloseTo(33.5, 3);
  expect(() => make('servoMount', { kind: 'mg996', h: 22 })).toThrow('en az 32,5');
});
it('zincir dişlisinin göbeği baklaya girmez', () => {
  expect(() => make('sprocket', { kind: '40', z: 8, shaft: 14 })).not.toThrow();
  expect(() => make('sprocket', { kind: '40', z: 8, shaft: 17 })).toThrow('Göbek');
  const m = make('sprocket', { kind: '40', z: 8, shaft: 14 });
  expect(Math.sqrt(m.slice(12).area() / Math.PI + 7.1 ** 2)).toBeLessThan(16.6 * Math.cos(Math.PI / 8) - 6);
});
it('güç girişi ve kanal somunu seçenekleri', () => {
  expect(tally(make('iecCutout', {}))).toBe(3);
  expect(tally(make('iecCutout', { type: 'heatsetHole' }))).toBe(1);
  expect(() => make('tSlotNut', { channelWidth: 5, m: '5' })).toThrow('Vida');
  const o = K.size(make('tSlotNut', { channelWidth: 8 }));
  expect(o.box.max[2]).toBeGreaterThan(3);
});
