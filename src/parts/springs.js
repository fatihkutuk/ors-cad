// Yaylar, yuvaları ve yayla çalışan parçalar. Metal yaylar satın alınır, çıktıya girmez.
// Takımlar önce yerine takılı halde kurulur (TAKIM), sonra basılacak duruşa çevrilip yan yana dizilir; sınama takılı hali ölçer.
import { f, positive, TAU } from './primitives.js';
import * as A from './helpers.js';
const {
    block,
    cylinderAt,
    extrudeAt,
    union,
    subtract,
    translated,
    rotated,
    roundedBox,
    circleSection,
    rectSection,
    polygonSection,
    subtract2,
    union2,
    roundedSection,
    revolveAt,
    rodX,
    rodY,
  } = A,
  G = 'Yaylı parçalar',
  CORNERS = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ],
  TWO = [-1, 1],
  fail = (k, s) => {
    if (k) throw new Error(s);
  },
  all = (p, l) => l.split(' ').forEach(a => positive(p[a], 'Ölçü')),
  envelope = (k, l) => k.trash(k.C.hull(l)),
  shell = (k, l) => k.trash(k.M.hull(l));
const cross3 = (a, b, s = 1) => a.map((v, i) => v + b[i] * s),
  dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  crossProduct = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit3 = a => {
    const u = Math.hypot(...a) || 1;
    return a.map(v => v / u);
  };
/** Noktalardan geçen yuvarlak tel. Kesit yol boyunca burulmadan taşınır */
export function wire(k, P, r) {
  const n = P.length - 1,
    T = P.map((_, i) => unit3(cross3(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)], -1))),
    N = [],
    B = [];
  let u = unit3(crossProduct(T[0], Math.abs(T[0][2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  for (let i = 0; i <= n; i++) {
    u = unit3(cross3(u, T[i], -dot3(u, T[i])));
    N.push(u);
    B.push(crossProduct(T[i], u));
  }
  return k.trash(
    k.trash(k.M.extrude(k.trash(k.C.circle(r, 14)), n, n - 1)).warp(v => {
      const i = Math.min(n, Math.max(0, Math.round(v[2]))),
        x = v[0],
        y = v[1];
      for (let j = 0; j < 3; j++) v[j] = P[i][j] + N[i][j] * x + B[i][j] * y;
    }),
  );
}
const helixAngle = (R, u0, u1, z, a = 28) => {
  const n = Math.max(2, Math.ceil((u1 - u0) * a));
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = u0 + ((u1 - u0) * i) / n;
    return [R * Math.cos(u * TAU), R * Math.sin(u * TAU), z(u)];
  });
};
const soften = (P, n = 3) => {
  for (let i = 0; i < n; i++)
    P = [
      P[0],
      ...P.slice(1).flatMap((q, j) => [
        cross3(
          P[j].map(v => v * 0.75),
          q,
          0.25,
        ),
        cross3(
          P[j].map(v => v * 0.25),
          q,
          0.75,
        ),
      ]),
      P.at(-1),
    ];
  return P;
};
const checkWire = p => {
  all(p, 'd t');
  fail(p.t < 0.2, 'Tel en az 0,2 mm olmalı');
  fail(p.d < p.t * 4, 'Dış çap telin en az 4 katı olmalı');
  return (p.d - p.t) / 2;
};
const ear = (k, R, a, h, v = 3.4) => ({
  extra: extrudeAt(k, envelope(k, [circleSection(k, 5, -a), circleSection(k, 5, a), circleSection(k, R)]), h),
  cut: TWO.map(s => cylinderAt(k, v / 2, h + 2, s * a, 0, -1)),
});
/** Takılı parçaları basılacak duruşa çevirip x boyunca dizer */
const lineUp = (k, l) => {
  let x = 0;
  const r = l.map(({ m, b = [0, 0, 0] }) => {
    const q = rotated(k, m, ...b),
      o = q.boundingBox(),
      s = translated(k, q, x - o.min[0], -(o.min[1] + o.max[1]) / 2, -o.min[2]);
    x += o.max[0] - o.min[0] + 4;
    return s;
  });
  return translated(k, union(k, r), -(x - 4) / 2, 0, 0);
};
const FRONT = 0.9; // takılı yay boyu / serbest boy: yay hafifçe sıkışık durur

export const KITS = {
  // s: basılan yol. Ortadaki M3 vida kovana girer, başı ayakta kayar; ayak düşmez, yay sıkışır
  springFoot(k, p, s = 0) {
    all(p, 'yd yl stroke');
    const rb = p.yd / 2 + 0.4,
      r1 = rb + 2,
      tb = 5.2 + p.stroke,
      L = p.yl * FRONT,
      a = L - p.stroke,
      b = p.stroke + 8,
      ri = r1 + 0.3,
      R = ri + 2,
      zp = tb + L - s;
    fail(p.yd < 8, 'Ortadan vida geçtiği için yay dış çapı en az 8 mm olmalı');
    fail(p.stroke > p.yl * 0.5, 'Çalışma yolu yay boyunun yarısını geçmemeli');
    fail(tb + a - b < 1, 'Yay bu yol için kısa: yay boyunu artır ya da yolu azalt');
    const q = ear(k, R, R + 5, 5);
    return [
      {
        m: subtract(
          k,
          union(k, [cylinderAt(k, r1, tb), subtract(k, cylinderAt(k, r1, tb + a), cylinderAt(k, rb, 99, 0, 0, tb))]),
          [
            cylinderAt(k, 1.7, 99, 0, 0, -1),
            cylinderAt(k, 3.2, 4.2 + p.stroke, 0, 0, -1),
            cylinderAt(k, 3.2, 1.51, 0, 0, 3.19 + p.stroke, 1.7),
          ],
        ),
      },
      {
        m: translated(
          k,
          subtract(
            k,
            union(k, [q.extra, subtract(k, cylinderAt(k, R, b, 0, 0, -b), cylinderAt(k, ri, b + 1, 0, 0, -b - 1))]),
            [...q.cut, cylinderAt(k, 1.3, 99, 0, 0, -1)],
          ),
          0,
          0,
          zp,
        ),
        b: [180, 0, 0],
      },
    ];
  },
  // s: çekilen yol. Pim ucu deliğe girer, topuzdan çekilince çıkar
  springPlunger(k, p, s = 0) {
    all(p, 'd long stroke yd yl');
    const r = p.d / 2,
      rb = p.yd / 2 + 0.3,
      rc = rb - 0.25,
      rk = Math.min(r - 0.5, p.yd / 2 - 1.8),
      R = rb + 2.4,
      z1 = 3.05,
      zc = z1 + rc - r + 1.5,
      zB = zc + p.yl * FRONT,
      zE = zB + 5;
    fail(rk < 1.9, 'Pim ve yay, arkadaki vida için ince: pim en az 5 mm, yay dış çapı en az 7,5 mm olmalı');
    fail(rc < r + 1, 'Yay dış çapı pimden en az 2,5 mm büyük olmalı');
    fail(p.stroke > p.yl * 0.5, 'Çalışma yolu yay boyunun yarısını geçmemeli');
    fail(p.stroke < p.long, 'Pim tamamen çekilemez: çalışma yolu pim çıkıntısından kısa olmamalı');
    const u = Math.min(p.end === 'konik' ? r * 0.6 : 1, p.long),
      q = ear(k, R, R + 5, 4);
    const set = () => rodX(k, 1.25, 2 * R + 9, 0, 0, zB + 2.5);
    /* iki yandan M3 setskur: tapa yayın itmesiyle çıkmaz */ const body = subtract(
      k,
      union(k, [q.extra, cylinderAt(k, R, zE)]),
      [
        ...q.cut,
        set(),
        revolveAt(k, [
          [0, -1],
          [r + 0.2, -1],
          [r + 0.2, 3],
          [rb, 3 + rb - r - 0.2],
          [rb, zE + 1],
          [0, zE + 1],
        ]),
      ],
    );
    const dowelPin = subtract(
      k,
      revolveAt(k, [
        [0, -p.long],
        [r - u, -p.long],
        [r, u - p.long],
        [r, z1],
        [rc, z1 + rc - r],
        [rc, zc],
        [rk, zc],
        [rk, zE + 8],
        [0, zE + 8],
      ]),
      cylinderAt(k, 1.25, 9, 0, 0, zE + 0),
    );
    const pipePlug = subtract(k, union(k, [cylinderAt(k, rb - 0.08, 5.01, 0, 0, zB), cylinderAt(k, R, 2, 0, 0, zE)]), [
        cylinderAt(k, rk + 0.25, 99, 0, 0, 0),
        set(),
      ]),
      top = subtract(
        k,
        union(k, [shell(k, [cylinderAt(k, R - 0.6, 8, 0, 0, zE + 2.7), cylinderAt(k, R + 0.4, 6, 0, 0, zE + 3.7)])]),
        [cylinderAt(k, rk + 0.15, 5.4, 0, 0, zE + 2.6), cylinderAt(k, 1.7, 99, 0, 0, zE)],
      );
    return [
      { m: body },
      { m: translated(k, dowelPin, 0, 0, s) },
      { m: pipePlug, b: [180, 0, 0] },
      { m: translated(k, top, 0, 0, s), b: [180, 0, 0] },
    ];
  },
  // Dört köşesi yaylı ayar tablası; vidayı sıkınca o köşe iner
  springLeveler(k, p, s = 0) {
    all(p, 'x y t yd yl');
    const a = p.yd / 2 + 3,
      rb = p.yd / 2 + 0.4,
      dr = Math.min(2.4, p.t - 1.8),
      kx = p.x / 2 - a,
      ky = p.y / 2 - a,
      z = p.t - 2 * dr + p.yl * FRONT + p.t - s;
    fail(p.t < 3.6, 'Plaka en az 3,6 mm olmalı');
    fail(kx < a || ky < a, 'Plaka dört yaya göre küçük');
    const pl = top =>
      subtract(
        k,
        roundedBox(k, p.x, p.y, Math.min(4, a), p.t),
        CORNERS.flatMap(([i, j]) => [
          cylinderAt(k, 1.7, 99, i * kx, j * ky, -1),
          top ? cylinderAt(k, rb, dr + 1, i * kx, j * ky, -1) : cylinderAt(k, rb, 9, i * kx, j * ky, p.t - dr),
          ...(top ? [cylinderAt(k, 1.7, 1.51, i * kx, j * ky, p.t - 1.5, 3.2)] : []),
        ]),
      );
    return [{ m: pl(false) }, { m: translated(k, pl(true), 0, 0, z), b: [180, 0, 0] }];
  },
  // Kızak yayla itilir, kayış kendiliğinden gerilir. s: yayın sıkışması
  springTensioner(k, p, s = 0) {
    all(p, 'yd yl stroke');
    const h = p.yd + 1.5,
      w = p.yd + 5,
      e = 3,
      ls = Math.max(22, p.yl * 0.4 + 14, p.stroke + 15),
      dp = p.yl * 0.4,
      L = 5 + (p.yl * FRONT - dp - 2) + ls,
      m = h * 0.5,
      W = w + 2 * m + 2 * e,
      za = e + 0.3 + p.yd / 2 + 0.4,
      tr = (o, y0, y1) => {
        const g = y => w / 2 - o + (e + h - y) * 0.5;
        return polygonSection(k, [
          [-g(y0), y0],
          [g(y0), y0],
          [g(y1), y1],
          [-g(y1), y1],
        ]);
      };
    fail(p.stroke > p.yl * FRONT - dp - 2, 'Çalışma yolu bu yayda çok');
    const lengthen = (c, x0, x1) => translated(k, rotated(k, k.trash(k.M.extrude(c, x1 - x0)), 90, 0, 90), x0, 0, 0);
    const base = subtract(k, translated(k, block(k, L, W, e + h), L / 2, 0, 0), [
      lengthen(tr(0, e, e + h + 1), 5, L + 1),
      rodX(k, p.yd / 2 + 0.4, 4, 5, 0, za),
      ...[12, L - 9].flatMap(x => [cylinderAt(k, 2.2, 9, x, 0, -1), cylinderAt(k, 2.2, 2.21, x, 0, e - 2.2, 4.4)]),
    ]);
    const xs = L - p.stroke - 7.5,
      zs = e + h * 0.5,
      halt = translated(
        k,
        subtract(k, base, translated(k, rotated(k, cylinderAt(k, 1.25, W, 0, 0, 0), -90, 0, 0), xs, w / 4, zs)),
        0,
        0,
        0,
      ),
      side = w / 2 - 0.25 + h * 0.25;
    /* yandan M3 vida kızağın kanalına girer, kızak dışarı kaçmaz */ const x0 = L - ls - s,
      mx = x0 + ls - 8,
      slider = subtract(
        k,
        union(k, [
          lengthen(tr(0.25, e + 0.3, e + h), x0, x0 + ls),
          translated(k, block(k, ls, w - 0.5, 4.01), x0 + ls / 2, 0, e + h - 0.01),
        ]),
        [
          rodX(k, p.yd / 2 + 0.4, 2 * dp, x0, 0, za),
          cylinderAt(k, 2.65, 99, mx, 0, 0),
          A.hexPrism(k, 8.3, 4.4, mx, 0, e),
          translated(k, block(k, p.stroke + 5, 6, 3.6), xs + p.stroke / 2 - s, side + 0.5, zs - 1.8),
        ],
      );
    return [{ m: halt }, { m: slider, b: [180, 0, 0] }];
  },
  // Kapı ve kapak sürgüsü: eğik uç kapanırken kendisi geri kaçar. s: geri çekilme
  springLatch(k, p, s = 0) {
    all(p, 'yd yl stroke');
    const b = p.yd + 5,
      dp = p.yl * 0.5,
      empty = p.yl * FRONT - dp,
      xv = dp + p.yd / 2 + 2.5,
      inner = xv + 12,
      Lb = inner + p.stroke,
      W = b + 0.5 + 16,
      L = 4 + empty + inner,
      H = 4 + b + 0.4,
      x0 = 4 + empty - s;
    fail(p.stroke > empty - 1, 'Dilin yolu bu yayda çok: yay boyunu artır ya da yolu azalt');
    fail(p.yd < 4, 'Yay dış çapı en az 4 mm olmalı');
    fail(p.strikePlate && p.stroke < 6, 'Dil karşılık plakasına yetişmiyor: çıkıntı en az 6 mm olmalı');
    const body = subtract(k, translated(k, block(k, L, W, H), L / 2, 0, 0), [
      translated(k, block(k, L, b + 0.5, 99), 4 + L / 2, 0, 4),
      extrudeAt(
        k,
        envelope(k, [circleSection(k, 2.3, 4 + empty + xv), circleSection(k, 2.3, 4 + empty + xv - p.stroke - 1)]),
        9,
        0,
        0,
        -1,
      ),
      ...[7, L - 7].flatMap(x =>
        TWO.flatMap(y => [
          cylinderAt(k, 1.7, 99, x, y * (W / 2 - 4), -1),
          cylinderAt(k, 3.2, 1.61, x, y * (W / 2 - 4), -0.01, 1.65),
        ]),
      ),
    ]);
    const slope = Math.min(p.stroke, b - 2.5),
      tongue = subtract(
        k,
        translated(
          k,
          sideExtrude2(
            k,
            [
              [0, 0],
              [Lb, 0],
              [Lb, b - slope],
              [Lb - slope, b],
              [0, b],
            ],
            b,
          ),
          x0,
          0,
          4.2,
        ),
        [
          translated(
            k,
            rotated(
              k,
              revolveAt(k, [
                [0, -1],
                [p.yd / 2 + 0.35, -1],
                [p.yd / 2 + 0.35, dp],
                [0.4, dp + p.yd / 2],
                [0, dp + p.yd / 2],
              ]),
              0,
              90,
              0,
            ),
            x0,
            0,
            4.2 + b / 2,
          ),
          cylinderAt(k, 1.65, 4.6, x0 + xv, 0, 4),
        ],
      );
    const zm = 4.2 + b / 2,
      strikePlate = subtract(
        k,
        translated(k, rotated(k, roundedBox(k, b + 8, b + 24, 2, 3), 0, 90, 0), L + 1.5, 0, zm),
        [
          translated(k, block(k, 9, b + 1.2, b + 1.2), L + 3, 0, zm - b / 2 - 0.6),
          ...TWO.map(y => rodX(k, 1.7, 9, L - 1, y * (b / 2 + 7), zm)),
        ],
      );
    return [{ m: body }, { m: tongue, b: [0, -90, 0] }, ...(p.strikePlate ? [{ m: strikePlate, b: [0, 90, 0] }] : [])];
  },
  // Model aracı ve robot için: yay iki tablanın arasında, mil kovanın içinde kayar
  damper(k, p, s = 0) {
    all(p, 'yd yl m');
    const rs = p.yd / 2 + 1.2,
      rk = p.yd / 2 - p.wire - 0.5,
      rm = rk - 1.9,
      re = p.m / 2 + 3,
      pipeTee = Math.max(6, p.m + 3),
      hk = Math.max(1, rs - pipeTee / 2, rs - re),
      zs = 2 * re + hk + 1.5,
      S = p.yl * FRONT - s,
      Lk = p.yl * 0.5,
      Lm = p.yl * 0.62;
    fail(rm < 1.4, 'Yay iç çapı mil ve kovan için dar: yay dış çapını artır ya da teli incelt');
    fail(p.yl < 24, 'Yay boyu en az 24 mm olmalı');
    const eye = () =>
      subtract(
        k,
        union(k, [
          block(k, 2 * re, pipeTee, 2 * re + 0.01),
          shell(k, [block(k, 2 * re, pipeTee, 0.01, 0, 0, 2 * re), cylinderAt(k, rs, 0.01, 0, 0, 2 * re + hk)]),
          cylinderAt(k, rs, 1.51, 0, 0, 2 * re + hk - 0.01),
        ]),
        rodY(k, p.m / 2 + 0.15, pipeTee + 9, 0, 0, re),
      );
    const sleeve = subtract(
        k,
        union(k, [eye(), cylinderAt(k, rk, Lk + 0.01, 0, 0, zs - 0.01)]),
        cylinderAt(k, rm + 0.25, 999, 0, 0, zs - hk * 0.6),
      ),
      shaft = union(k, [
        eye(),
        revolveAt(k, [
          [0, zs - 0.01],
          [rm, zs - 0.01],
          [rm, zs + Lm - 0.8],
          [rm - 0.8, zs + Lm],
          [0, zs + Lm],
        ]),
      ]);
    return [{ m: sleeve }, { m: translated(k, rotated(k, shaft, 180, 0, 0), 0, 0, 2 * zs + S), b: [180, 0, 0] }];
  },
  // İki eş çene; ortadan M4 cıvata geçer. a: çenenin açılması (derece)
  springClamp(k, p, a = 0) {
    all(p, 'front rear w yd');
    const w = p.w,
      front = p.front,
      ar = p.rear,
      g = 2.2,
      h = 8,
      xy = -ar * 0.62;
    fail(w < p.yd + 3, 'Genişlik yay çapından en az 3 mm büyük olmalı');
    fail(ar < 24 || front < 24, 'Kollar en az 24 mm olmalı');
    const c = union2(k, [
        polygonSection(k, [
          [-ar, g + 7],
          [-8, g],
          [front - 9, g],
          [front - 8, 0.1],
          [front, 0.1],
          [front, 5],
          [6, g + h + 2],
          [-8, g + h + 1],
          [-ar, g + 7 + h - 2],
        ]),
      ]),
      yy = g + (7 * (-8 - xy)) / (ar - 8);
    const jaw = subtract(
      k,
      union(k, [
        extrudeAt(k, c, w),
        extrudeAt(k, envelope(k, [circleSection(k, 6), rectSection(k, -6, g + 1, 12, 1)]), w / 2 - 0.2),
      ]),
      [
        cylinderAt(k, 2.15, 99, 0, 0, -1),
        extrudeAt(k, circleSection(k, 6.5), 99, 0, 0, w / 2 - 0.2),
        translated(k, rotated(k, A.teardropRodX(k, p.yd / 2 + 0.35, 8, 0, 0, 0), 0, 0, 90), xy, yy, w / 2),
        ...Array.from({ length: 3 }, (_, i) =>
          extrudeAt(
            k,
            k.trash(
              k
                .trash(k.C.square([1, 1], true))
                .rotate(45)
                .translate([front - 1.8 - i * 2.1, 0]),
            ),
            99,
            0,
            0,
            -1,
          ),
        ),
      ],
    );
    const mate = translated(k, rotated(k, jaw, 180, 0, 0), 0, 0, w);
    return [{ m: rotated(k, jaw, 0, 0, a) }, { m: rotated(k, mate, 0, 0, -a), b: [180, 0, 0] }];
  },
};
const sideExtrude2 = (k, p, w) => A.sideExtrude(k, polygonSection(k, p), w);
const spring = { yd: f('Yay dış çapı', 10), yl: f('Yay boyu (serbest)', 20) },
  kit =
    (name, search, field, extra = {}) =>
    t => ({ name, group: G, search, fields: field, ...extra, make: (k, p) => lineUp(k, KITS[t](k, p)) });
const build = (t, q) => ({ [t]: q(t) });
export default {
  compressionSpring: {
    name: 'Basma yayı, metal',
    group: G,
    metal: true,
    search: 'baskı yayı helezon spiral compression spring',
    len: ['d', 'd', 'l'],
    fields: { d: f('Dış çap', 10), t: f('Tel çapı', 1), l: f('Boy', 20), n: f('Çalışan sarım', 6) },
    make: (k, p) => {
      const R = checkWire(p),
        q = p.t * 1.02;
      fail(!(p.n >= 1 && p.n <= 40), 'Sarım 1 ile 40 arasında olmalı');
      const h = (p.l - p.t - 2 * q) / p.n;
      fail(h < q, `Yay bu boya sığmaz, tam kapanmış hali ${(p.t + (p.n + 2) * q).toFixed(1).replace('.', ',')} mm`);
      return translated(
        k,
        wire(
          k,
          helixAngle(R, 0, p.n + 2, u =>
            u < 1 ? u * q : u > p.n + 1 ? q + p.n * h + (u - p.n - 1) * q : q + (u - 1) * h,
          ),
          p.t / 2,
        ),
        0,
        0,
        p.t / 2,
      );
    },
  },
  tensionSpring: {
    name: 'Çekme yayı, metal',
    group: G,
    metal: true,
    search: 'kancalı gergi yayı extension spring',
    len: ['d', 'd', 0],
    fields: { d: f('Dış çap', 8), t: f('Tel çapı', 0.8), n: f('Sarım', 16), u: f('Uzama', 0, { min: 0 }) },
    make: (k, p) => {
      const R = checkWire(p);
      fail(!(p.n >= 2 && p.n <= 80), 'Sarım 2 ile 80 arasında olmalı');
      const h = p.t * 1.03 + p.u / p.n,
        z1 = p.n * h,
        channelWidth = (a, z, s) => {
          const e = [Math.cos(a), Math.sin(a)];
          return [
            [e[0] * R, e[1] * R, z + s * R * 0.5],
            ...Array.from({ length: 15 }, (_, i) => {
              const q = (i / 14) * 4.1;
              return [e[0] * R * Math.cos(q), e[1] * R * Math.cos(q), z + s * (R * 1.15 + R * Math.sin(q))];
            }),
          ];
        },
        P = [
          ...channelWidth(0, 0, -1).reverse(),
          ...helixAngle(R, 0, p.n, u => u * h, 24),
          ...channelWidth(p.n * TAU, z1, 1),
        ];
      return translated(k, wire(k, soften(P, 1), p.t / 2), 0, 0, R * 2.15 + p.t / 2);
    },
  },
  torsionSpring: {
    name: 'Burulma yayı, metal',
    group: G,
    metal: true,
    search: 'kurma mandal yayı torsion spring kol',
    fields: {
      d: f('Dış çap', 10),
      t: f('Tel çapı', 1),
      n: f('Sarım', 4, { whole: true }),
      a: f('Kollar arası açı', 90, { min: 0 }),
      l: f('Kol boyu', 20),
    },
    make: (k, p) => {
      const R = checkWire(p);
      positive(p.l, 'Kol boyu');
      const n = Math.round(p.n) + p.a / 360,
        h = p.t * 1.03;
      fail(n < 1 || n > 40, 'Sarım 1 ile 40 arasında olmalı');
      const a = n * TAU,
        P = helixAngle(R, 0, n, u => u * h),
        s = P[0],
        e = P.at(-1);
      return translated(
        k,
        wire(
          k,
          [
            [s[0], s[1] - p.l, s[2]],
            [s[0], s[1] - p.l / 2, s[2]],
            ...P,
            [e[0] - (Math.sin(a) * p.l) / 2, e[1] + (Math.cos(a) * p.l) / 2, e[2]],
            [e[0] - Math.sin(a) * p.l, e[1] + Math.cos(a) * p.l, e[2]],
          ],
          p.t / 2,
        ),
        0,
        0,
        p.t / 2,
      );
    },
  },
  springPocket: {
    name: 'Yay yuvası',
    group: G,
    hole: true,
    search: 'yay deliği basma yayı oturma cep pim',
    len: [0, 0, 'z'],
    fields: {
      yd: f('Yay dış çapı', 10),
      z: f('Derinlik', 8),
      dowelPin: f('Ortadaki pim çapı', 0, { min: 0 }),
      wire: f('Yay teli', 1, { showIf: ['dowelPin', '!0'] }),
      allowance: f('Boşluk', 0.4, { min: 0 }),
      chamfer: f('Ağız pahı', 0.6, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'yd z');
      const r = (p.yd + p.allowance) / 2,
        c = Math.min(p.chamfer, p.z * 0.4);
      fail(
        p.dowelPin > 0 && p.dowelPin > p.yd - 2 * p.wire - 0.2,
        `Pim yayın içine sığmaz, en çok ${(p.yd - 2 * p.wire - 0.2).toFixed(1).replace('.', ',')} mm olabilir`,
      );
      const g = revolveAt(k, [
        [0, 0],
        [r, 0],
        [r, p.z - c],
        [r + c, p.z],
        [0, p.z],
      ]);
      return p.dowelPin > 0
        ? subtract(
            k,
            g,
            revolveAt(k, [
              [0, -1],
              [p.dowelPin / 2, -1],
              [p.dowelPin / 2, p.z - 1.8],
              [Math.max(0.2, p.dowelPin / 2 - 0.8), p.z - 1],
              [0, p.z - 1],
            ]),
          )
        : g;
    },
  },
  springPin: {
    name: 'Yay oturma pimi',
    group: G,
    search: 'yay merkezleme tabla göbek',
    fields: {
      yd: f('Yay dış çapı', 10),
      wire: f('Yay teli', 1),
      h: f('Pim boyu', 6),
      v: f('Vida deliği', 3.4, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'yd wire h');
      const r = p.yd / 2 - p.wire - 0.2;
      fail(r < p.v / 2 + 1, 'Yay iç çapı vida deliği için dar');
      const g = revolveAt(k, [
        [0, 0],
        [p.yd / 2 + 2, 0],
        [p.yd / 2 + 2, 2.4],
        [r, 2.4],
        [r, 2.4 + p.h - 1],
        [r - 0.8, 2.4 + p.h],
        [0, 2.4 + p.h],
      ]);
      return p.v > 0 ? subtract(k, g, cylinderAt(k, p.v / 2, 999, 0, 0, -1)) : g;
    },
  },
  ...build(
    'springFoot',
    kit('Yaylı ayak', 'titreşim sönümleyici takoz esnek destek yaylı', { ...spring, stroke: f('Çalışma yolu', 6) }),
  ),
  ...build(
    'springPlunger',
    kit('Yaylı konum pimi', 'index plunger kilit pimi çekmeli yaylı destek fikstür', {
      d: f('Pim çapı', 6),
      long: f('Pim çıkıntısı', 8),
      stroke: f('Çalışma yolu', 8),
      end: f('Uç', 'flat', {
        options: [
          ['flat', 'Düz'],
          ['konik', 'Konik'],
        ],
      }),
      ...spring,
    }),
  ),
  ballDetent: {
    name: 'Bilyeli yaylı tutucu',
    group: G,
    search: 'ball detent bilya kademe tık çekmece kapak yaylı',
    fields: { b: f('Bilye çapı', 8), yl: f('Yay boyu (serbest)', 12), lug: f('Vida kulağı', true) },
    make: (k, p) => {
      all(p, 'b yl');
      fail(p.b < 4, 'Bilye en az 4 mm olmalı');
      const rb = p.b / 2 + 0.15,
        rl = p.b * 0.44,
        zc = p.yl * 0.85 + p.b / 2,
        T = zc + p.b * 0.2375 + 0.5,
        R = rb + 2.5,
        q = ear(k, R, R + 5, 3),
        y = revolveAt(k, [
          [0, -1],
          [rb, -1],
          [rb, T - 0.5 - rb + rl],
          [rl, T - 0.5],
          [rl, T + 1],
          [0, T + 1],
        ]);
      return subtract(k, p.lug ? union(k, [q.extra, cylinderAt(k, R, T)]) : cylinderAt(k, R, T), [
        y,
        ...(p.lug ? q.cut : []),
      ]);
    },
  },
  ...build(
    'springLeveler',
    kit('Yaylı ayar tablası', 'tabla ayarı seviye kamera sensör denge vidası yaylı destek', {
      x: f('En', 60),
      y: f('Boy', 60),
      t: f('Plaka kalınlığı', 5),
      ...spring,
    }),
  ),
  ...build(
    'springTensioner',
    kit('Yaylı kayış gergisi', 'gt2 kayış avara kızak rulman tensioner', {
      ...spring,
      stroke: f('Çalışma yolu', 6),
      yd: f('Yay dış çapı', 8),
      yl: f('Yay boyu (serbest)', 25),
    }),
  ),
  ...build(
    'springLatch',
    kit('Yaylı kapı dili', 'mandal sürgü kilit dolap kapak latch', {
      yd: f('Yay dış çapı', 6),
      yl: f('Yay boyu (serbest)', 25),
      stroke: f('Dilin çıkıntısı', 8),
      strikePlate: f('Karşılık plakası', true),
    }),
  ),
  ...build(
    'damper',
    kit('Yaylı amortisör', 'rc araba süspansiyon damper şok robot', {
      yd: f('Yay dış çapı', 14),
      wire: f('Yay teli', 1.2),
      yl: f('Yay boyu (serbest)', 40),
      m: f('Bağlantı vidası (M)', 3),
    }),
  ),
  ...build(
    'springClamp',
    kit('Yaylı kıskaç', 'mandal klips tutucu clamp pens', {
      front: f('Çene boyu', 40),
      rear: f('Kol boyu', 35),
      w: f('Genişlik', 14),
      yd: f('Yay dış çapı', 8),
    }),
  ),
  zigzagSpring: {
    name: 'Basılı zikzak yay',
    group: G,
    search: 'plastik yay esnek petg yaprak yay yerinde basılan',
    fields: {
      w: f('En', 30),
      n: f('Kıvrım', 5, { whole: true }),
      t: f('Et', 1.2),
      g: f('Kıvrım arası', 3.5),
      h: f('Yükseklik', 10),
      v: f('Vida deliği', 3.4, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'w t g h');
      const n = Math.round(p.n),
        s = p.t + p.g,
        a = p.w / 2 - s / 2 - p.t / 2;
      fail(n < 1 || n > 40, 'Kıvrım 1 ile 40 arasında olmalı');
      fail(p.t < 0.8, 'Et en az 0,8 mm olmalı');
      fail(a < 4, 'En, kıvrım arasına göre dar');
      const P = [
        [0, -s],
        [0, 0],
      ];
      for (let i = 0; i < n; i++) {
        const q = i % 2 ? -1 : 1;
        for (let j = 0; j <= 10; j++) {
          const u = -Math.PI / 2 + (j / 10) * Math.PI;
          P.push([q * (a + (s / 2) * Math.cos(u)), i * s + s / 2 + (s / 2) * Math.sin(u)]);
        }
      }
      P.push([0, n * s], [0, (n + 1) * s]);
      const c = P.map(q => circleSection(k, p.t / 2, ...q, 16)),
        pd = Math.max(8, p.v + 5),
        pl = y => roundedSection(k, Math.max(18, p.v + 8), pd, 2).translate([0, y]);
      const y0 = -s - pd / 2 + p.t / 2,
        y1 = (n + 1) * s + pd / 2 - p.t / 2,
        g = union2(k, [...c.slice(1).map((q, i) => envelope(k, [c[i], q])), k.trash(pl(y0)), k.trash(pl(y1))]);
      return translated(
        k,
        extrudeAt(
          k,
          p.v > 0
            ? subtract2(
                k,
                g,
                [y0, y1].map(y => circleSection(k, p.v / 2, 0, y)),
              )
            : g,
          p.h,
        ),
        0,
        (-n * s) / 2,
        0,
      );
    },
  },
  flexureStage: {
    name: 'Esnek paralel kızak',
    group: G,
    search: 'flexure yaprak yay ince ayar esnek yaylı tabla',
    fields: {
      x: f('En', 80),
      y: f('Boy', 44),
      h: f('Yükseklik', 8),
      t: f('Yaprak kalınlığı', 1),
      stroke: f('Hareket payı', 3),
      v: f('Vida deliği', 3.4),
    },
    make: (k, p) => {
      all(p, 'x y h t stroke v');
      const c = p.v + 5,
        ix = p.x - 2 * c,
        iy = p.y - 2 * c,
        o = iy - 2 * p.stroke,
        w = Math.max(p.v + 6, ix * 0.3),
        l = (ix - w) / 2;
      fail(o < p.v + 5, 'Boy, vida ve hareket payı için dar');
      fail(l < p.t * 10, `Yapraklar kısa kalıyor, eni en az ${Math.ceil(p.x + 2 * (p.t * 10 - l))} mm yap`);
      fail(p.t < 0.8, 'Yaprak en az 0,8 mm olmalı');
      return extrudeAt(
        k,
        union2(k, [
          subtract2(k, roundedSection(k, p.x, p.y, 3), [
            roundedSection(k, ix, iy, 1),
            ...CORNERS.map(([a, b]) => circleSection(k, p.v / 2, a * (p.x / 2 - c / 2), b * (p.y / 2 - c / 2))),
          ]),
          subtract2(k, roundedSection(k, w, o, 1), circleSection(k, p.v / 2)),
          ...TWO.map(s => rectSection(k, -ix / 2 - 0.5, s * (o / 2 - p.t / 2 - 1) - p.t / 2, ix + 1, p.t)).map(q =>
            subtract2(k, q, circleSection(k, p.v / 2)),
          ),
        ]),
        p.h,
      );
    },
  },
  flexureHinge: {
    name: 'Esnek menteşe',
    group: G,
    search: 'living hinge film menteşe pp petg kapak',
    fields: {
      x: f('Kanat', 20),
      y: f('Boy', 40),
      t: f('Kanat kalınlığı', 3),
      f: f('Esnek yer kalınlığı', 0.5),
      b: f('Esnek yer genişliği', 2),
      v: f('Vida deliği', 3.4, { min: 0 }),
    },
    make: (k, p) => {
      all(p, 'x y t f b');
      fail(p.f > p.t * 0.5, 'Esnek yer kanadın yarısından ince olmalı');
      fail(p.v > 0 && (p.x < p.v + 5 || p.y < 2 * p.v + 8), 'Kanat vidaya göre küçük');
      const g = A.sideExtrude(
        k,
        polygonSection(k, [
          [-p.b / 2 - p.x, 0],
          [p.b / 2 + p.x, 0],
          [p.b / 2 + p.x, p.t],
          [p.b / 2 + p.t - p.f, p.t],
          [p.b / 2, p.f],
          [-p.b / 2, p.f],
          [-p.b / 2 - p.t + p.f, p.t],
          [-p.b / 2 - p.x, p.t],
        ]),
        p.y,
      );
      return p.v > 0
        ? subtract(
            k,
            g,
            TWO.flatMap(a =>
              TWO.map(b => cylinderAt(k, p.v / 2, 99, a * (p.b / 2 + p.x * 0.6), b * (p.y / 2 - p.v / 2 - 2.5), -1)),
            ),
          )
        : g;
    },
  },
};
