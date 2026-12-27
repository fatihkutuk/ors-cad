// Birleşim kenarı yuvarlatması: 40 farklı ölçüde iki çekirdek. Doğru = delik/parça sayısı değişmedi ve eklenen/çıkan hacim OCCT ile uyumlu.
const w = await (await import('manifold-3d')).default();
w.setup();
const { OcctKernel } = await import('occt-wasm'),
  O = await OcctKernel.init(),
  { createKernel } = await import('../../src/kernel/manifold.js');
const V = (x, y, z) => ({ x, y, z }),
  Y = { point: V(0, 0, 0), direction: V(0, 1, 0) },
  single = s => {
    const l = O.getSubShapes(s, 'solid');
    return l.length === 1 ? l[0] : s;
  };
const edge = (s, p) => {
  let wide = 1e9,
    r;
  for (const e of O.getSubShapes(s, 'edge')) {
    const q = O.curveParameters(e),
      a = q.first ?? q[0],
      b = q.last ?? q[1];
    for (let i = 0; i <= 48; i++) {
      const c = O.curvePointAtParam(e, a + ((b - a) * i) / 48),
        d = Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]);
      if (d < wide - 1e-9) {
        wide = d;
        r = e;
      }
    }
  }
  return [r, wide];
};
const erase = (d, z, extra = {}) => ({ type: 'cylinder', p: { d, z }, ...extra }),
  t0 = performance.now(),
  output = {},
  orn = [];
for (const kind of ['union', 'hole'])
  for (const D of [20, 30, 50])
    for (const ratio of [0.3, 0.5, 0.7, 0.85])
      for (const r of [1, 2, 3]) {
        if (performance.now() - t0 > 75000) {
          console.log('sure doldu');
          break;
        }
        const d = Math.round(D * ratio * 10) / 10,
          H = D * 1.6,
          L = D * 1.5,
          hole = kind === 'hole',
          p = [Math.sqrt((D / 2) ** 2 - (d / 2) ** 2), d / 2, H / 2],
          x0 = hole ? -L : 0,
          long = hole ? 2 * L : L;
        const c = [
            erase(D, H),
            erase(d, long, { rotation: [0, 90, 0], position: [x0, 0, H / 2], ...(hole ? { operation: 'hole' } : {}) }),
          ],
          K = createKernel(w),
          raw = K.build([{ id: 1, type: 'group', children: c }]).result[0].m,
          b = raw.boundingBox(),
          o = p.map((v, i) => (v - b.min[i]) / (b.max[i] - b.min[i]));
        const hv = raw.volume(),
          hg = raw.genus(),
          s = K.build([{ id: 1, type: 'group', children: c, features: [{ t: 'fillet', r, k: [o] }] }]).result[0];
        let dv, oh;
        try {
          const g = O.translate(O.rotate(O.makeCylinder(d / 2, long), Y, Math.PI / 2), x0, 0, H / 2),
            a = O.makeCylinder(D / 2, H),
            q = single(hole ? O.cut(a, g) : O.fuse(a, g)),
            f = O.fillet(q, [edge(q, p)[0]], r);
          if (!O.isValid(f)) throw Error('gecersiz');
          dv = O.getVolume(f) - O.getVolume(q);
        } catch (e) {
          oh = 'OCCT hata';
        }
        O.releaseAll();
        const mv = s.fail ? 0 : s.m.volume() - hv,
          straight =
            !s.fail && s.m.genus() === hg && s.m.decompose().length === 1 && (oh || Math.abs(mv / dv - 1) < 0.2),
          k = (s.fail ? 'M hata verdi' : straight ? 'M dogru' : 'M SESSIZ BOZUK') + ' / ' + (oh || 'O dogru');
        (output[kind] ??= {})[k] = (output[kind][k] || 0) + 1;
        if (!straight && orn.length < 14)
          orn.push(
            `${kind} D${D} d${d} r${r}: ${s.fail || `delik ${hg}->${s.m.genus()}, hacim farki ${mv.toFixed(1)} (kesin ${dv?.toFixed(1) ?? '?'})`}`,
          );
      }
console.log(output, Math.round((performance.now() - t0) / 1000) + ' sn');
console.log(orn.join('\n'));
