// Shared checks for the mechanism sets: solids, assembly, collisions over the whole motion.
import Module from 'manifold-3d';
import { cekirdekKur } from '../src/cekirdek.js';
import { PARCALAR } from '../src/kitaplik/index.js';
import { SETS, setNodes } from '../src/kitaplik/mechanisms-core.js';
import { montajla, tasiDugum } from '../src/montaj.js';
import { parcaGirdi } from '../src/montajgirdi.js';
import { cisimler, carpanlar, coz, mekanizma, motorAcisi, turYollari } from '../src/hareket.js';
import { cikintilar } from '../src/cikinti.js';
import { qToAci } from '../src/agac.js';
import { threadAllowance } from '../src/assembly/seats.js';

const wasm = await Module();
wasm.setup();
export const kernel = cekirdekKur(wasm);
const settings = { parca: type => PARCALAR[type] };

export function nodesOf(id, values = {}) {
  let n = 0;
  return setNodes(id, () => `${id}${++n}`, values);
}

export const solidOf = node => kernel.tek(node, []).m;

const overhang = solid => cikintilar(kernel.ag(solid)).reduce((sum, c) => sum + c.alan, 0);

/** Printed parts of a set: one closed body each, standing on the table, no support needed */
export function printProblems(id, values = {}) {
  const set = SETS[id];
  const problems = [];
  for (const key of Object.keys(set.parts)) {
    const type = id + key[0].toUpperCase() + key.slice(1);
    const at = `${key} ${JSON.stringify(values)}`;
    let solid;
    try {
      solid = solidOf({ id: type, tur: type, kon: [0, 0, 0], don: [0, 0, 0], p: values });
    } catch (error) {
      problems.push(`${at}: ${error.message}`);
      continue;
    }
    if (!(solid.volume() > 1)) problems.push(`${at}: no volume`);
    if (solid.boundingBox().min[2] < -0.02) problems.push(`${at}: below the table ${solid.boundingBox().min[2]}`);
    if (Math.abs(solid.boundingBox().min[2]) > 0.02) problems.push(`${at}: floats over the table`);
    const pieces = solid.decompose();
    const wanted = set.parts[key].pieces || 1;
    if (pieces.length !== wanted) problems.push(`${at}: ${pieces.length} bodies (${pieces.map(q => q.volume().toFixed(1)).join(', ')})`);
    pieces.forEach(q => q.delete());
    const area = overhang(solid);
    if (area > 0) problems.push(`${at}: ${area.toFixed(1)} mm² hangs in the air`);
  }
  return problems;
}

const round = v => Math.round(v * 1e4) / 1e4 || 0;

/** Places every piece on its seat without searching */
export function seated(id, values = {}) {
  const set = SETS[id];
  return nodesOf(id, values).map((node, i) => {
    const T = set.seats(values)[i].T;
    return { ...node, kon: T.t.map(round), don: qToAci(T.q).map(round) };
  });
}

/** Overlaps between the pieces standing at their seats, thread bites excluded */
export function seatProblems(id, values = {}, limit = 0.4) {
  const seats = SETS[id].seats(values);
  const nodes = seated(id, values);
  const solids = nodes.map(solidOf);
  const boxes = solids.map(m => m.boundingBox());
  const problems = [];
  const soft = node => !!PARCALAR[node.tur].yumusak;
  for (let i = 0; i < nodes.length; i++) {
    let near = Infinity;
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      if ([0, 1, 2].some(a => boxes[i].min[a] > boxes[j].max[a] + 1 || boxes[i].max[a] < boxes[j].min[a] - 1)) continue;
      if (near > 0.01) near = Math.min(near, solids[i].minGap(solids[j], 1));
      if (j < i || soft(nodes[i]) || soft(nodes[j])) continue;
      const common = solids[i].intersect(solids[j]);
      const volume = common.volume();
      common.delete();
      const allowed = limit + threadAllowance(seats[i], nodes[j]) + threadAllowance(seats[j], nodes[i]);
      if (volume > allowed) problems.push(`${nodes[i].ad} × ${nodes[j].ad}: ${volume.toFixed(2)} mm³`);
    }
    if (near > 0.65) problems.push(`${nodes[i].ad} touches nothing`);
  }
  return problems;
}

/** The program's own assembly on the parts as they lie on the table */
export function assemble(id, values = {}) {
  const nodes = nodesOf(id, values);
  const result = montajla(nodes.map(d => parcaGirdi(kernel, d, solidOf(d), {})), { sure: 60000 });
  const placed = nodes.map(d => {
    const T = d.id === result.kok ? result.kokT : result.adimlar.find(a => a.id === d.id)?.T;
    return T ? tasiDugum(d, T, d.kon, d.don) : d;
  });
  return { nodes: placed, left: result.kalan.map(q => nodes.find(d => d.id === q.id).ad) };
}

/** Runs the motion panel's collision check over a full cycle */
export function runMotion(nodes, { steps, limit = 0.5 } = {}) {
  const system = mekanizma(nodes, settings);
  const motors = system.govde.filter(q => q.tip === 'motor' || q.drive);
  const driver = motors.find(q => system.bag.some(b => b.tip === 'link' && b.a === q.id));
  if (!driver) return { system, driver: null, moving: 0, hits: ['no driver'], range: null };
  const speeds = coz(system, driver.id);
  const solids = new Map(nodes.map(d => [d.id, solidOf(d)]));
  const soft = new Set(nodes.filter(d => PARCALAR[d.tur].yumusak).map(d => d.id));
  const bodies = cisimler(system, speeds, solids, soft);
  const worst = new Map();
  const name = id => nodes.find(d => d.id === id).ad;
  for (const path of turYollari(speeds, steps)) {
    const q = motorAcisi(path, speeds.aralik);
    for (const hit of carpanlar(bodies, q, limit)) {
      const key = `${name(hit.a)} × ${name(hit.b)}`;
      if (!worst.has(key) || worst.get(key).volume < hit.hacim) worst.set(key, { volume: hit.hacim, q });
    }
  }
  for (const body of bodies) if (body.sil) body.m.delete();
  return { system, driver, speeds, moving: bodies.filter(b => b.g).length, range: speeds.aralik, hits: [...worst].map(([key, v]) => `${key}: ${v.volume.toFixed(2)} mm³ at ${v.q.toFixed(3)}`) };
}

/** Default values, then every field alone at its smallest and largest value */
export function variants(id) {
  const list = [{}];
  for (const [key, field] of Object.entries(SETS[id].fields)) {
    if (field.sec) {
      for (const option of field.sec) {
        const value = Array.isArray(option) ? option[0] : option;
        if (String(value) !== String(field.v)) list.push({ [key]: value });
      }
    } else if (typeof field.v === 'boolean') list.push({ [key]: !field.v });
    else list.push({ [key]: field.min }, { [key]: field.max });
  }
  return list;
}
