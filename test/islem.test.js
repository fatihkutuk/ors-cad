import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { cekirdekKur } from '../src/cekirdek.js';
let K; beforeAll(async () => { const w = await Module(); w.setup(); K = cekirdekKur(w); });
const tek = d => { const r = K.kur([{ id: 1, ...d }]).sonuc[0]; if (r.hata) throw new Error(r.hata); return r.m; }, hac = d => K.olcu(tek(d)).hacim;
const kutu = { tur: 'kutu', p: { x: 40, y: 30, z: 20, r: 0 } }, ust = [[.5, 0, 1], [1, .5, 1], [.5, 1, 1], [0, .5, 1]];
describe('işlemler', () => {
  it('tek kenar pah: 2 mm', () => expect(hac({ ...kutu, isl: [{ t: 'pah', r: 2, k: [ust[0]] }] })).toBeCloseTo(24000 - 2 * 40, 0));
  it('tek kenar yuvarlatma: 3 mm', () => expect(Math.abs(hac({ ...kutu, isl: [{ t: 'yuvarla', r: 3, k: [ust[0]] }] }) - (24000 - (9 - Math.PI * 9 / 4) * 40))).toBeLessThan(6));
  it('üst dört kenar', () => { const m = tek({ ...kutu, isl: [{ t: 'yuvarla', r: 3, k: ust }] }); expect(m.genus()).toBe(0); expect(m.decompose().length).toBe(1); expect(K.olcu(m).boyut.map(v => Math.round(v * 100) / 100)).toEqual([40, 30, 20]); });
  it('silindirin üst dairesi tek kenar', () => { const m = tek({ tur: 'silindir', p: { d: 30, z: 20 }, isl: [{ t: 'yuvarla', r: 4, k: [[1, .5, 1]] }] }), v = Math.PI * 225 * 20 - (16 - 4 * Math.PI) * 2 * Math.PI * (15 - .2234 * 4); expect(Math.abs(K.olcu(m).hacim - v)).toBeLessThan(60); expect(m.genus()).toBe(0); });
  it('yuvarlak köşeli kutunun üst çevresi tek zincir', () => { const m = tek({ tur: 'kutu', p: { x: 40, y: 30, z: 20, r: 6 }, isl: [{ t: 'pah', r: 1.5, k: [[.5, 0, 1]] }] }), s = K.olcu(m); expect(m.slice(19.999).area()).toBeLessThan(37.2 * 27.2); expect(s.hacim).toBeGreaterThan(20000); expect(m.genus()).toBe(0); });
  it('köşe kavisinden büyük ölçü yüzü katlamaz', () => {
    const kat = (m, z0) => { const g = m.getMesh(), n = g.numProp, v = g.vertProperties; let t = 0; for (let i = 0; i < g.triVerts.length; i += 3) { const [a, b, c] = [0, 1, 2].map(j => { const q = g.triVerts[i + j] * n; return [v[q], v[q + 1], v[q + 2]]; }), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (nz < -1e-3 && Math.max(a[2], b[2], c[2]) > z0 + .01) t -= nz / 2; } return t; };
    for (const tip of ['yuvarla', 'pah']) for (const r of [2, 2.5, 5, 9, 12]) {
      const m = tek({ tur: 'kutu', p: { x: 60, y: 66, z: 20, r: 2 }, isl: [{ t: tip, r, k: [[.5, 0, 1]] }] }), not = tip + ' ' + r; expect(kat(m, 0), not).toBeLessThan(.02); expect(m.genus()).toBe(0); expect(K.olcu(m).boyut.map(q => +q.toFixed(2)), not).toEqual([60, 66, 20]);
      for (const h of [.25, .5, .75]) { const d = tip === 'pah' ? r * (1 - h) : r - Math.sqrt(r * r - (r - r * h) ** 2), beklenen = (60 - 2 * d) * (66 - 2 * d) - (4 - Math.PI) * Math.max(0, 2 - d) ** 2; expect(Math.abs(m.slice(20 - r * h).area() - beklenen) / beklenen, not + ' derinlik ' + h).toBeLessThan(.004); }
    }
    expect(hataVer({ tur: 'kutu', p: { x: 60, y: 66, z: 40, r: 2 }, isl: [{ t: 'yuvarla', r: 31, k: [[.5, 0, 1]] }] })).toMatch(/sığmıyor/);
    const alt = tek({ tur: 'kutu', p: { x: 60, y: 66, z: 20, r: 2 }, isl: [{ t: 'yuvarla', r: 5, k: [[.5, 0, 1], [.5, 0, 0]] }] }); expect(alt.slice(.01).area()).toBeLessThan(51.5 * 57.5); expect(kat(alt, 5)).toBeLessThan(.02);
  });
  it('içbükey kenar dolar', () => { const L = { tur: 'lprofil', p: { x: 30, y: 20, z: 30, t: 4 } }; expect(hac({ ...L, isl: [{ t: 'yuvarla', r: 5, k: [[4 / 30, .5, 4 / 30]] }] }) - hac(L)).toBeCloseTo((25 - Math.PI * 25 / 4) * 20, -1); });
  it('yüz çekme: büyütür, küçültür', () => { const y = [[[.5, .5, 1], [0, 0, 1]]]; expect(hac({ ...kutu, isl: [{ t: 'cek', m: 5, y }] })).toBeCloseTo(30000, 0); expect(hac({ ...kutu, isl: [{ t: 'cek', m: -5, y }] })).toBeCloseTo(18000, 0); });
  it('delikli yüz çekilince delik korunur', () => { const g = { tur: 'grup', cocuk: [kutu, { tur: 'silindir', islem: 'delik', p: { d: 10, z: 40 }, kon: [0, 0, -5] }], isl: [{ t: 'cek', m: 6, y: [[[.05, .5, 1], [0, 0, 1]]] }] }; const m = tek(g); expect(m.genus()).toBe(1); expect(K.olcu(m).boyut[2]).toBeCloseTo(26, 2); });
  it('kabuk: üstü açık kutu', () => { const m = tek({ ...kutu, isl: [{ t: 'kabuk', et: 2, y: [[[.5, .5, 1], [0, 0, 1]]] }] }); expect(K.olcu(m).hacim).toBeCloseTo(24000 - 36 * 26 * 18, 0); expect(m.genus()).toBe(0); });
  it('kabuk: kapalı boşluk', () => expect(hac({ ...kutu, isl: [{ t: 'kabuk', et: 2 }] })).toBeCloseTo(24000 - 36 * 26 * 16, 0));
  it('kabuk: dışbükey olmayan L gövde', () => { const e = { tur: 'eskiz', eskiz: { sekiller: [{ tur: 'cokgen', n: [[0, 0], [40, 0], [40, 15], [15, 15], [15, 40], [0, 40]] }] }, p: { h: 20 } }, m = tek({ ...e, isl: [{ t: 'kabuk', et: 2, y: [[[.1, .1, 1], [0, 0, 1]]] }] }); expect(K.olcu(m).hacim).toBeLessThan(975 * 20 - 500 * 18); expect(m.genus()).toBe(0); });
  it('kesme: iki yarı, toplam hacim aynı', () => { const a = { t: 'kes', e: 0, o: 30 }; expect(hac({ ...kutu, isl: [a] })).toBeCloseTo(24000 * .3, 0); expect(hac({ ...kutu, isl: [{ ...a, ust: true }] })).toBeCloseTo(24000 * .7, 0); });
  it('pimli kesme: iki yarıda delikler karşılıklı', () => { const a = tek({ ...kutu, isl: [{ t: 'kes', e: 0, o: 50, pim: 4 }] }), b = tek({ ...kutu, isl: [{ t: 'kes', e: 0, o: 50, pim: 4, ust: true }] }); const yer = m => m.slice ? K.olcu(m).hacim : 0; expect(yer(a)).toBeCloseTo(yer(b), 0); expect(yer(a)).toBeLessThan(11900); });
  it('parça büyüyünce işlem kenarda kalır', () => { const m = tek({ ...kutu, p: { x: 80, y: 30, z: 20, r: 0 }, isl: [{ t: 'pah', r: 2, k: [[1, .5, 1]] }] }); expect(K.olcu(m).hacim).toBeCloseTo(48000 - 2 * 30, 0); });
  // Kapalı katı olması yetmez: bu işler eskiden hata vermeden bozuk katı üretiyordu
  const hataVer = d => K.kur([{ id: 1, ...d }]).sonuc[0].hata, tum = [...ust, ...ust.map(([x, y]) => [x, y, 0]), [0, 0, .5], [1, 0, .5], [1, 1, .5], [0, 1, .5]];
  it('ince levhaya sığmayan yarıçap hata verir', () => expect(hataVer({ tur: 'kutu', p: { x: 40, y: 30, z: 2, r: 0 }, isl: [{ t: 'yuvarla', r: 4, k: [[.5, 0, 1]] }] })).toMatch(/sığmıyor/));
  it('karşılıklı yuvarlatmalar üst üste binerse hata verir, tam değerse vermez', () => { const kup = r => ({ tur: 'kutu', p: { x: 10, y: 10, z: 10, r: 0 }, isl: [{ t: 'yuvarla', r, k: tum }] }); expect(hataVer(kup(6))).toMatch(/sığmıyor/); for (const r of [4.9, 5]) expect(hataVer(kup(r))).toBeUndefined(); expect(hataVer(kup(5.05))).toMatch(/sığmıyor/); });
  it('karşılıklı pahlar tam sınırda geçer, azıcık aşınca hata verir', () => { const p = r => ({ tur: 'kutu', p: { x: 40, y: 10, z: 10, r: 0 }, isl: [{ t: 'pah', r, k: [[.5, 0, 1], [.5, 1, 1]] }] }); expect(hataVer(p(5))).toBeUndefined(); expect(hataVer(p(5.05))).toMatch(/sığmıyor/); });
  it('çok ince parçada küçük pah çalışır', () => { const m = tek({ tur: 'kutu', p: { x: 40, y: .05, z: 10, r: 0 }, isl: [{ t: 'pah', r: .02, k: [[.5, 0, 1]] }] }); expect(K.olcu(m).hacim).toBeCloseTo(19.992, 3); });
  it('çapraz silindir birleşimi: bozuk katı yerine anlaşılır hata', () => { const c = (delik) => ({ tur: 'grup', cocuk: [{ tur: 'silindir', p: { d: 24, z: 40 } }, { tur: 'silindir', p: { d: 16, z: delik ? 60 : 30 }, don: [0, 90, 0], kon: [delik ? -30 : 0, 0, 20], ...(delik ? { islem: 'delik' } : {}) }] }); for (const delik of [false, true]) { const h = tek(c(delik)).boundingBox(), p = [Math.sqrt(80), 8, 20], k = p.map((v, i) => (v - h.min[i]) / (h.max[i] - h.min[i])); expect(hataVer({ ...c(delik), isl: [{ t: 'yuvarla', r: 2, k: [k] }] })).toMatch(/temiz bir sonuç/); } });
  it('silindir dibi, delik ağzı ve sivri kenar yuvarlanmaya devam eder', () => {
    const levha = { tur: 'kutu', p: { x: 40, y: 40, z: 5, r: 0 } }, dip = tek({ tur: 'grup', cocuk: [levha, { tur: 'silindir', p: { d: 20, z: 20 } }], isl: [{ t: 'yuvarla', r: 3, k: [[.75, .5, .25]] }] }); expect(K.olcu(dip).hacim).toBeCloseTo(12841.9, -1); expect(dip.genus()).toBe(0);
    const agiz = tek({ tur: 'grup', cocuk: [levha, { tur: 'silindir', islem: 'delik', p: { d: 12, z: 20 }, kon: [0, 0, -5] }], isl: [{ t: 'yuvarla', r: 2, k: [[.65, .5, 1]] }] }); expect(agiz.genus()).toBe(1);
    const kama = { tur: 'kama', p: { x: 30, y: 20, z: 15 } }, uc = tek({ ...kama, isl: [{ t: 'yuvarla', r: 1, k: [[1, .5, 0]] }] }); expect(K.olcu(uc).boyut[0]).toBeLessThan(29.5); expect(uc.genus()).toBe(0); });
  it('sığmayan yarıçap hata verir ya da kapalı kalır', () => { const r = K.kur([{ id: 1, tur: 'kutu', p: { x: 10, y: 10, z: 10, r: 0 }, isl: [{ t: 'yuvarla', r: 0, k: [[.5, 0, 1]] }] }]).sonuc[0]; expect(r.hata).toMatch(/büyük/); });
});
