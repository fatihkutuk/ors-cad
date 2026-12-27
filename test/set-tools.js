// Shared checks for the mechanism sets: solids, assembly, collisions over the whole motion.
import Module from 'manifold-3d';
import { createKernel } from '../src/kernel/manifold.js';
import { PARTS } from '../src/parts/index.js';
import { SETS, assembledNodes, setNodes } from '../src/parts/mechanisms-core.js';
import { assemble as assembleValue, moveNode } from '../src/assembly/solver.js';
import { partInput } from '../src/assembly/input.js';
import { solidList, colliders, solve, mechanism, motorAngle, typePaths } from '../src/motion/engine.js';
import { overhangs } from '../src/printing/overhangs.js';
import { threadAllowance } from '../src/assembly/seats.js';

const wasm = await Module();
wasm.setup();
export const kernel = createKernel(wasm);
const settings = { part: type => PARTS[type] };

export function nodesOf(id, values = {}) {
  let n = 0;
  return setNodes(id, () => `${id}${++n}`, values);
}

export const solidOf = node => kernel.single(node, []).m;

const overhang = solid => overhangs(kernel.mesh(solid)).reduce((sum, c) => sum + c.fields, 0);

/** Printed parts of a set: one closed body each, standing on the table, no support needed */
export function printProblems(id, values = {}) {
  const set = SETS[id];
  const problems = [];
  for (const key of Object.keys(set.parts)) {
    const type = id + key[0].toUpperCase() + key.slice(1);
    const at = `${key} ${JSON.stringify(values)}`;
    let solid;
    try {
      solid = solidOf({ id: type, type: type, position: [0, 0, 0], rotation: [0, 0, 0], p: values });
    } catch (error) {
      problems.push(`${at}: ${error.message}`);
      continue;
    }
    if (!(solid.volume() > 1)) problems.push(`${at}: no volume`);
    if (solid.boundingBox().min[2] < -0.02) problems.push(`${at}: below the table ${solid.boundingBox().min[2]}`);
    if (Math.abs(solid.boundingBox().min[2]) > 0.02) problems.push(`${at}: floats over the table`);
    const pieces = solid.decompose();
    const wanted = set.parts[key].pieces || 1;
    if (pieces.length !== wanted)
      problems.push(`${at}: ${pieces.length} bodies (${pieces.map(q => q.volume().toFixed(1)).join(', ')})`);
    pieces.forEach(q => q.delete());
    const area = overhang(solid);
    if (area > 0) problems.push(`${at}: ${area.toFixed(1)} mm² hangs in the air`);
  }
  return problems;
}

/** Places every piece on its seat without searching */
export function seated(id, values = {}) {
  let n = 0;
  return assembledNodes(id, () => `${id}${++n}`, values);
}

/** Overlaps between the pieces standing at their seats, thread bites excluded */
export function seatProblems(id, values = {}, limit = 0.4) {
  const seats = SETS[id].seats(values);
  const nodes = seated(id, values);
  const solids = nodes.map(solidOf);
  const boxes = solids.map(m => m.boundingBox());
  const problems = [];
  const soft = node => !!PARTS[node.type].soft;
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
      if (volume > allowed) problems.push(`${nodes[i].name} × ${nodes[j].name}: ${volume.toFixed(2)} mm³`);
    }
    if (near > 0.65) problems.push(`${nodes[i].name} touches nothing`);
  }
  return problems;
}

/** The program's own assembly on the parts as they lie on the table */
export function assemble(id, values = {}) {
  const nodes = nodesOf(id, values);
  const result = assembleValue(
    nodes.map(d => partInput(kernel, d, solidOf(d), {})),
    { duration: 60000 },
  );
  const placed = nodes.map(d => {
    const T = d.id === result.root ? result.rootT : result.steps.find(a => a.id === d.id)?.T;
    return T ? moveNode(d, T, d.position, d.rotation) : d;
  });
  return { nodes: placed, left: result.remaining.map(q => nodes.find(d => d.id === q.id).name) };
}

/** Runs the motion panel's collision check over a full cycle */
export function runMotion(nodes, { steps, limit = 0.5 } = {}) {
  const system = mechanism(nodes, settings);
  const motors = system.body.filter(q => q.kind === 'motor' || q.drive);
  const driver = motors.find(q => system.link.some(b => b.kind === 'link' && b.a === q.id));
  if (!driver) return { system, driver: null, moving: 0, hits: ['no driver'], range: null };
  const speeds = solve(system, driver.id);
  const solids = new Map(nodes.map(d => [d.id, solidOf(d)]));
  const soft = new Set(nodes.filter(d => PARTS[d.type].soft).map(d => d.id));
  const bodies = solidList(system, speeds, solids, soft);
  const worst = new Map();
  const name = id => nodes.find(d => d.id === id).name;
  for (const path of typePaths(speeds, steps)) {
    const q = motorAngle(path, speeds.spacing);
    for (const hit of colliders(bodies, q, limit)) {
      const key = `${name(hit.a)} × ${name(hit.b)}`;
      if (!worst.has(key) || worst.get(key).volume < hit.volumeOf) worst.set(key, { volume: hit.volumeOf, q });
    }
  }
  for (const body of bodies) if (body.erase) body.m.delete();
  return {
    system,
    driver,
    speeds,
    moving: bodies.filter(b => b.g).length,
    range: speeds.spacing,
    hits: [...worst].map(([key, v]) => `${key}: ${v.volume.toFixed(2)} mm³ at ${v.q.toFixed(3)}`),
  };
}

/** Default values, then every field alone at its smallest and largest value */
export function variants(id) {
  const list = [{}];
  for (const [key, field] of Object.entries(SETS[id].fields)) {
    if (field.options) {
      for (const option of field.options) {
        const value = Array.isArray(option) ? option[0] : option;
        if (String(value) !== String(field.v)) list.push({ [key]: value });
      }
    } else if (typeof field.v === 'boolean') list.push({ [key]: !field.v });
    else list.push({ [key]: field.min }, { [key]: field.max });
  }
  return list;
}
