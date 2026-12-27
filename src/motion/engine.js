// Hareket hesabı: tasarımdaki dişli, kremayer ve kasnakları bulur, birbirine değenleri bağlar, motor dönünce kimin ne kadar döndüğünü verir.
// Arayüzden bağımsızdır. Açılar radyan, uzunluklar mm; hızlar motorun bir radyanlık dönüşü içindir.
import { evaluate } from '../core/expressions.js';
import { eulerToQuaternion, quaternionToEuler, quatMultiply, transformMatrix } from '../core/tree.js';
import {
  worldElement,
  idealDistance,
  sectorRoom,
  specialLink,
  specialPhase,
  cycloidLinks,
  isCycloid,
  hasTeeth,
} from '../gears/links.js';
import { solveMotion, contactDirection } from '../gears/solve.js';
import { mechanismBodies } from './bodies.js';
const TAU = Math.PI * 2,
  dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const subtract3 = (a, b) => a.map((v, i) => v - b[i]),
  top = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
  len = a => Math.hypot(...a),
  unit = a => {
    const l = len(a) || 1;
    return a.map(v => v / l);
  };
const fitting = (A, v) => [0, 1, 2].map(r => A[r] * v[0] + A[r + 3] * v[1] + A[r + 6] * v[2]),
  collisionMesh = (a, b) => [0, 3, 6].flatMap(s => fitting(a, b.slice(s, s + 3))),
  cornerRadius = v => [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]];
const CHAIN = { 25: 6.35, 35: 9.525, 40: 12.7, bicycle: 12.7 };
export const NAMES = {
  outer: 'dişli',
  inner: 'iç dişli',
  straight: 'kremayer',
  pulley: 'kasnak',
  shaft: 'mil',
  planetarySet: 'planet takımı',
  motor: 'motor',
  bevel: 'konik dişli',
  worm: 'sonsuz vida',
  wormWheel: 'sonsuz vida çarkı',
  crown: 'taç dişli',
  ratchet: 'cırcır çarkı',
  pawl: 'cırcır tırnağı',
  genevaDriver: 'Cenevre sürücüsü',
  genevaWheel: 'Cenevre çarkı',
  cycloidHousing: 'sikloid gövdesi',
  cycloidDisc: 'sikloid diski',
  cycloidCam: 'sikloid kamı',
  cycloidOutput: 'sikloid çıkışı',
  link: 'mekanizma parçası',
};

// Parçanın kendi ölçülerini dünyaya taşıyan dönüşüm: A sütun sütun 3×3, t öteleme
export function transform(d, vars) {
  const n = (a, i, y) => evaluate(a?.[i] ?? y, vars),
    O = Array.isArray(d.scale) ? [0, 1, 2].map(i => n(d.scale, i, 1)) : Array(3).fill(evaluate(d.scale ?? 1, vars)),
    leg = [0, 1, 2].map(i => (d.mirrorAxis === 'xyz'[i] ? -1 : 1));
  return {
    A: collisionMesh(
      transformMatrix(eulerToQuaternion([0, 1, 2].map(i => n(d.rotation, i, 0)))),
      collisionMesh(cornerRadius(leg), collisionMesh(cornerRadius(O), d.mat || cornerRadius([1, 1, 1]))),
    ),
    t: [0, 1, 2].map(i => n(d.position, i, 0)),
  };
}
export const nested = (a, b) => ({ A: collisionMesh(a.A, b.A), t: top(fitting(a.A, b.t), a.t) });

function item(d, T, vars, part) {
  const P = part(d.type),
    p = name => {
      const a = P.fields[name],
        v = d.p?.[name] ?? a.v;
      return typeof a.v === 'boolean' ? !!v : a.options ? String(v) : evaluate(v, vars);
    },
    ex = fitting(T.A, [1, 0, 0]),
    ey = fitting(T.A, [0, 1, 0]),
    ez = fitting(T.A, [0, 0, 1]),
    s = len(ex),
    g = { o: T.t, n: unit(ez), e: unit(ex), a: 0 },
    round =
      Math.abs(len(ey) - s) < 1e-4 * s &&
      Math.abs(dot3(ex, ey)) < 1e-4 * s * s &&
      Math.abs(dot3(ex, ez)) < 1e-4 * s * len(ez),
    h = v => v * len(ez),
    element = dot3(cross3(ex, ey), ez) < 0 ? -1 : 1;
  if (!round && d.type !== 'rack') return null;
  if (P.drive) {
    const t = P.drive(Object.fromEntries(Object.keys(P.fields).map(a => [a, p(a)])));
    return { ...g, kind: 'motor', k: len(ez), r: t.r * s, a: h(t.z), b: h(t.b) };
  }
  if (P.gear && d.type !== 'rack')
    return worldElement(P.gear(Object.fromEntries(Object.keys(P.fields).map(a => [a, p(a)]))), {
      o: T.t,
      n: g.n,
      e: g.e,
      el: element,
      scale: s,
      axial: len(ez),
    });
  switch (d.type) {
    case 'herringboneGear': {
      const z = Math.round(p('z')),
        m = p('module') * s;
      return {
        ...g,
        kind: 'outer',
        z,
        m,
        r: (m * z) / 2,
        b: h(p('h')),
        helixAngle: 0,
        herringboneGear: true,
        toothKind: 'external',
        alphaDeg: 14,
        shift: 0,
        backlash: p('backlash') * s,
        spread: p('a') * element,
        el: element,
      };
    }
    case 'gt2Pulley': {
      const z = Math.round(p('z')),
        a = p('set') ? 8.2 : 1.2;
      return { ...g, kind: 'pulley', z, name: 'gt2Pulley', r: (z / Math.PI) * s, a: h(a), b: h(a + p('w')) };
    }
    case 'sprocket': {
      const z = Math.round(p('z')),
        P_ = CHAIN[p('kind')];
      return { ...g, kind: 'pulley', z, name: p('kind'), r: (P_ / 2 / Math.sin(Math.PI / z)) * s, b: h(2.5) };
    }
    case 'gearPumpShaft':
      return { ...g, kind: 'shaft', r: (p('d') / 2) * s, b: h(p('len')) };
    case 'cylinder':
    case 'threadedRod':
      return {
        ...g,
        kind: 'shaft',
        r: ((d.type === 'threadedRod' ? +p('m') : p('d')) / 2) * s,
        b: h(p(d.type === 'threadedRod' ? 'len' : 'z')),
      };
    case 'planetarySet': {
      const zs = Math.round(p('g')),
        zp = Math.round(p('p'));
      return {
        ...g,
        kind: 'planetarySet',
        zs,
        zp,
        zr: zs + 2 * zp,
        m: p('module') * s,
        r: (p('module') * s * (zs + zp)) / 2,
        b: h(p('h')),
      };
    }
    case 'rack': {
      const m = p('module'),
        n = Math.round(p('n'));
      if (Math.abs(len(ez) - s) > 1e-4 * s) return null;
      return {
        kind: 'straight',
        toothKind: 'rack',
        alphaDeg: 20,
        backlash: p('backlash') * s,
        el: element,
        helixAngle: ((Math.atan((Math.tan((p('helix') * Math.PI) / 180) * len(ey)) / s) * 180) / Math.PI) * element,
        e: unit(ex),
        o: top(fitting(T.A, [0, 0, p('h') + 1.25 * m]), T.t),
        direction: unit(ex),
        n: unit(ey),
        top: unit(ez),
        m: m * s,
        z: n,
        L: n * Math.PI * m * s,
        a: (-p('w') / 2) * len(ey),
        b: (p('w') / 2) * len(ey),
      };
    }
  }
  return null;
}
const TYPES = new Set(['herringboneGear', 'gt2Pulley', 'sprocket', 'planetarySet']);
export function items(d, T, vars, part, top = true) {
  if ((d.hidden && !top) || d.operation === 'hole') return [];
  const Y = T ? nested(T, transform(d, vars)) : transform(d, vars);
  if (d.type === 'group')
    return d.mode === 'intersection' ? [] : d.children.flatMap(c => items(c, Y, vars, part, false));
  if (
    !TYPES.has(d.type) &&
    !part(d.type)?.gear &&
    !(top && part(d.type)?.drive) &&
    !(top && ['cylinder', 'threadedRod', 'gearPumpShaft'].includes(d.type))
  )
    return [];
  const o = item(d, Y, vars, part);
  return o ? [{ ...o, node: d.id }] : [];
}
const motorized = (l, part) =>
  l.some(
    d => !d.hidden && (d.children ? motorized(d.children, part) : d.operation !== 'hole' && !!part(d.type)?.drive),
  );
const sameAxis = (a, b) => Math.abs(dot3(a.n, b.n)) > 0.99999 && len(cross3(subtract3(b.o, a.o), a.n)) < 0.05;
// İki öğenin a ekseni üstünde ortak kalan aralığı; değiyorsa sıfır, ayrıysa eksi
function sharedLength(a, b) {
  const k = dot3(subtract3(b.o, a.o), a.n),
    y = dot3(a.n, b.n) < 0 ? -1 : 1,
    l = [k + y * b.a, k + y * b.b].sort((p, q) => p - q);
  return Math.min(a.b, l[1]) - Math.max(a.a, l[0]);
}

// dugumler: belgedeki parçalar. parca(tur): parça tanımı. Dönen her oğenin ekseni (dönen) ya da yönü (kayan) vardır.
export function mechanism(nodeList, { vars = {}, part, linked = {} } = {}) {
  const g = [],
    warning = [];
  for (const d of nodeList) {
    if (d.hidden) continue;
    if (d.children && motorized(d.children, part)) {
      warning.push(`${d.name}: motor birleşik parçanın içinde kaldı, dönemez. Çöz de, sonra yine dene`);
      continue;
    }
    let l;
    try {
      l = items(d, null, vars, part);
    } catch {
      continue;
    }
    if (!l.length) continue;
    const a = l[0];
    if (
      l.length > 1 &&
      (l.some(q => q.kind === 'straight' || q.kind === 'planetarySet') || !l.every(q => sameAxis(a, q)))
    ) {
      warning.push(`${d.name}: tek gövdede ayrı eksenli dişliler var, dönemez`);
      continue;
    }
    g.push({
      id: d.id,
      name: d.name,
      og: l,
      kind: a.kind,
      ...(a.kind === 'straight' ? { direction: a.direction } : { o: a.o, n: a.n }),
    });
  }
  const link = [];
  for (let i = 0; i < g.length; i++)
    for (let j = i + 1; j < g.length; j++) {
      const b = connect(g[i], g[j], warning);
      if (b) link.push(b);
    }
  if (g.some(q => q.og.some(isCycloid))) link.push(...cycloidLinks(g, t => warning.push(t)));
  const sets = mechanismBodies(nodeList, { vars, part }),
    moving = new Set(sets.bodies.map(q => q.id)); // pieces of ready-made sets move by their own solver
  for (const body of sets.bodies) {
    const i = g.findIndex(q => q.id === body.id);
    if (i >= 0) g.splice(i, 1);
    g.push(body);
  }
  const links = [...link.filter(b => !moving.has(b.a) && !moving.has(b.b)), ...sets.links];
  warning.push(...sets.warnings);
  return {
    body: g,
    link: links,
    warning,
    still: sets.still,
    linked: Object.fromEntries(
      Object.entries(linked).filter(
        ([a, b]) =>
          a !== b && !sets.still.has(a) && !g.some(q => q.id === a && q.kind !== 'shaft') && g.some(q => q.id === b),
      ),
    ),
  };
}
const arrange = (name, z) => name.join(' ve ') + z;
function connect(A, B, warning) {
  const cyc = q => q.og.some(isCycloid),
    govdesi = q => q.og.some(o => o.kind === 'cycloidHousing'),
    suggestion = [];
  if (
    A.kind !== 'straight' &&
    B.kind !== 'straight' &&
    !(cyc(A) && cyc(B)) &&
    !govdesi(A) &&
    !govdesi(B) &&
    sameAxis(A.og[0], B.og[0]) &&
    A.og.some(a =>
      B.og.some(b => !(a.kind === 'inner' ? b.kind !== 'inner' : b.kind === 'inner') && sharedLength(a, b) > -0.05),
    )
  )
    return { a: A.id, b: B.id, kind: 'shaft', ratio: Math.sign(dot3(A.n, B.n)) };
  for (const a of A.og)
    for (const b of B.og) {
      const custom = specialLink(A, B, a, b);
      if (custom) {
        if (!custom.warn) return custom;
        suggestion.push(custom.warn);
        continue;
      }
      if (a.kind === 'straight' || b.kind === 'straight') {
        if (a.kind === b.kind) continue;
        const k = a.kind === 'straight' ? a : b,
          d = k === a ? b : a;
        if (
          d.kind !== 'outer' ||
          Math.abs(dot3(k.n, d.n)) < 0.9999 ||
          Math.abs(k.m - d.m) > 0.01 * k.m ||
          sharedLength(d, k) < 0.2
        )
          continue;
        const u = subtract3(d.o, k.o),
          y = dot3(u, k.top),
          x = dot3(u, k.direction);
        if (y <= 0 || Math.abs(y - idealDistance(d, k)) > 0.4 * k.m || Math.abs(x) > k.L / 2) continue;
        if (d.herringboneGear || Math.abs(d.helixAngle + k.helixAngle) > 0.5) {
          warning.push(
            arrange(
              [A.name, B.name],
              k.helixAngle || d.herringboneGear
                ? ': helisleri birbirine uymuyor. Kremayerin helisi dişlininkinin eksilisi olmalı'
                : ': helis dişli düz kremayerle çalışmaz',
            ),
          );
          continue;
        }
        if (d.arc && !sectorRoom(d, contactDirection(d, k)).faces) continue;
        return {
          a: A.id,
          b: B.id,
          kind: 'rack',
          ratio:
            d.r *
            dot3(
              cross3(
                d.n,
                k.top.map(v => -v),
              ),
              k.direction,
            ),
          rotating: k === a ? B.id : A.id,
          x,
          L: k.L,
          d,
          k,
        };
      }
      const s = Math.sign(dot3(a.n, b.n));
      if (Math.abs(dot3(a.n, b.n)) < 0.9999) continue;
      const w = subtract3(b.o, a.o),
        D = len(cross3(w, a.n));
      if (a.kind === 'pulley' && b.kind === 'pulley') {
        if (a.name === b.name && sharedLength(a, b) > Math.min(1, (a.b - a.a) / 2) && D > a.r + b.r + 0.5)
          return { a: A.id, b: B.id, kind: 'kayis', ratio: (s * a.z) / b.z, ka: a, kb: b };
        continue;
      }
      const gear = t => t.kind === 'outer' || t.kind === 'inner';
      if (!gear(a) || !gear(b) || (a.kind === 'inner' && b.kind === 'inner') || sharedLength(a, b) < 0.2) continue;
      const inner = a.kind === 'inner' || b.kind === 'inner',
        target = idealDistance(a, b),
        m = Math.max(a.m, b.m);
      if (Math.abs(a.m - b.m) > 0.01 * m) {
        if (Math.abs(D - target) < 0.6 * m && !inner)
          warning.push(`${A.name} ve ${B.name}: modülleri farklı, dişleri birbirine uymaz`);
        continue;
      }
      if (Math.abs(D - target) > 0.4 * m) {
        if (!inner && D < target && D > 0.1)
          warning.push(`${A.name} ve ${B.name} iç içe. Eksen aralığı ${write(target)} mm olmalı, şu an ${write(D)} mm`);
        else if (!inner && D < target + 1.6 * m)
          warning.push(
            `${A.name} ve ${B.name} tam kavramıyor. Eksen aralığı ${write(target)} mm olmalı, şu an ${write(D)} mm`,
          );
        continue;
      }
      if (
        !!a.herringboneGear !== !!b.herringboneGear ||
        Math.abs(a.helixAngle + b.helixAngle * (inner ? -1 : 1)) > 0.5
      ) {
        warning.push(
          `${A.name} ve ${B.name}: helisleri birbirine uymuyor${inner ? '' : '. Birinin helis açısını eksi yap'}`,
        );
        continue;
      }
      if (
        [
          [a, b],
          [b, a],
        ].some(([q, r]) => q.arc && !sectorRoom(q, contactDirection(q, r)).faces)
      )
        continue;
      return { a: A.id, b: B.id, kind: 'gear', ratio: ((inner ? 1 : -1) * s * a.z) / b.z, da: a, db: b, inner };
    }
  warning.push(...suggestion.slice(0, 1));
  return null;
}
const write = v => String(Math.round(v * 100) / 100).replace('.', ',');

// Motordan başlayıp bağlardan yürür. hiz: her gövdenin, motorun bir radyanına karşılık açısı (kremayerde mm). kilit: iki yoldan farklı dönmeye zorlanan parça
export const solve = solveMotion;
// Motorun t anındaki açısı: kremayer varsa uçlara gelince yavaşlayıp geri döner
export function motorAngle(path, spacing) {
  if (!spacing) return path;
  const [a, b] = spacing,
    L = b - a;
  if (!(L > 1e-6)) return 0;
  const f0 = Math.acos(Math.max(-1, Math.min(1, 1 - (2 * (0 - a)) / L)));
  return a + (L * (1 - Math.cos(f0 + (path * 2) / L))) / 2;
}

// Rodrigues: n ekseni çevresinde q açısı, o noktasından geçen eksen. 4×4, sütun sütun
export function rotationMatrix(o, n, q) {
  const c = Math.cos(q),
    s = Math.sin(q),
    t = 1 - c,
    [x, y, z] = n,
    R = [
      t * x * x + c,
      t * x * y + s * z,
      t * x * z - s * y,
      t * x * y - s * z,
      t * y * y + c,
      t * y * z + s * x,
      t * x * z + s * y,
      t * y * z - s * x,
      t * z * z + c,
    ],
    p = subtract3(o, fitting(R, o));
  return [R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, ...p, 1];
}
const slideMatrix = v => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...v, 1];
/** Gövdenin motor q açısındayken aldığı yer; düzgün dönmeyenler (Cenevre, cırcır, sikloid) kendi eğrisini izler */
export const bodyPlace = (g, C, q) => {
  const c = C.curve?.get(g.id);
  return c?.pose ? c.pose(q) : c ? bodyMatrix(g, 1, c.angle(q)) : bodyMatrix(g, C.speed.get(g.id), q);
};
export const bodyMatrix = (g, h, q) =>
  g.mat
    ? g.mat(h * q)
    : g.kind === 'straight'
      ? slideMatrix(g.direction.map(v => v * h * q))
      : rotationMatrix(g.o, g.n, h * q);

// Motorun gövdesi durur, yalnız mili döner. Mil, hacmi mil kadar olan ayrık katıdır
export const motorShaft = (o, volumeOf) => volumeOf < Math.PI * o.r * o.r * (o.b - o.a + 3 * o.k) * 1.02;

/** Çalışırken yer değiştiren ve duran katılar. katilar: Map(id → Manifold), atla: çarpması aranmayan (ezilen) parçalar */
export function solidList(M, C, solids, skip = new Set()) {
  const l = [];
  for (const [id, m] of solids) {
    if (skip.has(id)) continue;
    const g = M.body.find(q => q.id === id),
      home = M.body.find(q => q.id === M.linked[id]);
    if (g?.kind === 'planetarySet') continue;
    if (g?.kind === 'motor') {
      const h = C.speed.get(id) ?? 0;
      for (const k of m.decompose())
        l.push(motorShaft(g.og[0], k.volume()) && h ? { id, m: k, erase: true, g, h } : { id, m: k, erase: true });
      continue;
    }
    const s = g && C.speed.has(id) && !M.linked[id] ? g : home,
      h = s && C.speed.get(s.id);
    l.push(s && (h || C.curve?.has(s.id)) ? { id, m, g: s, h, C } : { id, m });
  }
  return l;
}
const together = (a, b) =>
  a.g?.rigid || b.g?.rigid
    ? a.g?.rigid === b.g?.rigid
    : (!a.g && !b.g) ||
      (a.g &&
        b.g &&
        (a.g === b.g ||
          (a.g.kind !== 'straight' &&
            b.g.kind !== 'straight' &&
            sameAxis(a.g, b.g) &&
            Math.abs(a.h - b.h * Math.sign(dot3(a.g.n, b.g.n))) < 1e-9 &&
            !a.C?.curve?.has(a.g.id) &&
            !b.C?.curve?.has(b.g.id))));
/** Verilen motor açısında birbirine giren parçalar: [{ a, b, hacim }] */
export function colliders(l, q, threshold = 0.5) {
  const y = [],
    s = [];
  try {
    for (const c of l)
      y.push(c.g ? c.m.transform(c.C?.curve?.has(c.g.id) ? bodyPlace(c.g, c.C, q) : bodyMatrix(c.g, c.h, q)) : c.m);
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        if (together(l[i], l[j]) || l[i].id === l[j].id) continue;
        const k = y[i].intersect(y[j]);
        let v;
        try {
          v = k.volume();
        } finally {
          k.delete();
        }
        if (v > threshold + (l[i].g?.bites?.get(l[j].id) || l[j].g?.bites?.get(l[i].id) || 0))
          s.push({ a: l[i].id, b: l[j].id, volumeOf: v });
      }
  } finally {
    y.forEach((m, i) => {
      if (l[i].g) m.delete();
    });
  }
  return s;
}
/** En yavaş parça da bir tam tur atana dek (en çok 12 motor turu) bakılacak yollar */
export function typePaths(C, n) {
  if (C.spacing) {
    n ||= 72;
    const L = C.spacing[1] - C.spacing[0];
    return Array.from({ length: n }, (_, i) => (i / n) * Math.PI * L);
  }
  const h = [...C.speed.values()].map(Math.abs).filter(v => v > 1e-6),
    t = Math.min(12, Math.max(1, C.cycles || 1, 1 / Math.min(...h)));
  n ||= Math.max(72, Math.ceil(t * 36));
  return Array.from({ length: n }, (_, i) => (i / n) * t * TAU * (C.direction || 1));
}

// Planet takımı tek parçadır ama içi ayrı ayrı döner: güneş motorla, gezegenler çevresinde, çember durur. merkez: ayrılmış gövdenin kutu ortası; q: girişin açısı
export function innerMotion(o, centre, dimension) {
  const w = subtract3(centre, o.o),
    extra = dot3(w, o.n),
    d = top(w, o.n, -extra),
    long = len(d),
    c = top(o.o, d);
  const hc = o.zs / (o.zs + o.zr),
    hp = hc - ((1 - hc) * o.zs) / o.zp;
  if (long > o.r / 2)
    return q => {
      const y = rotationMatrix(o.o, o.n, hc * q),
        k = [0, 1, 2].map(r => y[r] * c[0] + y[r + 4] * c[1] + y[r + 8] * c[2] + y[r + 12]),
        m = rotationMatrix([0, 0, 0], o.n, hp * q),
        v = fitting([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]], c);
      return [...m.slice(0, 12), ...subtract3(k, v), 1];
    };
  return dimension > o.m * (o.zs + 4) ? () => slideMatrix([0, 0, 0]) : q => rotationMatrix(o.o, o.n, q);
}

// Dişlerin çizildiği açı farkı: tamsa 0; kapanması için b dişlisinin dönmesi gereken açı (radyan)
export function threadShift(b) {
  const remaining = (v, p) => {
      const q = v - Math.round(v / p) * p;
      return q;
    },
    open = (d, u) => {
      const t = cross3(d.n, d.e);
      return Math.atan2(dot3(u, t), dot3(u, d.e));
    };
  if (b.rel || b.orbit || b.housing) return specialPhase(b);
  if (b.kind === 'gear') {
    const { da, db, inner } = b,
      w = subtract3(db.o, da.o),
      u = unit(
        subtract3(
          w,
          da.n.map(v => v * dot3(w, da.n)),
        ),
      ),
      y = inner && da.r < db.r ? u.map(v => -v) : u,
      s = Math.sign(dot3(da.n, db.n)),
      k = dot3(w, da.n),
      h = Math.max(da.a, Math.min(k + s * db.a, k + s * db.b)),
      helixTwist = (d, z) => (d.helixAngle ? (z * Math.tan((d.helixAngle * Math.PI) / 180)) / d.r : 0);
    const fa = remaining(helixTwist(da, h) - open(da, y), TAU / da.z) * da.r,
      vb = inner ? y : y.map(v => -v),
      hb = s * (h - k),
      fb = remaining(helixTwist(db, hb) - open(db, vb), TAU / db.z) * db.r,
      P = Math.PI * da.m; // t = n×y yönünde dişin yeri. İç dişlinin 0 açısında diş değil boşluk vardır
    const yb = s * (inner ? 1 : -1);
    return remaining((fa + (inner ? 0 : P / 2)) * yb - fb, P) / db.r;
  }
  if (b.kind === 'rack') {
    const { d, k } = b,
      u = k.top.map(v => -v),
      t = cross3(d.n, u),
      y = dot3(t, k.direction),
      P = Math.PI * d.m,
      fd =
        remaining(
          (d.helixAngle ? (dot3(subtract3(k.o, d.o), d.n) * Math.tan((d.helixAngle * Math.PI) / 180)) / d.r : 0) -
            open(d, u),
          TAU / d.z,
        ) * d.r,
      x = b.x + k.L / 2 - P / 2;
    return remaining((remaining(-x, P) + P / 2) * y - fd, P) / d.r;
  }
  return 0;
}
// Dişleri birbirine oturtur: motordan başlayıp her dişliyi bir öncekine göre döndürür. Dönüş: [{ id, aci }]
export function align(nodeList, setting, motor) {
  const rotation2 = new Map(),
    isLocked = new Set(nodeList.filter(d => d.locked).map(d => d.id));
  let l = nodeList;
  {
    const M = mechanism(l, setting),
      b = M.link.find(b => isLocked.has(b.a) || isLocked.has(b.b));
    if (b && !isLocked.has(motor)) motor = isLocked.has(b.a) ? b.a : b.b;
  } // kilitli dişli yerinde kalır, ötekiler ona uyar
  for (let type = 0; type < 60; type++) {
    const M = mechanism(l, setting),
      g = new Map(M.body.map(q => [q.id, q])),
      seen = new Set([motor]),
      order = [motor];
    let is = null;
    while (order.length && !is) {
      const id = order.shift();
      for (const b of M.link) {
        if (b.a !== id && b.b !== id) continue;
        const o = b.a === id ? b.b : b.a;
        if (seen.has(o)) continue;
        seen.add(o);
        order.push(o);
        if (rotation2.has(o) || isLocked.has(o) || !hasTeeth(b)) continue;
        const q =
          b.kind === 'rack' && b.rotating !== o
            ? -threadShift(b) * b.ratio
            : threadShift(b.kind === 'rack' || b.b === o ? b : inverse(b));
        rotation2.set(o, q);
        if (Math.abs(q) > 1e-5) {
          is = [o, q];
          break;
        }
      }
    }
    if (!is) break;
    const o = g.get(is[0]);
    l = l.map(d => (d.id === o.id ? turnNode(d, o, is[1], setting.vars) : d));
  }
  return l;
}
const inverse = b => ({ ...b, a: b.b, b: b.a, da: b.db, db: b.da });
const round = v => Math.round(v * 1e4) / 1e4 || 0;
export function turnNode(d, g, q, vars = {}) {
  const n = a => [0, 1, 2].map(i => evaluate(a?.[i] ?? 0, vars));
  if (g.kind === 'straight') return { ...d, position: top(n(d.position), g.direction, q).map(round) };
  const m = rotationMatrix(g.o, g.n, q),
    k = n(d.position),
    Q = [...g.n.map(v => v * Math.sin(q / 2)), Math.cos(q / 2)];
  return {
    ...d,
    position: [0, 1, 2].map(r => round(m[r] * k[0] + m[r + 4] * k[1] + m[r + 8] * k[2] + m[r + 12])),
    rotation: quaternionToEuler(quatMultiply(Q, eulerToQuaternion(n(d.rotation)))).map(round),
  };
}
