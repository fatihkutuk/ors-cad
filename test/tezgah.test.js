import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { readFileSync } from 'node:fs';
import { fromStored } from '../src/core/file-format.js';
import { cekirdekKur } from '../src/cekirdek.js';
import { tipleriYukle } from '../src/yazi.js';
import { tezgahKur, parcaAra, elle } from '../src/tezgah.js';
import { denetle } from '../src/belge.js';
import { PARCALAR } from '../src/kitaplik/index.js';
const wasm = await Module(); wasm.setup(); await tipleriYukle(async a => { const b = readFileSync(`public/yazi/${a}.ttf`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); });
const kur = () => { const T = tezgahKur(cekirdekKur(wasm)); T.yeni('Deneme'); return T; }, hacim = (T, ad) => T.incele(ad).hacim_cm3 * 1000;
describe('arayüzsüz tezgâh', () => {
  it('kutu, delik, yuvarlatma, kabuk: hacimler doğru', () => {
    const T = kur(); T.is('parca_ekle', { tur: 'kutu', ad: 'Gövde', olculer: { x: 40, y: 30, z: 20, r: 0 }, konum: [0, 0, 0] }); expect(hacim(T, 'Gövde')).toBeCloseTo(24000, 0);
    T.is('parca_ekle', { tur: 'silindir', ad: 'Delik', olculer: { d: 10, z: 40 }, konum: [0, 0, -5], kesici: true }); T.is('birlestir', { parcalar: ['Gövde'], kesiciler: ['Delik'], ad: 'Delikli' }); expect(hacim(T, 'Delikli')).toBeGreaterThan(24000 - Math.PI * 25 * 20 - 5); expect(hacim(T, 'Delikli')).toBeLessThan(24000 - Math.PI * 25 * 20 + 25);
    const v = hacim(T, 'Delikli'); T.is('isle', { parca: 'Delikli', tur: 'yuvarla', olcu: 4, kenarlar: 'dikey' }); expect(v - hacim(T, 'Delikli')).toBeCloseTo((4 - Math.PI) * 16 * 20, -1);
    T.is('degistir', { parca: 'Delik', olculer: { d: 6 } }); expect(hacim(T, 'Delikli')).toBeGreaterThan(v); expect(T.kontrol()).toEqual([]);
  });
  it('dönük ve taşınmış parçada üst yüz ve üst kenar doğru bulunur', () => {
    const T = kur(); T.is('parca_ekle', { tur: 'kutu', ad: 'K', olculer: { x: 40, y: 30, z: 20, r: 0 }, konum: [13, -7, 40], donus: [90, 0, 0] }); const [, , z] = T.incele('K').en_boy_yukseklik; expect(z).toBeCloseTo(30, 3); T.is('isle', { parca: 'K', tur: 'cek', olcu: 5, yuzler: ['ust'] }); expect(T.incele('K').en_boy_yukseklik[2]).toBeCloseTo(35, 2);
    T.is('isle', { parca: 'K', tur: 'kabuk', olcu: 2, yuzler: ['ust'] }); expect(hacim(T, 'K')).toBeCloseTo(40 * 20 * 35 - 36 * 16 * 33, -1); T.is('isle', { parca: 'K', tur: 'pah', olcu: 1, kenarlar: 'alt_dis' }); expect(T.belge.dugum[0].isl.at(-1).k.length).toBe(4);
  });
  it('üst yüz en üstteki düzlemdir, geniş olan değil', () => { const T = kur(); T.is('parca_ekle', { tur: 'kutu', ad: 'A', olculer: { x: 50, y: 50, z: 10, r: 0 }, konum: [0, 0, 0] }); T.is('parca_ekle', { tur: 'kutu', ad: 'B', olculer: { x: 4, y: 4, z: 2.5, r: 0 }, konum: [0, 0, 8] }); T.is('birlestir', { parcalar: ['A', 'B'], ad: 'G' }); T.is('isle', { parca: 'G', tur: 'cek', olcu: 2, yuzler: ['ust'] }); expect(T.incele('G').en_boy_yukseklik[2]).toBeCloseTo(12.5, 2); });
  it('hatalı adım belgeyi bozmaz ve nedenini söyler', () => {
    const T = kur(); T.is('parca_ekle', { tur: 'kutu', ad: 'K', olculer: { x: 20, y: 20, z: 5, r: 0 } }); const o = JSON.stringify(T.belge); expect(() => T.is('isle', { parca: 'K', tur: 'yuvarla', olcu: 50, kenarlar: 'ust' })).toThrow(); expect(() => T.is('parca_ekle', { tur: 'kutu', olculer: { en: 5 } })).toThrow(/x \(/); expect(() => T.is('parca_ekle', { tur: 'yokboyle' })).toThrow(/yok/); expect(() => T.is('degistir', { parca: 'Z', olculer: { x: 5 } })).toThrow(/Tasarımdakiler: K/); expect(() => T.is('birlestir', { parcalar: ['K'], kesiciler: ['K'] })).toThrow(); expect(JSON.stringify(T.belge)).toBe(o); expect(hacim(T, 'K')).toBeCloseTo(2000, 0);
  });
  it('akıllı vida iki parçayı birleştirir, vida çıktıya girmez', () => {
    const T = kur(); T.is('parca_ekle', { tur: 'kutu', ad: 'Alt', olculer: { x: 60, y: 40, z: 20, r: 0 }, konum: [0, 0, 0] }); T.is('parca_ekle', { tur: 'kutu', ad: 'Kapak', olculer: { x: 60, y: 40, z: 4, r: 0 }, konum: [0, 0, 20] }); const r = T.is('vida', { yerler: [[22, 12], [-22, 12, 0], [-22, -12], [22, -12]], cap: 'M3' }); expect(r.vidalar.length).toBe(4); expect(r.idler.length).toBe(8); expect(T.kontrol()).toEqual([]);
    const son = T.incele(), m = son.parcalar.filter(p => p.satinAlinir); expect(m.length).toBe(8); expect(T.cikti('stl').byteLength ?? T.cikti('stl').length).toBeGreaterThan(1000);
  });
  it('eskiz: bütün yöntemler katı verir', () => {
    const T = kur(), e = (ad, yontem, sekiller, ek = {}) => { T.is('eskiz_ekle', { ad, yontem, sekiller, ...ek }); return hacim(T, ad); };
    expect(e('A', 'yukselt', [{ tur: 'dikdortgen', en: 20, boy: 10 }, { tur: 'daire', cap: 4, bosluk: true }], { yukseklik: 5 })).toBeCloseTo((200 - Math.PI * 4) * 5, -1); expect(e('B', 'dondur', [{ tur: 'cizgi', noktalar: [[5, 0], [10, 0], [10, 8], [5, 8]] }])).toBeCloseTo(Math.PI * 75 * 8, -1.5); expect(e('C', 'boru', [{ tur: 'cizgi', acik: true, noktalar: [[0, 0], [30, 0], [30, 20]] }], { cap: 6, icCap: 4 })).toBeGreaterThan(500); expect(e('D', 'gecis', [{ tur: 'dikdortgen', en: 20, boy: 20 }, { tur: 'daire', cap: 10 }], { yukseklik: 15 })).toBeGreaterThan(2000); expect(e('F', 'supur', [{ tur: 'cizgi', acik: true, noktalar: [[0, 0], [40, 0]] }, { tur: 'duzgun', merkez: [0, 20], kenar: 6, cap: 8 }])).toBeGreaterThan(1000);
  });
  it('çoğaltma, değişken, geri alma', () => {
    const T = kur(); T.is('degisken', { ad: 'boy', deger: 30 }); T.is('parca_ekle', { tur: 'silindir', ad: 'Ayak', olculer: { d: 6, z: 'boy' }, konum: [20, 0, 0] }); T.is('cogalt', { parcalar: ['Ayak'], adet: 4, merkez: [0, 0] }); expect(T.belge.dugum.length).toBe(4); expect(T.belge.dugum[2].kon[0]).toBeCloseTo(-20, 3); T.is('degisken', { ad: 'boy', deger: 12 }); expect(T.belge.dugum.every(d => Math.abs(T.incele(d.ad).en_boy_yukseklik[2] - 12) < .01)).toBe(true); T.geriAl(); expect(T.incele('Ayak').en_boy_yukseklik[2]).toBeCloseTo(30, 2); T.geriAl(); expect(T.belge.dugum.length).toBe(1);
  });
  it('montajla: set birleşir, motor döndürür, dagit eski yerlerine koyar', () => {
    const T = kur(); for (const [tur, ad, konum, olculer] of [['salyangoz', 'Gövde', [0, 0, 0], { t: 12, gd: 17.5, gh: 5 }], ['pompcark', 'Çark', [80, 0, 0], { duz: false }], ['dcmotor', 'Motor', [0, 90, 0], {}], ['pompkapak', 'Kapak', [-90, 0, 0], {}]]) T.is('parca_ekle', { tur, ad, konum, olculer });
    const once = JSON.stringify(T.belge.dugum.map(d => d.kon)), r = T.is('montajla', {}); expect(r.taban).toBe('Gövde'); expect(r.sira).toEqual(['Motor', 'Çark', 'Kapak']); expect(r.uyari).toEqual([]); T.is('hareket', { motor: 'Motor' }); expect(Object.keys(T.belge.hareket.bagli).length).toBe(1); T.is('montajla', { dagit: true }); expect(JSON.stringify(T.belge.dugum.map(d => d.kon))).toBe(once); expect(() => T.is('montajla', { dagit: true })).toThrow(/birleşik değil/);
  }, 20000);
  it('dişli hareketi: oran doğru, dişler oturur', () => {
    const T = kur(); T.is('parca_ekle', { tur: 'disli', ad: 'Küçük', olculer: { mod: 1, z: 12, h: 6 }, konum: [0, 0, 0] }); T.is('parca_ekle', { tur: 'disli', ad: 'Büyük', olculer: { mod: 1, z: 36, h: 6 }, konum: [24, 0, 0] }); const r = T.is('hareket', { motor: 'Küçük', hiz: 30 }); expect(r.hizlar['Büyük']).toBe('-10 devir/dk'); expect(T.kontrol()).toEqual([]);
  });
  it('kaydedilen dosya açılır, kimlikler korunur; bozuk kimlik yenilenir', () => {
    const T = kur(); T.is('parca_ekle', { tur: 'kutu', ad: 'A' }); T.is('parca_ekle', { tur: 'silindir', ad: 'B' }); T.is('birlestir', { parcalar: ['A', 'B'], ad: 'AB' }).idler; const j = fromStored(JSON.parse(T.cikti('ors'))), idler = l => l.flatMap(d => [d.id, ...(d.cocuk ? idler(d.cocuk) : [])]); expect(idler(denetle(j).belge.dugum)).toEqual(idler(T.belge.dugum)); const T2 = kur(); T2.yukle(j); expect(hacim(T2, 'AB')).toBeCloseTo(hacim(T, 'AB'), 1);
    const b = denetle({ dugum: [{ id: 'a', tur: 'kutu' }, { id: 'a', tur: 'kutu' }, { id: '"><img', tur: 'kutu' }, { id: 5, tur: 'kutu' }, { tur: 'kutu' }] }).belge.dugum.map(d => d.id); expect(new Set(b).size).toBe(5); expect(b[0]).toBe('a'); expect(b.every(i => /^[A-Za-z][\w-]*$/.test(i))).toBe(true);
  });
  it('arama ve elle anlatım her parçada çalışır', () => { expect(parcaAra('raspberry').length).toBeGreaterThan(0); expect(parcaAra('dişli')[0]).toBe('disli'); for (const t of Object.keys(PARCALAR)) expect(elle('parca_ekle', { tur: t }).metin).toContain(PARCALAR[t].ad); });
});
