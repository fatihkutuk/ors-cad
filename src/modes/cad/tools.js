// Kenar ve yüz seçerek çalışan aletler: yuvarla, pah, çek, eğim, içini boşalt, böl, çakışma.
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { THREE, V, SELECTION } from '../../viewport/scene.js';
import { topology, findFace } from '../../kernel/topology.js';
import { getMesh } from '../../kernel/operations.js';
import { toLocal as toLocal } from '../../core/document.js';
import { eulerToQuaternion } from '../../core/tree.js';
import { movedValue } from '../../core/dimensions.js';
const $ = s => document.querySelector(s),
  round = v => Math.round(v * 1000) / 1000 || 0,
  caption = v => String(round(v)).replace('.', ',');
const PRESETS = {
  fillet: [0.5, 1, 1.5, 2, 3, 5],
  chamfer: [0.5, 1, 1.5, 2, 3, 5],
  shell: [0.8, 1.2, 1.6, 2, 2.4, 3],
  taper: [1, 2, 3, 5, 10, 15],
};
const NAME = {
    fillet: 'Kenar yuvarla',
    chamfer: 'Pah kır',
    pull: 'Yüzü çek',
    taper: 'Yüze eğim ver',
    shell: 'İçini boşalt',
    split: 'Parçayı böl',
    drawOnFace: 'Yüze çiz',
  },
  ASK = {
    taper: 'Eğilecek yan yüzlere tıkla',
    drawOnFace: 'Üstüne çizilecek yüze tıkla. Boşluğa tıkla: tablaya çiz',
    fillet: 'Yuvarlanacak kenarlara tıkla',
    chamfer: 'Pah kırılacak kenarlara tıkla',
    pull: 'Yüzü tutup sürükle ya da tıklayıp ölçü yaz',
    shell: 'Açık kalacak yüzlere tıkla',
  };
export function setupTools({ sketchOnFace, S, G, K, T, status, step, finished, withNewIds, uniqueName }) {
  let a = null;
  const last = { fillet: 2, chamfer: 1, shell: 2, pull: 5, taper: 3 },
    cache = new Map(),
    p = $('#tool'),
    lineGroup = new THREE.Group();
  G.top.add(lineGroup);
  function topo(id) {
    const s = S.last.get(id);
    if (!s?.m) return null;
    const k = a?.id === id && a.base ? a.base : s;
    if (!cache.has(k.no)) {
      if (cache.size > 12) cache.clear();
      if (k.m.numTri() > 150000) return null;
      cache.set(k.no, topology(getMesh(k.m)));
    }
    return cache.get(k.no);
  }
  const erase = () => {
    for (const c of [...lineGroup.children]) {
      c.geometry.dispose();
      c.material.dispose();
      lineGroup.remove(c);
    }
  };
  function thick(l, color, w = 4) {
    const g = new LineSegmentsGeometry().setPositions(l.flat()),
      m = new LineSegments2(g, new LineMaterial({ color: color, linewidth: w, depthTest: false, transparent: true }));
    m.material.resolution.set(G.rn.domElement.clientWidth, G.rn.domElement.clientHeight);
    m.renderOrder = 12;
    lineGroup.add(m);
  }
  const chainLine = (t, z) => z.point.slice(1).flatMap((n, i) => [t.P[z.point[i]], t.P[n]]),
    ringLine = y => y.ring.flatMap(h => h.flatMap((q, i) => [q, h[(i + 1) % h.length]]));
  // Eğilmiş yüzün önizlemedeki yeni yeri: sabit kenarda, yeni yönde aranır
  function tiltedFace(s) {
    const g = S.last.get(a.id);
    if (!g?.m || g.m.numTri() > 40000) return null;
    const n = V(...s.y.n),
      z = V(0, 0, 1).applyQuaternion(new THREE.Quaternion(...eulerToQuaternion(g.value.rotation))),
      bounds = z.addScaledVector(n, -n.dot(z)).normalize(),
      P = s.y.ring.flat().map(q => V(...q)),
      h = P.map(q => q.dot(bounds)),
      end = a.top ? Math.max(...h) : Math.min(...h),
      A = (S.number(a.value) * Math.PI) / 180,
      fixed = P.filter((_, i) => Math.abs(h[i] - end) < 0.01),
      o = fixed.reduce((t, q) => t.add(q), V()).divideScalar(fixed.length);
    const yn = n
        .clone()
        .multiplyScalar(Math.cos(A))
        .addScaledVector(bounds, (a.top ? -1 : 1) * Math.sin(A)),
      y = findFace(topology(getMesh(g.m)), o.toArray(), yn.toArray());
    return y?.triangle.length && V(...y.n).dot(yn) > 0.999 && y.far < 0.5 ? y : null;
  }
  function draw(above) {
    erase();
    if (!a) return;
    const l = a.selection,
      fresh = a.kind === 'taper' && a.is ? l.map(tiltedFace) : [];
    for (const [i, s] of l.entries())
      if (fresh[i]) {
        thick(ringLine(s.y), '#8794a3', 1.5);
        thick(ringLine(fresh[i]), '#e4672b', 4);
      } else thick(s.z ? chainLine(a.t, s.z) : ringLine(s.y), '#e4672b', 4);
    if (above) thick(above.z ? chainLine(above.t, above.z) : ringLine(above.y), SELECTION, 5);
    G.paint();
  }

  // Fareye en yakın kenar zinciri (ekranda 13 piksel içinde, kameraya yakın olan)
  function findEdge(e) {
    const r = G.rn.domElement.getBoundingClientRect(),
      mx = e.clientX - r.left,
      my = e.clientY - r.top,
      v = G.hitTest(e),
      id = a.id || v?.id || (S.selected.size === 1 ? [...S.selected][0] : null);
    if (!id || S.lookup(id)?.locked) return null;
    const t = topo(id);
    if (!t) return null;
    let wide = null;
    const E = new Map(),
      trace = i => {
        let q = E.get(i);
        if (!q) {
          q = G.projection(V(...t.P[i]));
          E.set(i, q);
        }
        return q;
      };
    t.chain.forEach(z => {
      for (let j = 1; j < z.point.length; j++) {
        const A = trace(z.point[j - 1]),
          B = trace(z.point[j]),
          dx = B[0] - A[0],
          dy = B[1] - A[1],
          q = Math.max(0, Math.min(1, ((mx - A[0]) * dx + (my - A[1]) * dy) / (dx * dx + dy * dy || 1))),
          u = Math.hypot(mx - A[0] - dx * q, my - A[1] - dy * q);
        if (u > 13) continue;
        const d = G.cam.position.distanceTo(V(...t.P[z.point[j - 1]]).lerp(V(...t.P[z.point[j]]), q)),
          score = u + d * 0.25;
        if (!wide || score < wide.score)
          wide = { score, z, t, id, point: V(...t.P[z.point[j - 1]]).lerp(V(...t.P[z.point[j]]), 0.5) };
      }
    });
    return wide;
  }
  function selectFace(e) {
    const v = G.hitTest(e);
    if (!v || (a?.id && v.id !== a.id && a.kind !== 'pull') || S.lookup(v.id)?.locked) return null;
    const s = S.last.get(v.id);
    if (!s) return null;
    if (!cache.has(s.no)) {
      if (s.m.numTri() > 150000) return null;
      cache.set(s.no, topology(getMesh(s.m)));
    }
    const t = cache.get(s.no),
      y = findFace(t, v.point.toArray(), v.normal.toArray());
    return y && y.triangle.length ? { y, t, id: v.id, point: v.point, normal: V(...y.n) } : null;
  }

  // Dünya noktasını parçanın kendi kutusundaki orana çevirir
  const toLocalValue = (d, point, normal) => toLocal(K, d, S.doc.vars, S.vars, point.toArray(), normal);
  function lock(id) {
    a.id = id;
    a.d0 = structuredClone(S.lookup(id));
    const s = S.last.get(id);
    a.base = { m: s.m, no: s.no };
    a.t = topo(id);
    if (!S.selected.has(id) || S.selected.size > 1) {
      S.selected = new Set([id]);
      S.draw();
    }
  }
  function apply(is) {
    try {
      S.put({ ...structuredClone(a.d0), features: [...(a.d0.features || []), is] });
      S.light([a.id]);
      a.fail = null;
      status('');
      return true;
    } catch (e) {
      a.fail = e.message;
      S.put(structuredClone(a.d0));
      S.light([a.id]);
      status(e.message, 1);
      return false;
    }
  }
  function renew() {
    if (!a.id || a.kind === 'split') return;
    const v = S.number(a.value);
    const is =
      a.kind === 'pull'
        ? { t: 'pull', m: a.value, y: a.selection.map(s => [s.place.o, s.place.n]) }
        : a.kind === 'taper'
          ? { t: 'taper', a: a.value, y: a.selection.map(s => [s.place.o, s.place.n]), ...(a.top ? { top: true } : {}) }
          : a.kind === 'shell'
            ? { t: 'shell', wall: a.value, y: a.selection.map(s => [s.place.o, s.place.n]) }
            : { t: a.kind, r: a.value, k: a.selection.map(s => s.place.o) };
    if ((!a.selection.length && a.kind !== 'shell') || !Number.isFinite(v)) {
      S.put(structuredClone(a.d0));
      S.light([a.id]);
      a.is = null;
    } else a.is = apply(is) ? is : null;
    draw();
    tally();
  }
  const tally = () => {
    const e = p.querySelector('.tally');
    if (e)
      e.textContent =
        a.kind === 'shell'
          ? a.selection.length
            ? `${a.selection.length} yüz açık`
            : 'Kapalı boşluk'
          : a.selection.length
            ? `${a.selection.length} ${a.kind === 'pull' || a.kind === 'taper' ? 'yüz' : 'edge'} seçili`
            : ASK[a.kind];
    const i = p.querySelector('input');
    if (i && document.activeElement !== i && a.value != null) i.value = caption(a.value);
    p.querySelectorAll('.quick button').forEach(b => b.classList.toggle('isOpen', +b.dataset.v === a.value));
  };

  function startUp(kind, size) {
    if (a?.kind === kind && size == null) return close(false);
    if (a) close(a.is ? true : false);
    T.mode = 'normal';
    if (kind === 'split' && S.selected.size !== 1) return status('Bölmek için tek parça seç', 1);
    a = { kind, selection: [], once: S.instant(), value: size > 0 ? size : last[kind], id: null, is: null };
    T.isOpen = false;
    dialog();
    if (kind === 'split') {
      lock([...S.selected][0]);
      a.e = 0;
      a.o = 50;
      a.dowelPin = 0;
      drawSplit();
    } else if (kind === 'shell' && S.selected.size === 1) {
      lock([...S.selected][0]);
      renew();
    }
    status(kind === 'split' ? 'Kesme yönünü ve yerini seç' : ASK[kind]);
    finished();
  }
  function dialog() {
    p.hidden = false;
    p.replaceChildren();
    const E = (t, o, ...c) => {
      const e = Object.assign(document.createElement(t), o);
      e.append(...c);
      return e;
    };
    p.append(E('div', { className: 'cardHeader' }, E('h2', { textContent: NAME[a.kind] })));
    if (a.kind === 'drawOnFace') {
      p.append(
        E('p', { className: 'tally', textContent: 'Çizeceğin yüze tıkla.' }),
        E('button', {
          className: 'main',
          textContent: 'Tablaya çiz',
          onclick: () => {
            close(false);
            sketchOnFace(null);
          },
        }),
        E('button', { textContent: 'Vazgeç', onclick: () => close(false) }),
      );
      return;
    }
    if (a.kind === 'split') {
      const g = E(
        'div',
        { className: 'group' },
        ...'XYZ'.split('').map((x, i) =>
          E('button', {
            textContent: x,
            className: i === 0 ? 'isOpen' : '',
            onclick: e => {
              a.e = i;
              [...g.children].forEach(b => b.classList.toggle('isOpen', b === e.target));
              drawSplit();
            },
          }),
        ),
      );
      p.append(
        E('p', { className: 'tally', textContent: 'Kesme yönünü ve yerini seç.' }),
        g,
        E(
          'label',
          {},
          'Yer',
          E('input', {
            type: 'range',
            min: 2,
            max: 98,
            value: 50,
            oninput: e => {
              a.o = +e.target.value;
              drawSplit();
            },
          }),
        ),
        E(
          'label',
          { className: 'fields' },
          E('span', { textContent: 'Geçme pimi' }),
          E(
            'select',
            {
              onchange: e => {
                a.dowelPin = +e.target.value;
              },
            },
            ...[
              [0, 'Yok'],
              [3, '3 mm'],
              [4, '4 mm'],
              [5, '5 mm'],
              [6, '6 mm'],
            ].map(([v, t]) => new Option(t, v)),
          ),
        ),
      );
    } else {
      const br = a.kind === 'taper' ? 'derece' : 'mm',
        i = E('input', { value: caption(a.value), inputMode: 'decimal', ariaLabel: NAME[a.kind] + ' ölçüsü' });
      i.oninput = () => {
        const t = i.value.trim().replace(',', '.');
        if (t && Number.isFinite(+t) && (a.kind === 'pull' || +t > 0)) {
          a.backlash = false;
          a.value = +t;
          if (a.kind !== 'pull') last[a.kind] = a.value;
          renew();
        } else a.backlash = true;
      };
      i.onkeydown = e => {
        e.stopPropagation();
        if (e.key === 'Enter') consent();
        if (e.key === 'Escape') close(false);
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          stepThrough(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey);
        }
      };
      const stepThrough = (y, large) => {
          a.backlash = false;
          a.value = round(a.value + y * (large ? 1 : 0.1));
          if (a.kind !== 'pull') last[a.kind] = a.value = Math.max(0.1, a.value);
          i.value = caption(a.value);
          renew();
          tally();
        },
        ab = (y, t, name) =>
          E('button', {
            textContent: t,
            title: `0,1 ${br} ${name}. Shift: 1 ${br}`,
            ariaLabel: `0,1 ${br} ${name}`,
            onclick: e => stepThrough(y, e.shiftKey),
          });
      i.addEventListener(
        'wheel',
        e => {
          e.preventDefault();
          stepThrough(e.deltaY < 0 ? 1 : -1, e.shiftKey);
        },
        { passive: false },
      );
      const bi = E('span', { className: 'unit' }, i);
      bi.dataset.b = a.kind === 'taper' ? '°' : 'mm';
      p.append(
        E('p', { className: 'tally' }),
        E(
          'label',
          { className: 'fields' },
          E('span', {
            textContent: { fillet: 'Yarıçap', chamfer: 'Pah', pull: 'Uzaklık', shell: 'Et kalınlığı', taper: 'Açı' }[
              a.kind
            ],
          }),
          bi,
        ),
        E('div', { className: 'stepper' }, ab(-1, '−', 'azalt'), ab(1, '+', 'artır')),
      );
      if (PRESETS[a.kind])
        p.append(
          E(
            'div',
            { className: 'quick' },
            ...PRESETS[a.kind].map(v => {
              const b = E('button', {
                textContent: caption(v),
                title: `${caption(v)} ${br}`,
                onclick: () => {
                  a.backlash = false;
                  a.value = last[a.kind] = v;
                  i.value = caption(v);
                  renew();
                  tally();
                },
              });
              b.dataset.v = v;
              return b;
            }),
          ),
        );
      tally();
    }
    if (a.kind === 'taper') {
      const g = E(
        'div',
        { className: 'group' },
        ...[
          ['Alt kenar sabit', false],
          ['Üst kenar sabit', true],
        ].map(([t, v]) =>
          E('button', {
            textContent: t,
            className: v ? '' : 'isOpen',
            onclick: e => {
              a.top = v;
              [...g.children].forEach(b => b.classList.toggle('isOpen', b === e.target));
              renew();
            },
          }),
        ),
      );
      p.append(g);
    }
    p.append(
      E('button', { className: 'main', textContent: a.kind === 'split' ? 'Böl' : 'Uygula', onclick: consent }),
      E('button', { textContent: 'Vazgeç', onclick: () => close(false) }),
    );
  }
  function consent() {
    if (a?.backlash) return status('Ölçü alanına bir sayı yaz', 1);
    close(true);
  }
  function close(accept) {
    if (!a) return;
    a.cleanUp?.();
    const q = a,
      split = q.kind === 'split' && accept;
    a = null;
    erase();
    p.hidden = true;
    T.isOpen = true;
    G.paint();
    if (split) {
      a = null;
      applySplit(q);
    } else if (accept && q.is) S.processFeature(q.once);
    else if (q.id) {
      S.rotation(q.once);
      if (accept && q.fail) status(q.fail, 1);
    } else S.draw();
    finished();
  }
  function walk(e) {
    if (!a || a.kind === 'split' || a.lasts) return;
    const u = a.kind === 'fillet' || a.kind === 'chamfer' ? findEdge(e) : selectFace(e);
    G.rn.domElement.style.cursor = u ? 'pointer' : 'crosshair';
    draw(u);
  }
  function press(e) {
    if (!a) return false;
    if (a.kind === 'split') return false;
    if (a.kind === 'drawOnFace') {
      const u = selectFace(e);
      close(false);
      sketchOnFace(u);
      return true;
    }
    const edge = a.kind === 'fillet' || a.kind === 'chamfer',
      u = edge ? findEdge(e) : selectFace(e);
    if (!u) return false;
    if (a.kind === 'pull') return pullPress(e, u);
    if (!a.id) lock(u.id);
    const d = a.d0;
    if (edge) {
      const i = a.selection.findIndex(s => s.z === u.z);
      if (i >= 0) a.selection.splice(i, 1);
      else {
        u.place = toLocalValue(d, u.point);
        a.selection.push(u);
      }
    } else if (a.kind === 'taper') {
      // eğilmiş yüz seçildiği yönden açı kadar sapmıştır; yeniden tıklanınca seçimden çıkar
      const c = Math.cos((S.number(a.value) * Math.PI) / 180),
        i = a.selection.findIndex(s => {
          const q = V(...s.y.n).dot(V(...u.y.n));
          return (
            (q > 0.9999 || (a.is && Math.abs(q - c) < 0.001)) &&
            Math.abs(
              V(...s.y.ring[0][0])
                .sub(u.point)
                .dot(V(...s.y.n)),
            ) < (q > 0.9999 ? 0.1 : 1e3)
          );
        });
      if (i >= 0) a.selection.splice(i, 1);
      else {
        u.place = toLocalValue(d, u.point, u.y.n);
        a.selection.push(u);
      }
    } else {
      const i = a.selection.findIndex(
        s =>
          s.y.n.every((n, j) => Math.abs(n - u.y.n[j]) < 0.001) &&
          Math.abs(
            V(...s.y.ring[0][0])
              .sub(V(...u.y.ring[0][0]))
              .dot(V(...u.y.n)),
          ) <
            2 * Math.abs(S.number(a.value)) + 0.1,
      );
      if (i >= 0) a.selection.splice(i, 1);
      else {
        u.place = toLocalValue(d, u.point, u.y.n);
        a.selection.push(u);
      }
    }
    renew();
    return true;
  }
  function pullPress(e, u) {
    if (a.is) {
      const o = a.once;
      S.processFeature(o);
      a.once = S.instant();
      a.selection = [];
      a.is = null;
      a.id = null;
      const y = selectFace(e);
      if (!y) return true;
      u = y;
    }
    a.id = null;
    lock(u.id);
    u.place = toLocalValue(a.d0, u.point, u.y.n);
    a.selection = [u];
    a.value = 0;
    const n = V(...u.y.n),
      t0 = G.onAxis(e, u.point, n) || 0,
      id = e.pointerId;
    a.lasts = true;
    draw();
    let order = 0,
      lastE = e;
    const o = a;
    const h = home => {
      if (home.pointerId !== id) return;
      lastE = home;
      if (!order)
        order = requestAnimationFrame(() => {
          order = 0;
          if (a !== o || !o.lasts) return;
          const t = G.onAxis(lastE, u.point, n);
          if (t == null) return;
          const k = step() || 0.1,
            m = round(Math.round((t - t0) / k) * k);
          if (m !== a.value) {
            a.value = m;
            renew();
            status(`${m > 0 ? 'Uzat' : 'Kısalt'} ${caption(Math.abs(m))} mm`);
          }
        });
    };
    const last2 = () => {
        cancelAnimationFrame(order);
        removeEventListener('pointermove', h);
        removeEventListener('pointerup', b);
        removeEventListener('pointercancel', c);
        o.lasts = false;
        o.cleanUp = null;
      },
      c = home => {
        if (home.pointerId === id) {
          last2();
          if (a === o) close(false);
        }
      },
      b = home => {
        if (home.pointerId !== id) return;
        last2();
        if (a !== o) return;
        if (!a.value) {
          a.value = last.pull;
          renew();
        }
        const i = p.querySelector('input');
        i.value = caption(a.value);
        i.focus();
        i.select();
      };
    a.cleanUp = last2;
    addEventListener('pointermove', h);
    addEventListener('pointerup', b);
    addEventListener('pointercancel', c);
    return true;
  }
  // --- bölme
  function drawSplit() {
    erase();
    const s = S.last.get(a.id);
    if (!s) return close(false);
    const { min, max } = s.size.box,
      i = a.e,
      c = min[i] + ((max[i] - min[i]) * a.o) / 100,
      j = (i + 1) % 3,
      k = (i + 2) % 3,
      q = [
        [min[j] - 5, min[k] - 5],
        [max[j] + 5, min[k] - 5],
        [max[j] + 5, max[k] + 5],
        [min[j] - 5, max[k] + 5],
      ].map(([x, y]) => {
        const v = [0, 0, 0];
        v[i] = c;
        v[j] = x;
        v[k] = y;
        return v;
      });
    thick(
      q.flatMap((v, n) => [v, q[(n + 1) % 4]]),
      SELECTION,
      3,
    );
    const g = new THREE.BufferGeometry().setFromPoints([q[0], q[1], q[2], q[0], q[2], q[3]].map(v => V(...v))),
      m = new THREE.Mesh(
        g,
        new THREE.MeshBasicMaterial({
          color: SELECTION,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
    m.renderOrder = 11;
    lineGroup.add(m);
    G.paint();
  }
  function applySplit(q) {
    const d = S.lookup(q.id),
      b = S.last.get(q.id)?.size.box;
    if (!d || !b) return status('Bölünecek parça artık yok', 1);
    let count = 0;
    const toWorld = [0, 1, 2].map(i => (b.min[i] + b.max[i]) / 2);
    toWorld[q.e] = b.min[q.e] + ((b.max[q.e] - b.min[q.e]) * q.o) / 100;
    const nw = [0, 0, 0];
    nw[q.e] = 1;
    const y = toLocalValue(d, V(...toWorld), nw),
      e = [0, 1, 2].find(i => Math.abs(y.n[i]) > 0.9999);
    if (e === undefined)
      return status(
        "Döndürülmüş parça bu yönde bölünemiyor. Önce başka bir parçayla birleştir ya da dönüşü 90°'nin katı yap",
        1,
      );
    const f = y.n[e] > 0,
      is = u => ({
        t: 'cut',
        e,
        o: Math.round(y.o[e] * 1e5) / 1e3,
        ...(q.dowelPin ? { dowelPin: q.dowelPin } : {}),
        ...(u ? { top: true } : {}),
      }),
      A = { ...structuredClone(d), features: [...(d.features || []), is(!f)] },
      B = withNewIds({ ...structuredClone(d), features: [...(d.features || []), is(f)] });
    try {
      const m = K.single(A, S.doc.vars).m;
      K.single(B, S.doc.vars);
      if (q.dowelPin) {
        const h = K.size(m).volumeOf,
          A0 = structuredClone(A);
        delete A0.features.at(-1).dowelPin;
        count = Math.max(
          1,
          Math.min(
            2,
            Math.round(
              (K.size(K.single(A0, S.doc.vars).m).volumeOf - h) / (Math.PI * (q.dowelPin / 2 + 0.15) ** 2 * 8),
            ),
          ),
        );
      }
    } catch (h) {
      return status(h.message, 1);
    }
    B.name = uniqueName(d.name);
    B.position[q.e] = movedValue(B.position[q.e], 6);
    S.modify(() => {
      S.put(A);
      S.doc.nodes.push(B);
      S.selected = new Set([A.id, B.id]);
      for (let i = 0; i < count; i++)
        S.doc.nodes.push(
          withNewIds({
            type: 'cylinder',
            name: uniqueName('Pim'),
            p: { d: q.dowelPin, z: 15, chamfer: 0.5 },
            position: [b.min[0] + 8 + i * (q.dowelPin + 6), b.min[1] - 10, 0],
            rotation: [0, 0, 0],
            color: '#8d97a0',
          }),
        );
    });
    status(
      q.dowelPin
        ? 'Bölündü. Pim yuvaları açıldı, ' + (count > 1 ? 'iki pim' : 'bir pim') + ' eklendi'
        : 'İki parçaya bölündü',
    );
  }
  // --- çakışma
  let overlapGroup = null;
  const clearCollision = () => {
    if (overlapGroup) {
      G.top.remove(overlapGroup);
      G.release(overlapGroup);
      overlapGroup = null;
      G.paint();
    }
  };
  function collision() {
    clearCollision();
    const l = S.doc.nodes.filter(
        d =>
          !d.hidden && d.operation !== 'hole' && S.last.get(d.id)?.m && (S.selected.size < 2 || S.selected.has(d.id)),
      ),
      b = [];
    if (l.length < 2) return status('Çakışma için en az iki katı parça gerekir', 1);
    overlapGroup = new THREE.Group();
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        const A = S.last.get(l[i].id),
          B = S.last.get(l[j].id),
          p = A.size.box,
          q = B.size.box;
        if ([0, 1, 2].some(n => p.min[n] >= q.max[n] || p.max[n] <= q.min[n])) continue;
        const x = A.m.intersect(B.m),
          v = x.isEmpty() ? 0 : x.volume();
        if (v > 0.01) {
          b.push(`${l[i].name} ve ${l[j].name}: ${caption(Math.round(v * 100) / 100)} mm³`);
          const { v: P, u } = K.mesh(x),
            g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.BufferAttribute(P, 3));
          g.setIndex(new THREE.BufferAttribute(u, 1));
          const m = new THREE.Mesh(
            g,
            new THREE.MeshBasicMaterial({ color: '#e01e1e', depthTest: false, transparent: true, opacity: 0.75 }),
          );
          m.renderOrder = 10;
          overlapGroup.add(m);
        }
        x.delete();
      }
    G.top.add(overlapGroup);
    G.paint();
    if (!b.length) {
      clearCollision();
      return status('Çakışan parça yok');
    }
    status(`${b.length} çakışma, kırmızıyla işaretli. ${b.slice(0, 2).join(' · ')}`, 1);
  }
  return { face: selectFace, startUp, close, walk, head: press, collision, clearCollision, active: () => a?.kind };
}
