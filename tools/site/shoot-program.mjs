// Takes the program screenshots of the public site from the running app: `npm run site:shots` (needs Chrome).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { fromStored } from '../../src/core/file-format.js';

const OUTPUT = process.argv[2] ?? 'site/media/app';
const WIDTH = 1440;
const HEIGHT = 900;
const QUALITY = 0.8;

mkdirSync(OUTPUT, { recursive: true });
const server = await createServer({ server: { port: 5393 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11'] });
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1.25,
  colorScheme: 'light',
});
page.on('pageerror', error => console.error(error.message));

// The first visit tour would cover the drawing
await page.addInitScript(() => localStorage.setItem('ors-tanitim', '1'));

async function open(document) {
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.ors);
  await page.waitForTimeout(500);
  await page.evaluate(async source => {
    const { TEMPLATES } = await import('/src/gallery/templates.js');
    const project = source.project && TEMPLATES.find(item => item.name === source.project);
    window.ors.load(project ? { name: project.name, nodes: project.build(), vars: [] } : source.document);
    document.querySelector('#documentName').value = window.ors.doc.name;
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  }, document);
  await page.waitForTimeout(700);
}

/** Looks at the design from a direction, a bit closer than the program's own "fit". */
const look = (direction, scale = 0.8, shift = [0, 0, 0]) =>
  page.evaluate(
    ([way, share, move]) => {
      const { S, G, orb, cam } = window.ors;
      S.selected = new Set();
      S.draw();
      G.look(way, boundsOf(), 0);
      cam.position.sub(orb.target).multiplyScalar(share).add(orb.target);
      orb.target.add({ x: move[0], y: move[1], z: move[2] });
      cam.position.add({ x: move[0], y: move[1], z: move[2] });
      orb.update();
      G.paint();
      function boundsOf() {
        const Box = G.parts.children[0].geometry.boundingBox.constructor;
        const box = new Box();
        for (const mesh of G.parts.children) box.union(mesh.geometry.boundingBox);
        return box;
      }
    },
    [direction, scale, shift],
  );

const run = name => page.evaluate(tool => window.ors[tool].open(), name);
/** Clicks the part on the screen, as a user would. `lift` moves the click point up from the middle of the part, in millimetres. */
async function click(name, lift = 0) {
  const [x, y] = await page.evaluate(
    ([wanted, up]) => {
      const { S, G } = window.ors;
      const node = S.doc.nodes.findLast(item => item.name.startsWith(wanted));
      const box = S.last.get(node.id).m.boundingBox();
      const middle = G.cam.position.clone().set(...[0, 1, 2].map(axis => (box.min[axis] + box.max[axis]) / 2));
      middle.z += up;
      G.cam.updateMatrixWorld();
      const view = document.querySelector('#canvas').getBoundingClientRect();
      const point = G.projection(middle);
      return [view.left + point[0], view.top + point[1]];
    },
    [name, lift],
  );
  await page.mouse.click(x, y);
  await page.mouse.move(700, 850);
  await page.waitForTimeout(300);
}

async function save(name) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(700);
  const png = await page.screenshot();
  const webp = await page.evaluate(
    async ([data, quality]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', quality).split(',')[1];
    },
    [png.toString('base64'), QUALITY],
  );
  const file = Buffer.from(webp, 'base64');
  writeFileSync(`${OUTPUT}/${name}.webp`, file);
  console.log(name, `${(file.length / 1024).toFixed(0)} KB`);
}

const ISO = [0.52, -0.78, 0.56];

const PILLOW_BLOCK = fromStored(JSON.parse(readFileSync('site/static/ornek/rulman-yatagi.ors', 'utf8')));
const gear = (id, name, teeth, position, angle, color) => ({
  id,
  type: 'gear',
  name: name,
  position: position,
  rotation: [0, 0, angle],
  color: color,
  p: { module: 1.5, z: teeth, h: 8 },
});
const GEAR_TRAIN = {
  name: 'Üç dişli',
  vars: [],
  nodes: [
    gear('g1', 'Döndüren dişli', 16, [-54, 0, 0], 0, '#c9a24b'),
    gear('g2', 'Ara dişli', 40, [-12, 0, 0], 0, '#4b86a6'),
    gear('g3', 'Çıkış dişlisi', 24, [36, 0, 0], 0, '#7f9f5c'),
  ],
};

await open({ project: 'Peristaltik pompa' });
await look(ISO, 0.7);
await run('assembly');
await page.waitForFunction(() => window.ors.assembly.status() && !window.ors.assembly.status().lasts, null, {
  timeout: 60000,
});
await page.evaluate(() => {
  const slider = document.querySelector('#assemblyPanel input[type=range]');
  slider.value = 6.62;
  slider.dispatchEvent(new Event('input'));
});
await save('assembly');

await open({ document: PILLOW_BLOCK });
await look([0.55, -0.8, 0.5], 0.74);
await click('M5×16 vida', 9);
await page.getByRole('button', { name: 'Vidayı ve deliğini değiştir' }).click();
await save('screw');

const body = PILLOW_BLOCK.nodes.find(item => item.name === 'Gövde').children.find(item => item.type === 'sketch');
await open({ document: { name: 'Rulman yatağı', vars: [], nodes: [{ ...body, position: [0, 11, 0] }] } });
await look(ISO, 0.74);
await click('Gövde', -20);
await page.getByRole('button', { name: 'Eskizi düzenle' }).click();
await page.waitForTimeout(900);
await page.mouse.click(720, 560);
await page.mouse.move(500, 800);
await save('sketch');

await open({ document: GEAR_TRAIN });
await look([0.3, -0.8, 0.8], 0.74);
await run('motion');
await page.getByRole('button', { name: 'Dişleri hizala' }).click();
await page.waitForTimeout(2500);
await save('motion');

await open({ project: 'Raspberry Pi 5 kutusu' });
await look([0.6, -0.8, 0.62], 0.74);
await click('Pi 5 kutusu', -14);
await save('board-box');

// A ready set, put together and running
await open({ project: 'Vidalı mengene' });
await run('assembly');
await page.waitForFunction(() => window.ors.assembly.status() && !window.ors.assembly.status().lasts, null, {
  timeout: 60000,
});
await page.getByRole('button', { name: 'Birleştir', exact: true }).click();
await page.waitForTimeout(1200);
await look(ISO, 0.74);
await save('ready-set');

// The drone designer, as a first visitor walks through it
await open({ document: { name: 'Drone', nodes: [], vars: [] } });
await page.locator('#modes button').first().click();
await page.getByRole('button', { name: 'Bununla başla' }).first().click();
const step = name => page.locator('.drone-nav button', { hasText: name }).click();
await step('Hesap');
await page.waitForTimeout(5500); // the message about the chosen parts goes away
await save('drone-performance');
await step('Kablo');
await page.waitForTimeout(1500);
await save('drone-wiring');
await step('Uçur');
await page.waitForTimeout(1500);
await page.getByRole('button', { name: 'Kendi uçsun' }).click();
await page.waitForTimeout(9000);
await save('drone-flight');

await browser.close();
await server.close();
process.exit();
