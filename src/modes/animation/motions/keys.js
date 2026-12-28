// Turns a movement given as a function of time into a clip with ordinary keys, as few as the movement allows.

import { roundTime, roundValue, sampleKeys } from '../clips.js';
import { angleBetween, distance } from '../math.js';

const COUNTS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48];
const CHECKS = 97;

const errorOf = (channel, a, b) =>
  channel === 'turn' ? angleBetween(a, b) : channel === 'angle' ? Math.abs(a - b) : distance(a, b);

/**
 * poseAt(share of the duration): a pose. tolerance(boneId, channel): degrees or millimetres the keys may differ.
 * moments: times of sudden changes, such as leaving the floor; tracks with many keys get one there too.
 * Returns { duration, loop, tracks }.
 */
export function clipOf({ duration, loop, poseAt, tolerance, moments = [] }) {
  const known = new Map();
  const pose = share => {
    const key = Math.round(share * 1e6);
    if (!known.has(key)) known.set(key, poseAt(share));
    return known.get(key);
  };
  const checks = Array.from({ length: CHECKS }, (_, index) => index / (CHECKS - 1));
  const tracks = {};
  for (const [bone, entry] of Object.entries(pose(0)))
    for (const channel of Object.keys(entry)) {
      let keys;
      for (const count of COUNTS) {
        // A loop needs no key at its end: it runs back into the first one
        const steps = loop ? count : Math.max(1, count - 1);
        let times = Array.from({ length: count }, (_, index) => (index / steps) * duration);
        if (count >= 8 && moments.length) {
          const near = duration / steps / 2.5;
          times = times.filter(time => moments.every(moment => Math.abs(moment - time) > near));
          times = [...times, ...moments].sort((a, b) => a - b);
        }
        keys = times.map(roundTime).map(time => [time, roundValue(channel, pose(time / duration)[bone][channel])]);
        const allowed = tolerance(bone, channel);
        const fits = checks.every(
          share =>
            errorOf(
              channel,
              sampleKeys(keys, share * duration, channel, { loop, duration }),
              pose(share)[bone][channel],
            ) <= allowed,
        );
        if (fits) break;
      }
      if (keys.length === 1 && isRest(channel, keys[0][1])) continue;
      (tracks[bone] ??= {})[channel] = keys;
    }
  return { duration, loop, tracks };
}

function isRest(channel, value) {
  if (channel === 'angle') return value === 0;
  if (channel === 'turn') return Math.abs(value[3]) > 0.999999;
  return value.every(item => Math.abs(item) < 0.01);
}
