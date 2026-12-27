// Parametre ifadeleri: "genislik/2 + 3" gibi. eval kullanmaz, kendi ayrıştırıcısı vardır.
const FN = {
  sin: a => Math.sin((a * Math.PI) / 180),
  cos: a => Math.cos((a * Math.PI) / 180),
  tan: a => Math.tan((a * Math.PI) / 180),
  sqrt: Math.sqrt,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  min: Math.min,
  max: Math.max,
};
export function evaluate(expression, variables = {}) {
  if (typeof expression === 'number') return expression;
  // Virgül yalnız min ve max içinde ayırıcıdır; başka her yerde ondalık işareti.
  let s = '';
  const stack = [],
    raw = String(expression).trim();
  for (let j = 0; j < raw.length; j++) {
    const c = raw[j];
    if (c === '(') {
      const name = raw.slice(0, j).match(/([\p{L}_][\p{L}\p{N}_]*)\s*$/u)?.[1];
      stack.push(name ? name === 'min' || name === 'max' : stack.at(-1));
    } else if (c === ')') stack.pop();
    s += c === ',' && !stack.at(-1) && /\d/.test(raw[j - 1] ?? '') && /\d/.test(raw[j + 1] ?? '') ? '.' : c;
  }
  if (!s) throw new Error('Boş ifade');
  const tok = s.match(/\d*\.?\d+(?:e[+-]?\d+)?|[\p{L}_][\p{L}\p{N}_]*|[-+*/^%(),]|\S/giu) || [];
  let i = 0;
  const look = () => tok[i],
    take = () => tok[i++];
  function total() {
    let a = product();
    while (look() === '+' || look() === '-') a = take() === '+' ? a + product() : a - product();
    return a;
  }
  function product() {
    let a = unary();
    while (['*', '/', '%'].includes(look())) {
      const o = take(),
        b = unary();
      if (o !== '*' && b === 0) throw new Error('Sıfıra bölme');
      a = o === '*' ? a * b : o === '/' ? a / b : a % b;
    }
    return a;
  }
  function unary() {
    if (look() === '-') {
      take();
      return -unary();
    }
    if (look() === '+') {
      take();
      return unary();
    }
    return us();
  }
  function us() {
    const a = atom();
    if (look() === '^') {
      take();
      return a ** unary();
    }
    return a;
  }
  function atom() {
    const t = take();
    if (t === undefined) throw new Error('İfade yarım kaldı');
    if (t === '(') {
      const v = total();
      if (take() !== ')') throw new Error('Parantez kapanmadı');
      return v;
    }
    if (/^[\d.]/.test(t)) return parseFloat(t);
    if (Object.hasOwn(FN, t) && look() === '(') {
      take();
      const a = [total()];
      while (look() === ',') {
        take();
        a.push(total());
      }
      if (take() !== ')') throw new Error('Parantez kapanmadı');
      if (a.length > 1 && t !== 'min' && t !== 'max') throw new Error(`${t} tek değer alır`);
      return FN[t](...a);
    }
    if (t === 'pi') return Math.PI;
    if (Object.hasOwn(variables, t)) return variables[t];
    throw new Error(`Bilinmeyen: ${t}`);
  }
  const v = total();
  if (i < tok.length) throw new Error(`Beklenmeyen: ${tok[i]}`);
  if (!Number.isFinite(v)) throw new Error('Sonuç sayı değil');
  return v;
}
// Değişkenler birbirine bağlı olabilir; sırayla çözer, döngüyü yakalar.
export function solveVariables(list) {
  const out = {};
  let remaining = [...list],
    last;
  while (remaining.length) {
    const once = remaining.length;
    remaining = remaining.filter(d => {
      try {
        out[d.name] = evaluate(d.expression, out);
        return false;
      } catch (e) {
        last = `${d.name}: ${e.message}`;
        return true;
      }
    });
    if (remaining.length === once) throw new Error(last);
  }
  return out;
}
