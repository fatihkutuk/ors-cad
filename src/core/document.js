// Belgeyle ilgili, arayüze bağlı olmayan işler: kimlik, ad, yeni parça, gruplama, dosya denetimi. Program da MCP sunucusu da bunları kullanır.
import { PARTS } from '../parts/index.js';
import { evaluate } from './expressions.js';
import { eulerToQuaternion, rotateVector } from './tree.js';
import { toRatio } from '../kernel/operations.js';
import { validateScrewRef, withoutMetal, hasMetal, METAL } from '../fasteners/engine.js';
import { readModes } from '../modes/mode-data.js';

export const COLORS = [
  '#9aabbb',
  '#4b86a6',
  '#e0834a',
  '#7f9f5c',
  '#d3a543',
  '#5a9c92',
  '#c4605a',
  '#66737f',
  '#f2f2ee',
  '#2f3a41',
];
export const round = v => Math.round(v * 1000) / 1000 || 0;
let counter = 1;
const ID_PATTERN = /^[A-Za-z][\w-]{0,39}$/;
export const newId = () => `n${Date.now().toString(36)}${(counter++).toString(36)}`;
export const withNewIds = d => ({ ...d, id: newId(), ...(d.children ? { children: d.children.map(withNewIds) } : {}) });
/** Listede olmayan ad: "Kutu", "Kutu 2", "Kutu 3" */
export function uniqueName(list, name) {
  const k = name.replace(/ \d+$/, ''),
    v = new Set(list.map(d => d.name));
  if (!v.has(k)) return k;
  let n = 2;
  while (v.has(`${k} ${n}`)) n++;
  return `${k} ${n}`;
}
export function createNode(list, type, extra = {}) {
  const P = PARTS[type];
  return {
    id: newId(),
    type,
    p: {},
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    color: COLORS[list.filter(d => d.operation !== 'hole').length % 7],
    ...(P?.hole ? { operation: 'hole' } : {}),
    ...(P?.metal ? { metal: true, color: METAL } : {}),
    ...extra,
    name: uniqueName(list, extra.name || P?.name || 'Eskiz'),
  };
}
export const makeGroup = (list, l, extra = {}) => ({
  id: newId(),
  type: 'group',
  name: uniqueName(list, (l.find(d => d.operation !== 'hole') || l[0]).name),
  children: l,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  color: l.find(d => d.operation !== 'hole')?.color || COLORS[0],
  ...extra,
});
/** Tablada boş yer. a: parçanın kutusu, dolu: ötekilerin kutuları, tabla: [en, boy] */
export function freeSpot(a, filled, [X, Y], rounded) {
  const candidate = [];
  for (let x = -X / 2 + 10; x <= X / 2 - 10; x += 10)
    for (let y = -Y / 2 + 10; y <= Y / 2 - 10; y += 10)
      if (!rounded || Math.hypot(x, y) < X / 2 - 10) candidate.push([x, y]);
  const long = ([x, y]) => Math.hypot(x, y) + y * 0.35 - x * 0.1;
  candidate.sort((p, q) => long(p) - long(q));
  candidate.unshift([0, 0]);
  const c = [(a.min[0] + a.max[0]) / 2, (a.min[1] + a.max[1]) / 2],
    w = (a.max[0] - a.min[0]) / 2 + 3,
    h = (a.max[1] - a.min[1]) / 2 + 3,
    b = candidate.find(
      ([x, y]) => !filled.some(q => x - w < q.max[0] && x + w > q.min[0] && y - h < q.max[1] && y + h > q.min[1]),
    ) || [0, 0];
  return [round(b[0] - c[0]), round(b[1] - c[1]), round(-a.min[2])];
}
/** Baskıya girecek katı: birleşik parçanın içindeki vida ve somun çıkarılır. m: parçanın hesaplanmış katısı */
export function outputSolid(K, d, varList, m) {
  if (!m || !hasMetal(d)) return m || null;
  const y = withoutMetal(d);
  if (!y) return null;
  try {
    return K.single(y, varList).m;
  } catch {
    return m;
  }
}
export function usedMeshes(K, l, s = {}) {
  for (const d of l) {
    if (d.type === 'mesh' && K.meshes.has(d.mesh)) {
      const a = K.meshes.get(d.mesh);
      s[d.mesh] = { v: Array.from(a.v), u: Array.from(a.u) };
    }
    if (d.children) usedMeshes(K, d.children, s);
  }
  return s;
}
/** Dünyadaki yeri parçanın kendi kutusundaki orana, yönü parçanın kendi yönüne çevirir. İşlemler (isl) kenar ve yüzü böyle saklar */
export function toLocal(K, d, varList, vars, point, normal) {
  const n = a => [0, 1, 2].map(i => evaluate(a?.[i] ?? 0, vars)),
    q = eulerToQuaternion(n(d.rotation)),
    T = [-q[0], -q[1], -q[2], q[3]],
    position = n(d.position),
    leg = ['x', 'y', 'z'].map(e => (d.mirrorAxis === e ? -1 : 1)),
    b = K.single({ ...d, position: [0, 0, 0], rotation: [0, 0, 0], mirrorAxis: undefined }, varList).bounds;
  return {
    o: toRatio(
      { a: b.min, w: [0, 1, 2].map(i => b.max[i] - b.min[i] || 1) },
      rotateVector(
        T,
        point.map((v, i) => v - position[i]),
      ).map((v, i) => v * leg[i]),
    ),
    n: normal && rotateVector(T, normal).map((v, i) => Math.round(v * leg[i] * 1e6) / 1e6 || 0),
  };
}

/** Dosyadan gelen belgeyi baştan sona denetler, eldeki belgeye dokunmaz. Kimlikler korunur; bozuk ya da yinelenen kimlik yenilenir. Ağ numaraları hep yenidir. */
export function validate(b) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.nodes)) throw new Error('Örs dosyası değil');
  const mesh = new Map(),
    meshId = {},
    end = (v, y) =>
      Array.isArray(v) &&
      v.length === 3 &&
      v.every(q => (typeof q === 'number' && Number.isFinite(q)) || (typeof q === 'string' && q.length < 200))
        ? v
        : y;
  for (const [k, a] of Object.entries(b.mesh || {})) {
    if (!a?.v || !a?.u) continue;
    const v = Float32Array.from(a.v),
      u = Uint32Array.from(a.u);
    if (v.length % 3 || u.length % 3 || v.some(q => !Number.isFinite(q)) || u.some(q => q >= v.length / 3))
      throw new Error('Dosyadaki model bozuk');
    meshId[k] = 'mesh' + newId();
    mesh.set(meshId[k], { v, u });
  }
  const visited = new Set(),
    identity = i => {
      const y = typeof i === 'string' && ID_PATTERN.test(i) && !visited.has(i) ? i : newId();
      visited.add(y);
      return y;
    };
  let n = 0;
  const ok = (d, depth) => {
    if (!d || typeof d !== 'object' || typeof d.type !== 'string' || depth > 40 || ++n > 20000)
      throw new Error('Örs dosyası bozuk');
    const q = {
      ...d,
      id: identity(d.id),
      name: String(d.name || PARTS[d.type]?.name || 'Parça').slice(0, 80),
      position: end(d.position, [0, 0, 0]),
      rotation: end(d.rotation, [0, 0, 0]),
      color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : COLORS[0],
      p: d.p && typeof d.p === 'object' ? d.p : {},
    };
    if (q.kit !== undefined && !(typeof q.kit === 'string' && ID_PATTERN.test(q.kit))) delete q.kit;
    delete q.screwRef;
    const vd = validateScrewRef(d.screwRef, d);
    if (vd) q.screwRef = vd;
    if (d.metal !== true) delete q.metal;
    if (d.scale !== undefined && !['number', 'string'].includes(typeof d.scale)) q.scale = end(d.scale, 1);
    if (d.mat && !(Array.isArray(d.mat) && d.mat.length === 9 && d.mat.every(Number.isFinite))) delete q.mat;
    if (d.features)
      q.features = Array.isArray(d.features) ? d.features.filter(i => i && typeof i.t === 'string') : undefined;
    if (d.type === 'group') {
      if (!Array.isArray(d.children)) throw new Error('Örs dosyası bozuk');
      q.children = d.children.map(c => ok(c, depth + 1));
    } else delete q.children;
    if (d.type === 'mesh') q.mesh = meshId[d.mesh] || d.mesh;
    return q;
  };
  const nodes = b.nodes.map(d => ok(d, 0)),
    names = new Set(),
    vars = (Array.isArray(b.vars) ? b.vars : [])
      .map(q => ({ name: String(q?.name), expression: String(q?.expression) }))
      .filter(q => q.name && !names.has(q.name) && names.add(q.name));
  const h = b.motion,
    no = i => nodes[b.nodes.findIndex(d => d.id !== undefined && d.id === i)]?.id,
    motion =
      h && typeof h === 'object' && no(h.motor)
        ? {
            motor: no(h.motor),
            speed: Math.min(120, Math.max(1, +h.speed || 20)),
            ...(h.inverse ? { inverse: true } : {}),
            ...(h.linked && typeof h.linked === 'object'
              ? {
                  linked: Object.fromEntries(
                    Object.entries(h.linked)
                      .map(([k, v]) => [no(k), no(v)])
                      .filter(q => q[0] && q[1]),
                  ),
                }
              : {}),
          }
        : null;
  const mn =
    b.assembly && typeof b.assembly === 'object'
      ? Object.fromEntries(
          Object.entries(b.assembly)
            .map(([k, v]) => [
              no(k),
              v && typeof v === 'object'
                ? { position: end(v.position, [0, 0, 0]), rotation: end(v.rotation, [0, 0, 0]) }
                : null,
            ])
            .filter(q => q[0] && q[1]),
        )
      : {};
  const modes = readModes(b.modes);
  return {
    doc: {
      name: String(b.name || 'Adsız tasarım').slice(0, 80),
      nodes,
      vars,
      ...(motion ? { motion } : {}),
      ...(Object.keys(modes).length ? { modes } : {}),
      ...(Object.keys(mn).length ? { assembly: mn } : {}),
      ...(typeof b.source?.caption === 'string' && typeof b.source.license === 'string'
        ? { source: { caption: b.source.caption.slice(0, 2000), license: b.source.license.slice(0, 12) } }
        : {}),
    },
    mesh,
  }; /* kaynak: topluluktan açılan kopyada asıl yapanlar ve lisansı */
}
