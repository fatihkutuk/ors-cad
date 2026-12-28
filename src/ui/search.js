// Tek arama kutusu: araç, parça ve kılavuz konusu. "5 mm yuvarla", "40x30x20 kutu", "m5 somun" gibi ölçülü yazımı anlar. Arayüzden bağımsızdır.
export const plain = s =>
  String(s)
    .toLocaleLowerCase('tr')
    .replace(/[ıİşğüöç]/g, c => 'iisguoc'['ıİşğüöç'.indexOf(c)])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const EMPTY = new Set([
  'mm',
  'derece',
  've',
  'bir',
  'cap',
  'capinda',
  'yaricap',
  'yaricapli',
  'olarak',
  'yap',
  'ekle',
  'icin',
  'nasil',
  'ile',
]);
// Metindeki ölçüleri ayırır: { sayi: [40, 30, 20], metrik: 'm5' yerine 5, kelime: ['kutu'] }
export function filterOut(caption) {
  let s = plain(caption),
    metricSize = null;
  const number = [];
  s = s.replace(/(^|\s)m(\d+(?:[.,]\d+)?)(?=\s|$)/, (_, b, v) => {
    metricSize = parseFloat(v.replace(',', '.'));
    return b;
  });
  s = s.replace(/(^|\s)(\d+(?:[.,]\d+)?(?:\s*[x×*]\s*\d+(?:[.,]\d+)?){0,2})\s*(?:mm)?(?=\s|$)/g, (_, b, v) => {
    number.push(...v.split(/[x×*]/).map(q => parseFloat(q.trim().replace(',', '.'))));
    return b;
  });
  const all = s.split(/[\s,.;:?!()]+/).filter(Boolean),
    word = all.filter(q => !EMPTY.has(q));
  return {
    number: number.filter(v => v > 0),
    metricSize,
    word: word.length ? word : all,
    all: plain(caption)
      .split(/[^a-z0-9]+/)
      .filter(q => q && !EMPTY.has(q)),
  };
}
// Sözcük başından eşleşme en iyisidir; "yuvarlatma" yazan da "yuvarla" aracını bulur
function score(word, name, extra) {
  const a = name.split(/[^a-z0-9]+/).filter(Boolean),
    e = extra.split(/[^a-z0-9]+/).filter(Boolean);
  let t = 0;
  for (const k of word) {
    let p = 0;
    for (const [l, c] of [
      [a, 1],
      [e, 0.55],
    ])
      for (const w of l) {
        const q =
          w === k
            ? 10
            : w.startsWith(k)
              ? 7
              : w.length > 3 && k.startsWith(w)
                ? 6
                : k.length > 2 && w.includes(k)
                  ? 3
                  : 0;
        p = Math.max(p, q * c);
      }
    if (!p) return 0;
    t += p;
  }
  return t / word.length - a.length * 0.05;
}
const writeSize = (l, b = ' mm') => l.map(v => String(v).replace('.', ',')).join(' × ') + b,
  itsUnit = a => (a.size === '°' ? '°' : ' mm');
// Yazılan ölçüyü parçanın kendi alanlarına çevirir; karşılığı yoksa null
export function partSize(P, { number, metricSize, word = [] }) {
  const p = {},
    words = [];
  if (metricSize != null) {
    const s = P.fields.m?.options?.map(q => String(Array.isArray(q) ? q[0] : q));
    if (!s?.includes(String(metricSize))) return null;
    p.m = typeof P.fields.m.v === 'number' ? metricSize : String(metricSize);
    words.push('M' + String(metricSize).replace('.', ','));
  }
  if (!number.length) return { p, note: words.join(', ') };
  const b = P.len || [],
    write = (i, v) => {
      if (!b[i]) return false;
      p[b[i]] = v;
      return true;
    };
  if (number.length === 1) {
    const v = number[0];
    if (word.some(k => k.startsWith('kup')) && b[0] && b[1] && b[2]) [0, 1, 2].forEach(i => write(i, v));
    else if (b[0] && b[0] === b[1]) write(0, v);
    else if (metricSize != null && b[2]) write(2, v);
    else return null;
  } else if (b[0] && b[0] === b[1]) {
    if (number.length > 2 || !write(2, number[1])) return null;
    write(0, number[0]);
  } else if (!number.every((v, i) => write(i, v))) return null;
  words.push(writeSize(number));
  return { p, note: words.join(', ') };
}
// araclar: [{ id, ad, ara, olcu }], parcalar: { tur: P }, konular: [{ id, ad, ara }]
export function lookup(caption, { toolList = [], parts = {}, ready = {}, topics = [] }, limit = 9) {
  const q = filterOut(String(caption).replace(/(\d)\s*[x×*]\s*$/i, '$1')),
    l = [],
    measured = q.number.length || q.metricSize != null;
  if (!q.word.length) {
    // yalnız ölçü yazıldı: üç sayı kutu, iki sayı silindir, tek sayı ölçülü araçlar, M5 o boyu olan parçalar
    if (!measured) return [];
    const par = t => {
      const P = parts[t],
        o = P && partSize(P, q);
      return o ? [{ kind: 'part', id: t, name: `${P.name}, ${o.note}`, p: o.p }] : [];
    };
    if (q.metricSize != null)
      return Object.keys(parts)
        .filter(t => parts[t].fields.m)
        .flatMap(par)
        .slice(0, limit);
    if (q.number.length === 1)
      return toolList
        .filter(x => x.size)
        .map(x => ({
          kind: 'helper',
          id: x.id,
          name: `${x.name}, ${writeSize(q.number, itsUnit(x))}`,
          value: q.number[0],
        }))
        .slice(0, limit);
    return par(q.number.length === 3 ? 'box' : 'cylinder');
  }
  for (const a of toolList) {
    const s = score(q.word, plain(a.name), plain(a.search || ''));
    if (!s) continue;
    const d = a.size && q.number.length === 1 ? q.number[0] : undefined;
    l.push({
      kind: 'helper',
      id: a.id,
      name: a.name + (d ? `, ${writeSize([d], itsUnit(a))}` : ''),
      value: d,
      s: s + 1 + (d ? 3 : 0),
    });
  }
  for (const [t, P] of Object.entries(parts)) {
    const s = score(q.word, plain(P.name), plain(`${P.group} ${P.search || ''}`));
    if (!s) continue;
    const o = measured ? partSize(P, q) : null;
    l.push({ kind: 'part', id: t, name: P.name + (o?.note ? `, ${o.note}` : ''), p: o?.p, s: s + (o ? 2 : 0) });
  }
  for (const [t, H] of Object.entries(ready)) {
    const s = score(q.all, plain(H.name), plain(H.search || ''));
    if (s) l.push({ kind: 'part', id: t, name: H.name, s: s + 0.3 });
  }
  for (const k of topics) {
    const s = score(q.word, plain(k.name), plain(k.search || ''));
    if (s) l.push({ kind: 'topic', id: k.id, name: k.name, s: s - 1.5 });
  }
  l.sort((a, b) => b.s - a.s);
  const topic = l.filter(x => x.kind === 'topic').slice(0, 3),
    other = l.filter(x => x.kind !== 'topic').slice(0, limit - Math.min(topic.length, 2));
  return [...other, ...topic].slice(0, limit).map(({ s, ...x }) => x);
}
