import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { unzipSync, strFromU8 } from 'fflate';
import { cekirdekKur } from '../src/cekirdek.js';
import { hesapla, degiskenleriCoz } from '../src/ifade.js';
import { PARCALAR } from '../src/kitaplik/index.js';
import { TIPLER, tipEkle } from '../src/yazi.js';
import { readFileSync } from 'node:fs';
import { grubuCoz } from '../src/agac.js';
import { stl, ucmf } from '../src/disa.js';
let K; beforeAll(async () => { const w = await Module(); w.setup(); K = cekirdekKur(w); for (const t of Object.keys(TIPLER)) { const b = readFileSync(`public/yazi/${t}.ttf`); tipEkle(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); } });
const tek = (d, deg) => { const r = K.kur([{ id: 1, ...d }], deg).sonuc[0]; if (r.hata) throw new Error(r.hata); return r.m; };
describe('ifade', () => {
  it('öncelik, üs, işlev', () => { expect(hesapla('2+3*4')).toBe(14); expect(hesapla('-2^2')).toBe(-4); expect(hesapla('max(1, 5)/2')).toBe(2.5); expect(hesapla('2,5*2')).toBe(5); expect(hesapla('sin(90)')).toBe(1); });
  it('hatalar', () => { for (const s of ['2+', '(1', '1/0', 'yok', '2 3', 'constructor']) expect(() => hesapla(s)).toThrow(); });
  it('değişken sırası ve döngü', () => { expect(degiskenleriCoz([{ ad: 'b', ifade: 'a*2' }, { ad: 'a', ifade: '5' }]).b).toBe(10); expect(() => degiskenleriCoz([{ ad: 'a', ifade: 'b' }, { ad: 'b', ifade: 'a' }])).toThrow(); });
});
describe('parçalar', () => {
  for (const [t, P] of Object.entries(PARCALAR)) it(P.ad, () => { const m = tek({ tur: t }), o = K.olcu(m); expect(o.hacim).toBeGreaterThan(1); expect(o.kutu.min[2]).toBeGreaterThan(-0.02); expect(o.boyut.every(x => x > 0 && x < 300)).toBe(true); });
  it('kutu hacmi', () => expect(K.olcu(tek({ tur: 'kutu', p: { x: 10, y: 20, z: 5, r: 0 } })).hacim).toBeCloseTo(1000, 3));
  it('M8 cıvata tek parça ve ölçüsünde', () => { const m = tek({ tur: 'civata', p: { m: 8, boy: 25, pay: 0 } }); expect(m.decompose().length).toBe(1); expect(m.genus()).toBe(0); expect(K.olcu(m).boyut[2]).toBeCloseTo(30.3, 1); });
  it('cıvata somuna çakışmadan giriyor', () => { const c = tek({ tur: 'civata', p: { m: 8, boy: 25, pay: .15 } }), s = tek({ tur: 'somun', p: { m: 8, pay: .2 } }); let en = 1e9; for (let i = 0; i < 12; i++) { const x = s.rotate([0, 0, i * 30]).translate([0, 0, 12]); en = Math.min(en, c.intersect(x).volume()); } expect(en).toBeLessThan(.5); });
  it('dişliler çakışmadan eşleşiyor', () => { const a = tek({ tur: 'disli', p: { z: 20, mod: 1.5, mil: 0 } }), b = tek({ tur: 'disli', p: { z: 12, mod: 1.5, mil: 0 } }).rotate([0, 0, 180 / 12 + 180]).translate([1.5 * 16, 0, 0]); expect(a.intersect(b).volume()).toBeLessThan(.5); });
  it('menteşe iki ayrı parça', () => expect(tek({ tur: 'mentese' }).decompose().length).toBe(2));
  it('vazonun içi boş, üstü açık', () => { const m = tek({ tur: 'vazo' }); expect(m.genus()).toBe(0); expect(K.olcu(m).hacim).toBeLessThan(45000); });
  it('elektronik kutusu gövde ve kapak', () => expect(tek({ tur: 'proje' }).decompose().length).toBe(2));
});
describe('ağaç', () => {
  const g = { tur: 'grup', cocuk: [{ tur: 'kutu', p: { x: 20, y: 20, z: 10, r: 0 } }, { tur: 'silindir', islem: 'delik', p: { d: 10, z: 30 }, kon: [0, 0, -5] }] };
  it('delik açma', () => { const m = tek(g); expect(m.genus()).toBe(1); expect(K.olcu(m).hacim).toBeCloseTo(4000 - Math.PI * 25 * 10, -1.2); });
  it('değişkenle ölçü', () => expect(K.olcu(tek({ tur: 'kutu', p: { x: 'en', y: 'en/2', z: 10, r: 0 } }, [{ ad: 'en', ifade: '40' }])).hacim).toBeCloseTo(8000, 2));
  it('hata tüm modeli düşürmüyor', () => { const r = K.kur([{ id: 1, tur: 'kutu', p: { x: -5 } }, { id: 2, tur: 'kure' }]).sonuc; expect(r[0].hata).toMatch(/büyük/); expect(r[1].m).toBeTruthy(); });
  it('eskiz: çıkar ve döndür', () => { const e = { sekiller: [{ tur: 'dortgen', a: [5, 0], b: [15, 10] }, { tur: 'daire', m: [10, 5], r: 2, delik: true }] }; expect(K.olcu(tek({ tur: 'eskiz', eskiz: e, p: { h: 4 } })).hacim).toBeCloseTo((100 - Math.PI * 4) * 4, -.5); expect(tek({ tur: 'eskiz', eskiz: e, p: { mod: 'dondur' } }).genus()).toBeGreaterThanOrEqual(1); });
  it('önbellek sızdırmıyor', () => { for (let i = 0; i < 200; i++) K.kur([{ id: 1, ...g, kon: [i, 0, 0] }]); expect(K.onbellekBoyu()).toBeLessThan(12); });
});
describe('dışa aktarma', () => {
  it('STL boyu ve üçgen sayısı', () => { const a = K.ag(tek({ tur: 'disli' })), b = stl(a); expect(b.length).toBe(84 + a.u.length / 3 * 50); });
  it('3MF açılıyor', () => { const z = unzipSync(ucmf([{ ad: 'a<b', ...K.ag(tek({ tur: 'kutu' })) }])); expect(strFromU8(z['3D/3dmodel.model'])).toContain('a&lt;b'); });
});

describe('Codex incelemesinden çıkan hatalar', () => {
  it('işlev içinde virgül ayırıcıdır', () => { expect(hesapla('max(1,5)')).toBe(5); expect(hesapla('min(2,5, 7)')).toBe(2); expect(hesapla('(2,5+1)*2')).toBe(7); expect(hesapla('abs(1,5)')).toBe(1.5); expect(hesapla('sqrt(2,25)')).toBe(1.5); expect(hesapla('max(sqrt(2,25), 1)')).toBe(1.5); expect(() => hesapla('abs(1, 5)')).toThrow(); });
  it('ters koninin üst çapı tam', () => expect(K.olcu(tek({ tur: 'koni', p: { d1: 2, d2: 100, z: 20 } })).hacim).toBeGreaterThan(Math.PI * 20 / 3 * (1 + 50 + 2500) * .995));
  it('dar brakette büyük vida reddedilir', () => { expect(() => tek({ tur: 'braket', p: { m: 12 } })).toThrow(/dar/); });
  for (const [ad, ek] of [['ayna', { ayna: 'x' }], ['ayna + dönüş + ölçek', { ayna: 'x', don: [20, -35, 110], olcek: 'k', kon: [7, -3, 4] }], ['yalnız konum', { kon: [5, 6, 7] }]]) it(`çözmek şekli değiştirmez: ${ad}`, () => {
    const deg = { k: 2 }, l = [{ ad: 'k', ifade: '2' }], g = { tur: 'grup', cocuk: [{ tur: 'kama', p: {}, kon: [10, 5, 0], don: [15, 40, 70] }, { tur: 'kutu', p: { x: 8, y: 14, z: 20 }, kon: [-20, 3, 1], ayna: 'y', don: [0, 25, 10] }], ...ek };
    const a = tek(g, l), b = tek({ tur: 'grup', cocuk: grubuCoz(g, deg) }, l); expect(a.subtract(b).volume() + b.subtract(a).volume()).toBeLessThan(a.volume() * .002);
  });
});
