// Mechanism sets: one definition gives the printable parts, the bought parts, where each one sits and how it moves.
// All printed parts of a set share the same fields, so equal values always fit together.
//
// spec = {
//   id, name, topic, note, search, fields,
//   plan(p)          derived sizes; throws a clear message when the values do not work
//   parts            { key: { name, color, build(k, d, p), soft } } printed parts
//   items(d, p)      every piece of the finished set, first one is the base:
//                    { part | type, p, name, body, at, from, driver, threads }
//   motion(d, p)     { pose(q) → { body: placement }, range, cycles } or null
//   flow(d, p)       pumped volume per driver turn in ml, optional
// }
// `at` is the place inside its body; the body itself is placed by pose(q). Without a body the piece stands still.
import { f } from './primitives.js';
import LAYOUTS from './mechanism-layouts.js';
import { IDENTITY, compose } from '../motion/transform.js';
import { quaternionToEuler } from '../core/tree.js';

export const SET_GROUP = 'Hazır takımlar';
export const PART_GROUP = 'Takım parçaları';
export const TOPICS = {
  fluid: 'Pompa, vana ve su',
  linkage: 'Mekanizma',
  robot: 'Robot ve otomasyon',
  workshop: 'Ev ve atölye',
};
export const COLORS = {
  base: '#4b86a6',
  main: '#c9a24b',
  second: '#7f9f5c',
  third: '#b5714f',
  light: '#9aabbb',
  dark: '#66737f',
  metal: '#a3abb5',
  soft: '#d9e2ea',
};

/** Number field with checked limits */
export const size = (label, value, min, max, extra = {}) => f(label, value, { min, max, ...extra });
export const count = (label, value, min, max) => size(label, value, min, max, { whole: true });
export const choice = (label, value, options) => f(label, value, { options: options });

export const fail = message => {
  throw new Error(message);
};

function checked(fields, input) {
  const p = {};
  for (const [key, field] of Object.entries(fields)) {
    let value = input?.[key] ?? field.v;
    if (field.options && /^\d+(\.\d+)?$/.test(String(value))) value = +value;
    if (field.whole) value = Math.round(value);
    if (field.max !== undefined && value > field.max + 1e-9)
      fail(`${field.e} en çok ${String(field.max).replace('.', ',')} olmalı`);
    if (field.min !== undefined && value < field.min - 1e-9)
      fail(`${field.e} en az ${String(field.min).replace('.', ',')} olmalı`);
    p[key] = value;
  }
  return p;
}

export const SETS = {};
export const SET_PARTS = {};

const capital = text => text[0].toUpperCase() + text.slice(1);
export const partType = (set, key) => set + capital(key);

export function defineSet(spec) {
  const cache = new Map();
  /** Sizes, pieces and motion for one group of field values */
  function resolve(input) {
    const p = checked(spec.fields, input);
    const key = JSON.stringify(p);
    if (cache.has(key)) return cache.get(key);
    const d = spec.plan(p);
    const result = { p, d, motionReady: false };
    if (cache.size > 12) cache.delete(cache.keys().next().value);
    cache.set(key, result);
    return result;
  }
  function motionOf(input) {
    const r = resolve(input);
    if (!r.motionReady) {
      r.motion = spec.motion ? spec.motion(r.d, r.p) : null;
      r.motionReady = true;
    }
    return r.motion;
  }
  /** Pieces with their type and their place relative to the base when the driver stands at zero */
  function seats(input) {
    const r = resolve(input);
    if (r.seats) return r.seats;
    const motion = motionOf(input);
    const start = motion ? motion.pose(0) : {};
    r.seats = spec.items(r.d, r.p).map(item => ({
      ...item,
      type: item.part ? partType(spec.id, item.part) : item.type,
      p: item.part ? r.p : item.p || {},
      own: item.at || IDENTITY,
      T: compose(item.body ? start[item.body] : IDENTITY, item.at || IDENTITY),
      from: item.from || [0, 0, 1],
    }));
    return r.seats;
  }
  const set = { ...spec, resolve, seats, motionOf };
  SETS[spec.id] = set;
  const root = spec.items(spec.plan(checked(spec.fields, {})), checked(spec.fields, {}))[0].part;
  for (const [key, part] of Object.entries(spec.parts)) {
    const type = partType(spec.id, key);
    SET_PARTS[type] = {
      name: `${spec.name}: ${part.name.toLocaleLowerCase('tr')}`,
      group: PART_GROUP,
      search: 'takım parçası',
      set: spec.id,
      fields: spec.fields,
      ...(part.soft ? { soft: true } : {}),
      ...(part.view ? { look: part.view } : {}),
      ...(key === root ? { seats, motionOf } : {}),
      ...(key === root && spec.flow
        ? {
            flowRate: {
              ml: input => {
                const r = resolve(input);
                return spec.flow(r.d, r.p);
              },
              type: partType(spec.id, spec.flowPart),
              her: true,
            },
          }
        : {}),
      make(k, input) {
        const r = resolve(input);
        return part.build(k, r.d, r.p);
      },
    };
  }
  return set;
}

/** Document nodes of a whole set, laid out on the table ready to print. They share one `kit` mark */
export function setNodes(id, newId, extra = {}) {
  const set = SETS[id];
  const kit = newId();
  const places = LAYOUTS[id] || [];
  return set.seats(extra).map((seat, i) => {
    const part = seat.part && set.parts[seat.part];
    return {
      id: newId(),
      type: seat.type,
      name: seat.name || part.name,
      position: [...(places[i] || [0, 0, 0])],
      rotation: [0, 0, 0],
      color: seat.color || part?.color || COLORS.metal,
      p: { ...(seat.part ? extra : seat.p) },
      ...(seat.part ? {} : { metal: true }),
      kit,
    };
  });
}

/** The same pieces standing at their places in the finished set */
export function assembledNodes(id, newId, extra = {}) {
  const seats = SETS[id].seats(extra);
  const round = v => Math.round(v * 1e4) / 1e4 || 0;
  return setNodes(id, newId, extra).map((node, i) => ({
    ...node,
    position: seats[i].T.t.map(round),
    rotation: quaternionToEuler(seats[i].T.q).map(round),
  }));
}

/** Gives copied sets their own mark, so that they can be resized apart from the original */
export function splitKits(nodes, newId) {
  const marks = new Map();
  for (const node of nodes) {
    if (!node.kit) continue;
    if (!marks.has(node.kit)) marks.set(node.kit, newId());
    node.kit = marks.get(node.kit);
  }
}

/** Counts equal pieces, so that the third M3 screw of the old set stays the third one of the new set */
function numbered(list, typeOf) {
  const counts = new Map();
  return new Map(
    list.map(item => {
      const type = typeOf(item);
      const n = counts.get(type) || 0;
      counts.set(type, n + 1);
      return [`${type}#${n}`, item];
    }),
  );
}

/**
 * Applies new sizes to a whole set in the document: printed parts, bought parts and their number.
 * Pieces the user deleted stay deleted. Returns { nodes, changed } or throws when the sizes do not work.
 */
export function resizeSet(nodes, kit, before, values, newId) {
  const members = nodes.filter(node => node.kit === kit);
  const id = members.map(node => SET_PARTS[node.type]?.set).find(Boolean);
  if (!id) return null;
  const present = numbered(members, node => node.type);
  const old = numbered(SETS[id].seats(before), seat => seat.type);
  const wanted = numbered(setNodes(id, newId, values), node => node.type);
  const next = [];
  for (const [key, node] of wanted) {
    const mine = present.get(key);
    if (mine) next.push({ ...mine, p: node.p, ...(mine.metal ? { name: node.name } : {}) });
    else if (!old.has(key)) next.push({ ...node, kit });
  }
  const kept = new Map(next.map(node => [node.id, node]));
  const ids = new Set(members.map(node => node.id));
  const rest = nodes.filter(node => !ids.has(node.id) || kept.has(node.id)).map(node => kept.get(node.id) || node);
  const added = next.filter(node => !ids.has(node.id));
  return { nodes: [...rest, ...added], changed: next };
}

let counter = 0;
/** Ready projects for the gallery */
export const setTemplates = () =>
  Object.values(SETS).map(set => ({
    name: set.name,
    note: set.note,
    set: set.id,
    topic: set.topic,
    search: set.search,
    build: () => setNodes(set.id, () => `m${++counter}`),
  }));
