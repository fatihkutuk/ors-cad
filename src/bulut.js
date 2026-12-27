// Bulut eşitlemesi. Yerel depo her zaman asıldır; buluttaki sürüm numarası tutmazsa hiçbir taraf ezilmez, iki hali de kalır.
// api(yontem, yol, govde) → { durum, veri }. Ağ yoksa hata fırlatır.
export const kimlikUret = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`;
export function bulutKur({ depo, api, hesap, haber = () => {}, tasindi = () => {}, bekle = 4000 }) {
  let sira = Promise.resolve(), uzak = new Map(); const saat = new Map(), silOnay = new Map();
  const sirala = f => { const s = sira.then(f); sira = s.catch(() => {}); return s; };
  const hata = c => new Error(c.veri?.message || `Sunucu yanıtı ${c.durum}`);
  const benimki = b => b && b.hesap === hesap();

  async function getir(id) {
    const c = await api('GET', `/tasarimlar/${id}`); if (c.durum !== 200) throw hata(c); const v = c.veri;
    return [{ id, ad: v.ad, zaman: v.zaman, belge: v.icerik.belge, ag: v.icerik.ag || {}, resim: v.resim }, { id, hesap: hesap(), surum: v.surum, zaman: v.zaman }];
  }
  async function indirIc(id) { const q = await depo.oku(id), [k, b] = await getir(id); if (!await depo.yazEger(k, q?.zaman)) throw new Error('Tasarım bu sırada değişti, yeniden aç'); await depo.bagYaz(b); }
  async function gonderIc(id, zorla, kez = 0) {
    const h = hesap(), q = await depo.oku(id); if (!h || !q) return 'yok'; let b = await depo.bag(id);
    if (b && b.hesap !== h) return 'baska'; if (b?.surum === -1) { if (!zorla) return 'silinmis'; b = null; } if (b && b.zaman === q.zaman) return 'ayni';
    const surum = b?.surum || 0; await depo.bagYaz({ id, hesap: h, surum, zaman: b?.zaman || 0, giden: q.zaman });
    const c = await api('PUT', `/tasarimlar/${id}`, { ad: q.ad || 'Adsız tasarım', zaman: q.zaman, surum, resim: q.resim || null, icerik: { belge: q.belge, ag: q.ag || {} } });
    if (c.durum === 200) { await depo.bagYaz({ id, hesap: h, surum: c.veri.surum, zaman: q.zaman }); uzak.set(id, { kimlik: id, ad: q.ad, zaman: q.zaman, surum: c.veri.surum, resim: q.resim }); return 'gitti'; }
    if (c.durum !== 409 || kez > 2) throw hata(c);
    // Hesaptan silinmiş: kendiliğinden geri koyma. Buradaki hal durur, kullanıcı isterse yeniden ekler.
    if (!c.veri.surum) { await depo.bagYaz({ id, hesap: h, surum: -1, zaman: 0 }); uzak.delete(id); haber('silinmis', q.ad, id); return 'silinmis'; }
    const [gelen, bagi] = await getir(id);
    // Önceki gönderim ulaşmış ama yanıtı gelmemiş: başka cihaz değil, biziz
    if (b?.giden && bagi.zaman === b.giden && bagi.surum === surum + 1) { await depo.bagYaz(bagi); return gonderIc(id, zorla, kez + 1); }
    const yeni = kimlikUret(), t = await depo.ayir(yeni, ' (bu bilgisayar)', gelen, bagi); if (!t) return 'yok';
    tasindi(id, yeni, t.ad, t.zaman); haber('cakisma', q.ad, id); return gonderIc(yeni, false, kez + 1);
  }
  const gonder = (id, zorla) => sirala(() => gonderIc(id, zorla));
  return {
    gonder,
    // Her yerel kayıttan sonra: birkaç saniye duraklayınca gönderir
    sonra(id) { if (!hesap()) return; clearTimeout(saat.get(id)); saat.set(id, setTimeout(() => { saat.delete(id); gonder(id).then(async s => { if (s === 'gitti' || s === 'ayni') haber('gitti', '', id, (await depo.bag(id))?.zaman); }).catch(e => haber('hata', e.message, id)); }, bekle)); },
    // Sekme erken kapandıysa ya da ağ koptuysa gönderilememiş değişiklikler: girişte ve bağlantı gelince
    async gecikenler() { const h = hesap(); if (!h) return; for (const b of await depo.baglar()) if (b.hesap === h && b.surum !== -1 && hesap() === h) { const q = await depo.oku(b.id); if (q && q.zaman !== b.zaman) await gonder(b.id).catch(() => {}); } },
    async hemen() { for (const [id, t] of [...saat]) { clearTimeout(t); saat.delete(id); await gonder(id); } },
    async liste() { if (!hesap()) { uzak = new Map(); return []; } const c = await api('GET', '/tasarimlar'); if (c.durum !== 200) throw hata(c); uzak = new Map(c.veri.tasarimlar.map(t => [t.kimlik, t])); return c.veri.tasarimlar; },
    // Açmadan önce: bulutta daha yenisi varsa indirir. Burada da değişmişse dokunmaz, ayrım gönderirken yapılır.
    acmadan: id => sirala(async () => { if (!hesap()) return; const u = uzak.get(id), q = await depo.oku(id), b = await depo.bag(id); if (!u) return; if (!q) return indirIc(id); if (benimki(b) && u.surum > b.surum && q.zaman === b.zaman) await indirIc(id); }),
    // Başka cihazda değişmişse ilk denemede silmez; kullanıcı yeniden isterse o sürümü siler
    sil: id => { clearTimeout(saat.get(id)); saat.delete(id); return sirala(async () => {
      const b = await depo.bag(id); if (hesap() && b?.surum !== -1 && (benimki(b) || (!b && uzak.has(id)))) {
        const c = await api('DELETE', `/tasarimlar/${id}`, { surum: silOnay.get(id) ?? b?.surum ?? uzak.get(id).surum });
        if (c.durum === 409) { silOnay.set(id, c.veri.surum); throw new Error('bu tasarım başka bir cihazda değişmiş. Yine de silmek istiyorsan yeniden sil'); } if (c.durum !== 200) throw hata(c); uzak.delete(id); silOnay.delete(id); }
      if (b) await depo.bagSil(id); await depo.sil(id); }); },
    async unut(h) { for (const b of await depo.baglar()) if (b.hesap === h) await depo.bagSil(b.id); uzak = new Map(); },
    dur() { for (const t of saat.values()) clearTimeout(t); saat.clear(); uzak = new Map(); },
  };
}
