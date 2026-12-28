// Between the 3D document and the 2D sketch editor: opens a sketch on a plane or a face and takes the result back.
import { topology, planeAxes } from '../kernel/topology.js';
import { getMesh } from '../kernel/operations.js';
import { round } from '../core/document.js';
import { THREE, V } from '../viewport/scene.js';
import { eulerToQuaternion, quaternionToEuler } from '../core/tree.js';
import { S, uniqueName } from './state.js';
import { add } from './actions.js';
import { suggest, suggestHole } from './suggestions.js';
import { app, $ } from './context.js';

const PLATE = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], n: [0, 0, 1], plate: true };

// Snap points on the sketch plane: corners and circle centres of the other parts
const corners = new WeakMap();

function neighbours(dz, except) {
  const l = [],
    g = new Set();
  for (const d of S.doc.nodes) {
    const m = S.last.get(d.id)?.m;
    if (d.hidden || d.id === except || !m || m.numTri() > 12000) continue;
    let k = corners.get(m);
    if (!k) {
      const t = topology(getMesh(m));
      k = t.chain.flatMap(z =>
        z.closed
          ? [
              [0, 1, 2].map(i => {
                const q = z.point.map(n => t.P[n][i]);
                return (Math.min(...q) + Math.max(...q)) / 2;
              }),
            ]
          : [t.P[z.point[0]], t.P[z.point.at(-1)]],
      );
      corners.set(m, k);
    }
    for (const p of k) {
      const f = [0, 1, 2].map(i => p[i] - dz.o[i]),
        q = [dz.x, dz.y].map(e => round(e[0] * f[0] + e[1] * f[1] + e[2] * f[2])),
        a = q.join();
      if (!g.has(a) && l.length < 1500) {
        g.add(a);
        l.push(q);
      }
    }
  }
  return l;
}

// The sketch opens over the scene: the selection is dropped, the edited part is hidden, the others stay visible
async function openDrawing(sketch, dz, extra = {}) {
  S.options(null);
  const mesh = extra.except && app.G.parts.children.find(m => m.userData.id === extra.except),
    h = app.G.orb.target,
    f = [h.x, h.y, h.z];
  if (mesh) mesh.visible = false;
  const p = e => e[0] * (f[0] - dz.o[0]) + e[1] * (f[1] - dz.o[1]) + e[2] * (f[2] - dz.o[2]);
  try {
    return await app.openSketch(
      sketch,
      dz
        ? {
            plane: dz,
            near: neighbours(dz, extra.except),
            viewpoint: { m: [Math.round(p(dz.x)), Math.round(p(dz.y))], g: app.G.pxmm(h) * $('#canvas').clientWidth },
            ...extra,
          }
        : extra,
    );
  } finally {
    if (mesh) mesh.visible = true;
    app.G.paint();
  }
}

// The plane of an existing sketch. A mirrored, scaled or free-matrix sketch opens on the flat ground instead (null)
export function sketchPlane(d) {
  const s = S.last.get(d.id)?.value;
  if (!s || d.mirrorAxis || d.mat || (d.scale != null && [].concat(d.scale).some(o => o !== 1))) return null;
  const q = new THREE.Quaternion(...eulerToQuaternion(s.rotation)),
    e = (...v) =>
      V(...v)
        .applyQuaternion(q)
        .toArray();
  return {
    o: s.position,
    x: e(1, 0, 0),
    y: e(0, 1, 0),
    n: e(0, 0, 1),
    plate: s.rotation.every(v => !v) && !s.position[2] && !(s.position[0] % 10) && !(s.position[1] % 10),
  };
}

// Loft and sweep are drawn in the same editor; showPath tells the user what to draw next
const SKETCH_ACTION = {
  loft: {
    heading: 'Geçiş',
    p: { module: 'loft', h: 20 },
    showPath: l => {
      const n = l.filter(s => !s.isOpen && !s.hole).length;
      return n
        ? n === 1
          ? 'Şimdi üst kesiti çiz. Yeri önemli değil, ortaları üst üste gelir'
          : 'Katı yap ya da daha yukarıya bir kesit ekle. Sıra çizim sırasıdır'
        : 'Önce alttaki kesiti çiz: kapalı bir şekil';
    },
  },
  sweep: {
    heading: 'Süpür',
    p: { module: 'sweep' },
    showPath: l =>
      l.some(s => s.isOpen)
        ? l.some(s => !s.isOpen && !s.hole)
          ? 'Katı yap ya da yolu, kesiti düzelt'
          : 'Şimdi kesiti boş bir yere çiz: dikdörtgen, daire ya da kapalı çizgi'
        : 'Önce yolu çizgiyle çiz, bitirmek için Enter',
  },
};

const sketchParams = (e, h, diameter) =>
  isOpenNow(e) ? { module: 'pipe', diameter } : e.shapes.some(s => s.isOpen) ? { module: 'sweep' } : { h };

export async function sketchOn(d, is) {
  if (d) {
    const e = await openDrawing(d.sketch, sketchPlane(d), {
      button: 'Güncelle',
      except: d.id,
      showPath: SKETCH_ACTION[d.p?.module]?.showPath,
    });
    if (e)
      S.modify(() => {
        S.lookup(d.id).sketch = e;
      });
    S.options(d.id);
    return;
  }
  const e = await openDrawing(
    null,
    PLATE,
    is
      ? { heading: SKETCH_ACTION[is].heading, showPath: SKETCH_ACTION[is].showPath }
      : { selectFace: S.doc.nodes.some(q => !q.hidden) },
  );
  if (e?.selectFace) return app.tool.startUp('drawOnFace');
  if (e)
    add('sketch', {
      sketch: e,
      ...(is ? { name: uniqueName(is === 'loft' ? 'Geçiş' : 'Süpürme') } : {}),
      p: is ? SKETCH_ACTION[is].p : sketchParams(e, 10, 6),
      position: [0, 0, 0],
    });
}

const isOpenNow = e => e.shapes.every(s => s.isOpen);

export const startSketch = is => {
  if (app.tool.active()) app.tool.close(true);
  app.palette.release();
  app.T.mode = 'normal';
  sketchOn(null, is);
};

// Sketch on the plane of the picked face: the result sits on the face, or cuts into it if the offer is accepted
export async function sketchOnFace(u) {
  if (!u) return sketchOn();
  const { x, y } = planeAxes(u.y.n),
    n = u.y.n,
    h = u.y.ring,
    t = h.reduce((a, b) => (a.length > b.length ? a : b)),
    k = [0, 1, 2].map(i => {
      const l = t.map(q => q[i]);
      return Math.round(((Math.min(...l) + Math.max(...l)) / 2) * 100) / 100;
    }),
    o = V(...k);
  o.addScaledVector(
    V(...n),
    V(...t[0])
      .sub(o)
      .dot(V(...n)),
  );
  const ground = h.map(l =>
      l.map(p => {
        const q = V(...p).sub(o);
        return [q.dot(V(...x)), q.dot(V(...y))];
      }),
    ),
    e = await openDrawing(null, { o: o.toArray(), x, y, n }, { ground, heading: 'Yüze çizim' });
  if (!e) return;
  const rotation = quaternionToEuler(
      new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(...x), V(...y), V(...n))).toArray(),
    ).map(round),
    id = add('sketch', { sketch: e, p: sketchParams(e, 5, 4), rotation, position: o.toArray().map(round) });
  suggest('Çizim yüzün üstüne kondu.', 'İçeri oy', () => {
    S.modify(() => {
      const d = S.lookup(id);
      if (!d) return;
      d.operation = 'hole';
      d.position = o
        .clone()
        .addScaledVector(V(...n), -S.number(d.p.h ?? 5) + 0.01)
        .toArray()
        .map(round);
    });
    suggestHole([id]);
  });
}
