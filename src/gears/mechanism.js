// Shapes and laws of motion of the drives that are not plain gears: Geneva, ratchet, cycloidal drive. No kernel, no DOM.
import { TAU } from './involute.js';

const rotate = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// --- Geneva drive. n: slots, a: distance of the shafts, d: pin diameter, clearance

export function genevaShape({ n, a, d, clearance }) {
  const crank = a * Math.sin(Math.PI / n);
  const wheel = a * Math.cos(Math.PI / n);
  return {
    crank,
    wheel,
    slotBottom: a - crank - d / 2 - clearance,
    lock: crank - d / 2 - 1.5,
    engaged: Math.PI / 2 - Math.PI / n, // the pin is in a slot while the driver is within this angle of the line of shafts
  };
}

/** Angle of the wheel for the driver angle; both 0 when the pin points at the wheel axis. Driver turns positive, wheel negative */
export function genevaAngle(n, driver) {
  const half = Math.PI / 2 - Math.PI / n;
  const turns = Math.round(driver / TAU);
  const local = driver - turns * TAU;
  const k = Math.sin(Math.PI / n);
  const inside = Math.max(-half, Math.min(half, local));
  return (-turns * TAU) / n - Math.atan2(k * Math.sin(inside), 1 - k * Math.cos(inside));
}

// --- ratchet. A radial locking face on angle 0, the tooth back falls away towards negative angles

export function ratchetShape({ d, n }) {
  const outer = d / 2;
  const depth = Math.min(outer * 0.16, ((TAU * outer) / n) * 0.5);
  return { outer, inner: outer - depth, pitch: TAU / n };
}

export function ratchetOutline({ d, n }) {
  const { outer, inner, pitch } = ratchetShape({ d, n });
  const points = [];
  const steps = 6;
  for (let i = 0; i < n; i++) {
    const c = i * pitch;
    points.push([outer * Math.cos(c), outer * Math.sin(c)]);
    for (let j = 0; j < steps; j++) {
      // back of the next tooth, straight line from its foot to its tip
      const t = j / steps;
      const from = [inner * Math.cos(c), inner * Math.sin(c)];
      const to = [outer * Math.cos(c + pitch), outer * Math.sin(c + pitch)];
      points.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
    }
  }
  return points;
}

/** Pawl for the wheel above. pivot: its shaft seen from the wheel centre, outline: corners seen from the pivot, eye: radius around the pivot */
export function pawlShape({ d, n, eye }) {
  const { outer, inner, pitch } = ratchetShape({ d, n });
  const gap = 0.15;
  const length = Math.max(outer * 0.8, outer * Math.sin(pitch) + eye * 2);
  const pivot = [outer + eye * 0.6, length];
  const nextTip = [outer * Math.cos(pitch), outer * Math.sin(pitch)];
  const nose = [inner + 0.2, gap];
  const slope = Math.atan2(nextTip[1], nextTip[0] - inner);
  // The inner edge runs along the tooth back, then turns up beside the wheel
  const along = Math.max(0.6, ((outer - inner) * 0.95) / Math.max(0.2, Math.cos(slope)));
  const corner = [Math.max(nose[0] + along * Math.cos(slope), outer + 0.3), 0];
  corner[1] = nose[1] + (corner[0] - nose[0]) * Math.tan(Math.min(slope, 1.2));
  const width = Math.max(2.4, eye * 0.9);
  const outline = [nose, [outer + width, gap], [pivot[0] + eye * 0.9, length], [pivot[0] - eye * 0.35, length], corner];
  return { pivot, length, outline: outline.map(([x, y]) => [x - pivot[0], y - pivot[1]]) };
}

const inside = (polygon, [x, y]) => {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = polygon[i];
    const [c, d] = polygon[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};

function densify(polygon, step) {
  return polygon.flatMap((p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
    return Array.from({ length: n }, (_, j) => [p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n]);
  });
}

/** Table of pawl angles over one tooth: how far the pawl is lifted while the wheel turns by -t·pitch, t = 0..1 */
export function pawlLift({ d, n, eye }, samples = 60) {
  const wheel = ratchetOutline({ d, n });
  const { pivot, outline } = pawlShape({ d, n, eye });
  const { pitch, outer } = ratchetShape({ d, n });
  const pawlPoints = densify(outline, 0.4);
  const wheelPoints = densify(wheel, 0.4).filter(([x, y]) => Math.abs(Math.atan2(y, x)) < 3 * pitch + 0.2);
  const place = ([x, y], lift) => {
    const [u, v] = rotate([x, y], lift);
    return [u + pivot[0], v + pivot[1]];
  };
  const clash = (turn, lift) => {
    if (pawlPoints.some(p => inside(wheel, rotate(place(p, lift), turn)))) return true;
    return wheelPoints.some(p => {
      const [x, y] = rotate(p, -turn);
      return inside(outline, rotate([x - pivot[0], y - pivot[1]], -lift));
    });
  };
  const most = Math.min(1, (3 * outer * 0.2) / Math.abs(pivot[1]));
  return Array.from({ length: samples + 1 }, (_, i) => {
    const turn = (i / samples) * pitch;
    if (!clash(turn, 0)) return 0;
    let lo = 0;
    let hi = most;
    for (let j = 0; j < 16; j++) {
      const mid = (lo + hi) / 2;
      if (clash(turn, mid)) lo = mid;
      else hi = mid;
    }
    return hi;
  });
}

/** Lift for any amount of travel (in teeth) in the free direction */
export function liftAt(table, teeth) {
  const t = (teeth - Math.floor(teeth)) * (table.length - 1);
  const i = Math.min(table.length - 2, Math.floor(t));
  // between two samples the higher one is kept, so the drawn pawl never cuts into the wheel at the drop
  return (
    Math.max(table[i], table[i + 1]) * (Math.abs(table[i] - table[i + 1]) > 0.02 ? 1 : 0) ||
    table[i] + (table[i + 1] - table[i]) * (t - i)
  );
}

// --- cycloidal drive. pins: number of ring pins, radius: their circle, pinD: pin diameter, ecc: eccentricity

export function cycloidOutline({ pins, radius, pinD, ecc, clearance }) {
  const pr = pinD / 2 + clearance;
  const lobes = pins - 1;
  const count = lobes * 40;
  const points = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * TAU;
    const swing = Math.atan2(Math.sin(-lobes * t), radius / (ecc * pins) - Math.cos(lobes * t));
    points.push([
      radius * Math.cos(t) - pr * Math.cos(t + swing) - ecc * Math.cos(pins * t),
      radius * Math.sin(t) - pr * Math.sin(t + swing) - ecc * Math.sin(pins * t),
    ]);
  }
  return points;
}

export function cycloidShape({ pins, radius, pinD, ecc, camD, holes, holeD, clearance }) {
  const discMin = radius - pinD / 2 - clearance - ecc;
  return {
    lobes: pins - 1,
    cavity: Math.max(radius, radius - pinD / 2 + 2 * ecc + 0.4),
    discMin,
    discMax: discMin + 2 * ecc,
    holeCircle: (camD / 2 + discMin) / 2,
    holeInDisc: holeD + 2 * ecc + 2 * clearance,
    holes,
  };
}

/** Turn of the disc for one turn of the cam */
export const cycloidRatio = pins => -1 / (pins - 1);
