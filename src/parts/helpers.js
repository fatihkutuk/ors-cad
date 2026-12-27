// Kitaplık parçalarının ortak çizim araçları. Hepsi geçici nesnesini k.cop ile bırakır.
import { seg, roundedRect, cylinder, TAU } from './primitives.js';
import { signedArea } from '../io/fonts.js';
export const block = (k, X, Y, Z, x = 0, y = 0, z = 0) =>
  k.trash(k.trash(k.M.cube([X, Y, Z], true)).translate([x, y, z + Z / 2]));
export const cylinderAt = (k, r, h, x = 0, y = 0, z = 0, r2 = r) => k.trash(cylinder(k, r, h, r2).translate([x, y, z]));
export const hexPrism = (k, sw, h, x = 0, y = 0, z = 0) =>
  k.trash(k.trash(k.M.cylinder(h, sw / Math.sqrt(3), sw / Math.sqrt(3), 6)).translate([x, y, z]));
export const extrudeAt = (k, c, h, x = 0, y = 0, z = 0) => k.trash(k.trash(k.M.extrude(c, h)).translate([x, y, z]));
export const roundedSection = (k, x, y, r) => roundedRect(k, x, y, r);
export const roundedBox = (k, X, Y, r, h, x = 0, y = 0, z = 0) => extrudeAt(k, roundedSection(k, X, Y, r), h, x, y, z);
export const polygonSection = (k, p) => k.trash(new k.C([signedArea(p) < 0 ? [...p].reverse() : p]));
export const circleSection = (k, r, x = 0, y = 0, n) => k.trash(k.trash(k.C.circle(r, n || seg(r))).translate([x, y]));
export const rectSection = (k, x, y, X, Y) => k.trash(k.trash(k.C.square([X, Y])).translate([x, y])); // sol alt köşe
export const union2 = (k, l) => k.trash(k.C.union(l));
export const subtract2 = (k, a, l) => k.trash(a.subtract(Array.isArray(l) ? union2(k, l) : l));
export const sideExtrude = (k, c, w) => k.trash(k.trash(k.M.extrude(c, w, 0, 0, 1, true)).rotate([90, 0, 0])); // XZ profili, Y boyunca
export const revolveAt = (k, p, d) => k.trash(k.M.revolve([p], seg(Math.max(...p.map(q => q[0]))), d));
export const union = (k, l) => k.trash(k.M.union(l));
export const subtract = (k, a, l) => k.trash(a.subtract(Array.isArray(l) ? union(k, l) : l));
export const rotated = (k, m, x, y, z) => k.trash(m.rotate([x, y, z]));
export const translated = (k, m, x, y, z) => k.trash(m.translate([x, y, z]));
export const rodY = (k, r, L, x, y, z) =>
  translated(k, rotated(k, k.trash(k.M.cylinder(L, r, r, seg(r), true)), 90, 0, 0), x, y, z);
export const rodX = (k, r, L, x, y, z) =>
  translated(k, rotated(k, k.trash(k.M.cylinder(L, r, r, seg(r), true)), 0, 90, 0), x, y, z);
// Büyük yatay delik: tepesi 45° daralır, desteksiz basılır
export const teardropRodX = (k, r, L, x, y, z) =>
  translated(
    k,
    rotated(
      k,
      k.trash(
        k.M.extrude(
          union2(k, [
            circleSection(k, r),
            polygonSection(k, [
              [-0.7071 * r, 0.7071 * r],
              [0.7071 * r, 0.7071 * r],
              [0.2643 * r, 1.15 * r],
              [-0.2643 * r, 1.15 * r],
            ]),
          ]),
          L,
          0,
          0,
          1,
          true,
        ),
      ),
      90,
      0,
      90,
    ),
    x,
    y,
    z,
  );
export const hullChain = (k, p, r, n = 20) => {
  const s = k.trash(k.M.sphere(r, n)),
    t = p.map(q => translated(k, s, ...q));
  return union(
    k,
    t.slice(1).map((b, i) => k.trash(k.M.hull([t[i], b]))),
  );
};
export const aroundCircle = (n, R, f, a0 = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + (i / n) * TAU;
    return f(R * Math.cos(a), R * Math.sin(a), a, i);
  });
export const countersink = (k, d, t, x, y, z) =>
  union(k, [
    cylinderAt(k, d / 2 + 0.25, t + 2, x, y, z - 1),
    cylinderAt(k, d / 2 + 0.2, d * 0.55, x, y, z + t - d * 0.55 + 0.01, d * 1.05 + 0.2),
  ]);
export const starPoints = (n, R, r) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / n,
      q = i % 2 ? r : R;
    return [q * Math.cos(a), q * Math.sin(a)];
  });
export const heartPoints = w => {
  const p = Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * TAU;
    return [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)];
  });
  return p.map(([x, y]) => [(-x * w) / 32, ((y + 2.5) * w) / 32]);
};
