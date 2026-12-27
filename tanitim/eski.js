// Eski adrese gelen e-posta bağlantıları (#dogrula=, #sifre=) programın yeni adresine geçer; # sonrası sunucuya gitmez.
if (/^#(dogrula|sifre)=[A-Za-z0-9]{64}$/.test(location.hash)) location.replace('https://app.orscad.com/' + location.hash);
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
// Program eskiden bu adresteydi: tarayıcıda kalmış tasarım varsa yerini söyler
(async () => {
  if (!(await indexedDB.databases?.())?.some(d => d.name === 'ors')) return;
  const q = indexedDB.open('ors'); q.onsuccess = () => { const d = q.result; if (!d.objectStoreNames.contains('tasarim')) return d.close(); const s = d.transaction('tasarim').objectStore('tasarim').count(); s.onsuccess = () => { const e = document.getElementById('eski'); if (e) e.hidden = !s.result; d.close(); }; };
})().catch(() => {});
