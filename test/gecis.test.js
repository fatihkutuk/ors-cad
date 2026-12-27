import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { cekirdekKur } from '../src/cekirdek.js';
let K; beforeAll(async () => { const w = await Module(); w.setup(); K = cekirdekKur(w); });
const tek = d => { const r = K.kur([{ id: 1, ...d }]).sonuc[0]; if (r.hata) throw new Error(r.hata); return r.m; };
const esk = (sekiller, p) => ({ tur: 'eskiz', eskiz: { sekiller }, p }), kare = (a, x = 0, y = 0, ek) => ({ tur: 'dortgen', a: [x - a / 2, y - a / 2], b: [x + a / 2, y + a / 2], ...ek }), daire = (r, x = 0, y = 0, ek) => ({ tur: 'daire', m: [x, y], r, ...ek }), cizgi = (n, acik = true) => ({ tur: 'cokgen', n, acik });
const saglam = (m, cins = 0) => { expect(m.genus()).toBe(cins); const l = m.decompose(); expect(l.length).toBe(1); l.forEach(q => q.delete()); };
describe('geçiş', () => {
  it('iki kare arası kesik piramit', () => { const m = tek(esk([kare(40), kare(20)], { mod: 'gecis', h: 30 })); saglam(m); expect(m.volume()).toBeCloseTo(30 / 3 * (1600 + 400 + 800), 0); expect(m.slice(15).area()).toBeCloseTo(900, 1); });
  it('kareden daireye burulmadan geçer', () => { const m = tek(esk([kare(40), daire(12, 70, 0)], { mod: 'gecis', h: 30 })), o = K.olcu(m); saglam(m); expect(o.kutu.min[0]).toBeCloseTo(-20, 2); expect(o.kutu.max[0]).toBeCloseTo(20, 2); expect(m.slice(29.999).area()).toBeCloseTo(Math.PI * 144, -1); const b = m.slice(15).bounds(); expect(b.max[0]).toBeCloseTo(16, 0); expect(b.max[1]).toBeCloseTo(b.max[0], 1); });
  it('çizildiği yerde bırakınca eğik durur', () => { const m = tek(esk([kare(20), kare(20, 15)], { mod: 'gecis', h: 30, ort: false })); saglam(m); expect(m.volume()).toBeCloseTo(12000, 0); expect(K.olcu(m).kutu.max[0]).toBeCloseTo(25, 3); });
  it('üç kesit, yumuşak duvar kesitlerden geçer', () => { const m = tek(esk([daire(20), daire(8), daire(16)], { mod: 'gecis', h: 60, yum: true })); saglam(m); expect(Math.sqrt(m.slice(30).area() / Math.PI)).toBeCloseTo(8, 1); expect(Math.sqrt(m.slice(1).area() / Math.PI)).toBeGreaterThan(19.8); });
  it('boşluk da geçer', () => { const m = tek(esk([kare(40), daire(15, 60), kare(34, 0, 0, { delik: true }), daire(12, 60, 0, { delik: true })], { mod: 'gecis', h: 30 })); saglam(m, 1); const d = tek(esk([kare(40), kare(20), daire(4, 0, 0, { delik: true })], { mod: 'gecis', h: 30 })); saglam(d, 1); expect(d.volume()).toBeCloseTo(28000 - Math.PI * 16 * 30, -2); });
  it('çizim yönü ve köşe sayısı fark etmez', () => { const m = tek(esk([cizgi([[0, 0], [0, 30], [30, 0]], false), { tur: 'duzgun', m: [0, 0], r: 10, k: 7, aci: 13 }], { mod: 'gecis', h: 25 })); saglam(m); });
  it('tek şekilde ne yapılacağını söyler', () => expect(() => tek(esk([kare(10)], { mod: 'gecis' }))).toThrow(/iki kapalı/));
});
describe('süpürme', () => {
  it('düz yolda dikdörtgen çubuk', () => { const m = tek(esk([cizgi([[0, 0], [50, 0]]), { tur: 'dortgen', a: [100, 100], b: [110, 104] }], { mod: 'supur' })), o = K.olcu(m); saglam(m); expect(o.hacim).toBeCloseTo(50 * 40, 1); expect(o.boyut.map(v => +v.toFixed(3))).toEqual([50, 10, 4]); expect(o.kutu.min[2]).toBeCloseTo(0, 4); });
  it('köşeli yolda gönye birleşir, hacim eksen boyu kadardır', () => { const m = tek(esk([cizgi([[0, 0], [50, 0], [50, 40]]), kare(6, 80, 0)], { mod: 'supur' })); saglam(m); expect(m.volume()).toBeCloseTo(90 * 36, 0); });
  it('yayda döner, yönü korur', () => { const m = tek(esk([cizgi([[0, 0], [40, 0, .41421356], [60, 20], [60, 50]]), cizgi([[100, 0], [110, 0], [110, 3], [103, 3], [103, 10], [100, 10]], false)], { mod: 'supur' })); saglam(m); expect(m.volume()).toBeGreaterThan(0); expect(K.olcu(m).boyut[2]).toBeCloseTo(10, 3); });
  it('delikli kesit boru olur', () => { const m = tek(esk([cizgi([[0, 0], [50, 0], [70, 30]]), daire(5, 90, 0), daire(3, 90, 0, { delik: true })], { mod: 'supur' })); saglam(m, 1); });
  it('kapalı yolda çerçeve', () => { const m = tek(esk([kare(100), kare(8, 100, 0)], { mod: 'supur' })); saglam(m, 1); expect(m.volume()).toBeCloseTo(400 * 64, 0); });
  it('kendini kesen yol tek gövde', () => { const m = tek(esk([cizgi([[0, 0], [60, 0], [60, 40], [30, 40], [30, -30]]), kare(6, 100, 0)], { mod: 'supur' })); const l = m.decompose(); expect(l.length).toBe(1); l.forEach(q => q.delete()); expect(m.volume()).toBeCloseTo((60 + 40 + 30 + 70) * 36 - 6 * 6 * 6, 0); });
  it('ucu yükselen yol', () => { const m = tek(esk([cizgi([[0, 0], [50, 0], [50, 50]]), kare(6, 100, 0)], { mod: 'supur', yuk: 20 })); saglam(m); expect(K.olcu(m).boyut[2]).toBeCloseTo(26, 3); });
  it('dar dönüşte bozuk katı yerine hata verir', () => { expect(() => tek(esk([cizgi([[0, 0], [20, 0, 1], [20, 4], [0, 4]]), kare(10, 60, 0)], { mod: 'supur' }))).toThrow(/dar|keskin/); expect(() => tek(esk([cizgi([[0, 0], [9, 0]])], { mod: 'supur' }))).toThrow(/yol/); });
});
import { yolBul, yolBol } from '../src/eskizyol.js';
describe('yol boyunca dizme', () => {
  it('açık yolda iki ucu da kullanır, yönü verir', () => { const y = yolBul({ sekiller: [kare(10), cizgi([[0, 0], [30, 0], [30, 30]])] }), l = yolBol(y.n, y.kapali, 5); expect(l.map(q => q.p.map(v => +v.toFixed(3)))).toEqual([[0, 0], [15, 0], [30, 0], [30, 15], [30, 30]]); expect(l.map(q => Math.round(q.a * 180 / Math.PI))).toEqual([0, 0, 90, 90, 90]); });
  it('kapalı yolda ilk ve son üst üste gelmez', () => { const y = yolBul({ sekiller: [daire(20)] }), l = yolBol(y.n, y.kapali, 4); expect(l.map(q => q.p.map(v => Math.round(v) || 0))).toEqual([[20, 0], [0, 20], [-20, 0], [0, -20]]); expect(yolBul({ sekiller: [] })).toBe(null); });
});
it('yumuşak geçiş dar kesitin iki yanında ters dönmez', () => { const m = tek(esk([kare(100), kare(4, 120), kare(4, 140), kare(100, 240)], { mod: 'gecis', h: 30, yum: true })); saglam(m); expect(m.slice(15).area()).toBeCloseTo(16, 1); for (let z = 1; z < 30; z += 2) expect(m.slice(z).area()).toBeGreaterThan(15.9); });
