// Aynı işler iki çekirdekte: süre, hacim, üçgen, STEP. Bkz. OKU.md
let t0 = performance.now();
const w = await (await import('manifold-3d')).default();
w.setup();
const tM = performance.now() - t0;
t0 = performance.now();
const { OcctKernel } = await import('occt-wasm');
const O = await OcctKernel.init();
const tO = performance.now() - t0;
console.log('acilis ms  manifold', tM.toFixed(0), ' occt', tO.toFixed(0));
const { createKernel } = await import('../../src/kernel/manifold.js');
const V = (x, y, z) => ({ x, y, z }),
  Z = { point: V(0, 0, 0), direction: V(0, 0, 1) };
const kutuO = (x, y, z, z0 = 0) => O.translate(O.makeBox(x, y, z), -x / 2, -y / 2, z0),
  silO = (d, h, x = 0, y = 0, z = 0) => O.translate(O.makeCylinder(d / 2, h), x, y, z);
const tekO = s => {
  const l = O.getSubShapes(s, 'solid');
  return l.length === 1 ? l[0] : s;
};
// noktaya en yakın kenar (örneklenmiş)
const kenarO = (s, p) => {
  let wide = 1e9,
    r;
  for (const e of O.getSubShapes(s, 'edge')) {
    const q = O.curveParameters(e),
      a = q.first ?? q[0],
      b = q.last ?? q[1];
    for (let i = 0; i <= 64; i++) {
      const c = O.curvePointAtParam(e, a + ((b - a) * i) / 64),
        d = Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]);
      if (d < wide - 1e-9) {
        wide = d;
        r = e;
      }
    }
  }
  return r;
};
const box = (x, y, z, extra = {}) => ({ type: 'box', p: { x, y, z, r: 0 }, ...extra }),
  erase = (d, z, extra = {}) => ({ type: 'cylinder', p: { d, z }, ...extra }),
  group = (c, features) => ({ type: 'group', children: c, features });
const yv = (r, ...k) => [{ t: 'fillet', r, k }],
  ratio = (a, b, p) => p.map((v, i) => (v - a[i]) / (b[i] - a[i]));
const hepsi12 = [
  [0.5, 0, 1],
  [1, 0.5, 1],
  [0.5, 1, 1],
  [0, 0.5, 1],
  [0.5, 0, 0],
  [1, 0.5, 0],
  [0.5, 1, 0],
  [0, 0.5, 0],
  [0, 0, 0.5],
  [1, 0, 0.5],
  [1, 1, 0.5],
  [0, 1, 0.5],
];
const D = { operation: 'hole' };
const sheet = n =>
  Array.from({ length: n * n }, (_, i) => [((i % n) - (n - 1) / 2) * 9, (Math.floor(i / n) - (n - 1) / 2) * 9]);
const is = {
  'kutu, 12 kenar r3': [
    () => box(40, 30, 20, { features: yv(3, ...hepsi12) }),
    () => {
      const b = kutuO(40, 30, 20);
      return O.fillet(b, O.getSubShapes(b, 'edge'), 3);
    },
  ],
  'levha+silindir dip r3': [
    () => group([box(40, 40, 5), erase(20, 20)], yv(3, ratio([-20, -20, 0], [20, 20, 20], [10, 0, 5]))),
    () => {
      const b = tekO(O.fuse(kutuO(40, 40, 5), silO(20, 20)));
      return O.fillet(b, [kenarO(b, [0, -10, 5])], 3);
    },
  ],
  'capraz silindir r2': [
    () =>
      group(
        [erase(24, 40), erase(16, 30, { rotation: [0, 90, 0], position: [0, 0, 20] })],
        yv(2, ratio([-12, -12, 0], [30, 12, 40], [Math.sqrt(144 - 64), 8, 20])),
      ),
    () => {
      const c = O.translate(
          O.rotate(O.makeCylinder(8, 30), { point: V(0, 0, 0), direction: V(0, 1, 0) }, Math.PI / 2),
          0,
          0,
          20,
        ),
        b = tekO(O.fuse(silO(24, 40), c));
      return O.fillet(b, [kenarO(b, [Math.sqrt(144 - 64), 8, 20])], 2);
    },
  ],
  'delik agzi r2': [
    () =>
      group(
        [box(40, 40, 10), erase(12, 30, { ...D, position: [0, 0, -5] })],
        yv(2, ratio([-20, -20, 0], [20, 20, 10], [6, 0, 10])),
      ),
    () => {
      const b = tekO(O.cut(kutuO(40, 40, 10), silO(12, 30, 0, 0, -5)));
      return O.fillet(b, [kenarO(b, [0, -6, 10])], 2);
    },
  ],
  'silindire capraz delik r1': [
    () =>
      group(
        [erase(30, 40), erase(12, 60, { ...D, rotation: [0, 90, 0], position: [-30, 0, 20] })],
        yv(1, ratio([-15, -15, 0], [15, 15, 40], [Math.sqrt(225 - 36), 6, 20])),
      ),
    () => {
      const c = O.translate(
          O.rotate(O.makeCylinder(6, 60), { point: V(0, 0, 0), direction: V(0, 1, 0) }, Math.PI / 2),
          -30,
          0,
          20,
        ),
        b = tekO(O.cut(silO(30, 40), c));
      return O.fillet(b, [kenarO(b, [Math.sqrt(225 - 36), 6, 20])], 1);
    },
  ],
  'sigmayan r (10luk kup r6)': [
    () => box(10, 10, 10, { features: yv(6, ...hepsi12) }),
    () => {
      const b = kutuO(10, 10, 10);
      return O.fillet(b, O.getSubShapes(b, 'edge'), 6);
    },
  ],
  'levha 100 delik': [
    () => group([box(100, 100, 5), ...sheet(10).map(([x, y]) => erase(5, 9, { ...D, position: [x, y, -2] }))]),
    () =>
      O.cutAll(
        kutuO(100, 100, 5),
        sheet(10).map(([x, y]) => silO(5, 9, x, y, -2)),
      ),
  ],
  'kabuk: silindir ustu acik et2': [
    () =>
      erase(40, 30, {
        features: [
          {
            t: 'shell',
            wall: 2,
            y: [
              [
                [0.5, 0.5, 1],
                [0, 0, 1],
              ],
            ],
          },
        ],
      }),
    () => {
      const c = silO(40, 30),
        top = O.getSubShapes(c, 'face').find(f => (b => (b.zmin ?? b.min.z) > 29.9)(O.getBoundingBox(f)));
      return O.shell(c, [top], 2, 1e-6);
    },
  ],
  'kabuk: levha+silindir, kapali et1.5': [
    () => group([box(40, 40, 8), erase(20, 25)], [{ t: 'shell', wall: 1.5 }]),
    () => {
      const b = tekO(O.fuse(kutuO(40, 40, 8), silO(20, 25)));
      return O.cut(b, O.offset(b, -1.5, 1e-6));
    },
  ],
};
const middle = l => [...l].sort((a, b) => a - b)[l.length >> 1],
  TEKRAR = 5,
  last = [];
for (const [name, [m, o]] of Object.entries(is)) {
  let mh,
    mv,
    mu,
    mg,
    oh,
    ov,
    ou,
    mt = [],
    auto = [],
    step;
  for (let i = 0; i < TEKRAR; i++) {
    const K = createKernel(w);
    t0 = performance.now();
    const r = K.build([{ id: 1, ...m() }]).result[0];
    if (r.fail) mh = r.fail;
    else {
      K.mesh(r.m);
      mt.push(performance.now() - t0);
      mv = r.m.volume();
      mu = r.m.numTri();
      mg = r.m.genus() + '/' + r.m.decompose().length;
    }
    if (r.fail) mt.push(performance.now() - t0);
  }
  for (let i = 0; i < TEKRAR; i++) {
    const k0 = performance.now();
    try {
      const s = o();
      const g = O.tessellate(s, { linearDeflection: 0.05, angularDeflection: 0.2 });
      auto.push(performance.now() - k0);
      ov = O.getVolume(s);
      ou = g.triangleCount;
      if (!O.isValid(s)) oh = 'gecersiz';
      if (i === 0) {
        const q = performance.now(),
          x = O.exportStep(s);
        const ge = O.importStep(x);
        step = [
          Math.round(performance.now() - q),
          Math.round(x.length / 1024),
          Math.abs(O.getVolume(ge) / ov - 1) < 1e-6,
        ];
      }
    } catch (e) {
      oh = String(e.message ?? e).slice(0, 70);
      auto.push(performance.now() - k0);
    }
    O.releaseAll();
  }
  last.push({
    is: name,
    'M ms': +middle(mt).toFixed(1),
    'O ms': +middle(auto).toFixed(1),
    'M hacim': mh ?? +mv.toFixed(1),
    'O hacim': oh ?? +ov.toFixed(1),
    'fark %': mh || oh ? '-' : +((mv / ov - 1) * 100).toFixed(2),
    'M ucgen': mu,
    'O ucgen': ou,
    'M g/p': mg,
    'STEP ms/KB/ayni': step?.join('/'),
  });
}
console.table(last);
