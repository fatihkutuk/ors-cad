// Konektörlü kutu. Delikler kartın yayımlanmış mekanik çizimindeki yerlerden açılır; açıklıklar kapağa kadar çıkar, üstünü kapaktaki diller örter.
import { f, positive } from './primitives.js';
import * as A from './helpers.js';
const { block, cylinderAt, union, subtract, translated, roundedBox } = A,
  fail = s => {
    throw new Error(s);
  };
// Konektör: açıklık eni, karttan başlangıç yüksekliği, bitiş yüksekliği (kart üst yüzünden)
export const CONNECTORS = {
  usbb: [14, -1, 12.5],
  dc: [11, -1, 12.5],
  usbc: [12, -2, 5.5],
  mhdmi: [10, -2, 5],
  minihdmi: [14, -2, 5.5],
  musb: [11, -2, 5],
  voice: [9, -1, 8],
  dualUsb: [16.5, -1, 17.5],
  rj45: [18, -1, 15.5],
  sd: [15, -5, 0.5],
  hdmi: [18, -1.5, 8.5],
};
const PI = [
  [3.5, 3.5],
  [61.5, 3.5],
  [3.5, 52.5],
  [61.5, 52.5],
];
// a: alt kenar (x), s: sağ kenar (y), l: sol kenar (y). g: GPIO dizisi [x, y, en, boy]. ek: kartın sağından taşan anten, b[0] içindedir
export const ENCLOSURES = {
  pi5: {
    name: 'Raspberry Pi 5',
    b: [85, 56],
    v: 2.7,
    d: PI,
    a: [
      ['usbc', 11.2],
      ['mhdmi', 25.8],
      ['mhdmi', 39.2],
    ],
    s: [
      ['rj45', 10.2],
      ['dualUsb', 29.1],
      ['dualUsb', 47],
    ],
    l: [['sd', 28]],
    g: [32.5, 52.5, 52, 6.5],
  },
  pi4: {
    name: 'Raspberry Pi 4B',
    b: [85, 56],
    v: 2.7,
    d: PI,
    a: [
      ['usbc', 11.2],
      ['mhdmi', 26],
      ['mhdmi', 39.5],
      ['voice', 54],
    ],
    s: [
      ['dualUsb', 9],
      ['dualUsb', 27],
      ['rj45', 45.75],
    ],
    l: [['sd', 28]],
    g: [32.5, 52.5, 52, 6.5],
  },
  pi3: {
    name: 'Raspberry Pi 3B / 3B+',
    b: [85, 56],
    v: 2.7,
    d: PI,
    a: [
      ['musb', 10.6],
      ['hdmi', 32],
      ['voice', 53.5],
    ],
    s: [
      ['rj45', 10.25],
      ['dualUsb', 29],
      ['dualUsb', 47],
    ],
    l: [['sd', 28]],
    g: [32.5, 52.5, 52, 6.5],
  },
  zero2: {
    name: 'Raspberry Pi Zero 2 W',
    b: [65, 30],
    v: 2.7,
    d: [
      [3.5, 3.5],
      [61.5, 3.5],
      [3.5, 26.5],
      [61.5, 26.5],
    ],
    a: [
      ['minihdmi', 12.4],
      ['musb', 41.4],
      ['musb', 54],
    ],
    s: [],
    l: [['sd', 16.9]],
    g: [32.5, 26.5, 52, 6.5],
  },
  pico: {
    name: 'Raspberry Pi Pico / Pico 2',
    b: [51, 21],
    v: 2,
    d: [
      [2, 4.8],
      [49, 4.8],
      [2, 16.2],
      [49, 16.2],
    ],
    a: [],
    s: [],
    l: [['musb', 10.5]],
  },
  uno: {
    name: 'Arduino Uno R3',
    b: [68.6, 53.4],
    v: 3,
    d: [
      [14, 2.5],
      [15.2, 50.8],
      [66, 7.6],
      [66, 35.6],
    ],
    a: [],
    s: [],
    l: [
      ['usbb', 38.1],
      ['dc', 8.1],
    ],
  },
  unor4: {
    name: 'Arduino Uno R4 Minima / WiFi',
    b: [68.6, 53.4],
    v: 3,
    d: [
      [14, 2.5],
      [15.2, 50.8],
      [66, 7.6],
      [66, 35.6],
    ],
    a: [],
    s: [],
    l: [
      ['usbc', 38],
      ['dc', 8.2],
    ],
  },
  mega: {
    name: 'Arduino Mega 2560',
    b: [101.6, 53.4],
    v: 3,
    d: [
      [14, 2.5],
      [15.2, 50.8],
      [66, 7.6],
      [66, 35.6],
      [90.2, 50.8],
      [96.5, 2.5],
    ],
    a: [],
    s: [],
    l: [
      ['usbb', 38.1],
      ['dc', 8.1],
    ],
  },
  nano: { name: 'Arduino Nano / Nano Every', b: [45, 18], v: 0, d: [], a: [], s: [], l: [['musb', 9]] },
  nanoesp: { name: 'Arduino Nano ESP32', b: [43.2, 17.8], v: 0, d: [], a: [], s: [], l: [['usbc', 8.9]] },
  esp32: { name: 'ESP32 DevKit (30 bacak)', b: [51.8, 28.2], v: 0, d: [], a: [], s: [], l: [['musb', 14.1]] },
  nodemcu: { name: 'ESP8266 NodeMCU', b: [48.3, 25.4], v: 0, d: [], a: [], s: [], l: [['musb', 12.7]] },
  esp32s3: {
    name: 'ESP32-S3 DevKitC-1',
    b: [69, 25.4],
    extra: 6.3,
    middle: 0,
    v: 0,
    d: [],
    a: [],
    s: [],
    l: [
      ['usbc', 6],
      ['usbc', 19.4],
    ],
  },
  esp32c3: { name: 'ESP32-C3 SuperMini', b: [22.5, 18], v: 0, d: [], a: [], s: [], l: [['usbc', 9]] },
  d1mini: { name: 'Wemos D1 mini (USB-C)', b: [34.3, 25.4], v: 0, d: [], a: [], s: [], l: [['usbc', 12.7]] },
  bluepill: { name: 'STM32 Blue Pill', b: [53, 22.5], v: 0, d: [], a: [], s: [], l: [['musb', 11.25]] },
};
const FAN = { 25: [20, 23, 2.9], 30: [24, 28, 3.3], 40: [32, 38, 3.4] };
export function makeEnclosure(k, p) {
  const K = ENCLOSURES[p.board],
    [X, Y] = K.b,
    e = positive(p.wall, 'Duvar'),
    g = positive(p.g, 'Kart çevresi boşluk'),
    leg = Math.max(positive(p.leg, 'Ayak yüksekliği'), p.pin ? 9 : 0),
    top = positive(p.top, 'Kart üstü boşluk'),
    pcb = 1.6,
    z0 = e + leg + pcb,
    H = z0 + top,
    ix = X + 2 * g,
    iy = Y + 2 * g,
    W = ix + 2 * e,
    D = iy + 2 * e,
    tk = e;
  if (e < 1.2 || e > 6) fail('Duvar 1,2 ile 6 mm arasında olmalı');
  if (leg < 2) fail('Ayak yüksekliği en az 2 mm olmalı');
  if (g > 15) fail('Kart çevresi boşluk en çok 15 mm olabilir, konektörler içeride kalır');
  const position = [...K.a.map(q => ['a', ...q]), ...K.s.map(q => ['s', ...q]), ...K.l.map(q => ['l', ...q])],
    nearY = Math.max(0, ...position.map(q => CONNECTORS[q[1]][2]));
  if (top < nearY + 1.5) fail(`${K.name} konektörleri için kart üstü boşluk en az ${Math.ceil(nearY + 1.5)} mm olmalı`);
  const x = v => v - X / 2,
    y = v => v - Y / 2,
    blockSize = (q, allowance, a, b, dz, inner = 0) => {
      const [place, t, m] = q,
        [w] = CONNECTORS[t],
        g2 = w - 2 * allowance;
      return place === 'a'
        ? block(k, g2, dz, b - a, x(m), -D / 2 + e / 2 + inner, a)
        : block(k, dz, g2, b - a, (place === 's' ? 1 : -1) * (W / 2 - e / 2 - inner), y(m), a);
    };
  const cut = position.map(q => blockSize(q, 0, Math.max(e, z0 + CONNECTORS[q[1]][1]), H + 9, e + g + 1, (g - 1) / 2)),
    hv = [];
  if (p.air)
    for (let q = -ix / 2 + 9; q <= ix / 2 - 9; q += 5)
      hv.push(block(k, 2, e * 3, Math.min(leg + top * 0.45, H - e - 6), q, D / 2, e + 2));
  const foot = K.d.length ? K.d.map(([a, b]) => cylinderAt(k, K.v / 2 + 1.7, leg + e, x(a), y(b))) : [];
  // Deliksiz kart: kısa kenarlarda, pin sıralarının arasında basamak ve uç dayaması; uzun kenarlarda yan dayama
  const bL = X - (K.extra || 0),
    atEnd = (a, m, md = m, w = 3) => {
      const u = a < 0 ? -X / 2 : bL - X / 2,
        d = a > 0 && K.extra ? 1.6 : g + 0.3,
        ku = (s, t, h, y, w) => block(k, t - s, w, h, u + (a * (s + t)) / 2, y);
      return union(k, [
        ku(-1.6, d, leg + e, m, 3),
        ku(0.25, Math.max(0.9, d), a > 0 && K.extra ? z0 : z0 + 1.2, md, w),
      ]);
    };
  const cornerRadius = K.d.length
    ? []
    : [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ].flatMap(([a, b]) => [
        a > 0
          ? atEnd(a, b * (Y / 2 - 4.6))
          : K.middle !== undefined
            ? atEnd(a, b * (Y / 2 - 4.6), K.middle, 1.3)
            : atEnd(a, b * (Y / 2 - 4.6), b * (Y / 2 - 1.5)),
        /* solda dayama USB açıklığının dışında kalır */ roundedBox(
          k,
          5,
          Math.max(1.2, g + 0.6),
          0.3,
          z0 + 1.2,
          a * (X / 2 - 7),
          b * (Y / 2 + 0.25 + Math.max(1.2, g + 0.6) / 2),
        ),
      ]);
  const body = subtract(
    k,
    union(k, [
      subtract(k, roundedBox(k, W, D, 3, H), roundedBox(k, ix, iy, 1.2, H + 9, 0, 0, e)),
      ...foot,
      ...cornerRadius,
    ]),
    [...cut, ...hv, ...K.d.map(([a, b]) => cylinderAt(k, Math.max(0.8, K.v / 2 - 0.3), leg + e, x(a), y(b), 1))],
  );
  // Kapak ters basılır: dudak ve diller yukarı bakar. Ters çevrildiği için x aynalanır
  const tongue = position
      .map(q => {
        const len = H - (z0 + CONNECTORS[q[1]][2]);
        return len > 0.6 ? blockSize(q, 0.25, tk - 0.01, tk + len, e - 0.1) : null;
      })
      .filter(Boolean),
    lip = subtract(k, roundedBox(k, ix - 0.4, iy - 0.4, 1, tk + 3), roundedBox(k, ix - 3.4, iy - 3.4, 1, 99, 0, 0, -1));
  const cutSolid = position.map(q => blockSize(q, -0.6, tk + 0.01, tk + 9, e * 2 + 4)),
    dl = [];
  if (p.gpio && K.g) dl.push(roundedBox(k, K.g[2] + 1.5, K.g[3] + 1.5, 1, 99, x(K.g[0]), y(K.g[1]), -1));
  if (p.fan !== 'yok') {
    const [a, d, v] = FAN[p.fan],
      fy = K.g && p.gpio ? -Y / 2 + a / 2 + 5 : 0;
    if (d > iy - 10 - (K.g && p.gpio ? 6 : 0)) fail('Fan bu karta büyük');
    dl.push(
      ...[0, 1, 2, 3]
        .map(i => {
          const r = d / 2 - (i * d) / 8;
          return i % 2
            ? null
            : subtract(k, cylinderAt(k, r, 99, 0, fy, -1), [
                cylinderAt(k, r - d / 9, 99, 0, fy, -2),
                block(k, 2, d + 9, 99, 0, fy, -2),
                block(k, d + 9, 2, 99, 0, fy, -2),
              ]);
        })
        .filter(Boolean),
      ...[
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ].map(([s, t]) => cylinderAt(k, v / 2, 99, (s * a) / 2, fy + (t * a) / 2, -1)),
    );
  }
  const lid = k.trash(
    union(k, [subtract(k, union(k, [roundedBox(k, W, D, 3, tk), subtract(k, lip, cutSolid)]), dl), ...tongue]).mirror([
      1, 0, 0,
    ]),
  );
  return { body, lid, D, W, H, z0 };
}
export default {
  enclosure: {
    name: 'Konektörlü kutu',
    group: 'Kutular ve IO',
    search:
      'arduino raspberry pi 3 4 5 zero pico esp32 s3 c3 esp8266 nodemcu wemos d1 mini blue pill stm32 nano mega uno usb hdmi muhafaza kılıf case',
    fields: {
      board: f('Kart', 'pi5', { options: Object.entries(ENCLOSURES).map(([a, b]) => [a, b.name]) }),
      top: f('Kart üstü boşluk', 22),
      wall: f('Duvar', 2),
      g: f('Kart çevresi boşluk', 1),
      leg: f('Ayak yüksekliği', 5),
      pin: f('Altta pin başlığı', false),
      fan: f('Kapakta fan', 'yok', {
        options: [
          ['yok', 'Yok'],
          ['25', '25 mm'],
          ['30', '30 mm'],
          ['40', '40 mm'],
        ],
      }),
      gpio: f('GPIO açıklığı', true),
      air: f('Havalandırma', true),
    },
    make: (k, p) => {
      const q = makeEnclosure(k, p);
      return union(k, [translated(k, q.body, 0, -q.D / 2 - 4, 0), translated(k, q.lid, 0, q.D / 2 + 4, 0)]);
    },
  },
};
