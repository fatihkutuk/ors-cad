import { describe, expect, it } from 'vitest';
import { filterOut, lookup, plain } from '../src/ui/search.js';
import { PARTS } from '../src/parts/index.js';
const toolList = [
    { id: 'fillet', name: 'Kenar yuvarla', search: 'radyus köşe', size: true },
    { id: 'chamfer', name: 'Pah kır', search: 'köşe kes', size: true },
  ],
  topics = [{ id: 'record', name: 'Kayıt ve gizlilik', search: 'yedek' }],
  ne = m => lookup(m, { toolList, parts: PARTS, topics });
describe('arama', () => {
  it('Türkçe harfleri sadeleştirir', () => {
    expect(plain('DİŞLİ Çark Iğ')).toBe('disli cark ig');
  });
  it('ölçüyü sözcükten ayırır', () => {
    expect(filterOut('40x30x20 kutu')).toMatchObject({ number: [40, 30, 20], word: ['kutu'] });
    expect(filterOut('2,5 mm yuvarla')).toMatchObject({ number: [2.5], word: ['yuvarla'] });
    expect(filterOut('m5 somun')).toMatchObject({ metricSize: 5, number: [], word: ['somun'] });
  });
  it('ölçüyü araca taşır', () => {
    expect(ne('5 mm yuvarla')[0]).toMatchObject({ kind: 'helper', id: 'fillet', value: 5 });
  });
  it('ölçüyü parçanın alanlarına yazar', () => {
    const k = ne('40x30x20 kutu').find(x => x.id === 'box'),
      b = PARTS.box.len;
    expect(b.map(a => k.p[a])).toEqual([40, 30, 20]);
  });
  it('metrik somunu bulur', () => {
    const s = ne('m5 somun')[0];
    expect(s.kind).toBe('part');
    expect(String(s.p.m)).toBe('5');
  });
  it('yalnız ölçü yazınca da öneri verir', () => {
    for (const m of ['80x60x30', '80 x 60 x 30 mm'])
      expect(ne(m)[0], m).toMatchObject({ id: 'box', p: { x: 80, y: 60, z: 30 } });
    expect(ne('80x60')[0]).toMatchObject({ id: 'cylinder', p: { d: 80, z: 60 } });
    expect(ne('80x60x').length).toBe(1);
    expect(ne('5 mm').map(x => x.id)).toEqual(['fillet', 'chamfer']);
    expect(ne('m5').some(x => x.id === 'nut')).toBe(true);
    expect(ne('1x2x3x4')).toEqual([]);
  });
  it('kılavuz konusunu bulur, anlamsız metinde boş döner', () => {
    expect(ne('yedek').some(x => x.id === 'record')).toBe(true);
    expect(ne('qwxzqwxz')).toEqual([]);
    expect(ne('   ')).toEqual([]);
  });
});
it('açılı araçta birim derecedir', () => {
  const l = lookup('10 derece eğim', {
    toolList: [{ id: 'taper', name: 'Eğim', search: 'draft', size: '°' }],
    parts: PARTS,
    topics: [],
  });
  expect(l[0]).toMatchObject({ id: 'taper', name: 'Eğim, 10°', value: 10 });
});

it('tek sayıyla küp aranınca üç kenar da o ölçü olur', () => {
  const found = lookup('20 küp', { parts: PARTS });
  expect(found.find(x => x.id === 'box')).toMatchObject({ p: { x: 20, y: 20, z: 20 } });
});
it('"çap", "yap", "ekle" gibi dolgu sözcükleri aramayı bozmaz', () => {
  expect(lookup('20 mm çap silindir ekle', { parts: PARTS })[0]).toMatchObject({ id: 'cylinder', p: { d: 20 } });
});
