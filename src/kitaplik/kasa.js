// Konektörlü kutu. Delikler kartın yayımlanmış mekanik çizimindeki yerlerden açılır; açıklıklar kapağa kadar çıkar, üstünü kapaktaki diller örter.
import { f, poz } from '../parcalar.js';
import * as A from './arac.js';
const { kb, sil, U, F, tas, kutuYd } = A, hata = s => { throw new Error(s); };
// Konektör: açıklık eni, karttan başlangıç yüksekliği, bitiş yüksekliği (kart üst yüzünden)
export const KON = { usbb: [14, -1, 12.5], dc: [11, -1, 12.5], usbc: [12, -2, 5.5], mhdmi: [10, -2, 5], minihdmi: [14, -2, 5.5], musb: [11, -2, 5], ses: [9, -1, 8], usbcift: [16.5, -1, 17.5], rj45: [18, -1, 15.5], sd: [15, -5, .5] };
const PI = [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]];
// a: alt kenar (x), s: sağ kenar (y), l: sol kenar (y). g: GPIO dizisi [x, y, en, boy]
export const KASA = {
  pi5: { ad: 'Raspberry Pi 5', b: [85, 56], v: 2.7, d: PI, a: [['usbc', 11.2], ['mhdmi', 25.8], ['mhdmi', 39.2]], s: [['rj45', 10.2], ['usbcift', 29.1], ['usbcift', 47]], l: [['sd', 28]], g: [32.5, 52.5, 52, 6.5] },
  pi4: { ad: 'Raspberry Pi 4B', b: [85, 56], v: 2.7, d: PI, a: [['usbc', 11.2], ['mhdmi', 26], ['mhdmi', 39.5], ['ses', 54]], s: [['usbcift', 9], ['usbcift', 27], ['rj45', 45.75]], l: [['sd', 28]], g: [32.5, 52.5, 52, 6.5] },
  zero2: { ad: 'Raspberry Pi Zero 2 W', b: [65, 30], v: 2.7, d: [[3.5, 3.5], [61.5, 3.5], [3.5, 26.5], [61.5, 26.5]], a: [['minihdmi', 12.4], ['musb', 41.4], ['musb', 54]], s: [], l: [['sd', 16.9]], g: [32.5, 26.5, 52, 6.5] },
  pico: { ad: 'Raspberry Pi Pico', b: [51, 21], v: 2, d: [[2, 4.8], [49, 4.8], [2, 16.2], [49, 16.2]], a: [], s: [], l: [['musb', 10.5]] },
  uno: { ad: 'Arduino Uno R3', b: [68.6, 53.4], v: 3, d: [[14, 2.5], [15.2, 50.8], [66, 7.6], [66, 35.6]], a: [], s: [], l: [['usbb', 38.1], ['dc', 8.1]] },
  mega: { ad: 'Arduino Mega 2560', b: [101.6, 53.4], v: 3, d: [[14, 2.5], [15.2, 50.8], [66, 7.6], [66, 35.6], [90.2, 50.8], [96.5, 2.5]], a: [], s: [], l: [['usbb', 38.1], ['dc', 8.1]] },
  nano: { ad: 'Arduino Nano', b: [45, 18], v: 0, d: [], a: [], s: [], l: [['musb', 9]] },
  esp32: { ad: 'ESP32 DevKit (30 bacak)', b: [51.8, 28.2], v: 0, d: [], a: [], s: [], l: [['musb', 14.1]] },
  nodemcu: { ad: 'ESP8266 NodeMCU', b: [48.3, 25.4], v: 0, d: [], a: [], s: [], l: [['musb', 12.7]] },
};
const FAN = { 25: [20, 23, 2.9], 30: [24, 28, 3.3], 40: [32, 38, 3.4] };
export function kasaYap(k, p) {
  const K = KASA[p.kart], [X, Y] = K.b, e = poz(p.et, 'Duvar'), g = poz(p.g, 'Kart çevresi boşluk'), ay = poz(p.ay, 'Ayak yüksekliği'), ust = poz(p.ust, 'Kart üstü boşluk'), pcb = 1.6, z0 = e + ay + pcb, H = z0 + ust, ix = X + 2 * g, iy = Y + 2 * g, W = ix + 2 * e, D = iy + 2 * e, tk = e;
  if (e < 1.2 || e > 6) hata('Duvar 1,2 ile 6 mm arasında olmalı'); if (ay < 2) hata('Ayak yüksekliği en az 2 mm olmalı'); if (g > 15) hata('Kart çevresi boşluk en çok 15 mm olabilir, konektörler içeride kalır'); const kon = [...K.a.map(q => ['a', ...q]), ...K.s.map(q => ['s', ...q]), ...K.l.map(q => ['l', ...q])], enY = Math.max(0, ...kon.map(q => KON[q[1]][2])); if (ust < enY + 1.5) hata(`${K.ad} konektörleri için kart üstü boşluk en az ${Math.ceil(enY + 1.5)} mm olmalı`);
  const x = v => v - X / 2, y = v => v - Y / 2, blok = (q, pay, a, b, dz) => { const [yer, t, m] = q, [w] = KON[t], g2 = w - 2 * pay; return yer === 'a' ? kb(k, g2, dz, b - a, x(m), -D / 2 + e / 2, a) : kb(k, dz, g2, b - a, (yer === 's' ? 1 : -1) * (W / 2 - e / 2), y(m), a); };
  const kes = kon.map(q => blok(q, 0, Math.max(e, z0 + KON[q[1]][1]), H + 9, e * 2 + 1)), hv = []; if (p.hava) for (let q = -ix / 2 + 9; q <= ix / 2 - 9; q += 5) hv.push(kb(k, 2, e * 3, Math.min(ay + ust * .45, H - e - 6), q, D / 2, e + 2));
  const ayak = K.d.length ? K.d.map(([a, b]) => sil(k, K.v / 2 + 1.7, ay + e, x(a), y(b))) : [];
  // Deliksiz kart: köşelerde oturma basamağı ve yan dayama
  const kose = K.d.length ? [] : [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b]) => [kutuYd(k, 5, 4, .6, ay + e, a * (X / 2 - 7), b * (Y / 2 - .6)), kutuYd(k, 5, Math.max(1.2, g + .6), .3, z0 + 1.2, a * (X / 2 - 7), b * (Y / 2 + .25 + Math.max(1.2, g + .6) / 2))]);
  const govde = F(k, U(k, [F(k, kutuYd(k, W, D, 3, H), kutuYd(k, ix, iy, 1.2, H + 9, 0, 0, e)), ...ayak, ...kose]), [...kes, ...hv, ...K.d.map(([a, b]) => sil(k, Math.max(.8, K.v / 2 - .3), ay + e, x(a), y(b), 1))]);
  // Kapak ters basılır: dudak ve diller yukarı bakar. Ters çevrildiği için x aynalanır
  const dil = kon.map(q => { const boy = H - (z0 + KON[q[1]][2]); return boy > .6 ? blok(q, .25, tk - .01, tk + boy, e - .1) : null; }).filter(Boolean), dudak = F(k, kutuYd(k, ix - .4, iy - .4, 1, tk + 3), kutuYd(k, ix - 3.4, iy - 3.4, 1, 99, 0, 0, -1));
  const kesK = kon.map(q => blok(q, -.6, tk + .01, tk + 9, e * 2 + 4)), dl = []; if (p.gpio && K.g) dl.push(kutuYd(k, K.g[2] + 1.5, K.g[3] + 1.5, 1, 99, x(K.g[0]), y(K.g[1]), -1)); if (p.fan !== 'yok') { const [a, d, v] = FAN[p.fan], fy = K.g && p.gpio ? -Y / 2 + a / 2 + 5 : 0; if (d > iy - 10 - (K.g && p.gpio ? 6 : 0)) hata('Fan bu karta büyük'); dl.push(...[0, 1, 2, 3].map(i => { const r = d / 2 - i * d / 8; return i % 2 ? null : F(k, sil(k, r, 99, 0, fy, -1), [sil(k, r - d / 9, 99, 0, fy, -2), kb(k, 2, d + 9, 99, 0, fy, -2), kb(k, d + 9, 2, 99, 0, fy, -2)]); }).filter(Boolean), ...[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => sil(k, v / 2, 99, s * a / 2, fy + t * a / 2, -1))); }
  const kapak = k.cop(U(k, [F(k, U(k, [kutuYd(k, W, D, 3, tk), F(k, dudak, kesK)]), dl), ...dil]).mirror([1, 0, 0]));
  return { govde, kapak, D, W, H, z0 };
}
export default { kasa: { ad: 'Konektörlü kutu', grup: 'Elektronik', ara: 'arduino raspberry pi 4 5 zero pico esp32 esp8266 nodemcu nano mega usb hdmi muhafaza kılıf case', alan: { kart: f('Kart', 'pi5', { sec: Object.entries(KASA).map(([a, b]) => [a, b.ad]) }), ust: f('Kart üstü boşluk', 22), et: f('Duvar', 2), g: f('Kart çevresi boşluk', 1), ay: f('Ayak yüksekliği', 5), fan: f('Kapakta fan', 'yok', { sec: [['yok', 'Yok'], ['25', '25 mm'], ['30', '30 mm'], ['40', '40 mm']] }), gpio: f('GPIO açıklığı', true), hava: f('Havalandırma', true) },
  yap: (k, p) => { const q = kasaYap(k, p); return U(k, [tas(k, q.govde, 0, -q.D / 2 - 4, 0), tas(k, q.kapak, 0, q.D / 2 + 4, 0)]); } } };
