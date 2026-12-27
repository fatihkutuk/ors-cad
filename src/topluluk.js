// Topluluk: kullanıcıların paylaştığı tasarımlar. Yönetici onaylamadan hiçbiri görünmez; açınca kopyası açılır, asıl tasarım değişmez.
import { toStored } from './core/file-format.js';
const $ = s => document.querySelector(s), E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
export const LISANS = { 'CC-BY': ['CC BY 4.0', 'Herkes kullanabilir, değiştirebilir, satabilir; paylaşanın adını yazar', 'by/4.0'], 'CC-BY-SA': ['CC BY-SA 4.0', 'Herkes kullanabilir, değiştirebilir, satabilir; paylaşanın adını yazar, değiştirdiğini de aynı lisansla paylaşır', 'by-sa/4.0'], CC0: ['CC0 1.0', 'Herkes koşulsuz kullanabilir, ad yazmak gerekmez', 'zero/1.0'] };
const DURUM = { incelemede: 'İnceleniyor', yayinda: 'Yayında', geri: 'Geri çevrildi', kapali: 'Yayından kaldırıldı' };
const NEDEN = { telif: 'Başkasının tasarımı', uygunsuz: 'Uygunsuz içerik', bozuk: 'Açılmıyor ya da bozuk', diger: 'Başka neden' };
const lisansBag = l => E('a', { href: `https://creativecommons.org/${l === 'CC0' ? 'publicdomain' : 'licenses'}/${LISANS[l][2]}/deed.tr`, target: '_blank', rel: 'noopener', textContent: LISANS[l][0] });
/** ac(belge): kopyayı yeni tasarım olarak açar, olmadıysa false döner */
export function toplulukKur({ api, durum, ac, tercih }) {
  const p = $('#paylasP'), ic = $('#paylasIc'), bas = $('#paylasAd'); let ara = '', grup = '', sira = 0, zaman;
  async function iste(y, yol, g) { let c; try { c = await api(y, yol, g); } catch { throw new Error('Sunucuya ulaşılamadı'); } if (c.durum !== 200) throw new Error(c.durum === 429 ? 'Çok sık denendi, biraz sonra yeniden dene' : c.veri?.message || 'Olmadı, yeniden dene'); return c.veri; }
  const secenek = (o, sec) => Object.entries(o).map(([k, v]) => E('option', { value: k, textContent: Array.isArray(v) ? v[0] : v, selected: k === sec }));
  const ustAc = ad => { bas.textContent = ad; ic.replaceChildren(); if (!p.open) p.showModal(); };

  async function ciz(k) {
    const s = ++sira, not = E('p', { className: 'bosluk', textContent: 'Yükleniyor' }), liste = E('div', { className: 'tliste' }), benim = E('div', { className: 'tbenim' });
    const a = E('input', { type: 'search', placeholder: 'Paylaşılanlarda ara', ariaLabel: 'Paylaşılanlarda ara', value: ara, maxLength: 80 }), g = E('select', { ariaLabel: 'Bölüm' }, E('option', { value: '', textContent: 'Bütün bölümler' }));
    a.oninput = () => { ara = a.value; clearTimeout(zaman); zaman = setTimeout(() => getir(1), 350); }; g.onchange = () => { grup = g.value; getir(1); };
    k.replaceChildren(E('div', { className: 'tust' }, a, g), benim, liste, not); let istek = 0;
    async function getir(sayfa) {
      const i = ++istek; not.hidden = false; not.textContent = 'Yükleniyor'; if (sayfa === 1) liste.replaceChildren();
      try {
        const v = await iste('GET', `/topluluk?${new URLSearchParams(toStored({ sayfa, ...(ara.trim() ? { ara: ara.trim() } : {}), ...(grup ? { grup } : {}) }))}`); if (s !== sira || i !== istek) return;
        if (g.options.length === 1) g.append(...secenek(v.gruplar, grup)); not.hidden = v.liste.length > 0 || sayfa > 1; not.textContent = ara.trim() || grup ? 'Bu aramaya uyan paylaşım yok.' : 'Henüz paylaşılan tasarım yok. İlk paylaşan sen olabilirsin: Tasarımlarım’da bir tasarımın üstündeki Paylaş düğmesine bas.';
        liste.append(...v.liste.map(kart)); if (v.devam) { const d = E('button', { className: 'tdaha', textContent: 'Daha fazla göster', onclick: () => { d.remove(); getir(sayfa + 1); } }); liste.append(d); }
      } catch (e) { if (s === sira && i === istek) { not.hidden = false; not.textContent = e.message; } }
    }
    getir(1); try { const v = await iste('GET', '/paylasimlarim'); if (s === sira) benimCiz(benim, v.liste, k); } catch { /* üstteki liste hatayı zaten söyler */ }
  }
  const kart = t => E('button', { className: 'tkart', onclick: () => ayrinti(t) }, E('span', { className: 'resimB' }, E('img', { src: t.resim, alt: '', loading: 'lazy' })), E('b', { textContent: t.baslik }), E('small', { textContent: `${t.takma} · ${LISANS[t.lisans]?.[0] || t.lisans}` }));
  function benimCiz(kutu, l, k) {
    if (!l.length) return; kutu.replaceChildren(E('h2', { textContent: 'Paylaştıkların' }), ...l.map(t => {
      let onay = false; const b = E('button', { className: 'kucuk', textContent: 'Kaldır', onclick: async () => { if (!onay) { onay = true; b.textContent = 'Kaldırılsın mı?'; setTimeout(() => { onay = false; b.textContent = 'Kaldır'; }, 3500); return; } b.disabled = true; try { await iste('DELETE', `/topluluk/${t.kod}`); durum(`${t.baslik} topluluktan kaldırıldı. Kendi tasarımın duruyor`); ciz(k); } catch (e) { b.disabled = false; durum(e.message, 1); } } });
      return E('div', { className: 'tsatir' }, E('b', { textContent: t.baslik }), E('span', { className: 'tdur ' + t.durum, textContent: DURUM[t.durum] + (t.durum === 'yayinda' && t.acilma ? `, kopyası ${t.acilma} kez alındı` : '') }), ...(t.gerekce ? [E('small', { textContent: t.gerekce })] : []), b);
    }));
  }
  function ayrinti(t) {
    ustAc(t.baslik); const h = E('p', { className: 'hhata', role: 'alert' }), b = E('button', { className: 'ana', textContent: 'Kopyasını aç' });
    b.onclick = async () => { h.textContent = ''; b.disabled = true; try { const v = await iste('GET', `/topluluk/${t.kod}`); if (await ac({ ...v.icerik.belge, ag: v.icerik.ag, ad: v.baslik, ...(v.kaynak ? { kaynak: v.kaynak } : {}) })) { p.close(); durum(`${v.baslik} açıldı. Bu senin kopyan, istediğin gibi değiştir`); } } catch (e) { h.textContent = `Açılamadı: ${e.message}`; } finally { b.disabled = false; } };
    ic.append(E('img', { className: 'tbuyuk', src: t.resim, alt: '' }), E('p', { className: 'tacik', textContent: t.aciklama }), E('p', { className: 'hnot' }, `Paylaşan: ${t.takma}. Lisans: `, lisansBag(t.lisans), `. ${LISANS[t.lisans]?.[1] || ''}.`, ...(t.kaynak ? [E('br'), `Kaynağı: ${t.kaynak}`] : [])),
      E('p', { className: 'hnot', textContent: 'Kullanıcı tasarımıdır, Örs sınamamıştır. Basmadan önce ölçülerine bak.' }), h, E('div', { className: 'sira' }, b, ...(t.benim ? [] : [E('button', { textContent: 'Bildir', onclick: () => bildir(t) })])));
  }
  function bildir(t) {
    ustAc('Tasarımı bildir'); const n = E('select', {}, ...secenek(NEDEN)), a = E('textarea', { rows: 3, maxLength: 400 }), h = E('p', { className: 'hhata', role: 'alert' }), b = E('button', { className: 'ana', textContent: 'Bildir' });
    b.onclick = async () => { b.disabled = true; try { await iste('POST', `/topluluk/${t.kod}/bildir`, { neden: n.value, aciklama: a.value.trim() || null }); p.close(); durum('Bildirimin alındı, bakılacak'); } catch (e) { h.textContent = e.message; b.disabled = false; } };
    ic.append(E('p', { textContent: t.baslik }), E('label', {}, 'Neden', n), E('label', {}, 'Açıklama (istersen)', a), h, b);
  }
  /** t: { id, ad, belge, ag, resim } */
  async function paylas(t) {
    ustAc('Toplulukla paylaş'); ic.append(E('p', { textContent: 'Yükleniyor' })); let v; try { v = await iste('GET', '/paylasimlarim'); } catch (e) { ic.replaceChildren(E('p', { className: 'hhata', textContent: e.message })); return; }
    const eski = v.liste.find(q => q.kimlik === t.id), son = eski || {}, h = E('p', { className: 'hhata', role: 'alert' }), alan = (ad, e, not) => E('label', {}, ad, e, ...(not ? [E('small', { textContent: not })] : []));
    const ad = E('input', { value: son.baslik || t.ad, maxLength: 80, minLength: 3, required: true }), ac_ = E('textarea', { rows: 4, value: son.aciklama || '', maxLength: 600, minLength: 10, required: true, placeholder: 'Ne işe yarar, hangi parçalar gerekir, basıp denedin mi?' }), gr = E('select', { required: true }, ...secenek(v.gruplar, son.grup)), li = E('select', {}, ...secenek(LISANS, son.lisans || t.belge.kaynak?.lisans || 'CC-BY'));
    const tk = E('input', { value: son.takma || tercih('takma') || '', maxLength: 40, minLength: 2, required: true, autocomplete: 'nickname' }), hak = E('input', { type: 'checkbox', required: true }), b = E('button', { className: 'ana', type: 'submit', textContent: eski ? 'Yeniden gönder' : 'İncelemeye gönder' });
    const f = E('form', { onsubmit: async e => { e.preventDefault(); h.textContent = ''; b.disabled = true; try {
      const { kaynak, ...belge } = t.belge; await iste('POST', '/topluluk', { kimlik: t.id, baslik: ad.value.trim(), aciklama: ac_.value.trim(), grup: gr.value, lisans: li.value, takma: tk.value.trim(), hak: hak.checked, resim: t.resim, ...(kaynak ? { kaynak } : {}), icerik: { belge, ag: t.ag || {} } }); tercih('takma', tk.value.trim());
      ic.replaceChildren(E('p', { textContent: 'Gönderildi. İncelendikten sonra Topluluk sekmesinde görünür. Durumunu oradaki "Paylaştıkların" bölümünden izlersin.' }), E('button', { className: 'ana', textContent: 'Tamam', onclick: () => p.close() })); } catch (x) { h.textContent = x.message; b.disabled = false; } } },
      E('img', { className: 'tbuyuk', src: t.resim, alt: '' }), alan('Ad', ad), alan('Açıklama', ac_), alan('Bölüm', gr), alan('Lisans', li, LISANS[li.value][1] + '.'), alan('Görünecek ad', tk, 'Herkes görür. Gerçek adını yazmak zorunda değilsin; hesabındaki ad ve e-posta gösterilmez.'),
      E('label', { className: 'thak' }, hak, E('span', { textContent: 'Bu tasarımı paylaşma hakkım var. Seçtiğim lisansla herkesin kullanabileceğini, sonradan kaldırsam da daha önce alınmış kopyaların geçerli kalacağını kabul ediyorum.' })), h, b);
    li.onchange = () => { li.nextElementSibling.textContent = LISANS[li.value][1] + '.'; };
    ic.replaceChildren(E('p', { className: 'hnot', textContent: eski?.durum === 'yayinda' ? 'Bu tasarım yayında. Yeni hali onaylanana kadar eskisi görünür.' : 'Tasarımın bir kopyası paylaşılır, içindeki parça adları da görünür. Sonraki değişikliklerin kendiliğinden yayınlanmaz.' }), ...(t.belge.kaynak ? [E('p', { className: 'hnot', textContent: `Kaynağı da yazılacak: ${t.belge.kaynak.metin}` })] : []), ...(eski?.gerekce ? [E('p', { className: 'hhata', textContent: `Geri çevirme nedeni: ${eski.gerekce}` })] : []), f);
  }
  return { ciz, paylas, birak() { sira++; } };
}
