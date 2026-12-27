// Palet küçük resimlerini üretir: `npm run kucuk` (yerelde Chrome gerekir)
import { chromium } from 'playwright-core'; import { createServer } from 'vite'; import fs from 'fs';
const s = await createServer({ server: { port: 5333 } }); await s.listen();
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }), p = await b.newPage(); p.on('console', m => m.type() === 'error' && console.log(m.text())); p.on('pageerror', e => console.log(e.message));
await p.goto('http://localhost:5333/arac/kucuk.html'); await p.waitForFunction(() => window.sablon, null, { timeout: 240000 });
const v = await p.evaluate(() => [document.getElementById('c').toDataURL('image/webp', .82), window.bitti]); fs.writeFileSync('public/kucuk.webp', Buffer.from(v[0].split(',')[1], 'base64')); fs.writeFileSync('src/kucuk.json', JSON.stringify(v[1])); fs.writeFileSync('public/sablon.webp', Buffer.from((await p.evaluate(() => window.sablon)).split(',')[1], 'base64')); console.log(v[1].length, 'resim', fs.statSync('public/kucuk.webp').size); await b.close(); await s.close(); process.exit();
