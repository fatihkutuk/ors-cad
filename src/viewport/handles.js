// Modelin üstündeki tutamaçlar: boyutlandırma, kaldırma, döndürme, ölçü çizgileri, hizalama noktaları, aynalama okları, cetvel.
// Kareler ve ok birer HTML öğesidir; yaylar, ölçü çizgileri ve açıölçer aynı katmandaki SVG'ye çizilir ve her karede yeniden izdüşürülür.
import { THREE, V } from './scene.js';
import { eulerToQuaternion, quaternionToEuler, mirrorMerge } from '../core/tree.js';
import { resizePart, axisState, movedValue } from '../core/dimensions.js';
import { icon } from '../ui/icons.js';
import { contact, rotateVector, weldMesh, ORDER, nearest } from './snapping.js';
const round = v => Math.round(v * 1000) / 1000 || 0,
  write = v => String(Math.round(v * 100) / 100 || 0).replace('.', ','),
  mm = v => write(v) + ' mm',
  different = v => (v > 0 ? '+' : '') + write(v);
const AXIS = ['x', 'y', 'z'],
  E3 = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)],
  NS = 'http://www.w3.org/2000/svg',
  SIZE = ['En', 'Boy', 'Yükseklik'],
  ROTATE = ['Öne, arkaya yatır', 'Sağa, sola yatır', 'Döndür'];
const path = (l, closed) => 'M' + l.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L') + (closed ? 'Z' : ''),
  clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
// Çizginin ucuna ok başı: a noktasından b'ye doğru
const arrowHead = (a, b, N = 13, W = 8.5) => {
  const u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    x = (b[0] - a[0]) / u,
    y = (b[1] - a[1]) / u;
  return path(
    [
      [b[0] + x * 7, b[1] + y * 7],
      [b[0] - x * (N - 7) - y * W, b[1] - y * (N - 7) + x * W],
      [b[0] - x * (N - 7) + y * W, b[1] - y * (N - 7) - x * W],
    ],
    true,
  );
};
const OK =
  '<svg width="32" height="72" viewBox="0 0 32 72" aria-hidden="true"><path d="M12 69V24H3L16 4l13 20h-9v45z"/></svg>';

export function setupHandles({ S, G, K, layer, step, status, preference = () => null, modeChanged = () => {} }) {
  let mode = 'normal',
    anchorId = null,
    lasts = null,
    slide = V(),
    measurement = [],
    isOpen = true,
    active = null,
    cz = null,
    current = [];
  const element = (cls, p, html = '', extra = {}) => {
    const e = Object.assign(document.createElement('div'), { className: cls, innerHTML: html, ...extra });
    e.p = p;
    layer.append(e);
    return e;
  };
  const sv = (t, a = {}, top = cz) => {
    const e = document.createElementNS(NS, t);
    for (const k in a) e.setAttribute(k, a[k]);
    top.append(e);
    return e;
  };
  const trace = p => G.projection(p.clone().add(slide)),
    traceState = p => G.projection(p); // izS: sürüklemeyle birlikte kaymayan nokta
  const array = o => V(...o),
    unionBoxes = l => {
      const b = new THREE.Box3();
      for (const id of l) {
        const s = S.last.get(id);
        if (s?.size) b.union(new THREE.Box3(array(s.size.box.min), array(s.size.box.max)));
      }
      return b;
    };
  const selection = () => [...S.selected].filter(id => S.last.get(id)?.size),
    openChoice = () => selection().filter(id => !S.lookup(id).locked);
  const lines = new THREE.Group();
  G.top.add(lines);
  const line = (l, color) => {
    const g = new THREE.BufferGeometry().setFromPoints(l),
      m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: color, depthTest: false }));
    m.renderOrder = 9;
    lines.add(m);
  };
  const deleteLine = () => {
    G.release(lines);
    lines.clear();
  };

  // --- adlar: ilk kullanımlarda yazılı durur, iki kez kullanılınca yalnız fareyle üstüne gelince görünür
  const known = k => +(preference('tut-' + k) || 0),
    learned = k => {
      const n = known(k);
      if (n < 2) preference('tut-' + k, String(n + 1));
    };
  function giveName(e, keyName, name, place) {
    const t = element('handleTip sizeTag' + (keyName && known(keyName) < 2 && !active ? ' labelled' : ''), place, name);
    e.addEventListener('pointerenter', () => {
      if (!lasts) t.classList.add('onTop');
    });
    e.addEventListener('pointerleave', () => t.classList.remove('onTop'));
    return t;
  }

  // --- kurulum: seçim ya da kip değişince
  function build() {
    layer.replaceChildren();
    current = [];
    cz = document.createElementNS(NS, 'svg');
    cz.setAttribute('aria-hidden', 'true');
    layer.append(cz);
    deleteLine();
    G.paint();
    drawMeasurement();
    if (!isOpen) return;
    const l = selection();
    if (!l.length) {
      mode = mode === 'measure' ? mode : 'normal';
      return;
    }
    if (mode === 'align' && l.length > 1) return setupAlign(l);
    if (mode === 'mirrorPart') return setupMirror(l);
    if (mode === 'measure') return;
    mode = 'normal';
    const b = unionBoxes(l),
      locked = l.some(id => S.lookup(id).locked),
      top = V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z);
    if (!active) base(b);
    if (locked) {
      element('handleTip locked', top, icon('locked', 16), { title: 'Kilitli. Sağdaki karttan aç' });
      return;
    }
    if (l.length === 1) buildSingle(l[0]);
    else buildMany(l, b);
    if (active) return;
    const arrow = hold('handleTip raiseHandle', top, 'Yukarı, aşağı taşı', e => raise(e, l), OK);
    arrow.offset = [0, -62];
    giveName(arrow, 'kaldir', 'Tabladan kaldır', top).offset = [0, -112];
    if (Math.abs(b.min.z) > 0.01) {
      const z = labelElement(top, b.min.z, 'Tabladan yükseklik', v => S.modify(() => move(l, V(0, 0, v - b.min.z))));
      z.offset = [22, -74, 0];
      z.classList.add('zet');
    }
    for (const i of [2, 1, 0]) buildSpring(l, b, i);
  }
  // Havadaki parçanın tabladaki izi. sutun: sürüklerken köşelerden inen çizgiler
  function base(b, column) {
    const g = sv('g', { class: 'trace' }),
      a = sv('path', {}, g),
      c = column && sv('path', { class: 'descending' }, g);
    current.push(() => {
      const z = b.min.z + slide.z;
      if (z < 0.05) {
        g.setAttribute('visibility', 'hidden');
        return;
      }
      g.setAttribute('visibility', 'visible');
      const k = [
        [b.min.x, b.min.y],
        [b.max.x, b.min.y],
        [b.max.x, b.max.y],
        [b.min.x, b.max.y],
      ].map(([x, y]) => [traceState(V(x, y, 0)), traceState(V(x, y, z))]);
      a.setAttribute(
        'd',
        path(
          k.map(q => q[0]),
          true,
        ),
      );
      c?.setAttribute('d', k.map(q => path(q)).join(''));
    });
  }
  function hold(cls, p, heading, press, html = '') {
    const e = element(cls, p, html, { title: heading });
    begin(e, press);
    return e;
  }
  const begin = (e, press) =>
    e.addEventListener('pointerdown', home => {
      if (home.button) return;
      home.preventDefault();
      home.stopPropagation();
      press(home);
    });
  function labelElement(p, v, name, apply) {
    const e = element('handleTip label', p, '', { title: `${name}: tıkla ve yaz` });
    e.textContent = mm(v);
    e.v = v;
    e.addEventListener('pointerdown', home => home.stopPropagation());
    e.onclick = () => {
      if (e.querySelector('input')) return;
      const i = Object.assign(document.createElement('input'), { value: write(v), ariaLabel: name });
      e.replaceChildren(i);
      i.focus();
      i.select();
      let finished = false;
      const last = accept => {
        if (finished) return;
        finished = true;
        if (accept && i.value.trim() && i.value !== write(v)) {
          try {
            apply(S.number(i.value));
          } catch (h) {
            status(h.message, 1);
            build();
          }
        } else build();
      };
      i.onkeydown = k => {
        k.stopPropagation();
        if (k.key === 'Enter') last(true);
        if (k.key === 'Escape') last(false);
      };
      i.onblur = () => last(true);
    };
    return e;
  }
  // Ölçü çizgisi: kenardan dışarı kaydırılmış çizgi, uzatmaları ve üstünde sayısı. uclar() her karede [a, b, dışarı yönü] verir
  function drawSize(ends, wall, main, upright) {
    const g = sv('g', { class: 'sizeLine' + (main ? ' main' : '') }),
      u = sv('path', { class: 'long' }, g),
      c = sv('path', {}, g),
      n = [0, 1].map(() => sv('circle', { r: main ? 4 : 2.5 }, g));
    wall.p = () => wall.place || [0, 0, 2];
    current.push(() => {
      const [a, b, d] = ends(),
        k = d.clone().multiplyScalar(G.pxmm(a.clone().lerp(b, 0.5)) * (upright ? 34 : 42)),
        A = trace(a),
        B = trace(b),
        A1 = trace(a.clone().add(k)),
        B1 = trace(b.clone().add(k)),
        var_ = Math.hypot(A1[0] - B1[0], A1[1] - B1[1]) > 18 && A1[2] < 1 && B1[2] < 1;
      g.setAttribute('visibility', var_ ? 'visible' : 'hidden');
      wall.place = [(A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2, var_ || main ? 0 : 2];
      if (upright) wall.offset = [9, 0, 0];
      if (!var_) return;
      u.setAttribute('d', path([A, A1]) + path([B, B1]));
      c.setAttribute('d', path([A1, B1]));
      [A1, B1].forEach((q, i) => {
        n[i].setAttribute('cx', q[0]);
        n[i].setAttribute('cy', q[1]);
      });
    });
  }
  // Yerel kutunun noktalarını dünyaya taşıyan işlev
  function local(id) {
    const s = S.last.get(id),
      q = new THREE.Quaternion(...eulerToQuaternion(s.value.rotation)),
      k = array(s.value.position);
    return {
      s,
      q,
      k,
      w: (x, y, z) => V(x, y, z).applyQuaternion(q).add(k),
      axes: i => E3[i].clone().applyQuaternion(q),
      inverse: p => p.clone().sub(k).applyQuaternion(q.clone().invert()),
    };
  }
  // Kameraya bakan yan yüzler. Üstten bakışta hiçbiri görünmez, o zaman hepsi sayılır
  const facing = (p, a, c) => {
    const o = [
      [p.x < a[0], p.x > c[0]],
      [p.y < a[1], p.y > c[1]],
    ];
    return o.flat().some(Boolean)
      ? o
      : [
          [true, true],
          [true, true],
        ];
  };
  function buildSingle(id) {
    const d = S.lookup(id),
      { s, w, axes, inverse } = local(id),
      { min: a, max: c } = s.bounds,
      dr = [0, 1, 2].map(i => axisState(d, i)),
      or = [0, 1, 2].map(i => (a[i] + c[i]) / 2),
      uy = (i, v) =>
        S.modify(() =>
          S.put(
            resizePart(
              K,
              S.doc.vars,
              S.vars,
              d,
              [0, 1, 2].map(j => (j === i ? v : null)),
            ),
          ),
        );
    const B = [0, 1, 2].map(i => c[i] - a[i]),
      bk = () => facing(inverse(G.cam.position), a, c),
      su = (...y) => !active || y.every((v, i) => v === active.direction[i]),
      corner = (x, y) => [x < 0 ? a[0] : c[0], y < 0 ? a[1] : c[1], a[2]];
    if (dr[0] && dr[1])
      for (const [x, y] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        if (su(x, y, 0)) {
          const e = hold(
            'handleTip cornerRadius' + (active ? ' held' : ''),
            w(...corner(x, y)),
            'Boyutlandır. Shift: oranı koru, Alt: ortadan',
            e => startResize(e, id, [x, y, 0]),
          );
          e.seen = () => {
            const o = bk();
            return active || o[0][x > 0 ? 1 : 0] || o[1][y > 0 ? 1 : 0];
          };
          if (!active) {
            const t = giveName(e, null, 'En ve boy', w(...corner(x, y)));
            t.offset = [0, 30];
          }
        }
    if (!active && dr[0] && dr[1] && known('dimension') < 2) {
      const t = element(
        'handleTip sizeTag labelled',
        () => {
          let wide = null;
          for (const [x, y] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ]) {
            const q = trace(w(...corner(x, y)));
            if (!wide || q[1] > wide[1]) wide = q;
          }
          return wide;
        },
        'En ve boy',
      );
      t.offset = [0, 46];
    }
    for (const i of [0, 1])
      if (dr[i])
        for (const y of [-1, 1]) {
          const direction = i ? [0, y, 0] : [y, 0, 0];
          if (!su(...direction)) continue;
          const j = 1 - i,
            end = [-1, 1].map(q => w(...(i ? corner(q, y) : corner(y, q)))),
            o = [...or];
          o[2] = a[2];
          o[i] = y < 0 ? a[i] : c[i];
          const e = hold(
            'handleTip edge' + (active ? ' held' : ''),
            w(...o),
            SIZE[i],
            e => startResize(e, id, direction),
            '<i></i>',
          );
          e.rod = end;
          e.seen = () => active || bk()[i][y > 0 ? 1 : 0];
          if (!active) giveName(e, null, SIZE[i], w(...o)).offset = [0, 28];
        }
    if (dr[2] && su(0, 0, 1)) {
      const p = w(or[0], or[1], c[2]),
        e = hold('handleTip cornerRadius topHandle' + (active ? ' held' : ''), p, 'Yükseklik', e =>
          startResize(e, id, [0, 0, 1]),
        );
      if (!active) giveName(e, 'height', 'Yükseklik', p).offset = [-18, 0, 1];
    }
    for (const i of [0, 1, 2]) {
      if (active && !active.direction[i]) continue;
      const e =
        dr[i] && !active
          ? labelElement(null, B[i], SIZE[i], v => uy(i, v))
          : element(
              'handleTip label ' + (active ? 'main' : 'fixed'),
              null,
              mm(B[i]) + (active ? `<small>${different(B[i] - active.B0[i])} mm</small>` : ''),
              { title: 'Bu ölçü sağdaki karttan değişir' },
            );
      if (i === 2)
        drawSize(
          () => {
            const right = V(1, 0, 0).applyQuaternion(G.cam.quaternion);
            let wide = null;
            for (const [x, y] of [
              [a[0], a[1]],
              [c[0], a[1]],
              [c[0], c[1]],
              [a[0], c[1]],
            ]) {
              const p = w(x, y, or[2]),
                q = trace(p)[0];
              if (!wide || q > wide.q) wide = { q, x, y };
            }
            return [w(wide.x, wide.y, a[2]), w(wide.x, wide.y, c[2]), right];
          },
          e,
          !!active,
          true,
        );
      else
        drawSize(
          () => {
            const j = 1 - i,
              P = v => {
                const o = [...or];
                o[2] = a[2];
                o[j] = v;
                return o;
              },
              front = w(...P(a[j])).distanceTo(G.cam.position) < w(...P(c[j])).distanceTo(G.cam.position),
              o = P(front ? a[j] : c[j]),
              p = [...o],
              r = [...o];
            p[i] = a[i];
            r[i] = c[i];
            return [w(...p), w(...r), axes(j).multiplyScalar(front ? -1 : 1)];
          },
          e,
          !!active,
        );
    }
    if (active?.old) {
      const p = sv('path', { class: 'previousEdge' });
      current.push(() => p.setAttribute('d', active ? active.old.map(q => path(q.map(traceState))).join('') : ''));
    }
  }
  function buildMany(l, b) {
    const a = b.min.toArray(),
      c = b.max.toArray();
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const p = V(x ? c[0] : a[0], y ? c[1] : a[1], a[2]),
        e = hold('handleTip cornerRadius', p, 'Birlikte büyüt', e => multiSize(e, l, b, [x, y]));
      e.seen = () => {
        const o = facing(G.cam.position, a, c);
        return o[0][x] || o[1][y];
      };
      giveName(e, null, 'Birlikte büyüt', p).offset = [0, 30];
    }
  }

  // --- döndürme yayları. Tabladaki yay solda, ötekiler parçanın üstünde ve arkasında durur
  function ring(b, i, clearance) {
    const m = b.getCenter(V()),
      o = b.getSize(V()).multiplyScalar(0.5),
      j = (i + 1) % 3,
      k = (i + 2) % 3;
    if (i === 2) m.z = b.min.z;
    const R = Math.hypot(o.getComponent(j), o.getComponent(k)) + clearance * G.pxmm(m);
    return {
      m,
      R,
      p: t =>
        m
          .clone()
          .addScaledVector(E3[j], Math.cos(t) * R)
          .addScaledVector(E3[k], Math.sin(t) * R),
    };
  }
  function buildSpring(l, b, i) {
    const g = sv('g', { class: 'spring' }),
      hl = sv('path', { class: 'highlightFill' }, g),
      hitTest = sv('path', { class: 'hitTest' }, g),
      halo = sv('path', { class: 'halo' }, g),
      hu = sv('path', { class: 'halo' }, g),
      c = sv('path', { class: 'liveStroke' + (i === 2 ? ' thick' : '') }, g),
      end = sv('path', { class: 'end' }, g);
    sv('title', {}, g).textContent = ROTATE[i] + '. Shift: 1 derece adım';
    let place = [0, 0, 2];
    const name = giveName(g, i === 2 ? 'rotation' : null, ROTATE[i], () => place);
    begin(hitTest, e => startTurn(e, l, i, b));
    current.push(() => {
      const h = ring(b, i, i === 2 ? 52 : 44),
        look = G.cam.position.clone().sub(h.m).normalize(),
        seen = Math.abs(look.dot(E3[i])) > 0.13;
      g.setAttribute('visibility', seen ? 'visible' : 'hidden');
      if (!seen) {
        place = [0, 0, 2];
        return;
      }
      let t0;
      if (i === 2) {
        let wide = null;
        for (const [x, y] of [
          [b.min.x, b.min.y],
          [b.max.x, b.min.y],
          [b.max.x, b.max.y],
          [b.min.x, b.max.y],
        ]) {
          const q = G.projection(V(x, y, b.min.z))[0];
          if (!wide || q < wide.q) wide = { q, t: Math.atan2(y - h.m.y, x - h.m.x) };
        }
        t0 = wide.t;
      } else {
        const z = look.z < -0.05 ? -1 : 1,
          y = look.getComponent(1 - i) > 0 ? -1 : 1;
        t0 = i ? Math.atan2(y * 0.68, z * 0.82) : Math.atan2(z * 0.82, y * 0.68);
      }
      const r = clampTo(((i === 2 ? 110 : 130) * G.pxmm(h.m)) / h.R, 0.3, 1.15) / 2,
        n = Array.from({ length: 17 }, (_, q) => trace(h.p(t0 + (q / 8 - 1) * r))),
        D = path(n),
        U = arrowHead(n[3], n[0]) + arrowHead(n[13], n[16]),
        O = trace(h.m),
        M = n[8],
        L = Math.hypot(M[0] - O[0], M[1] - O[1]) || 1,
        x = (M[0] - O[0]) / L;
      for (const q of [hitTest, halo, c]) q.setAttribute('d', D);
      hu.setAttribute('d', U);
      end.setAttribute('d', U);
      hl.setAttribute(
        'd',
        path(
          Array.from({ length: 72 }, (_, q) => trace(h.p((q * Math.PI) / 36))),
          true,
        ),
      );
      place = M;
      name.offset =
        Math.abs(x) < 0.3 ? [0, ((M[1] - O[1]) / L) * 26] : [x * 20, ((M[1] - O[1]) / L) * 14, x < 0 ? 1 : 0];
    });
  }

  // --- yerleştirme: her karede
  function settle() {
    if (!layer.childElementCount) return;
    for (const f of current) f();
    const W = layer.clientWidth,
      H = layer.clientHeight;
    for (const e of layer.children) {
      if (e === cz || !e.p) continue;
      let [x, y, z] = typeof e.p === 'function' ? e.p() : trace(e.p);
      if (e.seen && !e.seen()) z = 2;
      if (e.nudge) {
        const [mx, my] = trace(e.outward);
        const L = Math.hypot(x - mx, y - my) || 1;
        x += ((x - mx) / L) * e.nudge;
        y += ((y - my) / L) * e.nudge;
      }
      if (e.rod) {
        const [A, B] = e.rod.map(trace),
          dx = B[0] - A[0],
          dy = B[1] - A[1];
        e.firstChild.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`;
        if (Math.hypot(dx, dy) < 56 && !active) z = 2;
      }
      const hz = e.offset?.[2] === 1 ? '-100%' : e.offset?.[2] === 0 ? '0' : '-50%';
      if (e.offset) {
        x += e.offset[0];
        y += e.offset[1];
      }
      e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${hz},-50%)`;
      e.style.visibility = z < 1 && x > -40 && y > -40 && x < W + 40 && y < H + 40 ? '' : 'hidden';
    }
  }

  // --- ortak sürükleme
  function dragTo(e, motion, finish) {
    const id = e.pointerId,
      r0 = [e.clientX, e.clientY];
    let happened = false,
      last = e,
      order = 0;
    lasts = true;
    document.body.classList.add('isDragging');
    const h = home => {
      if (home.pointerId !== id) return;
      if (!happened && Math.hypot(home.clientX - r0[0], home.clientY - r0[1]) < 3) return;
      happened = true;
      last = home;
      if (!order)
        order = requestAnimationFrame(() => {
          order = 0;
          if (lasts) motion(last);
        });
    };
    const close = cancel => {
      cancelAnimationFrame(order);
      if (order && !cancel) motion(last);
      lasts = null;
      document.body.classList.remove('isDragging');
      removeEventListener('pointermove', h);
      removeEventListener('pointerup', u);
      removeEventListener('pointercancel', c);
      removeEventListener('keydown', k, true);
      finish(happened && !cancel);
    };
    const u = home => home.pointerId === id && close(false),
      c = home => home.pointerId === id && close(true),
      k = home => {
        if (home.key === 'Escape') {
          home.stopPropagation();
          close(true);
        }
      };
    addEventListener('pointermove', h);
    addEventListener('pointerup', u);
    addEventListener('pointercancel', c);
    addEventListener('keydown', k, true);
  }
  const only = (...cls) => {
    for (const e of layer.children) if (e !== cz && !cls.some(c => e.classList.contains(c))) e.classList.add('hidden');
    for (const e of cz.children) e.classList.add('hidden');
  };
  const cut = v => {
    const a = step();
    return a ? Math.round(v / a) * a : v;
  };

  function startResize(e, id, direction) {
    const d0 = structuredClone(S.lookup(id)),
      { s, w, axes } = local(id),
      a = s.bounds.min,
      c = s.bounds.max,
      B0 = [0, 1, 2].map(i => c[i] - a[i]),
      p0 = w(
        ...[0, 1, 2].map(i => (direction[i] < 0 ? a[i] : direction[i] > 0 ? c[i] : i === 2 ? a[2] : (a[i] + c[i]) / 2)),
      ),
      ey = [0, 1, 2].filter(i => direction[i]),
      once = S.instant();
    const read = home => {
      if (ey.length === 1) {
        const t = G.onAxis(home, p0, axes(ey[0]));
        return t == null ? null : [0, 1, 2].map(i => (i === ey[0] ? t : 0));
      }
      const q = G.plane(home, axes(2), p0);
      if (!q) return null;
      q.sub(p0);
      return [0, 1, 2].map(i => q.dot(axes(i)));
    };
    const b0 = read(e) || [0, 0, 0];
    let last = null;
    const old = ey
      .filter(i => i < 2)
      .map(i => {
        const o = [0, 1].map(() => [0, 0, a[2]]),
          v = direction[i] < 0 ? a[i] : c[i];
        o[0][i] = o[1][i] = v;
        o[0][1 - i] = a[1 - i];
        o[1][1 - i] = c[1 - i];
        return o.map(q => w(...q));
      });
    dragTo(
      e,
      home => {
        const o = read(home);
        if (!o) return;
        const middle = home.altKey,
          h = [null, null, null];
        for (const i of ey)
          h[i] = Math.max(step() || 0.1, cut(B0[i] + (o[i] - b0[i]) * direction[i] * (middle ? 2 : 1)));
        if (home.shiftKey) {
          const j = ey.reduce((x, y) => (Math.abs(h[x] / B0[x] - 1) > Math.abs(h[y] / B0[y] - 1) ? x : y)),
            k = h[j] / B0[j];
          for (const i of [0, 1, 2]) if (axisState(d0, i)) h[i] = B0[i] * k;
        } else if (ey.length === 2) {
          const P = S.part(d0.type)?.len;
          if (P && P[0] && P[0] === P[1]) {
            const j = Math.abs(h[0] - B0[0]) > Math.abs(h[1] - B0[1]) ? 0 : 1;
            h[1 - j] = null;
          }
        }
        const signature = h.join();
        if (signature === last) return;
        last = signature;
        active = { direction, B0, old };
        try {
          S.put(
            resizePart(
              K,
              S.doc.vars,
              S.vars,
              d0,
              h,
              [0, 1, 2].map(i => (middle && i < 2 ? 0 : direction[i] ? -direction[i] : i === 2 ? -1 : 0)),
            ),
          );
          S.light([id]);
          status(
            ey
              .map(i => `${'XYZ'[i]} ${write(S.last.get(id).bounds.max[i] - S.last.get(id).bounds.min[i])} mm`)
              .join('  '),
          );
          build();
        } catch (x) {
          status(x.message, 1);
        }
      },
      arrow => {
        active = null;
        if (!arrow) S.rotation(once);
        else {
          learned(direction[2] ? 'height' : 'dimension');
          S.processFeature(once);
        }
      },
    );
  }
  function multiSize(e, l, b, [x, y]) {
    const anchor = V(x ? b.min.x : b.max.x, y ? b.min.y : b.max.y, b.min.z),
      p0 = V(x ? b.max.x : b.min.x, y ? b.max.y : b.min.y, b.min.z),
      L = p0.distanceTo(anchor),
      once = S.instant(),
      d0 = l.map(id => structuredClone(S.lookup(id))),
      direction = p0.clone().sub(anchor).normalize();
    dragTo(
      e,
      home => {
        const q = G.plane(home, E3[2], p0);
        if (!q) return;
        const k = Math.max(0.05, Math.round((q.sub(anchor).dot(direction) / L) * 100) / 100),
          D = S.vars;
        try {
          for (const d of d0) {
            const n = structuredClone(d),
              s = v => S.number(v ?? 1, D);
            n.scale = Array.isArray(n.scale)
              ? n.scale.map(v => round(s(v) * k))
              : Math.round(s(n.scale) * k * 1e6) / 1e6;
            n.position = [0, 1, 2].map(i =>
              round(anchor.getComponent(i) + (S.number(d.position?.[i] ?? 0, D) - anchor.getComponent(i)) * k),
            );
            S.put(n);
          }
          S.light(l);
          status(`Ölçek %${Math.round(k * 100)}`);
          build();
        } catch (h) {
          status(h.message, 1);
        }
      },
      arrow => (arrow ? S.processFeature(once) : S.rotation(once)),
    );
  }
  const move = (l, v) => {
    for (const id of l) {
      const d = S.lookup(id);
      d.position = [0, 1, 2].map(i => movedValue(d.position?.[i] ?? 0, v.getComponent(i)));
    }
  };
  const previewMove = (l, v) => {
    slide.copy(v);
    const m = new THREE.Matrix4().makeTranslation(v);
    l.forEach(id => G.previewIt(id, m));
  };
  function raise(e, l) {
    const b = unionBoxes(l),
      p0 = V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z),
      t0 = G.onAxis(e, p0, E3[2]) || 0,
      v = V(),
      Y = setupSnapping(l);
    only('extrude');
    base(b, true);
    const wall = element('handleTip label main', p0, mm(b.min.z));
    wall.offset = [24, -74, 0];
    dragTo(
      e,
      home => {
        const t = G.onAxis(home, p0, E3[2]);
        if (t == null) return;
        let z = cut(t - t0);
        deleteLine();
        const sz = Math.max(0.6, Math.min(4, G.pxmm(p0) * 10)),
          y = home.ctrlKey ? null : nearest([{ f: -b.min.z - z }, ...Y.look(2, v.set(0, 0, z), sz)], 0, sz);
        if (y) {
          z += y.f;
          if (y.kind) Y.draw(y);
        }
        v.set(0, 0, z);
        previewMove(l, v);
        wall.textContent = mm(b.min.z + z);
        status(
          y
            ? y.kind
              ? `${S.lookup(y.id).name} parçasına değiyor. Ctrl: yapışmadan taşı`
              : 'Tablaya oturdu'
            : `Tabladan yükseklik ${mm(b.min.z + z)}`,
        );
      },
      arrow => {
        slide.set(0, 0, 0);
        deleteLine();
        if (arrow) {
          learned('kaldir');
          S.modify(() => move(l, v));
        } else S.draw();
      },
    );
  }

  // --- yapışma: taşınan katılar yakındaki katının gerçek yüzüne kendiliğinden değer. Kesiciler yapışmaz, Ctrl kapatır
  function setupSnapping(l) {
    const itsMesh = new Map(),
      take = id => {
        let a = itsMesh.get(id);
        if (a === undefined) {
          const m = S.last.get(id)?.m;
          itsMesh.set(id, (a = m && m.numTri() < 60000 ? [K.mesh(m)] : null));
        }
        return a;
      },
      itsAxis = (a, i) => (a[i + 1] ||= rotateVector(a[0], i));
    const solid = id => {
        const d = S.lookup(id);
        return d && !d.hidden && d.operation !== 'hole';
      },
      me = l.filter(solid).map(take),
      A = me.length && me.every(Boolean) ? [weldMesh(me.map(a => a[0]))] : null,
      b = unionBoxes(l),
      neighbour = A ? [...S.last.keys()].filter(id => !l.includes(id) && S.last.get(id).size && solid(id)) : [];
    const look = (i, h, limit, suitable) => {
      const c = [],
        s = ORDER[i],
        g = j => h.getComponent(j);
      for (const id of neighbour) {
        if (suitable && !suitable(id)) continue;
        const k = S.last.get(id).size.box;
        if (
          [0, 1, 2].some(j => {
            const e = j === i ? -limit : 0.01;
            return b.min.getComponent(j) + g(j) > k.max[j] - e || b.max.getComponent(j) + g(j) < k.min[j] + e;
          })
        )
          continue;
        const a = take(id);
        if (!a) continue;
        for (const t of contact(itsAxis(A, i), itsAxis(a, i), s.map(g), limit)) {
          const q =
            t.kind === 'top' ? k.max[i] - b.min.getComponent(i) - g(i) : k.min[i] - b.max.getComponent(i) - g(i);
          if (Math.abs(q - t.f) < 0.05) t.f = q;
          c.push({ ...t, i, id });
        }
      }
      return c;
    };
    const draw = t => {
      const s = ORDER[t.i],
        [x0, y0, x1, y1] = t.r,
        n = (x, y) => {
          const q = V();
          q.setComponent(s[0], x);
          q.setComponent(s[1], y);
          q.setComponent(s[2], t.z);
          return q;
        },
        k = [n(x0, y0), n(x1, y0), n(x1, y1), n(x0, y1)];
      line(
        k.flatMap((q, j) => [q, k[(j + 1) % 4]]),
        '#1f9d55',
      );
    };
    return { look, draw, head: A ? new Set(look(2, V(), 1e9).map(t => t.id)) : new Set(), var: !!A };
  }

  // --- gövdeden taşıma, akıllı kılavuzlarla
  function startBody(e, hitCount) {
    let l = openChoice();
    if (!l.length) return;
    let source = null;
    const once = S.instant(),
      oldSelection = [...S.selected];
    const p0 = hitCount.point.clone();
    if (e.altKey) {
      source = l;
    }
    const b = unionBoxes(l),
      h = V(),
      dg = [...S.last]
        .filter(([id, s]) => s.size && !S.selected.has(id) && !S.lookup(id)?.hidden)
        .map(([, s]) => s.size.box);
    let Y = null,
      seated = false;
    only();
    let first = true,
      wall = null;
    const buildWall = () => {
      only();
      wall = element('handleTip label main', V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z), '');
      wall.offset = [0, -26];
    };
    dragTo(
      e,
      home => {
        if (first) {
          first = false;
          if (source) {
            S.duplicateInPlace();
            l = openChoice();
          }
          buildWall();
          Y = setupSnapping(l);
          seated =
            Y.var &&
            (Math.abs(b.min.z) < 0.01 || Y.look(2, V(), 0.1).some(t => t.kind === 'top' && Math.abs(t.f) < 0.01));
        }
        const q = G.plane(home, E3[2], p0);
        if (!q || q.distanceTo(p0) > 3000) return;
        h.copy(q.sub(p0));
        h.z = 0;
        if (home.shiftKey) {
          if (Math.abs(h.x) > Math.abs(h.y)) h.y = 0;
          else h.x = 0;
        }
        h.x = cut(h.x);
        h.y = cut(h.y);
        deleteLine();
        const mate = G.pxmm(p0) * 7,
          touching = [];
        if (!home.ctrlKey)
          for (const i of [0, 1]) {
            if (home.shiftKey && !h.getComponent(i)) continue;
            const y = Y.var && nearest(Y.look(i, h, mate * 1.6), 0, Math.min(6, mate * 1.6));
            if (y) {
              h.setComponent(i, h.getComponent(i) + y.f);
              touching.push(y);
              continue;
            }
            const kn = [
              b.min.getComponent(i),
              (b.min.getComponent(i) + b.max.getComponent(i)) / 2,
              b.max.getComponent(i),
            ].map(v => v + h.getComponent(i));
            let wide = null;
            for (const k of dg) {
              const o = [k.min[i], (k.min[i] + k.max[i]) / 2, k.max[i]];
              for (const [m, n] of [
                [1, 1],
                [0, 0],
                [2, 2],
                [0, 2],
                [2, 0],
              ]) {
                const f = o[n] - kn[m];
                if (Math.abs(f) < mate && (!wide || Math.abs(f) < Math.abs(wide.f) - 0.001)) wide = { f, v: o[n], k };
              }
            }
            if (wide) {
              h.setComponent(i, h.getComponent(i) + wide.f);
              wide.i = i;
              const j = 1 - i,
                u = [
                  Math.min(wide.k.min[j], b.min.getComponent(j) + h.getComponent(j)) - 6,
                  Math.max(wide.k.max[j], b.max.getComponent(j) + h.getComponent(j)) + 6,
                ],
                z = 0.1;
              line(i ? [V(u[0], wide.v, z), V(u[1], wide.v, z)] : [V(wide.v, u[0], z), V(wide.v, u[1], z)], '#e0368c');
            }
          }
        // Yeni bir parçanın üstüne gelince azıcık yukarıda ya da aşağıda kaldıysa yüzüne oturur. Baştan üst üste duranlara dokunmaz: bırakılan boşluk bozulmasın
        if (!home.ctrlKey && Y.var) {
          const sz = Math.min(3, mate),
            c = Y.look(2, h, sz, id => !Y.head.has(id)).filter(t => t.kind === 'top'),
            y = nearest(c, 0, sz);
          if (y) {
            h.z = y.f;
            touching.push(y);
          } else if (
            seated &&
            b.min.z > 0.01 &&
            b.min.z < sz &&
            !Y.look(2, h, 0.1).some(t => t.kind === 'top' && Math.abs(t.f) < 0.01)
          )
            h.z = -b.min.z;
        }
        for (const y of touching) Y.draw(y);
        previewMove(l, h);
        wall.textContent = `X ${different(h.x)}   Y ${different(h.y)}${h.z ? `   Z ${different(h.z)}` : ''} mm`;
        status(
          touching.length
            ? `${S.lookup(touching[0].id).name} parçasına değiyor. Ctrl: yapışmadan taşı`
            : wall.textContent,
        );
      },
      arrow => {
        slide.set(0, 0, 0);
        deleteLine();
        if (source && !first) {
          if (arrow) {
            move(l, h);
            S.processFeature(once);
          } else {
            S.lastDuplicate = null;
            S.rotation(once);
            S.selected = new Set(oldSelection);
            S.draw();
            return;
          }
        } else if (arrow && h.length() > 1e-6) S.modify(() => move(l, h));
        else S.draw();
        S.released(l);
      },
    );
  }

  // --- döndürme
  function startTurn(e, l, i, b) {
    const m = b.getCenter(V()),
      h = ring(b, i, 34),
      n = E3[i],
      look = G.cam.position.clone().sub(h.m).normalize(),
      lying = Math.abs(look.dot(n)) < 0.12,
      [mx, my] = G.projection(h.m),
      r = G.rn.domElement.getBoundingClientRect(),
      u = E3[(i + 1) % 3],
      v = E3[(i + 2) % 3],
      yn = Math.sign(look.dot(n)) || 1;
    const angle = home => {
      const q = lying ? null : G.plane(home, n, h.m);
      if (!q) return -Math.atan2(home.clientY - r.top - my, home.clientX - r.left - mx) * yn;
      q.sub(h.m);
      return Math.atan2(q.dot(v), q.dot(u));
    };
    const a0 = angle(e),
      once = {};
    l.forEach(id => {
      const s = S.last.get(id);
      once[id] = { q: new THREE.Quaternion(...eulerToQuaternion(s.value.rotation)), k: array(s.value.position) };
    });
    let A = 0;
    only();
    const g = sv('g', { class: 'protractor' }),
      ringCircle = sv('path', { class: 'ringCircle' }, g),
      centreLine = sv('path', { class: 'centreLine' }, g),
      sector = sv('path', { class: 'sector' }, g),
      top = sv('circle', { r: 10 }, g),
      wall = element(
        'handleTip label main',
        () => {
          const q = traceState(h.p(a0 + (A * Math.PI) / 180)),
            L = Math.hypot(q[0] - mx, q[1] - my) || 1;
          return [q[0] + ((q[0] - mx) / L) * 44, q[1] + ((q[1] - my) / L) * 30, q[2]];
        },
        '0°',
      );
    current.push(() => {
      const c = q => traceState(h.p(q));
      ringCircle.setAttribute(
        'd',
        path(
          Array.from({ length: 96 }, (_, q) => c((q * Math.PI) / 48)),
          true,
        ),
      );
      centreLine.setAttribute(
        'd',
        Array.from({ length: 72 }, (_, q) => {
          const t = a0 + (q * Math.PI) / 36,
            p = h.p(t),
            y = p
              .clone()
              .sub(h.m)
              .multiplyScalar(q % 3 ? 0.035 : 0.075);
          return path([traceState(p), traceState(p.clone().add(y))]);
        }).join(''),
      );
      const s = (A * Math.PI) / 180,
        N = Math.max(2, Math.ceil(Math.abs(A) / 4));
      sector.setAttribute(
        'd',
        path([traceState(h.m), ...Array.from({ length: N + 1 }, (_, q) => c(a0 + (s * q) / N))], true),
      );
      const q = c(a0 + s);
      top.setAttribute('cx', q[0]);
      top.setAttribute('cy', q[1]);
    });
    G.paint();
    dragTo(
      e,
      home => {
        let f = ((angle(home) - a0) * 180) / Math.PI;
        f = ((f + 540) % 360) - 180;
        const k = home.shiftKey ? 1 : 15;
        A = Math.round(f / k) * k || 0;
        const q = new THREE.Quaternion().setFromAxisAngle(n, (A * Math.PI) / 180),
          mt = new THREE.Matrix4()
            .makeTranslation(m)
            .multiply(new THREE.Matrix4().makeRotationFromQuaternion(q))
            .multiply(new THREE.Matrix4().makeTranslation(m.clone().negate()));
        l.forEach(id => G.previewIt(id, mt));
        wall.textContent = `${A}°`;
        G.paint();
        status(`${ROTATE[i]}: ${A}° (Shift: 1° adım)`);
      },
      arrow => {
        if (arrow && A) {
          learned('rotation');
          S.modify(() => {
            const q = new THREE.Quaternion().setFromAxisAngle(n, (A * Math.PI) / 180);
            for (const id of l) {
              const d = S.lookup(id),
                o = once[id];
              d.rotation = quaternionToEuler(q.clone().multiply(o.q).toArray()).map(round);
              const k = o.k.clone().sub(m).applyQuaternion(q).add(m).sub(o.k);
              d.position = [0, 1, 2].map(j => movedValue(d.position?.[j] ?? 0, k.getComponent(j)));
            }
          });
        } else S.draw();
      },
    );
  }

  // --- hizalama
  function setupAlign(l) {
    const ref = anchorId && S.selected.has(anchorId) ? unionBoxes([anchorId]) : unionBoxes(l),
      b = unionBoxes(l),
      take = (q, i, n) =>
        n === 1
          ? (q.min.getComponent(i) + q.max.getComponent(i)) / 2
          : n
            ? q.max.getComponent(i)
            : q.min.getComponent(i);
    const difference = (i, n) =>
      l
        .filter(id => id !== anchorId && !S.lookup(id).locked)
        .map(id => {
          const v = V();
          v.setComponent(i, take(ref, i, n) - take(unionBoxes([id]), i, n));
          return [id, v];
        });
    const g = G.pxmm(b.getCenter(V())) * 30,
      P = [
        n => V(take(ref, 0, n), b.min.y - g, 0),
        n => V(b.max.x + g, take(ref, 1, n), 0),
        n => V(b.min.x - g * 0.7, b.max.y + g * 0.7, take(ref, 2, n)),
      ],
      name = [
        ['Sola', 'Ortaya', 'Sağa'],
        ['Öne', 'Ortaya', 'Arkaya'],
        ['Alta', 'Ortaya', 'Üste'],
      ];
    P.forEach((f, i) =>
      [0, 1, 2].forEach(n => {
        const e = element('handleTip point', f(n), '', { title: `${name[i][n]} hizala` }),
          back = () => {
            l.forEach(id => G.previewIt(id, new THREE.Matrix4()));
          };
        if (difference(i, n).every(([, v]) => v.length() < 0.001)) e.classList.add('ok');
        e.onpointerenter = () => {
          difference(i, n).forEach(([id, v]) => G.previewIt(id, new THREE.Matrix4().makeTranslation(v)));
          status(`${name[i][n]} hizala`);
        };
        e.onpointerleave = back;
        e.onpointerdown = home => home.stopPropagation();
        e.onclick = () => {
          const q = difference(i, n);
          S.modify(() => q.forEach(([id, v]) => move([id], v)));
        };
      }),
    );
    status(
      anchorId
        ? `${S.lookup(anchorId).name} yerinde kalır, ötekiler ona hizalanır`
        : 'Bir noktaya tıkla. Sabit kalacak parçayı seçmek için parçaya tıkla',
    );
  }
  // --- aynalama
  function setupMirror(l) {
    const b = unionBoxes(l),
      m = b.getCenter(V());
    [
      ['x', V(b.max.x, m.y, b.min.z), '⟷'],
      ['y', V(m.x, b.min.y, b.min.z), '⟷'],
      ['z', V(b.min.x, b.min.y, m.z), '↕'],
    ].forEach(([a, p, arrow], i) => {
      const e = element('handleTip mirrorAxis', p, `${arrow} ${a.toUpperCase()}`, {
        title: `${a.toUpperCase()} ekseninde aynala`,
      });
      e.outward = m;
      e.nudge = 34;
      e.onpointerdown = home => home.stopPropagation();
      e.onclick = () => S.modify(() => mirrorPart(l, a, m.getComponent(i)));
    });
    status('Yönü seç');
  }
  function mirrorPart(l, a, c) {
    const i = AXIS.indexOf(a);
    for (const id of l) {
      const d = S.lookup(id),
        s = S.last.get(id),
        y = mirrorMerge(eulerToQuaternion(s.value.rotation), d.mirrorAxis, a);
      d.rotation = quaternionToEuler(y.q).map(round);
      d.mirrorAxis = y.mirrorAxis;
      if (!d.mirrorAxis) delete d.mirrorAxis;
      d.position = [0, 1, 2].map(j => movedValue(d.position?.[j] ?? 0, j === i ? 2 * (c - s.value.position[i]) : 0));
    }
  }

  // --- cetvel
  let measure = null;
  function showMeasure(o) {
    if (!o && !measure) return;
    measure = o;
    measurement = o?.point || [];
    if (mode === 'measure' || !o) build();
  }
  function drawMeasurement() {
    if (!measure) return;
    for (const p of measurement) element('handleTip dimensionDot', p);
    const h = measure.above;
    if (h) {
      element('handleTip dimensionDot above', h.p);
      if (!measure.search) element('handleTip sizeTag onTop', h.p, h.name).nudge = 0;
    }
    const end = measurement.length === 2 ? measurement : measure.search ? [measurement[0], measure.search] : null;
    if (!end) return;
    const [a, b] = end,
      m = a.clone().add(b).multiplyScalar(0.5),
      f = b.clone().sub(a);
    line([a, b], '#e0368c');
    if (f.length() > 0.005)
      element(
        'handleTip label size',
        m,
        `${write(f.length())} mm` +
          (measurement.length === 2
            ? `<small>X ${write(Math.abs(f.x))} · Y ${write(Math.abs(f.y))} · Z ${write(Math.abs(f.z))}</small>`
            : ''),
      );
  }

  G.after.push(settle);
  return {
    build,
    settle,
    startBody,
    showMeasure,
    unionBoxes,
    move,
    mirrorPart,
    get mode() {
      return mode;
    },
    set mode(k) {
      mode = k;
      anchorId = null;
      modeChanged(k);
      build();
    },
    anchor(id) {
      anchorId = anchorId === id ? null : id;
      build();
    },
    get lasts() {
      return !!lasts;
    },
    set isOpen(v) {
      isOpen = v;
      build();
    },
  };
}
