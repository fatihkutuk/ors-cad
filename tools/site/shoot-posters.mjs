// Still pictures of the live 3D views, the share picture included: `npm run site:posters` (needs Chrome).
// They stand in until a view is ready, and for visitors without WebGL or JavaScript.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const OUTPUT = 'site/media/posters';
const POSTERS = [
  {
    file: 'gearbox',
    width: 1100,
    height: 1100,
    start:
      "const { startHero } = await import('/tanitim/scripts/hero.js'); await startHero(canvas, { centered: true });",
  },
  {
    file: 'pillow-block',
    width: 1200,
    height: 800,
    start:
      "const { startSequence } = await import('/tanitim/scripts/sequence.js'); const film = await startSequence(canvas); film.seek(film.total);",
  },
  {
    file: 'gears',
    width: 1200,
    height: 900,
    start:
      "const { startGearLab } = await import('/tanitim/scripts/gear-lab.js'); await startGearLab(canvas, { sizes: { driverTeeth: 16, drivenTeeth: 40, module: 1.5, thickness: 8 } });",
  },
  {
    file: 'pump-wide',
    width: 1600,
    height: 700,
    start: "const { startPump } = await import('/tanitim/scripts/pump.js'); await startPump(canvas);",
  },
  {
    file: 'pump-tall',
    width: 780,
    height: 1000,
    start: "const { startPump } = await import('/tanitim/scripts/pump.js'); await startPump(canvas);",
  },
];

mkdirSync(OUTPUT, { recursive: true });
const server = await createServer({ configFile: 'vite.site.config.js', server: { port: 5394 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11'] });
// Reduced motion shows every view in its resting state
const page = await browser.newPage({ reducedMotion: 'reduce', deviceScaleFactor: 1 });
page.on('pageerror', error => console.error(error.message));

async function encode(png, type, quality) {
  const data = await page.evaluate(
    async ([source, mime, share]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${source}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL(mime, share).split(',')[1];
    },
    [png.toString('base64'), type, quality],
  );
  return Buffer.from(data, 'base64');
}

async function openBlank(body) {
  await page.route('**/tanitim/blank', route =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/tanitim/styles/site.css">${body}`,
    }),
  );
  await page.goto('http://localhost:5394/tanitim/blank');
  await page.unroute('**/tanitim/blank');
}

for (const poster of POSTERS) {
  await page.setViewportSize({ width: poster.width, height: poster.height });
  await openBlank(
    `<style>body{background:none}.stage{height:100vh}.toggle{display:none}</style><div class="stage" data-live><canvas></canvas></div>`,
  );
  await page.evaluate(
    source => new Function(`return (async () => { const canvas = document.querySelector('canvas'); ${source} })()`)(),
    poster.start,
  );
  await page.waitForTimeout(700);
  const file = await encode(await page.screenshot({ omitBackground: true }), 'image/webp', 0.82);
  writeFileSync(`${OUTPUT}/${poster.file}.webp`, file);
  console.log(poster.file, `${(file.length / 1024).toFixed(0)} KB`);
}

const picture = path => readFileSync(path).toString('base64');
await page.setViewportSize({ width: 1200, height: 630 });
await openBlank(`<style>
  body { height: 630px; overflow: hidden; position: relative; }
  .mark { position: absolute; left: 64px; top: 60px; display: flex; align-items: center; gap: 18px; font: 700 34px var(--heading); letter-spacing: -.02em; }
  h1 { position: absolute; left: 64px; bottom: 60px; width: 620px; font-size: 74px; }
  .model { position: absolute; left: 545px; top: -45px; width: 730px; }
</style>
<img class="model" src="data:image/webp;base64,${picture(`${OUTPUT}/gearbox.webp`)}">
<div class="mark"><img width="60" src="data:image/svg+xml;base64,${picture('public/ors.svg')}">Örs CAD</div>
<h1>Tarayıcıda çalışan parametrik CAD</h1>`);
await page.waitForTimeout(500);
const share = await encode(await page.screenshot(), 'image/jpeg', 0.86);
writeFileSync('site/static/paylasim.jpg', share);
console.log('paylasim.jpg', `${(share.length / 1024).toFixed(0)} KB`);

await browser.close();
await server.close();
process.exit();
