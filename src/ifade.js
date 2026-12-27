// Parametre ifadeleri: "genislik/2 + 3" gibi. eval kullanmaz, kendi ayrıştırıcısı vardır.
const FN = { sin: a => Math.sin(a * Math.PI / 180), cos: a => Math.cos(a * Math.PI / 180), tan: a => Math.tan(a * Math.PI / 180), sqrt: Math.sqrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil, min: Math.min, max: Math.max };
export function hesapla(ifade, degiskenler = {}) {
  if (typeof ifade === 'number') return ifade;
  // Virgül yalnız min ve max içinde ayırıcıdır; başka her yerde ondalık işareti.
  let s = ''; const yigin = [], ham = String(ifade).trim();
  for (let j = 0; j < ham.length; j++) {
    const c = ham[j];
    if (c === '(') { const ad = ham.slice(0, j).match(/([\p{L}_][\p{L}\p{N}_]*)\s*$/u)?.[1]; yigin.push(ad ? ad === 'min' || ad === 'max' : yigin.at(-1)); } else if (c === ')') yigin.pop();
    s += c === ',' && !yigin.at(-1) && /\d/.test(ham[j - 1] ?? '') && /\d/.test(ham[j + 1] ?? '') ? '.' : c;
  }
  if (!s) throw new Error('Boş ifade');
  const tok = s.match(/\d*\.?\d+(?:e[+-]?\d+)?|[\p{L}_][\p{L}\p{N}_]*|[-+*/^%(),]|\S/giu) || [];
  let i = 0;
  const bak = () => tok[i], al = () => tok[i++];
  function toplam() { let a = carpim(); while (bak() === '+' || bak() === '-') a = al() === '+' ? a + carpim() : a - carpim(); return a; }
  function carpim() { let a = tekli(); while (['*', '/', '%'].includes(bak())) { const o = al(), b = tekli(); if (o !== '*' && b === 0) throw new Error('Sıfıra bölme'); a = o === '*' ? a * b : o === '/' ? a / b : a % b; } return a; }
  function tekli() { if (bak() === '-') { al(); return -tekli(); } if (bak() === '+') { al(); return tekli(); } return us(); }
  function us() { const a = atom(); if (bak() === '^') { al(); return a ** tekli(); } return a; }
  function atom() {
    const t = al();
    if (t === undefined) throw new Error('İfade yarım kaldı');
    if (t === '(') { const v = toplam(); if (al() !== ')') throw new Error('Parantez kapanmadı'); return v; }
    if (/^[\d.]/.test(t)) return parseFloat(t);
    if (Object.hasOwn(FN, t) && bak() === '(') { al(); const a = [toplam()]; while (bak() === ',') { al(); a.push(toplam()); } if (al() !== ')') throw new Error('Parantez kapanmadı'); if (a.length > 1 && t !== 'min' && t !== 'max') throw new Error(`${t} tek değer alır`); return FN[t](...a); }
    if (t === 'pi') return Math.PI;
    if (Object.hasOwn(degiskenler, t)) return degiskenler[t];
    throw new Error(`Bilinmeyen: ${t}`);
  }
  const v = toplam();
  if (i < tok.length) throw new Error(`Beklenmeyen: ${tok[i]}`);
  if (!Number.isFinite(v)) throw new Error('Sonuç sayı değil');
  return v;
}
// Değişkenler birbirine bağlı olabilir; sırayla çözer, döngüyü yakalar.
export function degiskenleriCoz(liste) {
  const out = {}; let kalan = [...liste], son;
  while (kalan.length) {
    const once = kalan.length;
    kalan = kalan.filter(d => { try { out[d.ad] = hesapla(d.ifade, out); return false; } catch (e) { son = `${d.ad}: ${e.message}`; return true; } });
    if (kalan.length === once) throw new Error(son);
  }
  return out;
}
