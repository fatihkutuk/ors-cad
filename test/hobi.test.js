// Takım parçaları birbirine uyuyor mu: kapak kutuya, fiş konektöre, çark gövdeye, kol plakaya, çene çeneye
import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { cekirdekKur } from '../src/cekirdek.js';
import { KASA, KON } from '../src/kitaplik/kasa.js';
const wasm = await Module(); wasm.setup(); const K = cekirdekKur(wasm), M = wasm.Manifold;
const yap = (tur, p = {}, kon = [0, 0, 0], don = [0, 0, 0]) => K.tek({ tur, p, kon, don }, []).m, ortak = (a, b) => Math.max(0, a.intersect(b).volume());
const kutu = (x, y, z, X, Y, Z) => M.cube([X, Y, Z], true).translate([x, y, z + Z / 2]);
describe('hobi takımları', () => {
  for (const [no, C] of Object.entries(KASA)) it(`${C.ad} kutusu: kart, fişler ve kapak sığar`, () => {
    const l = yap('kasa', { kart: no }).decompose(), o = m => m.boundingBox(); expect(l.length).toBe(2); const [g, kp] = o(l[0]).min[1] < o(l[1]).min[1] ? l : [l[1], l[0]], b = o(g), y = (b.min[1] + b.max[1]) / 2, D = b.max[1] - b.min[1], govde = g.translate([0, -y, 0]), kapak = kp.translate([0, y, 0]).rotate([0, 180, 0]).translate([0, 0, b.max[2] + 2]);
    expect(ortak(govde, kapak)).toBeLessThan(.5); const z0 = 2 + 5 + 1.6, [X, Y] = C.b, ek = C.ek || 0; expect(ortak(govde, kutu(-ek / 2, 0, z0 - 1.6, X - ek, Y, 1.6)), 'kart').toBeLessThan(.5); expect(ortak(kapak, kutu(0, 0, z0, X - 1, Y - 1, 12)), 'kapak karta değiyor').toBeLessThan(.5);
    const kapali = govde.add(kapak), W = b.max[0] - b.min[0]; for (const [yan, q] of [['a', C.a], ['s', C.s], ['l', C.l]]) for (const [t, m] of q) { const [w, a, u] = KON[t], n = w - .6, h = u - a - .4, fis = yan === 'a' ? kutu(m - X / 2, -D / 2, z0 + a + .2, n, 12, h) : kutu((yan === 's' ? 1 : -1) * W / 2, m - Y / 2, z0 + a + .2, 12, n, h); expect(ortak(kapali, fis.trimByPlane([0, 0, 1], 2.1).subtract(kutu(0, 0, 0, X, Y, z0))), `${t} ${m}`).toBeLessThan(.5); }
  });
  it('sağ ve sol çenenin dişleri kavrar, parmaklar ortada buluşur', () => { const a = yap('robotcene'), b = yap('robotcene', { yan: 'sag' }, [30, 0, 0]); expect(ortak(a, b)).toBeLessThan(1); const ust = m => m.trimByPlane([0, 1, 0], 40).boundingBox(); expect(ust(b).min[0] - ust(a).max[0]).toBeGreaterThan(.2); expect(ust(b).min[0] - ust(a).max[0]).toBeLessThan(1); });
  it('peristaltik pompa: rotor gövdede döner, kapak vidaları denk gelir', () => { const g = yap('perigovde'), r = yap('perirotor', {}, [0, 0, 4.3]); for (const a of [0, 40, 80]) expect(ortak(g, r.rotate([0, 0, a]))).toBeLessThan(.5); const k = yap('perikapak').boundingBox(), o = g.boundingBox(); for (const i of [0, 1]) { expect(k.min[i]).toBeCloseTo(o.min[i], 2); expect(k.max[i]).toBeCloseTo(o.max[i], 2); } });
  it('santrifüj pompa: çark gövdede döner, kapak örter', () => { const g = yap('salyangoz'), c = yap('pompcark', {}, [0, 0, 7.4]); for (const a of [0, 25]) expect(ortak(g, c.rotate([0, 0, a]))).toBeLessThan(.5); });
  it('dişli pompa: iki dişli gövdede döner', () => { const g = yap('dispompa'), t = g.boundingBox(), C = 27, d = x => yap('disli', { mod: 1.5, z: 18, h: 9.8, mil: 5 }, [x, 0, 0]); const m = d(-C / 2); let z = 0; while (z < 12 && ortak(g, m.translate([0, 0, z])) > .5) z += .5; expect(z).toBeLessThan(t.max[2] - 9.5); });
  it('drone: dört kol çakışmadan plakaya oturur, vidalar ikisinden de geçer', () => { const p = yap('dronalt'), D = { 3: 145, 5: 225, 7: 330 }; for (const s of ['3', '5', '7']) { const kol = a => yap('dronkol', { s }).translate([D[s] / 4, 0, 0]).rotate([0, 0, a]), k = [45, 135, 225, 315].map(kol); expect(ortak(k[0], k[1])).toBeLessThan(.5); expect(ortak(k[0], k[2])).toBeLessThan(.5); for (const r of [13, 15.25 * Math.SQRT2, 30]) { const v = M.cylinder(20, 1.5, 1.5, 24).translate([r, 0, -5]).rotate([0, 0, 45]); expect(ortak(v, p) + ortak(v, k[0]), `${s} inç ${r}`).toBeLessThan(.01); } } });
});
