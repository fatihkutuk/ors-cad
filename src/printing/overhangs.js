// Desteksiz basılamayacak yerler. DOM'suz ve three.js'siz: hem uyarı hem testler kullanır.
// Aşağı bakan ve 45°'den yatık üçgenler, ortak kenarlarına göre bölgelere ayrılır. Üç tür bölge sayılmaz:
//  - ince şerit: ortalama genişliği INCE'den az (vida dişi gibi), bir önceki katmana tutunur
//  - küçük: KUCUK mm² altında
//  - kısa köprü: iki ucu duvara oturan, en çok KOPRU boyunda tavan ya da küçük yatay deliğin üst kemeri
const THIN = 1,
  BRIDGE = 10,
  SMALL = 12,
  LYING = -0.7072;

export function overhangs({ v, u }) {
  const no = new Map(),
    cornerRadius = i => {
      const k = `${Math.round(v[i * 3] * 1e3)},${Math.round(v[i * 3 + 1] * 1e3)},${Math.round(v[i * 3 + 2] * 1e3)}`;
      let n = no.get(k);
      if (n == null) no.set(k, (n = no.size));
      return n;
    };
  let z0 = Infinity;
  for (let i = 0; i < u.length; i++) z0 = Math.min(z0, v[u[i] * 3 + 2]);
  const N = u.length / 3,
    kn = new Uint32Array(u.length),
    nz = new Float32Array(N),
    take = new Float32Array(N),
    edge = new Map();
  if (!N) return [];
  const tally = v.length / 3 + 1,
    mainKey = (a, b) => (a < b ? a * tally + b : b * tally + a);
  for (let t = 0; t < N; t++) {
    const [a, b, c] = [0, 1, 2].map(j => u[t * 3 + j] * 3),
      x1 = v[b] - v[a],
      y1 = v[b + 1] - v[a + 1],
      z1 = v[b + 2] - v[a + 2],
      x2 = v[c] - v[a],
      y2 = v[c + 1] - v[a + 1],
      z2 = v[c + 2] - v[a + 2];
    const nx = y1 * z2 - z1 * y2,
      ny = z1 * x2 - x1 * z2,
      n = x1 * y2 - y1 * x2,
      L = Math.hypot(nx, ny, n);
    nz[t] = L ? n / L : 0;
    take[t] = L / 2;
    for (let j = 0; j < 3; j++) kn[t * 3 + j] = cornerRadius(u[t * 3 + j]);
    for (let j = 0; j < 3; j++) {
      const k = mainKey(kn[t * 3 + j], kn[t * 3 + ((j + 1) % 3)]),
        l = edge.get(k);
      if (l) l.push(t);
      else edge.set(k, [t]);
    }
  }
  const hanging = t =>
      nz[t] < LYING && Math.max(v[u[t * 3] * 3 + 2], v[u[t * 3 + 1] * 3 + 2], v[u[t * 3 + 2] * 3 + 2]) - z0 > 0.15,
    seen = new Uint8Array(N),
    subtract3 = [];
  for (let s = 0; s < N; s++) {
    if (seen[s] || !hanging(s)) continue;
    const l = [s],
      outer = [];
    seen[s] = 1;
    let field = 0,
      trace = 0;
    const mn = [1 / 0, 1 / 0, 1 / 0],
      mx = [-1 / 0, -1 / 0, -1 / 0];
    for (let i = 0; i < l.length; i++) {
      const t = l[i];
      field += take[t];
      trace -= take[t] * nz[t];
      for (let j = 0; j < 3; j++) {
        const a = u[t * 3 + j] * 3,
          b = u[t * 3 + ((j + 1) % 3)] * 3;
        for (let q = 0; q < 3; q++) {
          mn[q] = Math.min(mn[q], v[a + q]);
          mx[q] = Math.max(mx[q], v[a + q]);
        }
        let inner = false,
          bottom = Infinity;
        for (const k of edge.get(mainKey(kn[t * 3 + j], kn[t * 3 + ((j + 1) % 3)]))) {
          if (k === t) continue;
          if (hanging(k)) {
            inner = true;
            if (!seen[k]) {
              seen[k] = 1;
              l.push(k);
            }
          } else for (let q = 0; q < 3; q++) bottom = Math.min(bottom, v[u[k * 3 + q] * 3 + 2]);
        }
        if (!inner) outer.push([v[a], v[a + 1], v[b], v[b + 1], bottom < Math.min(v[a + 2], v[b + 2]) - 0.05]); // sonuncusu: komşu yüz aşağı iniyor, kenar oturuyor
      }
    }
    const around = outer.reduce((q, e) => q + Math.hypot(e[2] - e[0], e[3] - e[1]), 0);
    if (around && (2 * trace) / around < THIN) continue;
    if (field < SMALL || bridge(outer)) continue;
    subtract3.push({ fields: field, box: { min: mn, max: mx }, triangle: l });
  }
  return subtract3.sort((a, b) => b.fields - a.fields);
}

// Bir yönde uzanan bütün ipler duvarda başlayıp duvarda bitiyorsa köprüdür: boştaki kenarlar o yöne paralel olmalı.
function bridge(outer) {
  const empty = outer
      .filter(e => !e[4])
      .sort((a, b) => Math.hypot(b[2] - b[0], b[3] - b[1]) - Math.hypot(a[2] - a[0], a[3] - a[1])),
    angles = empty.length
      ? [Math.atan2(empty[0][3] - empty[0][1], empty[0][2] - empty[0][0])]
      : Array.from({ length: 36 }, (_, i) => (i * Math.PI) / 36);
  return (
    angles.some(a => {
      const c = Math.cos(a),
        s = Math.sin(a);
      if (empty.reduce((q, e) => q + Math.abs((e[2] - e[0]) * s - (e[3] - e[1]) * c), 0) > 0.3) return false;
      const [n, x] = extension(outer, c, s);
      return x - n <= BRIDGE + 0.01;
    }) ||
    Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 12).some(a => {
      // 4 mm'ye kadar uçları eğri kesilmiş köprü de basılır, yeter ki iki ucu da otursun
      const c = Math.cos(a),
        s = Math.sin(a),
        [n, x] = extension(outer, c, s),
        t = outer.filter(e => e[4]);
      if (x - n > 4 || !t.length) return false;
      const [tn, tx] = extension(t, c, s);
      return tn - n < 0.4 && x - tx < 0.4;
    })
  );
}
const extension = (l, c, s) => {
  let n = Infinity,
    x = -Infinity;
  for (const e of l)
    for (const j of [0, 2]) {
      const q = e[j] * c + e[j + 1] * s;
      n = Math.min(n, q);
      x = Math.max(x, q);
    }
  return [n, x];
};

const rotateNormal = (v, n) => {
  // n yönünü aşağı (−Z) getiren en kısa dönüş
  const [x, y, z] = n,
    c = -z;
  if (c > 0.999999) return v;
  const r = new Float32Array(v.length);
  if (c < -0.999999) {
    for (let i = 0; i < v.length; i += 3) {
      r[i] = v[i];
      r[i + 1] = -v[i + 1];
      r[i + 2] = -v[i + 2];
    }
    return r;
  }
  const ax = -y,
    leg = x,
    k = 1 / (1 + c);
  for (let i = 0; i < v.length; i += 3) {
    const p = v[i],
      q = v[i + 1],
      w = v[i + 2],
      d = (ax * p + leg * q) * k;
    r[i] = p * c + leg * w + ax * d;
    r[i + 1] = q * c - ax * w + leg * d;
    r[i + 2] = w * c + ax * q - leg * p;
  }
  return r;
};
/** Parçanın en az çıkıntıyla basılacağı yön. adaylar: tablaya gelebilecek birim yüz yönleri. Sonuç: { n, once, sonra } ya da değmiyorsa null. */
export function bestPose({ v, u }, candidateList) {
  const score = n => {
    const w = rotateNormal(v, n),
      c = overhangs({ v: w, u }).reduce((q, x) => q + x.fields, 0);
    let z0 = Infinity,
      z1 = -Infinity,
      base = 0;
    for (let i = 0; i < u.length; i++) {
      const z = w[u[i] * 3 + 2];
      z0 = Math.min(z0, z);
      z1 = Math.max(z1, z);
    }
    for (let i = 0; i < u.length; i += 3) {
      const [a, b, d] = [u[i] * 3, u[i + 1] * 3, u[i + 2] * 3];
      if (Math.max(w[a + 2], w[b + 2], w[d + 2]) - z0 < 0.02)
        base += Math.abs((w[b] - w[a]) * (w[d + 1] - w[a + 1]) - (w[d] - w[a]) * (w[b + 1] - w[a + 1])) / 2;
    }
    return { n, c, p: c + (z1 - z0) * 0.5 + (base < 20 ? 1e4 : 0) };
  };
  const first = score([0, 0, -1]);
  let good = first;
  for (const n of candidateList) {
    const q = score(n);
    if (q.p < good.p - 1e-3) good = q;
  }
  return (first.p >= 1e4 && good.p < 1e4) || good.c < first.c - Math.max(10, first.c * 0.1)
    ? { n: good.n, once: first.c, after: good.c }
    : null;
}
/** Dışbükey zarfın yüz yönleri, büyükten küçüğe: parça yalnız bunların üstünde durabilir. */
export function poseCandidates({ v, u }, wide = 18) {
  const m = new Map();
  for (let i = 0; i < u.length; i += 3) {
    const [a, b, c] = [u[i] * 3, u[i + 1] * 3, u[i + 2] * 3],
      x1 = v[b] - v[a],
      y1 = v[b + 1] - v[a + 1],
      z1 = v[b + 2] - v[a + 2],
      x2 = v[c] - v[a],
      y2 = v[c + 1] - v[a + 1],
      z2 = v[c + 2] - v[a + 2],
      n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2],
      L = Math.hypot(...n);
    if (L < 1e-9) continue;
    const k = n.map(q => Math.round((q / L) * 200)).join(),
      e = m.get(k);
    if (e) e.a += L;
    else m.set(k, { n: n.map(q => q / L), a: L });
  }
  return [...m.values()]
    .sort((a, b) => b.a - a.a)
    .slice(0, wide)
    .map(e => e.n);
}
