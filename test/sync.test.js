import { describe, expect, it, vi } from 'vitest';
import { setupCloud, createIdentity } from '../src/storage/sync.js';

// Sunucunun sürüm kuralını taklit eder: bilinen sürüm tutmazsa 409, hiçbir şey yazılmaz.
function server() {
  const t = new Map();
  let disconnected = false,
    lost = false,
    once = null;
  return {
    t,
    breakOff(v) {
      disconnected = v;
    },
    loseReply() {
      lost = true;
    },
    once(f) {
      once = f;
    },
    api: async (y, path, g) => {
      if (disconnected) throw new Error('ağ yok');
      const id = path.split('/')[2],
        v = t.get(id);
      if (y === 'GET' && !id) return { status: 200, data: { designs: [...t.values()].map(({ content, ...q }) => q) } };
      if (y === 'GET') return v ? { status: 200, data: structuredClone(v) } : { status: 404, data: {} };
      if (y === 'DELETE') {
        if (v && v.version !== g.version) return { status: 409, data: { version: v.version } };
        t.delete(id);
        return { status: 200, data: {} };
      }
      if (once) {
        const f = once;
        once = null;
        await f();
      }
      if ((v?.version || 0) !== g.version) return { status: 409, data: { version: v?.version || 0 } };
      t.set(id, { identity: id, ...structuredClone(g), version: g.version + 1 });
      if (lost) {
        lost = false;
        throw new Error('yanıt gelmedi');
      }
      return { status: 200, data: { version: g.version + 1 } };
    },
  };
}
function device(s, h = 1) {
  const a = new Map(),
    b = new Map(),
    k = q => q && structuredClone(q);
  const c = { a, b, h, news: [], moved: [] };
  c.storage = {
    read: async i => k(a.get(i)),
    write: async q => {
      a.set(q.id, k(q));
    },
    erase: async i => {
      a.delete(i);
    },
    link: async i => k(b.get(i)),
    links: async () => [...b.values()],
    writeLink: async q => {
      b.set(q.id, k(q));
    },
    deleteLink: async i => {
      b.delete(i);
    },
    writeIf: async (q, base, account) => {
      const e = a.get(q.id);
      if (e && e.time !== base) return false;
      a.set(q.id, k(q));
      if (account && !b.has(q.id)) b.set(q.id, { id: q.id, account, version: 0, time: 0 });
      return true;
    },
    detach: async (fresh, extra, incoming, itsLink) => {
      const e = a.get(incoming.id),
        t = e && { ...k(e), id: fresh, name: e.name + extra };
      if (t) {
        a.set(fresh, t);
        b.set(fresh, { id: fresh, account: itsLink.account, version: 0, time: 0 });
      }
      a.set(incoming.id, k(incoming));
      b.set(incoming.id, itsLink);
      return t;
    },
  };
  c.cloud = setupCloud({
    storage: c.storage,
    api: s.api,
    account: () => c.h,
    news: (...m) => c.news.push(m),
    moved: (...m) => c.moved.push(m),
    waitFor: 100,
  });
  c.put = (id, name, time) =>
    a.set(id, { id, name, time, doc: { name, nodes: [{ type: 'box', p: {} }], vars: [] }, mesh: {}, image: null });
  return c;
}

describe('bulut eşitlemesi', () => {
  it('kimlik sunucunun kabul ettiği biçimde', () => {
    for (let i = 0; i < 200; i++) expect(createIdentity()).toMatch(/^[a-z0-9]{6,40}$/);
  });
  it('gönderir, değişmeyeni yeniden göndermez, öteki cihaz indirir', async () => {
    const s = server(),
      x = device(s),
      y = device(s);
    x.put('t1', 'Kutu', 10);
    expect(await x.cloud.send('t1')).toBe('gitti');
    expect(await x.cloud.send('t1')).toBe('sameAs');
    await y.cloud.list();
    await y.cloud.withoutOpening('t1');
    expect(y.a.get('t1').doc.nodes[0].p).toEqual({});
    expect(await y.cloud.send('t1')).toBe('sameAs');
    y.put('t1', 'Kutu 2', 20);
    await y.cloud.send('t1');
    await x.cloud.list();
    await x.cloud.withoutOpening('t1');
    expect(x.a.get('t1').name).toBe('Kutu 2');
  });
  it('iki cihazda değişen tasarımın iki hali de kalır', async () => {
    const s = server(),
      x = device(s),
      y = device(s);
    x.put('t1', 'İlk', 10);
    await x.cloud.send('t1');
    await y.cloud.list();
    await y.cloud.withoutOpening('t1');
    x.put('t1', 'X hali', 20);
    await x.cloud.send('t1');
    y.put('t1', 'Y hali', 21);
    await y.cloud.list();
    await y.cloud.withoutOpening('t1');
    expect(y.a.get('t1').name).toBe('Y hali');
    expect(await y.cloud.send('t1')).toBe('gitti');
    const [old, fresh] = y.moved[0];
    expect(old).toBe('t1');
    expect(y.a.get('t1').name).toBe('X hali');
    expect(y.a.get(fresh).name).toBe('Y hali (bu bilgisayar)');
    expect(s.t.get('t1').name).toBe('X hali');
    expect(s.t.get(fresh).name).toBe('Y hali (bu bilgisayar)');
  });
  it('gönderim sürerken yapılan değişiklik çakışmada kaybolmaz', async () => {
    const s = server(),
      x = device(s),
      y = device(s);
    x.put('t1', 'İlk', 10);
    await x.cloud.send('t1');
    await y.cloud.list();
    await y.cloud.withoutOpening('t1');
    x.put('t1', 'X', 20);
    await x.cloud.send('t1');
    y.put('t1', 'Y1', 21);
    s.once(() => y.put('t1', 'Y2', 22));
    await y.cloud.send('t1');
    expect([...y.a.values()].map(q => q.name).sort()).toEqual(['X', 'Y2 (bu bilgisayar)']);
    expect(y.moved[0][3]).toBe(22);
  });
  it('yanıtı kaybolan gönderim kendisiyle çakışmaz', async () => {
    const s = server(),
      x = device(s);
    x.put('t1', 'A', 10);
    s.loseReply();
    await expect(x.cloud.send('t1')).rejects.toThrow();
    x.put('t1', 'B', 20);
    expect(await x.cloud.send('t1')).toBe('gitti');
    expect(x.a.size).toBe(1);
    expect(s.t.get('t1').name).toBe('B');
  });
  it('başka cihazda silinen tasarım kendiliğinden geri gelmez, burada durur, istenirse eklenir', async () => {
    const s = server(),
      x = device(s);
    x.put('t1', 'A', 10);
    await x.cloud.send('t1');
    s.t.delete('t1');
    x.put('t1', 'B', 20);
    expect(await x.cloud.send('t1')).toBe('silinmis');
    expect(s.t.size).toBe(0);
    expect(x.a.get('t1').name).toBe('B');
    x.put('t1', 'C', 30);
    await x.cloud.delayed();
    expect(s.t.size).toBe(0);
    expect(await x.cloud.send('t1', true)).toBe('gitti');
    expect(s.t.get('t1').name).toBe('C');
  });
  it('eski hali bilen cihaz yenisini ancak ikinci onayla siler', async () => {
    const s = server(),
      x = device(s),
      y = device(s);
    x.put('t1', 'A', 10);
    await x.cloud.send('t1');
    await y.cloud.list();
    await y.cloud.withoutOpening('t1');
    x.put('t1', 'B', 20);
    await x.cloud.send('t1');
    await expect(y.cloud.erase('t1')).rejects.toThrow('başka bir cihazda');
    expect(s.t.get('t1').name).toBe('B');
    expect(y.a.has('t1')).toBe(true);
    await y.cloud.erase('t1');
    expect(s.t.size).toBe(0);
  });
  it('ilk gönderimi yapılamamış tasarım sonraki girişte gider', async () => {
    const s = server(),
      x = device(s);
    await x.storage.writeIf({ id: 't9', name: 'Yarım', time: 5, doc: { nodes: [] } }, null, 1);
    await x.cloud.delayed();
    expect(s.t.get('t9').name).toBe('Yarım');
  });
  it('başka hesabın tasarımını bu hesaba göndermez', async () => {
    const s = server(),
      s2 = server(),
      x = device(s);
    x.put('t1', 'A', 10);
    await x.cloud.send('t1');
    x.h = 2;
    x.put('t1', 'B', 20);
    expect(await x.cloud.send('t1')).toBe('baska');
    expect(s.t.get('t1').name).toBe('A');
    x.h = null;
    expect(await x.cloud.send('t1')).toBe('yok');
    expect(s2.t.size).toBe(0);
  });
  it('ağ yokken silmez, tasarım iki yerde de durur', async () => {
    const s = server(),
      x = device(s);
    x.put('t1', 'A', 10);
    await x.cloud.send('t1');
    s.breakOff(true);
    await expect(x.cloud.erase('t1')).rejects.toThrow('ağ yok');
    expect(x.a.has('t1')).toBe(true);
    s.breakOff(false);
    await x.cloud.erase('t1');
    expect(x.a.has('t1')).toBe(false);
    expect(s.t.has('t1')).toBe(false);
    expect(x.b.size).toBe(0);
  });
  it('kaydettikçe bekler, bir kez gönderir; kopan gönderim sonra tamamlanır', async () => {
    vi.useFakeTimers();
    const s = server(),
      x = device(s);
    for (const z of [1, 2, 3]) {
      x.put('t1', 'A' + z, z);
      x.cloud.after('t1');
    }
    await vi.advanceTimersByTimeAsync(150);
    expect(s.t.get('t1')).toMatchObject({ name: 'A3', version: 1 });
    s.breakOff(true);
    x.put('t1', 'A4', 4);
    x.cloud.after('t1');
    await vi.advanceTimersByTimeAsync(150);
    expect(x.news.at(-1)[0]).toBe('fail');
    s.breakOff(false);
    vi.useRealTimers();
    await x.cloud.delayed();
    expect(s.t.get('t1').name).toBe('A4');
  });
});
