// Tasarımlar tarayıcının kendi deposunda (IndexedDB) durur. `bulut` tablosu yalnız giriş yapanlarda dolar:
// { id, hesap, surum, zaman } → hangi hesaba, hangi sürümle, hangi kaydın gönderildiği. surum 0: henüz gitmedi, -1: başka cihazda silindi.
import { fromStored, toStored } from './core/file-format.js';
let vt;
const ac = () => vt ??= new Promise((r, h) => {
  const q = indexedDB.open('ors', 2);
  q.onupgradeneeded = () => { for (const t of ['tasarim', 'bulut']) if (!q.result.objectStoreNames.contains(t)) q.result.createObjectStore(t, { keyPath: 'id' }); };
  q.onsuccess = () => { q.result.onversionchange = () => { q.result.close(); vt = null; }; r(q.result); };
  q.onerror = () => { vt = null; h(q.error); };
  q.onblocked = () => dispatchEvent(new Event('depo-bekliyor')); // eski sekme kapanınca kendiliğinden sürer
});
const is = async (kip, f, ad = 'tasarim') => { const d = await ac(); return new Promise((r, h) => { const t = d.transaction(ad, kip), q = f(t.objectStore(ad)); t.oncomplete = () => r(fromStored(q.result)); t.onerror = () => h(t.error); t.onabort = () => h(t.error); }); };
// İki tabloyu tek işlemde değiştirir: arada başka sekme yazamaz. f(tasarim, bulut, bitir)
const ikisi = async f => { const d = await ac(); return new Promise((r, h) => { const t = d.transaction(['tasarim', 'bulut'], 'readwrite'); let s; f(t.objectStore('tasarim'), t.objectStore('bulut'), v => { s = v; }); t.oncomplete = () => r(s); t.onerror = () => h(t.error); t.onabort = () => h(t.error); }); };
export const hepsi = () => is('readonly', s => s.getAll()).then(l => l.sort((a, b) => b.zaman - a.zaman));
export const oku = id => is('readonly', s => s.get(id));
export const yaz = k => is('readwrite', s => s.put(toStored(k)));
export const sil = id => is('readwrite', s => s.delete(id));
export const bag = id => is('readonly', s => s.get(id), 'bulut');
export const baglar = () => is('readonly', s => s.getAll(), 'bulut');
export const bagYaz = k => is('readwrite', s => s.put(toStored(k)), 'bulut');
export const bagSil = id => is('readwrite', s => s.delete(id), 'bulut');
// Yalnız kayıt bizim bildiğimiz halindeyse yazar (taban: açarken ya da son yazışta görülen zaman). Başka sekme değiştirmişse false.
export const yazEger = (k, taban, hesap) => ikisi((s, b, bitir) => { const q = s.get(k.id); q.onsuccess = () => { if (q.result && fromStored(q.result).zaman !== taban) return bitir(false); s.put(toStored(k)); bitir(true); if (hesap) { const g = b.get(k.id); g.onsuccess = () => { if (!g.result) b.put(toStored({ id: k.id, hesap, surum: 0, zaman: 0 })); }; } }; });
// Çakışma: buradaki en son hal yeni kimliğe geçer, eski kimliğe buluttan gelen yazılır. Taşınan kaydı döner.
export const ayir = (yeni, ek, gelen, bagi) => ikisi((s, b, bitir) => { const q = s.get(gelen.id); q.onsuccess = () => { const e = fromStored(q.result); if (e) { const ad = (e.ad.slice(0, 80 - ek.length) + ek), t = { ...e, id: yeni, ad, belge: { ...e.belge, ad } }; s.put(toStored(t)); b.put(toStored({ id: yeni, hesap: bagi.hesap, surum: 0, zaman: 0 })); bitir(t); } s.put(toStored(gelen)); b.put(toStored(bagi)); }; });
