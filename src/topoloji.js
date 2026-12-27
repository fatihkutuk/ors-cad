// Üçgen ağından kenar zincirleri ve düz yüzler çıkarır. Kenar ve yüz işlemleri bunun üstünde çalışır.
const cik = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], boy = a => Math.hypot(...a), bir = a => { const l = boy(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export { cik as v3cik, nok as v3nok, vek as v3vek, bir as v3bir, boy as v3boy };
const KESKIN = Math.cos(24 * Math.PI / 180);
export function topoloji({ v, u }) {
  // aynı yerdeki noktaları tekle
  const es = new Map(), P = [], no = new Uint32Array(v.length / 3); for (let i = 0; i < no.length; i++) { const k = `${Math.round(v[i * 3] * 2e3)},${Math.round(v[i * 3 + 1] * 2e3)},${Math.round(v[i * 3 + 2] * 2e3)}`; let n = es.get(k); if (n === undefined) { n = P.length; es.set(k, n); P.push([v[i * 3], v[i * 3 + 1], v[i * 3 + 2]]); } no[i] = n; }
  const U = [], N = [], yari = new Map(), anah = (a, b) => a * P.length + b;
  for (let i = 0; i < u.length; i += 3) { const a = no[u[i]], b = no[u[i + 1]], c = no[u[i + 2]]; if (a === b || b === c || a === c) continue; const n = vek(cik(P[b], P[a]), cik(P[c], P[a])); if (boy(n) < 1e-9) continue; const t = U.length; U.push([a, b, c]); N.push(bir(n)); for (const [x, y] of [[a, b], [b, c], [c, a]]) yari.set(anah(x, y), t); }
  const kenar = [], uc = new Map(); for (const [k, t] of yari) { const a = Math.floor(k / P.length), b = k % P.length, s = yari.get(anah(b, a)); if (a > b || s === undefined || nok(N[t], N[s]) > KESKIN) continue; const i = kenar.length; kenar.push({ a, b, n1: N[t], n2: N[s] }); for (const q of [a, b]) (uc.get(q) || uc.set(q, []).get(q)).push(i); }
  // zincir: yönü yumuşak değişen komşu kenarlar tek kenar sayılır (daire, yuvarlak köşe)
  const zincirNo = new Int32Array(kenar.length).fill(-1), zincir = [];
  const yon = (e, bas) => bir(cik(P[bas === e.a ? e.b : e.a], P[bas]));
  for (let i = 0; i < kenar.length; i++) { if (zincirNo[i] >= 0) continue; const z = [], k = zincir.length; zincirNo[i] = k; const yuru = (e0, q) => { const l = []; let e = e0, p = q; for (;;) { const d = yon(kenar[e], p).map(x => -x), ad = uc.get(p).filter(j => j !== e && zincirNo[j] < 0 && nok(d, yon(kenar[j], p)) > .8); if (ad.length !== 1 || uc.get(p).filter(j => j !== e && nok(d, yon(kenar[j], p)) > .8).length !== 1) break; e = ad[0]; zincirNo[e] = k; const o = kenar[e].a === p ? kenar[e].b : kenar[e].a; l.push([p, o, e]); p = o; } return l; };
    const ileri = yuru(i, kenar[i].b), geri = yuru(i, kenar[i].a).reverse().map(([p, o, e]) => [o, p, e]); z.push(...geri, [kenar[i].a, kenar[i].b, i], ...ileri); zincir.push({ nokta: [z[0][0], ...z.map(q => q[1])], parca: z.map(([a, , e]) => kenar[e].a === a ? [kenar[e].n1, kenar[e].n2] : [kenar[e].n2, kenar[e].n1]), kapali: z.length > 2 && z[0][0] === z.at(-1)[1] }); }
  return { P, U, N, kenar, zincir, yari, anah };
}
export function enYakinZincir(T, p) { let en = 1e9, s = -1; T.zincir.forEach((z, i) => { for (let j = 1; j < z.nokta.length; j++) { const a = T.P[z.nokta[j - 1]], b = T.P[z.nokta[j]], d = cik(b, a), t = Math.max(0, Math.min(1, nok(cik(p, a), d) / (nok(d, d) || 1))), q = boy(cik(p, [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t])); if (q < en - 1e-7) { en = q; s = i; } } }); return s < 0 ? null : { z: T.zincir[s], i: s, uzak: en }; }
// p noktasına en yakın, n yönüne bakan düz yüz
export function yuzBul(T, p, n) {
  let en = 1e9, s = -1; T.U.forEach(([a, b, c], i) => { if (nok(T.N[i], n) < .995) return; const A = T.P[a], B = T.P[b], C = T.P[c]; const q = ucgenUzak(p, A, B, C, T.N[i]); if (q < en) { en = q; s = i; } }); if (s < 0) return null;
  const N0 = T.N[s], d0 = nok(N0, T.P[T.U[s][0]]), ic = new Set([s]), k = [s]; while (k.length) { const t = k.pop(), [a, b, c] = T.U[t]; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const o = T.yari.get(T.anah(y, x)); if (o === undefined || ic.has(o) || nok(T.N[o], N0) < .9998 || Math.abs(nok(N0, T.P[T.U[o][0]]) - d0) > .02) continue; ic.add(o); k.push(o); } }
  const son = new Map(); for (const t of ic) { const [a, b, c] = T.U[t]; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const o = T.yari.get(T.anah(y, x)); if (o === undefined || !ic.has(o)) (son.get(x) || son.set(x, []).get(x)).push(y); } }
  const halka = []; for (const [b] of son) { while (son.get(b)?.length) { const h = [b]; let q = son.get(b).pop(), sinir = 1e5; while (q !== b && sinir--) { h.push(q); const l = son.get(q); if (!l?.length) break; q = l.pop(); } if (h.length > 2) halka.push(h.map(i => T.P[i])); } }
  return { n: N0, halka, ucgen: [...ic], uzak: en };
}
function ucgenUzak(p, a, b, c, n) { const h = nok(cik(p, a), n), q = [p[0] - n[0] * h, p[1] - n[1] * h, p[2] - n[2] * h]; let ic = true, en = 1e9; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const d = cik(y, x); if (nok(vek(d, cik(q, x)), n) < 0) ic = false; const t = Math.max(0, Math.min(1, nok(cik(p, x), d) / (nok(d, d) || 1))); en = Math.min(en, boy(cik(p, [x[0] + d[0] * t, x[1] + d[1] * t, x[2] + d[2] * t]))); } return ic ? Math.abs(h) : en; }
export function duzlemEksen(n) { const x = bir(Math.abs(n[2]) > .9 ? vek([0, 1, 0], n) : vek([0, 0, 1], n)); return { x, y: vek(n, x) }; }
