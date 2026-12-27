// Üstteki arama penceresi: araç, parça ve kılavuz konusu tek listede. Eşleştirme arama.js içindedir.
import { bul } from './arama.js';
import { kucukResim } from './palet.js';
import { simge } from './simge.js';
const $ = s => document.querySelector(s), TUR = { arac: 'Araç', parca: 'Parça', konu: 'Kılavuz' };
export function komutKur({ araclar, parcalar, hazir, konular, acik, calistir, ekle, konuAc, surukle }) {
  const p = $('#araP'), g = $('#ara'), u = $('#araL'); let l = [], no = 0;
  const ILK = ['cizim', 'yuvarla', 'delik', 'olc'].map(id => ({ tip: 'arac', id, ad: araclar().find(a => a.id === id).ad })).concat([{ tip: 'konu', id: 'baslangic', ad: 'İlk parçan' }, { tip: 'konu', id: 'delik', ad: 'Delik açma' }]);
  const calis = x => { p.close(); if (x.tip === 'arac') calistir(x.id, x.deger); else if (x.tip === 'parca') ekle(x.id, x.p); else konuAc(x.id); };
  function sec(n, kaydir) { no = n; [...u.children].forEach((e, i) => e.setAttribute('aria-selected', i === n)); g.setAttribute('aria-activedescendant', l[n] ? 'ara-' + n : ''); if (kaydir) u.children[n]?.scrollIntoView({ block: 'nearest' }); }
  function ciz() {
    const q = g.value.trim(); l = q ? bul(q, { araclar: araclar(), parcalar, hazir, konular }) : ILK; u.replaceChildren(...l.map((x, i) => {
      const e = document.createElement('li'), r = document.createElement('span'), a = document.createElement('span'), t = document.createElement('small'), kapali = x.tip === 'arac' && !acik(x.id); e.id = 'ara-' + i; e.setAttribute('role', 'option'); r.className = 'res'; if (x.tip === 'parca') r.append(kucukResim(x.id)); else r.innerHTML = simge(x.tip === 'konu' ? 'yardim' : x.id, 22); a.textContent = x.ad; t.textContent = kapali ? 'Önce parça seç' : TUR[x.tip]; e.append(r, a, t);
      e.onpointermove = () => { if (no !== i) sec(i); }; e.onclick = () => { if (e.surukledi) { e.surukledi = false; return; } calis(x); }; if (x.tip === 'parca') e.onpointerdown = v => { if (!v.button) surukle(v, x.id, x.p, () => p.close()); }; return e; }));
    if (!l.length) u.append(Object.assign(document.createElement('li'), { className: 'bosluk', textContent: 'Sonuç yok. Başka bir sözcük dene ya da eskizle kendin çiz.' })); sec(0);
  }
  g.oninput = ciz; g.onkeydown = e => { e.stopPropagation(); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (l.length) sec((no + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length, true); } if (e.key === 'Enter' && l[no]) { e.preventDefault(); calis(l[no]); } };
  p.addEventListener('pointerdown', e => { if (e.target === p) p.close(); });
  return { ac(q = '') { if (p.open) return p.close(); g.value = q; ciz(); p.showModal(); g.focus(); } };
}
