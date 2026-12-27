// Gears that are cut by their own mate: worm wheel and crown gear. The gap is the space the mating tooth sweeps while
// both turn, computed slice by slice. The result is a plain triangle mesh. No kernel, no DOM.
import { RAD, TAU, maximize, toothHalf, tipRadius, pitchRadius } from './involute.js';

// The cutting tooth is taken a little longer than the real one, so the bottom of the gap stays wide
const TOOL_REACH = 0.7;

// --- worm (straight sided in its axial section) and worm wheel

/**
 * m: axial module, starts: number of threads, d: pitch diameter, hand: +1 right, -1 left.
 * The worm is printed standing. With printable = true its lower flank is 45 degrees, so it needs no support;
 * the thread is then a little shorter, because a wider root would fill the whole gap.
 */
export function wormSpec({ m, starts, d, hand = 1, printable = true, backlash = 0 }) {
  const r = d / 2;
  const addendum = printable ? 0.8 : 1;
  const dedendum = addendum + 0.25;
  return {
    kind: 'worm',
    m,
    z: starts,
    r,
    hand,
    printable,
    backlash,
    addendum,
    lowDeg: printable ? 45 : 20,
    highDeg: 20,
    tipRadius: r + addendum * m,
    root: r - dedendum * m,
    lead: Math.PI * m * starts,
    leadAngle: Math.atan((m * starts) / d),
  };
}

/** Axial distance from the thread centre to its flank at radius rho. side: +1 upper flank, -1 lower flank */
const threadHalf = (w, rho, side) =>
  (Math.PI * w.m) / 4 - w.backlash / 2 - (rho - w.r) * Math.tan((side > 0 ? w.highDeg : w.lowDeg) * RAD);

/** Cross section of the worm: a closed outline that is twisted along the axis. A thread is centred on angle 0 at z = 0 */
export function wormOutline(w) {
  const perRad = (w.m * w.z) / 2; // axial travel per radian
  const pitchAngle = TAU / w.z;
  // The section shows the thread turned around: for a right hand worm the upper flank lies at negative angles
  const first = rho => threadHalf(w, rho, w.hand) / perRad;
  const last = rho => threadHalf(w, rho, -w.hand) / perRad;
  const points = [];
  const add = (r, a) => points.push([r * Math.cos(a), r * Math.sin(a)]);
  const arc = (r, from, to) => {
    const n = Math.max(1, Math.ceil((to - from) / (TAU / 48)));
    for (let i = 1; i < n; i++) add(r, from + ((to - from) * i) / n);
  };
  const flank = (from, to, angle) => {
    const steps = Math.max(4, Math.ceil(Math.abs(angle(to) - angle(from)) / (TAU / 48)));
    for (let j = 0; j <= steps; j++) {
      const r = from + ((to - from) * j) / steps;
      add(r, angle(r));
    }
  };
  for (let i = 0; i < w.z; i++) {
    const c = i * pitchAngle;
    flank(w.root, w.tipRadius, r => c - first(r));
    arc(w.tipRadius, c - first(w.tipRadius), c + last(w.tipRadius));
    flank(w.tipRadius, w.root, r => c + last(r));
    arc(w.root, c + last(w.root), c + pitchAngle - first(w.root));
  }
  return points;
}

/** Angles (left, right) of the gap edge at radius r in the slice at height t from the mid plane of the wheel */
function wormGap(w, z, a, t, r) {
  const cut = w.tipRadius + TOOL_REACH * w.m;
  const r2 = (w.m * z) / 2;
  const perRad = (w.hand * w.lead) / TAU;
  const yMax = Math.sqrt(Math.max(0, cut ** 2 - t ** 2));
  const cosLimit = (a - yMax) / r;
  if (cosLimit >= 1) return null;
  const limit = Math.acos(cosLimit);
  const edge = side => b => {
    const y = a - r * Math.cos(b);
    // the thread centre moves with the azimuth of the point around the worm axis
    const centre = perRad * Math.atan2(t, y);
    return (
      side * (b - (r * Math.sin(b) - centre) / r2) +
      (threadHalf(w, Math.min(w.tipRadius, Math.hypot(y, t)), side) + w.backlash) / r2
    );
  };
  return [-maximize(edge(-1), -limit, limit, 60), maximize(edge(1), -limit, limit, 60)];
}

/**
 * Worm wheel as a mesh: teeth on a solid disc, axis z, width from z = 0. The gap between two teeth is centred on angle
 * 0 at half height, where the worm sits on the +x side.
 */
export function wormWheelMesh({ worm: w, z, width, slices = 18, steps = 10 }) {
  const r2 = (w.m * z) / 2;
  const a = w.r + r2;
  const outer = r2 + (w.addendum + 0.6) * w.m; // the throat follows the worm, up to this radius
  const rings = [];
  for (let i = 0; i <= slices; i++) {
    const t = width * (i / slices - 0.5);
    const throat = Math.min(outer, a - Math.sqrt(Math.max(0, (w.root + 0.25 * w.m) ** 2 - t ** 2)));
    const root = a - Math.sqrt(Math.max(0, (w.tipRadius + 0.25 * w.m) ** 2 - t ** 2));
    if (throat - root < 0.3 * w.m) throw new Error('Çark vidaya göre çok geniş. Çarkı daralt ya da vida çapını büyüt');
    const right = [];
    const left = [];
    for (let j = 0; j <= steps; j++) {
      const r = root + ((throat - root) * j) / steps;
      const gap = wormGap(w, z, a, t, r) || [0, 0];
      if (gap[1] - gap[0] > TAU / z - (0.05 * w.m) / r)
        throw new Error('Çarkın diş ucu sivri kalıyor. Diş sayısını artır, vida çapını büyüt ya da çarkı daralt');
      right.push([r, gap[1]]);
      left.push([r, gap[0] + TAU / z]);
    }
    // one tooth: up the right edge of gap 0, down the left edge of gap 1
    rings.push({ z: t + width / 2, tooth: [right, left] });
  }
  return toothedDisc(rings, z);
}

/** rings: slices from bottom to top, each with one tooth given as two matched flanks [[r, angle], …] from root to tip */
function toothedDisc(rings, z) {
  const verts = [];
  const tris = [];
  const m = rings[0].tooth[0].length;
  const perTooth = 2 * m;
  const perRing = perTooth * z;
  for (const ring of rings) {
    const loop = [...ring.tooth[0], ...[...ring.tooth[1]].reverse()];
    for (let i = 0; i < z; i++)
      for (const [r, a] of loop) verts.push(r * Math.cos(a + (i * TAU) / z), r * Math.sin(a + (i * TAU) / z), ring.z);
  }
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < perRing; i++) {
      const p = k * perRing + i;
      const q = k * perRing + ((i + 1) % perRing);
      tris.push(p, q, q + perRing, p, q + perRing, p + perRing);
    }
  }
  for (const top of [false, true]) {
    const start = top ? (rings.length - 1) * perRing : 0;
    const centre = verts.length / 3;
    verts.push(0, 0, rings[top ? rings.length - 1 : 0].z);
    const face = (x, y, w) => (top ? tris.push(x, y, w) : tris.push(x, w, y));
    for (let i = 0; i < z; i++) {
      const s = start + i * perTooth;
      for (let j = 0; j < m - 1; j++) {
        // strip between the two flanks
        const right = s + j;
        const left = s + perTooth - 1 - j;
        face(right, right + 1, left - 1);
        face(right, left - 1, left);
      }
      const next = start + ((i + 1) % z) * perTooth;
      face(centre, s, s + perTooth - 1);
      face(centre, s + perTooth - 1, next);
    }
  }
  return { verts, tris };
}

// --- crown gear (face gear), cut by a spur pinion whose axis points at the crown's axis

/** Half angle of the crown gap at radius R and height h above the pitch plane */
function crownGapHalf(pinion, z, R, h) {
  const v = pitchRadius(pinion) - h; // below the pinion axis
  const outer = tipRadius(pinion);
  const cut = outer + TOOL_REACH * pinion.m;
  const play = (pinion.backlash || 0) / pitchRadius(pinion);
  if (v >= cut) return 0;
  const limit = Math.asin(Math.min(1, Math.sqrt(cut ** 2 - v ** 2) / R));
  return maximize(
    b => {
      const y = R * Math.sin(b);
      return b - ((Math.atan2(y, v) - toothHalf(pinion, Math.min(outer, Math.hypot(y, v))) - play) * pinion.z) / z;
    },
    -limit,
    limit,
    80,
  );
}

/** Crown gear teeth on a flat ring. z = 0 is the bottom of the ring, teeth stand up from z = base. A tooth is centred on angle 0 */
export function crownMesh({ pinion, z, inner, outer, base, slices = 14, steps = 10 }) {
  const { m } = pinion;
  const verts = [];
  const tris = [];
  const ringSize = z * 2 * (steps + 1);
  const perTooth = 2 * (steps + 1);
  const total = slices + 1;
  for (let k = 0; k <= slices; k++) {
    const R = inner + ((outer - inner) * k) / slices;
    const half = [];
    for (let j = 0; j <= steps; j++) {
      const h = -1.25 * m + (2.25 * m * j) / steps;
      const w = Math.PI / z - crownGapHalf(pinion, z, R, h);
      if (w * R < 0.08 * m)
        throw new Error(
          k > slices / 2
            ? 'Diş dışta sivri kalıyor. Diş genişliğini azalt'
            : 'Diş içte inceliyor. Diş genişliğini azalt ya da diş sayısını artır',
        );
      half.push([h + 1.25 * m + base, w]);
    }
    const loop = [...half.map(([y, w]) => [y, -w]), ...[...half].reverse().map(([y, w]) => [y, w])];
    for (let i = 0; i < z; i++)
      for (const [y, w] of loop) verts.push(R * Math.cos((i * TAU) / z + w), R * Math.sin((i * TAU) / z + w), y);
  }
  const bottom = verts.length / 3;
  // bottom ring: two points per tooth, under the root points
  for (let k = 0; k <= slices; k += slices) {
    for (let i = 0; i < z; i++)
      for (const c of [0, perTooth - 1]) {
        const v = (k * ringSize + i * perTooth + c) * 3;
        verts.push(verts[v], verts[v + 1], 0);
      }
  }
  for (let k = 0; k < total - 1; k++) {
    for (let i = 0; i < ringSize; i++) {
      const p = k * ringSize + i;
      const q = k * ringSize + ((i + 1) % ringSize);
      tris.push(p, p + ringSize, q + ringSize, p, q + ringSize, q);
    }
  }
  const under = 2 * z;
  for (const out of [false, true]) {
    const start = out ? slices * ringSize : 0;
    const low = bottom + (out ? under : 0);
    const face = (x, y, w) => (out ? tris.push(x, y, w) : tris.push(x, w, y));
    for (let i = 0; i < z; i++) {
      const s = start + i * perTooth;
      const next = start + ((i + 1) % z) * perTooth;
      const l = low + 2 * i;
      const lNext = low + 2 * ((i + 1) % z);
      for (let j = 0; j < steps; j++) {
        const a = s + j;
        const b = s + perTooth - 1 - j;
        face(a, b, b - 1);
        face(a, b - 1, a + 1);
      }
      face(l, l + 1, s + perTooth - 1);
      face(l, s + perTooth - 1, s);
      face(l + 1, lNext, next);
      face(l + 1, next, s + perTooth - 1);
    }
  }
  for (let i = 0; i < under; i++) {
    const j = (i + 1) % under;
    tris.push(bottom + i, bottom + j, bottom + under + j, bottom + i, bottom + under + j, bottom + under + i);
  }
  return { verts, tris };
}

/** Usable tooth zone of a crown gear: { inner, outer } radii between undercut inside and pointed teeth outside */
export function crownRange(pinion, z) {
  const { m } = pinion;
  const wide = (R, h) => (Math.PI / z - crownGapHalf(pinion, z, R, h)) * R;
  const middle = (m * z) / 2;
  let inner = middle;
  let outer = middle;
  // undercut shows as a tooth that gets thinner towards its root
  const sound = R => wide(R, m) > 0.1 * m && wide(R, -0.9 * m) > wide(R, -0.3 * m);
  while (inner - 0.1 * m > middle * 0.6 && sound(inner - 0.1 * m)) inner -= 0.1 * m;
  while (outer + 0.1 * m < middle * 1.5 && wide(outer + 0.1 * m, m) > 0.1 * m) outer += 0.1 * m;
  return { inner, outer };
}
