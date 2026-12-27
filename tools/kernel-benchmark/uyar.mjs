// Manifold arayüzünün OCCT üstünde küçük bir taklidi: aynı parça tarifi gerçek yüzeyli katı verir mi?
export function occtWasm(O, watch) {
  const V = (x, y, z) => ({ x, y, z }),
    RAD = Math.PI / 180,
    O0 = V(0, 0, 0),
    EXTRA = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)],
    field = p =>
      p.reduce((a, q, i) => {
        const r = p[(i + 1) % p.length];
        return a + q[0] * r[1] - r[0] * q[1];
      }, 0) / 2;
  const cokYuz = p => {
    const n = p.filter((q, i) => {
      const r = p[(i + 1) % p.length];
      return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1e-6;
    });
    return O.makeFace(
      O.makeWire(
        n.map((q, i) => {
          const r = n[(i + 1) % n.length];
          return O.makeLineEdge(V(q[0], q[1], 0), V(r[0], r[1], 0));
        }),
      ),
    );
  };
  const top = l => (l.length === 1 ? l[0] : O.unifySameDomain(O.fuseAll(l))),
    kutuDon = b => ({ min: [b.xmin, b.ymin, b.zmin], max: [b.xmax, b.ymax, b.zmax] });
  class C {
    constructor(k, dsk) {
      this.dsk = dsk;
      if (Array.isArray(k)) {
        const l = typeof k[0]?.[0] === 'number' ? [k] : k,
          a = l.filter(p => field(p) > 0),
          e = l.filter(p => field(p) < 0);
        this.s = top(a.map(cokYuz));
        if (e.length) this.s = O.cutAll(this.s, e.map(cokYuz));
        this.dsk = a.flat().map(q => [q[0], q[1], 0]);
      } else this.s = k;
    }
    static take = c => (c instanceof C ? c : new C(c));
    static circle(r, n = 64) {
      if (n < 12)
        return new C(
          Array.from({ length: n }, (_, i) => [
            r * Math.cos((i / n) * 2 * Math.PI),
            r * Math.sin((i / n) * 2 * Math.PI),
          ]),
        );
      return new C(O.makeFace(O.makeWire([O.makeCircleEdge(O0, EXTRA[2], r)])), [[0, 0, r]]);
    }
    static square(b, m) {
      const [x, y] = Array.isArray(b) ? b : [b, b],
        a = m ? -x / 2 : 0,
        c = m ? -y / 2 : 0;
      return new C([
        [a, c],
        [a + x, c],
        [a + x, c + y],
        [a, c + y],
      ]);
    }
    static union(a, b) {
      const l = (Array.isArray(a) ? a : [a, b]).map(C.take);
      return new C(
        top(l.map(q => q.s)),
        l.flatMap(q => q.dsk),
      );
    }
    // Dairelerin dış zarfı tam olarak yaylar ve ortak teğetlerdir
    static hull(l) {
      const D = l.map(C.take).flatMap(q => q.dsk),
        P = D.flatMap(([x, y, r], i) =>
          r
            ? Array.from({ length: 180 }, (_, j) => [x + r * Math.cos(j * 2 * RAD), y + r * Math.sin(j * 2 * RAD), i])
            : [[x, y, i]],
        ).sort((a, b) => a[0] - b[0] || a[1] - b[1]),
        yr = q => {
          const h = [];
          for (const p of q) {
            while (
              h.length > 1 &&
              (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <=
                1e-9
            )
              h.pop();
            h.push(p);
          }
          h.pop();
          return h;
        },
        h = [...yr(P), ...yr([...P].reverse())];
      const s = h.map(q => q[2]).filter((q, i, a) => q !== a[(i + a.length - 1) % a.length]);
      if (s.length < 2)
        return new C(O.makeFace(O.makeWire([O.makeCircleEdge(V(D[s[0]][0], D[s[0]][1], 0), EXTRA[2], D[s[0]][2])])), D);
      const tg = s.map((i, k) => {
          const a = D[i],
            b = D[s[(k + 1) % s.length]],
            dx = b[0] - a[0],
            dy = b[1] - a[1],
            w = Math.atan2(dy, dx) - Math.acos(Math.max(-1, Math.min(1, (a[2] - b[2]) / Math.hypot(dx, dy))));
          return {
            w,
            a: [a[0] + a[2] * Math.cos(w), a[1] + a[2] * Math.sin(w)],
            b: [b[0] + b[2] * Math.cos(w), b[1] + b[2] * Math.sin(w)],
          };
        }),
        e = [];
      s.forEach((i, k) => {
        const g = tg[(k + s.length - 1) % s.length],
          c = tg[k],
          [x, y, r] = D[i];
        if (r > 1e-6) {
          let f = c.w - g.w;
          while (f <= 1e-9) f += 2 * Math.PI;
          while (f > 2 * Math.PI) f -= 2 * Math.PI;
          if (f > 1e-5 && f < 2 * Math.PI - 1e-5)
            e.push(
              O.makeArcEdge(
                V(...g.b, 0),
                V(x + r * Math.cos(g.w + f / 2), y + r * Math.sin(g.w + f / 2), 0),
                V(...c.a, 0),
              ),
            );
        }
        if (Math.hypot(c.a[0] - c.b[0], c.a[1] - c.b[1]) > 1e-6) e.push(O.makeLineEdge(V(...c.a, 0), V(...c.b, 0)));
      });
      return new C(O.makeFace(O.makeWire(e)), D);
    }
    place(s, f) {
      return new C(
        s,
        this.dsk?.map(([x, y, r]) => [...f(x, y), r]),
      );
    }
    translate(v, y) {
      const [a, b] = Array.isArray(v) ? v : [v, y || 0];
      return this.place(O.translate(this.s, a, b, 0), (x, q) => [x + a, q + b]);
    }
    rotate(d) {
      const c = Math.cos(d * RAD),
        s = Math.sin(d * RAD);
      return this.place(O.rotate(this.s, { point: O0, direction: EXTRA[2] }, d * RAD), (x, y) => [
        x * c - y * s,
        x * s + y * c,
      ]);
    }
    mirror(n) {
      const L = n[0] ** 2 + n[1] ** 2;
      return this.place(O.mirror(this.s, O0, V(n[0], n[1], 0)), (x, y) => {
        const t = (2 * (x * n[0] + y * n[1])) / L;
        return [x - t * n[0], y - t * n[1]];
      });
    }
    add(o) {
      return C.union([this, o]);
    }
    subtract(o) {
      return new C(O.cut(this.s, C.take(o).s), this.dsk);
    }
    intersect(o) {
      return new C(O.common(this.s, C.take(o).s), this.dsk);
    }
    offset() {
      throw Error('YOK 2B öteleme');
    }
    warp() {
      throw Error('YOK warp');
    }
    bounds() {
      return kutuDon(O.getBoundingBox(this.s));
    }
    isEmpty() {
      return !O.subShapeCount(this.s, 'face');
    }
    delete() {}
  }
  const turnBy = (s, d) => {
    d.forEach((a, i) => {
      if (a) s = O.rotate(s, { point: O0, direction: EXTRA[i] }, a * RAD);
    });
    return s;
  };
  class M {
    constructor(s) {
      if (typeof s === 'object') throw Error('YOK ağ');
      this.s = s;
    }
    static extrude(c, h, n = 0, twist = 0, scale3 = 1, m = false) {
      if (twist) throw Error('YOK burgulu yükseltme');
      if (!(scale3 === 1 || (Array.isArray(scale3) && scale3.every(q => q === 1))))
        throw Error('YOK incelen yükseltme');
      const s = O.extrude(C.take(c).s, 0, 0, h);
      return new M(m ? O.translate(s, 0, 0, -h / 2) : s);
    }
    static revolve(c, n, a = 360) {
      return new M(
        O.revolve(
          O.rotate(C.take(c).s, { point: O0, direction: EXTRA[0] }, Math.PI / 2),
          { point: O0, direction: EXTRA[2] },
          Math.min(360, a) * RAD,
        ),
      );
    }
    static cylinder(h, r, r2 = r, n = 64, m = false) {
      if (r2 < 0) r2 = r;
      let s;
      if (n < 12) {
        if (Math.abs(r - r2) > 1e-9) throw Error('YOK çokgen koni');
        s = O.extrude(C.circle(r, n).s, 0, 0, h);
      } else s = Math.abs(r - r2) < 1e-9 ? O.makeCylinder(r, h) : O.makeCone(r, r2, h);
      return new M(m ? O.translate(s, 0, 0, -h / 2) : s);
    }
    static sphere(r) {
      return new M(O.makeSphere(r));
    }
    static cube(b, m) {
      const [x, y, z] = Array.isArray(b) ? b : [b, b, b],
        s = O.makeBox(x, y, z);
      return new M(m ? O.translate(s, -x / 2, -y / 2, -z / 2) : s);
    }
    static union(a, b) {
      const l = Array.isArray(a) ? a : [a, b];
      return new M(l.length === 1 ? l[0].s : O.fuseAll(l.map(q => q.s)));
    }
    static hull() {
      throw Error('YOK 3B zarf');
    }
    add(o) {
      return new M(O.fuse(this.s, o.s));
    }
    subtract(o) {
      return new M(O.cut(this.s, o.s));
    }
    intersect(o) {
      return new M(O.common(this.s, o.s));
    }
    translate(v, y, z) {
      const q = Array.isArray(v) ? v : [v, y || 0, z || 0];
      return new M(q.some(Boolean) ? O.translate(this.s, ...q) : this.s);
    }
    rotate(v, y, z) {
      return new M(turnBy(this.s, Array.isArray(v) ? v : [v, y || 0, z || 0]));
    }
    mirror(n) {
      return new M(O.mirror(this.s, O0, V(...n)));
    }
    trimByPlane(n, o = 0) {
      const L = Math.hypot(...n),
        u = n.map(q => q / L),
        B = 2000;
      let k = O.translate(O.makeBox(B, B, B), -B / 2, -B / 2, 0);
      const q = Math.acos(Math.max(-1, Math.min(1, u[2]))),
        a = Math.hypot(u[0], u[1]) > 1e-9 ? V(-u[1], u[0], 0) : EXTRA[0];
      if (q > 1e-9) k = O.rotate(k, { point: O0, direction: a }, q);
      return new M(O.common(this.s, O.translate(k, ...u.map(x => (x * o) / L))));
    }
    warp() {
      throw Error('YOK warp');
    }
    isEmpty() {
      return !O.subShapeCount(this.s, 'face');
    }
    boundingBox() {
      return kutuDon(O.getBoundingBox(this.s, { precise: false }));
    }
    volume() {
      return O.getVolume(this.s);
    }
    delete() {}
  }
  return { Manifold: M, CrossSection: C };
}
