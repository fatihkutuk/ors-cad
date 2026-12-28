// The ready movements: names, settings and the clip each one makes. A clip made here is an ordinary clip: every key can
// be changed. `made` remembers the settings, so that a slider can make it anew.

import { distance } from '../math.js';
import { BIPED, bipedTolerance, measureBiped } from './biped.js';
import { chainSway, chainTolerance } from './chain.js';
import { clipOf } from './keys.js';
import { QUADRUPED, measureQuadruped, quadrupedTolerance } from './quadruped.js';

const SPEED = { id: 'speed', label: 'Hız', min: 0.5, max: 1.8, value: 1 };
const STRIDE = { id: 'stride', label: 'Adım boyu', min: 0.6, max: 1.3, value: 1 };

/** kind of figure -> { measure, tolerance, motions: { id: { label, make, settings } } } */
const KINDS = {
  biped: {
    measure: measureBiped,
    tolerance: bipedTolerance,
    motions: {
      walk: { label: 'Yürüyüş', settings: [SPEED, STRIDE] },
      run: { label: 'Koşu', settings: [{ ...SPEED, min: 0.7, max: 1.5 }, STRIDE] },
      idle: { label: 'Bekleme', settings: [SPEED] },
      wave: { label: 'El sallama', settings: [SPEED] },
      jump: { label: 'Zıplama', settings: [{ id: 'height', label: 'Yükseklik', min: 0.3, max: 2, value: 1 }, SPEED] },
      crouch: { label: 'Çömelme', settings: [{ id: 'depth', label: 'Derinlik', min: 0.3, max: 1.2, value: 1 }, SPEED] },
      turn: {
        label: 'Yerinde dönüş',
        settings: [
          {
            id: 'side',
            label: 'Yön',
            value: 'left',
            options: [
              ['left', 'Sola'],
              ['right', 'Sağa'],
            ],
          },
          SPEED,
        ],
      },
    },
    make: BIPED,
  },
  quadruped: {
    measure: measureQuadruped,
    tolerance: quadrupedTolerance,
    motions: {
      walk: { label: 'Yürüyüş', settings: [SPEED, STRIDE] },
      trot: { label: 'Tırıs', settings: [{ ...SPEED, min: 0.7, max: 1.5 }, STRIDE] },
      idle: { label: 'Bekleme', settings: [SPEED] },
    },
    make: QUADRUPED,
  },
  chain: {
    measure: skeleton => ({ skeleton }),
    tolerance: chainTolerance,
    motions: {
      sway: {
        label: 'Dalgalanma',
        settings: [{ id: 'size', label: 'Büyüklük', min: 0.2, max: 2, value: 1 }, SPEED],
      },
    },
    make: { sway: chainSway },
  },
};

export const motionsOf = kind =>
  Object.entries(KINDS[kind]?.motions ?? {}).map(([id, { label, settings }]) => ({ id, label, settings }));

const settingsOf = (motion, given = {}) =>
  Object.fromEntries(motion.settings.map(({ id, value }) => [id, given[id] ?? value]));

/** Returns { duration, loop, tracks, travel?, made } for a skeleton. */
export function makeMotion(kind, id, skeleton, given) {
  const { measure, tolerance, motions, make } = KINDS[kind];
  const settings = settingsOf(motions[id], given);
  const { travel, ...movement } = make[id](measure(skeleton), settings);
  const duration = Math.round(movement.duration * 100) / 100;
  // Millimetres that do not show on a person would show on a small toy
  const size = Math.max(...skeleton.bones.map(bone => distance(bone.head, skeleton.bones[0].head)));
  const clip = clipOf({
    ...movement,
    duration,
    tolerance: (bone, channel) => tolerance(bone, channel) * (channel === 'move' ? Math.min(1, size / 900) : 1),
  });
  return {
    ...clip,
    ...(travel ? { travel: travel.map(value => Math.round(value * 1000) / 1000 || 0) } : {}),
    made: { motion: id, settings },
  };
}

/** What a setting means in real units, for the text beside the slider. */
export function settingText(clip, id, value) {
  const { settings } = clip.made;
  const speed = clip.travel ? Math.hypot(...clip.travel) : 0;
  if (id === 'speed' && speed)
    return `${((speed * value) / settings.speed / 1000).toFixed(speed < 300 ? 2 : 1).replace('.', ',')} m/sn`;
  if (id === 'stride' && speed) return `${Math.round((speed * clip.duration * value) / settings.stride / 20)} cm`;
  return `%${Math.round(value * 100)}`;
}
