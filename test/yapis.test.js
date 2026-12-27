import { describe, it, expect } from 'vitest';
import { temas as dikeyTemas, enYakin, cevir, agBirles } from '../src/yapis.js';
const kutu = (x0, y0, z0, x1, y1, z1) => { const v = []; for (const z of [z0, z1]) v.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z); return { v, u: [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7] }; };
const birles = (...l) => { const v = [], u = []; for (const a of l) { const n = v.length / 3; v.push(...a.v); u.push(...a.u.map(i => i + n)); } return { v, u }; }, al = (l, tip) => l.filter(q => q.tip === tip).map(q => +q.f.toFixed(3));
describe('dikey yapışma', () => {
  it('üstteki kutu alttakine oturur', () => expect(al(dikeyTemas(kutu(0, 0, 25, 10, 10, 35), kutu(-5, -5, 0, 20, 20, 15)), 'ust')).toEqual([-10]));
  it('çapraz duran çubuklar da değer', () => expect(al(dikeyTemas(kutu(-30, -2, 20, 30, 2, 24), kutu(-2, -30, 0, 2, 30, 7)), 'ust')).toEqual([-13]));
  it('yan yana duranda temas yok', () => expect(dikeyTemas(kutu(0, 0, 0, 10, 10, 10), kutu(10, 0, 0, 20, 10, 10))).toEqual([]));
  it('dolap: hem raf hem üst yüz hem raf altı', () => { const d = birles(kutu(0, 0, 0, 40, 40, 2), kutu(0, 0, 30, 40, 40, 33)), l = dikeyTemas(kutu(10, 10, 8, 20, 20, 18), d); expect(al(l, 'ust')).toEqual([-6, 25]); expect(al(l, 'alt')).toContain(12); });
  it('L parçada boşluğa değil basamağa oturur', () => { const d = birles(kutu(0, 0, 0, 40, 20, 5), kutu(0, 0, 5, 10, 20, 30)); expect(al(dikeyTemas(kutu(20, 5, 12, 30, 15, 20), d), 'ust')).toEqual([-7]); });
  it('yanlarda da gerçek yüze yapışır, kaymış hâlde de', () => { const A = kutu(0, 0, 0, 10, 10, 10), B = birles(kutu(30, 0, 0, 40, 10, 3), kutu(50, 0, 3, 60, 10, 20)), x = l => al(l, 'alt'); expect(x(dikeyTemas(cevir(A, 0), cevir(B, 0)))).toContain(20); expect(x(dikeyTemas(cevir(A, 0), cevir(B, 0), [0, 5, 15]))).toEqual([25]); expect(al(dikeyTemas(cevir(A, 1), cevir(kutu(0, -30, 0, 10, -20, 10), 1)), 'ust')).toEqual([-20]); });
  it('çok parça tek ağ olur', () => { const a = agBirles([kutu(0, 0, 0, 1, 1, 1), kutu(5, 0, 0, 6, 1, 1)]); expect([a.v.length, a.u.length, Math.max(...a.u)]).toEqual([48, 72, 15]); });
  it('en yakın aday sınır içinde', () => { const l = [{ f: -10 }, { f: 4 }]; expect(enYakin(l, 3, 2).f).toBe(4); expect(enYakin(l, 0, 2)).toBe(null); });
});
it('raflı dolapta ara rafa biraz gömülmüşken de ara raf bulunur', () => { const d = birles(kutu(0, 0, 0, 40, 40, 2), kutu(0, 0, 30, 40, 40, 32), kutu(0, 0, 60, 40, 40, 62)); expect(enYakin(dikeyTemas(kutu(10, 10, 31, 20, 20, 41), d, [0, 0, 0], 3), 0, 3).f).toBe(1); });
