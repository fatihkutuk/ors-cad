// Tasarımlar tarayıcının kendi deposunda (IndexedDB) durur, hiçbir yere gönderilmez.
let vt; const ac = () => vt ??= new Promise((r, h) => { const q = indexedDB.open('ors', 1); q.onupgradeneeded = () => q.result.createObjectStore('tasarim', { keyPath: 'id' }); q.onsuccess = () => r(q.result); q.onerror = () => h(q.error); });
const is = async (kip, f) => { const d = await ac(); return new Promise((r, h) => { const t = d.transaction('tasarim', kip), q = f(t.objectStore('tasarim')); t.oncomplete = () => r(q.result); t.onerror = () => h(t.error); t.onabort = () => h(t.error); }); };
export const hepsi = () => is('readonly', s => s.getAll()).then(l => l.sort((a, b) => b.zaman - a.zaman));
export const oku = id => is('readonly', s => s.get(id));
export const yaz = k => is('readwrite', s => s.put(k));
export const sil = id => is('readwrite', s => s.delete(id));
