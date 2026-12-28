// A robot of hard parts on the skeleton of a person, so that every movement of a person fits it too.

import { withNormals } from '../../../io/glb.js';
import { ballSolid, boxSolid, turnedSolid } from '../body/solids.js';
import { add, cross, frameOf, mix, scaled, subtract, unit } from '../math.js';
import { createSkeleton } from '../skeleton.js';
import { humanBones, humanFrame } from './human.js';

export const ROBOT_DEFAULTS = {
  height: 1700,
  build: 0.5,
  shoulders: 0.8,
  head: 1.1,
  arms: 1,
  legs: 1,
  shell: '#d5dade',
  accent: '#d9702f',
  joints: '#3a424c',
  light: '#7fd6ea',
};

const LOOK = {
  shell: { name: 'Shell', roughness: 0.45 },
  accent: { name: 'Accent', roughness: 0.5 },
  joints: { name: 'Joints', roughness: 0.6 },
  light: { name: 'Lights', roughness: 0.25 },
};

/** Every part: [bone, colour choice, solid]. */
function robotParts(options) {
  const frame = humanFrame({ ...options, hips: 0.6 });
  const { s, z, build, headSize, chin } = frame;
  const w = s * (0.86 + build * 0.28);
  const k = headSize / 235;
  const parts = [];
  const put = (bone, color, solid) => parts.push([bone, color, solid]);
  const at = (x, y, height) => [x, y, z(height)];

  // Trunk
  put('Hips', 'shell', boxSolid(at(0, 2 * s, 918), [104 * w, 74 * w, 46 * s], 16 * s, { taper: 0.94 }));
  put('Hips', 'joints', turnedSolid(at(0, 4 * s, 950), at(0, 4 * s, 1010), [[0, 62 * w], [1, 62 * w]])); // prettier-ignore
  put('Spine', 'joints', turnedSolid(at(0, 6 * s, 1000), at(0, 6 * s, 1130), [[0, 58 * w], [0.12, 66 * w], [0.32, 66 * w], [0.4, 58 * w], [0.52, 58 * w], [0.6, 68 * w], [0.82, 68 * w], [0.9, 60 * w], [1, 60 * w]])); // prettier-ignore
  put('Chest', 'shell', boxSolid(at(0, 6 * s, 1262), [118 * w, 84 * w, 146 * s], 24 * s, { taper: 1.26 }));
  put('Chest', 'accent', boxSolid(at(0, -84 * w, 1322), [82 * w, 14 * s, 44 * s], 9 * s, { taper: 1.08 }));
  put('Chest', 'light', turnedSolid(at(0, -92 * w, 1322), at(0, -103 * w, 1322), [[0, 21 * s], [0.7, 21 * s], [1, 17 * s]])); // prettier-ignore
  put('Chest', 'joints', boxSolid(at(0, 88 * w, 1290), [70 * w, 24 * s, 92 * s], 12 * s));
  put('Neck', 'joints', turnedSolid(add(frame.neck, [0, 0, -34 * s]), add(frame.head, [0, 0, 12 * k]), [[0, 40 * s], [0.35, 40 * s], [0.45, 34 * s], [0.6, 34 * s], [0.7, 40 * s], [1, 40 * s]])); // prettier-ignore

  // Head
  const face = (x, y, up) => [x * k, y * k, chin + up * k];
  put('Head', 'shell', boxSolid(face(0, -2, 128), [78 * k, 88 * k, 104 * k], 24 * k, { taper: 0.96 }));
  put('Head', 'joints', boxSolid(face(0, -84, 136), [62 * k, 12 * k, 40 * k], 11 * k));
  for (const sign of [1, -1]) {
    put('Head', 'light', turnedSolid(face(26 * sign, -92, 138), face(26 * sign, -99, 138), [[0, 12 * k], [0.6, 12 * k], [1, 9 * k]])); // prettier-ignore
    put('Head', 'accent', turnedSolid(face(70 * sign, 2, 128), face(91 * sign, 2, 128), [[0, 30 * k], [0.75, 30 * k], [1, 24 * k]])); // prettier-ignore
  }
  put('Head', 'joints', boxSolid(face(0, -80, 58), [34 * k, 11 * k, 9 * k], 5 * k));

  // Limbs
  const forward = [0, -1, 0];
  for (const [side, sign] of [
    ['Left', 1],
    ['Right', -1],
  ]) {
    const flip = ([x, y, height]) => [x * sign, y, height];
    const [shoulder, elbow, wrist, knuckles, tips] = [
      frame.shoulder,
      frame.elbow,
      frame.wrist,
      frame.knuckles,
      frame.fingertips,
    ].map(flip);
    const [hip, knee, ankle, ball, toe] = [frame.hip, frame.knee, frame.ankle, frame.ball, frame.toe].map(flip);
    const beam = (bone, color, from, to, half, start, end, taper, shift = [0, 0, 0]) => {
      const [low, high] = [mix(from, to, start), mix(from, to, end)];
      const long = Math.hypot(...subtract(high, low)) / 2;
      put(bone, color, boxSolid(add(mix(low, high, 0.5), shift), [half[0], half[1], long], Math.min(...half) * 0.34, { turn: frameOf(subtract(to, from), forward), taper })); // prettier-ignore
    };
    const hinge = (bone, place, axis, radius, wide) =>
      put(bone, 'joints', turnedSolid(add(place, axis, -wide), add(place, axis, wide), [[0, radius * 0.82], [0.1, radius], [0.9, radius], [1, radius * 0.82]])); // prettier-ignore

    const armBend = unit(cross(subtract(elbow, shoulder), forward));
    put(`${side}Shoulder`, 'joints', turnedSolid(mix(flip(frame.collar), shoulder, 0.35), shoulder, [[0, 30 * s], [1, 30 * s]])); // prettier-ignore
    put(`${side}UpperArm`, 'accent', ballSolid(shoulder, 58 * w));
    beam(`${side}UpperArm`, 'shell', shoulder, elbow, [38 * w, 36 * w], 0.2, 0.84, 0.84);
    hinge(`${side}LowerArm`, elbow, armBend, 34 * w, 37 * w);
    beam(`${side}LowerArm`, 'shell', elbow, wrist, [40 * w, 37 * w], 0.16, 0.86, 0.72);
    beam(`${side}LowerArm`, 'accent', elbow, wrist, [41 * w, 38 * w], 0.68, 0.76, 0.96);
    put(`${side}Hand`, 'joints', ballSolid(wrist, 24 * w));
    beam(`${side}Hand`, 'shell', wrist, knuckles, [40 * s, 17 * s], 0.2, 1, 1.04);
    const across = unit(cross(subtract(knuckles, wrist), armBend));
    for (const offset of [-26, 0, 26])
      beam(`${side}MiddleProximal`, 'joints', knuckles, tips, [11 * s, 11 * s], 0.02, offset ? 0.86 : 1, 0.86, scaled(across, offset * s)); // prettier-ignore
    const thumb = add(mix(wrist, knuckles, 0.45), forward, 44 * s);
    const thumbTip = add(add(mix(wrist, knuckles, 1.12), forward, 62 * s), armBend, 6 * s);
    put(`${side}Hand`, 'joints', turnedSolid(thumb, thumbTip, [[0, 13 * s], [0.85, 11 * s], [1, 8 * s]], 12)); // prettier-ignore

    put(`${side}UpperLeg`, 'joints', ballSolid(hip, 60 * w));
    beam(`${side}UpperLeg`, 'shell', hip, knee, [54 * w, 50 * w], 0.12, 0.86, 0.82);
    hinge(`${side}LowerLeg`, knee, [1, 0, 0], 46 * w, 48 * w);
    beam(`${side}LowerLeg`, 'shell', knee, ankle, [50 * w, 46 * w], 0.12, 0.88, 0.76);
    put(`${side}LowerLeg`, 'accent', boxSolid(add(knee, [0, -45 * w, -14 * s]), [34 * w, 14 * w, 46 * s], 9 * s));
    hinge(`${side}Foot`, ankle, [1, 0, 0], 30 * w, 34 * w);
    const sole = 40 * s;
    put(`${side}Foot`, 'shell', boxSolid([ankle[0], (ankle[1] + 48 * s + ball[1]) / 2, sole], [46 * w, (ankle[1] + 48 * s - ball[1]) / 2, sole], 13 * s, { taper: 0.82 })); // prettier-ignore
    put(`${side}Toes`, 'accent', boxSolid([toe[0], (ball[1] + toe[1]) / 2 + 6 * s, 21 * s], [46 * w, (ball[1] - toe[1]) / 2 + 18 * s, 21 * s], 10 * s, { taper: 0.94 })); // prettier-ignore
  }
  return parts;
}

export const robotBones = options => humanBones({ ...options, hips: 0.6 });

export function robotPlan(options) {
  const all = { ...ROBOT_DEFAULTS, ...options };
  const bones = robotBones(all);
  const skeleton = createSkeleton(bones);
  const parts = robotParts(all);
  const meshes = Object.entries(LOOK).map(([colorOf, { name, roughness }]) => {
    const positions = [];
    const indices = [];
    const owners = [];
    for (const [bone, color, solid] of parts) {
      if (color !== colorOf) continue;
      const first = positions.length / 3;
      for (const point of solid.points) {
        positions.push(...point);
        owners.push(skeleton.index.get(bone));
      }
      for (const index of solid.indices) indices.push(first + index);
    }
    const shaded = withNormals(Float32Array.from(positions), Uint32Array.from(indices), 40);
    const count = shaded.source.length;
    const joints = new Uint16Array(count * 4);
    const weights = new Float32Array(count * 4);
    shaded.source.forEach((vertex, index) => {
      joints[index * 4] = owners[vertex];
      weights[index * 4] = 1;
    });
    const { positions: points, normals, indices: corners } = shaded;
    return { name, colorOf, roughness, positions: points, normals, indices: corners, joints, weights };
  });
  return { bones, meshes, parts };
}
