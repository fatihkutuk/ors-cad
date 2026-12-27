// Builds the meshes and the sample file of the public site with the program's own engine: `npm run site:models`
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'fflate';
import { startEngine } from './engine.mjs';
import { packModel } from '../../site/scripts/model-format.js';
import { gearboxBodies, gearboxDocument } from './gearbox-design.mjs';
import { buildPump } from './pump-design.mjs';
import { buildSequence } from './sequence-design.mjs';

const { wasm, engine, newBench } = await startEngine();
mkdirSync('site/models', { recursive: true });

function save(name, meshes, extra) {
  const packed = packModel(meshes, extra);
  const file = gzipSync(packed, { level: 9, mtime: 0 });
  writeFileSync(`site/models/${name}.bin`, file);
  const triangles = meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0);
  console.log(`${name}: ${meshes.length} meshes, ${triangles} triangles, ${(file.length / 1024).toFixed(1)} KB`);
}

const meshOf = solid => {
  const { v, u } = engine.mesh(solid);
  return { positions: v, indices: u };
};

/** Splits a cut body into its outside and the flat faces that lie on the cutting planes. */
function splitSection(mesh, isOnCut) {
  const outside = [];
  const section = [];
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const triangle = [mesh.indices[i], mesh.indices[i + 1], mesh.indices[i + 2]];
    const corners = triangle.map(vertex => mesh.positions.subarray(vertex * 3, vertex * 3 + 3));
    (isOnCut(corners) ? section : outside).push(...triangle);
  }
  return [outside, section].map(list => compact(mesh.positions, list));
}

function compact(positions, indices) {
  const renumber = new Map();
  const kept = [];
  const next = indices.map(vertex => {
    if (!renumber.has(vertex)) {
      renumber.set(vertex, renumber.size);
      kept.push(...positions.subarray(vertex * 3, vertex * 3 + 3));
    }
    return renumber.get(vertex);
  });
  return { positions: Float32Array.from(kept), indices: Uint32Array.from(next) };
}

function buildGearbox() {
  const meshes = [];
  const cutBox = new wasm.Manifold.cube([60, 60, 200]).translate([0, -60, 0]);
  const onCut = corners =>
    corners.every(c => Math.abs(c[0]) < 1e-4 && c[1] < 1e-4) ||
    corners.every(c => Math.abs(c[1]) < 1e-4 && c[0] > -1e-4);
  const seenPlanet = new Set();
  for (const body of gearboxBodies()) {
    const color = body.node.color;
    if (body.part === 'planetarySet') {
      // All planets are the same gear: store it once, on its own axis. The page places it.
      if (seenPlanet.has('planetarySet')) continue;
      seenPlanet.add('planetarySet');
      meshes.push({
        part: 'planetarySet',
        color,
        ...meshOf(engine.single({ ...body.node, position: [0, 0, 0], rotation: [0, 0, 0] }, []).m),
      });
      continue;
    }
    if (body.part === 'bolt' && body.angle === 315) continue; // stands in the opened quarter
    const solid = engine.single(body.node, []).m;
    if (body.part === 'housing') {
      const [outside, section] = splitSection(meshOf(solid.subtract(cutBox)), onCut);
      meshes.push({ part: 'housing', color, ...outside }, { part: 'section', color, ...section });
    } else if (body.part === 'motor') {
      const pieces = solid.decompose().sort((a, b) => b.volume() - a.volume());
      meshes.push({ part: 'motor', color, ...meshOf(pieces[0]) }, { part: 'motorShaft', color, ...meshOf(pieces[1]) });
    } else {
      meshes.push({ part: body.part, color, ...meshOf(solid) });
    }
  }
  save('gearbox', meshes);

  const bench = newBench('Planet redüktör 25:1');
  bench.load(gearboxDocument());
  mkdirSync('site/static/ornek', { recursive: true });
  writeFileSync('site/static/ornek/planet-reduktor.ors', bench.output('ors'));
}

buildGearbox();
const pump = buildPump(engine, newBench, meshOf);
save('pump', pump.meshes, pump.extra);
const sequence = buildSequence(engine, newBench, meshOf);
save('sequence', sequence.meshes, sequence.extra);
writeFileSync('site/static/ornek/rulman-yatagi.ors', sequence.document);
