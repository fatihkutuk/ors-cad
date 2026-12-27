// Extra options of the spur gear part ("disli") and its description for the pair checks.
import { gearOutline, rootRadius, tipThickness } from './involute.js';
import { hubFields, webFields, hasHubOptions, finishHub } from './hub.js';

const field = (label, value, extra = {}) => ({ e: label, v: value, ...extra });

export const spurFields = {
  shift: field('Profil kaydırma', 0),
  root: field('Diş dibi', 'plain', {
    options: [
      ['plain', 'Düz'],
      ['cut', 'Takım kesimi'],
    ],
  }),
  ...hubFields,
  ...webFields,
};

/** Tooth spec of the part, in its own size */
export const spurSpec = p => ({
  kind: 'external',
  z: Math.round(p.z),
  m: p.module,
  alphaDeg: 20,
  shift: p.shift || 0,
  backlash: p.backlash,
  generated: p.root === 'cut',
});

export const spurGear = p => ({ type: 'outer', ...spurSpec(p), width: p.h, helixDeg: p.helixAngle });

export const hasSpurOptions = p => !!p.shift || p.root === 'cut' || hasHubOptions(p);

export function checkShift(spec) {
  if (!(spec.shift >= -0.6 && spec.shift <= 1)) throw new Error('Profil kaydırma -0,6 ile 1 arasında olmalı');
  if (tipThickness(spec) < 0.12 * spec.m) throw new Error('Diş ucu sivri kalıyor. Profil kaydırmayı azalt');
}

export function buildSpur(k, p, z, twist) {
  const spec = spurSpec(p);
  checkShift(spec);
  const section = k.trash(new k.C([gearOutline(spec)]));
  const body = k.trash(k.M.extrude(section, p.h, Math.ceil(Math.abs(twist) / 3), twist));
  return finishHub(k, body, p, { height: p.h, rim: rootRadius(spec) });
}
