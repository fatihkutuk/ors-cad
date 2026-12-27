// Takes the program screenshots of the public site from the running app: `npm run site:shots` (needs Chrome).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const OUTPUT = process.argv[2] ?? 'tanitim/media/app';
const WIDTH = 1440;
const HEIGHT = 900;
const QUALITY = .8;

mkdirSync(OUTPUT, { recursive: true });
const server = await createServer({ server: { port: 5393 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11'] });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1.25, colorScheme: 'light' });
page.on('pageerror', error => console.error(error.message));

// The first visit tour would cover the drawing
await page.addInitScript(() => localStorage.setItem('ors-tanitim', '1'));

async function open(document) {
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.ors);
  await page.waitForTimeout(500);
  await page.evaluate(async source => {
    const { SABLONLAR } = await import('/src/sablon.js');
    const project = source.project && SABLONLAR.find(item => item.ad === source.project);
    window.ors.yukle(project ? { ad: project.ad, dugum: project.kur(), deg: [] } : source.document);
    document.querySelector('#belgeAd').value = window.ors.belge.ad;
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  }, document);
  await page.waitForTimeout(700);
}

/** Looks at the design from a direction, a bit closer than the program's own "fit". */
const look = (direction, scale = .8, shift = [0, 0, 0]) => page.evaluate(([way, share, move]) => {
  const { S, G, orb, kam } = window.ors;
  S.secili = new Set();
  S.ciz();
  G.bak(way, null ?? boundsOf(), 0);
  kam.position.sub(orb.target).multiplyScalar(share).add(orb.target);
  orb.target.add({ x: move[0], y: move[1], z: move[2] });
  kam.position.add({ x: move[0], y: move[1], z: move[2] });
  orb.update();
  G.boya();
  function boundsOf() {
    const Box = G.parcalar.children[0].geometry.boundingBox.constructor;
    const box = new Box();
    for (const mesh of G.parcalar.children) box.union(mesh.geometry.boundingBox);
    return box;
  }
}, [direction, scale, shift]);

const run = name => page.evaluate(tool => window.ors[tool].ac(), name);
/** Clicks the part on the screen, as a user would. `lift` moves the click point up from the middle of the part, in millimetres. */
async function click(name, lift = 0) {
  const [x, y] = await page.evaluate(([wanted, up]) => {
    const { S, G } = window.ors;
    const node = S.belge.dugum.findLast(item => item.ad.startsWith(wanted));
    const box = S.son.get(node.id).m.boundingBox();
    const middle = G.kam.position.clone().set(...[0, 1, 2].map(axis => (box.min[axis] + box.max[axis]) / 2));
    middle.z += up;
    G.kam.updateMatrixWorld();
    const view = document.querySelector('#tuval').getBoundingClientRect();
    const point = G.izdusum(middle);
    return [view.left + point[0], view.top + point[1]];
  }, [name, lift]);
  await page.mouse.click(x, y);
  await page.mouse.move(700, 850);
  await page.waitForTimeout(300);
}

async function save(name) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(700);
  const png = await page.screenshot();
  const webp = await page.evaluate(async ([data, quality]) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas.toDataURL('image/webp', quality).split(',')[1];
  }, [png.toString('base64'), QUALITY]);
  const file = Buffer.from(webp, 'base64');
  writeFileSync(`${OUTPUT}/${name}.webp`, file);
  console.log(name, `${(file.length / 1024).toFixed(0)} KB`);
}

const ISO = [.52, -.78, .56];

const PILLOW_BLOCK = JSON.parse(readFileSync('tanitim/static/ornek/rulman-yatagi.ors', 'utf8'));
const gear = (id, name, teeth, position, angle, color) => ({ id, tur: 'disli', ad: name, kon: position, don: [0, 0, angle], renk: color, p: { mod: 1.5, z: teeth, h: 8 } });
const GEAR_TRAIN = {
  ad: 'Üç dişli', deg: [], dugum: [
    gear('g1', 'Döndüren dişli', 16, [-54, 0, 0], 0, '#c9a24b'), gear('g2', 'Ara dişli', 40, [-12, 0, 0], 0, '#4b86a6'), gear('g3', 'Çıkış dişlisi', 24, [36, 0, 0], 0, '#7f9f5c'),
  ],
};

await open({ project: 'Peristaltik pompa' });
await look(ISO, .7);
await run('montaj');
await page.waitForFunction(() => window.ors.montaj.durum() && !window.ors.montaj.durum().surer, null, { timeout: 60000 });
await page.evaluate(() => {
  const slider = document.querySelector('#mnt input[type=range]');
  slider.value = 6.62;
  slider.dispatchEvent(new Event('input'));
});
await save('montaj');

await open({ document: PILLOW_BLOCK });
await look([.55, -.8, .5], .74);
await click('M5×16 vida', 9);
await page.getByRole('button', { name: 'Vidayı ve deliğini değiştir' }).click();
await save('vida');

const body = PILLOW_BLOCK.dugum.find(item => item.ad === 'Gövde').cocuk.find(item => item.tur === 'eskiz');
await open({ document: { ad: 'Rulman yatağı', deg: [], dugum: [{ ...body, kon: [0, 11, 0] }] } });
await look(ISO, .74);
await click('Gövde', -20);
await page.getByRole('button', { name: 'Eskizi düzenle' }).click();
await page.waitForTimeout(900);
await page.mouse.click(720, 560);
await page.mouse.move(500, 800);
await save('eskiz');

await open({ document: GEAR_TRAIN });
await look([.3, -.8, .8], .74);
await run('hareket');
await page.getByRole('button', { name: 'Dişleri hizala' }).click();
await page.waitForTimeout(2500);
await save('hareket');

await open({ project: 'Raspberry Pi 5 kutusu' });
await look([.6, -.8, .62], .74);
await click('Pi 5 kutusu', -14);
await save('kart-kutusu');

await open({ project: '5 inç dron gövdesi' });
await look(ISO, .74);
await save('dron');

await browser.close();
await server.close();
process.exit();
