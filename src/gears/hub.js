// Shaft hole, hub, set screw and lightening options shared by all gears. Every default means "nothing extra",
// so a gear without these options is built exactly as before. Uses only the kernel handed in by the part.
const field = (label, value, extra = {}) => ({ e: label, v: value, ...extra });

const BORE_TYPES = [
  ['round', 'Yuvarlak'],
  ['d', 'D mil'],
  ['key', 'Kama yuvalı'],
];
const SCREWS = [
  ['none', 'Yok'],
  ['3', 'M3'],
  ['4', 'M4'],
  ['5', 'M5'],
  ['6', 'M6'],
];
const WEBS = [
  ['full', 'Dolu'],
  ['holes', 'Delikli'],
  ['spokes', 'Kollu'],
];

// DIN 6885: shaft up to, key width, depth of the slot in the hub
const KEYWAYS = [
  [8, 2, 1],
  [10, 3, 1.4],
  [12, 4, 1.8],
  [17, 5, 2.3],
  [22, 6, 2.8],
  [30, 8, 3.3],
  [38, 10, 3.3],
  [44, 12, 3.3],
  [50, 14, 3.8],
];

export const boreFields = {
  boreType: field('Mil deliği biçimi', 'round', { options: BORE_TYPES }),
  flat: field('D düzlüğü derinliği', 0.5, { showIf: ['boreType', 'd'] }),
};

export const hubFields = {
  ...boreFields,
  hubH: field('Göbek yüksekliği', 0, { min: 0 }),
  hubD: field('Göbek çapı', 16, { showIf: ['hubH', '!0'] }),
  screw: field('Tespit vidası', 'none', { options: SCREWS, showIf: ['hubH', '!0'] }),
};

export const webFields = {
  web: field('Gövde', 'full', { options: WEBS }),
  webCount: field('Kol ya da delik sayısı', 5, { whole: true, showIf: ['web', '!full'] }),
};

const segments = r => Math.max(24, Math.min(128, Math.ceil((Math.PI * 2 * r) / 0.7 / 4) * 4));
const disc = (k, r) => k.trash(k.C.circle(r, segments(r)));
const box = (k, x, y, w, h) => k.trash(k.trash(k.C.square([w, h])).translate([x, y]));

export const hasHubOptions = p => p.boreType !== 'round' || p.hubH > 0 || p.web !== 'full';

/** How far the shaft hole reaches from the axis, key slot included */
export function boreReach(p, bore = p.shaft) {
  if (!(bore > 0)) return 0;
  return bore / 2 + (p.boreType === 'key' ? keyway(bore)[2] : 0);
}

function keyway(d) {
  const row = KEYWAYS.find(q => d <= q[0]);
  if (d < 6 || !row) throw new Error('Kama yuvası 6 ile 50 mm arasındaki millere açılır');
  return row;
}

/** Section of the shaft hole. The flat of a D shaft and the key slot are on the +X side */
export function boreSection(k, p, bore = p.shaft) {
  const r = bore / 2;
  const hole = disc(k, r);
  if (p.boreType === 'd') {
    if (!(p.flat > 0 && p.flat < r)) throw new Error('D düzlüğü derinliği mil yarıçapından küçük olmalı');
    return k.trash(hole.subtract(box(k, r - p.flat, -r - 1, r + 2, 2 * r + 2)));
  }
  if (p.boreType === 'key') {
    const [, width, depth] = keyway(bore);
    return k.trash(hole.add(box(k, 0, -width / 2, r + depth, width)));
  }
  return hole;
}

function webCut(k, p, inner, outer) {
  const n = Math.round(p.webCount);
  if (n < 3 || n > 12) throw new Error('Kol ya da delik sayısı 3 ile 12 arasında olmalı');
  if (outer - inner < 4) throw new Error('Göbek ile dişler arasında boşaltacak yer yok. Gövdeyi dolu yap');
  if (p.web === 'holes') {
    const mid = (inner + outer) / 2;
    const r = Math.min((outer - inner) / 2, mid * Math.sin(Math.PI / n) - 1.2);
    if (r < 1) throw new Error('Bu kadar delik sığmıyor. Delik sayısını azalt');
    return k.trash(
      k.C.union(
        Array.from({ length: n }, (_, i) => {
          const a = ((i + 0.5) / n) * Math.PI * 2;
          return k.trash(disc(k, r).translate([mid * Math.cos(a), mid * Math.sin(a)]));
        }),
      ),
    );
  }
  const width = Math.max(2.4, (outer - inner) * 0.28);
  const spokes = Array.from({ length: n }, (_, i) =>
    k.trash(box(k, 0, -width / 2, outer + 1, width).rotate((i / n) * 360)),
  );
  const ring = k.trash(disc(k, outer).subtract(disc(k, inner)));
  const pockets = k.trash(ring.subtract(k.trash(k.C.union(spokes))));
  const round = Math.min(1.5, (outer - inner) / 5);
  const shrunk = k.trash(pockets.offset(-round, 'Round', 2, 24));
  if (shrunk.isEmpty()) throw new Error('Bu kadar kol sığmıyor. Kol sayısını azalt');
  return k.trash(shrunk.offset(round, 'Round', 2, 24));
}

/**
 * Adds hub and cuts to a finished gear body that stands on z = 0.
 * height: body height, rim: radius up to which the body is solid under the teeth, hubLimit: largest hub radius at a height
 */
export function finishHub(k, body, p, { height, rim, bore = p.shaft, hubLimit = () => rim }) {
  let m = body;
  const reach = boreReach(p, bore);
  const hubH = p.hubH > 0 ? p.hubH : 0;
  const hubR = hubH ? p.hubD / 2 : 0;
  if (reach && reach + 0.8 > rim) throw new Error('Mil deliği dişliye göre büyük');
  if (hubH) {
    if (hubR < reach + 1.2) throw new Error('Göbek çapı mile göre küçük');
    if (hubR > hubLimit(height + hubH)) throw new Error('Göbek dişlere taşıyor. Göbeği küçült');
    const hub = k.trash(k.M.extrude(disc(k, hubR), height + hubH));
    m = k.trash(m.add(hub));
  }
  const cuts = [];
  if (bore > 0) cuts.push(boreSection(k, p, bore));
  if (p.web && p.web !== 'full') cuts.push(webCut(k, p, Math.max(hubR, reach + 2) + 0.4, rim - 1.6));
  if (cuts.length) {
    const cut = k.trash(k.M.extrude(k.trash(k.C.union(cuts)), height + hubH + 2));
    m = k.trash(m.subtract(k.trash(cut.translate([0, 0, -1]))));
  }
  if (hubH && p.screw !== 'none') {
    const r = p.screw * 0.42; // the screw cuts its own thread in plastic
    if (2 * r + 1.6 > hubH) throw new Error('Tespit vidası için göbek alçak. Göbeği yükselt');
    const hole = k.trash(k.trash(k.M.cylinder(hubR + 1, r, r, 24)).rotate([0, 90, 0]));
    m = k.trash(m.subtract(k.trash(hole.translate([0, 0, height + hubH / 2]))));
  }
  return m;
}
