// A row of bones that sways: a tail, a cable, a plant.

import { axisTurn } from '../math.js';

export const chainSway = ({ skeleton }, { size, speed }) => ({
  duration: 2.4 / speed,
  loop: true,
  poseAt: share =>
    Object.fromEntries(
      skeleton.bones.map((bone, index) => [
        bone.id,
        { turn: axisTurn(bone.bend, index ? 14 * size * Math.sin(Math.PI * 2 * (share - index * 0.13)) : 0) },
      ]),
    ),
});
export const chainTolerance = () => 0.4;
