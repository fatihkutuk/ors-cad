// Cuts the part pictures of the site's catalogue out of the program's palette sheet: `npm run site:catalogue` (needs Chrome).
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { GRUPLAR, PARCALAR } from '../../src/kitaplik/index.js';

const CELL = [160, 128];
const SHEET_COLUMNS = 12; // of src/kucuk.webp
const PER_GROUP = 5;
const CHOICES = {
  'Mekanik': ['disli', 'planet', 'gt2', 'kremayer', 'yatak'],
  'Bağlantı': ['imbusvida', 'civata', 'metalsomun', 'kelebek', 'arapul'],
};

const order = JSON.parse(readFileSync('src/kucuk.json', 'utf8'));
const rows = GRUPLAR.map(group => {
  const inGroup = Object.keys(PARCALAR).filter(kind => PARCALAR[kind].grup === group && order.includes(kind));
  const kinds = [...new Set([...(CHOICES[group] ?? []).filter(kind => inGroup.includes(kind)), ...inGroup])].slice(0, PER_GROUP);
  return { group, kinds };
}).filter(row => row.kinds.length);

const cells = rows.flatMap((row, y) => row.kinds.map((kind, x) => {
  const index = order.indexOf(kind);
  return { x, y, sourceX: index % SHEET_COLUMNS, sourceY: Math.floor(index / SHEET_COLUMNS) };
}));
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const webp = await page.evaluate(async ([data, list, [width, height], columns, rowCount]) => {
  const sheet = new Image();
  sheet.src = `data:image/webp;base64,${data}`;
  await sheet.decode();
  const canvas = document.createElement('canvas');
  canvas.width = columns * width;
  canvas.height = rowCount * height;
  const context = canvas.getContext('2d');
  for (const cell of list) context.drawImage(sheet, cell.sourceX * width, cell.sourceY * height, width, height, cell.x * width, cell.y * height, width, height);
  return canvas.toDataURL('image/webp', .8).split(',')[1];
}, [readFileSync('src/kucuk.webp', 'base64'), cells, CELL, PER_GROUP, rows.length]);
await browser.close();
writeFileSync('tanitim/media/parts.webp', Buffer.from(webp, 'base64'));
writeFileSync('tanitim/media/parts.json', `${JSON.stringify(rows, null, 1)}\n`);
console.log(`${cells.length} pictures, ${(webp.length * .75 / 1024).toFixed(0)} KB`);
