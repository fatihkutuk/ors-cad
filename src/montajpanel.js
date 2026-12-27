// Montaj penceresi: parçaların nasıl birleşeceğini oynatır, beğenilirse uygular. Önizlemede belge değişmez.
import { montajla, poz, matris } from './montaj.js';
import { parcaGirdi, montajUygula, montajDagit } from './montajgirdi.js';
import { simge } from './simge.js';
const E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; }, yaz = v => String(Math.round(v * 100) / 100).replace('.', ',');
export function montajKur({ S, G, K, T, kilit, durum, bitti }) {
  const p = document.querySelector('#mnt'); let a = null, hesap = 0;
  const aday = () => { const l = S.belge.dugum.filter(d => !d.gizli && d.islem !== 'delik' && S.son.get(d.id)?.m), s = l.filter(d => S.secili.has(d.id)); return s.length > 1 ? s : l; };
  function koy() { const l = new Map(); a.adim.forEach((q, i) => l.set(q.id, matris(poz(q, q.orta, a.u - i)))); G.oynat(l); if (a.cubuk) { a.cubuk.value = a.u; a.liste.forEach((e, i) => { e.className = a.u >= i + 1 ? 'tamam' : a.u > i ? 'sec' : 'soluk'; }); } }
  function kare(t) { if (!a?.surer) return; const dt = Math.min(.05, (t - (a.t ?? t)) / 1000); a.t = t; a.u = Math.min(a.adim.length, a.u + dt / 1.15); koy(); if (a.u >= a.adim.length) { a.surer = false; return dugme(); } requestAnimationFrame(kare); }
  const calis = v => { if (v && a.u >= a.adim.length) a.u = 0; a.surer = v; a.t = undefined; if (v) requestAnimationFrame(kare); dugme(); }, dugme = () => { a.oyna.innerHTML = simge(a.surer ? 'dur' : 'hareket', 18) + `<span>${a.surer ? 'Durdur' : 'Yeniden oynat'}</span>`; };
  const anlat = q => { if (!q.bag) return 'Taban parça, yerinde durur'; const ad = i => S.bul(i)?.ad || 'parça', b = q.bag, m = b.find(x => x.tip === 'pim'), y = b.find(x => x.tip === 'yuva'), v = b.filter(x => x.tip === 'vida'); if (y) return `${ad(y.ile)} içindeki yerine`; const sik = b => b < .05 ? 'sıkı geçer' : `boşluk ${yaz(b)} mm`; if (m) return m.disi ? `${ad(m.ile)} yuvasına girer, ${sik(m.bosluk)}` : `${ad(m.ile)} miline geçer, ${sik(m.bosluk)}`; return `${ad(v[0].ile)} üstüne, ${v.length} vida deliği karşılıklı`; };
  function ciz(r) {
    a.cubuk = E('input', { type: 'range', min: 0, max: a.adim.length, step: .01, value: 0, ariaLabel: 'Montaj ilerlemesi', oninput: () => { a.surer = false; a.u = +a.cubuk.value; koy(); dugme(); } }); a.oyna = E('button', { onclick: () => calis(!a.surer) }); a.liste = a.adim.map((q, i) => { const d = S.bul(q.id), e = E('li', { onclick: () => { a.surer = false; a.u = i; calis(true); } }, E('span', { className: 'renk' }), E('span', { className: 'ad', textContent: d.ad }), E('small', { textContent: anlat(q) })); e.firstChild.style.background = d.renk; return e; });
    p.replaceChildren(E('h2', { textContent: 'Montajla' }), E('ol', { className: 'hliste mliste' }, ...a.liste), a.cubuk, ...(r.kalan.length ? [E('p', { className: 'huyari', textContent: `Yeri bulunamadı: ${r.kalan.map(k => S.bul(k.id)?.ad).join(', ')}. Bu parçalar olduğu yerde kalır. Mil çapı delikten biraz küçük, vida deliklerinin aralığı aynı olmalı.` })] : []), E('div', { className: 'hust' }, a.oyna, E('button', { textContent: 'Vazgeç', onclick: () => kapat() })), E('button', { className: 'ana', textContent: 'Birleştir', onclick: uygula })); dugme();
  }
  function ac() {
    if (a) return kapat(); if (S.onizleme || hesap) return; const l = aday(); if (l.length < 2) return durum('Montaj için en az iki parça gerekir', 1); if (l.length > 40) return durum('Tek seferde en çok 40 parça birleştirilir. Birleştireceklerini seç', 1); durum('Parçaların yeri aranıyor…'); kilit(true);
    hesap = setTimeout(() => { hesap = 0; let r; try { r = montajla(l.map(d => parcaGirdi(K, d, S.son.get(d.id).m, S.deg))); } catch (e) { kilit(false); return durum('Montaj hesaplanamadı: ' + e.message, 1); }
      if (!r.adimlar.length) { kilit(false); return durum('Birbirine uyan yer bulunamadı. Mil çapı delikten biraz küçük, vida deliklerinin aralığı aynı olmalı', 1); }
      const orta = id => { const k = S.son.get(id).olcu.kutu; return [0, 1, 2].map(i => (k.min[i] + k.max[i]) / 2); }; a = { r, u: 0, surer: false, adim: [{ id: r.kok, T: r.kokT }, ...r.adimlar].map(q => ({ ...q, orta: orta(q.id) })) }; S.secili = new Set(); S.ciz(); T.acik = false; p.hidden = false; ciz(r); koy(); durum(''); calis(true); }, 40);
  }
  function uygula() {
    const r = a.r; kapat(); S.degistir(() => montajUygula(S.belge, r, S.deg)); bitti(r.kalan.length);
  }
  function kapat() { if (!a) return; a.surer = false; a = null; p.hidden = true; G.oynat(new Map()); T.acik = true; kilit(false); }
  /** Montajdan önceki, baskıya dizili hale döner */
  function dagit() { if (!S.belge.montaj) return; let k = 0; S.degistir(() => { k = montajDagit(S.belge); }); durum(k ? `${k} kilitli parça yerinde kaldı. Kilidini açıp yine Baskıya diz` : 'Parçalar baskı düzenine döndü', k); }
  addEventListener('keydown', e => { if (!a || e.target.closest?.('input,select')) return; if (e.key === 'Escape') { e.preventDefault(); kapat(); } if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); calis(!a.surer); } });
  return { ac, kapat, dagit, acik: () => !!a, durum: () => a && { u: a.u, adim: a.adim.length, surer: a.surer } };
}
