// Canlı izleme: derlenmiş Örs'ü yalnız bu bilgisayara sunar, çizim adımlarını açık pencereye gönderir. Dışarıya hiçbir şey göndermez.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import path from 'node:path';
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', ttf: 'font/ttf', txt: 'text/plain; charset=utf-8', json: 'application/json' };
const PORT = 4817; // sabit: tarayıcı tasarımları adrese göre saklar, port değişirse eski canlı çizimler görünmez olur

export function tarayiciAc(adres) {
  if (process.env.ORS_TARAYICI === '0') return; const [k, a] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', adres]] : process.platform === 'darwin' ? ['open', [adres]] : ['xdg-open', [adres]];
  const c = spawn(k, a, { detached: true, stdio: 'ignore' }); c.on('error', () => {}); c.unref();
}
export async function canliKur(kok) {
  if (!existsSync(path.join(kok, 'index.html'))) throw new Error('Canlı izleme için program derlenmiş olmalı. Örs klasöründe bir kez "npm run build" çalıştır');
  const anahtar = randomBytes(16).toString('hex'), pencereler = new Set(), dinle = new Set(); let gosterilen = 0, oturum = null, resimler = new Map();
  const yolla = (r, o) => r.write(`data: ${JSON.stringify(o)}\n\n`), hepsine = o => { for (const r of pencereler) yolla(r, o); }, uyandir = () => { for (const f of [...dinle]) f(); };
  /** kosul doğru olana ya da süre dolana dek bekler; sonucu koşulun değeridir */
  const bekle = (kosul, ms) => new Promise(r => { if (kosul()) return r(true); const z = setTimeout(() => bitir(false), ms), f = () => { if (kosul()) bitir(true); }, bitir = v => { clearTimeout(z); dinle.delete(f); r(v); }; dinle.add(f); });
  const s = http.createServer(async (q, r) => {
    const son = (kod, govde = '', tur = 'txt', ek = {}) => { r.writeHead(kod, { 'Content-Type': TUR[tur], 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "frame-ancestors 'none'", 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store', ...ek }); r.end(govde); }, evim = [`127.0.0.1:${s.address().port}`, `localhost:${s.address().port}`];
    if (!evim.includes(q.headers.host) || q.headers.origin && !evim.some(e => q.headers.origin === `http://${e}`)) return son(403); // başka sitelerin sayfaları bu bilgisayardaki pencereye erişemesin
    const u = new URL(q.url, 'http://x');
    if (u.pathname === '/canli/olay' && q.method === 'GET') {
      if (u.searchParams.get('k') !== anahtar) return son(403); r.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }); for (const e of pencereler) { yolla(e, { t: 'baska' }); e.end(); } pencereler.clear(); pencereler.add(r); if (oturum) yolla(r, { t: 'basla', ...oturum, gelen: undefined, gosterilen }); const kalp = setInterval(() => r.write(':\n\n'), 15000); q.on('close', () => { clearInterval(kalp); pencereler.delete(r); uyandir(); }); return uyandir();
    }
    if (u.pathname === '/canli/yanit' && q.method === 'POST') {
      if (q.headers['x-ors'] !== anahtar) return son(403); const p = []; let n = 0; for await (const b of q) { n += b.length; if (n > 60e6) { son(413); return q.destroy(); } p.push(b); } let v; try { v = JSON.parse(Buffer.concat(p)); } catch { return son(400); }
      if (oturum && v.oturum === oturum.no) { if (v.t === 'gosterildi') gosterilen = Math.max(gosterilen, v.no | 0); if (v.t === 'devral') oturum.kullanicida = true; if (v.t === 'belge') { oturum.gelen = v; oturum.kullanicida = false; } } if (v.t === 'resim') resimler.set(v.no, String(v.png || '')); son(204); return uyandir();
    }
    if (q.method !== 'GET' && q.method !== 'HEAD') return son(405); let y; try { y = path.normalize(path.join(kok, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname))); } catch { return son(400); } if (!y.startsWith(kok + path.sep)) return son(403);
    try { son(200, await readFile(y), path.extname(y).slice(1) in TUR ? path.extname(y).slice(1) : 'txt'); } catch { son(404); }
  });
  for (let i = 0; ; i++) { try { await new Promise((ok, h) => { s.once('error', h); s.listen(PORT + i, '127.0.0.1', () => { s.off('error', h); ok(); }); }); break; } catch (e) { if (e.code !== 'EADDRINUSE' || i > 20) throw e; } }
  s.unref(); const adres = `http://127.0.0.1:${s.address().port}/#canli=${anahtar}`; let sayac = 0;
  return {
    adres, bagli: () => pencereler.size > 0, get kullanicida() { return !!oturum?.kullanicida; },
    async basla(ad, belge, ag) { gosterilen = 0; oturum = { no: ++sayac, ad, taban: { belge, ag }, adimlar: [], ag: { ...ag }, bitti: false }; if (!pencereler.size) tarayiciAc(adres); else hepsine({ t: 'basla', ...oturum, gosterilen: 0 }); return bekle(() => pencereler.size > 0, 9000); },
    /** Adımı gönderir ve pencerede oynayana kadar bekler. Pencere duraklatılmışsa en çok 20 sn bekler, sonra yapay zekâ devam eder. */
    async adim(a) { if (!oturum) return 'kapali'; a.no = oturum.adimlar.length + 1; const y = Object.fromEntries(Object.entries(a.ag || {}).filter(([n]) => !(n in oturum.ag))); if (Object.keys(y).length) a.ag = y; else delete a.ag; Object.assign(oturum.ag, y); oturum.adimlar.push(a); oturum.bitti = false; hepsine({ t: 'adim', oturum: oturum.no, adim: a }); if (!pencereler.size) return 'kapali'; await bekle(() => gosterilen >= a.no || !pencereler.size || oturum.kullanicida, 20000); return !pencereler.size ? 'kapali' : gosterilen >= a.no ? 'izlendi' : 'geride'; },
    async bitir() { if (!oturum) return; oturum.bitti = true; hepsine({ t: 'bitti', oturum: oturum.no }); },
    /** Bittikten sonra kullanıcı elindeki tasarımı değiştirmiş olabilir: son hali penceren alır */
    async sonHal() { if (!oturum?.bitti || !pencereler.size) return null; oturum.gelen = null; hepsine({ t: 'ver', oturum: oturum.no }); const geldi = await bekle(() => oturum.gelen || oturum.kullanicida || !pencereler.size, 8000); if (oturum.kullanicida || !pencereler.size) return null; if (!geldi) throw new Error('Örs penceresi yanıt vermedi. Kullanıcının değişikliği ezilmesin diye durdum: ondan pencereyi öne getirmesini ya da yenilemesini iste, sonra yeniden dene'); const g = oturum.gelen; oturum.gelen = null; return g; },
    gelenAl() { const g = oturum?.gelen; if (g) oturum.gelen = null; return g; },
    async resim() { if (!pencereler.size) return null; const no = ++sayac; hepsine({ t: 'resim', no }); await bekle(() => resimler.has(no), 15000); const p = resimler.get(no); resimler.delete(no); return p?.startsWith('data:image/png;base64,') ? p.slice(22) : null; },
    kapat() { for (const r of pencereler) r.end(); s.close(); },
  };
}
