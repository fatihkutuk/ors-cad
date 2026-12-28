// How strongly every point of the skin follows each bone. Distances are measured inside the body, so an arm next to
// the chest does not pull the chest along. At most four bones for a point, and the sum is always one.
// The same input always gives the same result. WEIGHTS_VERSION rises when the method changes.

import { distance as gap, lerp, mix } from '../math.js';
import { cellsAround, fillInside, neighbours } from './voxels.js';

export const WEIGHTS_VERSION = 1;
const SMOOTHING = 4; // rounds over the skin
const BLEND = 1.05; // half width of the soft zone at a joint, in thicknesses of the limb

/**
 * Points a bone holds on to: its own line, a strip when it has `spread` (the wide parts of a body) and the extra lines
 * in `also` (jaw, heel).
 */
function sourcesOf(bone, step) {
  const points = [];
  const pace = step * 0.6;
  const line = (from, to, spread) => {
    const count = Math.max(1, Math.ceil(gap(from, to) / pace));
    for (let index = 0; index <= count; index += 1) {
      const middle = mix(from, to, index / count);
      const half = spread ? lerp(spread[0], spread[1], index / count) : 0;
      const across = Math.ceil(half / pace);
      for (let side = -across; side <= across; side += 1)
        points.push([middle[0] + (across ? (half * side) / across : 0), middle[1], middle[2]]);
    }
  };
  line(bone.head, bone.tail, bone.spread);
  for (const [from, to] of bone.also ?? []) line(from, to);
  return points;
}

/** Shortest ways through the inside from a bone to every cell. best: the nearest bone so far, to stop early. */
function spread(volume, around, points, best) {
  const { places, cell, step } = volume;
  // Doubles on purpose: rounding to floats would make equal ways look shorter again and again
  const result = new Float64Array(places.length).fill(Infinity);
  const heap = []; // [distance, cell], smallest first
  const push = item => {
    let index = heap.push(item) - 1;
    while (index > 0) {
      const above = (index - 1) >> 1;
      if (heap[above][0] <= heap[index][0]) break;
      [heap[above], heap[index]] = [heap[index], heap[above]];
      index = above;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let index = 0;
      for (;;) {
        let least = index;
        for (const below of [index * 2 + 1, index * 2 + 2])
          if (below < heap.length && heap[below][0] < heap[least][0]) least = below;
        if (least === index) break;
        [heap[least], heap[index]] = [heap[index], heap[least]];
        index = least;
      }
    }
    return top;
  };
  for (const point of points) {
    const near = cellsAround(volume, point, null, 1);
    for (const [index, away] of near)
      if (away < result[index]) {
        result[index] = away;
        push([away, index]);
      }
  }
  while (heap.length) {
    const [reached, index] = pop();
    if (reached > result[index]) continue;
    // Far behind the nearest bone this one has no say any more
    if (reached > best[index] * 2.2 + step * 4) continue;
    if (reached < best[index]) best[index] = reached;
    const place = places[index];
    for (const [offset, length] of around) {
      const next = cell[place + offset];
      if (next === undefined || next < 0) continue;
      const total = reached + length;
      if (total < result[next]) {
        result[next] = total;
        push([total, next]);
      }
    }
  }
  return result;
}

/**
 * mesh: { positions, indices, normals }, the skin. solids: closed meshes that make up the inside (default: the skin).
 * Returns { joints: Uint16Array, weights: Float32Array }, four values for every point.
 */
export function bindSkin(mesh, skeleton, { step, solids = [mesh], onProgress = () => {} }) {
  const { positions, normals, indices } = mesh;
  const volume = fillInside(solids, step);
  const around = neighbours(volume);
  const boneCount = skeleton.bones.length;
  const count = positions.length / 3;
  // Of two bones only a chain, such as thigh and shin, may share skin; the two legs never do
  const related = skeleton.bones.map((_, index) => {
    const list = new Set([index]);
    for (let up = skeleton.parents[index]; up >= 0; up = skeleton.parents[up]) list.add(up);
    return list;
  });
  const best = new Float64Array(volume.places.length).fill(Infinity);
  const reached = skeleton.bones.map((bone, index) => {
    onProgress((index / boneCount) * 0.8);
    return spread(volume, around, sourcesOf(bone, step), best);
  });

  let values = new Float32Array(count * boneCount);
  const away = new Float64Array(boneCount);
  for (let vertex = 0; vertex < count; vertex += 1) {
    const point = [positions[vertex * 3], positions[vertex * 3 + 1], positions[vertex * 3 + 2]];
    const normal = [normals[vertex * 3], normals[vertex * 3 + 1], normals[vertex * 3 + 2]];
    let cells = cellsAround(volume, point, normal, 2);
    if (!cells.length) cells = cellsAround(volume, point, null, 3);
    let nearest = -1;
    for (let bone = 0; bone < boneCount; bone += 1) {
      away[bone] = Infinity;
      for (let index = 0; index < cells.length && index < 14; index += 1)
        away[bone] = Math.min(away[bone], reached[bone][cells[index][0]] + cells[index][1]);
      if (away[bone] < Infinity && (nearest < 0 || away[bone] < away[nearest])) nearest = bone;
    }
    if (nearest < 0) {
      // A loose piece without a bone in it goes with the closest one
      const distances = skeleton.bones.map(bone => toSegment(point, bone.head, bone.tail));
      nearest = distances.indexOf(Math.min(...distances));
      values[vertex * boneCount + nearest] = 1;
      continue;
    }
    const least = away[nearest];
    const width = Math.max(step, least) * BLEND;
    let sum = 0;
    for (let bone = 0; bone < boneCount; bone += 1) {
      if (away[bone] === Infinity || !(related[nearest].has(bone) || related[bone].has(nearest))) continue;
      // On a round limb this is how far along the limb the joint lies
      const along = Math.sqrt(Math.max(0, away[bone] ** 2 - least ** 2));
      const share = Math.max(0, 1 - along / width) ** 2;
      values[vertex * boneCount + bone] = share;
      sum += share;
    }
    for (let bone = 0; bone < boneCount; bone += 1) values[vertex * boneCount + bone] /= sum;
  }
  onProgress(0.9);
  values = soften(values, indices, count, boneCount);
  separateSides(values, skeleton);
  return strongest(values, count, boneCount);
}

function toSegment(point, a, b) {
  const along = b.map((value, axis) => value - a[axis]);
  const size = along[0] ** 2 + along[1] ** 2 + along[2] ** 2 || 1;
  const t = Math.min(
    1,
    Math.max(0, point.reduce((sum, value, axis) => sum + (value - a[axis]) * along[axis], 0) / size),
  );
  return gap(point, mix(a, b, t));
}

/** Averages the shares of neighbours on the skin. */
function soften(values, indices, count, boneCount) {
  let current = values;
  for (let round = 0; round < SMOOTHING; round += 1) {
    const next = new Float32Array(current.length);
    const seen = new Float32Array(count);
    for (let corner = 0; corner < indices.length; corner += 1) {
      const a = indices[corner];
      const b = indices[corner % 3 === 2 ? corner - 2 : corner + 1];
      seen[a] += 1;
      for (let bone = 0; bone < boneCount; bone += 1) next[a * boneCount + bone] += current[b * boneCount + bone];
    }
    for (let vertex = 0; vertex < count; vertex += 1)
      for (let bone = 0; bone < boneCount; bone += 1) {
        const at = vertex * boneCount + bone;
        next[at] = seen[vertex] ? current[at] * 0.4 + (next[at] / seen[vertex]) * 0.6 : current[at];
      }
    current = next;
  }
  return current;
}

/**
 * Where left and right meet, such as between the legs, the skin belongs to the bone both hang on. What the two sides
 * share goes to it, so there is no jump and neither leg ever pulls the other.
 */
function separateSides(values, { bones, parents }) {
  const above = index => {
    const list = [];
    for (let up = parents[index]; up >= 0; up = parents[up]) list.push(up);
    return list;
  };
  const pairs = [];
  bones.forEach((left, a) => {
    if (!left.id.startsWith('Left')) return;
    bones.forEach((right, b) => {
      if (!right.id.startsWith('Right')) return;
      const others = above(b);
      const both = above(a).find(index => others.includes(index));
      if (both !== undefined) pairs.push([a, b, both]);
    });
  });
  for (let start = 0; start < values.length; start += bones.length)
    for (const [a, b, both] of pairs) {
      const least = Math.min(values[start + a], values[start + b]);
      if (least === 0) continue;
      values[start + a] -= least;
      values[start + b] -= least;
      values[start + both] += 2 * least;
    }
}

/** Keeps the four largest shares of every point and brings their sum to one. */
function strongest(values, count, boneCount) {
  const joints = new Uint16Array(count * 4);
  const weights = new Float32Array(count * 4);
  for (let vertex = 0; vertex < count; vertex += 1) {
    const list = [];
    for (let bone = 0; bone < boneCount; bone += 1) {
      const share = values[vertex * boneCount + bone];
      if (share > 0.01) list.push([share, bone]);
    }
    list.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const kept = list.slice(0, 4);
    const sum = kept.reduce((total, [share]) => total + share, 0);
    kept.forEach(([share, bone], slot) => {
      joints[vertex * 4 + slot] = bone;
      weights[vertex * 4 + slot] = share / sum;
    });
  }
  return { joints, weights };
}
