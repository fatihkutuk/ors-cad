import { describe, it, expect } from 'vitest';
import { contact as verticalContact, nearest, rotateVector, weldMesh } from '../src/viewport/snapping.js';
const box = (x0, y0, z0, x1, y1, z1) => {
  const v = [];
  for (const z of [z0, z1]) v.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z);
  return {
    v,
    u: [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7],
  };
};
const unite = (...l) => {
    const v = [],
      u = [];
    for (const a of l) {
      const n = v.length / 3;
      v.push(...a.v);
      u.push(...a.u.map(i => i + n));
    }
    return { v, u };
  },
  take = (l, kind) => l.filter(q => q.kind === kind).map(q => +q.f.toFixed(3));
describe('dikey yapışma', () => {
  it('üstteki kutu alttakine oturur', () =>
    expect(take(verticalContact(box(0, 0, 25, 10, 10, 35), box(-5, -5, 0, 20, 20, 15)), 'top')).toEqual([-10]));
  it('çapraz duran çubuklar da değer', () =>
    expect(take(verticalContact(box(-30, -2, 20, 30, 2, 24), box(-2, -30, 0, 2, 30, 7)), 'top')).toEqual([-13]));
  it('yan yana duranda temas yok', () =>
    expect(verticalContact(box(0, 0, 0, 10, 10, 10), box(10, 0, 0, 20, 10, 10))).toEqual([]));
  it('dolap: hem raf hem üst yüz hem raf altı', () => {
    const d = unite(box(0, 0, 0, 40, 40, 2), box(0, 0, 30, 40, 40, 33)),
      l = verticalContact(box(10, 10, 8, 20, 20, 18), d);
    expect(take(l, 'top')).toEqual([-6, 25]);
    expect(take(l, 'bottom')).toContain(12);
  });
  it('L parçada boşluğa değil basamağa oturur', () => {
    const d = unite(box(0, 0, 0, 40, 20, 5), box(0, 0, 5, 10, 20, 30));
    expect(take(verticalContact(box(20, 5, 12, 30, 15, 20), d), 'top')).toEqual([-7]);
  });
  it('yanlarda da gerçek yüze yapışır, kaymış hâlde de', () => {
    const A = box(0, 0, 0, 10, 10, 10),
      B = unite(box(30, 0, 0, 40, 10, 3), box(50, 0, 3, 60, 10, 20)),
      x = l => take(l, 'bottom');
    expect(x(verticalContact(rotateVector(A, 0), rotateVector(B, 0)))).toContain(20);
    expect(x(verticalContact(rotateVector(A, 0), rotateVector(B, 0), [0, 5, 15]))).toEqual([25]);
    expect(take(verticalContact(rotateVector(A, 1), rotateVector(box(0, -30, 0, 10, -20, 10), 1)), 'top')).toEqual([
      -20,
    ]);
  });
  it('çok parça tek ağ olur', () => {
    const a = weldMesh([box(0, 0, 0, 1, 1, 1), box(5, 0, 0, 6, 1, 1)]);
    expect([a.v.length, a.u.length, Math.max(...a.u)]).toEqual([48, 72, 15]);
  });
  it('en yakın aday sınır içinde', () => {
    const l = [{ f: -10 }, { f: 4 }];
    expect(nearest(l, 3, 2).f).toBe(4);
    expect(nearest(l, 0, 2)).toBe(null);
  });
});
it('raflı dolapta ara rafa biraz gömülmüşken de ara raf bulunur', () => {
  const d = unite(box(0, 0, 0, 40, 40, 2), box(0, 0, 30, 40, 40, 32), box(0, 0, 60, 40, 40, 62));
  expect(nearest(verticalContact(box(10, 10, 31, 20, 20, 41), d, [0, 0, 0], 3), 0, 3).f).toBe(1);
});
