import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import Module from 'manifold-3d';
import { cekirdekKur } from '../src/cekirdek.js';
import { PARCALAR } from '../src/kitaplik/index.js';
import { tipleriYukle } from '../src/yazi.js';
import { cikintilar, enIyiDurus, durusAday } from '../src/cikinti.js';
import { LISTE, yaziciOku, yaziciSakla, yaziciAra, gecerliOlcu, olcuYaz } from '../src/yazicilar.js';

let K, w; beforeAll(async () => { w = await Module(); w.setup(); K = cekirdekKur(w); await tipleriYukle(async a => { const b = readFileSync(`public/yazi/${a}.ttf`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); }); });
const parca = (t, p = {}) => K.tek({ tur: t, p, kon: [0, 0, 0], don: [0, 0, 0] }, []).m, alan = m => cikintilar(K.ag(m)).reduce((t, c) => t + c.alan, 0), kutu = (x, y, z, k) => w.Manifold.cube([x, y, z]).translate(k);

describe('desteksiz çıkıntı', () => {
  it('masa gibi taşan yüzü ve yerini bulur', () => {
    const c = cikintilar(K.ag(kutu(10, 10, 20, [0, 0, 0]).add(kutu(40, 10, 5, [0, 0, 20]))));
    expect(c).toHaveLength(1); expect(c[0].alan).toBeCloseTo(300, 0); expect(c[0].kutu.min).toEqual([10, 0, 20]); expect(c[0].kutu.max).toEqual([40, 10, 20]);
  });
  it('kısa köprüyü saymaz, uzununu sayar', () => {
    const kopru = b => alan(kutu(5, 10, 20, [-5, 0, 0]).add(kutu(5, 10, 20, [b, 0, 0])).add(kutu(b + 10, 10, 5, [-5, 0, 20])));
    expect(kopru(9)).toBe(0); expect(kopru(12)).toBeCloseTo(120, 0);
  });
  it('tek ucu boştaki kısa çıkma köprü değildir', () => { expect(alan(kutu(10, 10, 20, [0, 0, 0]).add(kutu(18, 10, 5, [0, 0, 20])))).toBeCloseTo(80, 0); });
  it('ayrı yerleri ayrı verir', () => { expect(cikintilar(K.ag(kutu(10, 10, 20, [0, 0, 0]).add(kutu(50, 10, 5, [-20, 0, 20]))))).toHaveLength(2); });
  it('45 derece eğim ve vida dişi destek istemez', () => { expect(alan(w.Manifold.cylinder(10, 5, 14.9, 64))).toBe(0); expect(alan(parca('civata'))).toBe(0); expect(alan(parca('somun'))).toBe(0); });
  // Biçimi ya da işi gereği altı boş kalanlar. Yeni parça buraya düşüyorsa önce tasarımına bak.
  const DOGAL = ['dirsek', 'te', 'yay', 'kulp', 'koprutest', 'cikintitest', 'simit', 'kelepce', 'kure', 'yatak', 'kapsul', 'mentese'];
  // metal: satın alınan vida ve somunlar, basılmaz
  it('hazır parçalar desteksiz basılır', () => {
    const l = Object.entries(PARCALAR).filter(([t, P]) => !P.delik && !P.metal && !DOGAL.includes(t)).map(([t]) => [t, Math.round(alan(parca(t)))]).filter(([, a]) => a); expect(l).toEqual([]);
  });
  it('kulpu yan yatırır, uygun duranı ellemez', () => {
    const m = parca('kulp'), s = enIyiDurus(K.ag(m), durusAday(K.ag(m.hull()))); expect(s.once).toBeGreaterThan(500); expect(s.sonra).toBe(0); expect(Math.abs(s.n[1])).toBeCloseTo(1, 3);
    const k = parca('kutu'); expect(enIyiDurus(K.ag(k), durusAday(K.ag(k.hull())))).toBeNull();
  });
});

describe('yazıcı listesi', () => {
  it('adlar tek, ölçüler geçerli', () => { expect(new Set(LISTE.map(y => y.ad)).size).toBe(LISTE.length); for (const y of LISTE) expect(gecerliOlcu(y.o), y.ad).toBe(true); });
  it('eski tercihi, listedekini ve özel ölçüyü okur', () => {
    expect(yaziciOku('256x256x256').ad).toBe('Bambu Lab A1'); expect(yaziciOku(null).o).toEqual([220, 220, 250]); expect(yaziciOku('{bozuk').ad).toBe('Creality Ender-3');
    for (const y of [LISTE.at(-1), LISTE.find(y => y.yuvarlak), { ad: 'Özel ölçü', ozel: true, o: [90, 80.5, 100], yuvarlak: false }]) expect(yaziciOku(yaziciSakla(y))).toEqual(y);
  });
  it('ad ve ölçüyle arar', () => { expect(yaziciAra('ender 3 v3 ke')[0].ad).toBe('Creality Ender-3 V3 KE'); expect(yaziciAra('350x350').length).toBeGreaterThan(2); expect(yaziciAra('yok böyle')).toEqual([]); expect(olcuYaz(yaziciOku('FLSun S1'))).toBe('Ø320 × 430'); });
});
