import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { zipSync, strToU8 } from 'fflate';
import { cekirdekKur } from '../src/cekirdek.js';
import { boyutla } from '../src/boyut.js';
import { grubuCoz } from '../src/agac.js';
import { ucmfOku, oturHep } from '../src/ice.js';
let K; beforeAll(async () => { const w = await Module(); w.setup(); K = cekirdekKur(w); });
const tek = d => { const r = K.kur([{ id: 1, ...d }]).sonuc[0]; if (r.hata) throw new Error(r.hata); return r.m; }, boy = d => K.olcu(tek(d)).boyut, fark = (a, b) => a.subtract(b).volume() + b.subtract(a).volume(), kutu = { tur: 'kutu', p: { x: 40, y: 30, z: 20, r: 0 } };
describe('Codex 2. inceleme', () => {
  it('ölçekli parçada işlem gerçek milimetre', () => { expect(boy({ ...kutu, olcek: 2, isl: [{ t: 'cek', m: 5, y: [[[.5, .5, 1], [0, 0, 1]]] }] })[2]).toBeCloseTo(45, 2); const v = K.olcu(tek({ ...kutu, olcek: [2, 1, 1], isl: [{ t: 'pah', r: 2, k: [[1, .5, 1]] }] })).hacim; expect(v).toBeCloseTo(48000 - 60, 0); });
  it('matrisli parça doğru eksende boyutlanır', () => { const c = grubuCoz({ tur: 'grup', olcek: [2, 1, 1], kon: [0, 0, 0], don: [0, 0, 0], cocuk: [{ ...kutu, id: 1, don: [0, 0, 90], kon: [0, 0, 0] }] }, {})[0]; expect(c.mat).toBeTruthy(); const b0 = boy(c), d = boyutla(K, [], {}, c, [70, null, null]), b = boy(d); expect(b[0]).toBeCloseTo(70, 1); expect(b[1]).toBeCloseTo(b0[1], 2); });
  it('işlemli çocuk, ölçekli gruptan çıkınca şekli aynı', () => { const g = { tur: 'grup', olcek: [1.5, 1, 2], kon: [3, 4, 5], don: [0, 0, 30], cocuk: [{ ...kutu, id: 'a', kon: [5, 0, 0], isl: [{ t: 'yuvarla', r: 4, k: [[.5, 0, 1]] }] }] }; expect(fark(tek(g), tek({ tur: 'grup', cocuk: grubuCoz(g, {}) }))).toBeLessThan(.5); });
  it('kaybolan kenar başka kenara atlamaz', () => { const L = { tur: 'lprofil', p: { x: 60, y: 20, z: 60, t: 4 }, isl: [{ t: 'pah', r: 1, k: [[.5, .5, .5]] }] }; expect(() => tek(L)).toThrow(/artık yok/); });
  it('3MF: birim, yerleşim, bileşen', () => {
    const kup = '<mesh><vertices>' + [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(p => `<vertex x="${p[0]}" y="${p[1]}" z="${p[2]}"/>`).join('') + '</vertices><triangles>' + [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]].map(t => `<triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`).join('') + '</triangles></mesh>';
    const m = `<model unit="centimeter"><resources><object id="1" name="küp">${kup}</object><object id="2"><components><component objectid="1"/><component objectid="1" transform="1 0 0 0 1 0 0 0 1 5 0 0"/></components></object></resources><build><item objectid="2"/><item objectid="1" transform="1 0 0 0 1 0 0 0 1 0 3 2"/></build></model>`, l = oturHep(ucmfOku(zipSync({ '3D/3dmodel.model': strToU8(m) }).buffer)); expect(l.length).toBe(3); const x = l.map(q => q.kon); expect(x[1][0] - x[0][0]).toBeCloseTo(50, 3); expect(x[2][1] - x[0][1]).toBeCloseTo(30, 3); expect(x[2][2]).toBeCloseTo(20, 3); l.forEach((q, i) => K.aglar.set('t' + i, q)); expect(K.olcu(tek({ tur: 'ag', ag: 't0' })).hacim).toBeCloseTo(1000, 2);
  });
  it('3MF tek tırnaklı birim', () => { const m = `<model unit='inch'><resources><object id='1'><mesh><vertices><vertex x='0' y='0' z='0'/><vertex x='1' y='0' z='0'/><vertex x='0' y='1' z='0'/><vertex x='0' y='0' z='1'/></vertices><triangles><triangle v1='0' v2='2' v3='1'/><triangle v1='0' v2='1' v3='3'/><triangle v1='1' v2='2' v3='3'/><triangle v1='0' v2='3' v3='2'/></triangles></mesh></object></resources><build><item objectid='1'/></build></model>`; const [q] = ucmfOku(zipSync({ '3D/a.model': strToU8(m) }).buffer); expect(Math.max(...q.v)).toBeCloseTo(25.4, 4); });
  it('SVG: örtüşen dolular birleşir, evenodd boşluk açar', () => {
    const kare = (x, y, w) => [[x, y], [x + w, y], [x + w, y + w], [x, y + w]], hac = l => K.olcu(tek({ tur: 'cizim', cizim: K.dolgu(l), p: { h: 1 } })).hacim;
    expect(hac([{ kural: 'nonzero', c: [kare(0, 0, 10)] }, { kural: 'nonzero', c: [kare(5, 5, 10)] }])).toBeCloseTo(175, 2);
    expect(hac([{ kural: 'nonzero', c: [kare(0, 0, 10), kare(2, 2, 4).reverse()] }])).toBeCloseTo(84, 2);
    expect(hac([{ kural: 'nonzero', c: [kare(0, 0, 10).reverse(), kare(2, 2, 4)] }])).toBeCloseTo(84, 2);
    expect(hac([{ kural: 'nonzero', c: [kare(0, 0, 10), kare(2, 2, 4)] }])).toBeCloseTo(100, 2);
    expect(hac([{ kural: 'evenodd', c: [kare(0, 0, 10), kare(2, 2, 4)] }])).toBeCloseTo(84, 2);
  });
});
