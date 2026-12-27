import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { readFileSync } from 'node:fs';
import { cekirdekKur } from '../src/cekirdek.js';
import { PARCALAR, GRUPLAR } from '../src/kitaplik/index.js';
import { TIPLER, tipEkle } from '../src/yazi.js';
import { SABLONLAR } from '../src/sablon.js';
import { boyutla, eksenDurumu, tasiDeger } from '../src/boyut.js';
import { grubuCoz, aynaBirlestir, aciToQ, qToAci } from '../src/agac.js';
import { stl, obj, ucmf } from '../src/disa.js';
import { stlOku, objOku, ucmfOku, otur } from '../src/ice.js';
let K; beforeAll(async () => { const w = await Module(); w.setup(); K = cekirdekKur(w); for (const t of Object.keys(TIPLER)) { const b = readFileSync(`public/yazi/${t}.ttf`); tipEkle(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); } });
const tek = (d, deg) => { const r = K.kur([{ id: 1, ...d }], deg).sonuc[0]; if (r.hata) throw new Error(r.hata); return r.m; }, boy = m => K.olcu(m).boyut, fark = (a, b) => a.subtract(b).volume() + b.subtract(a).volume();
describe('kitaplık', () => {
  it('her parçanın grubu listede, adı tek', () => { const ad = Object.values(PARCALAR).map(P => P.ad); expect(new Set(ad).size).toBe(ad.length); for (const P of Object.values(PARCALAR)) expect(GRUPLAR).toContain(P.grup); });
  it('küçük resim listesi güncel', () => expect([...JSON.parse(readFileSync('src/kucuk.json'))].sort()).toEqual(Object.keys(PARCALAR).sort()));
  it('planet dişlileri birbirine değmiyor', () => { for (const [g, p] of [[12, 12], [15, 12], [18, 15]]) { const l = tek({ tur: 'planet', p: { g, p } }).decompose(); expect(l.length).toBe(5); } });
  it('kavanoz kapağı gövdeye çakışmadan oturuyor', () => { const [a, b] = tek({ tur: 'kavanoz' }).decompose().sort((x, y) => y.boundingBox().max[2] - x.boundingBox().max[2]), M = m => { const q = m.boundingBox(); return m.translate([-(q.min[0] + q.max[0]) / 2, -(q.min[1] + q.max[1]) / 2, 0]); }, g = M(a), k = M(b).rotate([180, 0, 0]); let en = 1e9; const z = g.boundingBox().max[2] + 2.4 + .1; for (let i = 0; i < 36; i++) en = Math.min(en, g.intersect(k.rotate([0, 0, i * 10]).translate([0, 0, z])).volume()); expect(en).toBeLessThan(3); });
  it('kremayer dişliyle eşleşiyor', () => { const d = tek({ tur: 'disli', p: { z: 20, mod: 1.5, mil: 0 } }), k = tek({ tur: 'kremayer', p: { mod: 1.5, n: 16 } }); const kr = k.rotate([90, 0, 0]).translate([0, 0, 4]); let en = 1e9; for (let x = -3; x < 3; x += .1) { const y = kr.translate([x, 0, 0]); const b = y.boundingBox(); en = Math.min(en, d.intersect(y.translate([0, -b.max[1] - 15 + 1.5, 0])).volume()); en = Math.min(en, d.intersect(y.translate([0, -b.min[1] - 15 - 1.5 - 0, 0])).volume()); } expect(en).toBeLessThan(1); });
  it('uç değerler ya katı verir ya anlaşılır hata', () => { for (const [t, P] of Object.entries(PARCALAR)) for (const k of [.4, 2.5]) { const p = {}; for (const [a, b] of Object.entries(P.alan)) if (typeof b.v === 'number' && !b.sec) p[a] = b.tam ? Math.max(1, Math.round(b.v * k)) : b.v * k; const r = K.kur([{ id: 1, tur: t, p }]).sonuc[0]; if (r.hata) expect(r.hata, t).toMatch(/[a-zçğıöşü]{3}/i); else expect(K.olcu(r.m).hacim, t).toBeGreaterThan(0); } }, 120000);
  it('hazır projeler hatasız, tabladan taşmıyor', () => { for (const s of SABLONLAR) { const r = K.kur(s.kur()).sonuc; for (const q of r) expect(q.hata, s.ad).toBeUndefined(); const m = K.birlesim(r.map(q => q.m)).m, b = K.olcu(m).kutu; expect(Math.max(...b.max.slice(0, 2), ...b.min.slice(0, 2).map(v => -v)), s.ad).toBeLessThan(110); expect(b.min[2], s.ad).toBeGreaterThan(-.03); let t = 0; r.forEach(q => { t += K.olcu(q.m).hacim; }); if (s.ad !== 'Çekmece düzeni') expect(t - K.olcu(m).hacim, s.ad).toBeLessThan(1); } });
  it('metin parçaya sığmıyorsa söyler', () => expect(() => tek({ tur: 'etiket', p: { metin: 'ÇOK UZUN BİR ETİKET METNİ' } })).toThrow(/sığmıyor/));
  it('Türkçe harfler çiziliyor', () => { for (const h of 'ğĞşŞıİçÇöÖüÜ') for (const t of Object.keys(TIPLER)) expect(K.olcu(tek({ tur: 'yazi', p: { metin: h, tip: t } })).hacim, h + t).toBeGreaterThan(20); });
});
describe('tutamaçla boyutlandırma', () => {
  const bd = (d, h, c) => boyutla(K, [], {}, { id: 1, kon: [0, 0, 0], don: [0, 0, 0], ...d }, h, c);
  it('eşlenen her eksen istenen ölçüye gelir', () => { for (const [t, P] of Object.entries(PARCALAR)) for (const i of [0, 1, 2]) { if (!eksenDurumu({ tur: t }, i) || (P.boy?.[i] && P.alan[P.boy[i]].tam)) continue; const b0 = boy(K.tek({ tur: t }).m)[i], T = Math.round(b0 * 1.3), h = [null, null, null]; h[i] = T; const d = bd({ tur: t }, h); expect(Math.abs(boy(K.tek(d).m)[i] - T), `${t} ${i}`).toBeLessThan(.08); } }, 120000);
  it('karşı kenar yerinde kalır', () => { const d = bd({ tur: 'kutu', don: [0, 0, 90], kon: [5, 5, 0] }, [60, null, null], [-1, 0, -1]), a = K.tek({ tur: 'kutu', don: [0, 0, 90], kon: [5, 5, 0] }).m.boundingBox(), b = K.tek(d).m.boundingBox(); expect(b.min[1]).toBeCloseTo(a.min[1], 3); expect(b.max[1] - a.max[1]).toBeCloseTo(20, 3); });
  it('cıvatanın dişi ölçeklenmez', () => { const d = bd({ tur: 'civata' }, [null, null, 40]); expect(d.olcek).toBeUndefined(); expect(d.p.boy).toBeCloseTo(34.7, 1); });
  it('formüle bağlı ölçü ezilmez', () => expect(() => boyutla(K, [{ ad: 'en', ifade: '40' }], { en: 40 }, { id: 1, tur: 'kutu', p: { x: 'en' } }, [50, null, null])).toThrow(/formül/));
  it('formüllü konum korunur', () => { expect(tasiDeger('en/2', 5)).toBe('(en/2) + 5'); expect(tasiDeger('(en/2) + 5', -5)).toBe('en/2'); });
});
describe('ağaç, ayna', () => {
  it('eşit olmayan ölçekli grup çözülünce şekil aynı', () => { const g = { tur: 'grup', olcek: [2, 1, .5], don: [10, 20, 30], kon: [5, 6, 7], ayna: 'y', cocuk: [{ tur: 'kama', p: {}, kon: [10, 5, 0], don: [15, 40, 70] }, { tur: 'kutu', p: {}, kon: [-20, 0, 3], ayna: 'x', olcek: [1, 2, 1] }] }; const a = tek(g), b = tek({ tur: 'grup', cocuk: grubuCoz(g, {}) }); expect(fark(a, b)).toBeLessThan(a.volume() * .002); });
  it('dünya ekseninde aynalama', () => { for (const e of ['x', 'y', 'z']) for (const ay of [undefined, 'x', 'z']) { const d = { tur: 'kama', don: [20, 30, 40], kon: [0, 0, 0], ayna: ay }, y = aynaBirlestir(aciToQ(d.don), ay, e), a = tek(d).mirror([+(e === 'x'), +(e === 'y'), +(e === 'z')]), b = tek({ ...d, don: qToAci(y.q), ayna: y.ayna }); expect(fark(a, b)).toBeLessThan(5); } });
  it('kesişim', () => { const m = tek({ tur: 'grup', kip: 'kesisim', cocuk: [{ tur: 'kutu', p: { x: 20, y: 20, z: 20, r: 0 } }, { tur: 'kutu', p: { x: 20, y: 20, z: 20, r: 0 }, kon: [10, 0, 0] }] }); expect(K.olcu(m).hacim).toBeCloseTo(4000, 1); });
});
describe('eskiz', () => {
  const e = (s, p = { h: 5 }) => ({ tur: 'eskiz', eskiz: { sekiller: s }, p });
  it('saat yönünde çizilen şekil de katı olur', () => { const n = [[0, 0], [0, 10], [10, 10], [10, 0]]; expect(K.olcu(tek(e([{ tur: 'cokgen', n }]))).hacim).toBeCloseTo(500, 3); expect(K.olcu(tek(e([{ tur: 'cokgen', n: [...n].reverse() }]))).hacim).toBeCloseTo(500, 3); });
  it('yarım daire yay', () => expect(K.olcu(tek(e([{ tur: 'cokgen', n: [[-10, 0], [10, 0, 1]] }]))).hacim).toBeCloseTo(Math.PI * 50 * 5, -1.5));
  it('kanal ve çokgen', () => { expect(K.olcu(tek(e([{ tur: 'kanal', a: [0, 0], b: [20, 0], r: 4 }]))).hacim).toBeCloseTo((160 + Math.PI * 16) * 5, -1); expect(boy(tek(e([{ tur: 'duzgun', m: [0, 0], r: 10, k: 4, aci: 45 }])))[0]).toBeCloseTo(14.142, 2); });
  it('açık çizgi boru olur, içi boş olabilir', () => { const n = [[0, 0], [40, 0], [40, 30]]; expect(tek(e([{ tur: 'cokgen', n, acik: true }], { mod: 'boru', cap: 8 })).genus()).toBe(0); expect(tek(e([{ tur: 'cokgen', n, acik: true }], { mod: 'boru', cap: 8, ic: 5 })).genus()).toBe(1); expect(() => tek(e([{ tur: 'cokgen', n, acik: true }]))).toThrow(/Boru/); });
});
describe('dosya alma', () => {
  const kutu = () => tek({ tur: 'proje' });
  it('STL, OBJ, 3MF gidiş dönüş aynı hacim', () => { const m = kutu(), a = K.ag(m), h = K.olcu(m).hacim; for (const [ad, q] of [['stl', stlOku(stl(a).buffer)], ['obj', objOku(new TextDecoder().decode(obj(a)))], ['3mf', ucmfOku(ucmf([{ ad: 'x', renk: '#112233', ...a }]).buffer)[0]]]) { K.aglar.set(ad, otur(q)); expect(Math.abs(K.olcu(tek({ tur: 'ag', ag: ad })).hacim - h), ad).toBeLessThan(2); } });
  it('açık yüzey anlaşılır hata verir', () => { K.aglar.set('acik', { v: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), u: new Uint32Array([0, 1, 2]) }); expect(() => tek({ tur: 'ag', ag: 'acik' })).toThrow(/kapalı/); });
});
