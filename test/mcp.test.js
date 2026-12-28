import { describe, it, expect, afterAll } from 'vitest';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { setupLive } from '../mcp/live.mjs';
import { search, readingTime } from '../src/integrations/live.js';
const folder = mkdtempSync(path.join(os.tmpdir(), 'ors-mcp-')),
  isOpen = [];
afterAll(() => {
  isOpen.forEach(c => c.kill());
  rmSync(folder, { recursive: true, force: true });
});
function client(asked) {
  const c = spawn(process.execPath, ['mcp/server.mjs'], {
      env: { ...process.env, ORS_TARAYICI: '0' },
      stdio: ['pipe', 'pipe', 'ignore'],
    }),
    b = new Map();
  isOpen.push(c);
  let n = 0;
  const write = o => c.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...o }) + '\n');
  createInterface({ input: c.stdout }).on('line', s => {
    const m = JSON.parse(s);
    if (m.method) return write({ id: m.id, result: asked(m) });
    b.get(m.id)?.(m);
  });
  return {
    raw: s => c.stdin.write(s + '\n'),
    askFor: (method, params) =>
      new Promise(r => {
        const id = ++n;
        b.set(id, r);
        write({ id, method, params });
      }),
    onError: () => new Promise(r => b.set(null, r)),
  };
}
const v = r => JSON.parse(r.result.content[0].text),
  M = (extra = {}) => ({
    _meta: {
      'io.modelcontextprotocol/protocolVersion': '2026-07-28',
      'io.modelcontextprotocol/clientCapabilities': {},
      ...extra,
    },
  });
describe('MCP sunucusu', () => {
  it('eski belirtim: el sıkışma, araç listesi, soruyu yapay zekâya bırakma, çizip kaydetme', async () => {
    const m = client();
    expect(
      (await m.askFor('initialize', { protocolVersion: '2025-06-18', capabilities: {} })).result.protocolVersion,
    ).toBe('2025-06-18');
    const { tools } = (await m.askFor('tools/list')).result;
    expect(tools.length).toBeGreaterThan(15);
    for (const t of tools) expect(t.inputSchema.type).toBe('object');
    const s = await m.askFor('tools/call', { name: 'start_design', arguments: { name: 'A' } });
    expect(s.result.content[0].text).toContain('canlı izlemek ister misin');
    expect(
      (await m.askFor('tools/call', { name: 'add_part', arguments: { type: 'box', description: '' } })).result.isError,
    ).toBe(true);
    await m.askFor('tools/call', { name: 'start_design', arguments: { name: 'A', watching: 'direct' } });
    expect(v(await m.askFor('tools/call', { name: 'add_part', arguments: { type: 'box', description: 'x' } })).ok).toBe(
      true,
    );
    for (const b of ['ors', 'stl', '3mf', 'obj', 'step', 'glb']) {
      const y = path.join(folder, `a.${b}`),
        r = v(await m.askFor('tools/call', { name: 'save', arguments: { format: b, path: y } }));
      expect(r.saved).toBe(y);
      expect(readFileSync(y).length).toBeGreaterThan(100);
    }
    expect(readFileSync(path.join(folder, 'a.3mf')).subarray(0, 2).toString()).toBe('PK');
    expect(readFileSync(path.join(folder, 'a.step'), 'utf8')).toMatch(/^ISO-10303-21/);
    expect(readFileSync(path.join(folder, 'a.glb')).subarray(0, 4).toString()).toBe('glTF');
    const e = await m.askFor('tools/call', {
      name: 'save',
      arguments: { format: 'stl', path: path.join(folder, 'a.stl') },
    });
    expect(e.result.isError).toBe(true);
    expect(e.result.content[0].text).toContain('zaten var');
    expect((await m.askFor('olmayan')).error.code).toBe(-32601);
    const h = m.onError();
    m.raw('{bozuk');
    expect((await h).error.code).toBe(-32700);
    expect(
      v(
        await m.askFor('tools/call', {
          name: 'start_design',
          arguments: { name: 'B', watching: 'direct', file: path.join(folder, 'a.ors') },
        }),
      ).parts.length,
    ).toBe(1);
  });
  it('gear tools: mate, check, train', async () => {
    const m = client();
    const call = async (name, args) => v(await m.askFor('tools/call', { name, arguments: args }));
    await m.askFor('initialize', { protocolVersion: '2025-06-18', capabilities: {} });
    await call('start_design', { name: 'G', watching: 'direct' });
    await call('add_part', { type: 'gear', name: 'A', description: '' });
    expect((await call('gear_mate', { gear: 'A', ratio: 2, name: 'B', description: '' })).gears).toMatchObject({
      added: ['B'],
      ratio: 2,
      mesh: true,
    });
    expect(await call('gear_check', { first: 'A', second: 'B' })).toMatchObject({ mesh: true, distance: 45 });
    expect((await call('gear_train', { ratio: 10, description: '' })).gears.ratio).toBe(10);
  }, 20000);
  it('eski belirtim: istemci destekliyorsa soru kullanıcıya gider', async () => {
    let q;
    const m = client(s => {
      q = s;
      return { action: 'accept', content: { watching: 'direct' } };
    });
    await m.askFor('initialize', { protocolVersion: '2025-11-25', capabilities: { elicitation: {} } });
    expect(v(await m.askFor('tools/call', { name: 'start_design', arguments: { name: 'A' } })).watching).toBe('direct');
    expect(q.method).toBe('elicitation/create');
    expect(q.params.requestedSchema.properties.watching.enum).toEqual(['live', 'direct']);
  });
  it('yalnız adresle soru soran istemciye form gitmez', async () => {
    let q = 0;
    const m = client(() => {
      q++;
      return {};
    });
    await m.askFor('initialize', { protocolVersion: '2025-11-25', capabilities: { elicitation: { url: {} } } });
    expect(
      (await m.askFor('tools/call', { name: 'start_design', arguments: { name: 'A' } })).result.content[0].text,
    ).toContain('henüz başlamadı');
    expect(q).toBe(0);
  });
  it('yeni belirtim: discover, sürüm hatası, soru ve yinelenen istek', async () => {
    const m = client(),
      d = await m.askFor('server/discover', M());
    expect(d.result.resultType).toBe('complete');
    expect(d.result.supportedVersions).toContain('2026-07-28');
    const l = await m.askFor('tools/list', M());
    expect(l.result.ttlMs).toBeGreaterThan(0);
    expect(l.result.cacheScope).toBe('public');
    const y = await m.askFor('tools/list', M({ 'io.modelcontextprotocol/protocolVersion': '1999-01-01' }));
    expect(y.error.code).toBe(-32022);
    expect(y.error.data.supported).toContain('2026-07-28');
    const extra = M({ 'io.modelcontextprotocol/clientCapabilities': { elicitation: {} } }),
      s = await m.askFor('tools/call', { ...extra, name: 'start_design', arguments: { name: 'A' } });
    expect(s.result.resultType).toBe('input_required');
    expect(s.result.inputRequests.watching.method).toBe('elicitation/create');
    const r = await m.askFor('tools/call', {
      ...extra,
      name: 'start_design',
      arguments: { name: 'A' },
      inputResponses: { watching: { action: 'decline' } },
    });
    expect(r.result.resultType).toBe('complete');
    expect(v(r).watching).toBe('direct');
  });
});
describe('canlı sunucu', () => {
  it('yalnız doğru anahtar, doğru adres ve kendi sayfası erişir', async () => {
    process.env.ORS_TARAYICI = '0';
    const k = path.join(folder, 'dist');
    mkdirSync(k);
    writeFileSync(path.join(k, 'index.html'), 'main');
    writeFileSync(path.join(folder, 'gizli.txt'), 'hidden');
    const c = await setupLive(k),
      u = new URL(c.address),
      key = u.hash.slice(7);
    const take = (path, headers = {}, method = 'GET') =>
      new Promise((r, h) => {
        const q = http.request({ host: '127.0.0.1', port: u.port, path: path, method, headers }, y => {
          let t = '';
          y.on('data', b => {
            t += b;
            if (path.startsWith('/canli/olay')) {
              y.destroy();
              r([y.statusCode, t]);
            }
          });
          y.on('end', () => r([y.statusCode, t]));
        });
        q.on('error', h);
        q.end(method === 'POST' ? '{}' : undefined);
      });
    expect(await take('/')).toEqual([200, 'main']);
    expect((await take('/', { Host: 'kotu.com' }))[0]).toBe(403);
    expect((await take('/', { Origin: 'https://kotu.com' }))[0]).toBe(403);
    expect((await take('/canli/olay?k=yanlis'))[0]).toBe(403);
    expect((await take('/canli/yanit', {}, 'POST'))[0]).toBe(403);
    expect((await take('/canli/yanit', { 'X-Ors': key }, 'POST'))[0]).toBe(204);
    for (const y of ['/../gizli.txt', '/%2e%2e/gizli.txt', '/..%5cgizli.txt', '/%2e%2e%5cgizli.txt'])
      expect((await take(y))[1]).not.toContain('hidden');
    expect((await take('/api/oturum'))[0]).toBe(404);
    c.close();
  });
  it('ara haller ve okuma süresi', () => {
    expect(search({ p: { x: 10, d: 1.5 }, name: 'a' }, { p: { x: 20, d: 2.5, fresh: 3 }, name: 'b' }, 0.5)).toEqual({
      p: { x: 15, d: 2, fresh: 3 },
      name: 'b',
    });
    expect(search({ p: { x: 1 } }, { p: { x: 'a/2' } }, 0.5)).toEqual({ p: { x: 'a/2' } });
    expect(readingTime({ description: '', manual: '' })).toBe(2000);
    expect(readingTime({ description: 'a '.repeat(400), manual: '' })).toBe(11000);
  });
});
