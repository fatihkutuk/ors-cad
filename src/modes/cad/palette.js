// Parça kitaplığı: türler, tahtaya sürükleme ve yüzeye yerleştirme.
import { PARTS, PRESETS, GROUPS, solve } from '../../parts/index.js';
import { PART_GROUP, SETS, SET_GROUP, TOPICS } from '../../parts/mechanisms-core.js';
import ORDER from '../../assets/thumbnails.json';
import { THREE, V } from '../../viewport/scene.js';
import { eulerToQuaternion, quaternionToEuler } from '../../core/tree.js';
import { movedValue } from '../../core/dimensions.js';
import { icon } from '../../ui/icons.js';
const $ = s => document.querySelector(s),
  SU = 12,
  round = v => Math.round(v * 1000) / 1000 || 0;
export function thumbnail(t) {
  const i = ORDER.indexOf(t),
    e = document.createElement('i');
  e.className = 'partThumb';
  e.style.backgroundPosition = `${-(i % SU) * 80}px ${-Math.floor(i / SU) * 64}px`;
  return e;
}
export function setupPalette({
  S,
  G,
  K,
  T,
  status,
  add,
  createNode,
  step,
  suggestHole,
  sketchOn,
  findFace,
  sketchOnFace,
  finished,
  preference,
}) {
  const ONE = 'Öne çıkanlar',
    PICKS = [
      [
        'Hazır takımlar',
        ['set:vise', 'set:pistonPump', 'set:parallelGripper', 'set:iris', 'set:genevaDrive', 'set:dragChain'],
      ],
      ['Bağlantı', ['bolt', 'nut', 'threadedHole', 'boltHole', 'heatsetHole', 'dovetail']],
      [
        'Hareket',
        [
          'gear',
          'bevelGear',
          'worm',
          'planetarySet',
          'gt2Pulley',
          'bearingPocket',
          'shaftCoupler',
          'nema17Mount',
          'gear:hub',
        ],
      ],
      ['Gövde', ['projectBox', 'ioBox', 'bracket', 'flange', 'lProfile', 'corner2020']],
      ['Kart kutuları', ['enclosure:uno', 'enclosure:pi5', 'enclosure:esp32', 'io:uno', 'io:sensor', 'io:role4']],
      ['Hobi', ['enclosure', 'peristalticBody', 'droneArm', 'robotChassis', 'gripperJaw', 'hoseManifold']],
      ['Temel katılar', ['box', 'cylinder', 'pipe', 'prism', 'wedge', 'roundHole']],
    ];
  let group = preference('type') || ONE,
    movedOne = null;
  let endings = [];
  try {
    endings = JSON.parse(preference('endings') || '[]').filter(t => PARTS[t] || PRESETS[t]);
  } catch {
    /* bozuk kayıt */
  }
  if (![ONE, ...GROUPS].includes(group)) group = ONE;
  const options = $('#groupSelect');
  function board(t) {
    const P = PRESETS[t] || PARTS[t],
      b = document.createElement('button');
    b.title = P.name;
    b.dataset.t = t;
    b.append(thumbnail(t), Object.assign(document.createElement('span'), { textContent: P.name }));
    b.onpointerdown = e => {
      if (e.button) return;
      startPalette(e, t);
    };
    b.onclick = e => {
      if (b.dragged) {
        b.dragged = false;
        return;
      }
      add(t);
      if (e.detail) b.blur();
    };
    return b;
  }
  // Eskiz de listeden eklenir: tıkla, tablaya çiz; bir yüze bırak, o yüze çiz
  function sketchCard() {
    const b = document.createElement('button');
    b.title = 'Eskiz: tıkla ya da çizeceğin yüze bırak';
    b.dataset.t = 'sketch';
    b.innerHTML = `<i class="sketchImage">${icon('drawing', 34)}</i><span>Eskiz çiz</span>`;
    b.onpointerdown = e => {
      if (!e.button) startPalette(e, 'sketch');
    };
    b.onclick = () => {
      if (b.dragged) {
        b.dragged = false;
        return;
      }
      b.blur();
      sketchOn();
    };
    return b;
  }
  function draw() {
    const k = $('#palette');
    k.replaceChildren();
    options.value = group;
    const section = (name, l) => {
      if (!l.length) return;
      const d = document.createElement('div');
      d.className = 'cards';
      d.append(...l.map(board));
      if (name) k.append(Object.assign(document.createElement('h2'), { textContent: name }));
      k.append(d);
    };
    if (group === ONE || group === 'Temel') {
      const d = document.createElement('div');
      d.className = 'cards';
      d.append(sketchCard());
      if (group === ONE) k.append(Object.assign(document.createElement('h2'), { textContent: 'Çizim' }));
      k.append(d);
    }
    if (group === ONE) {
      section('Son kullanılanlar', endings.slice(0, 3));
      for (const [name, l] of PICKS) section(name, l);
    } else if (group === SET_GROUP) {
      for (const topic of Object.values(TOPICS))
        section(
          topic,
          Object.keys(PRESETS).filter(t => PRESETS[t].topic === topic),
        );
    } else if (group === PART_GROUP) {
      section(
        'Satın alınanlar',
        Object.keys(PARTS).filter(t => PARTS[t].group === group && !PARTS[t].set),
      );
      for (const [id, set] of Object.entries(SETS))
        section(
          set.name,
          Object.keys(PARTS).filter(t => PARTS[t].set === id),
        );
    } else {
      section(
        '',
        Object.keys(PARTS).filter(t => PARTS[t].group === group),
      );
      const h = Object.keys(PRESETS).filter(t => PRESETS[t].group === group);
      section(
        'Karta göre hazır',
        h.filter(t => t.startsWith('enclosure:')),
      );
      section(
        'İşe göre hazır',
        h.filter(t => !t.startsWith('enclosure:')),
      );
    }
  }
  const open = g => {
    group = g;
    preference('type', g);
    draw();
    $('#palette').scrollTop = 0;
  };
  options.append(
    ...[ONE, ...GROUPS].map(
      g =>
        new Option(
          g === ONE
            ? g
            : `${g} (${Object.values(g === SET_GROUP ? PRESETS : PARTS).filter(P => P.group === g).length})`,
          g,
        ),
    ),
  );
  options.onchange = () => open(options.value);

  // --- yerleştirme: taslak parça farenin altındaki yüzeye oturur
  function begin(d, extra) {
    let r;
    try {
      r = K.single({ ...d, position: [0, 0, 0], rotation: extra.rotation || [0, 0, 0] }, S.doc.vars);
    } catch (e) {
      status(e.message, 1);
      return false;
    }
    const m = G.makeMesh(G.getGeometry(K, r.no, r.m), d, { hole: d.operation === 'hole', temporary: true }),
      b = r.m.boundingBox();
    m.visible = false;
    G.top.add(m);
    movedOne = { d, m, b: { min: [...b.min], max: [...b.max] }, rotation: extra.rotation || [0, 0, 0], ...extra };
    T.isOpen = false;
    finished();
    return true;
  }
  function walk(e) {
    if (!movedOne) return;
    movedOne.mouse = e;
    const { m, b, d } = movedOne,
      v = G.hitTest(e, movedOne.except),
      n = v ? v.normal.clone() : V(0, 0, 1),
      p = v?.point || G.plane(e, V(0, 0, 1), V());
    if (!p || p.length() > 2500) {
      m.visible = false;
      movedOne.place = null;
      G.paint();
      return;
    }
    for (const i of [0, 1, 2]) if (Math.abs(n.getComponent(i)) < 1e-4) n.setComponent(i, 0);
    n.normalize();
    const a = step(),
      hole = d.operation === 'hole',
      P = PARTS[d.type],
      inner = hole && v && !P?.inverse;
    // delik üstten içeri girer; ters parçalar tabanı yüzeyde olacak şekilde içeri döner
    const y = hole && v && P?.inverse ? n.clone().negate() : n,
      q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), y),
      axes = [0, 1, 2].map(i => (Math.abs(n.getComponent(i)) > 0.999 ? i : -1)).find(i => i >= 0);
    if (a && (axes !== undefined || !v))
      for (const i of [0, 1, 2]) if (i !== (axes ?? 2)) p.setComponent(i, Math.round(p.getComponent(i) / a) * a);
    const c = V(
        (b.min[0] + b.max[0]) / 2,
        (b.min[1] + b.max[1]) / 2,
        inner ? b.max[2] - 0.01 : b.min[2] + (hole && v ? 0.01 : 0),
      ),
      k = p.clone().sub(c.applyQuaternion(q));
    m.matrix.compose(k, q, V(1, 1, 1));
    m.matrixWorldNeedsUpdate = true;
    m.visible = true;
    movedOne.place = { k, q, v };
    G.paint();
  }
  function release(put) {
    const t = movedOne;
    if (!t) return;
    movedOne = null;
    G.top.remove(t.m);
    t.m.material.dispose();
    T.isOpen = true;
    G.paint();
    if (!put || !t.place) {
      finished();
      return;
    }
    if (t.sketch) {
      finished();
      const u = t.place.v && findFace(t.mouse);
      return u ? sketchOnFace(u) : sketchOn();
    }
    const rotation = quaternionToEuler(
        t.place.q
          .clone()
          .multiply(new THREE.Quaternion(...eulerToQuaternion(t.rotation)))
          .toArray(),
      ).map(round),
      position = t.place.k.toArray().map(round);
    if (t.existing)
      S.modify(() => {
        const d = S.lookup(t.d.id);
        d.position = position;
        d.rotation = rotation;
      });
    else {
      S.modify(() => {
        S.doc.nodes.push({ ...t.d, position, rotation });
        S.selected = new Set([t.d.id]);
      });
      used(t.d.type);
    }
    finished();
    suggestHole([t.d.id]);
  }
  // A set has many pieces: it is laid out on the table wherever it is dropped
  function dropSet(e, t) {
    const r = $('#canvas').getBoundingClientRect();
    if (
      e.type === 'pointerup' &&
      e.clientX > r.left &&
      e.clientX < r.right &&
      e.clientY > r.top &&
      e.clientY < r.bottom
    )
      add(t);
  }
  function startPalette(e, t, p, started) {
    const x0 = e.clientX,
      y0 = e.clientY,
      b = e.currentTarget;
    let happened = false;
    const touch = e.pointerType === 'touch';
    const set = PRESETS[t]?.set;
    const h = m => {
      if (set && happened) return;
      if (!happened) {
        const dx = m.clientX - x0,
          dy = m.clientY - y0;
        if (Math.hypot(dx, dy) < 6 || (touch && Math.abs(dy) > Math.abs(dx))) return;
        happened = true;
        b.dragged = true;
        started?.();
        T.mode = 'normal';
        if (set) {
          document.body.classList.add('isDragging');
          return;
        }
        if (
          !(t === 'sketch'
            ? begin(createNode('box', { p: { x: 40, y: 40, z: 0.6 } }), { sketch: true })
            : begin(createNode(...solve(t, p ? { p } : {})), {}))
        ) {
          u(m);
          return;
        }
        document.body.classList.add('isDragging');
      }
      const r = $('#canvas').getBoundingClientRect();
      if (m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom) walk(m);
      else if (movedOne) {
        movedOne.m.visible = false;
        movedOne.place = null;
        G.paint();
      }
    };
    const u = m => {
        removeEventListener('pointermove', h);
        removeEventListener('pointerup', u);
        removeEventListener('pointercancel', i);
        document.body.classList.remove('isDragging');
        if (happened) {
          if (set) dropSet(m, t);
          else release(m.type === 'pointerup');
          setTimeout(() => {
            b.dragged = false;
          }, 50);
        }
      },
      i = () => u({ type: 'cancel' });
    addEventListener('pointermove', h);
    addEventListener('pointerup', u);
    addEventListener('pointercancel', i);
  }
  function putOnSurface() {
    if (movedOne) return release(false);
    const l = [...S.selected];
    if (l.length !== 1) return status('Yüzeye koymak için tek parça seç. Birden çoksa önce birleştir', 1);
    const d = S.lookup(l[0]);
    if (d.locked) return status('Parça kilitli', 1);
    T.mode = 'normal';
    if (begin(d, { existing: true, except: new Set(l), rotation: [0, 0, 0] }))
      status('Oturacağı yüzeye tıkla. Esc: vazgeç');
  }
  function used(t) {
    if (!PARTS[t] && !PRESETS[t]) return;
    endings = [t, ...endings.filter(x => x !== t)].slice(0, 6);
    preference('endings', JSON.stringify(endings));
    if (group === ONE) draw();
  }
  draw();
  return {
    walk,
    release: () => release(false),
    putting: () => !!movedOne,
    clickOn(e) {
      if (!movedOne) return false;
      walk(e);
      release(true);
      return true;
    },
    putOnSurface,
    used,
    open,
    startPalette,
  };
}
