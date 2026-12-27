// Gear train designer: finds tooth counts for a wanted ratio. Pure search, no DOM.
import { STANDARD_MODULES, recommendedShift, shiftForDistance } from './involute.js';

/**
 * options: { ratio (input rpm / output rpm), minTeeth, maxTeeth, module, distance (between first and last shaft, optional), stages (most), worm }
 * Result: solutions, best first: { kind, stages: [{ z1, z2, m, x1, x2, a }], ratio, error, size, distance, note }
 */
export function designTrain(options) {
  const { ratio, minTeeth = 14, maxTeeth = 80, module = 1.5, distance = null, stages = 3, worm = true } = options;
  if (!(ratio > 0)) throw new Error('Oran sıfırdan büyük olmalı');
  if (ratio > 100000 || ratio < 1 / 100000) throw new Error('Bu oran üç kademeyle kurulamaz');
  if (!(minTeeth >= 8 && maxTeeth <= 200 && maxTeeth > minTeeth))
    throw new Error('Diş sayıları 8 ile 200 arasında olmalı ve en çok, en azdan büyük olmalı');
  if (distance != null && !(distance >= 8)) throw new Error('Eksen aralığı en az 8 mm olmalı');
  const up = ratio < 1; // speeding up: the same train driven from the other end
  const target = up ? 1 / ratio : ratio;
  const limits = { min: Math.round(minTeeth), max: Math.round(maxTeeth), module, distance };
  const found = [];
  for (let n = 1; n <= Math.min(3, stages); n++) found.push(...pickBest(searchStages(target, n, limits), n));
  if (worm && !up) found.push(...searchWorm(target, limits));
  const list = found.map(s => finish(s, ratio, up));
  if (!list.length) {
    if (distance != null) throw new Error('Bu eksen aralığında çözüm yok. Aralığı ya da en çok diş sayısını değiştir');
    throw new Error('Bu orana ulaşılamadı. En çok diş sayısını artır');
  }
  list.sort((p, q) => rank(p) - rank(q));
  return list.slice(0, 6);
}

// Under a tenth of a percent nobody can tell the difference, so simpler and smaller wins there
const rank = s => Math.max(0, s.error - 0.1) * 40 + s.stages.length * 4 + s.size / 60 + (s.kind === 'worm' ? 2 : 0);

function finish(s, wanted, up) {
  const stages = up ? [...s.stages].reverse().map(q => ({ ...q, z1: q.z2, z2: q.z1, x1: q.x2, x2: q.x1 })) : s.stages;
  const actual = s.stages.reduce((v, q) => (v * q.z2) / q.z1, 1);
  const ratio = up ? 1 / actual : actual;
  return { ...s, stages, ratio, error: Math.abs(ratio / wanted - 1) * 100 };
}

const stageError = (stages, target) => Math.abs(stages.reduce((v, [a, b]) => (v * b) / a, 1) / target - 1);
const stageSize = stages => stages.reduce((v, [a, b]) => v + a + b, 0);

/** Keeps the most exact and the smallest solution that is still good */
function pickBest(list, n) {
  if (!list.length) return [];
  const exact = list.reduce((p, q) =>
    q.err < p.err - 1e-9 || (Math.abs(q.err - p.err) < 1e-9 && q.size < p.size) ? q : p,
  );
  const good = list.filter(q => q.err <= Math.max(exact.err, 0.01));
  const small = good.reduce((p, q) => (q.size < p.size ? q : p));
  const chosen = small.size > exact.size * 0.93 ? [exact] : [exact, small];
  return chosen
    .filter(q => q.err < (n === 1 ? 0.12 : 0.05))
    .map(q => ({ kind: 'spur', stages: q.stages, size: q.size, distance: q.distance }));
}

function searchStages(target, n, limits) {
  const { min, max, distance, module } = limits;
  const most = max / min;
  if (target > most ** n * 1.12 || (n > 1 && target < 1.3 ** n)) return [];
  const list = [];
  const push = pairs => {
    const err = stageError(pairs, target);
    if (err > 0.12) return;
    const fitted = fitDistance(pairs, module, distance);
    if (!fitted) return;
    list.push({
      err,
      stages: fitted.stages,
      size: (stageSize(pairs) * fitted.stages[0].m) / 2,
      distance: fitted.distance,
    });
  };
  const gearFor = r => Math.max(min, Math.min(max, Math.round(r)));
  if (n === 1) {
    for (let a = min; a <= max; a++) {
      const b = gearFor(a * target);
      for (const z of [b - 1, b, b + 1]) if (z >= a && z <= max) push([[a, z]]);
    }
    return list;
  }
  if (n === 2) {
    const top = Math.min(max, min + 14);
    for (let a = min; a <= top; a++) {
      for (let c = min; c <= top; c++) {
        for (let b = a + 1; b <= max; b++) {
          const r1 = b / a;
          const r2 = target / r1;
          if (r2 < 1.1 || r2 > r1 * 1.8 || r1 > r2 * 1.8) continue; // even stages keep the train small
          const d = gearFor(c * r2);
          if (d > c)
            push([
              [a, b],
              [c, d],
            ]);
        }
      }
    }
    return list;
  }
  const top = Math.min(max, min + 5);
  const step = Math.max(1, Math.floor((max - min) / 60));
  for (let a = min; a <= top; a++) {
    for (let c = a; c <= top; c++) {
      for (let e = c; e <= top; e++) {
        for (let b = a + 1; b <= max; b += step) {
          for (let d = c + 1; d <= max; d += step) {
            const r1 = b / a;
            const r2 = d / c;
            const r3 = target / r1 / r2;
            if (r3 < 1.1 || r1 > r2 * 1.7 || r2 > r1 * 1.7 || r3 > r1 * 1.7 || r1 > r3 * 1.7) continue;
            const f = gearFor(e * r3);
            if (
              f > e &&
              stageError(
                [
                  [a, b],
                  [c, d],
                  [e, f],
                ],
                target,
              ) < 0.02
            )
              push([
                [a, b],
                [c, d],
                [e, f],
              ]);
          }
        }
      }
    }
  }
  return list;
}

function plainStage([z1, z2], m) {
  const x = recommendedShift(z1);
  // what the pinion gains the gear gives back, so the centre distance stays the standard one
  return { z1, z2, m, x1: x, x2: -x || 0, a: (m * (z1 + z2)) / 2 };
}

/** Module, profile shift or folding that reaches the wanted shaft distance; null when it cannot be reached */
function fitDistance(pairs, module, distance) {
  if (distance == null) {
    const stages = pairs.map(q => plainStage(q, module));
    return { stages, distance: stages.reduce((v, s) => v + s.a, 0) };
  }
  if (pairs.length > 1) {
    const stages = pairs.map(q => plainStage(q, module));
    const sum = stages.reduce((v, s) => v + s.a, 0);
    const longest = Math.max(...stages.map(s => s.a));
    return distance <= sum && distance >= 2 * longest - sum ? { stages, distance } : null;
  }
  const [[z1, z2]] = pairs;
  let best = null;
  for (const m of STANDARD_MODULES) {
    const sum = shiftForDistance(z1, z2, m, 20, distance);
    if (Number.isNaN(sum) || sum < -0.1 || sum > 0.7) continue;
    const cost = Math.abs(m - module) * 2 + Math.abs(sum);
    if (!best || cost < best.cost) best = { cost, m, sum };
  }
  if (!best) return null;
  const base = recommendedShift(z1);
  const x1 = round(best.sum > 0 ? Math.min(0.55, best.sum / 2 + 0.15 * (z2 > z1 ? 1 : 0) + base) : base);
  return { stages: [{ z1, z2, m: best.m, x1, x2: best.sum - x1, a: distance }], distance };
}
const round = v => Math.round(v * 1e3) / 1e3;

function searchWorm(target, { max, module, distance }) {
  const list = [];
  for (let starts = 1; starts <= 3; starts++) {
    const z = Math.round(target * starts);
    if (z < 18 || z > max) continue;
    const err = Math.abs(z / starts / target - 1);
    if (err > 0.03) continue;
    const d = distance == null ? round(module * 12) : round(2 * distance - module * z);
    if (d < module * 9.5 || d > module * 24) continue;
    const a = (d + module * z) / 2;
    list.push({ kind: 'worm', stages: [{ z1: starts, z2: z, m: module, d, a }], size: a, distance: a, err });
  }
  return list.sort((p, q) => p.err - q.err || p.stages[0].z1 - q.stages[0].z1).slice(0, 1);
}

/** "18:54 · 16:48" */
export const describeTrain = s =>
  s.kind === 'worm'
    ? `Sonsuz vida ${s.stages[0].z1} ağız, çark ${s.stages[0].z2}`
    : s.stages.map(q => `${q.z1}:${q.z2}`).join(' · ');

/** Shaft positions in the plane: straight for a free distance, folded into a triangle or a chain for a given one */
export function shaftPositions(stages, distance) {
  const arms = stages.map(s => s.a);
  const sum = arms.reduce((v, a) => v + a, 0);
  const points = [[0, 0]];
  if (distance == null || arms.length === 1 || Math.abs(distance - sum) < 1e-6) {
    let x = 0;
    for (const a of arms) points.push([(x += a), 0]);
    return points;
  }
  // turn the arms alternately up and down by the same bend until the ends are the wanted distance apart
  const chain = bend => {
    let x = 0;
    let y = 0;
    let dir = (bend / 2) * (arms.length - 1);
    const list = [[0, 0]];
    for (const a of arms) {
      x += a * Math.cos(dir);
      y += a * Math.sin(dir);
      dir -= bend;
      list.push([x, y]);
    }
    return list;
  };
  const reach = bend => Math.hypot(...chain(bend).at(-1));
  let lo = 0;
  let hi = Math.PI;
  if (arms.length === 3) {
    hi = 0.1;
    while (hi < Math.PI && reach(hi) > distance) hi += 0.02;
  }
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (reach(mid) > distance) lo = mid;
    else hi = mid;
  }
  const list = chain((lo + hi) / 2);
  const [ex, ey] = list.at(-1);
  const turn = -Math.atan2(ey, ex);
  return list.map(([x, y]) => [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)]);
}
