// Tasarımlar tarayıcının kendi deposunda (IndexedDB) durur. `bulut` tablosu yalnız giriş yapanlarda dolar:
// { id, hesap, surum, zaman } → hangi hesaba, hangi sürümle, hangi kaydın gönderildiği. surum 0: henüz gitmedi, -1: başka cihazda silindi.
import { fromStored, toStored } from '../core/file-format.js';
// The names of the tables on every user's computer. They never change: renaming one would hide the saved designs.
const DESIGNS = 'tasarim',
  LINKS = 'bulut';
let vt;
const open = () =>
  (vt ??= new Promise((r, h) => {
    const q = indexedDB.open('ors', 2);
    q.onupgradeneeded = () => {
      for (const t of [DESIGNS, LINKS])
        if (!q.result.objectStoreNames.contains(t)) q.result.createObjectStore(t, { keyPath: 'id' });
    };
    q.onsuccess = () => {
      q.result.onversionchange = () => {
        q.result.close();
        vt = null;
      };
      r(q.result);
    };
    q.onerror = () => {
      vt = null;
      h(q.error);
    };
    q.onblocked = () => dispatchEvent(new Event('depo-bekliyor')); // eski sekme kapanınca kendiliğinden sürer
  }));
const is = async (mode, f, name = DESIGNS) => {
  const d = await open();
  return new Promise((r, h) => {
    const t = d.transaction(name, mode),
      q = f(t.objectStore(name));
    t.oncomplete = () => r(fromStored(q.result));
    t.onerror = () => h(t.error);
    t.onabort = () => h(t.error);
  });
};
// İki tabloyu tek işlemde değiştirir: arada başka sekme yazamaz. f(tasarim, bulut, bitir)
const both = async f => {
  const d = await open();
  return new Promise((r, h) => {
    const t = d.transaction([DESIGNS, LINKS], 'readwrite');
    let s;
    f(t.objectStore(DESIGNS), t.objectStore(LINKS), v => {
      s = v;
    });
    t.oncomplete = () => r(s);
    t.onerror = () => h(t.error);
    t.onabort = () => h(t.error);
  });
};
export const all = () => is('readonly', s => s.getAll()).then(l => l.sort((a, b) => b.time - a.time));
export const read = id => is('readonly', s => s.get(id));
export const write = k => is('readwrite', s => s.put(toStored(k)));
export const erase = id => is('readwrite', s => s.delete(id));
export const link = id => is('readonly', s => s.get(id), LINKS);
export const links = () => is('readonly', s => s.getAll(), LINKS);
export const writeLink = k => is('readwrite', s => s.put(toStored(k)), LINKS);
export const deleteLink = id => is('readwrite', s => s.delete(id), LINKS);
// Yalnız kayıt bizim bildiğimiz halindeyse yazar (taban: açarken ya da son yazışta görülen zaman). Başka sekme değiştirmişse false.
export const writeIf = (k, base, account) =>
  both((s, b, finish) => {
    const q = s.get(k.id);
    q.onsuccess = () => {
      if (q.result && fromStored(q.result).time !== base) return finish(false);
      s.put(toStored(k));
      finish(true);
      if (account) {
        const g = b.get(k.id);
        g.onsuccess = () => {
          if (!g.result) b.put(toStored({ id: k.id, account, version: 0, time: 0 }));
        };
      }
    };
  });
// Çakışma: buradaki en son hal yeni kimliğe geçer, eski kimliğe buluttan gelen yazılır. Taşınan kaydı döner.
export const detach = (fresh, extra, incoming, itsLink) =>
  both((s, b, finish) => {
    const q = s.get(incoming.id);
    q.onsuccess = () => {
      const e = fromStored(q.result);
      if (e) {
        const name = e.name.slice(0, 80 - extra.length) + extra,
          t = { ...e, id: fresh, name, doc: { ...e.doc, name } };
        s.put(toStored(t));
        b.put(toStored({ id: fresh, account: itsLink.account, version: 0, time: 0 }));
        finish(t);
      }
      s.put(toStored(incoming));
      b.put(toStored(itsLink));
    };
  });
