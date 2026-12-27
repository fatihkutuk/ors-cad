// Belgedeki parçayı montaj hesabının beklediği girdiye çevirir
import { PARTS } from '../parts/index.js';
import { evaluate } from '../core/expressions.js';
import { eulerToQuaternion, rotateVector } from '../core/tree.js';
import { moveNode } from './solver.js';
import { mechanism, align, transform } from '../motion/engine.js';
import { hasTeeth } from '../gears/links.js';
const size = (d, vars) => {
  const P = PARTS[d.type];
  return Object.fromEntries(
    Object.entries(P.fields).map(([a, q]) => {
      const v = d.p?.[a] ?? q.v;
      return [a, typeof q.v === 'boolean' ? !!v : q.options || q.caption ? String(v) : evaluate(v, vars)];
    }),
  );
};
export function partInput(K, d, m, vars) {
  const P = PARTS[d.type],
    n = a => [0, 1, 2].map(i => evaluate(a?.[i] ?? 0, vars)),
    place = { q: eulerToQuaternion(n(d.rotation)), t: n(d.position) },
    flat = (d.scale === undefined || d.scale === 1) && !d.mat && !d.mirrorAxis,
    r = { id: d.id, name: d.name, type: d.type, m, mesh: K.mesh(m), place, locked: !!d.locked };
  if (!P) return r;
  const p = size(d, vars);
  if (P.drive) {
    const { A, t } = transform(d, vars),
      q = P.drive(p),
      z = A.slice(6, 9),
      u = Math.hypot(...z);
    r.drive = { o: t, n: z.map(v => v / u), r: q.r * Math.hypot(A[0], A[1], A[2]), a: q.z * u, b: q.b * u };
  }
  if (P.soft) r.soft = true;
  if (['gear', 'herringboneGear', 'sprocket', 'gt2Pulley', 'bevelGear', 'wormWheel', 'crownGear'].includes(d.type))
    r.outer = Math.round(p.z);
  if (!flat) return r;
  if (P.fitsInto) r.fitsInto = { type: P.fitsInto.type, place: P.fitsInto.place };
  r.size = p;
  if (P.set) r.fromSet = true;
  if (P.seats) r.seats = P.seats(p);
  return r;
}

/** Montaj sonucunu belgeye işler: parçalar taşınır, kavrayan dişler oturtulur, eski yerler belge.montaj içinde saklanır */
export function applyAssembly(doc, r, vars) {
  const l = new Map([[r.root, r.rootT], ...r.steps.map(a => [a.id, a.T])]),
    u3 = v => [0, 1, 2].map(i => evaluate(v?.[i] ?? 0, vars)),
    old = { ...doc.assembly },
    leg = { vars, part: t => PARTS[t] };
  let nodes = doc.nodes.map(d => {
    const T = l.get(d.id);
    if (!T || d.locked) return d;
    if (!old[d.id]) old[d.id] = { position: d.position, rotation: d.rotation };
    return moveNode(d, T, u3(d.position), u3(d.rotation));
  });
  const inner = () => nodes.filter(d => l.has(d.id)),
    M = mechanism(inner(), leg),
    b = M.link.find(hasTeeth);
  if (b) {
    const y = new Map(
      align(
        inner(),
        leg,
        (M.body.find(g => g.kind === 'motor') || M.body.find(g => g.kind === 'outer') || M.body.find(g => g.id === b.a))
          .id,
      ).map(d => [d.id, d]),
    );
    nodes = nodes.map(d => y.get(d.id) || d);
  }
  doc.nodes = nodes;
  doc.assembly = old;
  delete doc.motion;
}
/** Parçaları montajdan önceki yerlerine döndürür; kilitli olan yerinde kalır, eski yeri saklanır. Dönen: yerinde kalanların sayısı ya da birleşik değilse null */
export function explodeAssembly(doc) {
  const m = doc.assembly;
  if (!m) return null;
  const remain = doc.nodes.filter(d => m[d.id] && d.locked);
  doc.nodes = doc.nodes.map(d => (m[d.id] && !d.locked ? { ...d, ...m[d.id] } : d));
  if (remain.length) doc.assembly = Object.fromEntries(remain.map(d => [d.id, m[d.id]]));
  else delete doc.assembly;
  delete doc.motion;
  return remain.length;
}
