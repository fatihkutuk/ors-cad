// Model ağacını (düğümleri) Manifold katılarına çevirir. Değişmeyen düğümler önbellekten gelir.
import { evaluate, solveVariables } from '../core/expressions.js';
import { seg, roundedRect } from '../parts/primitives.js';
import { cornered } from '../parts/cornered.js';
import { PARTS } from '../parts/index.js';
import { pathPoint, regularPoint } from '../sketch/path.js';
import { applyOperation } from './operations.js';
import { makeLoft, makeSweep } from './loft.js';
import { textPolygons, signedArea } from '../io/fonts.js';

export function createKernel(wasm) {
  const M = wasm.Manifold,
    C = wasm.CrossSection,
    applyFeature = wasm.applyOperation ?? applyOperation, // the exact kernel brings its own
    cache = new Map(),
    meshes = new Map(); // aglar: içe aktarılan modeller, belge yalnız numarasını tutar
  let type = 0,
    counter = 0;

  function createScope() {
    const l = new Set();
    const trash = x => {
      if (x && typeof x.delete === 'function') l.add(x);
      return x;
    };
    return {
      trash,
      clearOut(except) {
        for (const x of l) if (x !== except) x.delete();
        l.clear();
      },
    };
  }

  function solve(fields, input, vars) {
    const o = {};
    for (const [name, a] of Object.entries(fields)) {
      const v = input?.[name] ?? a.v;
      if (typeof a.v === 'boolean') o[name] = !!v;
      else if (a.caption) {
        o[name] = String(v).slice(0, 200);
        if (!o[name].trim()) throw new Error(`${a.e} boş olamaz`);
      } else if (a.options) {
        const l = a.options.map(q => String(Array.isArray(q) ? q[0] : q));
        if (!l.includes(String(v))) throw new Error(`${a.e}: listede yok (${v})`);
        o[name] = /^\d+(\.\d+)?$/.test(String(v)) ? +v : String(v);
      } else {
        try {
          o[name] = evaluate(v, vars);
        } catch (e) {
          throw new Error(`${a.e}: ${e.message}`);
        }
        if (a.min !== undefined && o[name] < a.min) throw new Error(`${a.e} en az ${a.min} olmalı`);
      }
    }
    return o;
  }

  // Tek-çift kuralı: iç içe kapalı çizgilerin içteki boşluk olur, çizim yönü önemsizdir.
  function evenOdd(k, l) {
    let s;
    for (const p of l) {
      const c = k.trash(new C([signedArea(p) < 0 ? [...p].reverse() : p]));
      s = s ? k.trash(k.trash(s.subtract(c)).add(k.trash(c.subtract(s)))) : c;
    }
    return s;
  }
  // Tek eskiz şeklinin dolu kesiti; açık ya da ölçüsüz şekil için boş döner
  function shapeSection(k, s, vars) {
    const ringCircle = (m, r) => k.trash(k.trash(C.circle(r, seg(r))).translate([m[0], m[1]]));
    let c;
    if (s.isOpen) return null;
    if (s.type === 'circle') {
      const r = evaluate(s.r, vars);
      if (!(r > 0)) throw new Error('Daire yarıçapı sıfırdan büyük olmalı');
      c = ringCircle(s.m, r);
    } else if (s.type === 'rect') {
      const [a, b] = [s.a, s.b],
        w = Math.abs(a[0] - b[0]),
        h = Math.abs(a[1] - b[1]);
      if (!w || !h) return null;
      c = k.trash(roundedRect(k, w, h, s.yr || 0).translate([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]));
    } else if (s.type === 'slot') c = k.trash(C.hull([ringCircle(s.a, s.r), ringCircle(s.b, s.r)]));
    else if (s.type === 'regular') c = cornered(k, evenOdd(k, [regularPoint(s)]));
    else {
      const n = pathPoint(s.n);
      if (n.length < 3) return null;
      c = evenOdd(k, [n]);
      if (s.n.every(point => !point[2])) c = cornered(k, c); // drawn with straight lines only
    }
    return c;
  }
  function sketchSection(k, d, vars) {
    const extra = d.sketch;
    if (!extra?.shapes?.length) throw new Error('Eskiz boş');
    const add = [],
      takeOut = [];
    for (const s of extra.shapes) {
      const c = shapeSection(k, s, vars);
      if (c) (s.hole ? takeOut : add).push(c);
    }
    if (!add.length)
      throw new Error(
        extra.shapes.some(s => s.isOpen)
          ? 'Açık çizgi katı olmaz. İşlemi "Boru" yap ya da çizgiyi kapat'
          : 'Eskizde kapalı şekil yok',
      );
    let c = k.trash(C.union(add));
    if (takeOut.length) c = k.trash(c.subtract(k.trash(C.union(takeOut))));
    const r = evaluate(d.p?.round ?? 0, vars);
    if (r > 0)
      c = k.trash(
        k
          .trash(k.trash(k.trash(c.offset(-r, 'Round', 2, seg(r))).offset(2 * r, 'Round', 2, seg(r))))
          .offset(-r, 'Round', 2, seg(r)),
      );
    if (c.isEmpty()) throw new Error('Yuvarlatma şekli yok etti, yarıçapı küçült');
    return c;
  }

  // Çizginin izinden giden yuvarlak çubuk ya da boru
  function pipe(k, d, vars) {
    const p = d.p,
      D = evaluate(p.diameter ?? 6, vars),
      e = evaluate(p.inner ?? 0, vars);
    if (!(D > 0)) throw new Error('Çap sıfırdan büyük olmalı');
    if (e < 0 || e >= D) throw new Error('İç çap dış çaptan küçük olmalı');
    const trace = (r, lengthen) => {
      const l = [];
      for (const s of d.sketch?.shapes || []) {
        if (s.type !== 'polygon') continue;
        let n = pathPoint(s.n, s.isOpen);
        if (!s.isOpen) n = [...n, n[0]];
        if (lengthen && s.isOpen) {
          const u = (a, b) => {
            const L = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
            return [a[0] + ((a[0] - b[0]) / L) * r * 3, a[1] + ((a[1] - b[1]) / L) * r * 3];
          };
          n = [u(n[0], n[1]), ...n, u(n.at(-1), n.at(-2))];
        }
        const t = k.trash(M.sphere(r, 28)),
          q = n.map(o => k.trash(t.translate([o[0], o[1], D / 2])));
        if (q.length > 600) throw new Error('Çizgi çok uzun ya da çok kıvrımlı');
        for (let i = 1; i < q.length; i++) l.push(k.trash(M.hull([q[i - 1], q[i]])));
      }
      if (!l.length) throw new Error('Boru için "Çizgi" ile bir yol çiz');
      return k.trash(M.union(l));
    };
    const g = trace(D / 2);
    return e > 0 ? k.trash(g.subtract(trace(e / 2, true))) : g;
  }
  const singleRing = c => {
    const l = c.toPolygons();
    if (l.length !== 1) throw new Error('Kesit tek parça, içi dolu bir şekil olmalı');
    return l[0].map(q => [q[0], q[1]]);
  };
  // Geçiş: şekiller çizim sırasıyla alttan üste dizilir. Boşluk şekilleri aynı yolla içi oyar; tek boşluk boydan boya iner
  function loft(k, d, vars) {
    const h = evaluate(d.p?.h ?? 20, vars),
      l = { false: [], true: [] },
      s = { centred: d.p?.average ?? true, soft: !!d.p?.smooth };
    if (!(h > 0)) throw new Error('Yükseklik sıfırdan büyük olmalı');
    for (const e of d.sketch?.shapes || []) {
      const c = shapeSection(k, e, vars);
      if (c && !c.isEmpty()) l[!!e.hole].push(singleRing(c));
    }
    if (l.false.length < 2) throw new Error('Geçiş için en az iki kapalı şekil çiz: ilki altta, sonraki üstte olur');
    if (l.false.length > 12) throw new Error('Geçişte en çok 12 kesit olabilir');
    const g = makeLoft(wasm, k, l.false, h, s);
    return l.true.length
      ? k.trash(g.subtract(makeLoft(wasm, k, l.true.length > 1 ? l.true : [l.true[0], l.true[0]], h, s)))
      : g;
  }
  // Süpürme: açık çizgi yoldur, kapalı şekiller kesittir. Açık çizgi yoksa en büyük kapalı şekil yol sayılır
  function sweep(k, d, vars) {
    const l = (d.sketch?.shapes || []).map(s => ({ s, c: shapeSection(k, s, vars) })),
      isOpen = l.filter(q => q.s.isOpen && q.s.type === 'polygon'),
      vessel = l.filter(q => q.c && !q.c.isEmpty());
    let path;
    if (isOpen.length) path = isOpen.map(q => [pathPoint(q.s.n, true), false]);
    else {
      const filled = vessel.filter(q => !q.s.hole);
      if (filled.length > 1) {
        const b = filled.reduce((a, q) => (q.c.area() > a.c.area() ? q : a));
        vessel.splice(vessel.indexOf(b), 1);
        path = [[singleRing(b.c), true]];
      }
    }
    const extra = vessel.filter(q => !q.s.hole).map(q => q.c),
      ci = vessel.filter(q => q.s.hole).map(q => q.c);
    if (!path || !extra.length) throw new Error('Süpürme için bir yol (açık çizgi) ve bir kapalı kesit çiz');
    let c = k.trash(C.union(extra));
    if (ci.length) c = k.trash(c.subtract(k.trash(C.union(ci))));
    if (c.isEmpty()) throw new Error('Kesit boş kaldı');
    const y = evaluate(d.p?.elevation ?? 0, vars),
      g = path.map(([n, closed]) => makeSweep(wasm, k, c, n, closed, y));
    return g.length === 1 ? g[0] : k.trash(M.union(g));
  }
  function local(d, vars) {
    const t = createScope(),
      k = {
        M,
        C,
        Mesh: wasm.Mesh,
        trash: t.trash,
        text: (m, kind, h, search) => t.trash(new C(textPolygons(m, kind, h, search))),
      };
    let m,
      ok = false;
    try {
      if (d.type === 'group') {
        const plus = [],
          minus = [],
          cut = [];
        for (const c of d.children) {
          if (c.hidden) continue;
          const r = world(c, vars);
          (c.operation === 'hole' ? minus : c.operation === 'intersection' ? cut : plus).push(r);
        }
        if (!plus.length) throw new Error('Grupta katı parça yok');
        m = t.trash(d.mode === 'intersection' && plus.length > 1 ? M.intersection(plus) : M.union(plus));
        if (cut.length) m = t.trash(m.intersect(t.trash(M.union(cut))));
        if (minus.length) m = t.trash(m.subtract(t.trash(M.union(minus))));
      } else if (d.type === 'mesh') {
        m = t.trash(readMesh(meshes.get(d.mesh)));
      } else if (d.type === 'drawing') {
        const h = evaluate(d.p?.h ?? 3, vars);
        if (!(h > 0)) throw new Error('Kalınlık sıfırdan büyük olmalı');
        const c = evenOdd(k, d.drawing);
        if (c.isEmpty()) throw new Error('Çizimde kapalı şekil yok');
        m = t.trash(M.extrude(c, h));
      } else if (d.type === 'sketch') {
        const p = d.p || {};
        if (p.module === 'pipe') m = pipe(k, d, vars);
        else if (p.module === 'loft') m = loft(k, d, vars);
        else if (p.module === 'sweep') m = sweep(k, d, vars);
        else {
          const c = sketchSection(k, d, vars);
          if (p.module === 'revolve') m = t.trash(M.revolve(c, 96, evaluate(p.angle ?? 360, vars)));
          else {
            const h = evaluate(p.h ?? 10, vars);
            if (!(h > 0)) throw new Error('Yükseklik sıfırdan büyük olmalı');
            const b = evaluate(p.twist ?? 0, vars),
              s = evaluate(p.thinDown ?? 1, vars);
            m = t.trash(M.extrude(c, h, Math.ceil(Math.abs(b) / 4), b, Math.max(0, s)));
          }
        }
      } else {
        const P = Object.hasOwn(PARTS, d.type) && PARTS[d.type];
        if (!P) throw new Error(`Bilinmeyen parça: ${d.type}`);
        m = t.trash(P.make(k, solve(P.fields, d.p, vars)));
      }
      if (m.isEmpty()) throw new Error('Sonuç boş kaldı');
      const st = m.status?.();
      if (st && st !== 'NoError' && st !== 0 && st.value !== undefined && st.value !== 0)
        throw new Error('Geometri hatası');
      ok = true;
      return m;
    } finally {
      t.clearOut(ok ? m : null);
    }
  }

  // Şekil: ölçek, ayna ve varsa serbest matris uygulanmış, döndürülüp taşınmamış hali. Tutamaçlar bunun kutusunu kullanır.
  function world(d, vars) {
    return prepare(d, vars).m;
  }
  function prepare(d, vars) {
    const keyName = JSON.stringify([summary(d), vars]);
    const v = cache.get(keyName);
    if (v) {
      v.type = type;
      if (d.children) d.children.forEach(c => !c.hidden && world(c, vars));
      return v;
    }
    const t = createScope();
    let last, box;
    const m = t.trash(local(d, vars));
    try {
      const n = (a, i, y) => evaluate(a?.[i] ?? y, vars);
      const scale3 = Array.isArray(d.scale)
        ? [0, 1, 2].map(i => n(d.scale, i, 1))
        : Array(3).fill(evaluate(d.scale ?? 1, vars));
      let s = m;
      if (d.mat) {
        const q = d.mat;
        s = t.trash(s.transform([q[0], q[1], q[2], 0, q[3], q[4], q[5], 0, q[6], q[7], q[8], 0, 0, 0, 0, 1]));
      }
      if (scale3.some(o => o !== 1)) {
        if (!scale3.every(o => o > 0)) throw new Error('Ölçek sıfırdan büyük olmalı');
        s = t.trash(s.scale(scale3));
      }
      // İşlemler ölçekten sonra gelir: yarıçap ve et kalınlığı her zaman gerçek milimetredir.
      for (const is of d.features || [])
        if (!is.closed) {
          try {
            s = t.trash(applyFeature(wasm, { trash: t.trash }, s, is, v => evaluate(v, vars)));
          } catch (e) {
            if (typeof e === 'number' || !e.message) throw new Error('İşlem bu şekle uygulanamadı');
            throw e;
          }
        }
      if (d.mirrorAxis)
        s = t.trash(s.mirror(d.mirrorAxis === 'x' ? [1, 0, 0] : d.mirrorAxis === 'y' ? [0, 1, 0] : [0, 0, 1]));
      box = s.boundingBox();
      s = t.trash(s.rotate([n(d.rotation, 0, 0), n(d.rotation, 1, 0), n(d.rotation, 2, 0)]));
      last = s.translate([n(d.position, 0, 0), n(d.position, 1, 0), n(d.position, 2, 0)]);
    } finally {
      t.clearOut(last);
    }
    const y = { m: last, bounds: { min: [...box.min], max: [...box.max] }, type, no: ++counter };
    cache.set(keyName, y);
    return y;
  }
  // İçe aktarılan üçgen ağı. Kapalı değilse kenarları birleştirmeyi dener.
  function readMesh(a) {
    if (!a?.v?.length || !a?.u?.length) throw new Error('İçe aktarılan model bulunamadı');
    const g = new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(a.v), triVerts: Uint32Array.from(a.u) });
    g.merge();
    try {
      return new M(g);
    } catch {
      throw new Error('Model kapalı bir katı değil, yüzeyinde açıklık var');
    }
  }
  const summary = d => ({
    t: d.type,
    p: d.p,
    e: d.sketch,
    k: d.position,
    d: d.rotation,
    o: d.scale,
    a: d.mirrorAxis,
    m: d.mat,
    kp: d.mode,
    is: d.features,
    mesh: d.mesh,
    cz: d.drawing,
    i: d.operation,
    g: d.hidden,
    c: d.children?.map(summary),
  });

  return {
    M,
    C,
    meshes,
    variables: solveVariables,
    build(nodeList, varList = []) {
      type++;
      const vars = solveVariables(varList),
        result = [];
      for (const d of nodeList) {
        try {
          const h = prepare(d, vars);
          result.push({ id: d.id, m: h.m, bounds: h.bounds, no: h.no });
        } catch (e) {
          result.push({ id: d.id, fail: typeof e === 'number' ? 'Geometri çekirdeği hatası' : e.message });
        }
      }
      for (const [a, v] of cache)
        if (v.type < type - 1) {
          v.m.delete();
          cache.delete(a);
        }
      return { result, vars };
    },
    // Tek düğümü, önbelleğin geri kalanına dokunmadan hesaplar (sürüklerken kullanılır).
    // SVG yollarını kendi dolgu kurallarıyla doldurup tek, çakışmasız çizime çevirir
    infill(paths) {
      const t = createScope(),
        positive = l => t.trash(new C(l));
      try {
        let s;
        for (const { rule, c } of paths) {
          const p =
            rule === 'evenodd' ? evenOdd(t, c) : t.trash(positive(c).add(positive(c.map(n => [...n].reverse()))));
          s = s ? t.trash(s.add(p)) : p;
        }
        return s.toPolygons().map(n => n.map(q => [q[0], q[1]]));
      } finally {
        t.clearOut();
      }
    },
    single(d, varList = []) {
      const h = prepare(d, solveVariables(varList));
      return { m: h.m, bounds: h.bounds, no: h.no };
    },
    size(m) {
      const b = m.boundingBox();
      return {
        box: b,
        dimension: [0, 1, 2].map(i => b.max[i] - b.min[i]),
        volumeOf: m.volume(),
        fields: m.surfaceArea(),
      };
    },
    mesh(m) {
      const g = m.getMesh(),
        np = g.numProp;
      let v = g.vertProperties;
      if (np !== 3) {
        const y = new Float32Array(g.numVert * 3);
        for (let i = 0; i < g.numVert; i++) for (let j = 0; j < 3; j++) y[i * 3 + j] = v[i * np + j];
        v = y;
      }
      return { v: new Float32Array(v), u: new Uint32Array(g.triVerts) };
    },
    union(l) {
      return l.length === 1 ? { m: l[0], erase: false } : { m: M.union(l), erase: true };
    },
    cacheSize: () => cache.size,
  };
}
