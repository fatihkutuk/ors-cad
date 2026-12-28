// Ölçme aracı: köşe, kenar, delik merkezi, yüz, tabla ve boşluktaki noktaları yakalar. Hesap src/measurement/engine.js içindedir.
import { V } from '../viewport/scene.js';
import { places, relation, shortest, isFlat } from './engine.js';
import { topology } from '../kernel/topology.js';
import { getMesh } from '../kernel/operations.js';
const E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  },
  write = v => String(Math.round(v * 100) / 100 || 0).replace('.', ',');
const NAME = {
  cornerRadius: 'Köşe',
  centre: 'Delik ya da daire merkezi',
  middle: 'Kenar ortası',
  edge: 'Kenar',
  face: 'Yüz',
  arcRadius: 'Kavisli yüz',
  plate: 'Tabla',
  backlash: 'Boşluk',
};
export function setupMeasurement({ S, G, T, status, step, finish, shared }) {
  const p = document.querySelector('#measurePanel'),
    memory = new Map();
  let options = [],
    above = null,
    last = null,
    waitFor = 0,
    short = null,
    show = false;
  const know = s => {
    let q = memory.get(s.no);
    if (!q) {
      if (memory.size > 60) memory.clear();
      q = { mesh: getMesh(s.m) };
      if (s.m.numTri() < 150000) q.y = places((q.T = topology(q.mesh)));
      memory.set(s.no, q);
    }
    return q;
  };
  const bodies = () =>
    S.doc.nodes.filter(d => !d.hidden && S.last.get(d.id)?.m).map(d => ({ id: d.id, s: S.last.get(d.id) }));
  // Farenin altındaki yer. Köşe ve merkez kenardan, kenar yüzden önce gelir
  function target(e) {
    const r = G.rn.domElement.getBoundingClientRect(),
      mx = e.clientX - r.left,
      my = e.clientY - r.top,
      v = G.hitTest(e),
      cam = G.cam.position,
      toName = [],
      look = (P, limit) => {
        const [x, y, z] = G.projection(V(...P));
        const u = Math.hypot(x - mx, y - my);
        return z < 1 && u <= limit ? u : null;
      };
    for (const { id, s } of bodies()) {
      const y = know(s).y;
      if (!y) continue;
      const K = s.size.box,
        kx = [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
          G.projection(V(i & 1 ? K.max[0] : K.min[0], i & 2 ? K.max[1] : K.min[1], i & 4 ? K.max[2] : K.min[2])),
        ),
        X = kx.map(q => q[0]),
        Y = kx.map(q => q[1]);
      if (
        kx.every(q => q[2] < 1) &&
        (mx < Math.min(...X) - 12 || mx > Math.max(...X) + 12 || my < Math.min(...Y) - 12 || my > Math.max(...Y) + 12)
      )
        continue;
      for (const q of y.cornerRadius) {
        const u = look(q, 11);
        if (u !== null) toName.push({ type: 'cornerRadius', id, p: q, u });
      }
      for (const q of y.centre) {
        const u = look(q.p, 11);
        if (u !== null) toName.push({ type: 'centre', id, p: q.p, r: q.r, c: q.p, u: u + 2 });
      }
      for (const q of y.middle) {
        const u = look(q, 8);
        if (u !== null) toName.push({ type: 'middle', id, p: q, u: u + 4 });
      }
      for (const k of y.edge) {
        let a = G.projection(V(...k.P[0]));
        for (let i = 1; i < k.P.length; i++) {
          const b = G.projection(V(...k.P[i])),
            dx = b[0] - a[0],
            dy = b[1] - a[1],
            t = Math.max(0, Math.min(1, ((mx - a[0]) * dx + (my - a[1]) * dy) / (dx * dx + dy * dy || 1))),
            u = Math.hypot(a[0] + dx * t - mx, a[1] + dy * t - my);
          if (u < 7 && a[2] < 1 && b[2] < 1) {
            const A = V(...k.P[i - 1]),
              B = V(...k.P[i]),
              wa = A.distanceTo(cam),
              wb = B.distanceTo(cam),
              q = (t * wa) / (wb + t * (wa - wb));
            toName.push({
              type: 'edge',
              id,
              p: A.lerp(B, q).toArray(),
              long: k.long,
              direction: k.direction,
              c: k.c,
              r: k.r,
              u: u + 20,
            });
          }
          a = b;
        }
      }
    }
    toName.sort((a, b) => a.u - b.u);
    for (const q of toName.slice(0, 12)) {
      const P = V(...q.p);
      if (G.setting.section2d && G.sectionD.distanceToPoint(P) < 0) continue;
      const [x, y] = G.projection(P),
        o = G.hitTest({ clientX: r.left + x, clientY: r.top + y });
      if (!o || cam.distanceTo(o.point) >= cam.distanceTo(P) - Math.max(0.05, G.pxmm(P) * 1.5)) return q;
    }
    if (e.shiftKey && options.length === 1) {
      const q = G.plane(e, V(0, 0, 1), V(...options[0].p));
      if (q && cam.distanceTo(q) < 4000) return { type: 'backlash', p: q.toArray() };
    }
    if (v) {
      const n = v.normal.toArray().map(x => (Math.abs(x) < 1e-5 ? 0 : x));
      return { type: 'face', id: v.id, p: v.point.toArray(), n0: n };
    }
    const q = G.plane(e, V(0, 0, 1), V());
    if (q && cam.z > 0 && cam.distanceTo(q) < 1500) {
      const a = step() || 0,
        y = w => (a ? Math.round(w / a) * a : w);
      return { type: 'plate', p: [y(q.x), y(q.y), 0], n: [0, 0, 1] };
    }
    const b = G.plane(
      e,
      cam.clone().sub(G.orb.target).normalize(),
      options.length === 1 ? V(...options[0].p) : G.orb.target,
    );
    return b && { type: 'backlash', p: b.toArray() };
  }
  const draw = () => {
    const two = show && short ? [short.a, short.b] : options.map(q => q.p);
    T.showMeasure({
      point: two.map(q => V(...q)),
      above: above && { p: V(...above.p), name: NAME[above.type] + (above.r ? `, Ø${write(above.r * 2)}` : '') },
      search: options.length === 1 && above && !last?.touchIt ? V(...above.p) : null,
    });
  };
  function walk(e) {
    last = { clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey, touchIt: e.pointerType === 'touch' };
    if (waitFor) return;
    waitFor = requestAnimationFrame(() => {
      waitFor = 0;
      if (T.mode !== 'measure' || !last) return;
      above = target(last);
      draw();
    });
  }
  function clickOn(e) {
    const q = target(e);
    if (!q) return;
    if (options.length === 2) options = [];
    if (q.n0) {
      const T = know(S.last.get(q.id)).T;
      if (T && isFlat(T, q.p, q.n0)) q.n = q.n0;
      else q.type = 'arcRadius';
    }
    options.push(q);
    above = null;
    short = null;
    show = false;
    if (options.length === 2 && options[0].id && options[1].id && options[0].id !== options[1].id) {
      const [a, b] = options.map(x => S.last.get(x.id));
      if (a.m.numTri() + b.m.numTri() < 400000)
        short = shared(a.m, b.m) ? { far: 0 } : shortest(know(a).mesh, know(b).mesh);
    }
    draw();
    board();
    status(
      options.length === 1
        ? 'İkinci yere tıkla. Shift basılıyken ilk noktanın yüksekliğinde boşluğu seçer'
        : `Uzaklık ${write(relation(...options).far)} mm`,
    );
  }
  const itsName = q =>
    q.id ? `${S.lookup(q.id)?.name || 'Parça'}: ${NAME[q.type].toLocaleLowerCase('tr')}` : NAME[q.type];
  function board() {
    const l = [],
      row = (a, v, k = '') =>
        l.push(E('div', { className: 'measureRow ' + k }, E('span', { textContent: a }), E('b', { textContent: v })));
    options.forEach((q, i) => row(`${i + 1}.`, itsName(q), 'measurePlace'));
    if (options.length === 1) {
      const q = options[0];
      if (q.r) row('Çap', `${write(q.r * 2)} mm`);
      if (q.long) row('Kenar uzunluğu', `${write(q.long)} mm`);
      row('Tabladan yükseklik', `${write(q.p[2])} mm`);
    }
    if (options.length === 2) {
      const s = relation(...options);
      row('Uzaklık', `${write(s.far)} mm`, 'measureMain');
      if (s.upright !== undefined && s.upright > 0.005 && Math.abs(s.upright - s.far) > 0.005)
        row('Dik uzaklık', `${write(s.upright)} mm`);
      if (s.centre !== undefined && Math.abs(s.centre - s.far) > 0.005) row('Merkezler arası', `${write(s.centre)} mm`);
      if (s.angle !== undefined) row('Açı', `${write(s.angle)}°`);
      ['X', 'Y', 'Z'].forEach((a, i) => row(`${a} yönünde`, `${write(s.d[i])} mm`));
      if (short) {
        row('Parçalar arası en kısa', short.far < 1e-3 ? 'Değiyor ya da iç içe' : `${write(short.far)} mm`);
        if (short.far >= 1e-3)
          l.push(
            E('button', {
              textContent: show ? 'Seçtiğim noktaları göster' : 'En kısa yeri göster',
              onclick: () => {
                show = !show;
                draw();
                board();
              },
            }),
          );
      }
    }
    p.replaceChildren(
      E('h2', { textContent: 'Ölç' }),
      ...(options.length
        ? l
        : [
            E('p', {
              className: 'screwNote',
              textContent: 'Köşeye, kenara, delik merkezine, yüze, tablaya ya da boşluğa tıkla.',
            }),
          ]),
      ...(options.length ? [E('button', { textContent: 'Yeniden ölç', onclick: cleanUp })] : []),
      E('button', { className: 'panelDone', textContent: 'Bitti', onclick: finish }),
    );
  }
  function cleanUp() {
    options = [];
    above = null;
    short = null;
    show = false;
    draw();
    board();
  }
  // Araç açılıp kapanınca çağrılır
  function mode(k) {
    const a = k === 'measure';
    if (a === !p.hidden) return;
    p.hidden = !a;
    options = [];
    above = last = short = null;
    show = false;
    if (a) board();
    else T.showMeasure(null);
  }
  S.listenTo(plain => {
    if (!plain && T.mode === 'measure' && options.length) cleanUp();
  });
  return {
    walk,
    clickOn,
    mode,
    get selection() {
      return options;
    },
  };
}
