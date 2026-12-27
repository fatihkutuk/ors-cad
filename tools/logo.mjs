// Logoyu üretir: public/ors.svg, public/ors-*.png, masaustu/ikon.png. `CHROME` ile tarayıcı yolu verilebilir.
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const viewCube = (x, y, s, [u, l, r]) => {
  const w = +(s * 0.866).toFixed(2),
    h = s / 2;
  return `<path d="M${x} ${y}l${w} ${h}-${w} ${h}-${w}-${h}z" fill="${u}"/><path d="M${x - w} ${y + h}l${w} ${h}v${s}l-${w}-${h}z" fill="${l}"/><path d="M${x + w} ${y + h}l-${w} ${h}v${s}l${w}-${h}z" fill="${r}"/>`;
};
const inner =
  `<path d="M6 30h52v8.500c-9.500 0-15 2.500-16.500 8v2.500l7.500 4V58H17v-5l7.500-4v-2.500c-1-5-6.500-6.500-11-8C9 36.500 6.500 34 6 30z" fill="#f2f5f8"/>` +
  viewCube(33, 5, 12, ['#ffb488', '#f0713a', '#c8501e']);
const svg = r =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${r}" fill="#1b232c"/>${inner}</svg>`;
writeFileSync('public/ors.svg', svg(14));
const t = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
  s = await t.newPage();
for (const [name, n, r] of [
  ['desktop/icon.png', 512, 14],
  ['public/ors-180.png', 180, 0],
  ['public/ors-512.png', 512, 0],
  ['tools/logo/google-120.png', 120, 0],
]) {
  await s.setViewportSize({ width: n, height: n });
  await s.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg(r)}`);
  await s.screenshot({ path: name, omitBackground: true });
}
await t.close();
