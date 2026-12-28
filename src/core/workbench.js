// Arayüzsüz çizim tezgâhı: tasarımı adım adım kurar, her adımı gerçek çekirdekle hesaplar. Hatalı adım belgeyi değiştirmez.
// MCP sunucusu bunu kullanır; belgesi programın kendi belgesidir.
import { toStored } from './file-format.js';
import { PARTS, GROUPS, PRESETS } from '../parts/index.js';
import { SETS, setNodes } from '../parts/mechanisms-core.js';
import { placeSet } from '../assembly/packing.js';
import { evaluate } from './expressions.js';
import { eulerToQuaternion, quaternionToEuler, rotateVector, quatMultiply } from './tree.js';
import { topology } from '../kernel/topology.js';
import {
  account as calculateScrew,
  layers,
  placeIt,
  spacing,
  overflow,
  splitScrewGroup,
  DEFAULTS,
} from '../fasteners/engine.js';
import { SOCKET_HEADS, SOCKET_ENDS } from '../parts/fasteners.js';
import { METRIC_SIZES } from '../parts/primitives.js';
import { mechanism, solve, align } from '../motion/engine.js';
import { assemble, rotatingParts } from '../assembly/solver.js';
import { partInput, applyAssembly, explodeAssembly } from '../assembly/input.js';
import { gearCommands, GEAR_HELP } from '../gears/commands.js';
import { overhangs } from '../printing/overhangs.js';
import { stl, obj, threeMf } from '../io/export.js';
import { designGlb } from '../io/design-glb.js';
import { plain } from '../ui/search.js';
import {
  round,
  newId,
  withNewIds,
  uniqueName,
  createNode,
  makeGroup,
  freeSpot,
  outputSolid,
  usedMeshes,
  toLocal,
  validate,
} from './document.js';

export const DIRECTIONS = {
  top: [0, 0, 1],
  bottom: [0, 0, -1],
  right: [1, 0, 0],
  left: [-1, 0, 0],
  rear: [0, 1, 0],
  front: [0, -1, 0],
};
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  long = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const short = v => Math.round(v * 100) / 100,
  isNumber = v => typeof v === 'number' && Number.isFinite(v),
  isSize = v => isNumber(v) || (typeof v === 'string' && v.length < 200);
const triple = (v, name) => {
    if (!Array.isArray(v) || v.length !== 3 || !v.every(isSize)) throw new Error(`${name} üç sayı olmalı: [x, y, z]`);
    return v.map(q => (isNumber(q) ? round(q) : q));
  },
  pair = (v, name) => {
    if (!Array.isArray(v) || v.length < 2 || !v.every(isNumber)) throw new Error(`${name} iki sayı olmalı: [x, y]`);
    return v;
  },
  plus = (v, name) => {
    if (!(isNumber(v) && v > 0)) throw new Error(`${name} sıfırdan büyük bir sayı olmalı`);
    return v;
  };
const readySet = type =>
  Object.hasOwn(PRESETS, type) && PRESETS[type].set
    ? { ...PRESETS[type], fields: SETS[PRESETS[type].set].fields }
    : null;
export const partInfo = type => {
  const P = readySet(type) || PARTS[type];
  return {
    type,
    name: P.name,
    group: P.group,
    ...(P.set && P.topic
      ? {
          kit: `${SETS[P.set].seats({}).length} parça birlikte eklenir, sonra montajla ile birleşir. ${SETS[P.set].note}`,
        }
      : {}),
    ...(P.hole ? { cutter: true } : {}),
    ...(P.metal ? { purchased: true } : {}),
    sizes: Object.fromEntries(
      Object.entries(P.fields).map(([k, a]) => [
        k,
        {
          name: a.e,
          fallback: a.v,
          ...(a.options ? { option: a.options.map(q => (Array.isArray(q) ? `${q[0]}: ${q[1]}` : q)) } : {}),
          ...(a.min !== undefined ? { least: a.min } : {}),
        },
      ]),
    ),
  };
};
export function searchParts(query, group) {
  const k = plain(query || '')
    .split(/\s+/)
    .filter(Boolean);
  return Object.entries({ ...PARTS, ...Object.fromEntries(Object.entries(PRESETS).filter(([, H]) => H.set)) })
    .filter(([, P]) => !group || P.group === group)
    .map(([t, P]) => {
      const a = plain(P.name),
        e = plain(`${t} ${P.search || ''} ${P.group}`);
      let p = 0;
      for (const q of k) {
        const s = a.split(' ').includes(q)
          ? 5 + (t === q || plain(P.name) === `duz ${q}`) * 2
          : a.includes(q)
            ? 3
            : e.includes(q)
              ? 1
              : 0;
        if (!s) return null;
        p += s;
      }
      return { t, p: p - a.length * 0.01 + (P.topic ? 0.5 : 0) };
    })
    .filter(Boolean)
    .sort((a, b) => b.p - a.p)
    .map(q => q.t);
}

export function createWorkbench(K) {
  let doc = { name: 'Adsız tasarım', nodes: [], vars: [] },
    last = new Map(),
    vars = {},
    history = [],
    plate = [220, 220, 250];
  const every = (l = doc.nodes) => l.flatMap(d => [d, ...(d.children ? every(d.children) : [])]),
    body = () => doc.nodes.filter(d => !d.hidden && d.operation !== 'hole');
  // Parçayı kimliğiyle ya da adıyla bulur; en üsttekiler önce gelir. derin: birleşik parçaların içine de bakar
  function lookup(a, depth) {
    const l = depth ? [...doc.nodes, ...every()] : doc.nodes,
      s = plain(a ?? ''),
      d = l.find(q => q.id === a) || l.find(q => q.name === a) || l.find(q => plain(q.name) === s);
    if (d) return d;
    const inner = !depth && every().find(q => q.id === a || plain(q.name) === s);
    throw new Error(
      inner
        ? `"${a}" birleşik bir parçanın içinde. Bu işlemi birleşik parçanın kendisine uygula`
        : `"${a}" adlı parça yok. Tasarımdakiler: ${doc.nodes.map(q => q.name).join(', ') || 'boş'}`,
    );
  }
  const multi = l => {
    if (!Array.isArray(l) || !l.length) throw new Error('En az bir parça adı ver');
    return [...new Set(l.map(q => lookup(q)))];
  };
  function tally() {
    const r = K.build(doc.nodes, doc.vars);
    vars = r.vars;
    last = new Map(r.result.map(s => [s.id, s.fail ? s : { ...s, size: K.size(s.m) }]));
    return r;
  }
  /** Değişikliği dener. Bir parça hesaplanamazsa eski hale döner ve nedenini söyler. */
  function tryOut(f) {
    const old = doc,
      once = new Map(old.nodes.map(d => [d.id, last.get(d.id)?.fail]));
    doc = structuredClone(old);
    try {
      const r = f() || {};
      const { result } = tally(),
        h = result.find(s => s.fail && !once.get(s.id));
      if (h) throw new Error(`${doc.nodes.find(d => d.id === h.id).name}: ${h.fail}`);
      history.push(old);
      if (history.length > 200) history.shift();
      return { ...r, ids: (r.ids || []).filter(i => doc.nodes.some(d => d.id === i)) };
    } catch (e) {
      doc = old;
      tally();
      throw e;
    }
  }
  const modifyInner = (id, f) => {
    const walk = l => l.map(d => (d.id === id ? f(d) : d.children ? { ...d, children: walk(d.children) } : d));
    doc.nodes = walk(doc.nodes);
  };
  function sizes(type, p) {
    const P = PARTS[type];
    if (!P) return p;
    const o = {};
    for (const [k, v] of Object.entries(p || {})) {
      const a = P.fields[k];
      if (!a)
        throw new Error(
          `${P.name} parçasında "${k}" ölçüsü yok. Var olanlar: ${Object.entries(P.fields)
            .map(([q, b]) => `${q} (${b.e})`)
            .join(', ')}`,
        );
      if (typeof a.v === 'boolean' ? typeof v !== 'boolean' : !['number', 'string'].includes(typeof v))
        throw new Error(`${a.e} için geçersiz değer`);
      o[k] = v;
    }
    return o;
  }
  const boxes = () => [...last.values()].filter(s => s.size).map(s => s.size.box);
  const put = (d, position) => {
    if (position) {
      d.position = triple(position, 'position');
      return;
    }
    d.position = freeSpot(K.size(K.single(d, doc.vars).m).box, boxes(), plate);
  };
  const shared = ({ name, rotation: rotationAxis, color, cutter }) => ({
      ...(name ? { name: String(name).slice(0, 80) } : {}),
      ...(rotationAxis ? { rotation: triple(rotationAxis, 'rotation') } : {}),
      ...(color ? { color: readColor(color) } : {}),
      ...(cutter === undefined ? {} : { operation: cutter ? 'hole' : undefined }),
    }),
    readColor = r => {
      if (!/^#[0-9a-f]{6}$/i.test(r)) throw new Error('Renk #rrggbb biçiminde olmalı');
      return r;
    };

  // --- eskiz: yapay zekânın kolay yazacağı biçimden programın eskizine
  const SHAPE = {
    rectangle: s => {
      const [x, y] = pair(s.centre || [0, 0], 'centre'),
        w = plus(s.width, 'width') / 2,
        h = plus(s.height, 'height') / 2;
      return {
        type: 'rect',
        a: [x - w, y - h],
        b: [x + w, y + h],
        ...(s.corner_radius > 0 ? { yr: Math.min(s.corner_radius, Math.min(w, h) - 0.01) } : {}),
      };
    },
    circle: s => ({
      type: 'circle',
      m: pair(s.centre || [0, 0], 'centre').slice(0, 2),
      r: plus(s.diameter, 'diameter') / 2,
    }),
    slot: s => ({
      type: 'slot',
      a: pair(s.start, 'start').slice(0, 2),
      b: pair(s.end, 'end').slice(0, 2),
      r: plus(s.diameter, 'diameter') / 2,
    }),
    regular: s => {
      if (!(Number.isInteger(s.sides) && s.sides > 2 && s.sides < 65))
        throw new Error('sides 3 ile 64 arasında tam sayı olmalı');
      return {
        type: 'regular',
        m: pair(s.centre || [0, 0], 'centre').slice(0, 2),
        r: plus(s.diameter, 'diameter') / 2,
        k: s.sides,
        angle: s.angle || 0,
      };
    },
    line: s => {
      if (!Array.isArray(s.points) || s.points.length < (s.open ? 2 : 3) || s.points.length > 2000)
        throw new Error('points: kapalı çizgide en az üç, açık çizgide en az iki nokta');
      return {
        type: 'polygon',
        n: s.points.map(n => pair(n, 'point').slice(0, 3)),
        ...(s.open ? { isOpen: true } : {}),
      };
    },
  };
  const makeSketch = l => {
    if (!Array.isArray(l) || !l.length) throw new Error('En az bir şekil ver');
    return {
      shapes: l.map(s => {
        if (!SHAPE[s?.type]) throw new Error(`Şekil türü ${Object.keys(SHAPE).join(', ')} olmalı`);
        return { ...SHAPE[s.type](s), ...(s.hole ? { hole: true } : {}) };
      }),
    };
  };
  const METHOD = {
    extrude: o => ({
      h: o.height ?? 10,
      ...(o.twist ? { twist: o.twist } : {}),
      ...(o.top_scale != null ? { thinDown: o.top_scale } : {}),
    }),
    revolve: o => ({ module: 'revolve', angle: o.angle ?? 360 }),
    pipe: o => ({
      module: 'pipe',
      diameter: o.diameter ?? 6,
      ...(o.inner_diameter ? { inner: o.inner_diameter } : {}),
    }),
    loft: o => ({ module: 'loft', h: o.height ?? 20 }),
    sweep: o => ({ module: 'sweep', ...(o.rise ? { elevation: o.rise } : {}) }),
  };

  // --- kenar ve yüz seçimi: "ust", "dikey" gibi adla ya da yakınındaki noktayla
  function edges(d, selection) {
    const s = last.get(d.id),
      T = topology(K.mesh(s.m)),
      { min, max } = s.size.box,
      l = T.chain.map(z => {
        const P = z.point.map(i => T.P[i]),
          j = Math.floor((P.length - 1) / 2),
          middle = P[j].map((v, i) => (v + P[j + 1][i]) / 2),
          Z = P.map(q => q[2]);
        let len = 0;
        for (let i = 1; i < P.length; i++) len += long(P[i], P[i - 1]);
        return {
          P,
          middle,
          len,
          closed: z.closed,
          top: Math.min(...Z) > max[2] - 0.05,
          bottom: Math.max(...Z) < min[2] + 0.05,
          vertical: P.length === 2 && Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) < 0.01,
          outer: P.some(q => [0, 1].some(i => q[i] < min[i] + 0.05 || q[i] > max[i] - 0.05)),
        };
      });
    if (selection === undefined) return l;
    if (Array.isArray(selection))
      return selection.map(p => {
        const n = triple(p, 'kenar noktası');
        let wide = null;
        for (const k of l)
          for (let i = 1; i < k.P.length; i++) {
            const a = k.P[i - 1],
              b = k.P[i],
              v = b.map((q, j) => q - a[j]),
              t = Math.max(
                0,
                Math.min(
                  1,
                  dot3(
                    n.map((q, j) => q - a[j]),
                    v,
                  ) / (dot3(v, v) || 1),
                ),
              ),
              u = long(
                n,
                a.map((q, j) => q + v[j] * t),
              );
            if (!wide || u < wide.u) wide = { u, k };
          }
        if (!wide || wide.u > 3)
          throw new Error(`[${n.join(', ')}] noktasına 3 mm'den yakın kenar yok. inspect ile kenarların ortasını al`);
        return wide.k;
      });
    const f = {
      all: () => true,
      top: k => k.top,
      bottom: k => k.bottom,
      vertical: k => k.vertical,
      top_outer: k => k.top && k.outer,
      bottom_outer: k => k.bottom && k.outer,
    }[selection];
    if (!f) throw new Error('edges: all, top, bottom, vertical, top_outer, bottom_outer ya da nokta listesi');
    const r = l.filter(f);
    if (!r.length) throw new Error(`Bu parçada "${selection}" kenar yok`);
    return r;
  }
  function faces(d, selection) {
    const s = last.get(d.id),
      g = K.mesh(s.m),
      T = topology(g);
    return selection.map(q => {
      const n =
        DIRECTIONS[q] || (Array.isArray(q?.direction) ? q.direction.map(v => v / Math.hypot(...q.direction)) : null);
      if (!n) throw new Error('faces: top, bottom, front, rear, left, right ya da { point, direction }');
      let wide = null;
      T.U.forEach((u, i) => {
        if (dot3(T.N[i], n) < 0.999) return;
        const [A, B, C] = u.map(j => T.P[j]),
          o = A.map((v, j) => (v + B[j] + C[j]) / 3),
          e1 = B.map((v, j) => v - A[j]),
          e2 = C.map((v, j) => v - A[j]),
          take = Math.hypot(
            e1[1] * e2[2] - e1[2] * e2[1],
            e1[2] * e2[0] - e1[0] * e2[2],
            e1[0] * e2[1] - e1[1] * e2[0],
          ),
          p = q.point ? -long(o, q.point) : dot3(o, n);
        if (!wide || p > wide.p + 1e-3 || (Math.abs(p - wide.p) <= 1e-3 && take > wide.take))
          wide = { p, take, o, n: T.N[i] };
      });
      /* önce en dıştaki düzlem, aynı düzlemde en büyük üçgen */ if (!wide)
        throw new Error('Bu yöne bakan düz yüz yok');
      return wide;
    });
  }

  const gears = gearCommands({
    K,
    doc: () => doc,
    vars: () => vars,
    change: tryOut,
    find: a => lookup(a, true),
    makeNode: (l, type, p, name) => createNode(l, type, { p, ...(name ? { name } : {}) }),
    makeGroup: (l, c, name) => makeGroup(l, c, { name: uniqueName(l, name) }),
    freeX: () => {
      const k = boxes();
      return k.length ? Math.max(...k.map(q => q.max[0])) : null;
    },
  });
  /** All pieces of a ready set, side by side on the table */
  function addSet(g) {
    const set = readySet(g.type);
    const values = {};
    for (const [key, value] of Object.entries(g.sizes || {})) {
      if (!set.fields[key])
        throw new Error(
          `${set.name} takımında "${key}" ölçüsü yok. Var olanlar: ${Object.entries(set.fields)
            .map(([k, a]) => `${k} (${a.e})`)
            .join(', ')}`,
        );
      if (!['number', 'string'].includes(typeof value)) throw new Error(`${set.fields[key].e} için geçersiz değer`);
      values[key] = value;
    }
    const nodes = setNodes(set.set, newId, values);
    const boxes = nodes.map(d => K.size(K.single({ ...d, position: [0, 0, 0] }, doc.vars).m).box);
    placeSet(
      nodes,
      boxes,
      [...last.values()].filter(s => s.size).map(s => s.size.box),
      plate,
    );
    for (const node of nodes) {
      node.name = uniqueName(doc.nodes, node.name);
      doc.nodes.push(node);
    }
    return { ids: nodes.map(d => d.id) };
  }
  const ACTIONS = {
    ...gears.commands,
    add_part: g =>
      tryOut(() => {
        if (readySet(g.type)) return addSet(g);
        if (!Object.hasOwn(PARTS, g.type)) {
          const o = searchParts(g.type).slice(0, 5);
          throw new Error(
            `"${g.type}" adlı parça türü yok.${o.length ? ` Yakınları: ${o.join(', ')}.` : ''} search_parts ile bak`,
          );
        }
        const d = createNode(doc.nodes, g.type, { ...shared(g), p: sizes(g.type, g.sizes) });
        if (d.operation === undefined) delete d.operation;
        put(d, g.position);
        doc.nodes.push(d);
        return { ids: [d.id] };
      }),
    add_sketch: g =>
      tryOut(() => {
        const y = METHOD[g.method || 'extrude'];
        if (!y) throw new Error(`method: ${Object.keys(METHOD).join(', ')}`);
        const d = createNode(doc.nodes, 'sketch', {
          name: 'Eskiz',
          ...shared(g),
          sketch: makeSketch(g.shapes),
          p: y(g),
        });
        if (d.operation === undefined) delete d.operation;
        put(d, g.position || (g.cutter ? [0, 0, 0] : null));
        doc.nodes.push(d);
        return { ids: [d.id] };
      }),
    modify: g =>
      tryOut(() => {
        const oldNode = structuredClone(doc.nodes);
        const d = lookup(g.part, true);
        modifyInner(d.id, q => {
          const y = {
            ...q,
            ...shared(g),
            ...(g.name && g.name !== q.name
              ? {
                  name: uniqueName(
                    doc.nodes.filter(x => x.id !== q.id),
                    String(g.name).slice(0, 80),
                  ),
                }
              : {}),
            ...(g.position ? { position: triple(g.position, 'position') } : {}),
            ...(g.move
              ? {
                  position: triple(g.move, 'move').map((v, i) =>
                    round(evaluate(q.position[i] ?? 0, vars) + evaluate(v, vars)),
                  ),
                }
              : {}),
            ...(g.hidden === undefined ? {} : { hidden: g.hidden || undefined }),
          };
          if (y.operation === undefined) delete y.operation;
          if (g.sizes) {
            if (q.type === 'group')
              throw new Error(
                `${q.name} birleşik parça. İçindeki parçanın adını ver: ${q.children.map(c => c.name).join(', ')}`,
              );
            y.p = {
              ...q.p,
              ...(q.type === 'sketch'
                ? Object.fromEntries(
                    Object.entries(g.sizes).map(([k, v]) => [
                      { height: 'h', inner_diameter: 'inner', top_scale: 'thinDown', rise: 'elevation' }[k] || k,
                      v,
                    ]),
                  )
                : sizes(q.type, g.sizes)),
            };
          }
          if (g.shapes) {
            if (q.type !== 'sketch') throw new Error('Yalnız eskizin şekilleri değişir');
            y.sketch = makeSketch(g.shapes);
          }
          return y;
        });
        const top = doc.nodes.find(q => every([q]).some(c => c.id === d.id)),
          misfit = g.sizes ? gears.misfits(oldNode, top.id) : [];
        return {
          ids: [top.id],
          ...(misfit.length ? { warning: [`${misfit.join(', ')} artık kavramıyor. gear_fit ile yerine oturt`] } : {}),
          ...(g.sizes
            ? {
                similar: every()
                  .filter(q => q.id !== d.id && q.type === d.type && JSON.stringify(q.p) === JSON.stringify(d.p))
                  .map(q => q.name),
              }
            : {}),
        };
      }),
    combine: g =>
      tryOut(() => {
        const l = multi(g.parts),
          cut = g.cutters?.length ? multi(g.cutters) : [];
        for (const k of cut) if (!l.includes(k)) l.push(k);
        if (l.length < 2) throw new Error('En az iki parça ver');
        const c = l.map(d => (cut.includes(d) ? { ...d, operation: 'hole' } : d)),
          solid = c.filter(d => d.operation !== 'hole');
        if (!solid.length) throw new Error('En az bir katı parça gerekli, hepsi kesici');
        const once = g.intersection
          ? null
          : c
              .filter(d => d.operation === 'hole')
              .filter(k => {
                const m = last.get(k.id)?.m;
                return (
                  m &&
                  !solid.some(q => {
                    const x = m.intersect(last.get(q.id).m),
                      v = !x.isEmpty() && x.volume() > 1e-4;
                    x.delete();
                    return v;
                  })
                );
              });
        if (once?.length)
          throw new Error(`${once.map(d => d.name).join(', ')} hiçbir katıya değmiyor. Önce yerine taşı`);
        doc.nodes = doc.nodes.filter(d => !l.includes(d));
        const y = makeGroup(doc.nodes, c, {
          ...(g.name ? { name: uniqueName(doc.nodes, String(g.name).slice(0, 80)) } : {}),
          ...(g.intersection ? { mode: 'intersection' } : {}),
        });
        doc.nodes.push(y);
        return { ids: [y.id] };
      }),
    processFeature: g =>
      tryOut(() => {
        const d = lookup(g.part);
        if (d.locked) throw new Error(`${d.name} kilitli`);
        const place = (p, n) => toLocal(K, d, doc.vars, vars, p, n);
        let is;
        if (!isSize(g.size)) throw new Error('size gerekli');
        if (g.type === 'fillet' || g.type === 'chamfer')
          is = { t: g.type, r: g.size, k: edges(d, g.edges ?? 'top_outer').map(k => place(k.middle).o) };
        else if (['shell', 'pull', 'taper'].includes(g.type)) {
          const y = faces(d, g.faces ?? (g.type === 'shell' ? ['top'] : [])).map(q => {
            const r = place(q.o, q.n);
            return [r.o, r.n];
          });
          if (!y.length && g.type !== 'shell') throw new Error('faces gerekli');
          is =
            g.type === 'shell'
              ? { t: 'shell', wall: g.size, y }
              : g.type === 'pull'
                ? { t: 'pull', m: g.size, y }
                : { t: 'taper', a: g.size, y };
        } else throw new Error('type: fillet, chamfer, shell, pull, taper');
        modifyInner(d.id, q => ({ ...q, features: [...(q.features || []), is] }));
        return { ids: [d.id], count: (is.k || is.y).length };
      }),
    screw: g =>
      tryOut(() => {
        const b = {
          ...DEFAULTS,
          m: String(g.diameter ?? 3)
            .replace(/^M/i, '')
            .replace(',', '.'),
          head: g.head || 'countersunk',
          end: g.end || 'nut',
        };
        if (!METRIC_SIZES.includes(b.m)) throw new Error(`diameter: ${METRIC_SIZES.map(m => 'M' + m).join(', ')}`);
        if (!SOCKET_HEADS[b.head]) throw new Error(`head: ${Object.keys(SOCKET_HEADS).join(', ')}`);
        if (!SOCKET_ENDS[b.end]) throw new Error(`end: ${Object.keys(SOCKET_ENDS).join(', ')}`);
        if (!Array.isArray(g.places) || !g.places.length || g.places.length > 100)
          throw new Error('places: en az bir [x, y, z] noktası');
        const n = DIRECTIONS[g.direction || 'bottom'];
        if (!n) throw new Error(`direction: ${Object.keys(DIRECTIONS).join(', ')}`);
        const vg = 'v' + newId(),
          warning = new Set(),
          screws = [];
        g.places.forEach((p, i) => {
          const o = Array.isArray(p) && p.length === 2 ? [...p, 0] : p,
            press = triple(o, 'place').map((v, j) => (n[j] ? -n[j] * 1e4 : v)),
            k = doc.nodes
              .filter(d => !d.hidden && d.operation !== 'hole' && !d.metal)
              .map(d => ({ id: d.id, mesh: K.mesh(K.single(d, doc.vars).m) })),
            hitTest = k
              .map(q => ({ q, t: spacing(q.mesh, press, n)[0]?.[0] }))
              .filter(q => q.t !== undefined)
              .sort((x, y) => x.t - y.t)[0];
          if (!hitTest) throw new Error(`[${p.join(', ')}] noktasında vidalanacak parça yok`);
          const face = press.map((v, j) => round(v + n[j] * hitTest.t)),
            layer = layers(k, hitTest.q.id, face, n, +b.m),
            h = calculateScrew(
              b,
              layer.map(q => q.t),
            );
          h.warning.forEach(u => warning.add(u));
          if (overflow(hitTest.q.mesh, face, n, h.r + 0.4)) warning.add('Vida başı parçanın kenarına çok yakın');
          screws.push(`M${b.m}×${h.len}`);
          doc.nodes = placeIt(doc.nodes, { o: face, n, layer, b, g: vg, no: i + 1 }, newId);
        });
        return { ids: doc.nodes.filter(d => d.screwRef?.g === vg).map(d => d.id), warning: [...warning], screws };
      }),
    duplicate: g =>
      tryOut(() => {
        const l = multi(g.parts),
          count = g.count;
        if (!(Number.isInteger(count) && count > 1 && count <= 200))
          throw new Error('count 2 ile 200 arasında olmalı (aslı da sayılır)');
        const id = [],
          add = f =>
            splitScrewGroup(
              l.map(d => {
                const y = withNewIds(structuredClone(d));
                y.name = uniqueName(doc.nodes, y.name);
                f(y, d);
                doc.nodes.push(y);
                id.push(y.id);
                return y;
              }),
              newId,
            ),
          sy = (d, k) => [0, 1, 2].map(i => evaluate(d[k][i] ?? 0, vars));
        if (g.spacing) {
          const a = triple(g.spacing, 'spacing').map(v => evaluate(v, vars));
          for (let i = 1; i < count; i++)
            add((y, d) => {
              y.position = sy(d, 'position').map((v, j) => round(v + a[j] * i));
            });
        } else {
          const m = [...pair(g.centre || [0, 0], 'centre').slice(0, 2), 0],
            top = g.angle ?? 360,
            whole = Math.abs(top) >= 359.99;
          for (let i = 1; i < count; i++) {
            const a = ((top / (whole ? count : count - 1)) * i * Math.PI) / 180,
              q = [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
            add((y, d) => {
              y.position = rotateVector(
                q,
                sy(d, 'position').map((v, j) => v - m[j]),
              ).map((v, j) => round(v + m[j]));
              y.rotation = quaternionToEuler(quatMultiply(q, eulerToQuaternion(sy(d, 'rotation')))).map(round);
            });
          }
        }
        return { ids: [...l.map(d => d.id), ...id] };
      }),
    variable: g =>
      tryOut(() => {
        if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(g.name || ''))
          throw new Error('Değişken adı harfle başlamalı, boşluk içermemeli');
        if (!isSize(g.value)) throw new Error('value gerekli');
        const i = doc.vars.findIndex(d => d.name === g.name),
          y = { name: g.name, expression: String(g.value) };
        if (i < 0) doc.vars.push(y);
        else doc.vars[i] = y;
        return { ids: [] };
      }),
    delete_parts: g =>
      tryOut(() => {
        const l = multi(g.parts);
        if (l.some(d => d.locked)) throw new Error('Kilitli parça silinmez');
        doc.nodes = doc.nodes.filter(d => !l.includes(d));
        return { ids: [] };
      }),
    assemble: g =>
      tryOut(() => {
        if (g.lay_out) {
          const id = Object.keys(doc.assembly || {});
          const k = explodeAssembly(doc);
          if (k === null) throw new Error('Tasarım birleşik değil, dizilecek parça yok');
          return { ids: id, ...(k ? { warning: [`${k} kilitli parça yerinde kaldı`] } : {}) };
        }
        const l = (g.parts?.length ? multi(g.parts) : doc.nodes).filter(d => !d.hidden && d.operation !== 'hole');
        if (l.length < 2 || l.length > 40) throw new Error('Montaj için 2 ile 40 arası katı parça gerekir');
        const r = assemble(l.map(d => partInput(K, d, K.single(d, doc.vars).m, vars))),
          name = i => doc.nodes.find(d => d.id === i).name;
        if (!r.steps.length)
          throw new Error(
            'Birbirine uyan yer bulunamadı: mil çapı delikten biraz küçük, vida deliklerinin aralığı aynı olmalı',
          );
        const order = r.steps.map(a => name(a.id));
        applyAssembly(doc, r, vars);
        return {
          ids: [r.root, ...r.steps.map(a => a.id)],
          base: name(r.root),
          order,
          warning: r.remaining.map(k => `${name(k.id)}: ${k.cause}`),
          note: 'Parçalar birleşik duruyor. Baskı dosyası almadan önce lay_out: true ile tablaya diz.',
        };
      }),
    motion: g =>
      tryOut(() => {
        const m = lookup(g.motor),
          a = { vars, part: t => PARTS[t] };
        doc.nodes = align(doc.nodes, a, m.id);
        const seen = body(),
          linked =
            seen.some(d => PARTS[d.type]?.drive) && seen.length < 60
              ? Object.fromEntries(rotatingParts(seen.map(d => partInput(K, d, K.single(d, doc.vars).m, vars))))
              : {},
          M = mechanism(doc.nodes, { ...a, linked }),
          c = solve(M, m.id);
        if (!c.speed.size) throw new Error(`${m.name} dönebilen bir parça değil: dişli, kasnak ya da mil seç`);
        if (c.speed.size + Object.keys(M.linked).length < 2)
          throw new Error(M.warning.length ? M.warning.join('. ') : `${m.name} hiçbir dişliye ya da kasnağa değmiyor`);
        const speed = Math.min(120, Math.max(1, +g.speed || 20));
        doc.motion = {
          motor: m.id,
          speed,
          ...(c.direction < 0 ? { inverse: true } : {}),
          ...(Object.keys(M.linked).length ? { linked: M.linked } : {}),
        };
        return {
          ids: [...c.speed.keys()],
          warning: [
            ...M.warning,
            ...(c.cause.length
              ? c.cause
              : c.locked.size
                ? ['Mekanizma kilitli: parçalar farklı hızlarda dönmeye zorlanıyor']
                : []),
            ...(c.direction ? ['Mekanizma tek yöne döner'] : []),
          ],
          speeds: Object.fromEntries(
            [...c.speed].map(([id, h]) => [
              doc.nodes.find(d => d.id === id).name,
              M.body.find(q => q.id === id).kind === 'straight' ? 'ileri geri kayar' : `${short(h * speed)} devir/dk`,
            ]),
          ),
        };
      }),
  };
  function undo() {
    if (!history.length) throw new Error('Geri alınacak adım yok');
    doc = history.pop();
    tally();
    return { ids: [] };
  }

  const summary = d => {
    const s = last.get(d.id);
    return {
      name: d.name,
      id: d.id,
      ...(d.type === 'group' ? { contents: d.children.map(c => c.name) } : { type: d.type }),
      ...(d.operation === 'hole' ? { cutter: true } : {}),
      ...(d.metal ? { purchased: true } : {}),
      ...(d.hidden ? { hidden: true } : {}),
      position: d.position,
      ...(d.rotation.some(Boolean) ? { rotation: d.rotation } : {}),
      ...(s?.size
        ? { size_mm: s.size.dimension.map(short), box: [s.size.box.min.map(short), s.size.box.max.map(short)] }
        : { fail: s?.fail }),
    };
  };
  /** Tasarımın bütününe bakar: iç içe geçen, havada kalan, tabladan taşan, desteksiz basılmayan yer */
  function check() {
    const l = body().filter(d => last.get(d.id)?.m),
      u = [],
      k = d => last.get(d.id).size.box,
      press = l.filter(d => !d.metal),
      touching = new Map(l.map(d => [d.id, []]));
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        const p = k(l[i]),
          q = k(l[j]);
        if ([0, 1, 2].some(n => p.min[n] > q.max[n] + 0.05 || p.max[n] < q.min[n] - 0.05)) continue;
        touching.get(l[i].id).push(l[j].id);
        touching.get(l[j].id).push(l[i].id);
        if (l[i].metal || l[j].metal) continue;
        const x = last.get(l[i].id).m.intersect(last.get(l[j].id).m),
          v = x.isEmpty() ? 0 : x.volume();
        x.delete();
        if (v > 0.5) u.push(`${l[i].name} ile ${l[j].name} iç içe (${short(v)} mm³)`);
      }
    const linked = new Set(l.filter(d => k(d).min[2] < 0.05).map(d => d.id)),
      order = [...linked];
    while (order.length)
      for (const o of touching.get(order.pop()))
        if (!linked.has(o)) {
          linked.add(o);
          order.push(o);
        }
    for (const d of l) if (!linked.has(d.id)) u.push(`${d.name} havada duruyor`);
    for (const d of l) if (k(d).min[2] < -0.05) u.push(`${d.name} tablanın altına iniyor`);
    for (const d of press) {
      const s = last.get(d.id).size.dimension;
      if (s[0] > plate[0] || s[1] > plate[1] || s[2] > plate[2])
        u.push(`${d.name} ${plate.join('×')} mm tablaya sığmaz`);
      const c = outputSolid(K, d, doc.vars, last.get(d.id).m);
      if (!c) continue;
      const a = overhangs(K.mesh(c)).reduce((t, q) => t + q.fields, 0);
      if (a > 10) u.push(`${d.name} bu duruşta basılırsa ${short(a / 100)} cm² yüzeyi desteksiz kalır`);
      const n = c.decompose();
      if (n.length > 1) u.push(`${d.name} birbirine değmeyen ${n.length} gövdeden oluşuyor`);
      n.forEach(q => q.delete());
    }
    for (const d of doc.nodes)
      if (d.operation === 'hole' && !d.hidden) u.push(`${d.name} kesici olarak duruyor, combine ile bir katıdan çıkar`);
    return u;
  }
  function inspect(name) {
    if (!name)
      return {
        name: doc.name,
        parts: doc.nodes.map(summary),
        ...(doc.vars.length ? { variables: doc.vars } : {}),
        warnings: check(),
      };
    const d = lookup(name, true),
      P = PARTS[d.type],
      top = doc.nodes.includes(d);
    return {
      ...(top ? summary(d) : { name: d.name, type: d.type, position: d.position }),
      ...(P
        ? { sizes: Object.fromEntries(Object.entries(P.fields).map(([k, a]) => [k, d.p[k] ?? a.v])) }
        : d.p && Object.keys(d.p).length
          ? { sizes: d.p }
          : {}),
      ...(d.features?.length ? { operations: d.features.map(i => i.t) } : {}),
      ...(top && last.get(d.id)?.m
        ? {
            volume_cm3: short(last.get(d.id).size.volumeOf / 1000),
            edges: edges(d)
              .sort((a, b) => b.len - a.len)
              .slice(0, 40)
              .map(k => ({
                middle: k.middle.map(short),
                len: short(k.len),
                ...(k.closed ? { ring: true } : {}),
                place: k.top ? 'top' : k.bottom ? 'bottom' : k.vertical ? 'vertical' : 'other',
              })),
          }
        : {}),
    };
  }
  function output(type) {
    if (type === 'ors') return JSON.stringify(toStored({ version: 2, ...doc, mesh: usedMeshes(K, doc.nodes) }));
    const l = body()
      .map(d => ({ d, m: outputSolid(K, d, doc.vars, last.get(d.id)?.m) }))
      .filter(q => q.m);
    if (type === 'glb') return designGlb({ nodes: body(), vars: doc.vars }, K);
    if (!l.length) throw new Error('Basılacak katı parça yok');
    if (type === '3mf') return threeMf(l.map(({ d, m }) => ({ name: d.name, color: d.color, ...K.mesh(m) })));
    const { m, erase } = K.union(l.map(q => q.m)),
      v = (type === 'stl' ? stl : obj)(K.mesh(m));
    if (erase) m.delete();
    return v;
  }
  /** What writeStep needs; the caller brings the exact kernel, because it is large and seldom used. */
  function stepTask() {
    const nodes = body();
    if (!nodes.length) throw new Error('Tasarımda katı parça yok');
    return { nodes, variables: doc.vars, meshes: usedMeshes(K, nodes) };
  }
  return {
    stepTask,
    is: (name, g) => {
      if (!Object.hasOwn(ACTIONS, name)) throw new Error(`Bilinmeyen işlem: ${name}`);
      return ACTIONS[name](g || {});
    },
    undo,
    lookup,
    inspect,
    check,
    output,
    summary,
    get doc() {
      return doc;
    },
    plate: t => {
      if (t) plate = t;
      return plate;
    },
    gearCheck: gears.gearCheck,
    fresh(name) {
      doc = { name: String(name || 'Adsız tasarım').slice(0, 80), nodes: [], vars: [] };
      history = [];
      tally();
    },
    load(b) {
      const r = validate(b);
      for (const [k, a] of r.mesh) K.meshes.set(k, a);
      doc = r.doc;
      history = [];
      tally();
    },
  };
}

const TOOL_NAME = {
  fillet: ['Yuvarla', 'Y', 'kenarlara tıkla'],
  chamfer: ['Pah', 'P', 'kenarlara tıkla'],
  shell: ['İçini boşalt', 'K', 'açık kalacak yüze tıkla'],
  pull: ['Çek', 'Q', 'yüzü tutup sürükle'],
  taper: ['Eğim', '', 'yan yüzlere tıkla'],
};
/** Tells the viewer how to do the same step by hand. helper: the button to highlight */
export function manual(is, g) {
  if (is === 'add_part' && readySet(g.type))
    return {
      helper: `palet:${readySet(g.type).group}`,
      caption: `Sağdaki listeden **${readySet(g.type).group}** türünü seç, **${readySet(g.type).name}** kartına tıkla. Bütün parçaları tablaya dizilir.`,
    };
  if (is === 'add_part') {
    const P = PARTS[g.type];
    return {
      helper: 'palet:' + P.group,
      caption: `Sağdaki listeden **${P.group}** türünü seç, **${P.name}** parçasını tablaya sürükle. Ölçülerini kartında yaz.`,
    };
  }
  if (is === 'add_sketch')
    return g.method === 'loft' || g.method === 'sweep'
      ? {
          helper: g.method,
          caption: `**Tüm araçlar › ${g.method === 'loft' ? 'Geçiş' : 'Süpür'}**, şekilleri çiz, **Katı yap**.`,
        }
      : {
          helper: 'drawing',
          caption: `**Eskiz** (E) ile şekli çiz, **Katı yap**.${g.method === 'revolve' ? ' Kartında **Döndür** seç.' : ''}`,
        };
  if (is === 'modify')
    return {
      caption:
        g.position || g.move
          ? 'Parçayı tutup sürükle ya da kartında konumunu yaz.'
          : g.sizes
            ? 'Parçaya tıkla, kartında ölçüyü değiştir. Uçlarındaki karelerden de çekebilirsin.'
            : 'Parçaya tıkla, kartından değiştir.',
    };
  if (is === 'combine')
    return g.intersection
      ? { helper: 'intersection', caption: 'Parçaları **Shift** ile seç, **Kesiştir** (Ctrl+I).' }
      : g.cutters?.length
        ? { helper: 'hole', caption: 'Kesecek parçayı yerine koy, ikisini **Shift** ile seç, **Delik aç** (O).' }
        : { helper: 'combine', caption: 'Parçaları **Shift** ile seç, **Birleştir** (Ctrl+G).' };
  if (is === 'processFeature') {
    const [a, t, n] = TOOL_NAME[g.type];
    return { helper: g.type, caption: `**${a}**${t ? ` (${t})` : ''}, ${n}, ölçüyü yaz.` };
  }
  return (
    {
      ...GEAR_HELP,
      screw: { helper: 'screw', caption: '**Akıllı vida** (V), vidanın gireceği yüze tıkla. Boyunu kendisi seçer.' },
      duplicate: { helper: 'array', caption: 'Parçayı seç, **Diz** ile adedi ve aralığı yaz.' },
      variable: { caption: 'Sağda **Tasarım › Değişkenler** bölümünden ekle. Ölçü yerine adını yazabilirsin.' },
      delete_parts: { helper: 'delete_parts', caption: 'Parçayı seç, **Delete**.' },
      assemble: g.lay_out
        ? { helper: 'lay_out', caption: '**Baskıya diz** de.' }
        : { helper: 'assembly', caption: 'Parçaları seç, **Montajla** de, önizlemeye bak, **Birleştir**.' },
      motion: { helper: 'motion', caption: '**Hareket** aracını aç, motor olacak dişliye tıkla.' },
      undo_step: { helper: 'back', caption: '**Ctrl+Z**' },
    }[is] || { caption: '' }
  );
}
export { GROUPS };
