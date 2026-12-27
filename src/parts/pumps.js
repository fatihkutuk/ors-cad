// Pompalar ve sulama. Bir pompanın parçaları aynı ölçü alanlarını kullanır: aynı değerleri girince birbirine uyar.
import { f, positive, TAU, BEARINGS, gearProfile } from './primitives.js';
import * as A from './helpers.js';
const {
  block,
  cylinderAt,
  extrudeAt,
  polygonSection,
  circleSection,
  rectSection,
  subtract2,
  union2,
  revolveAt,
  union,
  subtract,
  translated,
  aroundCircle,
  countersink,
  roundedBox,
  roundedSection,
  rotated,
} = A;
const S = 'Su ve pompa',
  B = 'Bahçe ve sulama',
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü')),
  fail = s => {
    throw new Error(s);
  },
  number = (v, a, b, name) => {
    const n = Math.round(v);
    if (n < a || n > b) fail(`${name} ${a} ile ${b} arasında olmalı`);
    return n;
  };
const wideFit = (k, c, d) => k.trash(c.offset(d, 'Round', 2, 48)),
  slot = (k, r, a, b) => k.trash(k.C.hull([circleSection(k, r, ...a), circleSection(k, r, ...b)]));
// Hortum ağzı: d hortumun iç çapı. Tırnakların altı 45°, dik durur ve desteksiz basılır
export function port(k, d, x, y, z, n = 3) {
  const r = d / 2,
    a = Math.max(0.35, d * 0.06),
    h = Math.max(2.4, d * 0.45),
    p = [
      [0, 0],
      [r + a, 0],
    ];
  for (let i = 0; i < n; i++) {
    const t = z0 => z0 + i * h;
    if (i) p.push([r - a * 0.4, t(0)], [r + a, t(a * 1.4)]);
    p.push([r - a * 0.4, t(h) - 0.01]);
  }
  p.push([0, n * h - 0.01]);
  return translated(k, revolveAt(k, p, 360), x, y, z);
}
export const portBore = d => Math.max(0.7, d / 2 - Math.max(0.9, d * 0.13));
const portHole = (k, d, x, y, z, h) => cylinderAt(k, portBore(d), h, x, y, z);
const shaftHole = (k, d, flat, h, z = -1) =>
  extrudeAt(
    k,
    flat
      ? k.trash(circleSection(k, d / 2 + 0.12).intersect(rectSection(k, -d, -d, 2 * d, d * 1.5 - d * 0.1 + 0.1)))
      : circleSection(k, d / 2 + 0.12),
    h,
    0,
    0,
    z,
  );

// --- peristaltik pompa
const PER = { D: f('Gövde iç çapı', 58), hd: f('Hortum dış çapı', 6), wall: f('Duvar', 4) };
function perimeterOut(k, p) {
  all(p, 'D hd wall');
  if (p.D < 40 || p.D > 200) fail('Gövde iç çapı 40 ile 200 arasında olmalı');
  if (p.hd > p.D * 0.25) fail('Hortum gövdeye göre kalın');
  const o = p.D / 2 + p.wall,
    y = -o - 2,
    v = [
      [Math.SQRT1_2 * (o + 2), Math.SQRT1_2 * (o + 2)],
      [-Math.SQRT1_2 * (o + 2), Math.SQRT1_2 * (o + 2)],
      [o + 2, y + 6],
      [-o - 2, y + 6],
    ];
  return {
    o,
    y,
    v,
    c: union2(k, [circleSection(k, o), rectSection(k, -o, y, 2 * o, -y), ...v.map(q => circleSection(k, 5, ...q))]),
  };
}
// --- santrifüj pompa: çevresi genişleyen gövde
const SAN = { D: f('Çark çapı', 48), g: f('Çıkış kanalı', 10), b: f('Kanal derinliği', 10), wall: f('Duvar', 3.5) };
function mightThread(k, p) {
  all(p, 'D g b wall');
  if (p.D < 20 || p.D > 200) fail('Çark çapı 20 ile 200 arasında olmalı');
  if (p.g > p.D * 0.5) fail('Çıkış kanalı çarka göre geniş');
  const r0 = p.D / 2 + 2,
    r = a => r0 + (p.g * a) / TAU,
    n = 96,
    ye = p.D / 2 + 18,
    q = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU;
      return [r(a) * Math.cos(a), r(a) * Math.sin(a)];
    }),
    inner = union2(k, [
      polygonSection(k, q),
      rectSection(k, r0, -0.6, p.g, ye + 0.6),
      circleSection(k, p.g / 2, r0 + p.g / 2, ye),
    ]),
    w = p.wall + 1.5;
  const v = [
    ...[60, 125, 190, 255, 315]
      .map(d => {
        const a = (d * TAU) / 360,
          R = r(a) + w;
        return [R * Math.cos(a), R * Math.sin(a)];
      })
      .slice(1),
    [r0 - w, ye],
    [r0 + p.g + w, ye],
    [r0 + p.g + w, 0],
  ];
  return {
    inner,
    v,
    subtract3: [r0 + p.g / 2, ye],
    c: union2(k, [wideFit(k, inner, p.wall), ...v.map(x => circleSection(k, 4.8, ...x))]),
  };
}
// --- dişli pompa
const THREADS = {
  module: f('Modül', 1.5),
  z: f('Diş sayısı', 18, { whole: true }),
  h: f('Dişli kalınlığı', 10),
  allowance: f('Diş ucu payı', 0.2),
  wall: f('Duvar', 8),
};
function outerOuter(k, p) {
  all(p, 'module h allowance wall');
  const z = number(p.z, 10, 60, 'Diş sayısı');
  if (p.wall < 7) fail('Duvar en az 7 mm olmalı, vidalar oraya girer');
  const C = p.module * z,
    R = (p.module * (z + 2)) / 2 + p.allowance,
    w = p.wall / 2,
    rp = Math.min(R * 0.42, C * 0.3),
    yp = R - rp * 0.55,
    inner = union2(k, [
      circleSection(k, R, -C / 2),
      circleSection(k, R, C / 2),
      circleSection(k, rp, 0, yp),
      circleSection(k, rp, 0, -yp),
    ]),
    h = k.trash(k.C.hull([circleSection(k, R + p.wall, -C / 2), circleSection(k, R + p.wall, C / 2)]));
  return {
    C,
    R,
    inner,
    yp,
    c: h,
    v: [
      [-C / 2, R + w],
      [C / 2, R + w],
      [-C / 2, -R - w],
      [C / 2, -R - w],
      [C / 2 + R + w, 0],
      [-C / 2 - R - w, 0],
    ],
  };
}

export default {
  peristalticBody: {
    name: 'Peristaltik pompa gövdesi',
    group: S,
    search: 'hortum pompası dozaj nema17 step motor akvaryum',
    fields: { ...PER, h: f('İç derinlik', 13), t: f('Taban', 4) },
    make: (k, p) => {
      all(p, 'h t');
      const q = perimeterOut(k, p),
        x = p.D / 2 - p.hd / 2;
      if (p.t < 3) fail('Taban en az 3 mm olmalı, motor vidası gömülür');
      return subtract(k, extrudeAt(k, q.c, p.h + p.t), [
        extrudeAt(
          k,
          union2(k, [
            circleSection(k, p.D / 2),
            ...[-1, 1].map(s => rectSection(k, s * x - p.hd / 2 - 0.1, q.y - 1, p.hd + 0.2, -q.y + 1)),
          ]),
          p.h + 9,
          0,
          0,
          p.t,
        ),
        cylinderAt(k, 11.3, 20, 0, 0, -1),
        ...[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([a, b]) => countersink(k, 3, p.t, a * 15.5, b * 15.5, 0)),
        ...q.v.map(([a, b]) => cylinderAt(k, 1.3, 14, a, b, p.h + p.t - 12)),
      ]);
    },
  },
  peristalticRotor: {
    name: 'Peristaltik pompa rotoru',
    group: S,
    search: 'hortum pompası makara rulman',
    fields: {
      D: PER.D,
      r: f('Rulman', '625', { options: ['623', '625', '626', '688', '608'] }),
      he: f('Hortum et kalınlığı', 1),
      s: f('Ezme (%)', 25),
      shaft: f('Mil çapı', 5),
      flat: f('Mil düzlüklü (D)', true),
      t: f('Kol kalınlığı', 4),
    },
    make: (k, p) => {
      all(p, 'D he s shaft t');
      const [di, dd, w] = BEARINGS[p.r],
        R = p.D / 2 - dd / 2 - 2 * p.he * (1 - p.s / 100),
        g = p.shaft / 2 + 3.5;
      if (p.s > 60) fail('Ezme en çok %60 olmalı, hortum yırtılır');
      if (R - dd / 2 < g + 0.5) fail('Rulmanlar göbeğe değiyor. Küçük rulman ya da büyük gövde seç');
      const c = aroundCircle(3, R, (x, y) => [x, y]);
      return subtract(
        k,
        union(k, [
          ...c.map(q =>
            extrudeAt(k, k.trash(k.C.hull([circleSection(k, g + 2), circleSection(k, di / 2 + 3, ...q)])), p.t),
          ),
          ...c.flatMap(q => [
            cylinderAt(k, di / 2 + 1.2, 0.6, ...q, p.t - 0.01),
            cylinderAt(k, di / 2 - 0.08, w + 0.5, ...q, p.t),
          ]),
          cylinderAt(k, g, p.t + w),
        ]),
        [shaftHole(k, p.shaft, p.flat, 60), ...(di >= 5 ? c.map(q => cylinderAt(k, 1.25, w + p.t, ...q, 1.2)) : [])],
      );
    },
  },
  peristalticCover: {
    name: 'Peristaltik pompa kapağı',
    group: S,
    search: 'hortum pompası pencere',
    fields: { ...PER, t: f('Kalınlık', 3), w: f('Pencere çapı', 38, { min: 0 }) },
    make: (k, p) => {
      positive(p.t, 'Kalınlık');
      const q = perimeterOut(k, p);
      if (p.w > p.D - 2 * p.hd - 4) fail('Pencere hortumu açıkta bırakıyor, küçült');
      return extrudeAt(
        k,
        subtract2(k, q.c, [
          ...q.v.map(x => circleSection(k, 1.7, ...x)),
          ...(p.w > 1 ? [circleSection(k, p.w / 2)] : []),
        ]),
        p.t,
      );
    },
  },
  pumpVolute: {
    name: 'Santrifüj pompa gövdesi',
    group: S,
    search: 'salyangoz su pompası dalgıç 775 motor',
    fields: {
      ...SAN,
      t: f('Arka duvar', 7),
      shaft: f('Mil çapı', 5),
      seal: f('Mil keçesi dış çapı', 12),
      kh: f('Keçe derinliği', 4),
      mv: f('Motor vida aralığı', 29),
      gd: f('Motor göbeği çapı', 0, { min: 0 }),
      gh: f('Motor göbeği yüksekliği', 5, { showIf: ['gd', '!0'] }),
    },
    make: (k, p) => {
      all(p, 't shaft seal kh mv');
      const q = mightThread(k, p);
      if (p.kh > p.t - 1.5) fail('Keçe yuvası arka duvarı deliyor');
      if (p.seal < p.shaft + 3) fail('Keçe mile göre küçük');
      if (p.mv < p.seal + 5 || p.mv > p.D - 10) fail('Motor vida aralığı keçeyle çark kenarı arasında kalmalı');
      if (p.gd > 0 && (p.gh + p.kh > p.t - 1.2 || p.gd > p.mv - 7))
        fail('Motor göbeği yuvası keçeye ya da vidalara giriyor: arka duvarı kalınlaştır');
      return subtract(k, extrudeAt(k, q.c, p.t + p.b), [
        extrudeAt(k, q.inner, p.b + 9, 0, 0, p.t),
        cylinderAt(k, p.shaft / 2 + 0.4, 40, 0, 0, -1),
        cylinderAt(k, p.seal / 2 + 0.1, p.kh + 1, 0, 0, p.t - p.kh),
        ...(p.gd > 0 ? [cylinderAt(k, p.gd / 2 + 0.2, p.gh + 1, 0, 0, -1)] : []),
        ...[-1, 1].map(s => countersink(k, 4, p.t, (s * p.mv) / 2, 0, 0)),
        ...q.v.map(x => cylinderAt(k, 1.3, 14, ...x, p.t + p.b - 12)),
      ]);
    },
  },
  impeller: {
    name: 'Santrifüj pompa çarkı',
    group: S,
    search: 'pervane impeller kanat',
    fields: {
      D: SAN.D,
      n: f('Kanat sayısı', 6, { whole: true }),
      h: f('Kanat yüksekliği', 7),
      t: f('Disk kalınlığı', 2),
      w: f('Kanat kalınlığı', 1.8),
      shaft: f('Mil çapı', 5),
      flat: f('Mil düzlüklü (D)', true),
    },
    make: (k, p) => {
      all(p, 'D h t w shaft');
      const n = number(p.n, 3, 12, 'Kanat sayısı'),
        R = p.D / 2,
        r = p.shaft / 2 + 3;
      if (R < r + 8) fail('Çark mile göre küçük');
      if (n * p.w * 2 > TAU * (r + 1)) fail('Kanatlar ortada birleşiyor. Sayıyı ya da kalınlığı azalt');
      const unit3 = Array.from({ length: n }, (_, i) => {
        const a0 = (i / n) * TAU,
          q = Array.from({ length: 13 }, (_, j) => {
            const u = j / 12,
              rr = r - 0.5 + (R - p.w / 2 - r + 0.5) * u,
              a = a0 - u * 1.05;
            return circleSection(k, p.w / 2, rr * Math.cos(a), rr * Math.sin(a), 12);
          });
        return union2(
          k,
          q.slice(1).map((b, j) => k.trash(k.C.hull([q[j], b]))),
        );
      });
      return subtract(
        k,
        union(k, [
          cylinderAt(k, R, p.t),
          extrudeAt(k, k.trash(union2(k, unit3).intersect(circleSection(k, R))), p.h + 0.01, 0, 0, p.t - 0.01),
          cylinderAt(k, r, p.t + p.h),
        ]),
        shaftHole(k, p.shaft, p.flat, 60),
      );
    },
  },
  centrifugalCover: {
    name: 'Santrifüj pompa kapağı',
    group: S,
    search: 'emiş çıkış hortum ağzı',
    fields: { ...SAN, t: f('Kalınlık', 4), suction: f('Emiş hortumu iç çapı', 14), ck: f('Çıkış hortumu iç çapı', 10) },
    make: (k, p) => {
      all(p, 't suction ck');
      const q = mightThread(k, p);
      if (p.ck > p.g + 6) fail('Çıkış hortumu kanala göre geniş');
      if (p.suction > p.D * 0.6) fail('Emiş hortumu çarka göre geniş');
      return subtract(
        k,
        union(k, [
          extrudeAt(k, q.c, p.t),
          port(k, p.suction, 0, 0, p.t - 0.01),
          port(k, p.ck, ...q.subtract3, p.t - 0.01),
        ]),
        [
          portHole(k, p.suction, 0, 0, -1, 99),
          portHole(k, p.ck, ...q.subtract3, -1, 99),
          ...q.v.map(x => cylinderAt(k, 1.7, 99, ...x, -1)),
        ],
      );
    },
  },
  gearPumpBody: {
    name: 'Dişli pompa gövdesi',
    group: S,
    flowRate: {
      ml: p => (2 * Math.PI * p.module ** 2 * p.z * p.h) / 1000,
      type: 'gear',
      count: 2,
      warn: (p, q) => q.module === p.module && q.z === p.z,
    },
    search: 'yağ pompası düz dişli',
    fields: { ...THREADS, t: f('Arka duvar', 6), shaft: f('Mil çapı', 5) },
    make: (k, p) => {
      all(p, 't shaft');
      const q = outerOuter(k, p);
      if (p.shaft > p.module * p.z * 0.5) fail('Mil dişliye göre kalın');
      return subtract(k, extrudeAt(k, q.c, p.t + p.h + 0.15), [
        extrudeAt(k, q.inner, p.h + 9, 0, 0, p.t),
        cylinderAt(k, p.shaft / 2 + 0.15, 99, -q.C / 2, 0, -1),
        cylinderAt(k, p.shaft / 2 + 0.15, 99, q.C / 2, 0, Math.max(1.5, p.t - 4)),
        ...q.v.map(x => cylinderAt(k, 1.65, 14, ...x, p.t + p.h - 10)),
      ]);
    },
  },
  gearPumpCover: {
    name: 'Dişli pompa kapağı',
    group: S,
    search: 'yağ pompası hortum ağzı',
    fields: { ...THREADS, t: f('Kalınlık', 5), shaft: f('Mil çapı', 5), hr: f('Hortum iç çapı', 8) },
    make: (k, p) => {
      all(p, 't shaft hr');
      const q = outerOuter(k, p);
      if (p.hr > p.module * p.z * 0.45) fail('Hortum dişliye göre geniş');
      const d = [q.yp, -q.yp];
      return subtract(k, union(k, [extrudeAt(k, q.c, p.t), ...d.map(y => port(k, p.hr, 0, y, p.t - 0.01))]), [
        ...d.map(y => portHole(k, p.hr, 0, y, -1, 99)),
        ...[-1, 1].map(s => cylinderAt(k, p.shaft / 2 + 0.15, p.t * 0.6 + 1, (s * q.C) / 2, 0, -1)),
        ...q.v.map(x => cylinderAt(k, 2.2, 99, ...x, -1)),
      ]);
    },
  },
  hoseManifold: {
    name: 'Hortum dağıtıcı',
    group: S,
    search: 'kollektör manifold çoklu çıkış sulama',
    fields: {
      n: f('Çıkış sayısı', 4, { whole: true }),
      gr: f('Giriş hortumu iç çapı', 8),
      ck: f('Çıkış hortumu iç çapı', 4),
      a: f('Çıkış aralığı', 14),
      vd: f('Montaj deliği', 3.4),
    },
    make: (k, p) => {
      all(p, 'gr ck a vd');
      const n = number(p.n, 1, 16, 'Çıkış sayısı');
      if (p.ck > p.gr + 2) fail('Çıkış girişten geniş olamaz');
      if (p.a < p.ck + 4) fail('Çıkış aralığı küçük');
      const r = p.gr / 2,
        H = 2.42 * r + 4.5,
        W = 2 * r + 7,
        L = n * p.a + p.gr + 10,
        x0 = -L / 2 + p.gr / 2 + 4,
        X = i => x0 + p.gr / 2 + p.a * (i + 0.85),
        kl = p.vd + 6;
      return subtract(
        k,
        union(k, [
          roundedBox(k, L, W, 3, H),
          roundedBox(k, L + 2 * kl, W * 0.8, 3, 4),
          port(k, p.gr, x0, 0, H - 0.01),
          ...Array.from({ length: n }, (_, i) => port(k, p.ck, X(i), 0, H - 0.01)),
        ]),
        [
          translated(
            k,
            rotated(
              k,
              k.trash(
                k.M.extrude(
                  union2(k, [
                    circleSection(k, r),
                    polygonSection(k, [
                      [-0.7071 * r, 0.7071 * r],
                      [0.7071 * r, 0.7071 * r],
                      [0, 1.4142 * r],
                    ]),
                  ]),
                  L - 7,
                  0,
                  0,
                  1,
                  true,
                ),
              ),
              90,
              0,
              90,
            ),
            0,
            0,
            r + 2.5,
          ),
          portHole(k, p.gr, x0, 0, r + 2, 99),
          ...Array.from({ length: n }, (_, i) => portHole(k, p.ck, X(i), 0, r + 2, 99)),
          ...[-1, 1].map(s => cylinderAt(k, p.vd / 2, 99, s * (L / 2 + kl / 2), 0, -1)),
        ],
      );
    },
  },

  dripStake: {
    name: 'Damla sulama kazığı',
    group: B,
    search: 'hortum tutucu toprak',
    fields: { L: f('Boy', 120), hd: f('Hortum dış çapı', 6), w: f('Genişlik', 12), t: f('Kalınlık', 5) },
    make: (k, p) => {
      all(p, 'L hd w t');
      if (p.L < p.hd * 3 + 20) fail('Boy hortuma göre kısa');
      const r = p.hd / 2 + 0.1,
        R = r + 2.6,
        y = p.L - R;
      return extrudeAt(
        k,
        subtract2(
          k,
          union2(k, [
            polygonSection(k, [
              [0, 0],
              [p.w / 2, p.w * 1.4],
              [(p.w / 2) * 0.8, y],
              [(-p.w / 2) * 0.8, y],
              [-p.w / 2, p.w * 1.4],
            ]),
            circleSection(k, R, 0, y),
          ]),
          [circleSection(k, r, 0, y), rectSection(k, -r * 0.78, y, r * 1.56, 99)],
        ),
        p.t,
      );
    },
  },
  hydroponicBasket: {
    name: 'Hidroponik sepet',
    group: B,
    search: 'topraksız tarım kök net cup',
    fields: {
      d: f('Ağız çapı', 50),
      d2: f('Dip çapı', 34),
      h: f('Yükseklik', 50),
      n: f('Yarık sayısı', 12, { whole: true }),
      wall: f('Duvar', 1.8),
    },
    make: (k, p) => {
      all(p, 'd d2 h wall');
      const n = number(p.n, 4, 40, 'Yarık sayısı'),
        a = p.d / 2,
        b = p.d2 / 2,
        e = p.wall,
        w = Math.min(5, ((TAU * b) / n) * 0.55);
      if (b > a) fail('Dip ağızdan geniş olamaz');
      if (b < 3 * e || p.h < 12) fail('Sepet çok küçük');
      if (w < 1) fail('Yarık sayısı fazla');
      const g = revolveAt(
        k,
        [
          [0, 0],
          [b, 0],
          [a, p.h - 3 - 4],
          [a + 4, p.h - 3],
          [a + 4, p.h],
          [a - e, p.h],
          [a - e, p.h - 7],
          [b - e, e],
          [0, e],
        ],
        360,
      );
      return subtract(k, g, [
        ...Array.from({ length: n }, (_, i) =>
          k.trash(block(k, a, w, p.h - 7 - 3 - e, b * 0.45 + a / 2, 0, e + 1).rotate([0, 0, (i * 360) / n])),
        ),
        ...aroundCircle(6, b * 0.55, (x, y) => cylinderAt(k, Math.min(2.2, b * 0.16), 9, x, y, -1)),
        cylinderAt(k, Math.min(2.2, b * 0.16), 9, 0, 0, -1),
      ]);
    },
  },
  hydroponicLid: {
    name: 'Hidroponik kap kapağı',
    group: B,
    search: 'topraksız tarım sepet delik',
    fields: {
      x: f('En', 180),
      y: f('Boy', 120),
      nx: f('Yatay delik', 3, { whole: true }),
      ny: f('Dikey delik', 2, { whole: true }),
      d: f('Sepet deliği', 51),
      t: f('Kalınlık', 3),
    },
    make: (k, p) => {
      all(p, 'x y d t');
      const a = number(p.nx, 1, 12, 'Delik sayısı'),
        b = number(p.ny, 1, 12, 'Delik sayısı'),
        dx = p.x / a,
        dy = p.y / b;
      if (Math.min(dx, dy) < p.d + 5) fail('Delikler kapağa sığmıyor');
      const l = [];
      for (let i = 0; i < a; i++)
        for (let j = 0; j < b; j++) l.push(circleSection(k, p.d / 2, (i - (a - 1) / 2) * dx, (j - (b - 1) / 2) * dy));
      return union(k, [
        extrudeAt(k, subtract2(k, roundedSection(k, p.x, p.y, 6), l), p.t),
        extrudeAt(k, subtract2(k, roundedSection(k, p.x, p.y, 6), roundedSection(k, p.x - 5, p.y - 5, 4)), p.t + 8),
      ]);
    },
  },
  selfWateringBase: {
    name: 'Kendi sulayan saksı altı',
    group: B,
    search: 'fitil hazne su deposu',
    fields: {
      d: f('Çap', 100),
      h: f('Yükseklik', 45),
      wall: f('Duvar', 2.4),
      fd: f('Fitil deliği', 8),
      dl: f('Dolum ağzı', 16),
    },
    make: (k, p) => {
      all(p, 'd h wall fd dl');
      const r = p.d / 2,
        e = p.wall;
      if (r < p.dl + p.fd + 3 * e || p.h < 20) fail('Hazne deliklere göre küçük');
      const g = subtract(k, cylinderAt(k, r, p.h), cylinderAt(k, r - e, p.h, 0, 0, e)),
        R = r - e - 0.4,
        leg = [0, 1, 2].map(i => (i * TAU) / 3 + 0.5);
      const ka = subtract(
        k,
        union(k, [
          cylinderAt(k, R, 3),
          ...leg.map(a => cylinderAt(k, 4, p.h - 12, (R - 6) * Math.cos(a), (R - 6) * Math.sin(a), 0)),
          cylinderAt(k, p.fd / 2 + 2, p.h - 9),
        ]),
        [
          cylinderAt(k, p.fd / 2, 999, 0, 0, -1),
          cylinderAt(k, p.dl / 2, 9, -(R - p.dl / 2 - 3), 0, -1),
          ...aroundCircle(8, R * 0.55, (x, y) => cylinderAt(k, 1.5, 9, x, y, -1)),
        ],
      );
      return union(k, [translated(k, g, -r - 3, 0, 0), translated(k, ka, r + 3, 0, 0)]);
    },
  },
  wateringRing: {
    name: 'Saksı sulama halkası',
    group: B,
    search: 'damla halka oluk çiçek',
    fields: {
      d: f('Halka çapı', 120),
      w: f('Oluk genişliği', 9),
      h: f('Oluk yüksekliği', 10),
      n: f('Damla deliği', 12, { whole: true }),
      dd: f('Delik çapı', 2),
    },
    make: (k, p) => {
      all(p, 'd w h dd');
      const n = number(p.n, 2, 60, 'Delik sayısı'),
        R = p.d / 2,
        e = 1.8;
      if (R < 2 * p.w + 6 || p.w < p.dd + 1) fail('Halka oluğa göre küçük');
      const c = subtract2(k, circleSection(k, R + p.w / 2 + e), circleSection(k, R - p.w / 2 - e)),
        i = subtract2(k, circleSection(k, R + p.w / 2), circleSection(k, R - p.w / 2));
      return subtract(k, union(k, [extrudeAt(k, c, p.h + e), roundedBox(k, 16, 12, 3, p.h + e, 0, R + p.w / 2 + 5)]), [
        extrudeAt(k, i, p.h + 9, 0, 0, e),
        roundedBox(k, 9, 16, 2, p.h + 9, 0, R + p.w / 2 + 1, e),
        ...aroundCircle(n, R, (x, y) => cylinderAt(k, p.dd / 2, 9, x, y, -1), Math.PI / 2 + Math.PI / n),
      ]);
    },
  },
  plantTie: {
    name: 'Bitki sapı bağı',
    group: B,
    search: 'domates klips destek çubuk',
    fields: { s: f('Sap çapı', 14), c: f('Destek çubuğu çapı', 8), t: f('Kalınlık', 6), wall: f('Et', 1.8) },
    make: (k, p) => {
      all(p, 's c t wall');
      const a = p.s / 2,
        b = p.c / 2,
        e = p.wall,
        x = a + b + e;
      if (Math.min(a, b) < e) fail('Çap ete göre küçük');
      return extrudeAt(
        k,
        subtract2(k, union2(k, [circleSection(k, a + e), circleSection(k, b + e, x)]), [
          circleSection(k, a),
          circleSection(k, b, x),
          polygonSection(k, [
            [0, 0],
            [-a * 2, a * 1.35],
            [-a * 2, -a * 1.35],
          ]),
          polygonSection(k, [
            [x, 0],
            [x + b * 2.5, b * 1.5],
            [x + b * 2.5, -b * 1.5],
          ]),
        ]),
        p.t,
      );
    },
  },
  trellis: {
    name: 'Sarmaşık kafesi',
    group: B,
    search: 'tırmanıcı bitki destek ızgara',
    fields: {
      x: f('En', 160),
      y: f('Boy', 180),
      g: f('Göz', 32),
      w: f('Çubuk', 4),
      t: f('Kalınlık', 3),
      leg: f('Toprağa giren ayak', 40, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'x y g w t');
      const a = Math.round(p.x / p.g),
        b = Math.round(p.y / p.g),
        w = p.w,
        l = [];
      if (a < 1 || b < 1 || a * b > 900 || p.g < w + 2) fail('Göz ölçüsü kafese uymuyor');
      for (let i = 0; i <= a; i++) l.push(rectSection(k, -p.x / 2 + (i * (p.x - w)) / a, -p.y / 2, w, p.y));
      for (let i = 0; i <= b; i++) l.push(rectSection(k, -p.x / 2, -p.y / 2 + (i * (p.y - w)) / b, p.x, w));
      if (p.leg > 1)
        for (const s of [-1, 1]) {
          const x = s * (p.x / 2 - w / 2),
            y = -p.y / 2 + 0.5;
          l.push(
            polygonSection(k, [
              [x - w / 2, y],
              [x + w / 2, y],
              [x + w / 2, y - p.leg * 0.8],
              [x, y - p.leg],
              [x - w / 2, y - p.leg * 0.8],
            ]),
          );
        }
      return extrudeAt(k, union2(k, l), p.t);
    },
  },
  seedTemplate: {
    name: 'Tohum ekim şablonu',
    group: B,
    search: 'fide aralık delik',
    fields: { x: f('Kenar', 150), a: f('Tohum aralığı', 30), d: f('Delik çapı', 10), t: f('Kalınlık', 3) },
    make: (k, p) => {
      all(p, 'x a d t');
      const n = Math.floor((p.x - p.d - 4) / p.a) + 1;
      if (n < 1 || n > 25 || p.a < p.d + 2) fail('Aralık ya da delik kenara uymuyor');
      const l = [];
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) l.push(circleSection(k, p.d / 2, (i - (n - 1) / 2) * p.a, (j - (n - 1) / 2) * p.a));
      return union(k, [
        extrudeAt(k, subtract2(k, roundedSection(k, p.x, p.x, 5), l), p.t),
        ...[-1, 1].map(s => subtract(k, roundedBox(k, 40, 4, 1.5, p.t + 14, 0, s * (p.x / 2 - 2)), [])),
      ]);
    },
  },
};
