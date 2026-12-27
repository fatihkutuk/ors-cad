// Bir parçayı istenen dış ölçüye getirir. Önce parçanın kendi ölçüsünü değiştirir (vida dişi, et kalınlığı bozulmaz);
// karşılığı yoksa ve parça buna uygunsa o eksende ölçekler.
import { hesapla } from './ifade.js';
import { aciToQ, cevir } from './agac.js';
import { PARCALAR } from './kitaplik/index.js';
const yuv = (v, n = 1000) => Math.round(v * n) / n || 0, metinMi = v => typeof v === 'string' && !/^-?\d+([.,]\d+)?$/.test(v.trim());
const SERBEST = new Set(['grup', 'eskiz', 'ag', 'cizim']);
export function eksenDurumu(d, i) { // 'olcu' | 'olcek' | null
  if (!d.mat && d.tur === 'eskiz' && i === 2 && [undefined, 'uzat', 'gecis'].includes(d.p?.mod)) return 'olcu'; if (!d.mat && d.tur === 'cizim' && i === 2) return 'olcu';
  const P = PARCALAR[d.tur]; if (SERBEST.has(d.tur) || d.mat) return 'olcek'; if (P?.boy?.[i]) return 'olcu'; return P?.esnek ? 'olcek' : null;
}
export function boyutla(K, degListe, deg, d0, hedef, capa = [0, 0, -1]) {
  let d = structuredClone(d0); const P = PARCALAR[d.tur], ilk = K.tek(d0, degListe).yk, boy = y => [0, 1, 2].map(i => y.max[i] - y.min[i]);
  const ol = () => Array.isArray(d.olcek) ? d.olcek.map(v => hesapla(v ?? 1, deg)) : Array(3).fill(hesapla(d.olcek ?? 1, deg));
  let yk = ilk; const yapilan = new Set();
  for (const i of [0, 1, 2]) {
    const T = hedef[i]; if (T == null) continue; if (!(T > 0)) throw new Error('Ölçü sıfırdan büyük olmalı');
    const ad = d.mat ? null : d.tur === 'eskiz' || d.tur === 'cizim' ? (i === 2 && eksenDurumu(d, 2) === 'olcu' ? 'h' : null) : P?.boy?.[i]; let oldu = false;
    if (ad && yapilan.has(ad)) continue;
    if (ad) {
      yapilan.add(ad); const v0 = d.p?.[ad] ?? P?.alan[ad].v ?? (d.tur === 'cizim' ? 3 : 10); if (metinMi(v0)) throw new Error(`Bu ölçü "${v0}" formülüne bağlı. Değeri formülden değiştir`);
      const b0 = hesapla(v0, deg), k = ol()[i]; let v = b0, eg = k, vo = null, So = 0;
      for (let n = 0; n < 6; n++) { const S = boy(yk)[i]; if (Math.abs(S - T) < .004) { oldu = true; break; } if (vo !== null && Math.abs(v - vo) > 1e-6 && Math.abs(S - So) > 1e-6) eg = (S - So) / (v - vo); vo = v; So = S; v = yuv(v + (T - S) / eg, 1000); const y = { ...d, p: { ...d.p, [ad]: v } }; yk = K.tek(y, degListe).yk; d = y; }
      if (!oldu && Math.abs(boy(yk)[i] - T) < .06) oldu = true;
      if (!oldu) { if (!P?.esnek && !SERBEST.has(d.tur)) continue; d.p = { ...d.p, [ad]: v0 }; yk = K.tek(d, degListe).yk; }
    }
    if (!oldu) {
      if (!P?.esnek && !SERBEST.has(d.tur) && !d.mat) throw new Error('Bu parçanın o ölçüsü sağdaki alanlardan değişir'); const o0 = ol(); let q = o0[i], eg = boy(yk)[i] / q, qo = null, So = 0; if (metinMi(Array.isArray(d.olcek) ? d.olcek[i] : d.olcek)) throw new Error('Ölçek bir formüle bağlı. Değeri formülden değiştir');
      for (let n = 0; n < 8; n++) { const S = boy(yk)[i]; if (Math.abs(S - T) < .004) { oldu = true; break; } if (qo !== null && Math.abs(q - qo) > 1e-9 && Math.abs(S - So) > 1e-9) eg = (S - So) / (q - qo); qo = q; So = S; q = yuv(q + (T - S) / eg, 1e6); if (!(q > 0)) break; const o = [...o0]; o[i] = q; d = { ...d, olcek: o.every(v => v === o[0]) ? o[0] : o }; yk = K.tek(d, degListe).yk; }
      if (!oldu && Math.abs(boy(yk)[i] - T) > .06) throw new Error('Parça bu ölçüye getirilemiyor');
    }
  }
  // Dayanak: -1 alt kenar, +1 üst kenar, 0 orta yerinde kalsın
  const uc = (y, i) => capa[i] < 0 ? y.min[i] : capa[i] > 0 ? y.max[i] : (y.min[i] + y.max[i]) / 2, kay = [0, 1, 2].map(i => uc(ilk, i) - uc(yk, i));
  const q = aciToQ([0, 1, 2].map(i => hesapla(d.don?.[i] ?? 0, deg))), w = cevir(q, kay); d.kon = [0, 1, 2].map(i => tasiDeger(d.kon?.[i] ?? 0, w[i])); return d;
}
// Konum formülse formülü koruyup farkı ekler
export function tasiDeger(v, f) { f = yuv(f); if (!f) return v; if (typeof v === 'number') return yuv(v + f); if (!metinMi(v)) return yuv(parseFloat(v.replace(',', '.')) + f); const m = v.match(/^\((.*)\) \+ (-?[\d.]+)$/s); const t = yuv((m ? +m[2] : 0) + f), g = m ? m[1] : v; return t ? `(${g}) + ${t}` : g; }
