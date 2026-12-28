// Akıllı vida hesabı, arayüzden bağımsız. Vida, somun ve parçalardaki yuvalar ortak bir "vid" etiketi taşır; ölçü değişince hepsi birlikte değişir.
import { METRIC, metricSize } from '../parts/primitives.js';
import { headSize, LENGTHS, HEATSET, PASSAGE, SOCKET_HEADS, SOCKET_ENDS } from '../parts/fasteners.js';
import { eulerToQuaternion, quaternionToEuler, quatMultiply, rotateVector } from '../core/tree.js';
import { evaluate } from '../core/expressions.js';
import { transform, nested } from '../motion/engine.js';
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  subtract3 = (a, b) => a.map((v, i) => v - b[i]),
  top = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
  len = a => Math.hypot(...a),
  unit3 = a => {
    const l = len(a) || 1;
    return a.map(v => v / l);
  };
const round = v => Math.round(v * 1e4) / 1e4 || 0,
  write = v => String(Math.round(v * 100) / 100).replace('.', ',');
export const DEFAULTS = { m: '3', head: 'countersunk', end: 'nut', len: 'auto', add: true },
  METAL = '#a3abb5',
  BRASS_COLOR = '#c9a24b';

// b: seçimler, kat: vidanın geçtiği katmanların kalınlığı. Yuva ölçüsünü, vidanın ve somunun eksen üstündeki yerini verir
export function account(b, layer) {
  const m = +b.m,
    s = metricSize(m),
    z = layer.reduce((t, v) => t + v, 0),
    last = layer.at(-1),
    single = layer.length === 1,
    warning = [];
  let press = b.head;
  const short = single && ['heatset', 'tapHole', 'outer'].includes(b.end); // tek parçada bunlar yalnız deliktir, vida dışarıdan takılacak parçayla girer
  if (short) press = 'top';
  const o = headSize(press, m),
    hold = short ? 0 : z - last;
  if (!short && o.h) {
    const first = single ? z : layer[0];
    if (first - o.h < 0.6)
      throw new Error(
        `Üstteki parça ${write(first)} mm, bu baş için ince. ${press === 'countersunk' ? 'Yüzeyde kalan bir baş ya da daha küçük vida seç' : 'Havşa ya da yüzeyde kalan baş seç'}`,
      );
  }
  if (b.end === 'heatset' && !HEATSET[m]) throw new Error(`Pirinç somun M${write(m)} ölçüsünde yok`);
  const L0 = press === 'countersunk' ? o.sit : o.sit + o.head; // boyun ölçülmeye başladığı yer
  const manual = b.len !== 'auto' && +b.len > 0 ? +b.len : 0,
    options = (wide, poly = 1e9) =>
      manual ||
      LENGTHS.find(L => L0 + L >= wide - 0.01 && L0 + L <= poly + 0.01) ||
      LENGTHS.find(L => L0 + L >= wide - 0.01) ||
      LENGTHS.at(-1);
  let p = { m: String(b.m), head: press, end: b.end, hold: Math.max(0.05, round(hold)), z: round(z), h: 0 },
    L,
    nut = null;
  if (b.end === 'nut') {
    const h = s.nut,
      narrow = press === 'countersunk' ? o.head : o.h;
    L =
      manual || [...LENGTHS].reverse().find(L => L0 + L <= z + 0.01 && L0 + L - h >= Math.max(narrow, z - last) + 1.2);
    let depth = L ? z - (L0 + L) + h : 0;
    if (manual && L0 + L > z) depth = Math.min(h, z - narrow - 1.2);
    if (!L) {
      depth = Math.min(h, Math.max(0, last - (single ? narrow : 0) - 1.2));
      if (depth < 0.6) depth = 0;
      L = options(z - depth + h);
    }
    if (depth > last - 1 + 0.01) depth = Math.max(0, last - 1);
    p.h = round(depth);
    const zs = z - depth;
    if (L0 + L < zs + h * 0.8) warning.push('Vida somuna yetişmiyor, daha uzun boy seç');
    const overflowing = L0 + L - Math.max(z, zs + h);
    if (overflowing > 0.3) warning.push(`Vidanın ucu ${write(overflowing)} mm dışarı çıkıyor`);
    if (depth < 0.6) warning.push('Parça ince, somun dışarıda kalıyor');
    nut = { type: 'nutMetal', p: { m: String(b.m) }, z: round(zs) };
  } else if (b.end === 'backlash') {
    L = options(z);
  } else {
    const grip = b.end === 'heatset' ? Math.min(HEATSET[m][1], m * 1.5) : m * 2;
    L = options(hold + grip);
    const end = short ? hold + grip : L0 + L;
    let depth = Math.max(b.end === 'heatset' ? HEATSET[m][1] + 1 : 0, end - hold + 1);
    if (!short && end - hold < grip * 0.7) warning.push('Vida az tutunuyor, daha uzun boy seç');
    if (depth > last + 0.01) {
      depth = last;
      warning.push(
        b.end === 'heatset' && HEATSET[m][1] > last
          ? `Alttaki parça ${write(last)} mm. Pirinç somun ${write(HEATSET[m][1])} mm, sığmıyor`
          : 'Delik alttaki parçayı boydan boya geçiyor',
      );
    }
    p.z = round(hold + depth);
    if (b.end === 'heatset') nut = { type: 'heatsetInsert', p: { m: String(b.m) }, z: round(hold) };
  }
  if (b.end === 'heatset') p.h = HEATSET[m][1];
  return {
    socket: p,
    screw: short ? null : { type: o.screw, p: { m: String(b.m), len: L }, z: round(o.sit) },
    nut,
    warning,
    r: Math.max(o.r, PASSAGE[m] / 2),
    len: short ? 0 : L,
  };
}

// --- ışın: ağın içinde kalan aralıklar [giriş, çıkış]
export function spacing({ v, u }, o, n) {
  const l = [];
  for (let i = 0; i < u.length; i += 3) {
    const a = u[i] * 3,
      b = u[i + 1] * 3,
      c = u[i + 2] * 3,
      e1 = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]],
      e2 = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]],
      h = cross3(n, e2),
      d = dot3(e1, h);
    if (Math.abs(d) < 1e-9) continue;
    const f = 1 / d,
      s = [o[0] - v[a], o[1] - v[a + 1], o[2] - v[a + 2]],
      p = f * dot3(s, h);
    if (p < 0 || p > 1) continue;
    const q = cross3(s, e1),
      w = f * dot3(n, q);
    if (w < 0 || p + w > 1) continue;
    l.push([f * dot3(e2, q), d > 0 ? 1 : -1]);
  }
  l.sort((a, b) => a[0] - b[0]);
  const r = [];
  let g = null;
  for (const [t, y] of l)
    if (y > 0) {
      if (g === null) g = t;
    } else if (g !== null) {
      if (t - g > 1e-3) {
        if (r.length && g - r.at(-1)[1] < 1e-3) r.at(-1)[1] = t;
        else r.push([g, t]);
      }
      g = null;
    }
  return r;
}
const upright = n => {
  const a = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0],
    x = unit3(top(a, n, -dot3(a, n)));
  return [x, cross3(n, x)];
};
const ringCircle = (o, n, r, k) => {
  const [x, y] = upright(n);
  return Array.from({ length: k }, (_, i) => {
    const a = ((i + 0.37) / k) * Math.PI * 2;
    return top(top(o, x, r * Math.cos(a)), y, r * Math.sin(a));
  });
};
// o noktasından n yönünde (malzemenin içi) üst üste duran katmanlar. katilar: [{ id, ag }]
export function layers(solids, first, o, n, m) {
  const rayAt = [o, ...ringCircle(o, n, m * 0.75, 8)],
    gapRange = new Map(),
    take = k => {
      if (!gapRange.has(k.id))
        gapRange.set(
          k.id,
          rayAt.map(q => spacing(k.mesh, q, n)),
        );
      return gapRange.get(k.id);
    },
    lookup = (k, z) => {
      const c = take(k).flatMap(l =>
        l.filter(a => Math.abs(a[0] - z) < 0.35 || (a[0] < z && a[1] > z + 0.35 && z === 0)).map(a => a[1]),
      );
      return c.length >= 3 ? Math.max(...c) : 0;
    };
  const l = [],
    once = new Set();
  let z = 0,
    k = solids.find(q => q.id === first);
  while (k && l.length < 8) {
    const s = lookup(k, z);
    if (s <= z + 0.2) break;
    l.push({ id: k.id, t: round(s - z) });
    once.add(k.id);
    z = s;
    k = solids.filter(q => !once.has(q.id)).find(q => lookup(q, z) > z + 0.2);
  }
  return l;
}
// Baş yuvasının yüzden, uç yuvasının yan yüzden taşıp taşmadığı
export function overflow(mesh, o, n, r, z = 0) {
  return ringCircle(o, n, r, 16).some(q => !spacing(mesh, q, n).some(a => a[0] < z + 0.3 && a[1] > z + 0.3));
}
// Dairesel kenarlar: delik ağzı ya da silindir üstü. n dışarı bakar
export function circles(T) {
  const l = [];
  for (const z of T.chain) {
    if (!z.closed || z.point.length < 13) continue;
    const P = z.point.slice(1).map(i => T.P[i]),
      c = P.reduce((t, q) => top(t, q), [0, 0, 0]).map(v => v / P.length),
      r = len(subtract3(P[0], c));
    if (r < 0.4 || P.some(q => Math.abs(len(subtract3(q, c)) - r) > r * 0.01 + 0.01)) continue;
    for (const j of [0, 1]) {
      const n = z.part[0][j];
      if (z.part.some(q => dot3(q[j], n) < 0.9999) || Math.abs(dot3(subtract3(P[0], c), n)) > 0.01) continue;
      const d = z.part[0][1 - j],
        middle = top(
          c,
          top(T.P[z.point[0]], T.P[z.point[1]], 1).map(v => v / 2),
          -1,
        ).map(v => v);
      l.push({ c, r, n, hole: dot3(d, middle) > 0.05 });
    }
  }
  return l;
}

// --- belgeye yazma
export function direction(n) {
  const [x, y] =
      Math.abs(n[2]) > 1 - 1e-10
        ? [
            [1, 0, 0],
            [0, n[2] > 0 ? 1 : -1, 0],
          ]
        : (() => {
            const y = unit3(top([0, 0, 1], n, -n[2]));
            return [cross3(y, n), y];
          })(),
    m = [...x, ...y, ...n],
    t = m[0] + m[4] + m[8]; // sütun sütun dönüş → dördey
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    return [(m[5] - m[7]) / s, (m[6] - m[2]) / s, (m[1] - m[3]) / s, s / 4];
  }
  if (m[0] > m[4] && m[0] > m[8]) {
    const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
    return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[5] - m[7]) / s];
  }
  if (m[4] > m[8]) {
    const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
    return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[6] - m[2]) / s];
  }
  const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
  return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[1] - m[3]) / s];
}
const angle = q => quaternionToEuler(q).map(round),
  nodes = (id, role, x, name, color, screwRef, o, q) => ({
    id,
    type: x.type,
    name,
    p: x.p,
    position: top(o, rotateVector(q, [0, 0, 1]), x.z).map(round),
    rotation: angle(q),
    color,
    metal: true,
    screwRef: { ...screwRef, role },
  });
const itsName = b => `M${String(b.m).replace('.', ',')}`;
export function metals(screwRef, o, q, identity) {
  const h = account(screwRef.b, screwRef.layer),
    l = [];
  if (!screwRef.b.add) return l;
  if (h.screw)
    l.push(nodes(identity('screw'), 'screw', h.screw, `${itsName(screwRef.b)}×${h.len} vida`, METAL, screwRef, o, q));
  if (h.nut)
    l.push(
      nodes(
        identity('nut'),
        'nut',
        h.nut,
        `${itsName(screwRef.b)} ${h.nut.type === 'heatsetInsert' ? 'pirinç somun' : 'somun'}`,
        h.nut.type === 'heatsetInsert' ? BRASS_COLOR : METAL,
        screwRef,
        o,
        q,
      ),
    );
  return l;
}
// Yeni vida: katmanlardaki her parçaya yuva açar, vida ve somunu ekler
export function placeIt(list, { o, n, layer, b, g, no }, newId) {
  const q = direction(n),
    screwRef = { g, no, layer: layer.map(k => k.t), b: { ...b } },
    h = account(b, screwRef.layer);
  let y = list;
  let depth = 0;
  for (const k of layer) {
    if (depth > h.socket.z - 0.01) break;
    depth += k.t;
    y = y.map(d => {
      if (d.id !== k.id) return d;
      if (d.locked) throw new Error(`${d.name} kilitli`);
      const cut = {
        id: newId(),
        type: 'screwPocket',
        name: `${itsName(b)} vida yuvası`,
        operation: 'hole',
        p: h.socket,
        position: o.map(round),
        rotation: angle(q),
        color: METAL,
        screwRef: { ...screwRef, role: 'socket' },
      };
      const flat =
        d.type === 'group' &&
        !d.mode &&
        !d.features?.length &&
        !d.mat &&
        !d.mirrorAxis &&
        (d.scale === undefined || d.scale === 1) &&
        [...(d.position || []), ...(d.rotation || [])].every(v => typeof v === 'number') &&
        !d.children.some(c => c.operation === 'intersection');
      if (!flat)
        return {
          id: newId(),
          type: 'group',
          name: d.name,
          children: [d, cut],
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          color: d.color,
        };
      const Q = eulerToQuaternion(d.rotation || [0, 0, 0]),
        T = [-Q[0], -Q[1], -Q[2], Q[3]];
      return {
        ...d,
        children: [
          ...d.children,
          {
            ...cut,
            position: rotateVector(T, subtract3(o, d.position || [0, 0, 0])).map(round),
            rotation: angle(quatMultiply(T, q)),
          },
        ],
      };
    });
  }
  return [...y, ...metals(screwRef, o, q, () => newId())];
}
export const groupMembers = (l, g) =>
  l.flatMap(d => [...(d.screwRef?.g === g ? [d] : []), ...(d.children ? groupMembers(d.children, g) : [])]);
// Aynı gruptaki vidaları yeni seçime göre yeniler. yalniz: tek vidanın numarası
export function refresh(list, g, b, newId, vars = {}, only = null) {
  const bu = d => d.screwRef?.g === g && (only === null || d.screwRef.no === only);
  const base = (d, h) => {
      const q = eulerToQuaternion(d.rotation.map(v => evaluate(v, vars))),
        k = d.position.map(v => evaluate(v, vars));
      return { q, o: top(k, rotateVector(q, [0, 0, 1]), -h) };
    },
    oldZ = d => {
      const h = account(d.screwRef.b, d.screwRef.layer);
      return (d.screwRef.role === 'screw' ? h.screw : h.nut)?.z ?? 0;
    };
  const sockets = new Map();
  (function walk(l, T) {
    for (const d of l) {
      if (bu(d) && d.screwRef.role === 'socket' && !sockets.has(d.screwRef.no)) {
        const Y = T ? nested(T, transform(d, vars)) : transform(d, vars),
          n = unit3([Y.A[6], Y.A[7], Y.A[8]]);
        sockets.set(d.screwRef.no, { screwRef: d.screwRef, o: Y.t, n });
      }
      if (d.children) walk(d.children, T ? nested(T, transform(d, vars)) : transform(d, vars));
    }
  })(list, null);
  const processed = new Set(),
    walk = l =>
      l.flatMap(d => {
        if (d.locked && groupMembers([d], g).some(bu)) throw new Error(`${d.name} kilitli`);
        if (d.children) d = { ...d, children: walk(d.children) };
        if (!bu(d)) return [d];
        const screwRef = { ...d.screwRef, b: { ...b } };
        delete screwRef.role;
        if (d.screwRef.role === 'socket')
          return [
            {
              ...d,
              p: account(b, screwRef.layer).socket,
              name: `${itsName(b)} vida yuvası`,
              screwRef: { ...screwRef, role: 'socket' },
            },
          ];
        const mate = l.some(x => x.screwRef?.g === g && x.screwRef.no === screwRef.no && x.screwRef.role === 'screw');
        processed.add(screwRef.no);
        if (d.screwRef.role === 'nut' && mate) return [];
        const { q, o } = base(d, oldZ(d));
        return metals(screwRef, o, q, r => (r === d.screwRef.role ? d.id : newId())).map(y => ({
          ...y,
          ...(d.hidden ? { hidden: true } : {}),
        }));
      });
  const y = walk(list);
  if (b.add)
    for (const [no, { screwRef, o, n }] of sockets)
      if (!processed.has(no)) {
        const v = { ...screwRef, b: { ...b } };
        delete v.role;
        y.push(...metals(v, o, direction(n), () => newId()));
      }
  return y;
}
// Kopyalanan parçalar özgün vidaya bağlı kalmasın: vidasıyla yuvası birlikte kopyalandıysa yeni grup olur, değilse etiketi kalkar. Yerinde değiştirir
export function splitScrewGroup(l, newId) {
  const entire = [];
  (function walk(l) {
    for (const d of l) {
      if (d.screwRef) entire.push(d);
      if (d.children) walk(d.children);
    }
  })(l);
  const mate = new Map(),
    moment = d => `${d.screwRef.g} ${d.screwRef.no}`,
    role = new Map();
  for (const d of entire)
    role.set(moment(d), (role.get(moment(d)) || new Set()).add(d.screwRef.role === 'socket' ? 'socket' : 'metal'));
  const whole = new Set([...role].filter(q => q[1].size === 2).map(q => q[0]));
  for (const d of entire)
    if (!whole.has(moment(d))) delete d.screwRef;
    else {
      if (!mate.has(d.screwRef.g)) mate.set(d.screwRef.g, 'v' + newId());
      d.screwRef = { ...d.screwRef, g: mate.get(d.screwRef.g) };
    }
  return l;
}
// Baskıya girecek hali: içindeki satın alınan parçalar çıkarılmış düğüm. Hiç katı kalmazsa null
export const hasMetal = d => !!d.metal || !!d.children?.some(hasMetal);
export function withoutMetal(d) {
  if (d.metal && d.operation !== 'hole') return null;
  if (!d.children) return d;
  const c = d.children.map(withoutMetal).filter(Boolean);
  return c.some(q => q.operation !== 'hole') ? { ...d, children: c } : null;
}
// Dosyadan gelen etiketi denetler; bozuksa atılır, parça kalır
const ROL = {
  socket: d => d.type === 'screwPocket' && d.operation === 'hole',
  screw: d => ['socketScrew', 'countersunkScrew', 'buttonHeadScrew', 'hexBolt'].includes(d.type) && d.metal === true,
  nut: d => ['nutMetal', 'heatsetInsert'].includes(d.type) && d.metal === true,
};
export function validateScrewRef(v, d) {
  const b = v?.b;
  if (
    !v ||
    (d && !ROL[v.role]?.(d)) ||
    typeof v.g !== 'string' ||
    v.g.length > 40 ||
    !Number.isInteger(v.no) ||
    !['screw', 'nut', 'socket'].includes(v.role) ||
    !Array.isArray(v.layer) ||
    !v.layer.length ||
    v.layer.length > 8 ||
    !v.layer.every(t => t > 0 && t < 1e4) ||
    !b ||
    !METRIC[b.m] ||
    !SOCKET_HEADS[b.head] ||
    !SOCKET_ENDS[b.end] ||
    (b.len !== 'auto' && !(+b.len > 0 && +b.len <= 500))
  )
    return null;
  return {
    g: v.g,
    no: v.no,
    role: v.role,
    layer: v.layer.map(Number),
    b: {
      m: String(b.m),
      head: b.head,
      end: b.end,
      len: b.len === 'auto' ? 'auto' : String(+b.len),
      add: b.add !== false,
    },
  };
}
