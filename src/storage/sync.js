// Bulut eşitlemesi. Yerel depo her zaman asıldır; buluttaki sürüm numarası tutmazsa hiçbir taraf ezilmez, iki hali de kalır.
// api(yontem, yol, govde) → { durum, veri }. Ağ yoksa hata fırlatır.
export const createIdentity = () =>
  `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`;
export function setupCloud({ storage, api, account, news = () => {}, moved = () => {}, waitFor = 4000 }) {
  let order = Promise.resolve(),
    far = new Map();
  const clock = new Map(),
    confirmErase = new Map();
  const sortBy = f => {
    const s = order.then(f);
    order = s.catch(() => {});
    return s;
  };
  const fail = c => new Error(c.data?.message || `Sunucu yanıtı ${c.status}`);
  const myOwn = b => b && b.account === account();

  async function bring(id) {
    const c = await api('GET', `/tasarimlar/${id}`);
    if (c.status !== 200) throw fail(c);
    const v = c.data;
    return [
      { id, name: v.name, time: v.time, doc: v.content.doc, mesh: v.content.mesh || {}, image: v.image },
      { id, account: account(), version: v.version, time: v.time },
    ];
  }
  async function downloadInner(id) {
    const q = await storage.read(id),
      [k, b] = await bring(id);
    if (!(await storage.writeIf(k, q?.time))) throw new Error('Tasarım bu sırada değişti, yeniden aç');
    await storage.writeLink(b);
  }
  async function sendInner(id, force, times = 0) {
    const h = account(),
      q = await storage.read(id);
    if (!h || !q) return 'yok';
    let b = await storage.link(id);
    if (b && b.account !== h) return 'baska';
    if (b?.version === -1) {
      if (!force) return 'silinmis';
      b = null;
    }
    if (b && b.time === q.time) return 'sameAs';
    const version = b?.version || 0;
    await storage.writeLink({ id, account: h, version, time: b?.time || 0, sentTime: q.time });
    const c = await api('PUT', `/tasarimlar/${id}`, {
      name: q.name || 'Adsız tasarım',
      time: q.time,
      version,
      image: q.image || null,
      content: { doc: q.doc, mesh: q.mesh || {} },
    });
    if (c.status === 200) {
      await storage.writeLink({ id, account: h, version: c.data.version, time: q.time });
      far.set(id, { identity: id, name: q.name, time: q.time, version: c.data.version, image: q.image });
      return 'gitti';
    }
    if (c.status !== 409 || times > 2) throw fail(c);
    // Hesaptan silinmiş: kendiliğinden geri koyma. Buradaki hal durur, kullanıcı isterse yeniden ekler.
    if (!c.data.version) {
      await storage.writeLink({ id, account: h, version: -1, time: 0 });
      far.delete(id);
      news('silinmis', q.name, id);
      return 'silinmis';
    }
    const [incoming, itsLink] = await bring(id);
    // Önceki gönderim ulaşmış ama yanıtı gelmemiş: başka cihaz değil, biziz
    if (b?.sentTime && itsLink.time === b.sentTime && itsLink.version === version + 1) {
      await storage.writeLink(itsLink);
      return sendInner(id, force, times + 1);
    }
    const fresh = createIdentity(),
      t = await storage.detach(fresh, ' (bu bilgisayar)', incoming, itsLink);
    if (!t) return 'yok';
    moved(id, fresh, t.name, t.time);
    news('collision', q.name, id);
    return sendInner(fresh, false, times + 1);
  }
  const send = (id, force) => sortBy(() => sendInner(id, force));
  return {
    send,
    // Her yerel kayıttan sonra: birkaç saniye duraklayınca gönderir
    after(id) {
      if (!account()) return;
      clearTimeout(clock.get(id));
      clock.set(
        id,
        setTimeout(() => {
          clock.delete(id);
          send(id)
            .then(async s => {
              if (s === 'gitti' || s === 'sameAs') news('gitti', '', id, (await storage.link(id))?.time);
            })
            .catch(e => news('fail', e.message, id));
        }, waitFor),
      );
    },
    // Sekme erken kapandıysa ya da ağ koptuysa gönderilememiş değişiklikler: girişte ve bağlantı gelince
    async delayed() {
      const h = account();
      if (!h) return;
      for (const b of await storage.links())
        if (b.account === h && b.version !== -1 && account() === h) {
          const q = await storage.read(b.id);
          if (q && q.time !== b.time) await send(b.id).catch(() => {});
        }
    },
    async immediately() {
      for (const [id, t] of [...clock]) {
        clearTimeout(t);
        clock.delete(id);
        await send(id);
      }
    },
    async list() {
      if (!account()) {
        far = new Map();
        return [];
      }
      const c = await api('GET', '/tasarimlar');
      if (c.status !== 200) throw fail(c);
      far = new Map(c.data.designs.map(t => [t.identity, t]));
      return c.data.designs;
    },
    // Açmadan önce: bulutta daha yenisi varsa indirir. Burada da değişmişse dokunmaz, ayrım gönderirken yapılır.
    withoutOpening: id =>
      sortBy(async () => {
        if (!account()) return;
        const u = far.get(id),
          q = await storage.read(id),
          b = await storage.link(id);
        if (!u) return;
        if (!q) return downloadInner(id);
        if (myOwn(b) && u.version > b.version && q.time === b.time) await downloadInner(id);
      }),
    // Başka cihazda değişmişse ilk denemede silmez; kullanıcı yeniden isterse o sürümü siler
    erase: id => {
      clearTimeout(clock.get(id));
      clock.delete(id);
      return sortBy(async () => {
        const b = await storage.link(id);
        if (account() && b?.version !== -1 && (myOwn(b) || (!b && far.has(id)))) {
          const c = await api('DELETE', `/tasarimlar/${id}`, {
            version: confirmErase.get(id) ?? b?.version ?? far.get(id).version,
          });
          if (c.status === 409) {
            confirmErase.set(id, c.data.version);
            throw new Error('bu tasarım başka bir cihazda değişmiş. Yine de silmek istiyorsan yeniden sil');
          }
          if (c.status !== 200) throw fail(c);
          far.delete(id);
          confirmErase.delete(id);
        }
        if (b) await storage.deleteLink(id);
        await storage.erase(id);
      });
    },
    async forget(h) {
      for (const b of await storage.links()) if (b.account === h) await storage.deleteLink(b.id);
      far = new Map();
    },
    halt() {
      for (const t of clock.values()) clearTimeout(t);
      clock.clear();
      far = new Map();
    },
  };
}
