// Tasarımlarım ve hazır projeler penceresi, otomatik kayıt.
import * as depo from './depo.js';
import { kimlikUret as yeniKim } from './bulut.js';
import { SABLONLAR } from './sablon.js';
import sablonResmi from './sablon.webp'; // adı içeriğe bağlı: tarayıcı eski resmi saklamaz
import { simge } from './simge.js';
const $ = s => document.querySelector(s), E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
export function galeriKur({ geciciKapat, denetle, S, G, durum, yukle, tercih, bulut, girisli }) {
  const p = $('#galeri'); let dok = { id: null, taban: null }, zaman, sekme = 'benim', hazir = false, depoVar = true, surum = 0, kayitli = 0, kuyruk = Promise.resolve(true), uyarildi = false; // dok: açık tasarım ve diskte son gördüğümüz hali. surum: değişiklik sayacı, kayitli: diske inen son sayaç
  const kayit = t => { $('#kayit').textContent = t; };
  function resim() { const s = document.createElement('canvas'), a = G.rn.domElement; s.width = 320; s.height = 220; const k = Math.max(320 / a.width, 220 / a.height), w = 320 / k, h = 220 / k; G.rn.render(G.sahne, G.kam); s.getContext('2d').drawImage(a, (a.width - w) / 2, (a.height - h) / 2, w, h, 0, 0, 320, 220); return s.toDataURL('image/webp', .8); }
  const kirli = () => surum !== kayitli, adYaz = ad => { S.belge.ad = ad; $('#belgeAd').value = ad; };
  addEventListener('depo-bekliyor', () => durum('Örs eski haliyle başka bir sekmede açık. O sekmeyi kapatınca burada açılır', 1));
  // Yazmalar sıraya girer. Başarısız kayıt "kirli" kalır ve çağırana false döner.
  function yaz() { clearTimeout(zaman); if (S.onizleme || !kirli()) return kuyruk; const d = dok, s = surum; if (!depoVar) return Promise.resolve(false); let kyt; try { kyt = { ad: S.belge.ad, belge: JSON.parse(S.anlik()), ag: S.kullanilanAg(S.belge.dugum), resim: resim() }; } catch (e) { durum(`Kaydedilemedi: ${e.message}`, 1); return Promise.resolve(false); }
    return kuyruk = kuyruk.then(async () => { try { if (kyt.belge.dugum.length || await depo.oku(d.id)) { kyt.id = d.id; kyt.zaman = Math.max(Date.now(), (d.taban || 0) + 1);
      // Aynı tasarım başka sekmede de değişmiş: buradaki hal ayrı tasarım olur, öteki ezilmez
      if (!await depo.yazEger(kyt, d.taban, girisli())) { kyt.id = d.id = yeniKim(); kyt.ad = kyt.belge.ad = `${kyt.ad.slice(0, 68)} (bu sekme)`; if (d === dok) adYaz(kyt.ad); await depo.yazEger(kyt, null, girisli()); durum('Bu tasarım başka bir sekmede de değişmiş. Buradaki hali "(bu sekme)" adıyla ayrıldı', 1); }
      d.taban = kyt.zaman; bulut.sonra(d.id); } if (d === dok) { kayitli = Math.max(kayitli, s); tercih('son', d.id); if (!kirli()) kayit('Kaydedildi'); } return true; } catch (e) { kayit('Kaydedilemedi'); durum(`Otomatik kayıt olmadı: ${e.message}. Dışa aktar, Örs dosyası ile sakla`, 1); return false; } }); }
  function sakla() { if (!hazir || S.onizleme) return; surum++; uyarildi = false; kayit(depoVar ? 'Kaydediliyor' : 'Kaydedilmiyor'); clearTimeout(zaman); zaman = setTimeout(yaz, 700); }
  // Başka belgeye geçmeden önce: eldeki değişiklik diske inmediyse bir kez durdurur
  async function gecis() { geciciKapat(); if (!kirli() || !S.belge.dugum.length) return true; if (await yaz() && !kirli()) return true; if (uyarildi) return true; uyarildi = true; durum('Bu tasarım kaydedilemedi. Önce "Dışa aktar › Örs dosyası" ile indir. Yine de geçmek için bir daha tıkla', 1); p.close(); return false; }
  const degis = (b, k, taban = null) => { hazir = false; try { yukle(b); dok = { id: k, taban }; surum = kayitli = 0; } finally { hazir = true; } };
  async function ac_(k) { if (!await gecis()) return; try { await bulut.acmadan(k); } catch (e) { if (!await depo.oku(k)) return durum(`Buluttan açılamadı: ${e.message}`, 1); } const q = await depo.oku(k); if (!q) return durum('Tasarım bulunamadı', 1); try { degis({ ...q.belge, ag: q.ag }, k, q.zaman); } catch (e) { return durum(`Açılamadı: ${e.message}`, 1); } tercih('son', k); kayit('Kaydedildi'); p.close(); }
  async function yeni(b) { if (b) denetle(b); if (!await gecis()) return false; degis(b || { dugum: [] }, yeniKim()); if (b) sakla(); else kayit(''); p.close(); return true; }
  const gecen = z => { const d = (Date.now() - z) / 6e4; return d < 1 ? 'az önce' : d < 60 ? `${Math.floor(d)} dk önce` : d < 1440 ? `${Math.floor(d / 60)} saat önce` : new Date(z).toLocaleDateString('tr'); };
  async function ciz() {
    p.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('acik', b.dataset.t === sekme)); const k = $('#galeriIc'); k.replaceChildren();
    if (sekme === 'hazir') { k.append(...SABLONLAR.map((s, i) => { const b = E('button', { className: 'tkart', onclick: () => yeni({ ad: s.ad, dugum: s.kur() }).catch(e => durum(e.message, 1)) }, E('i', { className: 'resim' }), E('b', { textContent: s.ad }), E('small', { textContent: s.not })); b.firstChild.style.cssText = `background-image:url(${sablonResmi});background-size:${SABLONLAR.length * 100}% 100%;background-position:${i / (SABLONLAR.length - 1) * 100}% 0`; return b; })); return; }
    let l = depoVar ? await depo.hepsi() : [], uz = [], bg = new Map(), kopuk = '';
    if (depoVar && girisli()) { try { uz = await bulut.liste(); } catch (e) { kopuk = e.message; } bg = new Map((await depo.baglar()).map(b => [b.id, b])); const yerel = new Set(l.map(t => t.id)); l = [...l, ...uz.filter(u => !yerel.has(u.kimlik)).map(u => ({ id: u.kimlik, ad: u.ad, zaman: u.zaman, resim: u.resim, uzakta: true }))].sort((a, b) => b.zaman - a.zaman); if (sekme !== 'benim') return; k.replaceChildren(); }
    const yalniz = girisli() ? l.filter(t => !t.uzakta && (!bg.has(t.id) || (bg.get(t.id).hesap === girisli() && bg.get(t.id).surum === -1))) : []; if (kopuk) k.append(E('p', { className: 'gnot', textContent: 'Buluta ulaşılamadı, yalnız bu bilgisayardaki tasarımlar görünüyor.' })); else if (yalniz.length) k.append(E('p', { className: 'gnot' }, `${yalniz.length} tasarım yalnız bu bilgisayarda. `, E('button', { className: 'kucuk', textContent: 'Hepsini hesabıma ekle', onclick: async e => { e.target.disabled = true; let n = 0; try { for (const t of yalniz) if (await bulut.gonder(t.id, true) === 'gitti') n++; durum(`${n} tasarım hesabına eklendi`); } catch (h) { durum(`Eklenemedi: ${h.message}`, 1); } ciz(); } })));
    if (!l.length) { k.append(E('p', { className: 'bosluk', textContent: depoVar ? 'Kayıtlı tasarım yok. Hazır projelerden biriyle başlayabilirsin.' : 'Bu tarayıcı kayda izin vermiyor. Tasarımını Örs dosyası olarak indir.' })); return; }
    const yeri = t => { const b = bg.get(t.id); return !b || b.surum === -1 ? ' · yalnız burada' : b.hesap !== girisli() ? ' · başka hesapta' : b.zaman === t.zaman ? ' · hesabında' : ' · gönderilecek'; };
    k.append(...l.map(t => { let onay = false; const sil = E('button', { className: 'ikon', title: 'Sil', innerHTML: simge('sil', 16), onclick: async () => { if (!onay) { onay = true; sil.textContent = 'Silinsin mi?'; sil.classList.add('onay'); setTimeout(() => { if (sil.isConnected) { onay = false; sil.innerHTML = simge('sil', 16); sil.classList.remove('onay'); } }, 3500); return; } clearTimeout(zaman); await kuyruk; try { await bulut.sil(t.id); } catch (e) { durum(`Silinemedi: ${e.message}`, 1); return ciz(); } if (t.id === dok.id) { degis({ dugum: [] }, yeniKim()); kayit(''); } ciz(); } }); const kpy = E('button', { className: 'ikon', title: 'Kopyasını oluştur', innerHTML: simge('kopya', 16), onclick: async () => { if (t.uzakta) { try { await bulut.acmadan(t.id); t = await depo.oku(t.id); } catch (e) { return durum(`Kopyalanamadı: ${e.message}`, 1); } } const id = yeniKim(), ad = `${t.ad.slice(0, 74)} kopya`; await depo.yazEger({ id, ad, belge: { ...t.belge, ad }, ag: t.ag, resim: t.resim, zaman: Date.now() }, null, girisli()); bulut.sonra(id); ciz(); } });
      return E('div', { className: 'tkart' + (t.id === dok.id ? ' su' : '') }, E('button', { className: 'resimB', ariaLabel: t.ad + ' aç', onclick: () => ac_(t.id) }, E('img', { src: t.resim || './ors.svg', alt: '' })), E('b', { textContent: t.ad }), E('small', { textContent: gecen(t.zaman) + (!girisli() || kopuk ? '' : t.uzakta ? ' · bulutta' : yeri(t)) }), E('span', { className: 'tis' }, kpy, sil)); }));
  }
  p.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { sekme = b.dataset.t; ciz(); }; }); $('#yeniTas').onclick = () => yeni(); addEventListener('pagehide', yaz); document.addEventListener('visibilitychange', () => { if (document.hidden) yaz(); });
  return {
    // Çakışmada açık tasarım yeni kimlikle ayrıldı: bundan sonraki kayıtlar yeni kimliğe gider
    tasindi(eski, yeni, ad, taban) { if (dok.id !== eski) return; dok.id = yeni; dok.taban = taban; tercih('son', yeni); adYaz(ad); }, tazele() { if (p.open) ciz(); }, simdi: () => { const s = kirli() ? yaz() : kuyruk; return s; }, bulutKayit(id, z, metin) { if (dok.id === id && !kirli() && (z == null || z === dok.taban)) kayit(metin); },
    // Ctrl+S: beklemeden bu bilgisayara, giriş yapılmışsa hesaba da yazar
    async kaydet() {
      if (!S.belge.dugum.length && !dok.taban) return durum('Kaydedilecek bir şey yok'); const once = kirli() ? yaz() : kuyruk; if (!await once || kirli()) return depoVar ? undefined : durum('Bu tarayıcı kayda izin vermiyor. Dışa aktar menüsünden Örs dosyası olarak indir', 1);
      if (!girisli()) return durum('Bu bilgisayara kaydedildi'); const id = dok.id; kayit('Hesabına kaydediliyor');
      try { const s = await bulut.gonder(id, true); if (s === 'gitti' || s === 'ayni') { if (!kirli()) kayit('Hesabına kaydedildi'); durum('Hesabına kaydedildi'); } else { kayit('Yalnız burada kayıtlı'); durum(s === 'baska' ? 'Bu tasarım başka bir hesaba bağlı, yalnız burada kaydedildi' : 'Hesabına kaydedilemedi. Bu bilgisayarda kayıtlı', 1); } }
      catch (e) { kayit('Yalnız burada kayıtlı'); durum(`Hesabına kaydedilemedi: ${e.message}. Bu bilgisayarda kayıtlı`, 1); }
    },
    sakla, yeni, kimlik: () => dok.id, acik: () => dok, tasarimAc: ac_, async ac(s) { geciciKapat(); sekme = s; await yaz(); await ciz(); if (!p.open) p.showModal(); },
    async baslat() {
      dok = { id: yeniKim(), taban: null }; let l = []; try { l = await depo.hepsi(); } catch { depoVar = false; } const son = l.find(t => t.id === tercih('son')); let acildi = false;
      if (son) try { yukle({ ...son.belge, ag: son.ag }); dok = { id: son.id, taban: son.zaman }; acildi = true; kayit('Kaydedildi'); } catch (e) { console.error(e); }
      if (!acildi) { let eski; try { eski = JSON.parse(localStorage.getItem('ors-belge')); } catch { eski = null; } try { yukle(eski?.dugum?.length ? eski : { dugum: [] }); if (eski?.dugum?.length) { hazir = true; sakla(); if (await yaz() && !kirli()) localStorage.removeItem('ors-belge'); } } catch { yukle({ dugum: [] }); } } hazir = true;
    },
  };
}
