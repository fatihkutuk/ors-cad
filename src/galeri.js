// Tasarımlarım ve hazır projeler penceresi, otomatik kayıt.
import * as depo from './depo.js';
import { SABLONLAR } from './sablon.js';
import { simge } from './simge.js';
const $ = s => document.querySelector(s), E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
export function galeriKur({ S, G, durum, yukle, tercih }) {
  const p = $('#galeri'); let kim = null, zaman, sekme = 'benim', hazir = false, kirli = false, depoVar = true;
  const kayit = t => { $('#kayit').textContent = t; }, yeniKim = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  function resim() { const s = document.createElement('canvas'), a = G.rn.domElement; s.width = 320; s.height = 220; const k = Math.max(320 / a.width, 220 / a.height), w = 320 / k, h = 220 / k; G.rn.render(G.sahne, G.kam); s.getContext('2d').drawImage(a, (a.width - w) / 2, (a.height - h) / 2, w, h, 0, 0, 320, 220); return s.toDataURL('image/webp', .8); }
  async function yaz() { clearTimeout(zaman); if (!kirli || !depoVar) return; kirli = false; if (!S.belge.dugum.length && !await depo.oku(kim)) return; try { await depo.yaz({ id: kim, ad: S.belge.ad, zaman: Date.now(), belge: JSON.parse(S.anlik()), ag: S.kullanilanAg(S.belge.dugum), resim: resim() }); tercih('son', kim); kayit('Kaydedildi'); } catch (e) { kayit('Kaydedilemedi'); durum(`Otomatik kayıt olmadı: ${e.message}. Örs dosyası olarak indir`, 1); } }
  function sakla() { if (!hazir) return; kirli = true; kayit(depoVar ? 'Kaydediliyor' : ''); clearTimeout(zaman); zaman = setTimeout(yaz, 700); }
  async function ac_(k) { await yaz(); const q = await depo.oku(k); if (!q) return durum('Tasarım bulunamadı', 1); hazir = false; kim = k; yukle({ ...q.belge, ag: q.ag }); hazir = true; kirli = false; tercih('son', k); kayit('Kaydedildi'); p.close(); }
  async function yeni(b) { await yaz(); const once = S.anlik(), eskiKim = kim; hazir = false; try { yukle(b || { dugum: [] }); kim = yeniKim(); } catch (e) { yukle(JSON.parse(once)); kim = eskiKim; hazir = true; throw e; } hazir = true; if (b) sakla(); else kayit(''); p.close(); }
  const gecen = z => { const d = (Date.now() - z) / 6e4; return d < 1 ? 'az önce' : d < 60 ? `${Math.floor(d)} dk önce` : d < 1440 ? `${Math.floor(d / 60)} saat önce` : new Date(z).toLocaleDateString('tr'); };
  async function ciz() {
    p.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('acik', b.dataset.t === sekme)); const k = $('#galeriIc'); k.replaceChildren();
    if (sekme === 'hazir') { k.append(...SABLONLAR.map((s, i) => { const b = E('button', { className: 'tkart', onclick: () => yeni({ ad: s.ad, dugum: s.kur() }).catch(e => durum(e.message, 1)) }, E('i', { className: 'resim' }), E('b', { textContent: s.ad }), E('small', { textContent: s.not })); b.firstChild.style.cssText = `background-image:url(./sablon.webp);background-size:${SABLONLAR.length * 100}% 100%;background-position:${i / (SABLONLAR.length - 1) * 100}% 0`; return b; })); return; }
    const l = depoVar ? await depo.hepsi() : []; if (!l.length) { k.append(E('p', { className: 'bosluk', textContent: depoVar ? 'Kayıtlı tasarım yok. Hazır projelerden biriyle başlayabilirsin.' : 'Bu tarayıcı kayda izin vermiyor. Tasarımını Örs dosyası olarak indir.' })); return; }
    k.append(...l.map(t => { let onay = false; const sil = E('button', { className: 'ikon', title: 'Sil', innerHTML: simge('sil', 16), onclick: async () => { if (!onay) { onay = true; sil.textContent = 'Silinsin mi?'; sil.classList.add('onay'); setTimeout(() => { if (sil.isConnected) { onay = false; sil.innerHTML = simge('sil', 16); sil.classList.remove('onay'); } }, 3500); return; } await depo.sil(t.id); if (t.id === kim) { hazir = false; yukle({ dugum: [] }); kim = yeniKim(); hazir = true; kirli = false; kayit(''); } ciz(); } }); const kpy = E('button', { className: 'ikon', title: 'Kopyasını oluştur', innerHTML: simge('kopya', 16), onclick: async () => { await depo.yaz({ ...t, id: yeniKim(), ad: t.ad + ' kopya', belge: { ...t.belge, ad: t.ad + ' kopya' }, zaman: Date.now() }); ciz(); } });
      return E('div', { className: 'tkart' + (t.id === kim ? ' su' : '') }, E('button', { className: 'resimB', ariaLabel: t.ad + ' aç', onclick: () => ac_(t.id) }, E('img', { src: t.resim, alt: '' })), E('b', { textContent: t.ad }), E('small', { textContent: gecen(t.zaman) }), E('span', { className: 'tis' }, kpy, sil)); }));
  }
  p.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { sekme = b.dataset.t; ciz(); }; }); $('#yeniTas').onclick = () => yeni(); addEventListener('pagehide', yaz); document.addEventListener('visibilitychange', () => { if (document.hidden) yaz(); });
  return {
    sakla, yeni, async ac(s) { sekme = s; await yaz(); await ciz(); if (!p.open) p.showModal(); },
    async baslat() {
      kim = yeniKim(); let l = []; try { l = await depo.hepsi(); } catch { depoVar = false; } const son = l.find(t => t.id === tercih('son')); let acildi = false;
      if (son) try { yukle({ ...son.belge, ag: son.ag }); kim = son.id; acildi = true; kayit('Kaydedildi'); } catch (e) { console.error(e); }
      if (!acildi) { let eski; try { eski = JSON.parse(localStorage.getItem('ors-belge')); } catch { eski = null; } try { yukle(eski?.dugum?.length ? eski : { dugum: [] }); if (eski?.dugum?.length) { hazir = true; sakla(); localStorage.removeItem('ors-belge'); } } catch { yukle({ dugum: [] }); } } hazir = true;
    },
  };
}
