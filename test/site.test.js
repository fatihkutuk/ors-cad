// The public site: its gearbox must mesh for real, and its model files must open.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'fflate';
import { beforeAll, describe, expect, it } from 'vitest';
import { PARTS } from '../src/parts/index.js';
import { startEngine } from '../tools/site/engine.mjs';
import { gearboxBodies } from '../tools/site/gearbox-design.mjs';
import { gearboxPose, STAGE_RATIO } from '../site/scripts/gearbox-kinematics.js';
import { packModel, unpackModel } from '../site/scripts/model-format.js';

const DEGREES = 180 / Math.PI;

describe('front page gearbox', () => {
  let bodies;
  beforeAll(async () => {
    const { engine } = await startEngine();
    bodies = gearboxBodies()
      .filter(body =>
        ['housing', 'sun', 'firstCarrier', 'secondCarrier', 'planetarySet', 'bearing'].includes(body.part),
      )
      .map(body => ({ ...body, solid: engine.single(body.node, []).m }));
  }, 60000);

  it('turns 25 to 1', () => {
    const { second } = gearboxPose(25);
    expect(STAGE_RATIO).toBe(5);
    expect(second.carrierAngle).toBeCloseTo(1, 9);
  });

  it('has no colliding parts while it turns', () => {
    const start = gearboxPose(0);
    for (const motorAngle of [0, 0.13, 0.41, 0.9, 1.7, 3.3, 7.9]) {
      const now = gearboxPose(motorAngle);
      const seen = [0, 0];
      const placed = bodies.map(body => {
        const turn = {
          sun: now.first.sunAngle,
          firstCarrier: now.first.carrierAngle,
          secondCarrier: now.second.carrierAngle,
        }[body.part];
        if (turn !== undefined) return { ...body, solid: body.solid.rotate([0, 0, turn * DEGREES]) };
        if (body.part !== 'planetarySet') return body;
        const index = seen[body.stage]++;
        const from = [start.first, start.second][body.stage].planets[index];
        const to = [now.first, now.second][body.stage].planets[index];
        const solid = body.solid
          .translate([-from.x, -from.y, 0])
          .rotate([0, 0, (to.angle - from.angle) * DEGREES])
          .translate([to.x, to.y, 0]);
        return { ...body, solid };
      });
      for (let i = 0; i < placed.length; i++) {
        for (let j = i + 1; j < placed.length; j++) {
          const overlap = placed[i].solid.intersect(placed[j].solid).volume();
          expect(overlap, `${placed[i].node.name} and ${placed[j].node.name} at ${motorAngle}`).toBeLessThan(0.01);
        }
      }
    }
  }, 120000);
});

describe('site model files', () => {
  it('survive packing', () => {
    const mesh = {
      name: 'Deneme',
      positions: new Float32Array([0, 0, 0, 10, 0, 0, 0, 20, 5]),
      indices: new Uint32Array([0, 1, 2, 2, 1, 0]),
    };
    const [result] = unpackModel(gzipSync(packModel([mesh]))).meshes;
    expect(result.name).toBe('Deneme');
    expect([...result.indices]).toEqual([0, 1, 2, 2, 1, 0]);
    result.positions.forEach((value, i) => expect(value).toBeCloseTo(mesh.positions[i], 3));
  });

  it.each(['gearbox', 'pump', 'sequence'])('%s.bin opens', name => {
    const { meshes } = unpackModel(new Uint8Array(readFileSync(`site/models/${name}.bin`)));
    expect(meshes.length).toBeGreaterThan(5);
    for (const mesh of meshes) expect(Math.max(...mesh.indices)).toBe(mesh.vertexCount - 1);
  });

  // The front page finds the moving parts by name; a renamed part would leave the scene empty
  it('gearbox.bin has every part the front page moves', () => {
    const { meshes } = unpackModel(new Uint8Array(readFileSync('site/models/gearbox.bin')));
    const count = part => meshes.filter(mesh => mesh.part === part).length;
    for (const part of ['sun', 'firstCarrier', 'secondCarrier', 'motorShaft']) expect(count(part), part).toBe(1);
    expect(count('planetarySet')).toBe(1); // one planet, copied by the page
  });

  it('the part catalogue only names parts of the program', () => {
    for (const { kinds } of JSON.parse(readFileSync('site/media/parts.json', 'utf8')))
      for (const kind of kinds) expect(PARTS[kind], kind).toBeDefined();
  });
});
