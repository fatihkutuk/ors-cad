const bos = document.getElementById('bos'),
  liste = document.getElementById('liste'),
  E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  };
function indir(t) {
  // programın kendi .ors biçimi; ağ dizileri düz listeye çevrilir
  const ag = Object.fromEntries(
      Object.entries(t.ag || {}).map(([k, a]) => [k, { v: Array.from(a.v), u: Array.from(a.u) }]),
    ),
    a = E('a', {
      href: URL.createObjectURL(new Blob([JSON.stringify({ surum: 2, ...t.belge, ag })], { type: 'application/json' })),
      download: `${String(t.ad || 'tasarim').replace(/[\\/:*?"<>|]+/g, '-')}.ors`,
    });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
(async () => {
  if (indexedDB.databases && !(await indexedDB.databases()).some(d => d.name === 'ors')) return [];
  const d = await new Promise((r, h) => {
    const q = indexedDB.open('ors');
    q.onsuccess = () => r(q.result);
    q.onerror = () => h(q.error);
  });
  if (!d.objectStoreNames.contains('tasarim')) return [];
  return new Promise((r, h) => {
    const q = d.transaction('tasarim').objectStore('tasarim').getAll();
    q.onsuccess = () => r(q.result);
    q.onerror = () => h(q.error);
  });
})()
  .then(l => {
    bos.textContent = l.length ? `${l.length} tasarım bulundu.` : 'Bu tarayıcıda eski adresten kalan tasarım yok.';
    liste.append(
      ...l
        .sort((a, b) => b.zaman - a.zaman)
        .map(t =>
          E(
            'li',
            {},
            ...(/^data:image\//.test(t.resim || '') ? [E('img', { src: t.resim, alt: '' })] : []),
            E(
              'span',
              {},
              t.ad || 'Adsız tasarım',
              E('small', { textContent: new Date(t.zaman).toLocaleString('tr-TR') }),
            ),
            E('button', { textContent: 'İndir', onclick: () => indir(t) }),
          ),
        ),
    );
  })
  .catch(h => {
    bos.textContent = `Tasarımlar okunamadı: ${h?.message || h}`;
  });
