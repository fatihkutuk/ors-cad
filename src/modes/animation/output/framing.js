// Finds the camera distance at which a whole movement stays inside the picture. No DOM.

import { add, cross, dot, rotate, subtract, unit } from '../math.js';
import { worldPose } from '../skeleton.js';

const RATE = 15; // looks in a second: a jump moves only millimetres around its highest point meanwhile
const MOST = 1200; // looks in a whole show
const MARGIN = 1.07; // free room around the figure
const LITTLE = 0.15; // a vertex that hangs on a bone less than this follows its other bones

const DIRECTIONS = [-1, 0, 1].flatMap(x =>
  [-1, 0, 1].flatMap(y => [-1, 0, 1].map(z => [x, y, z]).filter(direction => direction.some(Boolean))),
);

/** The outermost vertices of every bone, from where the bone starts: enough to know how far the skin can reach. */
export function outline(meshes, skeleton) {
  const best = skeleton.bones.map(() => DIRECTIONS.map(() => ({ reach: -Infinity, point: null })));
  for (const { positions, joints, weights } of meshes)
    for (let slot = 0; slot < joints.length; slot += 1) {
      if (weights[slot] < LITTLE) continue;
      const vertex = (slot >> 2) * 3;
      const point = [positions[vertex], positions[vertex + 1], positions[vertex + 2]];
      DIRECTIONS.forEach((direction, index) => {
        const known = best[joints[slot]][index];
        const reach = dot(direction, point);
        if (reach > known.reach) Object.assign(known, { reach, point });
      });
    }
  return best.map((list, index) =>
    [...new Set(list.map(item => item.point?.join()).filter(Boolean))].map(text =>
      subtract(text.split(',').map(Number), skeleton.bones[index].head),
    ),
  );
}

/** Where those vertices are during a show: [{ share, points }]. offsetAt(way): how far the figure stands off. */
export function reachOverTime({ meshes, skeleton, show, offsetAt = () => [0, 0, 0] }) {
  const edges = outline(meshes, skeleton);
  const count = Math.min(MOST, Math.max(8, Math.ceil(show.duration * RATE)));
  return Array.from({ length: count + 1 }, (_, index) => {
    const share = index / count;
    const { pose, way } = show.at(share * show.duration);
    const { turns, places } = worldPose(skeleton, pose);
    const offset = offsetAt(way);
    return {
      share,
      points: edges.flatMap((list, bone) => {
        const place = add(places[bone], offset);
        return list.map(point => add(place, rotate(turns[bone], point)));
      }),
    };
  });
}

/**
 * looks: from reachOverTime(). backAt(share): the direction from the figure to the camera at that time.
 * upright, sideways: tangents of half the picture angle. Returns { middle, distance }.
 */
export function fitCamera(looks, { backAt, upright, sideways }) {
  const [low, high] = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]]; // prettier-ignore
  for (const { points } of looks)
    for (const point of points)
      for (let axis = 0; axis < 3; axis += 1) {
        low[axis] = Math.min(low[axis], point[axis]);
        high[axis] = Math.max(high[axis], point[axis]);
      }
  const middle = low.map((value, axis) => (value + high[axis]) / 2);
  let distance = 0;
  for (const { share, points } of looks) {
    const back = unit(backAt(share));
    const right = unit(cross([0, 0, 1], back));
    const over = cross(back, right);
    for (const point of points) {
      const from = subtract(point, middle);
      const reach = Math.max(Math.abs(dot(from, right)) / sideways, Math.abs(dot(from, over)) / upright);
      distance = Math.max(distance, dot(from, back) + reach * MARGIN);
    }
  }
  return { middle, distance };
}
