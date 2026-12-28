// Akıllı vida penceresi: yüze tıklanınca vida, somun ve yuvaları birlikte yerleştirir. Hesap src/fasteners/engine.js içindedir.
import { THREE, V } from '../viewport/scene.js';
import { METRIC_SIZES } from '../parts/primitives.js';
import { LENGTHS, SOCKET_HEADS, SOCKET_ENDS } from '../parts/fasteners.js';
import {
  account,
  layers,
  placeIt,
  refresh,
  groupMembers,
  metals,
  circles,
  overflow,
  direction,
  DEFAULTS,
} from './engine.js';
import { eulerToQuaternion, quaternionToEuler } from '../core/tree.js';
import { topology } from '../kernel/topology.js';
import { getMesh } from '../kernel/operations.js';
const E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  },
  write = v => String(Math.round(v * 100) / 100).replace('.', ',');
export function setupScrew({ S, G, K, status, step, preference, newId, finished, busy }) {
  const p = document.querySelector('#screwPanel'),
    ghostGroup = new THREE.Group(),
    memory = new Map();
  G.top.add(ghostGroup);
  let a = null,
    waitFor = 0,
    lastE = null;
  const firstB = () => {
    try {
      const b = { ...DEFAULTS, ...JSON.parse(preference('screw') || '{}') };
      return METRIC_SIZES.includes(b.m) && SOCKET_HEADS[b.head] && SOCKET_ENDS[b.end] ? b : { ...DEFAULTS };
    } catch {
      return { ...DEFAULTS };
    }
  };
  const know = d => {
    const s = S.last.get(d.id);
    if (!s?.m) return null;
    let q = memory.get(s.no);
    if (!q) {
      if (memory.size > 40) memory.clear();
      q = { mesh: K.mesh(s.m) };
      if (s.m.numTri() < 150000) q.circle = circles(topology(getMesh(s.m)));
      memory.set(s.no, q);
    }
    return q;
  };
  const solids = () =>
    S.doc.nodes
      .filter(d => !d.hidden && d.operation !== 'hole' && !d.metal && S.last.get(d.id)?.m)
      .map(d => ({ id: d.id, d, ...know(d) }));
  const cleanUp = () => {
    for (const m of [...ghostGroup.children]) G.plug(m);
    G.paint();
  };
  // Farenin altındaki yer: önce delik ağzı ya da silindir ortası, yoksa yüzün kendisi
  function target(e) {
    const v = G.hitTest(e),
      r = G.rn.domElement.getBoundingClientRect(),
      mx = e.clientX - r.left,
      my = e.clientY - r.top,
      k = solids(),
      cam = G.cam.position,
      m = +a.b.m;
    const toName = [];
    for (const q of k)
      for (const c of q.circle || []) {
        const C = V(...c.c),
          n = V(...c.n),
          long = cam.distanceTo(C);
        if (c.r > m * 4 || n.dot(cam.clone().sub(C)) <= 0 || (v && cam.distanceTo(v.point) < long - c.r - 1)) continue;
        const [x, y] = G.projection(C);
        if (Math.hypot(x - mx, y - my) <= (c.hole ? Math.max(9, c.r / G.pxmm(C)) : 11))
          toName.push({ id: q.id, o: c.c, n: c.n, long, middle: true });
      }
    toName.sort((x, y) => x.long - y.long);
    const vd = v && S.lookup(v.id);
    if (vd?.metal && !toName.length) return { metal: vd };
    if (vd && k.some(q => q.id === v.id)) {
      const n = v.normal.clone();
      for (const i of [0, 1, 2]) if (Math.abs(n.getComponent(i)) < 1e-4) n.setComponent(i, 0);
      n.normalize();
      const o = v.point.toArray(),
        s = step(),
        wide = [0, 1, 2].find(i => Math.abs(n.getComponent(i)) > 0.999);
      if (s && wide !== undefined) for (const i of [0, 1, 2]) if (i !== wide) o[i] = Math.round(o[i] / s) * s;
      toName.push({ id: v.id, o, n: n.toArray() });
    }
    for (const q of toName) {
      const n = q.n.map(x => -x || 0),
        layer = layers(k, q.id, q.o, n, m);
      if (layer.length) return { ...q, n, layer, k };
    }
    return null;
  }
  const tryOut = h => {
    try {
      return {
        ...h,
        s: account(
          a.b,
          h.layer.map(k => k.t),
        ),
      };
    } catch (e) {
      return { ...h, fail: e.message };
    }
  };
  function walk(e) {
    lastE = { clientX: e.clientX, clientY: e.clientY };
    if (waitFor) return;
    waitFor = requestAnimationFrame(() => {
      waitFor = 0;
      if (!a || !lastE) return;
      const h = target(lastE);
      cleanUp();
      G.rn.domElement.style.cursor = h ? 'pointer' : 'crosshair';
      if (!h || h.metal) return info(null);
      const d = tryOut(h);
      if (!d.fail) ghost(d);
      info(d);
    });
  }
  function ghost({ o, n, layer, s }) {
    const q = direction(n),
      l = [
        { d: { id: 'h', type: 'screwPocket', p: s.socket, color: '#888888' }, o, q, hole: true },
        ...metals({ g: '', no: 0, layer: layer.map(k => k.t), b: a.b }, o, q, () => 'h').map(d => ({
          d,
          o: d.position,
          q,
        })),
      ];
    for (const x of l)
      try {
        const r = K.single({ ...x.d, position: [0, 0, 0], rotation: [0, 0, 0] }),
          m = G.makeMesh(G.getGeometry(K, r.no, r.m), x.d, { hole: x.hole, temporary: true });
        m.material.depthTest = false;
        m.renderOrder = 14;
        m.matrix.compose(V(...x.o), new THREE.Quaternion(...x.q), V(1, 1, 1));
        m.matrixWorldNeedsUpdate = true;
        ghostGroup.add(m);
      } catch {}
    G.paint();
  }
  const names = h => h.layer.map(k => `${S.lookup(k.id)?.name || 'Parça'} ${write(k.t)} mm`).join(' + ');
  function info(h) {
    const y = p.querySelector('.screwInfo');
    if (!y) return;
    y.className = 'screwInfo' + (h?.fail ? ' motionWarning' : '');
    y.textContent = !h
      ? a.number
        ? `${a.number} vida yerleşti. Yenisi için yüze tıkla, eskisini değiştirmek için vidaya tıkla`
        : 'Vidanın gireceği yüze ya da var olan bir deliğe tıkla'
      : h.fail || `${names(h)}${h.s.len ? `. M${a.b.m.replace('.', ',')}×${h.s.len}` : ''}`;
  }
  // Yeni listeyi denetleyip tek adımda belgeye yazar
  function put(y) {
    if (S.previewing || busy()) throw new Error('Önce açık aracı kapat');
    const old = new Set(S.doc.nodes);
    for (const d of y) if (!old.has(d)) K.single(d, S.doc.vars);
    S.modify(() => {
      S.doc.nodes = y;
      S.selected = new Set();
    });
    tally();
    finished();
  }
  const numbersList = () => new Set(groupMembers(S.doc.nodes, a.g).map(d => d.screwRef.no)),
    tally = () => {
      const n = numbersList();
      a.number = n.size;
      if (!n.has(a.no)) a.no = null;
    };
  function clickOn(e) {
    const h = target(e);
    if (!h) return status('Bir parçanın yüzüne tıkla');
    if (h.metal) {
      if (!h.metal.screwRef) return status(`${h.metal.name} akıllı vida ile eklenmemiş, sağdaki karttan değiştir`);
      return options(h.metal);
    }
    const d = tryOut(h);
    if (d.fail) {
      info(d);
      return status(d.fail, 1);
    }
    const no = Math.max(0, ...numbersList()) + 1;
    try {
      put(placeIt(S.doc.nodes, { o: h.o, n: h.n, layer: h.layer, b: a.b, g: a.g, no }, newId));
    } catch (x) {
      return status(`Vida yerleşmedi: ${x.message}`, 1);
    }
    a.no = no;
    a.ask = false;
    a.warning = [...d.s.warning];
    const first = h.k.find(q => q.id === h.layer[0].id),
      last = h.k.find(q => q.id === h.layer.at(-1).id);
    if (overflow(first.mesh, h.o, h.n, d.s.r + 0.4)) a.warning.push('Vida başı parçanın kenarına çok yakın');
    else if (overflow(last.mesh, h.o, h.n, d.s.r + 0.4, h.layer.reduce((t, k) => t + k.t, 0) - h.layer.at(-1).t + 0.1))
      a.warning.push('Alttaki parçada vidanın çevresi ince kalıyor');
    cleanUp();
    draw();
    status(`${names(h)}: M${a.b.m.replace('.', ',')} vida yerleşti`);
  }
  function options(d) {
    a.g = d.screwRef.g;
    a.no = d.screwRef.no;
    a.b = { ...d.screwRef.b };
    a.warning = [];
    a.ask = false;
    tally();
    draw();
  }
  function change(k, v) {
    const old = a.b;
    a.b = { ...a.b, [k]: v };
    if (k === 'm' || k === 'end' || k === 'head') a.b.len = 'auto';
    a.ask = false;
    tally();
    if (a.no !== null)
      try {
        const layer = groupMembers(S.doc.nodes, a.g).find(d => d.screwRef.no === a.no).screwRef.layer;
        a.warning = account(a.b, layer).warning;
        put(refresh(S.doc.nodes, a.g, a.b, newId, S.vars, a.no));
        a.ask = different().length > 0;
      } catch (e) {
        a.b = old;
        status(e.message, 1);
        a.warning = [e.message];
        return draw();
      }
    preference('screw', JSON.stringify({ ...a.b, len: 'auto' }));
    draw();
  }
  const different = () => [
    ...new Set(
      groupMembers(S.doc.nodes, a.g)
        .filter(d => d.screwRef.no !== a.no && JSON.stringify(d.screwRef.b) !== JSON.stringify(a.b))
        .map(d => d.screwRef.no),
    ),
  ];
  function draw() {
    const box = (name, l, k) => {
        const s = E(
          'select',
          { ariaLabel: name, onchange: () => change(k, s.value) },
          ...l.map(([v, t]) => new Option(t, v)),
        );
        s.value = a.b[k];
        return E('label', { className: 'fields' }, E('span', { textContent: name }), s);
      },
      n = a.ask ? different().length : 0;
    const question = n
      ? [
          E(
            'div',
            { className: 'screwAsk' },
            E('p', { textContent: `Öteki ${n} vidayı da böyle değiştireyim mi?` }),
            E('button', {
              className: 'main',
              textContent: 'Hepsini değiştir',
              onclick: () => {
                try {
                  put(refresh(S.doc.nodes, a.g, a.b, newId, S.vars));
                  a.ask = false;
                  status(`${a.number} vida birlikte değişti`);
                } catch (e) {
                  status(`Hepsi değişmedi: ${e.message}`, 1);
                }
                draw();
              },
            }),
            E('button', {
              textContent: 'Yalnız bunu',
              onclick: () => {
                a.ask = false;
                draw();
              },
            }),
          ),
        ]
      : [];
    p.replaceChildren(
      E('h2', { textContent: a.no !== null ? 'Vidayı değiştir' : 'Akıllı vida' }),
      E('p', { className: 'screwInfo' }),
      box(
        'Çap',
        METRIC_SIZES.map(m => [m, 'M' + m.replace('.', ',')]),
        'm',
      ),
      box('Baş', Object.entries(SOCKET_HEADS), 'head'),
      box('Tutunma', Object.entries(SOCKET_ENDS), 'end'),
      box('Boy', [['auto', 'Kendisi seçsin'], ...LENGTHS.map(b => [String(b), `${b} mm`])], 'len'),
      E(
        'label',
        { className: 'fields' },
        E('span', { textContent: 'Vida ve somunu göster' }),
        E('input', { type: 'checkbox', checked: a.b.add, onchange: e => change('add', e.target.checked) }),
      ),
      ...question,
      ...(a.warning || []).map(t => E('p', { className: 'motionWarning', textContent: t })),
      E('p', { className: 'screwNote', textContent: 'Vida ve somun satın alınır, STL çıktısına girmez.' }),
      E('button', { className: 'panelDone', textContent: 'Bitti', onclick: close }),
    );
    info(null);
  }
  function open() {
    if (a) return close();
    if (S.previewing || busy()) return;
    const d = S.selected.size === 1 && S.lookup([...S.selected][0]);
    a = { g: 'v' + newId(), no: null, b: firstB(), number: 0, warning: [], ask: false };
    if (d?.screwRef) {
      a.g = d.screwRef.g;
      a.no = d.screwRef.no;
      a.b = { ...d.screwRef.b };
      tally();
    }
    S.selected = new Set();
    S.refresh();
    p.hidden = false;
    draw();
    finished();
    status('Vidanın gireceği yüze tıkla. Esc: bitir');
  }
  function close() {
    if (!a) return;
    a = null;
    lastE = null;
    cleanUp();
    p.hidden = true;
    G.rn.domElement.style.cursor = '';
    finished();
  }
  S.listenTo(() => {
    if (a) {
      const n = a.no,
        s = a.number;
      tally();
      const v = a.no !== null && groupMembers(S.doc.nodes, a.g).find(d => d.screwRef.no === a.no).screwRef.b,
        difference = v && JSON.stringify(v) !== JSON.stringify(a.b);
      if (difference) a.b = { ...v };
      if (difference || n !== a.no || s !== a.number) {
        a.ask = false;
        a.warning = [];
        draw();
      }
    }
  });
  return { open, close, walk, clickOn, isOpen: () => !!a };
}
