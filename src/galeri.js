// Tasarımlarım ve hazır projeler penceresi, otomatik kayıt.
import { fromStored, toStored } from './core/file-format.js';
import * as depo from './depo.js';
import { kimlikUret as yeniKim } from './bulut.js';
import { SABLONLAR } from './sablon.js';
import sablonResmi from './sablon.webp'; // adı içeriğe bağlı: tarayıcı eski resmi saklamaz
import { simge } from './simge.js';
import { sade } from './arama.js';
import { TOPICS } from './kitaplik/mechanisms-core.js';
const TEMPLATE_COLUMNS = 8; // same grid as arac/kucuk.html
const $ = s => document.querySelector(s), E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
export function galeriKur({ modes, geciciKapat, denetle, S, G, durum, yukle, tercih, bulut, girisli, topluluk }) {
  const p = $('#galeri'); let dok = { id: null, taban: null }, zaman, sekme = 'benim', hazir = false, depoVar = true, surum = 0, kayitli = 0, kuyruk = Promise.resolve(true), uyarildi = false; // dok: açık tasarım ve diskte son gördüğümüz hali. surum: değişiklik sayacı, kayitli: diske inen son sayaç
  const kayit = t => { $('#kayit').textContent = t; };
  function resim() { const s = document.createElement('canvas'), a = G.rn.domElement; s.width = 320; s.height = 220; const k = Math.max(320 / a.width, 220 / a.height), w = 320 / k, h = 220 / k; G.rn.render(G.sahne, G.kam); s.getContext('2d').drawImage(a, (a.width - w) / 2, (a.height - h) / 2, w, h, 0, 0, 320, 220); return s.toDataURL('image/webp', .8); }
  const kirli = () => surum !== kayitli, adYaz = ad => { S.belge.ad = ad; $('#belgeAd').value = ad; };
  addEventListener('depo-bekliyor', () => durum('Örs eski haliyle başka bir sekmede açık. O sekmeyi kapatınca burada açılır', 1));
  // Yazmalar sıraya girer. Başarısız kayıt "kirli" kalır ve çağırana false döner.
  function yaz() { clearTimeout(zaman); if (S.onizleme || !kirli()) return kuyruk; const d = dok, s = surum; if (!depoVar) return Promise.resolve(false); let kyt; try { kyt = { ad: S.belge.ad, belge: { ...JSON.parse(S.anlik()), ...modes.toDocument() }, ag: S.kullanilanAg(S.belge.dugum), resim: (!S.belge.dugum.length && modes.snapshot()) || resim() }; } catch (e) { durum(`Kaydedilemedi: ${e.message}`, 1); return Promise.resolve(false); }
    return kuyruk = kuyruk.then(async () => { try { if (kyt.belge.dugum.length || kyt.belge.modes || await depo.oku(d.id)) { kyt.id = d.id; kyt.zaman = Math.max(Date.now(), (d.taban || 0) + 1);
      // Aynı tasarım başka sekmede de değişmiş: buradaki hal ayrı tasarım olur, öteki ezilmez
      if (!await depo.yazEger(kyt, d.taban, girisli())) { kyt.id = d.id = yeniKim(); kyt.ad = kyt.belge.ad = `${kyt.ad.slice(0, 68)} (bu sekme)`; if (d === dok) adYaz(kyt.ad); await depo.yazEger(kyt, null, girisli()); durum('Bu tasarım başka bir sekmede de değişmiş. Buradaki hali "(bu sekme)" adıyla ayrıldı', 1); }
      d.taban = kyt.zaman; bulut.sonra(d.id); } if (d === dok) { kayitli = Math.max(kayitli, s); tercih('son', d.id); if (!kirli()) kayit('Kaydedildi'); } return true; } catch (e) { kayit('Kaydedilemedi'); durum(`Otomatik kayıt olmadı: ${e.message}. Dışa aktar, Örs dosyası ile sakla`, 1); return false; } }); }
  function sakla() { if (!hazir || S.onizleme) return; surum++; uyarildi = false; kayit(depoVar ? 'Kaydediliyor' : 'Kaydedilmiyor'); clearTimeout(zaman); zaman = setTimeout(yaz, 700); }
  // Başka belgeye geçmeden önce: eldeki değişiklik diske inmediyse bir kez durdurur
  async function gecis() { geciciKapat(); if (!kirli() || (!S.belge.dugum.length && !modes.hasData())) return true; if (await yaz() && !kirli()) return true; if (uyarildi) return true; uyarildi = true; durum('Bu tasarım kaydedilemedi. Önce "Dışa aktar › Örs dosyası" ile indir. Yine de geçmek için bir daha tıkla', 1); p.close(); return false; }
  const degis = (b, k, taban = null) => { hazir = false; try { yukle(b); dok = { id: k, taban }; surum = kayitli = 0; } finally { hazir = true; } };
  async function ac_(k) { if (!await gecis()) return; try { await bulut.acmadan(k); } catch (e) { if (!await depo.oku(k)) return durum(`Buluttan açılamadı: ${e.message}`, 1); } const q = await depo.oku(k); if (!q) return durum('Tasarım bulunamadı', 1); try { degis({ ...q.belge, ag: q.ag }, k, q.zaman); } catch (e) { return durum(`Açılamadı: ${e.message}`, 1); } tercih('son', k); kayit('Kaydedildi'); p.close(); if (!S.belge.dugum.length) modes.openOnly(); }
  async function yeni(b) { if (b) denetle(b); if (!await gecis()) return false; degis(b || { dugum: [] }, yeniKim()); if (b) sakla(); else kayit(''); p.close(); if (!S.belge.dugum.length) modes.openOnly(); return true; }
  const gecen = z => { const d = (Date.now() - z) / 6e4; return d < 1 ? 'az önce' : d < 60 ? `${Math.floor(d)} dk önce` : d < 1440 ? `${Math.floor(d / 60)} saat önce` : new Date(z).toLocaleDateString('tr'); };
  let templateSearch = '';
  let templateTopic = '';
  function templateCard(s, i) {
    const card = E('button', { className: 'tkart', onclick: () => yeni({ ad: s.ad, dugum: s.kur() }).catch(e => durum(e.message, 1)) }, E('i', { className: 'resim' }), E('b', { textContent: s.ad }), E('small', { textContent: s.not }));
    const rows = Math.ceil(SABLONLAR.length / TEMPLATE_COLUMNS);
    const x = (i % TEMPLATE_COLUMNS) / (TEMPLATE_COLUMNS - 1) * 100;
    const y = Math.floor(i / TEMPLATE_COLUMNS) / (rows - 1) * 100;
    card.firstChild.style.cssText = `background-image:url(${sablonResmi});background-size:${TEMPLATE_COLUMNS * 100}% ${rows * 100}%;background-position:${x}% ${y}%`;
    return card;
  }
  /** Ready projects with a search box and a topic filter */
  function drawTemplates(box) {
    const list = E('div', { className: 'tliste' });
    const search = E('input', { type: 'search', placeholder: 'Hazır projelerde ara', ariaLabel: 'Hazır projelerde ara', value: templateSearch });
    const topic = E('select', { ariaLabel: 'Konu' }, new Option('Hepsi', ''), new Option('Baskıya hazır parçalar', 'none'), ...Object.entries(TOPICS).map(([key, name]) => new Option(name, key)));
    topic.value = templateTopic;
    const fill = () => {
      templateSearch = search.value;
      templateTopic = topic.value;
      const words = sade(templateSearch).split(/\s+/).filter(Boolean);
      const fits = s => (!templateTopic || (s.topic || 'none') === templateTopic) && words.every(w => sade(`${s.ad} ${s.not} ${s.search || ''}`).includes(w));
      const cards = SABLONLAR.flatMap((s, i) => fits(s) ? [templateCard(s, i)] : []);
      list.replaceChildren(...(cards.length ? cards : [E('p', { className: 'bosluk', textContent: 'Uyan hazır proje yok.' })]));
    };
    search.oninput = fill;
    topic.onchange = fill;
    box.append(E('div', { className: 'tust' }, search, topic), list);
    fill();
  }
  async function ciz() {
    p.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('acik', b.dataset.t === sekme)); const k = $('#galeriIc'); topluluk.birak(); p.querySelector('[data-t=topluluk]').hidden = !topluluk.acik(); if (sekme === 'topluluk' && !topluluk.acik()) { sekme = 'benim'; return ciz(); } k.replaceChildren(); if (sekme === 'topluluk') return topluluk.ciz(k);
    if (sekme === 'hazir') return drawTemplates(k);
    let l = depoVar ? await depo.hepsi() : [], uz = [], bg = new Map(), kopuk = '';
    if (depoVar && girisli()) { try { uz = await bulut.liste(); } catch (e) { kopuk = e.message; } bg = new Map((await depo.baglar()).map(b => [b.id, b])); const yerel = new Set(l.map(t => t.id)); l = [...l, ...uz.filter(u => !yerel.has(u.kimlik)).map(u => ({ id: u.kimlik, ad: u.ad, zaman: u.zaman, resim: u.resim, uzakta: true }))].sort((a, b) => b.zaman - a.zaman); if (sekme !== 'benim') return; k.replaceChildren(); }
    const yalniz = girisli() ? l.filter(t => !t.uzakta && (!bg.has(t.id) || (bg.get(t.id).hesap === girisli() && bg.get(t.id).surum === -1))) : []; if (kopuk) k.append(E('p', { className: 'gnot', textContent: 'Buluta ulaşılamadı, yalnız bu bilgisayardaki tasarımlar görünüyor.' })); else if (yalniz.length) k.append(E('p', { className: 'gnot' }, `${yalniz.length} tasarım yalnız bu bilgisayarda. `, E('button', { className: 'kucuk', textContent: 'Hepsini hesabıma ekle', onclick: async e => { e.target.disabled = true; let n = 0; try { for (const t of yalniz) if (await bulut.gonder(t.id, true) === 'gitti') n++; durum(`${n} tasarım hesabına eklendi`); } catch (h) { durum(`Eklenemedi: ${h.message}`, 1); } ciz(); } })));
    if (!l.length) { k.append(E('p', { className: 'bosluk', textContent: depoVar ? 'Kayıtlı tasarım yok. Hazır projelerden biriyle başlayabilirsin.' : 'Bu tarayıcı kayda izin vermiyor. Tasarımını Örs dosyası olarak indir.' })); return; }
    const yeri = t => { const b = bg.get(t.id); return !b || b.surum === -1 ? ' · yalnız burada' : b.hesap !== girisli() ? ' · başka hesapta' : b.zaman === t.zaman ? ' · hesabında' : ' · gönderilecek'; };
    k.append(...l.map(t => { let onay = false; const sil = E('button', { className: 'ikon', title: 'Sil', innerHTML: simge('sil', 16), onclick: async () => { if (!onay) { onay = true; sil.textContent = 'Silinsin mi?'; sil.classList.add('onay'); setTimeout(() => { if (sil.isConnected) { onay = false; sil.innerHTML = simge('sil', 16); sil.classList.remove('onay'); } }, 3500); return; } clearTimeout(zaman); await kuyruk; try { await bulut.sil(t.id); } catch (e) { durum(`Silinemedi: ${e.message}`, 1); return ciz(); } if (t.id === dok.id) { degis({ dugum: [] }, yeniKim()); kayit(''); } ciz(); } }); const kpy = E('button', { className: 'ikon', title: 'Kopyasını oluştur', innerHTML: simge('kopya', 16), onclick: async () => { if (t.uzakta) { try { await bulut.acmadan(t.id); t = await depo.oku(t.id); } catch (e) { return durum(`Kopyalanamadı: ${e.message}`, 1); } } const id = yeniKim(), ad = `${t.ad.slice(0, 74)} kopya`; await depo.yazEger({ id, ad, belge: { ...t.belge, ad }, ag: t.ag, resim: t.resim, zaman: Date.now() }, null, girisli()); bulut.sonra(id); ciz(); } });
      return E('div', { className: 'tkart' + (t.id === dok.id ? ' su' : '') }, E('button', { className: 'resimB', ariaLabel: t.ad + ' aç', onclick: () => ac_(t.id) }, E('img', { src: t.resim || './ors.svg', alt: '' })), E('b', { textContent: t.ad }), E('small', { textContent: gecen(t.zaman) + (!girisli() || kopuk ? '' : t.uzakta ? ' · bulutta' : yeri(t)) }), E('span', { className: 'tis' }, ...(topluluk.acik() ? [E('button', { className: 'ikon', title: 'Toplulukla paylaş', ariaLabel: `${t.ad}: toplulukla paylaş`, innerHTML: simge('paylas', 16), onclick: async () => { try { if (t.id === dok.id && (!await yaz() || kirli())) return durum('Önce tasarımın son hali kaydedilmeli, kaydedilemedi', 1); if (t.uzakta) await bulut.acmadan(t.id); const q = await depo.oku(t.id); if (!q?.belge.dugum.length) return durum('Boş tasarım paylaşılmaz', 1); topluluk.paylas(q); } catch (e) { durum(`Paylaşılamadı: ${e.message}`, 1); } } })] : []), kpy, sil)); }));
  }
  p.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { sekme = b.dataset.t; ciz(); }; }); $('#yeniTas').onclick = () => yeni(); addEventListener('pagehide', yaz); document.addEventListener('visibilitychange', () => { if (document.hidden) yaz(); });
  return {
    // Çakışmada açık tasarım yeni kimlikle ayrıldı: bundan sonraki kayıtlar yeni kimliğe gider
    tasindi(eski, yeni, ad, taban) { if (dok.id !== eski) return; dok.id = yeni; dok.taban = taban; tercih('son', yeni); adYaz(ad); }, tazele() { if (p.open) ciz(); }, simdi: () => { const s = kirli() ? yaz() : kuyruk; return s; }, bulutKayit(id, z, metin) { if (dok.id === id && !kirli() && (z == null || z === dok.taban)) kayit(metin); },
    // Ctrl+S: beklemeden bu bilgisayara, giriş yapılmışsa hesaba da yazar
    async kaydet() {
      if (!S.belge.dugum.length && !modes.hasData() && !dok.taban) return durum('Kaydedilecek bir şey yok'); const once = kirli() ? yaz() : kuyruk; if (!await once || kirli()) return depoVar ? undefined : durum('Bu tarayıcı kayda izin vermiyor. Dışa aktar menüsünden Örs dosyası olarak indir', 1);
      if (!girisli()) return durum('Bu bilgisayara kaydedildi'); const id = dok.id; kayit('Hesabına kaydediliyor');
      try { const s = await bulut.gonder(id, true); if (s === 'gitti' || s === 'ayni') { if (!kirli()) kayit('Hesabına kaydedildi'); durum('Hesabına kaydedildi'); } else { kayit('Yalnız burada kayıtlı'); durum(s === 'baska' ? 'Bu tasarım başka bir hesaba bağlı, yalnız burada kaydedildi' : 'Hesabına kaydedilemedi. Bu bilgisayarda kayıtlı', 1); } }
      catch (e) { kayit('Yalnız burada kayıtlı'); durum(`Hesabına kaydedilemedi: ${e.message}. Bu bilgisayarda kayıtlı`, 1); }
    },
    sakla, yeni, kimlik: () => dok.id, acik: () => dok, tasarimAc: ac_, async ac(s) { geciciKapat(); sekme = s; await yaz(); await ciz(); if (!p.open) p.showModal(); },
    async baslat() {
      dok = { id: yeniKim(), taban: null }; let l = []; try { l = await depo.hepsi(); } catch { depoVar = false; } const son = l.find(t => t.id === tercih('son')); let acildi = false;
      if (son) try { yukle({ ...son.belge, ag: son.ag }); dok = { id: son.id, taban: son.zaman }; acildi = true; kayit('Kaydedildi'); } catch (e) { console.error(e); }
      if (!acildi) { let eski; try { eski = fromStored(JSON.parse(localStorage.getItem('ors-belge'))); } catch { eski = null; } try { yukle(eski?.dugum?.length ? eski : { dugum: [] }); if (eski?.dugum?.length) { hazir = true; sakla(); if (await yaz() && !kirli()) localStorage.removeItem('ors-belge'); } } catch { yukle({ dugum: [] }); } } hazir = true;
    },
  };
}
