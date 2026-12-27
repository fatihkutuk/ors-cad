// Canlı izleme: yapay zekâ MCP ile çizerken adımları bu pencerede oynatır, her adımı açıklar ve elle nasıl yapılacağını söyler.
// Sayfa mcp/live.mjs'nin verdiği #canli=<anahtar> adresiyle açılınca çalışır. İzlerken belge kilitlidir, kullanıcı görünümü çevirebilir.
import { icon } from '../ui/icons.js';
import { THREE, V } from '../viewport/scene.js';
const E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  },
  $ = s => document.querySelector(s);
export const liveKey = () => location.hash.match(/^#canli=([0-9a-f]{32})$/)?.[1] || null;
/** **kalın** yazımı dışında hiçbir biçim tanımaz; metin sayfaya düz yazı olarak girer */
export const thicken = t =>
  String(t || '')
    .split(/\*\*(.+?)\*\*/g)
    .map((p, i) => (i % 2 ? E('b', { textContent: p }) : p))
    .filter(p => p !== '');
/** İki belge arasındaki ara hal: sayılar k oranında ilerler, iki uçta da tam olan sayı tam kalır */
export function search(a, b, k) {
  if (typeof a === 'number' && typeof b === 'number') {
    const v = a + (b - a) * k;
    return Number.isInteger(a) && Number.isInteger(b) ? Math.round(v) : v;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return b.map((q, i) => search(a[i], q, k));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b))
    return Object.fromEntries(Object.entries(b).map(([n, v]) => [n, n in a ? search(a[n], v, k) : v]));
  return b;
}
/** Okuma süresi: dakikada yaklaşık 170 kelime, en az 2, en çok 11 saniye */
export const readingTime = a =>
  Math.min(11000, Math.max(2000, `${a.description} ${a.manual}`.split(/\s+/).filter(Boolean).length * 350));

export function setupLive({ S, G, K, T, locked, status, gallery, motion, palette, validate, boxOfAll, busy }) {
  const k = liveKey(),
    p = $('#live');
  if (!k) return null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let auto = null,
    module = 'waitFor',
    steps = [],
    order = 0,
    running = false,
    halt = false,
    speed = 1,
    pass = null,
    look = null,
    actual = null,
    linked = false,
    touched = 0,
    aloud = false,
    again = false,
    lastAction = null,
    token = 0; // jeton: değişince süren oynatma bir sonraki adımında durur. sira: gösterilen adım sayısı. bak: geriye dönüp bakılan adım, asil: o sırada saklanan gerçek belge
  const post = o =>
    fetch('/canli/yanit', {
      method: 'POST',
      headers: { 'X-Ors': k },
      body: JSON.stringify({ session: auto?.no, ...o }),
    }).then(
      r => r.ok,
      () => false,
    );
  // Ağ numaraları her açılışta yenilendiği için karşılaştırmaya girmez
  const itsTrace = b =>
      JSON.stringify(validate({ name: b.name, nodes: b.nodes, vars: b.vars }).doc, (n, v) => (n === 'mesh' ? 0 : v)),
    ours = () => gallery.isOpen() === auto?.touch;
  const voices = () => window.speechSynthesis?.getVoices().find(s => s.lang.startsWith('tr') && s.localService); // yalnız bilgisayardaki ses: metin dışarı gitmesin
  window.speechSynthesis?.addEventListener?.('voiceschanged', () => draw());
  G.orb.addEventListener('start', () => {
    touched = performance.now();
  });
  const lock = v => {
    locked(v);
    T.isOpen = !v;
    T.build();
    document.body.classList.toggle('liveWatch', v);
  };
  const save = () => {
    const o = S.previewing;
    S.previewing = false;
    try {
      gallery.store();
      gallery.now();
    } finally {
      S.previewing = o;
    }
  };
  const highlight = a => {
    document.querySelectorAll('.liveView').forEach(e => e.classList.remove('liveView'));
    if (!a?.helper) return;
    const [t, g] = a.helper.split(':');
    if (t === 'palette') {
      palette.open(g);
      const b = [...document.querySelectorAll('#palette [data-t]')].find(q => q.dataset.t === a.type);
      b?.scrollIntoView({ block: 'center' });
      b?.classList.add('canliV');
    } else {
      const b = [...document.querySelectorAll(`#toolbar [data-helper="${t}"]`)].find(q => q.offsetParent);
      (b || $('#allToolsOpen')).classList.add('liveView');
    }
  };
  // Beklemek duraklatılabilir ve geçilebilir
  async function waitFor(ms) {
    let remaining = ms;
    while (remaining > 0 && pass !== 'pass') {
      await sleep(60);
      if (!halt) remaining -= 60 * speed;
    }
    if (pass === 'pass') pass = null;
  }
  const square = () =>
      new Promise(r => {
        const z = setTimeout(r, 100);
        requestAnimationFrame(() => {
          clearTimeout(z);
          r();
        });
      }),
    timed = async (ms, f) => {
      const t0 = performance.now(),
        s = ms / speed;
      for (;;) {
        const q = Math.min(1, (performance.now() - t0) / s);
        f(1 - (1 - q) ** 3);
        if (q >= 1) return;
        await square();
      }
    };

  const putMesh = mesh => {
    for (const [no, a] of Object.entries(mesh || {}))
      if (!K.meshes.has(no))
        for (const m of validate({ nodes: [], mesh: { [no]: a } }).mesh.values()) K.meshes.set(no, m);
  };
  const put = (b, toHistory) => {
    S.selected = new Set([...S.selected].filter(i => b.nodes.some(d => d.id === i)));
    if (toHistory)
      S.modify(() => {
        S.doc = structuredClone(b);
      });
    else {
      S.doc = structuredClone(b);
      S.refresh();
    }
    $('#documentName').value = b.name;
  };
  const selection = l => {
    S.selected = new Set(l.filter(i => S.lookup(i)));
    S.draw();
  };
  /** Kamera: kullanıcı yeni çevirdiyse dokunma. Yoksa tasarım çerçeveden taşınca ya da çok küçük kalınca sığdır */
  function fitInto() {
    if (performance.now() - touched < 5000) return;
    const b = boxOfAll(),
      c = [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
        G.projection(V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)),
      ),
      t = $('#canvas'),
      w = t.clientWidth,
      h = t.clientHeight,
      x = c.map(q => q[0]),
      y = c.map(q => q[1]),
      wide = Math.max((Math.max(...x) - Math.min(...x)) / w, (Math.max(...y) - Math.min(...y)) / h);
    if (
      wide < 0.3 ||
      Math.min(...x) < w * 0.04 ||
      Math.max(...x) > w * 0.96 ||
      Math.min(...y) < h * 0.05 ||
      Math.max(...y) > h * 0.72
    )
      G.look(null, b, 500);
  }
  const descent = (l, direction, cancel) =>
    timed(420 + Math.min(l.length, 8) * 130, q => {
      if (cancel()) return;
      const n = l.length;
      l.forEach((id, i) => {
        const press = n > 1 ? (i / n) * 0.6 : 0,
          e = Math.min(1, Math.max(0, (q - press) / (1 - (n > 1 ? 0.6 : 0))));
        G.previewIt(
          id,
          new THREE.Matrix4().makeTranslation(
            direction[0] * (1 - e) * 45,
            direction[1] * (1 - e) * 45,
            direction[2] * (1 - e) * 45,
          ),
        );
      });
    });
  async function enlarge(once, last, ids, cancel) {
    // ölçü değişimi ara hallerle görünür; hesap ağırsa ya da ara hal kurulamıyorsa atlanır
    const n = 9;
    for (let i = 1; i < n; i++) {
      const t0 = performance.now();
      try {
        S.doc = {
          ...structuredClone(last),
          nodes: last.nodes.map(d => {
            const o = ids.includes(d.id) && once.nodes.find(q => q.id === d.id);
            return o ? search(o, d, i / n) : structuredClone(d);
          }),
        };
        S.light(ids);
      } catch {
        break;
      }
      if (performance.now() - t0 > 140) break;
      await square();
      await sleep(Math.max(0, 45 / speed - (performance.now() - t0)));
      if (cancel()) return;
    }
  }
  async function play(a, toHistory) {
    if (motion.isOpen()) {
      motion.close();
      lock(true);
    }
    const j = ++token,
      cancel = () => j !== token;
    lastAction = a;
    draw();
    highlight(a);
    say(a);
    const once = structuredClone(S.doc),
      last = a.doc,
      oldOnes = new Set(once.nodes.map(d => d.id)),
      fresh = last.nodes.filter(d => !oldOnes.has(d.id)).map(d => d.id),
      hidden = document.hidden;
    if (['combine', 'erase', 'processFeature', 'modify'].includes(a.is)) {
      selection(once.nodes.filter(d => !last.nodes.some(q => q.id === d.id) || a.ids.includes(d.id)).map(d => d.id));
      if (!hidden) await waitFor(700);
      if (cancel()) return;
    } else selection([]);
    if (!hidden && a.is === 'modify') await enlarge(once, last, a.ids, cancel);
    if (!hidden && a.is === 'processFeature') {
      const press = structuredClone(once),
        d = press.nodes.find(q => q.id === a.ids[0]),
        s = last.nodes.find(q => q.id === a.ids[0])?.features?.at(-1),
        e = s && ['r', 'm', 'a'].find(q => typeof s[q] === 'number');
      if (d && e) {
        d.features = [...(d.features || []), { ...s, [e]: s[e] * 0.08 }];
        await enlarge(press, last, a.ids, cancel);
      }
    }
    if (cancel()) return;
    S.doc = once;
    put(last, toHistory);
    if (toHistory) save();
    selection(a.is === 'motion' || a.is === 'finished' ? [] : a.ids);
    if (a.is !== 'motion') fitInto();
    if (
      !hidden &&
      fresh.length &&
      ['add_part', 'add_sketch', 'duplicatePart', 'screw', 'gear_mate', 'gear_train'].includes(a.is)
    )
      await descent(fresh, a.direction || [0, 0, 1], cancel);
    if (cancel()) return;
    if (a.is === 'motion') {
      fitInto();
      lock(false);
      motion.open();
      draw();
      await waitFor(3500);
    }
    if (!hidden) await waitFor(readingTime(a));
  }
  const say = a => {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    if (aloud && voices()) {
      const u = new SpeechSynthesisUtterance(`${a.heading}. ${a.description}`);
      u.voice = voices();
      u.lang = 'tr-TR';
      s.speak(u);
    }
  };
  async function rotation() {
    if (running || module !== 'watch') return;
    running = true;
    try {
      while (module === 'watch' && order < steps.length) {
        while (halt || look !== null) {
          await sleep(100);
          if (module !== 'watch') return;
        }
        const o = auto,
          a = steps[order];
        if (pass === 'last') {
          const s = steps.at(-1);
          if (motion.isOpen()) {
            motion.close();
            lock(true);
          }
          put(s.doc, true);
          save();
          order = steps.length;
          lastAction = s;
          pass = null;
          fitInto();
        } else {
          try {
            await play(a, true);
          } catch (e) {
            console.error(e);
            put(a.doc, true);
          }
          if (o !== auto || module !== 'watch') return;
          order++;
        }
        post({ t: 'gosterildi', no: steps[order - 1].no });
        draw();
      }
    } finally {
      running = false;
    }
    if (auto?.finished && order >= steps.length) finished();
    else if (module === 'watch' && order < steps.length) rotation();
  }
  function release() {
    if (motion.isOpen() && module !== 'finished') motion.close();
    lock(false);
    highlight(null);
  }
  function finished() {
    if (module !== 'watch') return;
    module = 'finished';
    if (!motion.isOpen()) lock(false);
    else document.body.classList.remove('liveWatch');
    highlight(null);
    S.refresh();
    save();
    draw();
    status('Tasarım bitti. Artık istediğin gibi düzenleyebilirsin');
  }
  // Geriye bakma: belge kaydedilmez, dönünce gerçek hal yerine gelir
  function eye(i) {
    if (running && !halt) halt = true;
    if (look === null) {
      if (motion.isOpen()) motion.close();
      if (module !== 'watch') save();
      actual = S.instant();
      lock(true);
    }
    if (i >= order - 1) return endEye();
    look = Math.max(0, i);
    lastAction = steps[look];
    put(lastAction.doc);
    selection(lastAction.ids);
    highlight(lastAction);
    say(lastAction);
    draw();
  }
  function endEye() {
    if (look === null) return;
    look = null;
    put(JSON.parse(actual));
    actual = null;
    lastAction = steps[order - 1];
    if (module !== 'watch') lock(false);
    highlight(null);
    halt = false;
    draw();
  }
  async function fromStart() {
    if (again || running || !ours()) return draw();
    if (motion.isOpen()) motion.close();
    save();
    actual = S.instant();
    again = running = true;
    const o = auto,
      oldOrder = order;
    lock(true);
    try {
      put({ ...auto.base.doc });
      for (order = 0; order < oldOrder && again && o === auto; order++) {
        draw();
        await play(steps[order]);
      }
    } finally {
      const s = actual;
      actual = null;
      running = again = false;
      if (o === auto) {
        if (motion.isOpen()) motion.close();
        order = oldOrder;
        put(JSON.parse(s));
        lock(false);
        highlight(null);
        draw();
      }
    }
  }
  const takeOver = () => {
    module = 'takeOver';
    token++;
    pass = 'pass';
    halt = false;
    release();
    if (order < steps.length) {
      put(steps.at(-1).doc, true);
      order = steps.length;
    }
    save();
    post({ t: 'takeOver' });
    draw();
    status('Tasarım sende. Yapay zekâ bekliyor');
  };
  const sendDoc = () => post({ t: 'doc', doc: JSON.parse(S.instant()), mesh: S.usedMeshes(S.doc.nodes) });
  const giveBack = async () => {
    if (busy()) return status('Önce açık aracı bitir', 1);
    if (!ours()) {
      const i = auto.touch.id;
      await gallery.openDesign(i);
      if (gallery.identity() !== i) return;
      auto.touch = gallery.isOpen();
    }
    if (motion.isOpen()) motion.close();
    save();
    lock(true);
    if (!(await sendDoc())) {
      lock(false);
      return status('Yapay zekâya ulaşılamadı. Tasarımın burada kayıtlı', 1);
    }
    module = 'watch';
    draw();
    status('Tasarım yapay zekâya geri verildi');
  };

  function draw() {
    p.hidden = false;
    const n = steps.length,
      i = look ?? Math.min(order, n - 1),
      a = lastAction,
      dg = (s, name, is, extra = {}) =>
        E('button', {
          className: 'iconButton',
          title: name,
          ariaLabel: name,
          ...(s ? { innerHTML: icon(s, 17) } : {}),
          onclick: is,
          ...extra,
        });
    const top = E(
      'div',
      { className: 'liveTop' },
      E('span', { className: 'liveDot' + (linked ? '' : ' disconnected') }),
      E('b', {
        textContent: !linked
          ? 'Bağlantı kesildi'
          : again
            ? 'Baştan izleniyor'
            : module === 'takeOver'
              ? 'Tasarım sende'
              : module === 'finished'
                ? 'Tasarım bitti'
                : module === 'watch'
                  ? look !== null
                    ? 'Önceki adım'
                    : 'Yapay zekâ çiziyor'
                  : 'Yapay zekâ bekleniyor',
      }),
      ...(n ? [E('small', { textContent: `Adım ${Math.max(1, i + 1)} / ${n}` })] : []),
      E('span', { className: 'backlash' }),
    );
    if (n && !again && module !== 'takeOver' && ours())
      top.append(
        dg('', 'Önceki adım', () => eye((look ?? order - 1) - 1), {
          textContent: '‹',
          disabled: order < 2 || look === 0,
        }),
        dg('', 'Sonraki adım', () => (look === null ? (pass = 'pass') : eye(look + 1)), {
          textContent: '›',
          disabled: look === null && !running,
        }),
      );
    if ((module === 'watch' && look === null) || again)
      top.append(
        dg(halt ? 'motion' : 'halt', halt ? 'Sürdür' : 'Duraklat', () => {
          halt = !halt;
          if (halt) window.speechSynthesis?.cancel();
          draw();
        }),
        E('button', {
          className: 'small',
          title: 'Oynatma hızı',
          textContent: `${String(speed).replace('.', ',')}×`,
          onclick: () => {
            speed = { 1: 2, 2: 0.5, 0.5: 1 }[speed];
            draw();
          },
        }),
      );
    if (voices())
      top.append(
        E('button', {
          className: 'small' + (aloud ? ' isOpen' : ''),
          textContent: aloud ? 'Ses açık' : 'Sesli anlat',
          ariaPressed: String(aloud),
          onclick: () => {
            aloud = !aloud;
            if (aloud && a) say(a);
            else speechSynthesis.cancel();
            draw();
          },
        }),
      );
    const g = E('div', { className: 'liveBody' });
    if (a) {
      g.append(E('h2', { textContent: a.heading }), E('p', { textContent: a.description }));
      if (a.manual)
        g.append(
          E('p', { className: 'liveManual' }, E('span', { textContent: 'Elle yapmak için: ' }), ...thicken(a.manual)),
        );
    } else
      g.append(
        E('p', {
          textContent:
            module === 'watch'
              ? 'Pencere hazır. İlk adım gelince burada açıklanarak çizilecek.'
              : 'Yapay zekâ aracında yeni bir tasarım başlatınca burada görünecek.',
        }),
      );
    const bottom = E('div', { className: 'liveBottom' });
    if (look !== null)
      bottom.append(
        E('button', {
          className: 'main',
          textContent: module === 'watch' ? 'Çizime dön' : 'Son hale dön',
          onclick: () => {
            endEye();
            rotation();
          },
        }),
      );
    else if (again)
      bottom.append(
        E('button', {
          textContent: 'Tekrarı bitir',
          onclick: () => {
            again = false;
            halt = false;
            pass = 'pass';
          },
        }),
      );
    else {
      if (!ours() && auto && module !== 'takeOver')
        bottom.append(E('p', { textContent: 'Şimdi başka bir tasarım açık.' }));
      if (module === 'watch') {
        if (n - order > 2)
          bottom.append(
            E('button', {
              textContent: `Son hale atla (${n - order} adım bekliyor)`,
              onclick: () => {
                pass = 'last';
                halt = false;
              },
            }),
          );
        if (n || !linked) bottom.append(E('button', { textContent: 'Ben devralayım', onclick: takeOver }));
      }
      if (module === 'takeOver')
        bottom.append(E('button', { className: 'main', textContent: 'Yapay zekâya geri ver', onclick: giveBack }));
      if (module === 'finished')
        bottom.append(
          ...(ours() ? [E('button', { textContent: 'Baştan izle', onclick: fromStart })] : []),
          E('button', {
            textContent: 'Kapat',
            onclick: () => {
              p.hidden = true;
            },
          }),
        );
    }
    p.replaceChildren(top, g, ...(bottom.children.length ? [bottom] : []));
  }

  /** Pencere kopukken hem kullanıcı hem yapay zekâ değiştirmiş olabilir: kullanıcınınki olduğu gibi kalır, çizim ayrı bir tasarımda sürer */
  async function detach() {
    const last = order ? steps[order - 1].doc : auto.base.doc;
    if (ours() && itsTrace(S.doc) === itsTrace(last)) return true;
    if (busy()) return false;
    lock(false);
    if (!(await gallery.fresh({ ...last, name: `${last.name.slice(0, 66)} (yapay zekâ)`, mesh: auto.mesh })))
      return false;
    auto.touch = gallery.isOpen();
    sessionStorage.setItem('ors-canli', JSON.stringify({ trace: `${k}:${auto.no}`, identity: gallery.identity() }));
    status('Elle değiştirdiğin hal ayrı kaldı. Yapay zekânın çizimi yeni bir tasarımda sürüyor');
    return true;
  }
  async function begin(o) {
    const trace = `${k}:${o.no}`;
    if (auto?.no === o.no) {
      steps = o.steps;
      auto.finished = o.finished;
      putMesh(o.mesh);
      if (module === 'takeOver') post({ t: 'takeOver' });
      else if (module === 'finished' && order < steps.length) {
        if (await detach()) {
          module = 'watch';
          lock(true);
          rotation();
        } else {
          module = 'takeOver';
          post({ t: 'takeOver' });
        }
      } else rotation();
      draw();
      return;
    } // bağlantı koptu, geri geldi
    let recorded;
    try {
      recorded = JSON.parse(sessionStorage.getItem('ors-canli'));
    } catch {
      recorded = null;
    }
    if (look !== null) endEye();
    const lasted = module === 'watch' && order < steps.length;
    module = 'waitFor';
    again = halt = false;
    while (running) {
      pass = 'pass';
      await sleep(40);
    }
    pass = null;
    if (motion.isOpen()) motion.close();
    if (lasted) {
      put(steps.at(-1).doc, true);
      save();
    }
    lock(false);
    auto = null;
    window.speechSynthesis?.cancel();
    if (recorded?.trace !== trace || recorded.identity !== gallery.identity()) {
      if (busy() || !(await gallery.fresh({ ...o.base.doc, mesh: o.base.mesh }))) {
        draw();
        return status('Açık tasarım korunuyor. Önce onu bitir ya da kaydet, sonra sayfayı yenile', 1);
      }
      sessionStorage.setItem('ors-canli', JSON.stringify({ trace, identity: gallery.identity() }));
    }
    auto = o;
    putMesh(o.mesh);
    putMesh(o.base.mesh);
    auto.touch = gallery.isOpen();
    steps = o.steps;
    order = Math.min(o.shown || 0, steps.length);
    halt = false;
    pass = null;
    lastAction = steps[order - 1] || null;
    module = o.atUser ? 'takeOver' : 'watch';
    if (
      module === 'watch' &&
      recorded?.trace === trace &&
      !(o.finished && order >= steps.length) &&
      !(await detach())
    ) {
      module = 'takeOver';
      post({ t: 'takeOver' });
    }
    if (module === 'watch') {
      lock(true);
      if (order && !o.finished) put(lastAction.doc);
    }
    draw();
    if (o.finished && order >= steps.length) finished();
    else rotation();
  }
  function sendImage(no) {
    const a = G.rn.domElement,
      e = Math.min(1, 1100 / a.width),
      s = E('canvas', { width: Math.round(a.width * e), height: Math.round(a.height * e) });
    G.rn.render(G.scene, G.cam);
    s.getContext('2d').drawImage(a, 0, 0, s.width, s.height);
    post({ t: 'image', no, png: s.toDataURL('image/png') });
  }
  const mate = new EventSource(`/canli/olay?k=${k}`);
  mate.onopen = () => {
    linked = true;
    draw();
  };
  mate.onerror = () => {
    linked = false;
    draw();
  };
  let event = Promise.resolve();
  mate.onmessage = e => {
    const o = JSON.parse(e.data);
    event = event
      .then(async () => {
        if (o.t === 'baska') {
          mate.close();
          linked = false;
          if (module === 'watch') {
            module = 'finished';
            token++;
            pass = 'pass';
            release();
          }
          draw();
          return status('Canlı çizim başka bir pencerede açıldı, burada durdu', 1);
        }
        if (o.t === 'begin') return begin(o);
        if (o.t === 'image') return sendImage(o.no);
        if (!auto || o.session !== auto.no) return;
        if (o.t === 'step') {
          if (look !== null && module === 'finished') endEye();
          if (again) {
            again = false;
            pass = 'pass';
            while (running) await sleep(50);
          }
          putMesh(o.step.mesh);
          steps.push(o.step);
          auto.finished = false;
          if (module !== 'takeOver') {
            if (module !== 'watch') {
              module = 'watch';
              if (motion.isOpen()) motion.close();
              lock(true);
            }
            draw();
            rotation();
          }
        }
        if (o.t === 'finished') {
          auto.finished = true;
          if (order >= steps.length && !running) finished();
        }
        if (o.t === 'ver') {
          if (again) {
            again = false;
            pass = 'pass';
            while (running) await sleep(50);
          }
          if (look !== null) endEye();
          if ((module !== 'watch' && busy()) || !ours()) {
            module = 'takeOver';
            post({ t: 'takeOver' });
            return draw();
          }
          if (order < steps.length) return post({ t: 'doc', doc: steps.at(-1).doc, mesh: {} });
          sendDoc();
        }
      })
      .catch(h => {
        console.error(h);
        status(h.message, 1);
      });
  };
  draw();
  return {
    isWatching: () => module === 'watch' || again,
    status: () => ({ running, module, order, step: steps.length, look, halt, again }),
  };
}
