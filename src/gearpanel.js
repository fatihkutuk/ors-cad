// Gear tool: adds a mate to a gear, judges a pair, designs gear trains. All maths lives in src/gears; this file is the panel.
import './gearpanel.css';
import { THREE, V } from './sahne.js';
import * as ops from './gears/ops.js';
import { designTrain, describeTrain } from './gears/train.js';
import { buildTrain } from './gears/trainbuild.js';
import { angleOfDirection } from './gears/place.js';
import { settle } from './gears/bed.js';

const el = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children.filter(c => c != null));
  return e;
};
const show = (v, digits = 2) => String(Math.round(v * 10 ** digits) / 10 ** digits).replace('.', ',');
const number = text => {
  const v = parseFloat(String(text).replace(',', '.'));
  return Number.isFinite(v) ? v : NaN;
};

const STARTERS = [['disli', 'Düz dişli'], ['bevelGear', 'Konik dişli'], ['worm', 'Sonsuz vida'], ['icdisli', 'İç dişli'], ['kremayer', 'Kremayer'], ['cycloidHousing', 'Sikloid redüktör']];
const TRAIN_START = { ratio: 5, rpmIn: 300, rpmOut: 60, byRpm: false, maxTeeth: 60, module: 1.5, bore: 5, height: 8, distance: null, stages: 3 };

export function gearPanel({ S, G, K, T, status, suggest, makeNode, makeGroup, addPart, play, done, busy, watching }) {
  const panel = el('section', { id: 'gear', className: 'kart', ariaLabel: 'Dişli aracı', hidden: true });
  document.querySelector('#vdk').after(panel);
  const ghosts = new THREE.Group();
  let hidden = []; // ids of real parts that a preview stands in for
  G.ust.add(ghosts);
  let state = null; // { tab, mate: {…}, train: {…}, swap, drag }

  const gears = () => S.belge.dugum.filter(d => !d.gizli && d.islem !== 'delik' && S.son.get(d.id)?.m && ops.elementsOf(d, S.deg).length);
  const isGear = d => !!d && !d.gizli && d.islem !== 'delik' && ops.elementsOf(d, S.deg).length > 0;
  const picked = () => [...S.secili].map(S.bul).filter(isGear);

  // ---- ghosts

  function clearGhosts() {
    for (const m of [...ghosts.children]) G.sok(m);
    for (const id of hidden) G.goster(id, true);
    hidden = [];
    G.boya();
  }

  /** nodes: new parts, shown see-through. base: existing parts that would change, shown in place of the real ones */
  function drawGhosts(nodes, base = []) {
    clearGhosts();
    hidden = base.map(d => d.id);
    for (const id of hidden) G.goster(id, false);
    for (const d of [...base, ...nodes]) {
      const old = base.includes(d);
      const solid = K.tek({ ...d, kon: [0, 0, 0], don: [0, 0, 0] }, S.belge.deg);
      const mesh = G.agYap(G.geoAl(K, solid.no, solid.m), d, { gecici: !old, secili: old && S.secili.has(d.id) });
      mesh.userData.fresh = !old;
      const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(...d.don.map(v => v * Math.PI / 180), 'ZYX'));
      mesh.matrixAutoUpdate = false;
      mesh.matrix.compose(V(...d.kon), turn, V(1, 1, 1));
      mesh.matrixWorldNeedsUpdate = true;
      ghosts.add(mesh);
    }
    G.boya();
  }

  /** Moves the camera only when a part of the preview is off screen or under the panel */
  function showGhosts() {
    if (!ghosts.children.length) return;
    ghosts.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(ghosts);
    for (const id of state.tab === 'mate' ? S.secili : []) {
      const size = S.son.get(id)?.olcu?.kutu;
      if (size) box.union(new THREE.Box3(V(...size.min), V(...size.max)));
    }
    const { clientWidth: w, clientHeight: h } = G.rn.domElement;
    const covered = w > 700 ? panel.offsetWidth + 28 : 20;
    const corners = Array.from({ length: 8 }, (_, i) => G.izdusum(V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)));
    if (!corners.some(([x, y]) => x < 10 || y < 10 || x > w - covered || y > h - 10)) return;
    G.bak(null, box.expandByVector(box.getSize(V()).multiplyScalar(w > 700 ? 0.2 : 0.05)));
  }

  // ---- mate of one gear

  function source() {
    const list = picked();
    if (list.length !== 1) return null;
    const node = list[0];
    const elements = ops.elementsOf(node, S.deg);
    const at = Math.min(state.mate.which || 0, elements.length - 1);
    return { node, elements, element: elements[at], part: ops.findNode(node, elements[at].node) };
  }

  /** Fresh choices whenever another gear is picked */
  function prepareMate(src) {
    const key = `${src.node.id}:${src.element.node}`;
    if (state.mate.key === key) return;
    const kinds = ops.mateKinds(src.element, src.part);
    const partners = neighbours(src);
    state.mate = { key, which: state.mate.which || 0, kind: kinds[0]?.[0], ratio: null, teeth: null, angle: 0, along: 0, bore: null, rackTeeth: 16 };
    state.mate.ratio = usualRatio(state.mate.kind, src.element);
    fitTeeth(src);
    const obstacles = S.belge.dugum.filter(d => d.id !== src.node.id && !d.gizli && S.son.get(d.id)?.olcu).map(d => {
      const { min, max } = S.son.get(d.id).olcu.kutu;
      return { o: min.map((v, i) => (v + max[i]) / 2), r: Math.max(max[0] - min[0], max[1] - min[1]) / 2 };
    });
    const angle = ops.roomyDirection(src.element, partners, state.mate.teeth || src.element.z, obstacles);
    state.mate.angle = angle > 180 ? angle - 360 : angle;
  }

  function neighbours(src) {
    const links = ops.linksOf(S.belge.dugum, S.deg);
    return links.filter(l => l.tip !== 'mil' && l.tip !== 'kayis' && (l.a === src.node.id || l.b === src.node.id))
      .map(l => (l.a === src.node.id ? l.db || (l.donen === l.a ? l.k : l.d) : l.da || (l.donen === l.b ? l.k : l.d))).filter(Boolean);
  }

  /** A sensible first ratio for a kind of mate */
  function usualRatio(kind, element) {
    if (kind === 'wormWheel') return 30 / element.z;
    if (element.tip === 'ic') return 1 / 3;
    if (element.arc) return 0.5;
    return kind === 'ring' || kind === 'crown' ? 3 : 2;
  }

  function fitTeeth(src) {
    const m = state.mate;
    if (!ops.hasTeethChoice(m.kind, src.element)) return;
    const [min, max] = ops.teethRange(m.kind, src.element);
    m.teeth = Math.max(min, Math.min(max, ops.teethForRatio(m.ratio, src.element)));
    m.ratio = m.teeth / src.element.z;
  }

  /** The mate and what else changes with it: { dugum, montaj, source, fresh, base, element } */
  function planMate(src, make = ghostNode) {
    const m = state.mate;
    const options = { kind: m.kind, teeth: m.teeth, angle: m.angle, along: m.along, rackTeeth: m.rackTeeth };
    if (m.bore != null) options.bore = m.bore;
    let { node, element } = src;
    if (m.kind === 'bevel' && m.teeth && m.teeth !== element.mate) {
      // the cone of a bevel gear depends on its mate, so the picked gear changes too
      node = ops.patchParams(node, element.node, { mate: m.teeth });
      K.tek(node, S.belge.deg);
      element = ops.elementsOf(node, S.deg).find(o => o.node === element.node);
    }
    const mates = ops.addMate(node, element, options, make, S.deg);
    const nodes = [...S.belge.dugum.map(d => (d.id === node.id ? node : d)), ...mates];
    const settled = settle(K, S.belge, nodes, node.id, S.deg);
    const ids = new Set(mates.map(d => d.id));
    const source = settled.dugum.find(d => d.id === node.id);
    const fresh = settled.dugum.filter(d => ids.has(d.id));
    const base = settled.dugum.filter(d => !ids.has(d.id) && !S.belge.dugum.includes(d));
    return { ...settled, fresh, base, source, element: ops.elementsOf(source, S.deg).find(o => o.node === element.node) };
  }

  const ghostNode = (tur, p) => ({ id: `ghost-${tur}`, ad: tur, tur, p, kon: [0, 0, 0], don: [0, 0, 0], renk: '#1769d2' });

  function previewMate() {
    const src = source();
    const note = panel.querySelector('.plan');
    if (!src || !note) return;
    try {
      const plan = planMate(src);
      drawGhosts(plan.fresh, plan.base);
      state.planned = plan.element;
      const report = plan.fresh.length === 1 && ops.judge(plan.source, plan.fresh[0], S.deg);
      note.className = 'plan';
      note.replaceChildren(facts(report?.info || {}, ops.hasTeethChoice(state.mate.kind, src.element)), ...(report?.warnings || []).map(t => el('p', { className: 'warn', textContent: t })));
      state.ready = true;
    } catch (e) {
      clearGhosts();
      state.planned = src.element;
      note.className = 'plan bad';
      note.replaceChildren(typeof e === 'number' ? 'Bu ölçülerle eş çizilemedi' : e.message);
      state.ready = false;
    }
    const go = panel.querySelector('.add');
    if (go) go.disabled = !state.ready;
  }

  function addMate() {
    const src = source();
    if (!src || busy()) return;
    let plan;
    const taken = [...S.belge.dugum];
    try {
      plan = planMate(src, (tur, p) => {
        const d = makeNode(tur, { p }, taken);
        taken.push(d);
        return d;
      });
    } catch (e) {
      return status(e.message, 1);
    }
    clearGhosts();
    const nodes = plan.fresh;
    S.degistir(() => {
      S.belge.dugum = plan.dugum;
      if (plan.montaj) S.belge.montaj = plan.montaj;
      S.secili = new Set([src.node.id, ...nodes.map(d => d.id)]);
    });
    state.mate = {};
    render();
    status(nodes.length > 1 ? 'Takım tamamlandı' : `${nodes[0].ad} eklendi, dişleri oturdu`);
    if (nodes.length > 1) suggest('Takım tamamlandı.', 'Çalıştır', play);
  }

  // ---- drawing the panel

  function field(label, value, onChange, { unit = '', key, disabled = false } = {}) {
    const input = el('input', { value: value == null || Number.isNaN(value) ? '' : show(value, 4), inputMode: 'decimal', ariaLabel: label, disabled });
    if (key) input.dataset.k = `gear-${key}`;
    const apply = () => {
      const v = input.value.trim() === '' ? null : number(input.value);
      if (Number.isNaN(v)) {
        input.classList.add('kotu');
        return status('Sayı gir', 1);
      }
      onChange(v);
    };
    input.onchange = apply;
    input.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter') input.blur();
      if (e.key === 'Escape') close();
      const step = { ArrowUp: 1, ArrowDown: -1 }[e.key];
      if (step && !Number.isNaN(number(input.value))) {
        e.preventDefault();
        input.value = show(number(input.value) + step * (e.shiftKey ? 10 : 1), 4);
        apply();
      }
    };
    return el('label', { className: 'alan' }, el('span', { textContent: label + (unit ? ` (${unit})` : '') }), input);
  }

  function select(label, list, value, onChange, key) {
    const s = el('select', { ariaLabel: label, onchange: () => onChange(s.value) }, ...list.map(([v, t]) => new Option(t, v)));
    s.value = value;
    if (key) s.dataset.k = `gear-${key}`;
    return el('label', { className: 'alan' }, el('span', { textContent: label }), s);
  }

  const button = (text, onclick, main) => el('button', { textContent: text, onclick, className: main ? 'ana' : '' });

  function facts(info, hideRatio = false) {
    const rows = [];
    const add = (t, v) => rows.push(el('dt', { textContent: t }), el('dd', { textContent: v }));
    // info.ratio: turns of the second gear per turn of the first
    if (info.ratio && !hideRatio) add('Oran', ratioText(1 / info.ratio));
    if (info.travel) add('Bir turda ilerleme', `${show(info.travel)} mm`);
    if (info.shaftDeg) add('Miller arası açı', `${show(info.shaftDeg)}°`);
    if (info.step) add('Bir diş', `${show(info.step)}°`);
    if (info.distance != null) add('Eksen aralığı', `${show(info.distance)} mm`);
    if (info.ideal != null && info.distance != null && Math.abs(info.ideal - info.distance) > 0.02) add('Olması gereken', `${show(info.ideal)} mm`);
    if (info.contact) add('Kavrama oranı', show(info.contact + (info.overlap || 0)));
    if (info.backlash != null && !Number.isNaN(info.backlash)) add('Diş boşluğu', `${show(info.backlash)} mm`);
    if (info.leadDeg != null) add('Kendini kilitler', info.selfLocking ? 'Evet' : info.leadDeg < 20 ? 'Büyük ölçüde' : 'Hayır');
    return el('dl', {}, ...rows);
  }

  function render() {
    if (!state) return;
    const focus = document.activeElement?.dataset?.k;
    const tabs = el('div', { className: 'tabs', role: 'tablist' });
    for (const [id, text] of [['mate', 'Eş dişli'], ['train', 'Dişli dizisi']]) {
      const b = button(text, () => {
        state.tab = id;
        clearGhosts();
        render();
      });
      b.role = 'tab';
      b.ariaSelected = String(state.tab === id);
      tabs.append(b);
    }
    panel.replaceChildren(el('h2', { textContent: 'Dişli' }), tabs, ...(state.tab === 'train' ? trainView() : mateView()), el('button', { className: 'hkapat', textContent: 'Bitti', onclick: close }));
    if (focus) panel.querySelector(`[data-k="${focus}"]`)?.focus();
    if (state.tab === 'train') previewTrain();
    else if (picked().length === 1) previewMate();
    else clearGhosts();
    showGhosts();
  }

  function mateView() {
    const list = picked();
    if (list.length === 2) return pairView(list);
    if (list.length > 2) return [el('p', { className: 'text', textContent: 'Karşılaştırmak için iki dişli seç.' })];
    if (!list.length) return emptyView();
    const src = source();
    prepareMate(src);
    const m = state.mate;
    const kinds = ops.mateKinds(src.element, src.part);
    if (!kinds.length) return [el('p', { className: 'text', textContent: `${src.node.ad} için eş eklenemiyor. Kasnaklar kayışla çalışır: ikinci kasnağı paletten ekle.` })];
    const again = change => {
      change();
      render();
    };
    const rows = [el('p', { className: 'pairNames', textContent: src.node.ad })];
    if (src.elements.length > 1) {
      rows.push(select('Hangi dişli', src.elements.map((e, i) => [String(i), `${ops.findNode(src.node, e.node)?.ad || 'Dişli'} (${e.z ?? ''} diş)`]), String(m.which), v => {
        state.mate = { which: +v };
        render();
      }, 'which'));
    }
    if (kinds.length > 1) rows.push(select('Eşi', kinds, m.kind, v => again(() => {
      m.kind = v;
      m.ratio = usualRatio(v, src.element);
      fitTeeth(src);
    }), 'kind'));
    else rows.push(el('p', { className: 'text', textContent: kinds[0][0] === 'set' ? setText(src.part.tur) : `Eşi: ${kinds[0][1].toLocaleLowerCase('tr')}` }));
    if (ops.hasTeethChoice(m.kind, src.element)) {
      if (src.element.tip !== 'dogru') rows.push(
        field('Oran', m.ratio, v => again(() => {
          if (!(v > 0)) return status('Oran sıfırdan büyük olmalı', 1);
          m.ratio = v;
          fitTeeth(src);
        }), { key: 'ratio' }),
      );
      rows.push(
        field('Diş sayısı', m.teeth, v => again(() => {
          m.teeth = Math.round(v || 0);
          m.ratio = m.teeth / src.element.z;
        }), { key: 'teeth' }),
      );
    }
    if (m.kind === 'bevel') rows.push(field('Diş sayısı', m.teeth ?? src.element.mate, v => again(() => { m.teeth = Math.round(v || 0); }), { key: 'teeth' }));
    if (m.kind === 'rack') rows.push(field('Kremayer dişi', m.rackTeeth, v => again(() => { m.rackTeeth = Math.max(2, Math.min(200, Math.round(v || 16))); }), { key: 'rack' }));
    if (m.kind !== 'rack' && m.kind !== 'ring') rows.push(field('Mil deliği', m.bore ?? ops.valuesOf(src.part, S.deg).mil ?? 5, v => again(() => { m.bore = Math.max(0, v ?? 0); }), { unit: 'mm', key: 'bore' }));
    if (src.element.tip === 'dogru') {
      const limit = Math.floor(src.element.L / 2);
      rows.push(slider('Yeri', m.along, -limit, limit, 1, ' mm', v => { m.along = v; }));
    } else if (!src.part.tur.startsWith('cycloid')) rows.push(slider('Yön', m.angle, -180, 180, 5, '°', v => { m.angle = v; }));
    rows.push(el('div', { className: 'plan' }));
    const add = button(kinds[0][0] === 'set' && src.part.tur.startsWith('cycloid') ? 'Takımı tamamla' : 'Ekle', addMate, true);
    add.classList.add('add');
    rows.push(el('div', { className: 'buttons' }, add), el('p', { className: 'text', textContent: `${src.part.tur.startsWith('cycloid') ? '' : `${src.element.tip === 'dogru' ? 'Yerini' : 'Yönü'} değiştirmek için önizlemeyi sürükle. `}Karşılaştırmak için başka bir dişliye tıkla.` }));
    return rows;
  }

  const setText = tur => (tur.startsWith('cycloid') ? 'Gövde, disk, kam ve çıkış aynı ölçüyle yerine konur.' : 'Eşi aynı ölçüyle yerine konur.');

  function slider(label, value, min, max, step, unit, set) {
    const range = el('input', { type: 'range', min, max, step, value, ariaLabel: label });
    const box = el('input', { value: show(value), inputMode: 'decimal', ariaLabel: `${label}, sayı` });
    box.dataset.k = 'gear-angle-box';
    const apply = v => {
      set(v);
      range.value = v;
      box.value = show(v) + unit;
      previewMate();
    };
    box.value += unit;
    range.oninput = () => apply(+range.value);
    box.onchange = () => {
      const v = number(box.value);
      if (Number.isNaN(v)) return status('Sayı gir', 1);
      apply(Math.max(min, Math.min(max, v)));
    };
    box.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Enter') box.blur();
      if (e.key === 'Escape') close();
    };
    state.setAngle = apply;
    return el('label', { className: 'angle' }, el('span', { textContent: label }), range, box);
  }

  function emptyView() {
    const list = gears();
    if (list.length) return [el('p', { className: 'text', textContent: 'Bir dişliye tıkla: ona uyan eşi ekle. İki dişliye tıkla: birlikte çalışıp çalışmadığını gör.' })];
    return [
      el('p', { className: 'text', textContent: 'Tasarımda dişli yok. Birini ekle, eşini program hesaplasın.' }),
      el('div', { className: 'buttons two' }, ...STARTERS.map(([tur, name]) => button(name, () => {
        const id = addPart(tur);
        if (id) S.sec(id);
        render();
      }))),
    ];
  }

  // ---- two gears

  function pairView(list) {
    const [a, b] = state.swap ? [list[1], list[0]] : list;
    const report = ops.judge(a, b, S.deg);
    const rows = [
      el('p', { className: 'pairNames', textContent: `${a.ad} ve ${b.ad}` }),
      el('div', { className: 'state' + (report.ok ? '' : ' no'), textContent: report.ok ? 'Birlikte çalışır' : 'Birlikte çalışmaz' }),
      ...report.reasons.slice(0, 4).map(r => el('p', { className: 'bad', textContent: r.text[0].toLocaleUpperCase('tr') + r.text.slice(1) })),
      ...report.warnings.map(t => el('p', { className: 'warn', textContent: t })),
      facts(report.info),
    ];
    if (report.fix) {
      rows.push(el('div', { className: 'buttons' }, button(report.fix.label, () => fixPair(a, b), true), button(`Değişecek: ${b.ad}`, () => {
        state.swap = !state.swap;
        render();
      })));
    } else if (report.ok) {
      const misfit = Math.abs((report.info.distance ?? 0) - (report.info.ideal ?? report.info.distance ?? 0)) > 0.05;
      rows.push(el('div', { className: 'buttons two' }, button(misfit ? 'Yerine oturt' : 'Çalıştır', () => (misfit ? fixPair(a, b) : play()), true), button('Yeni eş ekle', () => {
        S.secili = new Set([b.id]);
        state.mate = {};
        S.ciz();
        render();
      })));
    }
    return rows;
  }

  function apply({ dugum, montaj }) {
    S.degistir(() => {
      S.belge.dugum = dugum;
      if (montaj) S.belge.montaj = montaj;
    });
  }

  function fixPair(a, b) {
    if (busy()) return;
    if (b.kilit) return status(`${b.ad} kilitli. Kilidini aç ya da ötekini değiştir`, 1);
    try {
      const r = ops.fitPair(a, b, S.deg);
      if (a.kilit && Object.keys(r.changed.a).length) return status(`${a.ad} kilitli, ölçüsü değişemez`, 1);
      K.tek(r.a, S.belge.deg);
      K.tek(r.b, S.belge.deg);
      const before = structuredClone(S.belge.dugum);
      const nodes = S.belge.dugum.map(d => (d.id === a.id ? r.a : d.id === b.id ? r.b : d));
      apply(settle(K, S.belge, nodes, a.id, S.deg));
      const fine = ops.judge(S.bul(a.id), S.bul(b.id), S.deg);
      status(fine.ok ? `${b.ad} yerine oturdu` : `${b.ad} tam oturmadı: ${fine.reasons[0].text}`, !fine.ok);
      offerRefit(before, b.id, a.id);
    } catch (e) {
      status(e.message, 1);
    }
    render();
  }

  // ---- gear train

  function trainView() {
    const t = state.train;
    const again = change => {
      change();
      t.pick = 0;
      findTrains();
      render();
    };
    const rows = [
      select('İstenen', [['ratio', 'Oran'], ['rpm', 'Devir']], t.byRpm ? 'rpm' : 'ratio', v => again(() => { t.byRpm = v === 'rpm'; }), 'by'),
      ...(t.byRpm
        ? [field('Giriş devri', t.rpmIn, v => again(() => { t.rpmIn = v; }), { unit: 'devir/dk', key: 'in' }), field('Çıkış devri', t.rpmOut, v => again(() => { t.rpmOut = v; }), { unit: 'devir/dk', key: 'out' })]
        : [field('Oran', t.ratio, v => again(() => { t.ratio = v; }), { key: 'tratio' })]),
      field('Eksen aralığı', t.distance, v => again(() => { t.distance = v; }), { unit: 'mm, boşsa serbest', key: 'dist' }),
      field('En çok diş', t.maxTeeth, v => again(() => { t.maxTeeth = Math.round(v || 0); }), { key: 'max' }),
      select('En çok kademe', [['1', '1'], ['2', '2'], ['3', '3']], String(t.stages), v => again(() => { t.stages = +v; }), 'stages'),
      field('Modül', t.module, v => again(() => { t.module = v; }), { key: 'mod' }),
      field('Dişli kalınlığı', t.height, v => again(() => { t.height = v; }), { unit: 'mm', key: 'height' }),
      field('Mil çapı', t.bore, v => again(() => { t.bore = v; }), { unit: 'mm', key: 'tbore' }),
    ];
    if (t.error) rows.push(el('p', { className: 'bad', textContent: t.error }));
    else {
      rows.push(el('ul', { className: 'choices' }, ...t.list.map((s, i) => {
        const b = el('button', { onclick: () => { t.pick = i; render(); } },
          el('b', { textContent: describeTrain(s) }),
          el('small', { textContent: s.error < 0.005 ? 'tam' : `%${show(s.error)} sapma` }),
          el('small', { textContent: `${ratioText(s.ratio)}, ${s.kind === 'worm' ? 'dik mil' : `${s.stages.length} kademe`}, eksen aralığı ${show(s.distance)} mm${s.stages[0].m !== t.module ? `, modül ${show(s.stages[0].m)}` : ''}` }));
        b.ariaPressed = String(i === t.pick);
        return el('li', {}, b);
      })));
      rows.push(el('p', { className: 'plan' }));
      const add = button('Kur', addTrain, true);
      add.classList.add('add');
      rows.push(el('div', { className: 'buttons' }, add));
    }
    return rows;
  }

  const ratioText = r => (Math.abs(r - 1) < 1e-6 ? '1 : 1' : r > 1 ? `${show(r, 3)} : 1 yavaşlatır` : `1 : ${show(1 / r, 3)} hızlandırır`);

  function findTrains() {
    const t = state.train;
    t.error = '';
    t.list = [];
    try {
      for (const [v, name] of [[t.module, 'Modül'], [t.height, 'Dişli kalınlığı'], [t.maxTeeth, 'En çok diş']]) if (!(v > 0)) throw new Error(`${name} sıfırdan büyük olmalı`);
      if (t.byRpm && !(t.rpmIn > 0 && t.rpmOut > 0)) throw new Error('Devirler sıfırdan büyük olmalı');
      const ratio = t.byRpm ? t.rpmIn / t.rpmOut : t.ratio;
      t.list = designTrain({ ratio, maxTeeth: t.maxTeeth, minTeeth: Math.min(14, t.maxTeeth - 1), module: t.module, distance: t.distance, stages: t.stages });
    } catch (e) {
      t.error = e.message;
    }
  }

  /** Free spot to the right of everything that is there */
  function freeSpot(solution) {
    let x = null;
    for (const d of S.belge.dugum) {
      const box = S.son.get(d.id)?.olcu?.kutu;
      if (box && !d.gizli) x = Math.max(x ?? -Infinity, box.max[0]);
    }
    const first = solution.stages[0];
    if (solution.kind === 'worm') return [x == null ? 0 : Math.round(x + first.m * (first.z2 / 2 + 2) + 10), 0, 0];
    return [x == null ? -Math.round(solution.distance / 2) : Math.round(x + first.m * (first.z1 / 2 + 1) + 10), 0, 0];
  }

  function planTrain(make = ghostNamed, group = ghostGroup) {
    const t = state.train;
    const s = t.list[t.pick];
    return buildTrain(s, { height: t.height, bore: t.bore ?? 0, distance: t.distance, origin: freeSpot(s), centreBed: !S.belge.dugum.length }, { make, makeGroup: group }, S.deg);
  }

  let ghostCount = 0;
  const ghostNamed = (tur, p) => ({ ...ghostNode(tur, p), id: `ghost-${ghostCount++}`, renk: tur === 'silindir' ? '#66737f' : '#1769d2' });
  const ghostGroup = cocuk => ({ id: `ghost-${ghostCount++}`, ad: 'grup', tur: 'grup', cocuk, kon: [0, 0, 0], don: [0, 0, 0], renk: '#4b86a6' });

  function previewTrain() {
    const t = state.train;
    if (t.error || !t.list.length) return clearGhosts();
    const note = panel.querySelector('.plan');
    try {
      drawGhosts(planTrain().nodes);
      note.textContent = '';
      state.ready = true;
    } catch (e) {
      clearGhosts();
      note.className = 'plan bad';
      note.textContent = e.message;
      state.ready = false;
    }
    panel.querySelector('.add').disabled = !state.ready;
  }

  function addTrain() {
    if (busy()) return;
    let built;
    const taken = [...S.belge.dugum];
    const make = (tur, p, name) => {
      const d = makeNode(tur, { p, ad: name }, taken);
      taken.push(d);
      return d;
    };
    try {
      built = planTrain(make, (children, name) => {
        const g = makeGroup(children, name, taken);
        taken.push(g);
        return g;
      });
      for (const d of built.nodes) K.tek(d, S.belge.deg);
    } catch (e) {
      return status(e.message, 1);
    }
    clearGhosts();
    S.degistir(() => {
      S.belge.dugum.push(...built.nodes);
      S.belge.montaj = { ...S.belge.montaj, ...built.bed };
      S.belge.hareket = { motor: built.motor, hiz: 20 };
      S.secili = new Set();
    });
    close();
    suggest('Dişli dizisi kuruldu. Basmadan önce Baskıya diz.', 'Çalıştır', play);
  }

  // ---- neighbours of a changed gear

  let snapshot = [];
  const remember = () => { snapshot = S.belge.dugum.some(d => isGear(d)) ? structuredClone(S.belge.dugum) : []; };
  const sizes = d => JSON.stringify([d.p, d.olcek, (d.cocuk || []).map(c => [c.p, c.id])]);

  function watchChanges() {
    if (S.onizleme || watching()) return remember();
    const before = snapshot;
    remember();
    if (!before.length) return;
    const now = new Map(S.belge.dugum.map(d => [d.id, d]));
    const changed = before.filter(d => now.has(d.id) && sizes(d) !== sizes(now.get(d.id)) && isGear(now.get(d.id)));
    if (changed.length !== 1) return;
    // after the panel's own question about equal parts, so this one stays on screen
    setTimeout(() => offerRefit(before, changed[0].id), 0);
  }

  function offerRefit(before, id, except) {
    if (!S.bul(id) || S.onizleme) return;
    let broken;
    try {
      broken = ops.brokenLinks(before, S.belge.dugum, id, S.deg).filter(l => l.a !== except && l.b !== except);
    } catch {
      return;
    }
    if (!broken.length) return;
    const names = broken.map(l => S.bul(l.a === id ? l.b : l.a)?.ad).filter(Boolean);
    suggest(names.length > 1 ? `${names.length} komşu dişli artık kavramıyor.` : `${names[0]} artık kavramıyor.`, names.length > 1 ? 'Komşuları uydur' : 'Yerine oturt', () => {
      const r = ops.refit(before, S.belge.dugum, id, S.deg);
      try {
        for (const d of r.nodes) if (r.moved.includes(d.id)) K.tek(d, S.belge.deg);
      } catch (e) {
        return status(`Uydurulamadı: ${e.message}`, 1);
      }
      apply(settle(K, S.belge, r.nodes, id, S.deg));
      status(r.left.length ? `${r.left.join(', ')} uydurulamadı: kilitli ya da iki dişli arasında kalmış` : `${r.moved.length} parça yeniden oturdu`, r.left.length);
    });
  }

  // ---- mouse

  function hitGhost(e) {
    if (!ghosts.children.length || state.tab !== 'mate') return false;
    const ray = G.isin(e);
    const caster = new THREE.Raycaster(ray.origin, ray.direction);
    ghosts.updateMatrixWorld(true);
    const hit = caster.intersectObjects(ghosts.children.filter(m => m.userData.fresh), false)[0];
    if (!hit) return false;
    const other = G.vur(e);
    return !other || other.nokta.distanceTo(ray.origin) > hit.distance;
  }

  function angleAt(e, src) {
    const element = state.planned || src.element;
    const o = V(...element.o);
    if (element.tip === 'dogru') return G.eksendeki(e, o, V(...element.yon));
    const p = G.duzlem(e, V(...element.n), o.addScaledVector(V(...element.n), (element.a + element.b) / 2));
    return p && angleOfDirection(element.n, p.sub(o).toArray());
  }

  /** Mouse down on the scene while the tool is open. True when the tool used it */
  function click(e) {
    const src = state.tab === 'mate' && source();
    if (src && hitGhost(e) && state.setAngle) {
      const start = angleAt(e, src);
      const from = src.element.tip === 'dogru' ? state.mate.along : state.mate.angle;
      if (start == null) return true;
      let moved = false;
      const move = m => {
        if (Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 4) moved = true;
        if (!moved) return;
        const now = angleAt(m, src);
        if (now == null) return;
        const step = m.shiftKey ? 1 : src.element.tip === 'dogru' ? 1 : 15;
        let v = Math.round((from + now - start) / step) * step;
        if (src.element.tip === 'dogru') {
          const limit = src.element.L / 2;
          v = Math.max(-limit, Math.min(limit, v));
        } else v = ((v + 180) % 360 + 360) % 360 - 180;
        const current = src.element.tip === 'dogru' ? state.mate.along : state.mate.angle;
        if (v !== current) state.setAngle(v);
      };
      const up = () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        // a plain click goes through the preview to the gear behind it
        if (!moved) pick(e);
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
      return true;
    }
    return pick(e);
  }

  function pick(e) {
    const v = G.vur(e);
    if (!v) return false;
    const node = S.bul(v.id);
    if (!isGear(node)) {
      status(`${node?.ad || 'Bu parça'} dişli değil`);
      return true;
    }
    const chosen = picked().map(d => d.id);
    state.swap = false;
    if (chosen.length === 1 && chosen[0] !== node.id) S.secili = new Set([chosen[0], node.id]);
    else S.secili = new Set([node.id]);
    if (state.tab === 'train') state.tab = 'mate';
    S.ciz();
    render();
    done();
    return true;
  }

  function hover(e) {
    const over = hitGhost(e);
    G.rn.domElement.style.cursor = over ? 'grab' : isGear(S.bul(G.vur(e)?.id)) ? 'pointer' : '';
  }

  function open() {
    if (state) return close();
    if (S.onizleme || busy()) return;
    state = { tab: 'mate', mate: {}, train: { ...TRAIN_START, list: [], pick: 0, error: '' }, swap: false, ready: false };
    findTrains();
    S.secili = new Set(picked().slice(0, 2).map(d => d.id));
    T.acik = false;
    S.ciz();
    panel.hidden = false;
    render();
    done();
  }

  function close() {
    if (!state) return;
    state = null;
    clearGhosts();
    panel.hidden = true;
    T.acik = true;
    G.rn.domElement.style.cursor = '';
    S.ciz();
    done();
  }

  S.dinle(selection => {
    if (!selection) watchChanges();
    if (state && !panel.contains(document.activeElement)) render();
    else if (state && !selection) render();
  });

  return { open, close, isOpen: () => !!state, click, hover, isGear, any: () => gears().length > 0, state: () => state };
}
