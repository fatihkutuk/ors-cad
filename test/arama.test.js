import { describe, expect, it } from 'vitest';
import { ayikla, bul, sade } from '../src/arama.js';
import { PARCALAR } from '../src/kitaplik/index.js';
const araclar = [{ id: 'yuvarla', ad: 'Kenar yuvarla', ara: 'radyus köşe', olcu: true }, { id: 'pah', ad: 'Pah kır', ara: 'köşe kes', olcu: true }], konular = [{ id: 'kayit', ad: 'Kayıt ve gizlilik', ara: 'yedek' }], ne = m => bul(m, { araclar, parcalar: PARCALAR, konular });
describe('arama', () => {
  it('Türkçe harfleri sadeleştirir', () => { expect(sade('DİŞLİ Çark Iğ')).toBe('disli cark ig'); });
  it('ölçüyü sözcükten ayırır', () => { expect(ayikla('40x30x20 kutu')).toMatchObject({ sayi: [40, 30, 20], kelime: ['kutu'] }); expect(ayikla('2,5 mm yuvarla')).toMatchObject({ sayi: [2.5], kelime: ['yuvarla'] }); expect(ayikla('m5 somun')).toMatchObject({ metrik: 5, sayi: [], kelime: ['somun'] }); });
  it('ölçüyü araca taşır', () => { expect(ne('5 mm yuvarla')[0]).toMatchObject({ tip: 'arac', id: 'yuvarla', deger: 5 }); });
  it('ölçüyü parçanın alanlarına yazar', () => { const k = ne('40x30x20 kutu').find(x => x.id === 'kutu'), b = PARCALAR.kutu.boy; expect(b.map(a => k.p[a])).toEqual([40, 30, 20]); });
  it('metrik somunu bulur', () => { const s = ne('m5 somun')[0]; expect(s.tip).toBe('parca'); expect(String(s.p.m)).toBe('5'); });
  it('kılavuz konusunu bulur, anlamsız metinde boş döner', () => { expect(ne('yedek').some(x => x.id === 'kayit')).toBe(true); expect(ne('qwxzqwxz')).toEqual([]); expect(ne('   ')).toEqual([]); });
});
