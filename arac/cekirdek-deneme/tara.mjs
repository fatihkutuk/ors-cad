// Birleşim kenarı yuvarlatması: 40 farklı ölçüde iki çekirdek. Doğru = delik/parça sayısı değişmedi ve eklenen/çıkan hacim OCCT ile uyumlu.
const w = await (await import('manifold-3d')).default(); w.setup(); const { OcctKernel } = await import('occt-wasm'), O = await OcctKernel.init(), { cekirdekKur } = await import('../../src/cekirdek.js');
const V = (x, y, z) => ({ x, y, z }), Y = { point: V(0, 0, 0), direction: V(0, 1, 0) }, tek = s => { const l = O.getSubShapes(s, 'solid'); return l.length === 1 ? l[0] : s; };
const kenar = (s, p) => { let en = 1e9, r; for (const e of O.getSubShapes(s, 'edge')) { const q = O.curveParameters(e), a = q.first ?? q[0], b = q.last ?? q[1]; for (let i = 0; i <= 48; i++) { const c = O.curvePointAtParam(e, a + (b - a) * i / 48), d = Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]); if (d < en - 1e-9) { en = d; r = e; } } } return [r, en]; };
const sil = (d, z, ek = {}) => ({ tur: 'silindir', p: { d, z }, ...ek }), t0 = performance.now(), cikti = {}, orn = [];
for (const tip of ['birlesim', 'delik']) for (const D of [20, 30, 50]) for (const oran of [.3, .5, .7, .85]) for (const r of [1, 2, 3]) {
  if (performance.now() - t0 > 75000) { console.log('sure doldu'); break; }
  const d = Math.round(D * oran * 10) / 10, H = D * 1.6, L = D * 1.5, delik = tip === 'delik', p = [Math.sqrt((D / 2) ** 2 - (d / 2) ** 2), d / 2, H / 2], x0 = delik ? -L : 0, uz = delik ? 2 * L : L;
  const c = [sil(D, H), sil(d, uz, { don: [0, 90, 0], kon: [x0, 0, H / 2], ...(delik ? { islem: 'delik' } : {}) })], K = cekirdekKur(w), ham = K.kur([{ id: 1, tur: 'grup', cocuk: c }]).sonuc[0].m, b = ham.boundingBox(), o = p.map((v, i) => (v - b.min[i]) / (b.max[i] - b.min[i]));
  const hv = ham.volume(), hg = ham.genus(), s = K.kur([{ id: 1, tur: 'grup', cocuk: c, isl: [{ t: 'yuvarla', r, k: [o] }] }]).sonuc[0];
  let dv, oh; try { const g = O.translate(O.rotate(O.makeCylinder(d / 2, uz), Y, Math.PI / 2), x0, 0, H / 2), a = O.makeCylinder(D / 2, H), q = tek(delik ? O.cut(a, g) : O.fuse(a, g)), f = O.fillet(q, [kenar(q, p)[0]], r); if (!O.isValid(f)) throw Error('gecersiz'); dv = O.getVolume(f) - O.getVolume(q); } catch (e) { oh = 'OCCT hata'; } O.releaseAll();
  const mv = s.hata ? 0 : s.m.volume() - hv, dogru = !s.hata && s.m.genus() === hg && s.m.decompose().length === 1 && (oh || Math.abs(mv / dv - 1) < .2), k = (s.hata ? 'M hata verdi' : dogru ? 'M dogru' : 'M SESSIZ BOZUK') + ' / ' + (oh || 'O dogru'); (cikti[tip] ??= {})[k] = (cikti[tip][k] || 0) + 1;
  if (!dogru && orn.length < 14) orn.push(`${tip} D${D} d${d} r${r}: ${s.hata || `delik ${hg}->${s.m.genus()}, hacim farki ${mv.toFixed(1)} (kesin ${dv?.toFixed(1) ?? '?'})`}`);
}
console.log(cikti, Math.round((performance.now() - t0) / 1000) + ' sn'); console.log(orn.join('\n'));
