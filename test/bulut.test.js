import { describe, expect, it, vi } from 'vitest';
import { bulutKur, kimlikUret } from '../src/bulut.js';

// Sunucunun sürüm kuralını taklit eder: bilinen sürüm tutmazsa 409, hiçbir şey yazılmaz.
function sunucu() {
  const t = new Map(); let kopuk = false, kayip = false, once = null;
  return { t, kopar(v) { kopuk = v; }, yanitKaybet() { kayip = true; }, once(f) { once = f; }, api: async (y, yol, g) => {
    if (kopuk) throw new Error('ağ yok'); const id = yol.split('/')[2], v = t.get(id);
    if (y === 'GET' && !id) return { durum: 200, veri: { tasarimlar: [...t.values()].map(({ icerik, ...q }) => q) } };
    if (y === 'GET') return v ? { durum: 200, veri: structuredClone(v) } : { durum: 404, veri: {} };
    if (y === 'DELETE') { if (v && v.surum !== g.surum) return { durum: 409, veri: { surum: v.surum } }; t.delete(id); return { durum: 200, veri: {} }; }
    if (once) { const f = once; once = null; await f(); }
    if ((v?.surum || 0) !== g.surum) return { durum: 409, veri: { surum: v?.surum || 0 } };
    t.set(id, { kimlik: id, ...structuredClone(g), surum: g.surum + 1 }); if (kayip) { kayip = false; throw new Error('yanıt gelmedi'); } return { durum: 200, veri: { surum: g.surum + 1 } };
  } };
}
function cihaz(s, h = 1) {
  const a = new Map(), b = new Map(), k = q => q && structuredClone(q); const c = { a, b, h, haber: [], tasindi: [] };
  c.depo = { oku: async i => k(a.get(i)), yaz: async q => { a.set(q.id, k(q)); }, sil: async i => { a.delete(i); }, bag: async i => k(b.get(i)), baglar: async () => [...b.values()], bagYaz: async q => { b.set(q.id, k(q)); }, bagSil: async i => { b.delete(i); },
    yazEger: async (q, taban, hesap) => { const e = a.get(q.id); if (e && e.zaman !== taban) return false; a.set(q.id, k(q)); if (hesap && !b.has(q.id)) b.set(q.id, { id: q.id, hesap, surum: 0, zaman: 0 }); return true; },
    ayir: async (yeni, ek, gelen, bagi) => { const e = a.get(gelen.id), t = e && { ...k(e), id: yeni, ad: e.ad + ek }; if (t) { a.set(yeni, t); b.set(yeni, { id: yeni, hesap: bagi.hesap, surum: 0, zaman: 0 }); } a.set(gelen.id, k(gelen)); b.set(gelen.id, bagi); return t; } };
  c.bulut = bulutKur({ depo: c.depo, api: s.api, hesap: () => c.h, haber: (...m) => c.haber.push(m), tasindi: (...m) => c.tasindi.push(m), bekle: 100 });
  c.koy = (id, ad, zaman) => a.set(id, { id, ad, zaman, belge: { ad, dugum: [{ tur: 'kutu', p: {} }], deg: [] }, ag: {}, resim: null }); return c;
}

describe('bulut eşitlemesi', () => {
  it('kimlik sunucunun kabul ettiği biçimde', () => { for (let i = 0; i < 200; i++) expect(kimlikUret()).toMatch(/^[a-z0-9]{6,40}$/); });
  it('gönderir, değişmeyeni yeniden göndermez, öteki cihaz indirir', async () => {
    const s = sunucu(), x = cihaz(s), y = cihaz(s); x.koy('t1', 'Kutu', 10);
    expect(await x.bulut.gonder('t1')).toBe('gitti'); expect(await x.bulut.gonder('t1')).toBe('ayni');
    await y.bulut.liste(); await y.bulut.acmadan('t1'); expect(y.a.get('t1').belge.dugum[0].p).toEqual({}); expect(await y.bulut.gonder('t1')).toBe('ayni');
    y.koy('t1', 'Kutu 2', 20); await y.bulut.gonder('t1'); await x.bulut.liste(); await x.bulut.acmadan('t1'); expect(x.a.get('t1').ad).toBe('Kutu 2');
  });
  it('iki cihazda değişen tasarımın iki hali de kalır', async () => {
    const s = sunucu(), x = cihaz(s), y = cihaz(s); x.koy('t1', 'İlk', 10); await x.bulut.gonder('t1'); await y.bulut.liste(); await y.bulut.acmadan('t1');
    x.koy('t1', 'X hali', 20); await x.bulut.gonder('t1'); y.koy('t1', 'Y hali', 21); await y.bulut.liste(); await y.bulut.acmadan('t1'); expect(y.a.get('t1').ad).toBe('Y hali');
    expect(await y.bulut.gonder('t1')).toBe('gitti'); const [eski, yeni] = y.tasindi[0]; expect(eski).toBe('t1');
    expect(y.a.get('t1').ad).toBe('X hali'); expect(y.a.get(yeni).ad).toBe('Y hali (bu bilgisayar)'); expect(s.t.get('t1').ad).toBe('X hali'); expect(s.t.get(yeni).ad).toBe('Y hali (bu bilgisayar)');
  });
  it('gönderim sürerken yapılan değişiklik çakışmada kaybolmaz', async () => {
    const s = sunucu(), x = cihaz(s), y = cihaz(s); x.koy('t1', 'İlk', 10); await x.bulut.gonder('t1'); await y.bulut.liste(); await y.bulut.acmadan('t1'); x.koy('t1', 'X', 20); await x.bulut.gonder('t1');
    y.koy('t1', 'Y1', 21); s.once(() => y.koy('t1', 'Y2', 22)); await y.bulut.gonder('t1'); expect([...y.a.values()].map(q => q.ad).sort()).toEqual(['X', 'Y2 (bu bilgisayar)']); expect(y.tasindi[0][3]).toBe(22);
  });
  it('yanıtı kaybolan gönderim kendisiyle çakışmaz', async () => {
    const s = sunucu(), x = cihaz(s); x.koy('t1', 'A', 10); s.yanitKaybet(); await expect(x.bulut.gonder('t1')).rejects.toThrow(); x.koy('t1', 'B', 20); expect(await x.bulut.gonder('t1')).toBe('gitti'); expect(x.a.size).toBe(1); expect(s.t.get('t1').ad).toBe('B');
  });
  it('başka cihazda silinen tasarım kendiliğinden geri gelmez, burada durur, istenirse eklenir', async () => {
    const s = sunucu(), x = cihaz(s); x.koy('t1', 'A', 10); await x.bulut.gonder('t1'); s.t.delete('t1'); x.koy('t1', 'B', 20); expect(await x.bulut.gonder('t1')).toBe('silinmis'); expect(s.t.size).toBe(0); expect(x.a.get('t1').ad).toBe('B');
    x.koy('t1', 'C', 30); await x.bulut.gecikenler(); expect(s.t.size).toBe(0); expect(await x.bulut.gonder('t1', true)).toBe('gitti'); expect(s.t.get('t1').ad).toBe('C');
  });
  it('eski hali bilen cihaz yenisini ancak ikinci onayla siler', async () => {
    const s = sunucu(), x = cihaz(s), y = cihaz(s); x.koy('t1', 'A', 10); await x.bulut.gonder('t1'); await y.bulut.liste(); await y.bulut.acmadan('t1'); x.koy('t1', 'B', 20); await x.bulut.gonder('t1');
    await expect(y.bulut.sil('t1')).rejects.toThrow('başka bir cihazda'); expect(s.t.get('t1').ad).toBe('B'); expect(y.a.has('t1')).toBe(true); await y.bulut.sil('t1'); expect(s.t.size).toBe(0);
  });
  it('ilk gönderimi yapılamamış tasarım sonraki girişte gider', async () => {
    const s = sunucu(), x = cihaz(s); await x.depo.yazEger({ id: 't9', ad: 'Yarım', zaman: 5, belge: { dugum: [] } }, null, 1); await x.bulut.gecikenler(); expect(s.t.get('t9').ad).toBe('Yarım');
  });
  it('başka hesabın tasarımını bu hesaba göndermez', async () => {
    const s = sunucu(), s2 = sunucu(), x = cihaz(s); x.koy('t1', 'A', 10); await x.bulut.gonder('t1'); x.h = 2; x.koy('t1', 'B', 20);
    expect(await x.bulut.gonder('t1')).toBe('baska'); expect(s.t.get('t1').ad).toBe('A'); x.h = null; expect(await x.bulut.gonder('t1')).toBe('yok'); expect(s2.t.size).toBe(0);
  });
  it('ağ yokken silmez, tasarım iki yerde de durur', async () => {
    const s = sunucu(), x = cihaz(s); x.koy('t1', 'A', 10); await x.bulut.gonder('t1'); s.kopar(true); await expect(x.bulut.sil('t1')).rejects.toThrow('ağ yok'); expect(x.a.has('t1')).toBe(true); s.kopar(false); await x.bulut.sil('t1'); expect(x.a.has('t1')).toBe(false); expect(s.t.has('t1')).toBe(false); expect(x.b.size).toBe(0);
  });
  it('kaydettikçe bekler, bir kez gönderir; kopan gönderim sonra tamamlanır', async () => {
    vi.useFakeTimers(); const s = sunucu(), x = cihaz(s); for (const z of [1, 2, 3]) { x.koy('t1', 'A' + z, z); x.bulut.sonra('t1'); } await vi.advanceTimersByTimeAsync(150); expect(s.t.get('t1')).toMatchObject({ ad: 'A3', surum: 1 });
    s.kopar(true); x.koy('t1', 'A4', 4); x.bulut.sonra('t1'); await vi.advanceTimersByTimeAsync(150); expect(x.haber.at(-1)[0]).toBe('hata'); s.kopar(false); vi.useRealTimers(); await x.bulut.gecikenler(); expect(s.t.get('t1').ad).toBe('A4');
  });
});
