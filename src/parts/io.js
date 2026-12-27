// Giriş çıkış kutusu ve bağlantı parçaları. Paneller düz basılır ve kızağa girer: her biçim delik desteksiz çıkar, bağlantı değişince yalnız panel yeniden basılır.
import { f, positive } from './primitives.js';
import * as A from './helpers.js';
import { ENCLOSURES } from './enclosures.js';
const {
    block,
    cylinderAt,
    extrudeAt,
    union,
    subtract,
    translated,
    roundedBox,
    circleSection,
    rectSection,
    polygonSection,
    subtract2,
    union2,
    roundedSection,
  } = A,
  G = 'Kutular ve IO',
  CORNERS = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ],
  fail = (k, s) => {
    if (k) throw new Error(s);
  },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü'));
const iec = [
  [-13.75, -10],
  [13.75, -10],
  [13.75, 5],
  [8.75, 10],
  [-8.75, 10],
  [-13.75, 5],
];
// Bağlantı açıklıkları: ad, delik (çap ya da [en, boy, köşe]), panelde kapladığı yer (somun ya da flanş dahil), ek vida delikleri
export const ACK = {
  pg7: ['Rakor PG7 (3-6 mm kablo)', 12.5, 21],
  pg9: ['Rakor PG9 (4-8 mm)', 15.2, 26],
  pg11: ['Rakor PG11 (5-10 mm)', 18.6, 29],
  pg135: ['Rakor PG13,5 (6-12 mm)', 20.4, 32],
  rm12: ['Rakor M12', 12, 21],
  rm16: ['Rakor M16', 16, 26],
  rm20: ['Rakor M20', 20, 32],
  rm25: ['Rakor M25', 25, 39],
  terminal: ['Sökülür klemens 5,08', 0, 0],
  m12: ['Sensör soketi M12', 12, 20],
  gx12: ['Havacı tipi soket GX12', 12, 18],
  gx16: ['Havacı tipi soket GX16', 16, 23],
  xt60: ['XT60 (gövdesi geçer)', [16.2, 8.4, 1.5], [22, 14]],
  dc: ['DC jak (8 mm)', 8, 14],
  voice: ['3,5 mm jak', 6.1, 11],
  sma: ['SMA anten', 6.4, 11],
  usbc: ['USB-C soket', [9, 3.2, 1.6], [18, 10]],
  usba: ['USB-A soket', [13.2, 5.8, 0.5], [20, 12]],
  hdmi: ['HDMI soket', [15.2, 6, 1], [23, 13]],
  rj45: ['RJ45 (Ethernet)', [16, 13.6, 0.5], [22, 19]],
  iec: [
    'Güç girişi IEC C14, vidalı',
    iec,
    [51, 28],
    [
      [-20, 0],
      [20, 0],
    ],
  ],
  keyName: ['Işıklı anahtar 19×13', [19.2, 13, 0.5], [24, 17]],
  b12: ['Buton 12 mm', 12, 18],
  b16: ['Buton 16 mm', 16, 22],
  b22: ['Pano butonu 22 mm', 22.3, 32],
  led3: ['LED 3 mm', 3, 8],
  led5: ['LED 5 mm', 5, 10],
};
const SELECT = { options: [['yok', 'Yok'], ...Object.entries(ACK).map(([a, q]) => [a, q[0]])] },
  ROUND = {
    options: Object.entries(ACK)
      .filter(([, q]) => q[1] >= 8)
      .map(([a, q]) => [a, q[0]]),
  };
const place = (t, p) => {
  const q = ACK[t];
  return t === 'terminal' ? [p.poles * 5.08 + 5, 15] : Array.isArray(q[2]) ? q[2] : [q[2], q[2]];
};
function shape(k, t, p, x, y) {
  const q = ACK[t],
    s = p.allowance,
    b = t === 'terminal' ? [p.poles * 5.08 + 1, 11.5, 0.5] : q[1],
    c =
      typeof b === 'number'
        ? circleSection(k, (b + s) / 2, x, y)
        : k.trash(
            (Array.isArray(b[0])
              ? k.trash(polygonSection(k, b).offset(s / 2))
              : roundedSection(k, b[0] + s, b[1] + s, b[2])
            ).translate([x, y]),
          );
  return [c, ...(q[3] || []).map(([a, d]) => circleSection(k, 1.75, x + a, y + d))];
}
/** Açıklıkları yan yana, eşit aralıkla dizer. satir: [[tür, adet], ...] */
export function array(k, rowOf, w, h, y, p, name) {
  const l = rowOf.flatMap(([t, n]) => (t === 'yok' ? [] : Array(Math.round(n)).fill(t))),
    e = l.map(t => place(t, p)),
    top = e.reduce((a, q) => a + q[0], 0);
  if (!l.length) return [];
  fail(l.length > 24, `${name}: en çok 24 açıklık olabilir`);
  fail(top > w, `${name}: açıklıklar sığmıyor. Yan yana ${Math.ceil(top)} mm gerekiyor, ${Math.floor(w)} mm var`);
  for (const q of e)
    fail(
      Math.abs(y) + q[1] / 2 > h / 2,
      `${name}: açıklık yüksekliğe sığmıyor, en az ${Math.ceil(q[1] + 2 * Math.abs(y))} mm gerekiyor`,
    );
  const search = (w - top) / (l.length + 1);
  let x = -w / 2;
  return l.flatMap((t, i) => {
    x += search + e[i][0] / 2;
    const r = shape(k, t, p, x, y);
    x += e[i][0] / 2;
    return r;
  });
}
const four = (x, y) => CORNERS.map(([a, b]) => [(a * x) / 2, (b * y) / 2]);
export const CARRIER_BOARDS = {
  role2: { name: 'Röle kartı, 2 kanal (50×41)', b: [50, 41], v: 3, m: four(43, 35) },
  role4: { name: 'Röle kartı, 4 kanal (76×56)', b: [76, 56], v: 3, m: four(69.6, 49.4) },
  ...Object.fromEntries(
    Object.entries(ENCLOSURES)
      .filter(([, q]) => q.d.length && !q.extra)
      .map(([a, q]) => [a, { name: q.name, b: q.b, v: q.v, m: q.d.map(([x, y]) => [x - q.b[0] / 2, y - q.b[1] / 2]) }]),
  ),
};
const count = (a, v) => f('Adet', v, { whole: true, min: 0, showIf: [a, '!yok'] }),
  GD = 1.4,
  PT = 2.4,
  PB = 0.4,
  THREADS = 2; // kızak derinliği, panel kalınlığı, panel boşluğu, kızağın dışındaki pay
export function makeIo(k, p) {
  all(p, 'x y z wall poles');
  const { x, y, z } = p,
    e = p.wall;
  fail(e < GD + 1.2 || e > 8, `Duvar ${String(GD + 1.2).replace('.', ',')} ile 8 mm arasında olmalı`);
  fail(x < 40 || y < 40 || z < 18, 'İç ölçüler en az 40 × 40 × 18 mm olmalı');
  const tb = Math.max(e, GD + 1.4),
    kz = PT + PB,
    W = x + 2 * e,
    D = y + 2 * (THREADS + kz),
    H = tb + z,
    ky = y / 2 + kz / 2,
    vx = x / 2 - 3.2,
    vy = y / 2 - 22 > 8 ? y / 2 - 22 : 0,
    vd = [-1, 1].flatMap(a => (vy ? [-vy, vy] : [0]).map(b => [a * vx, b]));
  const B =
      p.board === 'yok'
        ? null
        : p.board === 'custom'
          ? {
              name: 'Kart',
              b: [p.dx + 6, p.dy + 6],
              v: p.dv,
              m: four(positive(p.dx, 'Delik arası X'), positive(p.dy, 'Delik arası Y')),
            }
          : CARRIER_BOARDS[p.board],
    extra = [],
    cut = [];
  if (B) {
    fail(B.b[1] > y - 1, `${B.name} için iç boy en az ${Math.ceil(B.b[1] + 1)} mm olmalı`);
    const narrow = vd.some(([, b]) => Math.abs(b) < B.b[1] / 2 + 4) ? 15 : 2;
    fail(B.b[0] > x - narrow, `${B.name} için iç en en az ${Math.ceil(B.b[0] + narrow)} mm olmalı`);
    positive(p.leg, 'Ayak yüksekliği');
    fail(p.leg > z - 8, 'Ayaklar kutuya göre yüksek');
    for (const [a, b] of B.m) {
      extra.push(cylinderAt(k, B.v / 2 + 1.8, p.leg + tb - 1, a, b, 1));
      cut.push(cylinderAt(k, Math.max(0.8, B.v / 2 - 0.3), p.leg + tb, a, b, 1.2));
    }
  }
  if (p.link === 'ear')
    for (const a of [-1, 1]) {
      extra.push(
        extrudeAt(
          k,
          k.trash(
            k.C.hull([rectSection(k, a > 0 ? W / 2 - 1 : -W / 2, -15, 1, 30), circleSection(k, 8, a * (W / 2 + 8), 0)]),
          ),
          Math.min(4, tb),
        ),
      );
      cut.push(cylinderAt(k, 2.25, 20, a * (W / 2 + 8), 0, -1));
    }
  // Ray delikleri kart ayağının altına gelirse yana kayar, vidanın yolu açık kalır
  if (p.link === 'ray')
    for (const a0 of W > 80 ? [-W / 4, W / 4] : [0]) {
      const empty = a =>
          Math.abs(a) < x / 2 - 7 &&
          (!a0 || (a * a0 > 0 && Math.abs(a) > 8)) &&
          !(B && B.m.some(([u, v]) => [-9, 9].some(b => Math.hypot(u - a, v - b) < B.v / 2 + 6.4))),
        a = Array.from({ length: 81 }, (_, i) => a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2)).find(empty);
      fail(a === undefined, 'Ray deliklerine kart ayaklarından yer kalmıyor, iç eni artır');
      for (const b of [-9, 9])
        cut.push(cylinderAt(k, 2.2, tb + 2, a, b, -1), cylinderAt(k, 2.2, 2.01, a, b, tb - 2, 4.2));
    }
  if (p.air)
    for (let q = -y / 2 + 8; q <= y / 2 - 8; q += 5)
      if (!vd.some(([, b]) => Math.abs(b - q) < 6)) cut.push(block(k, W + 9, 2, z * 0.4, 0, q, tb + z * 0.45));
  const bucket = subtract(k, roundedBox(k, W, D, 1.5, H), [
    block(k, x, D + 9, z + 9, 0, 0, tb),
    ...[-1, 1].map(s => block(k, x + 2 * GD, kz, z + 9, 0, s * ky, tb - GD)),
  ]);
  const cornerRadius = vd.map(([a, b]) =>
    k.trash(
      k.M.hull([
        cylinderAt(k, 3.4, z + 1, a, b, tb - 1),
        block(k, 0.5, 6.8, z + 1, Math.sign(a) * (x / 2 + 0.25), b, tb - 1),
      ]),
    ),
  );
  const body = subtract(k, union(k, [bucket, ...extra, ...cornerRadius]), [
    ...cut,
    ...vd.map(([a, b]) => cylinderAt(k, 1.3, 14, a, b, H - 13)),
  ]);
  const pw = x + 2 * GD - 0.5,
    ph = z + GD - 0.4,
    pan = (l, name) => {
      const h = array(k, l, x - 3, z - 1, p.elevation > 0 ? p.elevation - z / 2 : 0, p, name),
        o = z / 2 + GD - 0.1 - ph / 2,
        c = roundedSection(k, pw, ph, 0.6);
      return extrudeAt(k, h.length ? subtract2(k, c, k.trash(union2(k, h).translate([0, o]))) : c, PT);
    };
  const front = pan(
      [
        [p.front1, p.front1Count],
        [p.front2, p.front2Count],
      ],
      'Ön panel',
    ),
    rear = pan(
      [
        [p.rear1, p.rear1Count],
        [p.rear2, p.rear2Count],
      ],
      'Arka panel',
    ),
    kt = 2.4,
    ks = array(k, [[p.kp, p.kpn]], x - 8, y - 8, 0, p, 'Kapak'),
    frameSolid = subtract(k, roundedBox(k, x - 0.5, y - 0.5, 0.8, kt + 2), [
      roundedBox(k, x - 4, y - 4, 0.8, 99, 0, 0, -1),
      ...vd.map(([a, b]) => cylinderAt(k, 4.4, 9, a, b, kt)),
      ...vd.map(([a, b]) => block(k, 9, 7.6, 9, a + Math.sign(a) * 4, b, kt)),
    ]);
  const lid = subtract(k, union(k, [roundedBox(k, W, D, 1.5, kt), frameSolid]), [
    ...vd.flatMap(([a, b]) => [cylinderAt(k, 1.7, 9, a, b, -1), cylinderAt(k, 3.2, 1.61, a, b, -0.01, 1.65)]),
    ...(ks.length ? [extrudeAt(k, union2(k, ks), 20, 0, 0, -1)] : []),
  ]);
  return { body, lid, front, rear, W, D, H, tb, pw, ph, ky, kz, vd };
}
const plateField = {
  poles: f('Klemens kutbu', 6, { whole: true, min: 2 }),
  allowance: f('Delik boşluğu', 0.3, { min: 0 }),
};
export const IO_PRESETS = {
  'io:sensor': {
    name: 'Sensör bağlantı kutusu',
    search: 'm12 sensör dağıtıcı io birleşim',
    p: {
      x: 100,
      y: 70,
      z: 34,
      front1: 'm12',
      front1Count: 4,
      rear1: 'pg11',
      rear1Count: 1,
      rear2: 'led5',
      rear2Count: 4,
      link: 'ear',
    },
  },
  'io:klemens': {
    name: 'Kablo ek kutusu, rakorlu',
    search: 'buat klemens rakor pg9 ek dağıtım io',
    p: { x: 100, y: 80, z: 38, front1: 'pg9', front1Count: 2, front2: 'yok', rear1: 'pg9', rear1Count: 3, link: 'ear' },
  },
  'io:role4': {
    name: 'Röle kutusu, 4 kanal',
    search: 'relay röle modül arduino esp32 rakor',
    p: {
      x: 95,
      y: 90,
      z: 40,
      board: 'role4',
      front1: 'pg9',
      front1Count: 3,
      front2: 'yok',
      rear1: 'pg7',
      rear1Count: 1,
      rear2: 'dc',
      rear2Count: 1,
      link: 'ear',
    },
  },
  'io:role2': {
    name: 'Röle kutusu, 2 kanal',
    search: 'relay röle modül arduino esp32 rakor',
    p: {
      x: 70,
      y: 80,
      z: 40,
      board: 'role2',
      front1: 'pg9',
      front1Count: 2,
      front2: 'yok',
      rear1: 'pg7',
      rear1Count: 1,
      rear2: 'dc',
      rear2Count: 1,
      link: 'ear',
    },
  },
  'io:uno': {
    name: 'Arduino Uno IO kutusu',
    search: 'arduino klemens giriş çıkış pano plc',
    p: {
      x: 100,
      y: 85,
      z: 42,
      board: 'uno',
      front1: 'terminal',
      front1Count: 2,
      front2: 'yok',
      rear1: 'gx16',
      rear1Count: 2,
      rear2: 'dc',
      rear2Count: 1,
      link: 'ray',
    },
  },
  'io:guc': {
    name: 'Güç kaynağı kutusu',
    search: 'adaptör besleme iec anahtar 220v',
    p: {
      x: 100,
      y: 95,
      z: 45,
      front1: 'xt60',
      front1Count: 1,
      front2: 'dc',
      front2Count: 2,
      rear1: 'iec',
      rear1Count: 1,
      rear2: 'keyName',
      rear2Count: 1,
      air: true,
    },
  },
  'io:kumanda': {
    name: 'Kumanda kutusu',
    search: 'pano buton 22mm start stop acil',
    p: {
      x: 100,
      y: 75,
      z: 48,
      kp: 'b22',
      kpn: 2,
      front1: 'yok',
      front2: 'yok',
      rear1: 'pg11',
      rear1Count: 1,
      link: 'ear',
    },
  },
};
export default {
  ioBox: {
    name: 'Giriş çıkış kutusu',
    group: G,
    search: 'io kutusu rakor klemens gx16 m12 sensör pano ray panel soket konektör bağlantı buat',
    look: [0.6, -1, 0.9],
    fields: {
      x: f('İç en', 100),
      y: f('İç boy', 80),
      z: f('İç yükseklik', 40),
      front1: f('Ön panel', 'terminal', SELECT),
      front1Count: count('front1', 2),
      front2: f('Ön panel, ikinci', 'yok', SELECT),
      front2Count: count('front2', 1),
      rear1: f('Arka panel', 'pg9', SELECT),
      rear1Count: count('rear1', 2),
      rear2: f('Arka panel, ikinci', 'dc', SELECT),
      rear2Count: count('rear2', 1),
      kp: f('Kapakta', 'yok', SELECT),
      kpn: count('kp', 2),
      board: f('Kart ayakları', 'yok', {
        options: [
          ['yok', 'Yok'],
          ['custom', 'Özel ölçü'],
          ...Object.entries(CARRIER_BOARDS).map(([a, q]) => [a, q.name]),
        ],
      }),
      dx: f('Delik arası X', 60, { showIf: ['board', 'custom'] }),
      dy: f('Delik arası Y', 40, { showIf: ['board', 'custom'] }),
      dv: f('Kart deliği', 3, { showIf: ['board', 'custom'] }),
      leg: f('Ayak yüksekliği', 5),
      link: f('Bağlama', 'ear', {
        options: [
          ['yok', 'Yok'],
          ['ear', 'Duvar kulağı (M4)'],
          ['ray', 'DIN ray klipsi delikleri'],
        ],
      }),
      air: f('Havalandırma', false),
      elevation: f('Açıklık ortası (0: orta)', 0, { min: 0 }),
      wall: f('Duvar', 3),
      ...plateField,
    },
    make: (k, p) => {
      const q = makeIo(k, p),
        s = p.link === 'ear' ? 17 : 0,
        kx = q.W / 2 + s + 4 + q.ph / 2;
      return union(k, [
        translated(k, q.body, 0, -q.D / 2 - 2, 0),
        translated(k, q.lid, 0, q.D / 2 + 2, 0),
        ...[
          [q.front, -1],
          [q.rear, 1],
        ].map(([m, a]) => translated(k, A.rotated(k, m, 0, 0, 90), kx, a * (Math.max(q.pw, q.D) / 2 + 2), 0)),
      ]);
    },
  },
  ioPlate: {
    name: 'Bağlantı plakası',
    group: G,
    search: 'io panel konektör rakor klemens soket gx16 usb rj45 pano',
    len: ['x', 'y', 't'],
    fields: {
      x: f('En', 100),
      y: f('Boy', 40),
      t: f('Kalınlık', 3),
      t1: f('Açıklık', 'gx16', SELECT),
      n1: count('t1', 2),
      t2: f('İkinci açıklık', 'usbc', SELECT),
      n2: count('t2', 1),
      t3: f('Üçüncü açıklık', 'yok', SELECT),
      n3: count('t3', 1),
      v: f('Köşe vida deliği', 3.4, { min: 0 }),
      ...plateField,
    },
    make: (k, p) => {
      all(p, 'x y t poles');
      const m = p.v > 0 ? p.v / 2 + 2.6 : 0,
        h = array(
          k,
          [
            [p.t1, p.n1],
            [p.t2, p.n2],
            [p.t3, p.n3],
          ],
          p.x - 2 * (p.v > 0 ? p.v + 4 : 2),
          p.y - 3,
          0,
          p,
          'Plaka',
        ),
        c = roundedSection(k, p.x, p.y, 3),
        l = [
          ...h,
          ...(m ? CORNERS.map(([a, b]) => circleSection(k, p.v / 2, a * (p.x / 2 - m), b * (p.y / 2 - m))) : []),
        ];
      return extrudeAt(k, l.length ? subtract2(k, c, l) : c, p.t);
    },
  },
  blindPlug: {
    name: 'Kör delik tapası',
    group: G,
    search: 'kullanılmayan tapa kapatma rakor pg9 pg7 m16 m20 pano kutu',
    fields: {
      t: f('Delik', 'pg9', ROUND),
      wall: f('Panel kalınlığı', 2.4),
      dp: f('Panelin delik boşluğu', 0.3, { min: 0 }),
      allowance: f('Boşluk', 0.2, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'wall');
      const r = (ACK[p.t][1] + p.dp - p.allowance) / 2,
        i = Math.max(0.6, r - 1.6),
        b = Math.min(0.5, r * 0.12),
        c = A.revolveAt(k, [
          [0, 0],
          [r + 2.2, 0],
          [r + 2.2, 1],
          [r + 1.4, 1.8],
          [r, 1.8],
          [r, 1.8 + p.wall + 0.1],
          [r + b, 1.9 + p.wall + b * 1.2],
          [r - 0.3, 4.6 + p.wall],
          [i, 4.6 + p.wall],
          [i, 1.8],
          [0, 1.8],
        ]),
        y = 9 + p.wall;
      return subtract(
        k,
        c,
        [block(k, 1.4, 99, y, 0, 0, 1.8), block(k, 99, 1.4, y, 0, 0, 1.8)].map(q =>
          k.trash(q.intersect(cylinderAt(k, r + 1, y, 0, 0, 1.8 + p.wall * 0.3))),
        ),
      );
    },
  },
  cableGland: {
    name: 'Kablo gerginlik alıcı',
    group: G,
    search: 'kelepçe kablo sıkma çekme koruma strain relief io',
    fields: {
      d: f('Kablo çapı', 6),
      n: f('Kablo sayısı', 1, { whole: true }),
      w: f('Genişlik', 12),
      s: f('Sıkma payı', 0.6, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'd w');
      const n = Math.round(p.n);
      fail(n < 1 || n > 8, 'Kablo sayısı 1 ile 8 arasında olmalı');
      fail(p.s > p.d * 0.4, 'Sıkma payı kabloya göre büyük');
      const a = p.d + 8,
        X = n * a + 8,
        h = p.d / 2 + 3,
        ux = Array.from({ length: n + 1 }, (_, i) => (i - n / 2) * a),
        kx = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * a);
      const half = v =>
          subtract(k, roundedBox(k, X, p.w, 2, h), [
            ...kx.map(x => A.rodY(k, p.d / 2 - 0.01, p.w + 2, x, 0, h + p.s / 2)),
            ...ux.map(x => cylinderAt(k, v / 2, 99, x, 0, -1)),
          ]),
        outer = kx.flatMap(x =>
          [-p.w / 4, p.w / 4].map(y =>
            k.trash(
              subtract(
                k,
                block(k, p.d * 0.6, 1, p.d / 2, x, y, 2.5),
                block(k, 99, 99, 99, 0, 0, h - p.d / 2 + p.s / 2 + Math.min(0.6, p.d * 0.1)),
              ),
            ),
          ),
        );
      return union(k, [
        translated(k, union(k, [half(3.4), ...outer]), 0, -p.w / 2 - 2, 0),
        translated(k, union(k, [half(3.4), ...outer]), 0, p.w / 2 + 2, 0),
      ]);
    },
  },
  leverTerminalPocket: {
    name: 'Kollu klemens yuvası',
    group: G,
    search: 'wago 221 bağlantı klemensi ek kablo buat io',
    fields: {
      t: f('Klemens', '3', {
        options: [
          ['2', '2 kablolu (221-412)'],
          ['3', '3 kablolu (221-413)'],
          ['5', '5 kablolu (221-415)'],
        ],
      }),
      n: f('Adet', 3, { whole: true }),
      lug: f('Vida kulağı', true),
      allowance: f('Boşluk', 0.3, { min: 0 }),
    },
    make: (k, p) => {
      const n = Math.round(p.n),
        w = { 2: 13.1, 3: 18.7, 5: 29.9 }[p.t] + p.allowance,
        L = 18.6 + p.allowance,
        h = 8.3 + p.allowance,
        e = 1.6,
        a = w + e,
        X = n * a + e;
      fail(n < 1 || n > 12, 'Adet 1 ile 12 arasında olmalı');
      const g = subtract(
          k,
          block(k, X, L + 2 * e, 2 + h + 1.4),
          Array.from({ length: n }, (_, i) => {
            const x = (i - (n - 1) / 2) * a;
            return union(k, [
              block(k, w, L, h + 9, x, 0, 2),
              block(k, w - 2.4, 9, 99, x, -L / 2 - 2, 3.2),
              block(k, X, 99, 99, x, 0, 2 + h * 0.75).intersect(block(k, w + e, L * 0.6, 99, x, 0, 0)),
            ]);
          }),
        ),
        tir = Array.from({ length: n }, (_, i) =>
          translated(
            k,
            k.trash(k.M.hull([block(k, w * 0.5, 0.1, 1.2, 0, 0, -0.6), block(k, w * 0.5, 0.6, 0.3, 0, -0.3, 0.3)])),
            (i - (n - 1) / 2) * a,
            L / 2 + 0.02,
            2 + h + 0.55,
          ),
        );
      const m = union(k, [g, ...tir]);
      if (!p.lug) return m;
      return subtract(
        k,
        union(k, [
          m,
          ...[-1, 1].map(s =>
            extrudeAt(
              k,
              k.trash(
                k.C.hull([rectSection(k, s > 0 ? X / 2 - 1 : -X / 2, -6, 1, 12), circleSection(k, 5, s * (X / 2 + 5))]),
              ),
              2.4,
            ),
          ),
        ]),
        [-1, 1].map(s => cylinderAt(k, 1.75, 9, s * (X / 2 + 5), 0, -1)),
      );
    },
  },
};
