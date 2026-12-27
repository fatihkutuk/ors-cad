// Giriş çıkış kutusu ve bağlantı parçaları: paneller kızağa girer, kart ayağa oturur, soketler deliğinden geçer, hazır seçimler üretilebilir
import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { cekirdekKur } from '../src/cekirdek.js';
import { ACK, TASI } from '../src/kitaplik/io.js';
import { KASA } from '../src/kitaplik/kasa.js';
import { PARCALAR, HAZIR, coz } from '../src/kitaplik/index.js';
import { cikintilar } from '../src/cikinti.js';
import { bul } from '../src/arama.js';
const wasm = await Module(); wasm.setup(); const K = cekirdekKur(wasm), M = wasm.Manifold;
const yap = (tur, p = {}) => K.tek({ tur, p, kon: [0, 0, 0], don: [0, 0, 0] }, []).m, ortak = (a, b) => Math.max(0, a.intersect(b).volume()), kutu = (x, y, z, X, Y, Z) => M.cube([X, Y, Z], true).translate([x, y, z + Z / 2]);
// Basım düzenindeki dört parçayı yerine takar
function tak(p = {}) {
  const l = yap('iokutu', p).decompose().map(m => ({ m, b: m.boundingBox() })), boy = q => q.b.max[2], H = Math.max(...l.map(boy)), g = l.find(q => boy(q) === H), pan = l.filter(q => Math.abs(boy(q) - 2.4) < .01).sort((a, b) => a.b.min[1] - b.b.min[1]), kp = l.find(q => q !== g && !pan.includes(q)); expect(l.length).toBe(4);
  const D = g.b.max[1] - g.b.min[1], y = (g.b.min[1] + g.b.max[1]) / 2, govde = g.m.translate([0, -y, 0]), kapak = kp.m.translate([0, -(kp.b.min[1] + kp.b.max[1]) / 2, 0]).rotate([0, 180, 0]).translate([0, 0, H + 2.4]), et = p.et ?? 3, tb = Math.max(et, 2.8);
  const dik = (q, s) => { const c = [0, 1].map(i => (q.b.min[i] + q.b.max[i]) / 2), h = q.b.max[0] - q.b.min[0]; return q.m.translate([-c[0], -c[1], 0]).rotate([0, 0, -90]).rotate([90, 0, 0]).translate([0, s * (D / 2 - 2 - 1.4) + 1.2, tb - 1.4 + .1 + h / 2]); };
  return { govde, kapak, on: dik(pan[0], -1), arka: dik(pan[1], 1), H, D, tb };
}
describe('giriş çıkış kutusu', () => {
  for (const [ad, p] of [['varsayılan', {}], ['kalın duvar', { et: 5, z: 30 }], ['küçük', { x: 60, y: 45, z: 30, on1: 'usbc', ar1: 'pg7', ar1n: 1 }], ...Object.entries(HAZIR).filter(([, h]) => h.tur === 'iokutu').map(([, h]) => [h.ad, h.p])]) it(`${ad}: paneller ve kapak yerine oturur`, () => {
    const t = tak(p); for (const m of [t.on, t.arka]) { expect(ortak(t.govde, m)).toBeLessThan(.5); expect(ortak(t.kapak, m)).toBeLessThan(.5); expect(ortak(t.govde, m.translate([0, 1.5, 0])), 'panel öne arkaya kaçmaz').toBeGreaterThan(5); expect(ortak(t.govde, m.translate([0, 0, -.4])), 'panel tabana oturur').toBeGreaterThan(5); } expect(ortak(t.govde, t.kapak)).toBeLessThan(.5);
  });
  for (const no of Object.keys(TASI)) it(`${TASI[no].ad} ayaklara oturur, vidası geçer`, () => { const T = TASI[no], t = tak({ x: 125, y: 110, z: 40, kart: no }), z = t.tb + 5; expect(ortak(t.govde, kutu(0, 0, z, ...T.b, 20))).toBeLessThan(.5); expect(ortak(t.govde, kutu(0, 0, z - .5, ...T.b, 20))).toBeGreaterThan(8); for (const [x, y] of T.m) expect(ortak(t.govde, M.cylinder(4, T.v / 2 - .35, T.v / 2 - .35, 24).translate([x, y, z - 3.5]))).toBeLessThan(.1); });
  it('sığmayan açıklık ve kart açıkça söylenir', () => { expect(() => yap('iokutu', { on1: 'iec', on1n: 3 })).toThrow(/sığmıyor/); expect(() => yap('iokutu', { z: 20, on1: 'pg11' })).toThrow(/yüksekliğe sığmıyor/); expect(() => yap('iokutu', { x: 60, kart: 'mega' })).toThrow(/iç en en az/); });
  it('her bağlantı deliği plakayı boydan boya deler', () => { const bos = yap('ioplaka', { x: 80, y: 50, t1: 'yok', t2: 'yok', v: 0 }).volume(); for (const [t, q] of Object.entries(ACK)) { const m = yap('ioplaka', { x: 80, y: 50, t1: t, n1: 1, t2: 'yok', v: 0 }); expect(m.genus(), t).toBe(1 + (q[3]?.length || 0)); expect(bos - m.volume(), t).toBeGreaterThan(typeof q[1] === 'number' ? Math.PI * (q[1] / 2) ** 2 * 2.9 : 50); } });
  it('tapa her yuvarlak deliğe girer, tırnağı tutar', () => { for (const [t, q] of Object.entries(ACK)) if (q[1] >= 8) { const m = yap('deliktapa', { t }), p = M.cube([80, 80, 2.4], true).translate([0, 0, 1.8 + 1.2]).subtract(M.cylinder(9, q[1] / 2 + .15, q[1] / 2 + .15, 96)); expect(ortak(m, p), t).toBeLessThan(.3); expect(ortak(m, p.translate([0, 0, .6])), t).toBeGreaterThan(.3); } });
  it('tapa boşluğu artırılmış delikte de tutar; ray deliği kart ayağından kaçar', () => { for (const q of [{ x: 100, dx: 53, dy: 18, kart: 'ozel', bag: 'ray' }, HAZIR['io:uno'].p]) { const { govde, tb } = tak(q), delik = [...Array(120)].map((_, i) => i - 60).filter(x => [-9, 9].every(y => ortak(govde, M.cylinder(45, 2, 2, 24).translate([x, y, 0])) < .1)); expect(delik.some(x => x < 0) && delik.some(x => x > 0), JSON.stringify(q)).toBe(true); } const m = yap('deliktapa', { dp: 1 }), p = M.cube([80, 80, 2.4], true).translate([0, 0, 3]).subtract(M.cylinder(9, 8.1, 8.1, 96)); expect(ortak(m, p)).toBeLessThan(.3); expect(ortak(m, p.translate([0, 0, .6]))).toBeGreaterThan(.3);  });
  it('klemens yuvasına klemens girer', () => { for (const [t, w] of [['2', 13.1], ['3', 18.7], ['5', 29.9]]) { const m = yap('wagoyuva', { t, n: 1 }); expect(ortak(m, kutu(0, 0, 2, w, 18.6, 8.3))).toBeLessThan(.3); } });
});
describe('hazır seçimler', () => {
  it('hepsi üretilir, adı tek, desteksiz basılır, 220 mm tablaya sığar', () => { const ad = [...Object.values(PARCALAR), ...Object.values(HAZIR)].map(q => q.ad); expect(new Set(ad).size).toBe(ad.length); for (const t of Object.keys(HAZIR)) { const [tur, e] = coz(t), m = yap(tur, e.p), b = K.olcu(m).boyut; for (const a of Object.keys(e.p)) expect(PARCALAR[tur].alan, `${t} ${a}`).toHaveProperty(a); expect(Math.max(b[0], b[1]), t).toBeLessThan(220); expect(cikintilar(K.ag(m)).length, t).toBe(0); } });
  it('kart adıyla aranınca o kartın kutusu en üstte çıkar', () => { const q = s => bul(s, { parcalar: PARCALAR, hazir: HAZIR })[0]?.id; expect(q('arduino uno')).toMatch(/uno/); expect(q('esp32-s3')).toBe('kasa:esp32s3'); expect(q('raspberry pi 5')).toBe('kasa:pi5'); expect(q('röle kutusu')).toMatch(/^io:role/); expect(q('m5 somun')).toBe('somun'); expect(q('40x30x20 kutu')).toBe('kutu'); });
  it('deliksiz kartın altında basamak, ucunda dayama var', () => { for (const bos of [1, 5]) for (const [no, C] of Object.entries(KASA)) if (!C.d.length) { const g = yap('kasa', { kart: no, g: bos }).decompose().sort((a, b) => a.boundingBox().min[1] - b.boundingBox().min[1])[0], b = g.boundingBox(), y = (b.min[1] + b.max[1]) / 2, X = C.b[0], L = X - (C.ek || 0), kart = kutu(-X / 2 + L / 2, y, 7, L, C.b[1], 1.6); expect(ortak(g, kart), no).toBeLessThan(.5); expect(ortak(g, kart.translate([0, 0, -.6])), no).toBeGreaterThan(1); expect(ortak(g, kart.translate([.8, 0, 0])), no).toBeGreaterThan(1); expect(ortak(g, kart.translate([-1.2, 0, 0])), no).toBeGreaterThan(.3); } });
});
