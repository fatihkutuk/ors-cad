// Tek arama kutusu: araç, parça ve kılavuz konusu. "5 mm yuvarla", "40x30x20 kutu", "m5 somun" gibi ölçülü yazımı anlar. Arayüzden bağımsızdır.
export const sade = s => String(s).toLocaleLowerCase('tr').replace(/[ıİşğüöç]/g, c => 'iisguoc'['ıİşğüöç'.indexOf(c)]).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const BOS = new Set(['mm', 'derece', 've', 'bir', 'cap', 'capinda', 'yaricap', 'yaricapli', 'olarak', 'yap', 'ekle', 'icin', 'nasil', 'ile']);
// Metindeki ölçüleri ayırır: { sayi: [40, 30, 20], metrik: 'm5' yerine 5, kelime: ['kutu'] }
export function ayikla(metin) {
  let s = sade(metin), metrik = null; const sayi = [];
  s = s.replace(/(^|\s)m(\d+(?:[.,]\d+)?)(?=\s|$)/, (_, b, v) => { metrik = parseFloat(v.replace(',', '.')); return b; });
  s = s.replace(/(^|\s)(\d+(?:[.,]\d+)?(?:\s*[x×*]\s*\d+(?:[.,]\d+)?){0,2})\s*(?:mm)?(?=\s|$)/g, (_, b, v) => { sayi.push(...v.split(/[x×*]/).map(q => parseFloat(q.trim().replace(',', '.')))); return b; });
  const hepsi = s.split(/[\s,.;:?!()]+/).filter(Boolean), kelime = hepsi.filter(q => !BOS.has(q)); return { sayi: sayi.filter(v => v > 0), metrik, kelime: kelime.length ? kelime : hepsi, hepsi: sade(metin).split(/[^a-z0-9]+/).filter(q => q && !BOS.has(q)) };
}
// Sözcük başından eşleşme en iyisidir; "yuvarlatma" yazan da "yuvarla" aracını bulur
function puan(kelime, ad, ek) {
  const a = ad.split(/[^a-z0-9]+/).filter(Boolean), e = ek.split(/[^a-z0-9]+/).filter(Boolean); let t = 0;
  for (const k of kelime) { let p = 0; for (const [l, c] of [[a, 1], [e, .55]]) for (const w of l) { const q = w === k ? 10 : w.startsWith(k) ? 7 : w.length > 3 && k.startsWith(w) ? 6 : k.length > 2 && w.includes(k) ? 3 : 0; p = Math.max(p, q * c); } if (!p) return 0; t += p; }
  return t / kelime.length - a.length * .05;
}
const olcuYaz = (l, b = ' mm') => l.map(v => String(v).replace('.', ',')).join(' × ') + b, birimi = a => a.olcu === '°' ? '°' : ' mm';
// Yazılan ölçüyü parçanın kendi alanlarına çevirir; karşılığı yoksa null
export function parcaOlcusu(P, { sayi, metrik, kelime = [] }) {
  const p = {}, not = []; if (metrik != null) { const s = P.alan.m?.sec?.map(q => String(Array.isArray(q) ? q[0] : q)); if (!s?.includes(String(metrik))) return null; p.m = typeof P.alan.m.v === 'number' ? metrik : String(metrik); not.push('M' + String(metrik).replace('.', ',')); }
  if (!sayi.length) return { p, not: not.join(', ') }; const b = P.boy || [], yaz = (i, v) => { if (!b[i]) return false; p[b[i]] = v; return true; };
  if (sayi.length === 1) { const v = sayi[0]; if (kelime.some(k => k.startsWith('kup')) && b[0] && b[1] && b[2]) [0, 1, 2].forEach(i => yaz(i, v)); else if (b[0] && b[0] === b[1]) yaz(0, v); else if (metrik != null && b[2]) yaz(2, v); else return null; }
  else if (b[0] && b[0] === b[1]) { if (sayi.length > 2 || !yaz(2, sayi[1])) return null; yaz(0, sayi[0]); } else if (!sayi.every((v, i) => yaz(i, v))) return null;
  not.push(olcuYaz(sayi)); return { p, not: not.join(', ') };
}
// araclar: [{ id, ad, ara, olcu }], parcalar: { tur: P }, konular: [{ id, ad, ara }]
export function bul(metin, { araclar = [], parcalar = {}, hazir = {}, konular = [] }, sinir = 9) {
  const q = ayikla(String(metin).replace(/(\d)\s*[x×*]\s*$/i, '$1')), l = [], olculu = q.sayi.length || q.metrik != null;
  if (!q.kelime.length) { // yalnız ölçü yazıldı: üç sayı kutu, iki sayı silindir, tek sayı ölçülü araçlar, M5 o boyu olan parçalar
    if (!olculu) return []; const par = t => { const P = parcalar[t], o = P && parcaOlcusu(P, q); return o ? [{ tip: 'parca', id: t, ad: `${P.ad}, ${o.not}`, p: o.p }] : []; };
    if (q.metrik != null) return Object.keys(parcalar).filter(t => parcalar[t].alan.m).flatMap(par).slice(0, sinir);
    if (q.sayi.length === 1) return araclar.filter(x => x.olcu).map(x => ({ tip: 'arac', id: x.id, ad: `${x.ad}, ${olcuYaz(q.sayi, birimi(x))}`, deger: q.sayi[0] })).slice(0, sinir); return par(q.sayi.length === 3 ? 'kutu' : 'silindir');
  }
  for (const a of araclar) { const s = puan(q.kelime, sade(a.ad), sade(a.ara || '')); if (!s) continue; const d = a.olcu && q.sayi.length === 1 ? q.sayi[0] : undefined; l.push({ tip: 'arac', id: a.id, ad: a.ad + (d ? `, ${olcuYaz([d], birimi(a))}` : ''), deger: d, s: s + 1 + (d ? 3 : 0) }); }
  for (const [t, P] of Object.entries(parcalar)) { const s = puan(q.kelime, sade(P.ad), sade(`${P.grup} ${P.ara || ''}`)); if (!s) continue; const o = olculu ? parcaOlcusu(P, q) : null; l.push({ tip: 'parca', id: t, ad: P.ad + (o?.not ? `, ${o.not}` : ''), p: o?.p, s: s + (o ? 2 : 0) }); }
  for (const [t, H] of Object.entries(hazir)) { const s = puan(q.hepsi, sade(H.ad), sade(H.ara || '')); if (s) l.push({ tip: 'parca', id: t, ad: H.ad, s: s + .3 }); }
  for (const k of konular) { const s = puan(q.kelime, sade(k.ad), sade(k.ara || '')); if (s) l.push({ tip: 'konu', id: k.id, ad: k.ad, s: s - 1.5 }); }
  l.sort((a, b) => b.s - a.s); const konu = l.filter(x => x.tip === 'konu').slice(0, 3), diger = l.filter(x => x.tip !== 'konu').slice(0, sinir - Math.min(konu.length, 2)); return [...diger, ...konu].slice(0, sinir).map(({ s, ...x }) => x);
}
