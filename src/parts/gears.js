// Gear parts: bevel, worm, worm wheel, crown, sector, ratchet, Geneva and cycloidal drive.
// "gear(p)" describes the teeth for the pair checks (src/gears/pair.js), "yap" builds the solid.
import { f, positive, gearProfile } from './primitives.js';
import { RAD, TAU } from '../gears/involute.js';
import { bevelSpec, bevelOutline } from '../gears/bevel.js';
import { wormSpec, wormOutline, wormWheelMesh, crownMesh, crownRange } from '../gears/envelope.js';
import { hubFields, boreFields, webFields, finishHub, boreReach } from '../gears/hub.js';
import * as mech from '../gears/mechanism.js';
import { circleSection, polygonSection, extrudeAt, cylinderAt, union, subtract, subtract2, union2 } from './helpers.js';

const GROUP = 'Mekanik';
const show = v => String(Math.round(v * 100) / 100).replace('.', ',');
const need = (bad, message) => {
  if (bad) throw new Error(message);
};
function teeth(v, min, max, label = 'Diş sayısı') {
  const n = Math.round(v);
  need(!(n >= min && n <= max), `${label} ${min} ile ${max} arasında olmalı`);
  return n;
}
const solid = (k, { verts, tris }) => {
  const mesh = new k.Mesh({ numProp: 3, vertProperties: Float32Array.from(verts), triVerts: Uint32Array.from(tris) });
  return k.trash(new k.M(mesh));
};
const hull = (k, list) => k.trash(k.C.hull(list));
const backlash = f('Diş boşluğu', 0.15, { min: 0 });
const HANDS = [
  ['right', 'Sağ'],
  ['left', 'Sol'],
];
const FLANKS = [
  ['print', 'Desteksiz basılan'],
  ['standard', 'Standart 20°'],
];

const bevelOf = p =>
  bevelSpec({
    z: Math.round(p.z),
    mate: Math.round(p.mate),
    m: p.module,
    alphaDeg: 20,
    shaftDeg: p.shaftAngle,
    backlash: p.backlash,
  });
const wormOf = p =>
  wormSpec({
    m: p.module,
    starts: Math.round(p.starts),
    d: p.d,
    hand: p.hand === 'left' ? -1 : 1,
    printable: p.flank !== 'standard',
    backlash: p.backlash,
  });
const crownPinion = p => ({
  kind: 'external',
  z: Math.round(p.pinion),
  m: p.module,
  alphaDeg: 20,
  backlash: p.backlash,
});

function checkWorm(p) {
  positive(p.module, 'Modül');
  positive(p.d, 'Vida çapı');
  teeth(p.starts, 1, 6, 'Ağız sayısı');
  const w = wormOf(p);
  need(w.root < 1.5, 'Vida çapı bu modül için küçük');
  need(w.leadAngle > 40 * RAD, 'Vida adımı çapına göre dik. Vida çapını büyüt');
  return w;
}

const genevaFields = {
  n: f('Durak sayısı', 6, { whole: true }),
  a: f('Eksen aralığı', 40),
  h: f('Kalınlık', 5),
  pin: f('Pim çapı', 4),
  shaft: f('Mil deliği', 5, { min: 0 }),
  gap: f('Boşluk', 0.25, { min: 0 }),
  ...boreFields,
};
const GENEVA_PLATE = 3;

function genevaOf(p) {
  positive(p.a, 'Eksen aralığı');
  positive(p.h, 'Kalınlık');
  positive(p.pin, 'Pim çapı');
  const n = teeth(p.n, 4, 12, 'Durak sayısı');
  const s = mech.genevaShape({ n, a: p.a, d: p.pin, clearance: p.gap });
  need(s.slotBottom < boreReach(p) + 1.5 || s.lock < boreReach(p) + 1.5, 'Eksen aralığı pime ve mile göre az');
  need(
    2 * s.slotBottom * Math.sin(Math.PI / n) - p.pin - 2 * p.gap < 0.8,
    'Pim yuvaları birbirine giriyor. Pimi küçült ya da eksen aralığını artır',
  );
  return { ...s, n };
}

const cycloidFields = {
  pins: f('Gövde pimi sayısı', 12, { whole: true }),
  radius: f('Pim çemberi yarıçapı', 30),
  pinD: f('Gövde pimi çapı', 6),
  ecc: f('Eksantriklik', 1.5),
  h: f('Disk kalınlığı', 8),
  camD: f('Kam çapı', 13),
  shaft: f('Giriş mili', 5, { min: 0 }),
  holes: f('Çıkış pimi sayısı', 6, { whole: true }),
  holeD: f('Çıkış pimi çapı', 5),
  gap: f('Boşluk', 0.2, { min: 0 }),
};
const CYCLOID_FLOOR = 3;

function cycloidOf(p) {
  for (const [key, label] of [
    ['radius', 'Pim çemberi yarıçapı'],
    ['pinD', 'Gövde pimi çapı'],
    ['ecc', 'Eksantriklik'],
    ['h', 'Disk kalınlığı'],
    ['camD', 'Kam çapı'],
    ['holeD', 'Çıkış pimi çapı'],
  ])
    positive(p[key], label);
  const q = {
    ...p,
    pins: teeth(p.pins, 5, 40, 'Gövde pimi sayısı'),
    holes: teeth(p.holes, 3, 12, 'Çıkış pimi sayısı'),
    clearance: p.gap,
  };
  need(q.ecc * q.pins > q.radius * 0.85, `Eksantriklik en çok ${show((q.radius * 0.85) / q.pins)} mm olabilir`);
  need(
    q.pinD > ((TAU * q.radius) / q.pins) * 0.7,
    'Gövde pimleri birbirine çok yakın. Pim çapını ya da sayısını azalt',
  );
  const s = mech.cycloidShape(q);
  need(s.cavity > q.radius + q.pinD * 0.4, 'Gövde pimleri ince kalıyor. Pim çapını büyüt ya da eksantrikliği azalt');
  need(q.camD / 2 < q.ecc + q.shaft / 2 + 1.2, 'Kam çapı mile ve eksantrikliğe göre küçük');
  const room = Math.min(s.holeCircle - q.camD / 2 - q.gap, s.discMin - s.holeCircle);
  need(room < s.holeInDisc / 2 + 1, 'Çıkış pimleri diske sığmıyor. Pim çapını ya da kam çapını küçült');
  need(
    2 * s.holeCircle * Math.sin(Math.PI / q.holes) < s.holeInDisc + 1,
    'Çıkış pimleri birbirine çok yakın. Sayısını azalt',
  );
  // A rounded pin can only follow the lobe when the lobe is less curved than the pin
  const outline = mech.cycloidOutline(q);
  need(selfCrossing(outline), 'Disk dişi sivri kalıyor. Gövde pimini küçült ya da eksantrikliği azalt');
  return { ...q, ...s, outline };
}

/** A cycloid that is cut under itself runs backwards for a moment */
function selfCrossing(points) {
  for (let i = 0; i < points.length; i++) {
    const [a, b] = points[i];
    const [c, d] = points[(i + 1) % points.length];
    if (a * d - b * c <= 0) return true;
  }
  return false;
}

const around = (n, r, make, start = 0) =>
  Array.from({ length: n }, (_, i) => make(r * Math.cos(start + (i / n) * TAU), r * Math.sin(start + (i / n) * TAU)));

export default {
  bevelGear: {
    name: 'Konik dişli',
    group: GROUP,
    search: 'bevel açılı 90 derece köşe dişlisi mitre',
    fields: {
      module: f('Modül', 2),
      z: f('Diş sayısı', 20, { whole: true }),
      mate: f('Eş diş sayısı', 20, { whole: true }),
      w: f('Diş genişliği', 9),
      shaftAngle: f('Miller arası açı', 90),
      shaft: f('Mil deliği', 5, { min: 0 }),
      backlash: backlash,
      ...hubFields,
    },
    gear: p => {
      const s = bevelOf(p);
      return {
        type: 'bevel',
        z: s.z,
        mate: s.mate,
        m: s.m,
        shaftDeg: s.shaftDeg,
        delta: s.delta,
        cone: s.cone,
        backlash: p.backlash,
        face: p.w,
        apex: s.cone * Math.cos(s.delta),
        width: p.w * Math.cos(s.delta),
      };
    },
    make(k, p) {
      positive(p.module, 'Modül');
      positive(p.w, 'Diş genişliği');
      teeth(p.z, 8, 120);
      teeth(p.mate, 8, 120, 'Eş diş sayısı');
      need(!(p.shaftAngle >= 30 && p.shaftAngle <= 150), 'Miller arası açı 30 ile 150 derece arasında olmalı');
      const s = bevelOf(p);
      need(
        s.tipAngle > 86 * RAD || bevelSpec({ ...s, z: s.mate, mate: s.z }).tipAngle > 86 * RAD,
        'Bu açıda dişli koni olmaktan çıkıyor. Miller arası açıyı küçült',
      );
      need(p.w > s.cone / 2, `Diş genişliği en çok ${show(s.cone / 2)} mm olabilir`);
      const apex = s.cone * Math.cos(s.delta);
      const scale = 1 - p.w / s.cone;
      const height = apex * (1 - scale);
      const body = k.trash(
        k.M.extrude(
          polygonSection(
            k,
            bevelOutline(s).map(([x, y]) => [x * apex, y * apex]),
          ),
          height,
          0,
          0,
          [scale, scale],
        ),
      );
      return finishHub(k, body, p, {
        height,
        rim: apex * scale * Math.tan(s.root),
        hubLimit: z => (apex - z) * Math.tan(s.root),
      });
    },
  },

  worm: {
    name: 'Sonsuz vida',
    group: GROUP,
    search: 'worm salyangoz vida redüktör kilitli',
    len: [0, 0, 'L'],
    fields: {
      module: f('Modül', 1.5),
      starts: f('Ağız sayısı', 1, { whole: true }),
      d: f('Vida çapı', 18),
      L: f('Uzunluk', 36),
      hand: f('Yön', 'right', { options: HANDS }),
      flank: f('Diş yanağı', 'print', { options: FLANKS }),
      shaft: f('Mil deliği', 5, { min: 0 }),
      backlash: backlash,
      ...boreFields,
    },
    gear: p => {
      const w = wormOf(p);
      return {
        type: 'worm',
        z: w.z,
        m: w.m,
        r: w.r,
        hand: w.hand,
        printable: w.printable,
        tipRadius: w.tipRadius,
        leadDeg: w.leadAngle / RAD,
        backlash: p.backlash,
        width: p.L,
      };
    },
    make(k, p) {
      const w = checkWorm(p);
      positive(p.L, 'Uzunluk');
      need(p.L / w.lead > 60, 'Vida bu adım için çok uzun');
      need(boreReach(p) + 1 > w.root, 'Mil deliği vidaya göre büyük');
      const turns = p.L / w.lead;
      const body = k.trash(
        k.M.extrude(polygonSection(k, wormOutline(w)), p.L, Math.ceil(turns * 36), w.hand * turns * 360),
      );
      return finishHub(k, body, { ...p, hubH: 0 }, { height: p.L, rim: w.root });
    },
  },

  wormWheel: {
    name: 'Sonsuz vida çarkı',
    group: GROUP,
    search: 'worm wheel sonsuz dişli çark redüktör',
    fields: {
      module: f('Modül', 1.5),
      z: f('Diş sayısı', 30, { whole: true }),
      h: f('Kalınlık', 10),
      starts: f('Vidanın ağız sayısı', 1, { whole: true }),
      d: f('Vida çapı', 18),
      hand: f('Yön', 'right', { options: HANDS }),
      flank: f('Diş yanağı', 'print', { options: FLANKS }),
      shaft: f('Mil deliği', 5, { min: 0 }),
      backlash: backlash,
      ...hubFields,
      ...webFields,
    },
    gear: p => {
      const w = wormOf(p);
      const z = Math.round(p.z);
      return {
        type: 'wormWheel',
        z,
        m: w.m,
        r: (w.m * z) / 2,
        hand: w.hand,
        starts: w.z,
        wormR: w.r,
        printable: w.printable,
        backlash: p.backlash,
        width: p.h,
      };
    },
    make(k, p) {
      const w = checkWorm(p);
      const z = teeth(p.z, 12, 200);
      positive(p.h, 'Kalınlık');
      need(
        p.h > 1.35 * w.root,
        `Çark en çok ${show(1.35 * w.root)} mm kalın olabilir. Daha kalını için vida çapını büyüt`,
      );
      const body = solid(k, wormWheelMesh({ worm: w, z, width: p.h }));
      return finishHub(k, body, p, { height: p.h, rim: (w.m * z) / 2 - (w.addendum + 0.25) * w.m });
    },
  },

  crownGear: {
    name: 'Taç dişli',
    group: GROUP,
    search: 'crown face gear dik açılı düz dişli',
    fields: {
      module: f('Modül', 1.5),
      z: f('Diş sayısı', 40, { whole: true }),
      pinion: f('Eş dişlinin diş sayısı', 14, { whole: true }),
      w: f('Diş genişliği', 5),
      base: f('Taban', 3),
      shaft: f('Mil deliği', 5, { min: 0 }),
      backlash: backlash,
      ...boreFields,
    },
    gear: p => ({
      type: 'crown',
      z: Math.round(p.z),
      m: p.module,
      r: (p.module * Math.round(p.z)) / 2,
      pinion: Math.round(p.pinion),
      backlash: p.backlash,
      pitchZ: p.base + 1.25 * p.module,
      ...crownFace(p),
      width: p.base + 2.25 * p.module,
    }),
    make(k, p) {
      positive(p.module, 'Modül');
      positive(p.w, 'Diş genişliği');
      positive(p.base, 'Taban');
      const z = teeth(p.z, 16, 160);
      const n = teeth(p.pinion, 8, 80, 'Eş dişlinin diş sayısı');
      need(z < n * 1.5, `Taç dişlide en az ${Math.ceil(n * 1.5)} diş olmalı`);
      const { inner, outer, most } = crownFace(p);
      need(outer > most + 0.01, `Diş genişliği en çok ${show(Math.floor((most - inner) * 10) / 10)} mm olabilir`);
      need(boreReach(p) + 1 > inner, 'Mil deliği dişliye göre büyük');
      const ring = solid(k, crownMesh({ pinion: crownPinion(p), z, inner, outer, base: p.base }));
      const plate = cylinderAt(k, inner + 0.05, p.base);
      return finishHub(k, union(k, [ring, plate]), { ...p, hubH: 0 }, { height: p.base, rim: inner });
    },
  },

  sectorGear: {
    name: 'Sektör dişli',
    group: GROUP,
    search: 'sector dilim yarım dişli servo salınım',
    len: [0, 0, 'h'],
    fields: {
      module: f('Modül', 1.5),
      z: f('Tam çember diş sayısı', 40, { whole: true }),
      count: f('Diş sayısı', 11, { whole: true }),
      h: f('Kalınlık', 8),
      shaft: f('Mil deliği', 5, { min: 0 }),
      hubD: f('Göbek çapı', 16),
      helixAngle: f('Helis açısı', 0),
      backlash: backlash,
      ...boreFields,
    },
    gear: p => ({
      type: 'outer',
      kind: 'external',
      z: Math.round(p.z),
      m: p.module,
      alphaDeg: 20,
      shift: 0,
      backlash: p.backlash,
      width: p.h,
      helixDeg: p.helixAngle,
      arc: Math.round(p.count),
      arcMiddle: Math.round(p.count) % 2 ? 0 : Math.PI / Math.round(p.z),
    }),
    make(k, p) {
      positive(p.module, 'Modül');
      positive(p.h, 'Kalınlık');
      const z = teeth(p.z, 12, 200, 'Tam çember diş sayısı');
      const n = teeth(p.count, 3, 200);
      need(n > z * 0.6, `Diş sayısı en çok ${Math.floor(z * 0.6)} olabilir. Daha fazlası için düz dişli kullan`);
      need(p.hubD / 2 < boreReach(p) + 1.2, 'Göbek çapı mile göre küçük');
      const rp = (p.module * z) / 2;
      need(p.hubD / 2 > rp - 1.25 * p.module, 'Göbek dişlere taşıyor. Göbeği küçült');
      const outer = rp + 3 * p.module;
      const half = (n / z) * Math.PI;
      const steps = Math.max(4, Math.ceil(half / 0.2));
      // The first tooth centre lies on +X when the count is odd
      const middle = n % 2 ? 0 : Math.PI / z;
      const wedge = [
        [0, 0],
        ...Array.from({ length: 2 * steps + 1 }, (_, i) => {
          const a = middle - half + (half * i) / steps;
          return [
            (outer / Math.cos(half / steps / 2)) * Math.cos(a),
            (outer / Math.cos(half / steps / 2)) * Math.sin(a),
          ];
        }),
      ];
      const full = polygonSection(k, gearProfile(p.module, z, 20, p.backlash));
      const section = union2(k, [k.trash(full.intersect(polygonSection(k, wedge))), circleSection(k, p.hubD / 2)]);
      const twist = (p.h * Math.tan(p.helixAngle * RAD)) / rp / RAD;
      const body = k.trash(k.M.extrude(section, p.h, Math.ceil(Math.abs(twist) / 3), twist));
      return finishHub(k, body, { ...p, hubH: 0 }, { height: p.h, rim: p.hubD / 2 });
    },
  },

  ratchetWheel: {
    name: 'Cırcır çarkı',
    group: GROUP,
    search: 'ratchet tek yön kilit',
    len: [0, 0, 'h'],
    fields: {
      d: f('Çap', 40),
      n: f('Diş sayısı', 16, { whole: true }),
      h: f('Kalınlık', 6),
      shaft: f('Mil deliği', 8, { min: 0 }),
      ...hubFields,
      ...webFields,
    },
    gear: p => ({ type: 'ratchet', teeth: Math.round(p.n), d: p.d, width: p.h }),
    make(k, p) {
      positive(p.d, 'Çap');
      positive(p.h, 'Kalınlık');
      const n = teeth(p.n, 6, 60);
      const body = extrudeAt(k, polygonSection(k, mech.ratchetOutline({ d: p.d, n })), p.h);
      return finishHub(k, body, p, { height: p.h, rim: mech.ratchetShape({ d: p.d, n }).inner });
    },
  },

  pawl: {
    name: 'Cırcır tırnağı',
    group: GROUP,
    search: 'pawl ratchet mandal tırnak tek yön',
    len: [0, 0, 'h'],
    fields: {
      d: f('Çarkın çapı', 40),
      n: f('Çarkın diş sayısı', 16, { whole: true }),
      h: f('Kalınlık', 6),
      eye: f('Göz yarıçapı', 5),
      shaft: f('Pim deliği', 4, { min: 0 }),
    },
    gear: p => ({ type: 'pawl', teeth: Math.round(p.n), d: p.d, eye: p.eye, width: p.h }),
    make(k, p) {
      positive(p.d, 'Çarkın çapı');
      positive(p.h, 'Kalınlık');
      need(p.eye < p.shaft / 2 + 1.5, 'Göz yarıçapı pime göre küçük');
      const n = teeth(p.n, 6, 60, 'Çarkın diş sayısı');
      need(p.eye > p.d * 0.3, 'Göz yarıçapı çarka göre büyük');
      const { outline } = mech.pawlShape({ d: p.d, n, eye: p.eye });
      const body = extrudeAt(k, union2(k, [polygonSection(k, outline), circleSection(k, p.eye)]), p.h);
      return p.shaft > 0 ? subtract(k, body, cylinderAt(k, p.shaft / 2 + 0.1, p.h + 2, 0, 0, -1)) : body;
    },
  },

  genevaDriver: {
    name: 'Cenevre sürücüsü',
    group: GROUP,
    search: 'geneva driver pim kilit malta',
    fields: genevaFields,
    gear: p => ({
      type: 'genevaDriver',
      slots: Math.round(p.n),
      reach: p.a,
      pin: p.pin,
      plate: GENEVA_PLATE,
      from: GENEVA_PLATE,
      width: GENEVA_PLATE + p.h + 0.3,
    }),
    make(k, p) {
      const s = genevaOf(p);
      const lock = subtract2(k, circleSection(k, s.lock), [circleSection(k, s.wheel + 0.4, p.a, 0)]);
      const body = union(k, [
        cylinderAt(k, s.crank + p.pin / 2 + 2, GENEVA_PLATE),
        extrudeAt(k, lock, p.h + 0.3 + 0.01, 0, 0, GENEVA_PLATE - 0.01),
        cylinderAt(k, p.pin / 2, p.h + 0.3 + 0.01, s.crank, 0, GENEVA_PLATE - 0.01),
      ]);
      return finishHub(k, body, { ...p, hubH: 0 }, { height: GENEVA_PLATE + p.h + 0.3, rim: s.lock });
    },
  },

  genevaWheel: {
    name: 'Cenevre çarkı',
    group: GROUP,
    search: 'geneva malta haçı adımlı dönüş',
    len: [0, 0, 'h'],
    fields: genevaFields,
    gear: p => ({ type: 'genevaWheel', slots: Math.round(p.n), reach: p.a, pin: p.pin, width: p.h }),
    make(k, p) {
      const s = genevaOf(p);
      const r = p.pin / 2 + p.gap;
      const slots = around(s.n, 1, (x, y) =>
        hull(k, [
          circleSection(k, r, x * (s.slotBottom + r), y * (s.slotBottom + r), 24),
          circleSection(k, r, x * (s.wheel + p.pin), y * (s.wheel + p.pin), 24),
        ]),
      );
      const locks = around(s.n, p.a, (x, y) => circleSection(k, s.lock + p.gap, x, y), Math.PI / s.n);
      const body = extrudeAt(k, subtract2(k, circleSection(k, s.wheel), [...slots, ...locks]), p.h);
      return finishHub(k, body, { ...p, hubH: 0 }, { height: p.h, rim: s.slotBottom });
    },
  },

  cycloidHousing: {
    name: 'Sikloid gövdesi',
    group: GROUP,
    search: 'cycloidal drive redüktör gövde pim',
    fields: cycloidFields,
    gear: p => ({ type: 'cycloidHousing', ...cycloidKey(p), floor: CYCLOID_FLOOR, width: CYCLOID_FLOOR + p.h + 0.3 }),
    make(k, p) {
      const s = cycloidOf(p);
      const h = CYCLOID_FLOOR + p.h + 0.3;
      const wall = extrudeAt(
        k,
        subtract2(k, circleSection(k, s.radius + s.pinD / 2 + 2.4), circleSection(k, s.cavity)),
        h,
      );
      const pins = around(s.pins, s.radius, (x, y) => cylinderAt(k, s.pinD / 2, h, x, y));
      const floor = cylinderAt(k, s.radius + s.pinD / 2, CYCLOID_FLOOR);
      return subtract(
        k,
        union(k, [wall, floor, ...pins]),
        cylinderAt(k, p.shaft / 2 + 1.5, CYCLOID_FLOOR + 2, 0, 0, -1),
      );
    },
  },

  cycloidDisc: {
    name: 'Sikloid diski',
    group: GROUP,
    search: 'cycloidal drive redüktör disk',
    len: [0, 0, 'h'],
    fields: cycloidFields,
    gear: p => ({ type: 'cycloidDisc', ...cycloidKey(p), width: p.h }),
    make(k, p) {
      const s = cycloidOf(p);
      const holes = around(s.holes, s.holeCircle, (x, y) => circleSection(k, s.holeInDisc / 2, x, y));
      return extrudeAt(
        k,
        subtract2(k, polygonSection(k, s.outline), [circleSection(k, s.camD / 2 + p.gap), ...holes]),
        p.h,
      );
    },
  },

  cycloidCam: {
    name: 'Sikloid kamı',
    group: GROUP,
    search: 'cycloidal eksantrik kam giriş',
    len: [0, 0, 'h'],
    fields: { ...cycloidFields, ...boreFields },
    gear: p => ({ type: 'cycloidCam', ...cycloidKey(p), width: p.h }),
    make(k, p) {
      const s = cycloidOf(p);
      return finishHub(
        k,
        cylinderAt(k, s.camD / 2, p.h, s.ecc, 0),
        { ...p, hubH: 0 },
        { height: p.h, rim: s.camD / 2 - s.ecc },
      );
    },
  },

  cycloidOutput: {
    name: 'Sikloid çıkışı',
    group: GROUP,
    search: 'cycloidal çıkış pimleri tabla',
    fields: { ...cycloidFields, bore: f('Çıkış mili deliği', 8, { min: 0 }) },
    gear: p => ({ type: 'cycloidOutput', ...cycloidKey(p), plate: 4, width: 4 + p.h }),
    make(k, p) {
      const s = cycloidOf(p);
      const reach = s.holeCircle + s.holeD / 2 + 2;
      need(p.bore / 2 + 1 > s.holeCircle - s.holeD / 2, 'Çıkış mili deliği pimlere göre büyük');
      const body = union(k, [
        cylinderAt(k, reach, 4),
        ...around(s.holes, s.holeCircle, (x, y) => cylinderAt(k, s.holeD / 2, p.h + 0.01, x, y, 3.99)),
      ]);
      return p.bore > 0 ? subtract(k, body, cylinderAt(k, p.bore / 2 + 0.1, 6, 0, 0, -1)) : body;
    },
  },
};

const cycloidKey = p => ({
  pins: Math.round(p.pins),
  radius: p.radius,
  pinD: p.pinD,
  ecc: p.ecc,
  holes: Math.round(p.holes),
  holeD: p.holeD,
  camD: p.camD,
});

/** Inner and outer tooth radius of the crown gear and the largest outer radius its teeth allow */
function crownFace(p) {
  const range = crownRange(crownPinion(p), Math.round(p.z));
  return { inner: range.inner, outer: range.inner + p.w, most: range.outer };
}
