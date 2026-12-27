// Aynı işler iki çekirdekte: süre, hacim, üçgen, STEP. Bkz. OKU.md
let t0 = performance.now(); const w = await (await import('manifold-3d')).default(); w.setup(); const tM = performance.now() - t0;
t0 = performance.now(); const { OcctKernel } = await import('occt-wasm'); const O = await OcctKernel.init(); const tO = performance.now() - t0;
console.log('acilis ms  manifold', tM.toFixed(0), ' occt', tO.toFixed(0));
const { cekirdekKur } = await import('../../src/cekirdek.js');
const V = (x, y, z) => ({ x, y, z }), Z = { point: V(0, 0, 0), direction: V(0, 0, 1) };
const kutuO = (x, y, z, z0 = 0) => O.translate(O.makeBox(x, y, z), -x / 2, -y / 2, z0), silO = (d, h, x = 0, y = 0, z = 0) => O.translate(O.makeCylinder(d / 2, h), x, y, z);
const tekO = s => { const l = O.getSubShapes(s, 'solid'); return l.length === 1 ? l[0] : s; };
// noktaya en yakın kenar (örneklenmiş)
const kenarO = (s, p) => { let en = 1e9, r; for (const e of O.getSubShapes(s, 'edge')) { const q = O.curveParameters(e), a = q.first ?? q[0], b = q.last ?? q[1]; for (let i = 0; i <= 64; i++) { const c = O.curvePointAtParam(e, a + (b - a) * i / 64), d = Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]); if (d < en - 1e-9) { en = d; r = e; } } } return r; };
const kutu = (x, y, z, ek = {}) => ({ tur: 'kutu', p: { x, y, z, r: 0 }, ...ek }), sil = (d, z, ek = {}) => ({ tur: 'silindir', p: { d, z }, ...ek }), grup = (c, isl) => ({ tur: 'grup', cocuk: c, isl });
const yv = (r, ...k) => [{ t: 'yuvarla', r, k }], oran = (a, b, p) => p.map((v, i) => (v - a[i]) / (b[i] - a[i]));
const hepsi12 = [[.5,0,1],[1,.5,1],[.5,1,1],[0,.5,1],[.5,0,0],[1,.5,0],[.5,1,0],[0,.5,0],[0,0,.5],[1,0,.5],[1,1,.5],[0,1,.5]];
const D = { islem: 'delik' };
const levha = n => Array.from({ length: n * n }, (_, i) => [(i % n - (n - 1) / 2) * 9, (Math.floor(i / n) - (n - 1) / 2) * 9]);
const is = {
  'kutu, 12 kenar r3': [() => kutu(40, 30, 20, { isl: yv(3, ...hepsi12) }), () => { const b = kutuO(40, 30, 20); return O.fillet(b, O.getSubShapes(b, 'edge'), 3); }],
  'levha+silindir dip r3': [() => grup([kutu(40, 40, 5), sil(20, 20)], yv(3, oran([-20, -20, 0], [20, 20, 20], [10, 0, 5]))), () => { const b = tekO(O.fuse(kutuO(40, 40, 5), silO(20, 20))); return O.fillet(b, [kenarO(b, [0, -10, 5])], 3); }],
  'capraz silindir r2': [() => grup([sil(24, 40), sil(16, 30, { don: [0, 90, 0], kon: [0, 0, 20] })], yv(2, oran([-12, -12, 0], [30, 12, 40], [Math.sqrt(144 - 64), 8, 20]))), () => { const c = O.translate(O.rotate(O.makeCylinder(8, 30), { point: V(0, 0, 0), direction: V(0, 1, 0) }, Math.PI / 2), 0, 0, 20), b = tekO(O.fuse(silO(24, 40), c)); return O.fillet(b, [kenarO(b, [Math.sqrt(144 - 64), 8, 20])], 2); }],
  'delik agzi r2': [() => grup([kutu(40, 40, 10), sil(12, 30, { ...D, kon: [0, 0, -5] })], yv(2, oran([-20, -20, 0], [20, 20, 10], [6, 0, 10]))), () => { const b = tekO(O.cut(kutuO(40, 40, 10), silO(12, 30, 0, 0, -5))); return O.fillet(b, [kenarO(b, [0, -6, 10])], 2); }],
  'silindire capraz delik r1': [() => grup([sil(30, 40), sil(12, 60, { ...D, don: [0, 90, 0], kon: [-30, 0, 20] })], yv(1, oran([-15, -15, 0], [15, 15, 40], [Math.sqrt(225 - 36), 6, 20]))), () => { const c = O.translate(O.rotate(O.makeCylinder(6, 60), { point: V(0, 0, 0), direction: V(0, 1, 0) }, Math.PI / 2), -30, 0, 20), b = tekO(O.cut(silO(30, 40), c)); return O.fillet(b, [kenarO(b, [Math.sqrt(225 - 36), 6, 20])], 1); }],
  'sigmayan r (10luk kup r6)': [() => kutu(10, 10, 10, { isl: yv(6, ...hepsi12) }), () => { const b = kutuO(10, 10, 10); return O.fillet(b, O.getSubShapes(b, 'edge'), 6); }],
  'levha 100 delik': [() => grup([kutu(100, 100, 5), ...levha(10).map(([x, y]) => sil(5, 9, { ...D, kon: [x, y, -2] }))]), () => O.cutAll(kutuO(100, 100, 5), levha(10).map(([x, y]) => silO(5, 9, x, y, -2)))],
  'kabuk: silindir ustu acik et2': [() => sil(40, 30, { isl: [{ t: 'kabuk', et: 2, y: [[[.5, .5, 1], [0, 0, 1]]] }] }), () => { const c = silO(40, 30), ust = O.getSubShapes(c, 'face').find(f => (b => (b.zmin ?? b.min.z) > 29.9)(O.getBoundingBox(f))); return O.shell(c, [ust], 2, 1e-6); }],
  'kabuk: levha+silindir, kapali et1.5': [() => grup([kutu(40, 40, 8), sil(20, 25)], [{ t: 'kabuk', et: 1.5 }]), () => { const b = tekO(O.fuse(kutuO(40, 40, 8), silO(20, 25))); return O.cut(b, O.offset(b, -1.5, 1e-6)); }],
};
const orta = l => [...l].sort((a, b) => a - b)[l.length >> 1], TEKRAR = 5, son = [];
for (const [ad, [m, o]] of Object.entries(is)) {
  let mh, mv, mu, mg, oh, ov, ou, mt = [], ot = [], step;
  for (let i = 0; i < TEKRAR; i++) { const K = cekirdekKur(w); t0 = performance.now(); const r = K.kur([{ id: 1, ...m() }]).sonuc[0]; if (r.hata) mh = r.hata; else { K.ag(r.m); mt.push(performance.now() - t0); mv = r.m.volume(); mu = r.m.numTri(); mg = r.m.genus() + '/' + r.m.decompose().length; } if (r.hata) mt.push(performance.now() - t0); }
  for (let i = 0; i < TEKRAR; i++) { const k0 = performance.now(); try { const s = o(); const g = O.tessellate(s, { linearDeflection: .05, angularDeflection: .2 }); ot.push(performance.now() - k0); ov = O.getVolume(s); ou = g.triangleCount; if (!O.isValid(s)) oh = 'gecersiz'; if (i === 0) { const q = performance.now(), x = O.exportStep(s); const ge = O.importStep(x); step = [Math.round(performance.now() - q), Math.round(x.length / 1024), Math.abs(O.getVolume(ge) / ov - 1) < 1e-6]; } } catch (e) { oh = String(e.message ?? e).slice(0, 70); ot.push(performance.now() - k0); } O.releaseAll(); }
  son.push({ is: ad, 'M ms': +orta(mt).toFixed(1), 'O ms': +orta(ot).toFixed(1), 'M hacim': mh ?? +mv.toFixed(1), 'O hacim': oh ?? +ov.toFixed(1), 'fark %': mh || oh ? '-' : +((mv / ov - 1) * 100).toFixed(2), 'M ucgen': mu, 'O ucgen': ou, 'M g/p': mg, 'STEP ms/KB/ayni': step?.join('/') });
}
console.table(son);
