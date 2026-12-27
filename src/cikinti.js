// Desteksiz basılamayacak yerler. DOM'suz ve three.js'siz: hem uyarı hem testler kullanır.
// Aşağı bakan ve 45°'den yatık üçgenler, ortak kenarlarına göre bölgelere ayrılır. Üç tür bölge sayılmaz:
//  - ince şerit: ortalama genişliği INCE'den az (vida dişi gibi), bir önceki katmana tutunur
//  - küçük: KUCUK mm² altında
//  - kısa köprü: iki ucu duvara oturan, en çok KOPRU boyunda tavan ya da küçük yatay deliğin üst kemeri
const INCE = 1, KOPRU = 10, KUCUK = 12, YATIK = -.7072;

export function cikintilar({ v, u }) {
  const no = new Map(), kose = i => { const k = `${Math.round(v[i * 3] * 1e3)},${Math.round(v[i * 3 + 1] * 1e3)},${Math.round(v[i * 3 + 2] * 1e3)}`; let n = no.get(k); if (n == null) no.set(k, n = no.size); return n; };
  let z0 = Infinity; for (let i = 0; i < u.length; i++) z0 = Math.min(z0, v[u[i] * 3 + 2]);
  const N = u.length / 3, kn = new Uint32Array(u.length), nz = new Float32Array(N), al = new Float32Array(N), kenar = new Map(); if (!N) return [];
  const say = v.length / 3 + 1, anah = (a, b) => a < b ? a * say + b : b * say + a;
  for (let t = 0; t < N; t++) {
    const [a, b, c] = [0, 1, 2].map(j => u[t * 3 + j] * 3), x1 = v[b] - v[a], y1 = v[b + 1] - v[a + 1], z1 = v[b + 2] - v[a + 2], x2 = v[c] - v[a], y2 = v[c + 1] - v[a + 1], z2 = v[c + 2] - v[a + 2];
    const nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, n = x1 * y2 - y1 * x2, L = Math.hypot(nx, ny, n); nz[t] = L ? n / L : 0; al[t] = L / 2;
    for (let j = 0; j < 3; j++) kn[t * 3 + j] = kose(u[t * 3 + j]);
    for (let j = 0; j < 3; j++) { const k = anah(kn[t * 3 + j], kn[t * 3 + (j + 1) % 3]), l = kenar.get(k); if (l) l.push(t); else kenar.set(k, [t]); }
  }
  const sarkik = t => nz[t] < YATIK && Math.max(v[u[t * 3] * 3 + 2], v[u[t * 3 + 1] * 3 + 2], v[u[t * 3 + 2] * 3 + 2]) - z0 > .15, gor = new Uint8Array(N), cik = [];
  for (let s = 0; s < N; s++) {
    if (gor[s] || !sarkik(s)) continue;
    const l = [s], dis = []; gor[s] = 1; let alan = 0, iz = 0; const mn = [1 / 0, 1 / 0, 1 / 0], mx = [-1 / 0, -1 / 0, -1 / 0];
    for (let i = 0; i < l.length; i++) {
      const t = l[i]; alan += al[t]; iz -= al[t] * nz[t];
      for (let j = 0; j < 3; j++) {
        const a = u[t * 3 + j] * 3, b = u[t * 3 + (j + 1) % 3] * 3; for (let q = 0; q < 3; q++) { mn[q] = Math.min(mn[q], v[a + q]); mx[q] = Math.max(mx[q], v[a + q]); }
        let ic = false, alt = Infinity; for (const k of kenar.get(anah(kn[t * 3 + j], kn[t * 3 + (j + 1) % 3]))) { if (k === t) continue; if (sarkik(k)) { ic = true; if (!gor[k]) { gor[k] = 1; l.push(k); } } else for (let q = 0; q < 3; q++) alt = Math.min(alt, v[u[k * 3 + q] * 3 + 2]); }
        if (!ic) dis.push([v[a], v[a + 1], v[b], v[b + 1], alt < Math.min(v[a + 2], v[b + 2]) - .05]); // sonuncusu: komşu yüz aşağı iniyor, kenar oturuyor
      }
    }
    const cevre = dis.reduce((q, e) => q + Math.hypot(e[2] - e[0], e[3] - e[1]), 0); if (cevre && 2 * iz / cevre < INCE) continue;
    if (alan < KUCUK || kopru(dis)) continue;
    cik.push({ alan, kutu: { min: mn, max: mx }, ucgen: l });
  }
  return cik.sort((a, b) => b.alan - a.alan);
}

// Bir yönde uzanan bütün ipler duvarda başlayıp duvarda bitiyorsa köprüdür: boştaki kenarlar o yöne paralel olmalı.
function kopru(dis) {
  const bos = dis.filter(e => !e[4]).sort((a, b) => Math.hypot(b[2] - b[0], b[3] - b[1]) - Math.hypot(a[2] - a[0], a[3] - a[1])), acilar = bos.length ? [Math.atan2(bos[0][3] - bos[0][1], bos[0][2] - bos[0][0])] : Array.from({ length: 36 }, (_, i) => i * Math.PI / 36);
  return acilar.some(a => { const c = Math.cos(a), s = Math.sin(a); if (bos.reduce((q, e) => q + Math.abs((e[2] - e[0]) * s - (e[3] - e[1]) * c), 0) > .3) return false; const [n, x] = uzam(dis, c, s); return x - n <= KOPRU + .01; }) || Array.from({ length: 12 }, (_, i) => i * Math.PI / 12).some(a => { // 4 mm'ye kadar uçları eğri kesilmiş köprü de basılır, yeter ki iki ucu da otursun
    const c = Math.cos(a), s = Math.sin(a), [n, x] = uzam(dis, c, s), t = dis.filter(e => e[4]); if (x - n > 4 || !t.length) return false; const [tn, tx] = uzam(t, c, s); return tn - n < .4 && x - tx < .4; });
}
const uzam = (l, c, s) => { let n = Infinity, x = -Infinity; for (const e of l) for (const j of [0, 2]) { const q = e[j] * c + e[j + 1] * s; n = Math.min(n, q); x = Math.max(x, q); } return [n, x]; };

const cevirN = (v, n) => { // n yönünü aşağı (−Z) getiren en kısa dönüş
  const [x, y, z] = n, c = -z; if (c > .999999) return v; const r = new Float32Array(v.length); if (c < -.999999) { for (let i = 0; i < v.length; i += 3) { r[i] = v[i]; r[i + 1] = -v[i + 1]; r[i + 2] = -v[i + 2]; } return r; }
  const ax = -y, ay = x, k = 1 / (1 + c); for (let i = 0; i < v.length; i += 3) { const p = v[i], q = v[i + 1], w = v[i + 2], d = (ax * p + ay * q) * k; r[i] = p * c + ay * w + ax * d; r[i + 1] = q * c - ax * w + ay * d; r[i + 2] = w * c + ax * q - ay * p; } return r;
};
/** Parçanın en az çıkıntıyla basılacağı yön. adaylar: tablaya gelebilecek birim yüz yönleri. Sonuç: { n, once, sonra } ya da değmiyorsa null. */
export function enIyiDurus({ v, u }, adaylar) {
  const puan = n => { const w = cevirN(v, n), c = cikintilar({ v: w, u }).reduce((q, x) => q + x.alan, 0); let z0 = Infinity, z1 = -Infinity, taban = 0; for (let i = 0; i < u.length; i++) { const z = w[u[i] * 3 + 2]; z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    for (let i = 0; i < u.length; i += 3) { const [a, b, d] = [u[i] * 3, u[i + 1] * 3, u[i + 2] * 3]; if (Math.max(w[a + 2], w[b + 2], w[d + 2]) - z0 < .02) taban += Math.abs((w[b] - w[a]) * (w[d + 1] - w[a + 1]) - (w[d] - w[a]) * (w[b + 1] - w[a + 1])) / 2; }
    return { n, c, p: c + (z1 - z0) * .5 + (taban < 20 ? 1e4 : 0) }; };
  const ilk = puan([0, 0, -1]); let iyi = ilk; for (const n of adaylar) { const q = puan(n); if (q.p < iyi.p - 1e-3) iyi = q; }
  return ilk.p >= 1e4 && iyi.p < 1e4 || iyi.c < ilk.c - Math.max(10, ilk.c * .1) ? { n: iyi.n, once: ilk.c, sonra: iyi.c } : null;
}
/** Dışbükey zarfın yüz yönleri, büyükten küçüğe: parça yalnız bunların üstünde durabilir. */
export function durusAday({ v, u }, en = 18) {
  const m = new Map(); for (let i = 0; i < u.length; i += 3) { const [a, b, c] = [u[i] * 3, u[i + 1] * 3, u[i + 2] * 3], x1 = v[b] - v[a], y1 = v[b + 1] - v[a + 1], z1 = v[b + 2] - v[a + 2], x2 = v[c] - v[a], y2 = v[c + 1] - v[a + 1], z2 = v[c + 2] - v[a + 2], n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2], L = Math.hypot(...n); if (L < 1e-9) continue; const k = n.map(q => Math.round(q / L * 200)).join(), e = m.get(k); if (e) e.a += L; else m.set(k, { n: n.map(q => q / L), a: L }); }
  return [...m.values()].sort((a, b) => b.a - a.a).slice(0, en).map(e => e.n);
}
