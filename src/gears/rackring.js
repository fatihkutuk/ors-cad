// Helix option and pair description of the rack ("kremayer") and the internal gear ("icdisli").
import { RAD } from './involute.js';

const spec = (p, kind, z) => ({
  kind,
  z,
  m: p.module,
  alphaDeg: 20,
  shift: 0,
  backlash: p.backlash,
  helixDeg: p.helix,
});

export const rackGear = p => ({ type: 'straight', ...spec(p, 'rack', Math.round(p.n)), width: p.w });
export const ringGear = p => ({ type: 'inner', ...spec(p, 'internal', Math.round(p.z)), width: p.h, rimWall: p.wall });

function checkHelix(vars) {
  if (!(Math.abs(vars) <= 45)) throw new Error('Helis açısı en çok 45 derece olabilir');
}

/** Rack with slanted teeth: a longer rack is sheared along its width, then trimmed to a straight bar */
export function helicalRack(k, p) {
  checkHelix(p.helix);
  const n = Math.round(p.n);
  if (n < 2 || n > 200) throw new Error('Diş sayısı 2 ile 200 arasında olmalı');
  const pitch = Math.PI * p.module;
  const slope = Math.tan(20 * RAD);
  const slant = Math.tan(p.helix * RAD);
  const extra = Math.ceil(((p.w / 2) * Math.abs(slant)) / pitch) + 1;
  const half = (n * pitch) / 2;
  const root = p.h;
  const crest = p.h + 2.25 * p.module;
  const line = p.h + 1.25 * p.module;
  const points = [
    [-half - extra * pitch, 0],
    [half + extra * pitch, 0],
    [half + extra * pitch, root],
  ];
  for (let i = n + extra - 1; i >= -extra; i--) {
    const c = -half + (i + 0.5) * pitch;
    const w = pitch / 4 - p.backlash / 2;
    points.push(
      [c + w + (line - root) * slope, root],
      [c + w - (crest - line) * slope, crest],
      [c - w + (crest - line) * slope, crest],
      [c - w - (line - root) * slope, root],
    );
  }
  points.push([-half - extra * pitch, root]);
  const long = k.trash(k.M.extrude(k.trash(new k.C([points])), p.w, 0, 0, 1, true));
  const lying = k.trash(long.rotate([90, 0, 0]));
  const sheared = k.trash(lying.transform([1, 0, 0, 0, slant, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  const bar = k.trash(k.trash(k.M.cube([2 * half, p.w, crest + 1], true)).translate([0, 0, (crest + 1) / 2]));
  return k.trash(sheared.intersect(bar));
}

export function twistedRing(k, p, section) {
  checkHelix(p.helix);
  const twist = (p.h * Math.tan(p.helix * RAD)) / ((p.module * Math.round(p.z)) / 2) / RAD;
  return k.trash(k.M.extrude(section, p.h, Math.ceil(Math.abs(twist) / 2) + 1, twist));
}
