// Vida, somun ve pullar. Çoğu satın alınır (metal: true): tasarımda yer tutar, çıktıya girmez. Ölçüler: ISO 4762, DIN 7991, ISO 7380, DIN 985, 6923, 1587, 562, 125, 9021, 913.
import { f, positive, TAU, METRIC, METRIC_SIZES, metricSize, threadRod, ceiling } from './primitives.js';
import * as A from './helpers.js';
const { cylinderAt, translated, union, subtract, revolveAt, extrudeAt } = A,
  B = 'Bağlantı',
  D = 'Delikler',
  options = l => ({ options: l.map(String) }),
  M = { options: METRIC_SIZES };
// silindir baş çapı, alyan ağzı · havşa baş çapı, baş yüksekliği · bombe baş çapı, yüksekliği, alyan
export const SOCKET_HEAD = {
  2: [3.8, 1.5],
  2.5: [4.5, 2],
  3: [5.5, 2.5],
  4: [7, 3],
  5: [8.5, 4],
  6: [10, 5],
  8: [13, 6],
  10: [16, 8],
  12: [18, 10],
  16: [24, 14],
};
export const COUNTERSUNK = {
  3: [6, 1.7, 2],
  4: [8, 2.3, 2.5],
  5: [10, 2.8, 3],
  6: [12, 3.3, 4],
  8: [16, 4.4, 5],
  10: [20, 5.5, 6],
  12: [24, 6.5, 8],
  16: [30, 7.5, 10],
};
export const BUTTON_HEAD = {
  3: [5.7, 1.65, 2],
  4: [7.6, 2.2, 2.5],
  5: [9.5, 2.75, 3],
  6: [10.5, 3.3, 4],
  8: [14, 4.4, 5],
  10: [17.5, 5.5, 6],
  12: [21, 6.6, 8],
  16: [28, 8.8, 10],
};
export const FIBER = { 3: 4, 4: 5, 5: 5, 6: 6, 8: 8, 10: 10, 12: 12, 16: 16 };
export const PASSAGE = { 2: 2.4, 2.5: 2.9, 3: 3.4, 4: 4.5, 5: 5.5, 6: 6.6, 8: 9, 10: 11, 12: 13.5, 16: 17.5 }; // ISO 273 orta
export const HEATSET = { 2: [3.2, 4], 3: [4, 6], 4: [5.6, 8.5], 5: [6.4, 10], 6: [8, 13], 8: [9.7, 13] };
const BLIND = { 4: [7, 3.2, 8], 5: [8, 4, 10], 6: [10, 5, 12], 8: [13, 6.5, 15], 10: [16, 8, 18], 12: [18, 10, 22] },
  FLANGE = {
    5: [8, 5, 11.8],
    6: [10, 6, 14.2],
    8: [13, 8, 17.9],
    10: [15, 10, 21.8],
    12: [18, 12, 26],
    16: [24, 16, 34.5],
  };
const SQUARE = { 3: [5.5, 1.8], 4: [7, 2.2], 5: [8, 2.7], 6: [10, 3.2], 8: [13, 4] },
  SET = { 2: 0.9, 2.5: 1.3, 3: 1.5, 4: 2, 5: 2.5, 6: 3, 8: 4, 10: 5, 12: 6, 16: 8 };
const WASHERS = {
  narrow: {
    2: [5, 0.3, 2.2],
    2.5: [6, 0.5, 2.7],
    3: [7, 0.5, 3.2],
    4: [9, 0.8, 4.3],
    5: [10, 1, 5.3],
    6: [12, 1.6, 6.4],
    8: [16, 1.6, 8.4],
    10: [20, 2, 10.5],
    12: [24, 2.5, 13],
    16: [30, 3, 17],
  },
  wideFit: {
    3: [9, 0.8, 3.2],
    4: [12, 1, 4.3],
    5: [15, 1.2, 5.3],
    6: [18, 1.6, 6.4],
    8: [24, 2, 8.4],
    10: [30, 2.5, 10.5],
    12: [37, 3, 13],
    16: [50, 3, 17],
  },
};
export const LENGTHS = [4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 120];
const realThreadField = f('Gerçek diş', false),
  lookup = (t, m, name) => {
    if (!t[m]) throw new Error(`${name} M${String(m).replace('.', ',')} ölçüsünde yok`);
    return t[m];
  };
// Gövde: sade gösterimde dişler halka halka, gerçek dişte sarmal. z0'dan yukarı
export function body(k, m, len, z0, real) {
  const s = metricSize(m),
    r = m / 2,
    end = r - s.step * 0.6;
  if (real)
    return translated(
      k,
      k.trash(threadRod(k, +m, s.step, len, -0.05).intersect(cylinderAt(k, r + len, len, 0, 0, 0, end))),
      0,
      0,
      z0,
    );
  const n = Math.floor((len - s.step) / s.step);
  if (n > 70 || n < 1) return cylinderAt(k, r, len, 0, 0, z0);
  const p = [
    [0, 0],
    [r - s.step * 0.5, 0],
  ];
  for (let i = 0; i < n; i++) {
    const z = (i + 0.5) * s.step + s.step * 0.1;
    p.push([r - s.step * 0.5, z], [r, z + s.step * 0.4], [r, z + s.step * 0.5]);
  }
  p.push([end, len], [0, len]);
  return translated(k, k.trash(k.M.revolve([p], 32)), 0, 0, z0);
}
const hexKey = (k, s, h) => A.hexPrism(k, s, h + 0.01, 0, 0, -0.01);
export function drawHead(k, type, m) {
  if (type === 'countersunk') {
    const [d, h, s] = lookup(COUNTERSUNK, m, 'Havşa başlı vida');
    return [
      subtract(
        k,
        union(k, [cylinderAt(k, d / 2, 0.25), cylinderAt(k, d / 2, h - 0.24, 0, 0, 0.24, m / 2)]),
        hexKey(k, s, h * 0.62),
      ),
      h,
    ];
  }
  if (type === 'buttonHead') {
    const [d, h, s] = lookup(BUTTON_HEAD, m, 'Bombe başlı vida'),
      n = 12,
      p = [[0, 0]];
    for (let i = 0; i <= n; i++) {
      const a = ((i / n) * TAU) / 4;
      p.push([(d / 2) * (0.45 + 0.55 * Math.sin(a)), h * 0.85 * (1 - Math.cos(a))]);
    }
    p.push([d / 2, h], [0, h]);
    return [subtract(k, revolveAt(k, p), hexKey(k, s, h * 0.6)), h];
  }
  if (type === 'hexagon') {
    const s = metricSize(m);
    return [A.hexPrism(k, s.sw, s.head), s.head];
  }
  const [d, s] = SOCKET_HEAD[m];
  return [
    subtract(
      k,
      union(k, [
        cylinderAt(k, d / 2 - m * 0.06, m * 0.06 + 0.001, 0, 0, 0, d / 2),
        cylinderAt(k, d / 2, m * 0.94, 0, 0, m * 0.06),
      ]),
      hexKey(k, s, m * 0.55),
    ),
    +m,
  ];
}
const screw = (name, type, search, l) => ({
  name,
  group: B,
  metal: true,
  search,
  len: [0, 0, 'len'],
  fields: { m: f('Metrik (M)', 4, options(l)), len: f('Boy', 16), real: realThreadField },
  make: (k, p) => {
    positive(p.len, 'Boy');
    const [b, h] = drawHead(k, type, p.m),
      n = type === 'countersunk' ? p.len - h : p.len;
    if (n < 1) throw new Error('Boy baş için kısa');
    return union(k, [b, body(k, p.m, n + 0.01, h - 0.01, p.real)]);
  },
});
const innerHole = (k, m, h, s = 1) => {
  const r = m / 2,
    a = Math.min(r * 0.12, h * 0.2) * s;
  return union(k, [
    cylinderAt(k, r * 0.92, h + 2, 0, 0, -1),
    cylinderAt(k, r + a, a * 2, 0, 0, -0.01, r * 0.92),
    cylinderAt(k, r * 0.92, a * 2, 0, 0, h - a * 2 + 0.01, r + a),
  ]);
};
const chamferedHex = (k, sw, h) =>
  k.trash(
    A.hexPrism(k, sw, h).intersect(
      union(k, [
        cylinderAt(k, sw / 2, sw * 0.05 + 0.001, 0, 0, 0, sw / Math.sqrt(3) + 0.01),
        cylinderAt(k, sw / Math.sqrt(3) + 0.01, h - sw * 0.1, 0, 0, sw * 0.05),
        cylinderAt(k, sw / Math.sqrt(3) + 0.01, sw * 0.05 + 0.001, 0, 0, h - sw * 0.05 - 0.001, sw / 2),
      ]),
    ),
  );
const keyNames = t => Object.keys(t).sort((a, b) => a - b);

// Akıllı vida yuvası: z=0 vidanın girdiği yüz, malzemenin içi yukarı. Baş yuvası, geçiş deliği ve uçtaki tutunma tek kesicidir
export const SOCKET_HEADS = {
  socketHead: 'Silindir baş, gömülü',
  countersunk: 'Havşa baş, gömülü',
  hexagon: 'Altıgen baş, gömülü',
  top: 'Silindir baş, yüzeyde',
  buttonHead: 'Bombe baş, yüzeyde',
};
export const SOCKET_ENDS = {
  nut: 'Somun yuvası',
  heatset: 'Pirinç somun (ısıyla gömülür)',
  tapHole: 'Plastiğe doğrudan',
  outer: 'Basılı diş',
  backlash: 'Yalnız delik',
};
export function headSize(press, m) {
  if (press === 'countersunk') {
    const [d, h] = lookup(COUNTERSUNK, m, 'Havşa başlı vida');
    return { r: d / 2 + 0.2, h: 0.35 + d / 2 + 0.2 - PASSAGE[m] / 2, screw: 'countersunkScrew', sit: 0.1, head: h };
  }
  if (press === 'hexagon') {
    const s = metricSize(m);
    return { r: s.sw / Math.sqrt(3) + 0.2, h: s.head + 0.3, screw: 'hexBolt', sit: 0.3, head: s.head };
  }
  if (press === 'buttonHead') {
    const [d, h] = lookup(BUTTON_HEAD, m, 'Bombe başlı vida');
    return { r: d / 2, h: 0, screw: 'buttonHeadScrew', sit: -h, head: h };
  }
  const [d] = SOCKET_HEAD[m];
  return press === 'top'
    ? { r: d / 2, h: 0, screw: 'socketScrew', sit: -m, head: +m }
    : { r: d / 2 + 0.25, h: +m + 0.3, screw: 'socketScrew', sit: 0.3, head: +m };
}

export default {
  socketScrew: screw('İmbus vida, metal', 'socketHead', 'alyan silindir baş metrik m3 m4 cıvata hazır', METRIC_SIZES),
  countersunkScrew: screw(
    'Havşa başlı vida',
    'countersunk',
    'gömme konik baş alyan metrik m3 m4',
    keyNames(COUNTERSUNK),
  ),
  buttonHeadScrew: screw('Bombe başlı vida', 'buttonHead', 'mercimek yuvarlak baş alyan metrik', keyNames(BUTTON_HEAD)),
  hexBolt: screw('Altıgen cıvata, metal', 'hexagon', 'anahtar başlı metrik', METRIC_SIZES),
  setScrew: {
    name: 'Setskur',
    group: B,
    metal: true,
    search: 'başsız set vidası kasnak mil sabitleme grub',
    len: [0, 0, 'len'],
    fields: { m: f('Metrik (M)', 3, M), len: f('Boy', 6), real: realThreadField },
    make: (k, p) => {
      positive(p.len, 'Boy');
      return subtract(k, body(k, p.m, p.len, 0, p.real), hexKey(k, SET[p.m], Math.min(p.len * 0.5, p.m)));
    },
  },
  woodScrew: {
    name: 'Sunta vidası',
    group: B,
    metal: true,
    search: 'ahşap ağaç plastik sac vida yıldız',
    len: [0, 0, 'len'],
    fields: { d: f('Çap', 4), len: f('Boy', 30) },
    make: (k, p) => {
      positive(p.d, 'Çap');
      positive(p.len, 'Boy');
      const d = p.d,
        h = d * 0.55,
        a = d * 0.45,
        n = Math.min(80, Math.floor((p.len - h - d) / a));
      if (n < 2) throw new Error('Boy çapa göre kısa');
      const q = [
        [0, 0],
        [d, 0],
        [d, 0.2],
        [d * 0.32, h],
      ];
      for (let i = 0; i < n; i++) {
        const z = h + (i + 0.3) * a;
        q.push([d * 0.32, z], [d / 2, z + a * 0.45], [d * 0.32, z + a * 0.9]);
      }
      q.push([d * 0.3, p.len - d], [0, p.len]);
      const y = [A.block(k, d * 1.05, d * 0.22, h, 0, 0, -0.01), A.block(k, d * 0.22, d * 1.05, h, 0, 0, -0.01)];
      return subtract(k, k.trash(k.M.revolve([q], 32)), y);
    },
  },
  nutMetal: {
    name: 'Somun, metal',
    group: B,
    metal: true,
    search: 'altıgen metrik hazır m3 m4',
    fields: { m: f('Metrik (M)', 4, M) },
    make: (k, p) => {
      const s = metricSize(p.m);
      return subtract(k, chamferedHex(k, s.sw, s.nut), innerHole(k, p.m, s.nut));
    },
  },
  lockNut: {
    name: 'Fiberli somun',
    group: B,
    metal: true,
    search: 'kilitli nyloc gevşemez',
    fields: { m: f('Metrik (M)', 4, options(keyNames(FIBER))) },
    make: (k, p) => {
      const s = metricSize(p.m),
        h = FIBER[p.m];
      return subtract(
        k,
        union(k, [chamferedHex(k, s.sw, h * 0.72), cylinderAt(k, s.sw * 0.44, h * 0.3, 0, 0, h * 0.7, s.sw * 0.38)]),
        innerHole(k, p.m, h),
      );
    },
  },
  flangeNut: {
    name: 'Flanşlı somun',
    group: B,
    metal: true,
    search: 'pullu tırtıklı',
    fields: { m: f('Metrik (M)', 6, options(keyNames(FLANGE))) },
    make: (k, p) => {
      const [sw, h, d] = FLANGE[p.m];
      return subtract(
        k,
        union(k, [
          cylinderAt(k, d / 2, h * 0.18),
          cylinderAt(k, d / 2, h * 0.22, 0, 0, h * 0.179, sw / 2),
          chamferedHex(k, sw, h),
        ]),
        innerHole(k, p.m, h),
      );
    },
  },
  capNut: {
    name: 'Kör somun',
    group: B,
    metal: true,
    search: 'kapalı kubbe şapkalı',
    fields: { m: f('Metrik (M)', 5, options(keyNames(BLIND))) },
    make: (k, p) => {
      const [sw, t, h] = BLIND[p.m],
        r = sw * 0.47,
        q = [
          [0, 0],
          [r, 0],
          [r, t],
        ];
      for (let i = 1; i <= 12; i++) {
        const a = ((i / 12) * TAU) / 4;
        q.push([Math.max(0, r * Math.cos(a)), t + (h - t) * Math.sin(a)]);
      }
      return subtract(
        k,
        union(k, [A.hexPrism(k, sw, t), k.trash(k.M.revolve([q], 48))]),
        cylinderAt(k, p.m * 0.46, h * 0.68, 0, 0, -0.01),
      );
    },
  },
  squareNut: {
    name: 'Kare somun',
    group: B,
    metal: true,
    search: 'dört köşe ince yan yuva',
    fields: { m: f('Metrik (M)', 3, options(keyNames(SQUARE))) },
    make: (k, p) => {
      const [w, h] = SQUARE[p.m];
      return subtract(k, A.block(k, w, w, h), innerHole(k, p.m, h));
    },
  },
  heatsetInsert: {
    name: 'Pirinç somun',
    group: B,
    metal: true,
    search: 'insert ısıl gömme lehim havya',
    fields: { m: f('Metrik (M)', 3, options(keyNames(HEATSET))) },
    make: (k, p) => {
      const [d, h] = HEATSET[p.m],
        n = Math.max(16, Math.round(d * 5)),
        t = r =>
          extrudeAt(
            k,
            A.polygonSection(
              k,
              Array.from({ length: n * 2 }, (_, i) => {
                const a = (i / n / 2) * TAU,
                  q = i % 2 ? r : r + 0.28;
                return [q * Math.cos(a), q * Math.sin(a)];
              }),
            ),
            h * 0.36,
          );
      return subtract(
        k,
        union(k, [
          cylinderAt(k, d / 2 - 0.05, h),
          translated(k, t(d / 2), 0, 0, h * 0.08),
          translated(k, t(d / 2), 0, 0, h * 0.54),
        ]),
        innerHole(k, p.m, h),
      );
    },
  },
  washerMetal: {
    name: 'Metrik pul',
    group: B,
    metal: true,
    search: 'rondela geniş',
    fields: {
      m: f('Metrik (M)', 4, M),
      kind: f('Biçim', 'narrow', {
        options: [
          ['narrow', 'Normal'],
          ['wideFit', 'Geniş'],
        ],
      }),
    },
    make: (k, p) => {
      const [d, h, i] = lookup(WASHERS[p.kind], p.m, 'Geniş pul');
      return subtract(k, cylinderAt(k, d / 2, h), cylinderAt(k, i / 2, h + 2, 0, 0, -1));
    },
  },
  springWasher: {
    name: 'Yaylı pul',
    group: B,
    metal: true,
    search: 'rondela gevşemez kesik',
    fields: { m: f('Metrik (M)', 5, M) },
    make: (k, p) => {
      const m = +p.m,
        b = m * 0.32 + 0.5,
        h = m * 0.25 + 0.2,
        i = m + 0.2;
      return subtract(k, cylinderAt(k, i / 2 + b, h), [
        cylinderAt(k, i / 2, h + 2, 0, 0, -1),
        k.trash(A.block(k, b * 3, h * 0.35 + 0.15, h + 2, i / 2 + b, 0, -1).rotate([0, 0, 12])),
      ]);
    },
  },
  screwPocket: {
    name: 'Vida yuvası',
    group: D,
    hole: true,
    inverse: true,
    search: 'akıllı vida gömme baş geçiş somun yuvası pirinç',
    len: [0, 0, 'z'],
    fields: {
      m: f('Metrik (M)', 4, M),
      head: f('Baş', 'socketHead', { options: Object.entries(SOCKET_HEADS) }),
      end: f('Tutunma', 'nut', { options: Object.entries(SOCKET_ENDS) }),
      hold: f('Geçiş boyu', 8),
      z: f('Toplam derinlik', 20),
      h: f('Uç yuvası', 4, { min: 0 }),
    },
    make(k, p) {
      positive(p.z, 'Toplam derinlik');
      positive(p.hold, 'Geçiş boyu');
      const m = +p.m,
        s = metricSize(m),
        o = headSize(p.head, m),
        g = PASSAGE[m] / 2,
        l = [],
        e = 0.01,
        hold = p.end === 'backlash' || p.end === 'nut' ? p.z : Math.min(p.hold, p.z),
        a = hold > 0.06 ? hold - e : -e; // geçiş yoksa delik yüzeyden başlar
      if (o.h && o.h > p.z - 0.4) throw new Error('Baş yuvası derinlikten büyük');
      if ((p.end !== 'tapHole' && p.end !== 'outer' && p.end !== 'heatset') || p.hold > 0.05)
        l.push(cylinderAt(k, g, hold + e, 0, 0, -e));
      if (o.h)
        l.push(
          p.head === 'countersunk'
            ? union(k, [cylinderAt(k, o.r, 0.35 + 2 * e, 0, 0, -e), cylinderAt(k, o.r, o.r - g, 0, 0, 0.35, g)])
            : cylinderAt(k, o.r, o.h + e, 0, 0, -e),
        );
      if (p.end === 'nut' && p.h > 0) {
        if (p.h > p.z) throw new Error('Uç yuvası derinlikten büyük');
        l.push(A.hexPrism(k, s.sw + 0.3, p.h + e, 0, 0, p.z - p.h));
        if (p.z - p.h > o.h + 1.6)
          l.push(
            k.trash(
              ceiling(k, k.trash(k.C.circle((s.sw + 0.3) / Math.sqrt(3), 6)), g, 0)
                .mirror([0, 0, 1])
                .translate([0, 0, p.z - p.h]),
            ),
          );
      } // basamaklı tavan: yuva alta bakınca desteksiz basılır
      if (p.end === 'tapHole') l.push(cylinderAt(k, (m - s.step + 0.1) / 2, p.z - a, 0, 0, a));
      if (p.end === 'heatset') {
        const [d, h] = lookup(HEATSET, m, 'Pirinç somun');
        l.push(
          cylinderAt(k, d / 2, Math.min(h + 0.5, p.z - hold) + hold - a, 0, 0, a),
          cylinderAt(k, d / 2 + 0.4, 0.5, 0, 0, a, d / 2),
          cylinderAt(k, g, p.z - a, 0, 0, a),
        );
      }
      if (p.end === 'outer') {
        const h = p.z - hold,
          c = threadRod(k, m, s.step, h + 2 * s.step, 0.2);
        l.push(translated(k, k.trash(c.trimByPlane([0, 0, 1], s.step)), 0, 0, a - s.step));
      }
      return k.trash(union(k, l).trimByPlane([0, 0, -1], -p.z - e));
    },
  },
};
