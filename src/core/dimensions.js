// Bir parçayı istenen dış ölçüye getirir. Önce parçanın kendi ölçüsünü değiştirir (vida dişi, et kalınlığı bozulmaz);
// karşılığı yoksa ve parça buna uygunsa o eksende ölçekler.
import { evaluate } from './expressions.js';
import { eulerToQuaternion, rotateVector } from './tree.js';
import { PARTS } from '../parts/index.js';
const round = (v, n = 1000) => Math.round(v * n) / n || 0,
  isText = v => typeof v === 'string' && !/^-?\d+([.,]\d+)?$/.test(v.trim());
const FREE = new Set(['group', 'sketch', 'mesh', 'drawing']);
export function axisState(d, i) {
  // 'olcu' | 'olcek' | null
  if (!d.mat && d.type === 'sketch' && i === 2 && [undefined, 'extend', 'loft'].includes(d.p?.module)) return 'size';
  if (!d.mat && d.type === 'drawing' && i === 2) return 'size';
  const P = PARTS[d.type];
  if (FREE.has(d.type) || d.mat) return 'scale';
  if (P?.len?.[i]) return 'size';
  return P?.stretchable ? 'scale' : null;
}
export function resizePart(K, varList, vars, d0, target, anchor = [0, 0, -1]) {
  let d = structuredClone(d0);
  const P = PARTS[d.type],
    first = K.single(d0, varList).bounds,
    len = y => [0, 1, 2].map(i => y.max[i] - y.min[i]);
  const scale3 = () =>
    Array.isArray(d.scale) ? d.scale.map(v => evaluate(v ?? 1, vars)) : Array(3).fill(evaluate(d.scale ?? 1, vars));
  let bounds = first;
  const done = new Set();
  for (const i of [0, 1, 2]) {
    const T = target[i];
    if (T == null) continue;
    if (!(T > 0)) throw new Error('Ölçü sıfırdan büyük olmalı');
    const name = d.mat
      ? null
      : d.type === 'sketch' || d.type === 'drawing'
        ? i === 2 && axisState(d, 2) === 'size'
          ? 'h'
          : null
        : P?.len?.[i];
    let happened = false;
    if (name && done.has(name)) continue;
    if (name) {
      done.add(name);
      const v0 = d.p?.[name] ?? P?.fields[name].v ?? (d.type === 'drawing' ? 3 : 10);
      if (isText(v0)) throw new Error(`Bu ölçü "${v0}" formülüne bağlı. Değeri formülden değiştir`);
      const b0 = evaluate(v0, vars),
        k = scale3()[i];
      let v = b0,
        slope = k,
        vo = null,
        So = 0;
      for (let n = 0; n < 6; n++) {
        const S = len(bounds)[i];
        if (Math.abs(S - T) < 0.004) {
          happened = true;
          break;
        }
        if (vo !== null && Math.abs(v - vo) > 1e-6 && Math.abs(S - So) > 1e-6) slope = (S - So) / (v - vo);
        vo = v;
        So = S;
        v = round(v + (T - S) / slope, 1000);
        const y = { ...d, p: { ...d.p, [name]: v } };
        bounds = K.single(y, varList).bounds;
        d = y;
      }
      if (!happened && Math.abs(len(bounds)[i] - T) < 0.06) happened = true;
      if (!happened) {
        if (!P?.stretchable && !FREE.has(d.type)) continue;
        d.p = { ...d.p, [name]: v0 };
        bounds = K.single(d, varList).bounds;
      }
    }
    if (!happened) {
      if (!P?.stretchable && !FREE.has(d.type) && !d.mat)
        throw new Error('Bu parçanın o ölçüsü sağdaki alanlardan değişir');
      const o0 = scale3();
      let q = o0[i],
        slope = len(bounds)[i] / q,
        qo = null,
        So = 0;
      if (isText(Array.isArray(d.scale) ? d.scale[i] : d.scale))
        throw new Error('Ölçek bir formüle bağlı. Değeri formülden değiştir');
      for (let n = 0; n < 8; n++) {
        const S = len(bounds)[i];
        if (Math.abs(S - T) < 0.004) {
          happened = true;
          break;
        }
        if (qo !== null && Math.abs(q - qo) > 1e-9 && Math.abs(S - So) > 1e-9) slope = (S - So) / (q - qo);
        qo = q;
        So = S;
        q = round(q + (T - S) / slope, 1e6);
        if (!(q > 0)) break;
        const o = [...o0];
        o[i] = q;
        d = { ...d, scale: o.every(v => v === o[0]) ? o[0] : o };
        bounds = K.single(d, varList).bounds;
      }
      if (!happened && Math.abs(len(bounds)[i] - T) > 0.06) throw new Error('Parça bu ölçüye getirilemiyor');
    }
  }
  // Dayanak: -1 alt kenar, +1 üst kenar, 0 orta yerinde kalsın
  const end = (y, i) => (anchor[i] < 0 ? y.min[i] : anchor[i] > 0 ? y.max[i] : (y.min[i] + y.max[i]) / 2),
    offset = [0, 1, 2].map(i => end(first, i) - end(bounds, i));
  const q = eulerToQuaternion([0, 1, 2].map(i => evaluate(d.rotation?.[i] ?? 0, vars))),
    w = rotateVector(q, offset);
  d.position = [0, 1, 2].map(i => movedValue(d.position?.[i] ?? 0, w[i]));
  return d;
}
// Konum formülse formülü koruyup farkı ekler
export function movedValue(v, f) {
  f = round(f);
  if (!f) return v;
  if (typeof v === 'number') return round(v + f);
  if (!isText(v)) return round(parseFloat(v.replace(',', '.')) + f);
  const m = v.match(/^\((.*)\) \+ (-?[\d.]+)$/s);
  const t = round((m ? +m[2] : 0) + f),
    g = m ? m[1] : v;
  return t ? `(${g}) + ${t}` : g;
}
