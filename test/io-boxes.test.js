// Giriş çıkış kutusu ve bağlantı parçaları: paneller kızağa girer, kart ayağa oturur, soketler deliğinden geçer, hazır seçimler üretilebilir
import { describe, it, expect } from 'vitest';
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { ACK, CARRIER_BOARDS } from '../src/parts/io.js';
import { ENCLOSURES } from '../src/parts/enclosures.js';
import { PARTS, PRESETS, solve } from '../src/parts/index.js';
import { overhangs } from '../src/printing/overhangs.js';
import { lookup } from '../src/ui/search.js';
const wasm = await Module();
wasm.setup();
const K = createKernel(wasm),
  M = wasm.Manifold;
const make = (type, p = {}) => K.single({ type, p, position: [0, 0, 0], rotation: [0, 0, 0] }, []).m,
  shared = (a, b) => Math.max(0, a.intersect(b).volume()),
  box = (x, y, z, X, Y, Z) => M.cube([X, Y, Z], true).translate([x, y, z + Z / 2]);
// Basım düzenindeki dört parçayı yerine takar
function plugIn(p = {}) {
  const l = make('ioBox', p)
      .decompose()
      .map(m => ({ m, b: m.boundingBox() })),
    len = q => q.b.max[2],
    H = Math.max(...l.map(len)),
    g = l.find(q => len(q) === H),
    pan = l.filter(q => Math.abs(len(q) - 2.4) < 0.01).sort((a, b) => a.b.min[1] - b.b.min[1]),
    kp = l.find(q => q !== g && !pan.includes(q));
  expect(l.length).toBe(4);
  const D = g.b.max[1] - g.b.min[1],
    y = (g.b.min[1] + g.b.max[1]) / 2,
    body = g.m.translate([0, -y, 0]),
    lid = kp.m
      .translate([0, -(kp.b.min[1] + kp.b.max[1]) / 2, 0])
      .rotate([0, 180, 0])
      .translate([0, 0, H + 2.4]),
    wall = p.wall ?? 3,
    tb = Math.max(wall, 2.8);
  const upright = (q, s) => {
    const c = [0, 1].map(i => (q.b.min[i] + q.b.max[i]) / 2),
      h = q.b.max[0] - q.b.min[0];
    return q.m
      .translate([-c[0], -c[1], 0])
      .rotate([0, 0, -90])
      .rotate([90, 0, 0])
      .translate([0, s * (D / 2 - 2 - 1.4) + 1.2, tb - 1.4 + 0.1 + h / 2]);
  };
  return { body, lid, front: upright(pan[0], -1), rear: upright(pan[1], 1), H, D, tb };
}
describe('giriş çıkış kutusu', () => {
  for (const [name, p] of [
    ['varsayılan', {}],
    ['kalın duvar', { wall: 5, z: 30 }],
    ['küçük', { x: 60, y: 45, z: 30, front1: 'usbc', rear1: 'pg7', rear1Count: 1 }],
    ...Object.entries(PRESETS)
      .filter(([, h]) => h.type === 'ioBox')
      .map(([, h]) => [h.name, h.p]),
  ])
    it(`${name}: paneller ve kapak yerine oturur`, () => {
      const t = plugIn(p);
      for (const m of [t.front, t.rear]) {
        expect(shared(t.body, m)).toBeLessThan(0.5);
        expect(shared(t.lid, m)).toBeLessThan(0.5);
        expect(shared(t.body, m.translate([0, 1.5, 0])), 'panel öne arkaya kaçmaz').toBeGreaterThan(5);
        expect(shared(t.body, m.translate([0, 0, -0.4])), 'panel tabana oturur').toBeGreaterThan(5);
      }
      expect(shared(t.body, t.lid)).toBeLessThan(0.5);
    });
  for (const no of Object.keys(CARRIER_BOARDS))
    it(`${CARRIER_BOARDS[no].name} ayaklara oturur, vidası geçer`, () => {
      const T = CARRIER_BOARDS[no],
        t = plugIn({ x: 125, y: 110, z: 40, board: no }),
        z = t.tb + 5;
      expect(shared(t.body, box(0, 0, z, ...T.b, 20))).toBeLessThan(0.5);
      expect(shared(t.body, box(0, 0, z - 0.5, ...T.b, 20))).toBeGreaterThan(8);
      for (const [x, y] of T.m)
        expect(
          shared(t.body, M.cylinder(4, T.v / 2 - 0.35, T.v / 2 - 0.35, 24).translate([x, y, z - 3.5])),
        ).toBeLessThan(0.1);
    });
  it('sığmayan açıklık ve kart açıkça söylenir', () => {
    expect(() => make('ioBox', { front1: 'iec', front1Count: 3 })).toThrow(/sığmıyor/);
    expect(() => make('ioBox', { z: 20, front1: 'pg11' })).toThrow(/yüksekliğe sığmıyor/);
    expect(() => make('ioBox', { x: 60, board: 'mega' })).toThrow(/iç en en az/);
  });
  it('her bağlantı deliği plakayı boydan boya deler', () => {
    const empty = make('ioPlate', { x: 80, y: 50, t1: 'yok', t2: 'yok', v: 0 }).volume();
    for (const [t, q] of Object.entries(ACK)) {
      const m = make('ioPlate', { x: 80, y: 50, t1: t, n1: 1, t2: 'yok', v: 0 });
      expect(m.genus(), t).toBe(1 + (q[3]?.length || 0));
      expect(empty - m.volume(), t).toBeGreaterThan(typeof q[1] === 'number' ? Math.PI * (q[1] / 2) ** 2 * 2.9 : 50);
    }
  });
  it('tapa her yuvarlak deliğe girer, tırnağı tutar', () => {
    for (const [t, q] of Object.entries(ACK))
      if (q[1] >= 8) {
        const m = make('blindPlug', { t }),
          p = M.cube([80, 80, 2.4], true)
            .translate([0, 0, 1.8 + 1.2])
            .subtract(M.cylinder(9, q[1] / 2 + 0.15, q[1] / 2 + 0.15, 96));
        expect(shared(m, p), t).toBeLessThan(0.3);
        expect(shared(m, p.translate([0, 0, 0.6])), t).toBeGreaterThan(0.3);
      }
  });
  it('tapa boşluğu artırılmış delikte de tutar; ray deliği kart ayağından kaçar', () => {
    for (const q of [{ x: 100, dx: 53, dy: 18, board: 'custom', link: 'ray' }, PRESETS['io:uno'].p]) {
      const { body, tb } = plugIn(q),
        hole = [...Array(120)]
          .map((_, i) => i - 60)
          .filter(x => [-9, 9].every(y => shared(body, M.cylinder(45, 2, 2, 24).translate([x, y, 0])) < 0.1));
      expect(hole.some(x => x < 0) && hole.some(x => x > 0), JSON.stringify(q)).toBe(true);
    }
    const m = make('blindPlug', { dp: 1 }),
      p = M.cube([80, 80, 2.4], true)
        .translate([0, 0, 3])
        .subtract(M.cylinder(9, 8.1, 8.1, 96));
    expect(shared(m, p)).toBeLessThan(0.3);
    expect(shared(m, p.translate([0, 0, 0.6]))).toBeGreaterThan(0.3);
  });
  it('klemens yuvasına klemens girer', () => {
    for (const [t, w] of [
      ['2', 13.1],
      ['3', 18.7],
      ['5', 29.9],
    ]) {
      const m = make('leverTerminalPocket', { t, n: 1 });
      expect(shared(m, box(0, 0, 2, w, 18.6, 8.3))).toBeLessThan(0.3);
    }
  });
});
describe('hazır seçimler', () => {
  it('hepsi üretilir, adı tek, desteksiz basılır, 220 mm tablaya sığar', () => {
    const name = [...Object.values(PARTS), ...Object.values(PRESETS)].map(q => q.name);
    expect(new Set(name).size).toBe(name.length);
    for (const t of Object.keys(PRESETS)) {
      const [type, e] = solve(t),
        m = make(type, e.p),
        b = K.size(m).dimension;
      for (const a of Object.keys(e.p)) expect(PARTS[type].fields, `${t} ${a}`).toHaveProperty(a);
      expect(Math.max(b[0], b[1]), t).toBeLessThan(220);
      expect(overhangs(K.mesh(m)).length, t).toBe(0);
    }
  });
  it('kart adıyla aranınca o kartın kutusu en üstte çıkar', () => {
    const q = s => lookup(s, { parts: PARTS, ready: PRESETS })[0]?.id;
    expect(q('arduino uno')).toMatch(/uno/);
    expect(q('esp32-s3')).toBe('enclosure:esp32s3');
    expect(q('raspberry pi 5')).toBe('enclosure:pi5');
    expect(q('röle kutusu')).toMatch(/^io:role/);
    expect(q('m5 somun')).toBe('nut');
    expect(q('40x30x20 kutu')).toBe('box');
  });
  it('deliksiz kartın altında basamak, ucunda dayama var', () => {
    for (const empty of [1, 5])
      for (const [no, C] of Object.entries(ENCLOSURES))
        if (!C.d.length) {
          const g = make('enclosure', { board: no, g: empty })
              .decompose()
              .sort((a, b) => a.boundingBox().min[1] - b.boundingBox().min[1])[0],
            b = g.boundingBox(),
            y = (b.min[1] + b.max[1]) / 2,
            X = C.b[0],
            L = X - (C.extra || 0),
            board = box(-X / 2 + L / 2, y, 7, L, C.b[1], 1.6);
          expect(shared(g, board), no).toBeLessThan(0.5);
          expect(shared(g, board.translate([0, 0, -0.6])), no).toBeGreaterThan(1);
          expect(shared(g, board.translate([0.8, 0, 0])), no).toBeGreaterThan(1);
          expect(shared(g, board.translate([-1.2, 0, 0])), no).toBeGreaterThan(0.3);
        }
  });
});
