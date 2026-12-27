// Canlı izleme: derlenmiş Örs'ü yalnız bu bilgisayara sunar, çizim adımlarını açık pencereye gönderir. Dışarıya hiçbir şey göndermez.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import path from 'node:path';
const TYPE = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  wasm: 'application/wasm',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  png: 'image/png',
  ttf: 'font/ttf',
  txt: 'text/plain; charset=utf-8',
  json: 'application/json',
};
const PORT = 4817; // sabit: tarayıcı tasarımları adrese göre saklar, port değişirse eski canlı çizimler görünmez olur

export function openBrowser(address) {
  if (process.env.ORS_TARAYICI === '0') return;
  const [k, a] =
    process.platform === 'win32'
      ? ['rundll32', ['url.dll,FileProtocolHandler', address]]
      : process.platform === 'darwin'
        ? ['open', [address]]
        : ['xdg-open', [address]];
  const c = spawn(k, a, { detached: true, stdio: 'ignore' });
  c.on('error', () => {});
  c.unref();
}
export async function setupLive(root) {
  if (!existsSync(path.join(root, 'index.html')))
    throw new Error('Canlı izleme için program derlenmiş olmalı. Örs klasöründe bir kez "npm run build" çalıştır');
  const keyName = randomBytes(16).toString('hex'),
    dialogs = new Set(),
    listenTo = new Set();
  let shown = 0,
    session = null,
    images = new Map();
  const sendOut = (r, o) => r.write(`data: ${JSON.stringify(o)}\n\n`),
    toAll = o => {
      for (const r of dialogs) sendOut(r, o);
    },
    wakeUp = () => {
      for (const f of [...listenTo]) f();
    };
  /** kosul doğru olana ya da süre dolana dek bekler; sonucu koşulun değeridir */
  const waitFor = (condition, ms) =>
    new Promise(r => {
      if (condition()) return r(true);
      const z = setTimeout(() => finish(false), ms),
        f = () => {
          if (condition()) finish(true);
        },
        finish = v => {
          clearTimeout(z);
          listenTo.delete(f);
          r(v);
        };
      listenTo.add(f);
    });
  const s = http.createServer(async (q, r) => {
    const last = (code, body = '', type = 'txt', extra = {}) => {
        r.writeHead(code, {
          'Content-Type': TYPE[type],
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "frame-ancestors 'none'",
          'Referrer-Policy': 'no-referrer',
          'Cache-Control': 'no-store',
          ...extra,
        });
        r.end(body);
      },
      myHome = [`127.0.0.1:${s.address().port}`, `localhost:${s.address().port}`];
    if (!myHome.includes(q.headers.host) || (q.headers.origin && !myHome.some(e => q.headers.origin === `http://${e}`)))
      return last(403); // başka sitelerin sayfaları bu bilgisayardaki pencereye erişemesin
    const u = new URL(q.url, 'http://x');
    if (u.pathname === '/canli/olay' && q.method === 'GET') {
      if (u.searchParams.get('k') !== keyName) return last(403);
      r.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      for (const e of dialogs) {
        sendOut(e, { t: 'baska' });
        e.end();
      }
      dialogs.clear();
      dialogs.add(r);
      if (session) sendOut(r, { t: 'begin', ...session, incoming: undefined, shown });
      const heart = setInterval(() => r.write(':\n\n'), 15000);
      q.on('close', () => {
        clearInterval(heart);
        dialogs.delete(r);
        wakeUp();
      });
      return wakeUp();
    }
    if (u.pathname === '/canli/yanit' && q.method === 'POST') {
      if (q.headers['x-ors'] !== keyName) return last(403);
      const p = [];
      let n = 0;
      for await (const b of q) {
        n += b.length;
        if (n > 60e6) {
          last(413);
          return q.destroy();
        }
        p.push(b);
      }
      let v;
      try {
        v = JSON.parse(Buffer.concat(p));
      } catch {
        return last(400);
      }
      if (session && v.session === session.no) {
        if (v.t === 'gosterildi') shown = Math.max(shown, v.no | 0);
        if (v.t === 'takeOver') session.atUser = true;
        if (v.t === 'doc') {
          session.incoming = v;
          session.atUser = false;
        }
      }
      if (v.t === 'image') images.set(v.no, String(v.png || ''));
      last(204);
      return wakeUp();
    }
    if (q.method !== 'GET' && q.method !== 'HEAD') return last(405);
    let y;
    try {
      y = path.normalize(path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
    } catch {
      return last(400);
    }
    if (!y.startsWith(root + path.sep)) return last(403);
    try {
      last(200, await readFile(y), path.extname(y).slice(1) in TYPE ? path.extname(y).slice(1) : 'txt');
    } catch {
      last(404);
    }
  });
  for (let i = 0; ; i++) {
    try {
      await new Promise((arrow, h) => {
        s.once('error', h);
        s.listen(PORT + i, '127.0.0.1', () => {
          s.off('error', h);
          arrow();
        });
      });
      break;
    } catch (e) {
      if (e.code !== 'EADDRINUSE' || i > 20) throw e;
    }
  }
  s.unref();
  const address = `http://127.0.0.1:${s.address().port}/#canli=${keyName}`;
  let counter = 0;
  return {
    address,
    linked: () => dialogs.size > 0,
    get atUser() {
      return !!session?.atUser;
    },
    async begin(name, doc, mesh) {
      shown = 0;
      session = { no: ++counter, name, base: { doc, mesh }, steps: [], mesh: { ...mesh }, finished: false };
      if (!dialogs.size) openBrowser(address);
      else toAll({ t: 'begin', ...session, shown: 0 });
      return waitFor(() => dialogs.size > 0, 9000);
    },
    /** Adımı gönderir ve pencerede oynayana kadar bekler. Pencere duraklatılmışsa en çok 20 sn bekler, sonra yapay zekâ devam eder. */
    async step(a) {
      if (!session) return 'closed';
      a.no = session.steps.length + 1;
      const y = Object.fromEntries(Object.entries(a.mesh || {}).filter(([n]) => !(n in session.mesh)));
      if (Object.keys(y).length) a.mesh = y;
      else delete a.mesh;
      Object.assign(session.mesh, y);
      session.steps.push(a);
      session.finished = false;
      toAll({ t: 'step', session: session.no, step: a });
      if (!dialogs.size) return 'closed';
      await waitFor(() => shown >= a.no || !dialogs.size || session.atUser, 20000);
      return !dialogs.size ? 'closed' : shown >= a.no ? 'izlendi' : 'behind';
    },
    async finish() {
      if (!session) return;
      session.finished = true;
      toAll({ t: 'finished', session: session.no });
    },
    /** Bittikten sonra kullanıcı elindeki tasarımı değiştirmiş olabilir: son hali penceren alır */
    async lastState() {
      if (!session?.finished || !dialogs.size) return null;
      session.incoming = null;
      toAll({ t: 'ver', session: session.no });
      const arrived = await waitFor(() => session.incoming || session.atUser || !dialogs.size, 8000);
      if (session.atUser || !dialogs.size) return null;
      if (!arrived)
        throw new Error(
          'Örs penceresi yanıt vermedi. Kullanıcının değişikliği ezilmesin diye durdum: ondan pencereyi öne getirmesini ya da yenilemesini iste, sonra yeniden dene',
        );
      const g = session.incoming;
      session.incoming = null;
      return g;
    },
    receiveIncoming() {
      const g = session?.incoming;
      if (g) session.incoming = null;
      return g;
    },
    async image() {
      if (!dialogs.size) return null;
      const no = ++counter;
      toAll({ t: 'image', no });
      await waitFor(() => images.has(no), 15000);
      const p = images.get(no);
      images.delete(no);
      return p?.startsWith('data:image/png;base64,') ? p.slice(22) : null;
    },
    close() {
      for (const r of dialogs) r.end();
      s.close();
    },
  };
}
