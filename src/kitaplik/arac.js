// Kitaplık parçalarının ortak çizim araçları. Hepsi geçici nesnesini k.cop ile bırakır.
import { seg, yuvarlakDortgen, silindir, TAU } from '../parcalar.js';
import { isaretliAlan } from '../yazi.js';
export const kb = (k, X, Y, Z, x = 0, y = 0, z = 0) => k.cop(k.cop(k.M.cube([X, Y, Z], true)).translate([x, y, z + Z / 2]));
export const sil = (k, r, h, x = 0, y = 0, z = 0, r2 = r) => k.cop(silindir(k, r, h, r2).translate([x, y, z]));
export const alt = (k, sw, h, x = 0, y = 0, z = 0) => k.cop(k.cop(k.M.cylinder(h, sw / Math.sqrt(3), sw / Math.sqrt(3), 6)).translate([x, y, z]));
export const uz = (k, c, h, x = 0, y = 0, z = 0) => k.cop(k.cop(k.M.extrude(c, h)).translate([x, y, z]));
export const yd = (k, x, y, r) => yuvarlakDortgen(k, x, y, r);
export const kutuYd = (k, X, Y, r, h, x = 0, y = 0, z = 0) => uz(k, yd(k, X, Y, r), h, x, y, z);
export const cok = (k, p) => k.cop(new k.C([isaretliAlan(p) < 0 ? [...p].reverse() : p]));
export const daire = (k, r, x = 0, y = 0, n) => k.cop(k.cop(k.C.circle(r, n || seg(r))).translate([x, y]));
export const dik = (k, x, y, X, Y) => k.cop(k.cop(k.C.square([X, Y])).translate([x, y])); // sol alt köşe
export const topla2 = (k, l) => k.cop(k.C.union(l));
export const fark2 = (k, a, l) => k.cop(a.subtract(Array.isArray(l) ? topla2(k, l) : l));
export const yanal = (k, c, w) => k.cop(k.cop(k.M.extrude(c, w, 0, 0, 1, true)).rotate([90, 0, 0])); // XZ profili, Y boyunca
export const rev = (k, p, d) => k.cop(k.M.revolve([p], seg(Math.max(...p.map(q => q[0]))), d));
export const U = (k, l) => k.cop(k.M.union(l));
export const F = (k, a, l) => k.cop(a.subtract(Array.isArray(l) ? U(k, l) : l));
export const don = (k, m, x, y, z) => k.cop(m.rotate([x, y, z]));
export const tas = (k, m, x, y, z) => k.cop(m.translate([x, y, z]));
export const yatY = (k, r, L, x, y, z) => tas(k, don(k, k.cop(k.M.cylinder(L, r, r, seg(r), true)), 90, 0, 0), x, y, z);
export const yatX = (k, r, L, x, y, z) => tas(k, don(k, k.cop(k.M.cylinder(L, r, r, seg(r), true)), 0, 90, 0), x, y, z);
// Büyük yatay delik: tepesi 45° daralır, desteksiz basılır
export const damlaX = (k, r, L, x, y, z) => tas(k, don(k, k.cop(k.M.extrude(topla2(k, [daire(k, r), cok(k, [[-.7071 * r, .7071 * r], [.7071 * r, .7071 * r], [.2643 * r, 1.15 * r], [-.2643 * r, 1.15 * r]])]), L, 0, 0, 1, true)), 90, 0, 90), x, y, z);
export const zincir = (k, p, r, n = 20) => { const s = k.cop(k.M.sphere(r, n)), t = p.map(q => tas(k, s, ...q)); return U(k, t.slice(1).map((b, i) => k.cop(k.M.hull([t[i], b])))); };
export const cevre = (n, R, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return f(R * Math.cos(a), R * Math.sin(a), a, i); });
export const havsa = (k, d, t, x, y, z) => U(k, [sil(k, d / 2 + .25, t + 2, x, y, z - 1), sil(k, d / 2 + .2, d * .55, x, y, z + t - d * .55 + .01, d * 1.05 + .2)]);
export const yildizN = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return [q * Math.cos(a), q * Math.sin(a)]; });
export const kalpN = w => { const p = Array.from({ length: 72 }, (_, i) => { const t = i / 72 * TAU; return [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]; }); return p.map(([x, y]) => [-x * w / 32, (y + 2.5) * w / 32]); };
