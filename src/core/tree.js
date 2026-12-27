// Birleşik parçayı çözerken grubun ölçek, ayna, dönüş ve konumunu çocuklara aktarır.
import { evaluate } from './expressions.js';
const D = Math.PI / 180,
  round = v => Math.round(v * 1e4) / 1e4 || 0;
const quatMultiply = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const axis = (i, a) => {
  const q = [0, 0, 0, Math.cos((a * D) / 2)];
  q[i] = Math.sin((a * D) / 2);
  return q;
};
export const eulerToQuaternion = ([x, y, z]) => quatMultiply(axis(2, z), quatMultiply(axis(1, y), axis(0, x)));
export function quaternionToEuler([x, y, z, w]) {
  const s = Math.max(-1, Math.min(1, 2 * (w * y - z * x)));
  if (Math.abs(s) > 0.9999999) return [0, Math.sign(s) * 90, (-Math.sign(s) * 2 * Math.atan2(x, w)) / D];
  return [
    Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) / D,
    Math.asin(s) / D,
    Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) / D,
  ];
}
const rotateVector = (q, v) => {
  const t = quatMultiply(quatMultiply(q, [...v, 0]), [-q[0], -q[1], -q[2], q[3]]);
  return t.slice(0, 3);
};
const EXTRA = { x: 0, y: 1, z: 2 };
// Dünya ekseninde aynalama: konum hariç, dönüş (quaternion) ve yerel ayna eksenini birlikte günceller.
export function mirrorMerge(q, mirrorAxis, axisName) {
  const e = EXTRA[axisName];
  q = q.map((v, i) => (i === 3 || i === e ? v : -v));
  if (!mirrorAxis) return { q, mirrorAxis: axisName };
  if (mirrorAxis === axisName) return { q, mirrorAxis: undefined };
  return { q: quatMultiply(q, axis(3 - e - EXTRA[mirrorAxis], 180)), mirrorAxis: undefined };
}
export const transformMatrix = q => {
  const k = [0, 1, 2].map(i =>
    rotateVector(
      q,
      [0, 1, 2].map(j => +(i === j)),
    ),
  );
  return k.flat();
}; // sütun sütun 3×3
const mc = (a, b) => {
  const o = [];
  for (let s = 0; s < 3; s++)
    for (let r = 0; r < 3; r++) o.push(a[r] * b[s * 3] + a[r + 3] * b[s * 3 + 1] + a[r + 6] * b[s * 3 + 2]);
  return o;
};
const diagonal = v => [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]];
const measure = (o, vars) =>
  Array.isArray(o) ? [0, 1, 2].map(i => evaluate(o[i] ?? 1, vars)) : Array(3).fill(evaluate(o ?? 1, vars));
export function ungroup(g, vars) {
  const n = (v, y) => evaluate(v ?? y, vars),
    end = a => [0, 1, 2].map(i => n(a?.[i], 0));
  const position = end(g.position),
    rotation = end(g.rotation),
    O = measure(g.scale, vars),
    equal = O.every(v => v === O[0]),
    scale3 = O[0],
    Q = eulerToQuaternion(rotation),
    plain = !rotation.some(Boolean) && equal && scale3 === 1 && !g.mirrorAxis && !g.mat;
  return g.children.map(c => {
    if (plain)
      return {
        ...c,
        position: [0, 1, 2].map(i =>
          !position[i]
            ? (c.position?.[i] ?? 0)
            : typeof (c.position?.[i] ?? 0) === 'number'
              ? round((c.position?.[i] ?? 0) + position[i])
              : `(${c.position[i]}) + ${round(position[i])}`,
        ),
      };
    // İşlemli çocuğa dıştan ölçek gelirse yarıçaplar da büyümeli: çocuk, ölçeği taşıyan bir kabın içinde kalır
    if (c.features?.length && (!equal || scale3 !== 1 || g.mat))
      return {
        ...g,
        id: c.id,
        name: c.name,
        color: c.color,
        operation: c.operation,
        hidden: c.hidden,
        features: undefined,
        mode: undefined,
        children: [{ ...c, id: c.id + 'i', operation: undefined, hidden: undefined }],
      };
    let p = end(c.position),
      q = eulerToQuaternion(end(c.rotation)),
      mirrorAxis = c.mirrorAxis;
    if (!equal || g.mat) {
      // eğilme olabilir: çocuğun bütün doğrusal dönüşümü serbest matrise yazılır
      const leg = a => diagonal([0, 1, 2].map(i => (a && EXTRA[a] === i ? -1 : 1)));
      const G = mc(transformMatrix(Q), mc(leg(g.mirrorAxis), mc(diagonal(O), g.mat || diagonal([1, 1, 1])))),
        T = mc(
          G,
          mc(
            transformMatrix(q),
            mc(leg(c.mirrorAxis), mc(diagonal(measure(c.scale, vars)), c.mat || diagonal([1, 1, 1]))),
          ),
        );
      const P = [0, 1, 2].map(r => G[r] * p[0] + G[r + 3] * p[1] + G[r + 6] * p[2] + position[r]);
      return {
        ...c,
        mat: T.map(v => Math.round(v * 1e9) / 1e9),
        mirrorAxis: undefined,
        scale: undefined,
        rotation: [0, 0, 0],
        position: P.map(round),
      };
    }
    if (g.mirrorAxis) {
      p[EXTRA[g.mirrorAxis]] *= -1;
      ({ q, mirrorAxis } = mirrorMerge(q, mirrorAxis, g.mirrorAxis));
    }
    const co = c.scale;
    return {
      ...c,
      mirrorAxis,
      position: rotateVector(
        Q,
        p.map(v => v * scale3),
      ).map((v, i) => round(v + position[i])),
      rotation: quaternionToEuler(quatMultiply(Q, q)).map(round),
      scale:
        scale3 === 1
          ? co
          : Array.isArray(co)
            ? measure(co, vars).map(v => round(v * scale3))
            : round(n(co, 1) * scale3),
    };
  });
}
export { rotateVector, quatMultiply };
