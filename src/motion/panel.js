// Hareket penceresi: motoru seçtirir, mekanizmayı çalıştırır. Çalışırken belge değişmez, yalnız ağların matrisi oynar.
import {
  mechanism,
  solve,
  bodyPlace,
  rotationMatrix,
  motorAngle,
  motorShaft,
  innerMotion,
  threadShift,
  align,
  solidList,
  colliders,
  typePaths,
  NAMES,
} from './engine.js';
import { rotatingParts } from '../assembly/solver.js';
import { hasTeeth, phaseOff } from '../gears/links.js';
import { partInput } from '../assembly/input.js';
import { icon } from '../ui/icons.js';
const E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  },
  write = v => String(Math.round(v * 100) / 100).replace('.', ',');
export function setupMotion({ S, G, K, T, locked, status }) {
  const p = document.querySelector('#motionPanel');
  let a = null;
  const setting = () => ({ vars: S.vars, part: S.part, linked: a.linked }),
    first = M => {
      const l = M.body.filter(
          g =>
            !['straight', 'shaft', 'cycloidHousing', 'cycloidDisc', 'pawl'].includes(g.kind) &&
            (g.kind !== 'link' || g.drive),
        ),
        b = id => M.link.filter(q => q.a === id || q.b === id).length;
      return (
        l.sort(
          (x, y) =>
            (y.kind === 'motor') - (x.kind === 'motor') ||
            !!y.drive - !!x.drive ||
            (b(y.id) > 0) - (b(x.id) > 0) ||
            (x.og[0].z ?? 0) - (y.og[0].z ?? 0),
        ),
        (l.find(g => !solve(M, g.id).locked.size) || l[0])?.id
      );
    };
  const isGear = l =>
      l.some(
        d =>
          !d.hidden &&
          (d.children
            ? isGear(d.children)
            : ['herringboneGear', 'gt2Pulley', 'sprocket', 'planetarySet'].includes(d.type) ||
              S.part(d.type)?.gear ||
              S.part(d.type)?.drive ||
              S.part(d.type)?.motionOf),
      ),
    custom = g => g.kind === 'planetarySet' || g.kind === 'motor',
    openPart = () => S.doc.nodes.filter(d => !d.hidden && d.operation !== 'hole' && S.last.get(d.id)?.m);
  // Motor milinin taşıdığı parçalar kendiliğinden bağlanır
  const self = () => {
    const l = openPart();
    return l.some(d => S.part(d.type)?.drive) && l.length < 60
      ? Object.fromEntries(rotatingParts(l.map(d => partInput(K, d, S.last.get(d.id).m, S.vars))))
      : {};
  };
  function build() {
    a.M = mechanism(
      S.doc.nodes.filter(d => S.last.get(d.id)?.m),
      setting(),
    );
    if (!a.M.body.some(g => g.id === a.motor && g.kind !== 'straight')) a.motor = first(a.M);
    a.C = solve(a.M, a.motor);
    a.linked = a.M.linked;
    if (a.C.direction) a.inverse = a.C.direction < 0;
    a.offset = a.M.link.some(b => hasTeeth(b) && phaseOff(b, threadShift(b)));
    deleteInner();
    for (const g of a.M.body) if (custom(g)) buildInner(g);
    startCollision();
  }
  // Çarpma denetimi: bir tam turu adım adım tarar, ekranı kilitlemez
  function startCollision() {
    const j = (a.is = {});
    a.hit = { f: 0, l: new Map() };
    if (!a.motor || a.C.locked.size || a.C.speed.size + Object.keys(a.linked).length < 1) return;
    const l = openPart();
    if (l.length > 60 || l.reduce((t, d) => t + S.last.get(d.id).m.numTri(), 0) > 400000) {
      a.hit.poly = true;
      return;
    }
    const c = solidList(
        a.M,
        a.C,
        new Map(l.map(d => [d.id, S.last.get(d.id).m])),
        new Set(l.filter(d => S.part(d.type)?.soft).map(d => d.id)),
      ),
      path = typePaths(a.C);
    a.hit.n = path.length;
    let i = 0;
    const bit = () => {
        for (const k of c) if (k.erase) k.m.delete();
      },
      step = () => {
        if (!a || a.is !== j) return bit();
        const s = performance.now();
        try {
          while (i < path.length && performance.now() - s < 12) {
            for (const k of colliders(c, motorAngle(path[i], a.C.spacing))) {
              const n = k.a + k.b,
                e = a.hit.l.get(n);
              if (!e || k.volumeOf > e.volumeOf) a.hit.l.set(n, { ...k, path: path[i] });
            }
            i++;
          }
        } catch {
          a.hit.poly = true;
          i = path.length;
        }
        a.hit.f = i / path.length;
        writeCollision();
        if (i < path.length) setTimeout(step, 16);
        else bit();
      };
    setTimeout(step, 60);
  }
  function writeCollision() {
    const e = a.collisionEntry;
    if (!e) return;
    const c = a.hit,
      l = [...c.l.values()].sort((x, y) => y.volumeOf - x.volumeOf),
      name = i => S.lookup(i)?.name || 'parça';
    e.className = l.length ? 'motionWarning' : 'accountInfo';
    if (l.length) {
      const k = l[0],
        b = E('button', {
          textContent: 'Yerini göster',
          onclick: () => {
            a.lasts = false;
            a.path = k.path;
            put();
            draw();
          },
        });
      e.replaceChildren(
        `${name(k.a)} ile ${name(k.b)} dönerken birbirine giriyor (${write(k.volumeOf)} mm³)${l.length > 1 ? `, ${l.length - 1} yer daha` : ''}. `,
        b,
      );
    } else
      e.textContent = c.poly
        ? 'Tasarım büyük olduğu için çarpma denetlenmedi'
        : !c.n
          ? ''
          : c.f < 1
            ? `Çarpma denetleniyor: %${Math.round(c.f * 100)}`
            : `${c.n} ayrı açıda bakıldı, çarpan parça yok${a.M.body.some(g => g.kind === 'planetarySet') ? '. Planet takımı denetime girmez' : ''}`;
  }
  // En yüksek kuramsal debi: hacim çarpı devir
  function flowRate() {
    for (const d of openPart()) {
      const D = S.part(d.type)?.flowRate,
        ku = S.last.get(d.id).size.box,
        itsInside = q => {
          const k = S.last.get(q.id).size.box;
          return [0, 1, 2].every(i => {
            const o = (k.min[i] + k.max[i]) / 2;
            return o > ku.min[i] && o < ku.max[i];
          });
        },
        scale3 = q => partInput(K, q, S.last.get(q.id).m, S.vars).size,
        l = D
          ? openPart().filter(
              q =>
                q.type === D.type &&
                a.C.speed.get(a.linked[q.id] ?? q.id) &&
                (D.her || itsInside(q)) &&
                (!D.warn || D.warn(scale3(d) ?? {}, scale3(q) ?? {})),
            )
          : [],
        g = l[0];
      if (l.length < (D?.count || 1)) continue;
      const v =
        D.ml(partInput(K, d, S.last.get(d.id).m, S.vars).size ?? {}) *
        Math.abs(a.C.speed.get(a.linked[g.id] ?? g.id)) *
        a.speed;
      if (v > 0)
        return `En çok ${write(v < 10 ? v : Math.round(v))} ml/dk basar. Kuramsal hesap: kaçak ve boru direnci yok, su akışı canlandırılmaz.`;
    }
    return '';
  }
  // Planet takımı: tek katıyı gövdelerine ayırıp her birini ayrı ağ olarak gösterir
  function buildInner(g) {
    const s = S.last.get(g.id),
      d = S.lookup(g.id),
      l = s.m.decompose();
    a.inner.push(
      ...l.map((m, i) => {
        const b = m.boundingBox(),
          o = g.og[0],
          f =
            g.kind === 'motor'
              ? motorShaft(o, m.volume())
                ? q => rotationMatrix(g.o, g.n, q)
                : () => rotationMatrix(g.o, g.n, 0)
              : innerMotion(
                  o,
                  [0, 1, 2].map(j => (b.min[j] + b.max[j]) / 2),
                  Math.max(...[0, 1, 2].map(j => b.max[j] - b.min[j])),
                ),
          y = G.makeMesh(G.getGeometry(K, `${s.no}-ic${i}`, m), d, {});
        m.delete();
        y.userData = { id: g.id };
        G.parts.add(y);
        return { g, y, f };
      }),
    );
    G.show(g.id, false);
  }
  function deleteInner() {
    for (const q of a.inner) {
      G.plug(q.y);
      G.show(q.g.id, true);
    }
    a.inner = [];
  }
  function put() {
    const q = motorAngle(a.path, a.C.spacing),
      l = new Map();
    for (const g of a.M.body) {
      const h = a.C.speed.get(g.id);
      if (h !== undefined && !custom(g)) l.set(g.id, bodyPlace(g, a.C, q));
    }
    for (const [id, h] of Object.entries(a.linked)) {
      const g = a.M.body.find(x => x.id === h),
        w = a.C.speed.get(h);
      if (g && w !== undefined && !l.has(id)) l.set(id, bodyPlace(g, a.C, q));
    }
    for (const i of a.inner) {
      i.y.matrix.fromArray(i.f((a.C.speed.get(i.g.id) ?? 0) * q));
      i.y.matrixWorldNeedsUpdate = true;
    }
    G.playIt(l);
  }
  const itsInside = () =>
    G.transparent(
      a?.itsInside
        ? new Set(
            openPart()
              .map(d => d.id)
              .filter(i => !(a.C.speed.has(i) || a.linked[i])),
          )
        : null,
    );
  function square(t) {
    if (!a?.lasts) return;
    const dt = Math.min(0.05, (t - (a.t ?? t)) / 1000);
    a.t = t;
    a.path += ((dt * a.speed * Math.PI) / 30) * (a.inverse ? -1 : 1);
    put();
    requestAnimationFrame(square);
  }
  const work = v => {
    a.lasts = v && !a.C.locked.size && !!a.motor;
    a.t = undefined;
    if (a.lasts) requestAnimationFrame(square);
    draw();
  };
  const change = f => {
    const s = a.lasts;
    a.lasts = false;
    a.path = 0;
    f();
    build();
    put();
    itsInside();
    work(s);
  };
  function draw() {
    const M = a.M,
      C = a.C,
      rotating = M.body.filter(g => g.kind !== 'straight' && (g.kind !== 'link' || g.drive)),
      name = g => g.og.find(o => o.kind !== 'shaft') || g.og[0],
      dev = E('input', { type: 'range', min: 1, max: 120, value: a.speed, ariaLabel: 'Motor hızı' }),
      devY = E('b', { textContent: `${a.speed} devir/dk` });
    dev.oninput = () => {
      a.speed = +dev.value;
      devY.textContent = `${a.speed} devir/dk`;
      dbE.textContent = flowRate();
      list.replaceChildren(...rowOf());
    };
    const options = E(
      'select',
      { ariaLabel: 'Motor' },
      ...rotating.filter(g => g.kind !== 'shaft' || g.id === a.motor).map(g => new Option(g.name, g.id)),
    );
    options.value = a.motor;
    options.onchange = () =>
      change(() => {
        a.motor = options.value;
      });
    const mo = name(M.body.find(g => g.id === a.motor)),
      against = (o, h) => {
        if (!o.n || !mo.n) return false;
        const k = o.n[0] * mo.n[0] + o.n[1] * mo.n[1] + o.n[2] * mo.n[2];
        return Math.abs(k) > 0.99 && h * k < 0;
      };
    const rowOf = () =>
        M.body.map(g => {
          const o = name(g),
            h = C.speed.get(g.id),
            info =
              o.kind === 'cycloidHousing'
                ? 'durur'
                : h === undefined
                  ? 'bağlı değil'
                  : g.text
                    ? g.text
                    : o.kind === 'pawl'
                      ? 'inip kalkar'
                      : C.curve.has(g.id) && !C.curve.get(g.id).pose
                        ? `adımlı, ort. ${write(Math.abs(h) * a.speed)} devir/dk`
                        : o.kind === 'planetarySet'
                          ? `çıkış ${write((Math.abs(h ?? 0) * a.speed * o.zs) / (o.zs + o.zr))} devir/dk`
                          : g.kind === 'straight'
                            ? `${write((Math.abs(h) * a.speed * Math.PI) / 30)} mm/sn kayar`
                            : `${write(Math.abs(h) * a.speed)} devir/dk${o.arc ? ', gidip gelir' : against(o, h) ? ', ters' : ''}`;
          const s = E(
            'li',
            {
              className:
                (g.id === a.motor ? 'select ' : '') +
                (h === undefined ? 'muted ' : '') +
                (C.locked.has(g.id) ? 'fail' : ''),
            },
            E('span', { className: 'color' }),
            E('span', { className: 'name', textContent: g.name, title: NAMES[o.kind] }),
            E('small', { textContent: info }),
          );
          s.firstChild.style.background = S.lookup(g.id)?.color;
          s.onclick = () => {
            if (g.kind !== 'straight' && (g.kind !== 'link' || g.drive) && g.id !== a.motor)
              change(() => {
                a.motor = g.id;
              });
          };
          return s;
        }),
      list = E('ul', { className: 'motionList' }, ...rowOf());
    const playIt = E('button', {
        className: 'main',
        innerHTML: icon(a.lasts ? 'halt' : 'motion', 18) + `<span>${a.lasts ? 'Durdur' : 'Çalıştır'}</span>`,
        disabled: !!C.locked.size,
        onclick: () => work(!a.lasts),
      }),
      inverse = E('button', {
        textContent: 'Yönü çevir',
        onclick: () => {
          if (C.direction) return status('Cırcır çarkı bu yöne dönmez, tırnak tutar', 1);
          a.inverse = !a.inverse;
        },
      }),
      innerD = E(
        'label',
        { className: 'fields' },
        E('span', { textContent: 'Duranlar saydam' }),
        E('input', {
          type: 'checkbox',
          checked: !!a.itsInside,
          onchange: e => {
            a.itsInside = e.target.checked;
            itsInside();
          },
        }),
      ),
      uy = [...M.warning];
    if (C.cause.length) uy.unshift(...C.cause);
    else if (C.locked.size)
      uy.unshift(
        `Sistem kilitli: ${[...C.locked]
          .map(i => S.lookup(i).name)
          .slice(0, 3)
          .join(', ')} aynı anda iki farklı hızda dönmeye zorlanıyor`,
      );
    if (!M.link.length && M.body.length > 1 && !M.body.some(g => g.kind === 'motor'))
      uy.push('Birbirine değen dişli yok. Aynı modüldeki dişlileri dişleri kavrayacak kadar yaklaştır');
    const otherOne = S.doc.nodes.filter(
        d =>
          !d.hidden &&
          !M.still.has(d.id) &&
          d.operation !== 'hole' &&
          S.last.get(d.id)?.m &&
          !M.body.some(g => g.id === d.id && g.kind !== 'shaft') &&
          !(M.body.some(g => g.id === d.id) && C.speed.has(d.id) && !a.linked[d.id]),
      ),
      link = E(
        'details',
        { open: a.linkOpen, className: 'accountLinks' },
        E('summary', { textContent: 'Birlikte dönen parçalar' }),
        ...otherOne.map(d => {
          const s = E(
            'select',
            { ariaLabel: d.name },
            new Option('Sabit', ''),
            ...M.body
              .filter(g => g.kind !== 'shaft' && g.kind !== 'planetarySet' && g.kind !== 'link')
              .map(g => new Option(`${g.name} ile`, g.id)),
          );
          s.value = a.linked[d.id] || '';
          s.onchange = () =>
            change(() => {
              a.linked = { ...a.linked };
              if (s.value) a.linked[d.id] = s.value;
              else delete a.linked[d.id];
            });
          return E('label', { className: 'fields' }, E('span', { textContent: d.name }), s);
        }),
      );
    link.ontoggle = () => {
      if (a) a.linkOpen = link.open;
    };
    const shiftSolid = Object.entries(a.linked)
        .filter(q => q[1] === a.motor)
        .map(q => S.lookup(q[0])?.name)
        .filter(Boolean),
      dbE = E('p', { className: 'accountInfo', textContent: flowRate() });
    a.collisionEntry = E('p', { className: 'accountInfo' });
    writeCollision();
    p.replaceChildren(
      E('h2', { textContent: 'Hareket' }),
      E('div', { className: 'motionTop' }, playIt, inverse),
      E('label', { className: 'fields' }, E('span', { textContent: 'Motor' }), options),
      E('label', { className: 'motionSpeed' }, E('span', { textContent: 'Hız' }), dev, devY),
      innerD,
      list,
      ...(shiftSolid.length
        ? [E('p', { className: 'accountInfo', textContent: `Birlikte döner: ${shiftSolid.join(', ')}` })]
        : []),
      a.collisionEntry,
      dbE,
      ...uy.slice(0, 3).map(t => E('p', { className: 'motionWarning', textContent: t })),
      ...(a.offset
        ? [
            E('p', { className: 'motionWarning', textContent: 'Dişler birbirinin üstüne denk geliyor.' }),
            E('button', { textContent: 'Dişleri hizala', onclick: alignButton }),
          ]
        : []),
      ...(otherOne.length ? [link] : []),
      E('button', { className: 'panelDone', textContent: 'Bitti', onclick: close }),
    );
  }
  function alignButton() {
    const s = a.lasts;
    a.lasts = false;
    a.path = 0;
    deleteInner();
    S.modify(() => {
      S.doc.nodes = align(S.doc.nodes, setting(), a.motor);
    });
    build();
    put();
    status(
      a.offset
        ? 'Kilitli bir dişli yüzünden dişler tam oturmadı. Kilidini açıp yine dene'
        : 'Dişler birbirine oturtuldu',
      a.offset,
    );
    work(s);
  }
  const stored = () => ({
    motor: a.motor,
    speed: a.speed,
    ...(a.inverse ? { inverse: true } : {}),
    ...(Object.keys(a.linked).length ? { linked: a.linked } : {}),
  });
  function open() {
    if (a) return close();
    if (S.previewing) return;
    const h = S.doc.motion || {};
    a = {
      motor: h.motor,
      speed: Math.min(120, Math.max(1, +h.speed || 20)),
      inverse: !!h.inverse,
      linked: S.doc.motion ? { ...h.linked } : self(),
      path: 0,
      inner: [],
      lasts: false,
    };
    build();
    if (!a.motor) {
      const u = a.M.warning[0];
      deleteInner();
      a = null;
      return status(u || 'Dönecek parça yok. Motor, dişli, kasnak, kremayer ya da planet takımı ekle', 1);
    }
    S.selected = new Set();
    S.draw();
    deleteInner();
    build();
    T.isOpen = false;
    locked(true);
    p.hidden = false;
    a.itsInside = !!S.doc.assembly;
    put();
    itsInside();
    work(true);
  }
  function close() {
    if (!a) return;
    a.lasts = false;
    const h = stored();
    deleteInner();
    a = null;
    G.transparent(null);
    p.hidden = true;
    G.playIt(new Map());
    T.isOpen = true;
    locked(false);
    if (JSON.stringify(S.doc.motion) !== JSON.stringify(h))
      S.modify(() => {
        S.doc.motion = h;
      });
    else S.refresh();
  }
  addEventListener('keydown', e => {
    if (!a || e.target.closest?.('input,select')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
    if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      work(!a.lasts);
    }
  });
  return {
    open,
    close,
    isOpen: () => !!a,
    var: () => isGear(S.doc.nodes),
    clickOn(v) {
      const g = v && a.M.body.find(q => q.id === v.id);
      if (g && g.kind !== 'straight' && (g.kind !== 'link' || g.drive) && g.id !== a.motor)
        change(() => {
          a.motor = g.id;
        });
    },
    status: () => a && { motor: a.motor, path: a.path, lasts: a.lasts, speed: Object.fromEntries(a.C.speed) },
  };
}
