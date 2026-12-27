import { describe, it, expect, beforeAll } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
let K;
beforeAll(async () => {
  const w = await Module();
  w.setup();
  K = createKernel(w);
});
const single = d => {
  const r = K.build([{ id: 1, ...d }]).result[0];
  if (r.fail) throw new Error(r.fail);
  return r.m;
};
const oldOne = (shapes, p) => ({ type: 'sketch', sketch: { shapes }, p }),
  square = (a, x = 0, y = 0, extra) => ({
    type: 'rect',
    a: [x - a / 2, y - a / 2],
    b: [x + a / 2, y + a / 2],
    ...extra,
  }),
  circle = (r, x = 0, y = 0, extra) => ({ type: 'circle', m: [x, y], r, ...extra }),
  line = (n, isOpen = true) => ({ type: 'polygon', n, isOpen });
const sound = (m, kindName = 0) => {
  expect(m.genus()).toBe(kindName);
  const l = m.decompose();
  expect(l.length).toBe(1);
  l.forEach(q => q.delete());
};
describe('geçiş', () => {
  it('iki kare arası kesik piramit', () => {
    const m = single(oldOne([square(40), square(20)], { module: 'loft', h: 30 }));
    sound(m);
    expect(m.volume()).toBeCloseTo((30 / 3) * (1600 + 400 + 800), 0);
    expect(m.slice(15).area()).toBeCloseTo(900, 1);
  });
  it('kareden daireye burulmadan geçer', () => {
    const m = single(oldOne([square(40), circle(12, 70, 0)], { module: 'loft', h: 30 })),
      o = K.size(m);
    sound(m);
    expect(o.box.min[0]).toBeCloseTo(-20, 2);
    expect(o.box.max[0]).toBeCloseTo(20, 2);
    expect(m.slice(29.999).area()).toBeCloseTo(Math.PI * 144, -1);
    const b = m.slice(15).bounds();
    expect(b.max[0]).toBeCloseTo(16, 0);
    expect(b.max[1]).toBeCloseTo(b.max[0], 1);
  });
  it('çizildiği yerde bırakınca eğik durur', () => {
    const m = single(oldOne([square(20), square(20, 15)], { module: 'loft', h: 30, average: false }));
    sound(m);
    expect(m.volume()).toBeCloseTo(12000, 0);
    expect(K.size(m).box.max[0]).toBeCloseTo(25, 3);
  });
  it('üç kesit, yumuşak duvar kesitlerden geçer', () => {
    const m = single(oldOne([circle(20), circle(8), circle(16)], { module: 'loft', h: 60, smooth: true }));
    sound(m);
    expect(Math.sqrt(m.slice(30).area() / Math.PI)).toBeCloseTo(8, 1);
    expect(Math.sqrt(m.slice(1).area() / Math.PI)).toBeGreaterThan(19.8);
  });
  it('boşluk da geçer', () => {
    const m = single(
      oldOne([square(40), circle(15, 60), square(34, 0, 0, { hole: true }), circle(12, 60, 0, { hole: true })], {
        module: 'loft',
        h: 30,
      }),
    );
    sound(m, 1);
    const d = single(oldOne([square(40), square(20), circle(4, 0, 0, { hole: true })], { module: 'loft', h: 30 }));
    sound(d, 1);
    expect(d.volume()).toBeCloseTo(28000 - Math.PI * 16 * 30, -2);
  });
  it('çizim yönü ve köşe sayısı fark etmez', () => {
    const m = single(
      oldOne(
        [
          line(
            [
              [0, 0],
              [0, 30],
              [30, 0],
            ],
            false,
          ),
          { type: 'regular', m: [0, 0], r: 10, k: 7, angle: 13 },
        ],
        { module: 'loft', h: 25 },
      ),
    );
    sound(m);
  });
  it('tek şekilde ne yapılacağını söyler', () =>
    expect(() => single(oldOne([square(10)], { module: 'loft' }))).toThrow(/iki kapalı/));
});
describe('süpürme', () => {
  it('düz yolda dikdörtgen çubuk', () => {
    const m = single(
        oldOne(
          [
            line([
              [0, 0],
              [50, 0],
            ]),
            { type: 'rect', a: [100, 100], b: [110, 104] },
          ],
          { module: 'sweep' },
        ),
      ),
      o = K.size(m);
    sound(m);
    expect(o.volumeOf).toBeCloseTo(50 * 40, 1);
    expect(o.dimension.map(v => +v.toFixed(3))).toEqual([50, 10, 4]);
    expect(o.box.min[2]).toBeCloseTo(0, 4);
  });
  it('köşeli yolda gönye birleşir, hacim eksen boyu kadardır', () => {
    const m = single(
      oldOne(
        [
          line([
            [0, 0],
            [50, 0],
            [50, 40],
          ]),
          square(6, 80, 0),
        ],
        { module: 'sweep' },
      ),
    );
    sound(m);
    expect(m.volume()).toBeCloseTo(90 * 36, 0);
  });
  it('yayda döner, yönü korur', () => {
    const m = single(
      oldOne(
        [
          line([
            [0, 0],
            [40, 0, 0.41421356],
            [60, 20],
            [60, 50],
          ]),
          line(
            [
              [100, 0],
              [110, 0],
              [110, 3],
              [103, 3],
              [103, 10],
              [100, 10],
            ],
            false,
          ),
        ],
        { module: 'sweep' },
      ),
    );
    sound(m);
    expect(m.volume()).toBeGreaterThan(0);
    expect(K.size(m).dimension[2]).toBeCloseTo(10, 3);
  });
  it('delikli kesit boru olur', () => {
    const m = single(
      oldOne(
        [
          line([
            [0, 0],
            [50, 0],
            [70, 30],
          ]),
          circle(5, 90, 0),
          circle(3, 90, 0, { hole: true }),
        ],
        { module: 'sweep' },
      ),
    );
    sound(m, 1);
  });
  it('kapalı yolda çerçeve', () => {
    const m = single(oldOne([square(100), square(8, 100, 0)], { module: 'sweep' }));
    sound(m, 1);
    expect(m.volume()).toBeCloseTo(400 * 64, 0);
  });
  it('kendini kesen yol tek gövde', () => {
    const m = single(
      oldOne(
        [
          line([
            [0, 0],
            [60, 0],
            [60, 40],
            [30, 40],
            [30, -30],
          ]),
          square(6, 100, 0),
        ],
        { module: 'sweep' },
      ),
    );
    const l = m.decompose();
    expect(l.length).toBe(1);
    l.forEach(q => q.delete());
    expect(m.volume()).toBeCloseTo((60 + 40 + 30 + 70) * 36 - 6 * 6 * 6, 0);
  });
  it('ucu yükselen yol', () => {
    const m = single(
      oldOne(
        [
          line([
            [0, 0],
            [50, 0],
            [50, 50],
          ]),
          square(6, 100, 0),
        ],
        { module: 'sweep', elevation: 20 },
      ),
    );
    sound(m);
    expect(K.size(m).dimension[2]).toBeCloseTo(26, 3);
  });
  it('dar dönüşte bozuk katı yerine hata verir', () => {
    expect(() =>
      single(
        oldOne(
          [
            line([
              [0, 0],
              [20, 0, 1],
              [20, 4],
              [0, 4],
            ]),
            square(10, 60, 0),
          ],
          { module: 'sweep' },
        ),
      ),
    ).toThrow(/dar|keskin/);
    expect(() =>
      single(
        oldOne(
          [
            line([
              [0, 0],
              [9, 0],
            ]),
          ],
          { module: 'sweep' },
        ),
      ),
    ).toThrow(/yol/);
  });
});
import { findPath, splitPath } from '../src/sketch/path.js';
describe('yol boyunca dizme', () => {
  it('açık yolda iki ucu da kullanır, yönü verir', () => {
    const y = findPath({
        shapes: [
          square(10),
          line([
            [0, 0],
            [30, 0],
            [30, 30],
          ]),
        ],
      }),
      l = splitPath(y.n, y.closed, 5);
    expect(l.map(q => q.p.map(v => +v.toFixed(3)))).toEqual([
      [0, 0],
      [15, 0],
      [30, 0],
      [30, 15],
      [30, 30],
    ]);
    expect(l.map(q => Math.round((q.a * 180) / Math.PI))).toEqual([0, 0, 90, 90, 90]);
  });
  it('kapalı yolda ilk ve son üst üste gelmez', () => {
    const y = findPath({ shapes: [circle(20)] }),
      l = splitPath(y.n, y.closed, 4);
    expect(l.map(q => q.p.map(v => Math.round(v) || 0))).toEqual([
      [20, 0],
      [0, 20],
      [-20, 0],
      [0, -20],
    ]);
    expect(findPath({ shapes: [] })).toBe(null);
  });
});
it('yumuşak geçiş dar kesitin iki yanında ters dönmez', () => {
  const m = single(
    oldOne([square(100), square(4, 120), square(4, 140), square(100, 240)], { module: 'loft', h: 30, smooth: true }),
  );
  sound(m);
  expect(m.slice(15).area()).toBeCloseTo(16, 1);
  for (let z = 1; z < 30; z += 2) expect(m.slice(z).area()).toBeGreaterThan(15.9);
});
