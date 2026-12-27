import { describe, it, expect, afterAll } from 'vitest';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { canliKur } from '../mcp/canli.mjs';
import { ara, okumaSuresi } from '../src/canli.js';
const klasor = mkdtempSync(path.join(os.tmpdir(), 'ors-mcp-')), acik = []; afterAll(() => { acik.forEach(c => c.kill()); rmSync(klasor, { recursive: true, force: true }); });
function istemci(soruldu) {
  const c = spawn(process.execPath, ['mcp/sunucu.mjs'], { env: { ...process.env, ORS_TARAYICI: '0' }, stdio: ['pipe', 'pipe', 'ignore'] }), b = new Map(); acik.push(c); let n = 0; const yaz = o => c.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...o }) + '\n');
  createInterface({ input: c.stdout }).on('line', s => { const m = JSON.parse(s); if (m.method) return yaz({ id: m.id, result: soruldu(m) }); b.get(m.id)?.(m); });
  return { ham: s => c.stdin.write(s + '\n'), iste: (method, params) => new Promise(r => { const id = ++n; b.set(id, r); yaz({ id, method, params }); }), hatada: () => new Promise(r => b.set(null, r)) };
}
const v = r => JSON.parse(r.result.content[0].text), M = (ek = {}) => ({ _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {}, ...ek } });
describe('MCP sunucusu', () => {
  it('eski belirtim: el sıkışma, araç listesi, soruyu yapay zekâya bırakma, çizip kaydetme', async () => {
    const m = istemci(); expect((await m.iste('initialize', { protocolVersion: '2025-06-18', capabilities: {} })).result.protocolVersion).toBe('2025-06-18'); const { tools } = (await m.iste('tools/list')).result; expect(tools.length).toBeGreaterThan(15); for (const t of tools) expect(t.inputSchema.type).toBe('object');
    const s = await m.iste('tools/call', { name: 'tasarim_baslat', arguments: { ad: 'A' } }); expect(s.result.content[0].text).toContain('canlı izlemek ister misin'); expect((await m.iste('tools/call', { name: 'parca_ekle', arguments: { tur: 'kutu', aciklama: '' } })).result.isError).toBe(true);
    await m.iste('tools/call', { name: 'tasarim_baslat', arguments: { ad: 'A', izleme: 'dogrudan' } }); expect(v(await m.iste('tools/call', { name: 'parca_ekle', arguments: { tur: 'kutu', aciklama: 'x' } })).tamam).toBe(true);
    for (const b of ['ors', 'stl', '3mf', 'obj']) { const y = path.join(klasor, `a.${b}`), r = v(await m.iste('tools/call', { name: 'kaydet', arguments: { bicim: b, yol: y } })); expect(r.kaydedildi).toBe(y); expect(readFileSync(y).length).toBeGreaterThan(100); } expect(readFileSync(path.join(klasor, 'a.3mf')).subarray(0, 2).toString()).toBe('PK');
    const e = await m.iste('tools/call', { name: 'kaydet', arguments: { bicim: 'stl', yol: path.join(klasor, 'a.stl') } }); expect(e.result.isError).toBe(true); expect(e.result.content[0].text).toContain('zaten var'); expect((await m.iste('olmayan')).error.code).toBe(-32601); const h = m.hatada(); m.ham('{bozuk'); expect((await h).error.code).toBe(-32700);
    expect(v(await m.iste('tools/call', { name: 'tasarim_baslat', arguments: { ad: 'B', izleme: 'dogrudan', dosya: path.join(klasor, 'a.ors') } })).parcalar.length).toBe(1);
  });
  it('gear tools: mate, check, train', async () => {
    const m = istemci();
    const call = async (name, args) => v(await m.iste('tools/call', { name, arguments: args }));
    await m.iste('initialize', { protocolVersion: '2025-06-18', capabilities: {} });
    await call('tasarim_baslat', { ad: 'G', izleme: 'dogrudan' });
    await call('parca_ekle', { tur: 'disli', ad: 'A', aciklama: '' });
    expect((await call('gear_mate', { gear: 'A', ratio: 2, name: 'B', aciklama: '' })).gears).toMatchObject({ added: ['B'], ratio: 2, mesh: true });
    expect(await call('gear_check', { first: 'A', second: 'B' })).toMatchObject({ mesh: true, distance: 45 });
    expect((await call('gear_train', { ratio: 10, aciklama: '' })).gears.ratio).toBe(10);
  }, 20000);
  it('eski belirtim: istemci destekliyorsa soru kullanıcıya gider', async () => { let q; const m = istemci(s => { q = s; return { action: 'accept', content: { izleme: 'dogrudan' } }; }); await m.iste('initialize', { protocolVersion: '2025-11-25', capabilities: { elicitation: {} } }); expect(v(await m.iste('tools/call', { name: 'tasarim_baslat', arguments: { ad: 'A' } })).izleme).toBe('dogrudan'); expect(q.method).toBe('elicitation/create'); expect(q.params.requestedSchema.properties.izleme.enum).toEqual(['canli', 'dogrudan']); });
  it('yalnız adresle soru soran istemciye form gitmez', async () => { let q = 0; const m = istemci(() => { q++; return {}; }); await m.iste('initialize', { protocolVersion: '2025-11-25', capabilities: { elicitation: { url: {} } } }); expect((await m.iste('tools/call', { name: 'tasarim_baslat', arguments: { ad: 'A' } })).result.content[0].text).toContain('henüz başlamadı'); expect(q).toBe(0); });
  it('yeni belirtim: discover, sürüm hatası, soru ve yinelenen istek', async () => {
    const m = istemci(), d = await m.iste('server/discover', M()); expect(d.result.resultType).toBe('complete'); expect(d.result.supportedVersions).toContain('2026-07-28'); const l = await m.iste('tools/list', M()); expect(l.result.ttlMs).toBeGreaterThan(0); expect(l.result.cacheScope).toBe('public'); const y = await m.iste('tools/list', M({ 'io.modelcontextprotocol/protocolVersion': '1999-01-01' })); expect(y.error.code).toBe(-32022); expect(y.error.data.supported).toContain('2026-07-28');
    const ek = M({ 'io.modelcontextprotocol/clientCapabilities': { elicitation: {} } }), s = await m.iste('tools/call', { ...ek, name: 'tasarim_baslat', arguments: { ad: 'A' } }); expect(s.result.resultType).toBe('input_required'); expect(s.result.inputRequests.izleme.method).toBe('elicitation/create');
    const r = await m.iste('tools/call', { ...ek, name: 'tasarim_baslat', arguments: { ad: 'A' }, inputResponses: { izleme: { action: 'decline' } } }); expect(r.result.resultType).toBe('complete'); expect(v(r).izleme).toBe('dogrudan');
  });
});
describe('canlı sunucu', () => {
  it('yalnız doğru anahtar, doğru adres ve kendi sayfası erişir', async () => {
    process.env.ORS_TARAYICI = '0'; const k = path.join(klasor, 'dist'); mkdirSync(k); writeFileSync(path.join(k, 'index.html'), 'ana'); writeFileSync(path.join(klasor, 'gizli.txt'), 'gizli'); const c = await canliKur(k), u = new URL(c.adres), key = u.hash.slice(7);
    const al = (yol, headers = {}, method = 'GET') => new Promise((r, h) => { const q = http.request({ host: '127.0.0.1', port: u.port, path: yol, method, headers }, y => { let t = ''; y.on('data', b => { t += b; if (yol.startsWith('/canli/olay')) { y.destroy(); r([y.statusCode, t]); } }); y.on('end', () => r([y.statusCode, t])); }); q.on('error', h); q.end(method === 'POST' ? '{}' : undefined); });
    expect(await al('/')).toEqual([200, 'ana']); expect((await al('/', { Host: 'kotu.com' }))[0]).toBe(403); expect((await al('/', { Origin: 'https://kotu.com' }))[0]).toBe(403); expect((await al('/canli/olay?k=yanlis'))[0]).toBe(403); expect((await al('/canli/yanit', {}, 'POST'))[0]).toBe(403); expect((await al('/canli/yanit', { 'X-Ors': key }, 'POST'))[0]).toBe(204); for (const y of ['/../gizli.txt', '/%2e%2e/gizli.txt', '/..%5cgizli.txt', '/%2e%2e%5cgizli.txt']) expect((await al(y))[1]).not.toContain('gizli'); expect((await al('/api/oturum'))[0]).toBe(404); c.kapat();
  });
  it('ara haller ve okuma süresi', () => { expect(ara({ p: { x: 10, d: 1.5 }, ad: 'a' }, { p: { x: 20, d: 2.5, yeni: 3 }, ad: 'b' }, .5)).toEqual({ p: { x: 15, d: 2, yeni: 3 }, ad: 'b' }); expect(ara({ p: { x: 1 } }, { p: { x: 'a/2' } }, .5)).toEqual({ p: { x: 'a/2' } }); expect(okumaSuresi({ aciklama: '', elle: '' })).toBe(2000); expect(okumaSuresi({ aciklama: 'a '.repeat(400), elle: '' })).toBe(11000); });
});
