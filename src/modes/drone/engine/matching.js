// Proposes complete sets of catalogue parts for a purpose. No randomness: same wishes, same answer.

import { MOTORS } from '../data/motors.js';
import { PROPELLERS } from '../data/propellers.js';
import { BATTERIES } from '../data/batteries.js';
import { resolveDesign } from './design.js';
import { rotorCount, wheelbaseForPropeller } from './layout.js';
import { analysePerformance, hoverThrustNeeded } from './performance.js';
import { maximumThrust, solvePowertrain } from './powertrain.js';
import { dischargeAtPower } from './battery.js';
import { GRAVITY } from './math.js';

const RESERVE = 0.2;

// camera: usual camera and transmitter, [g, W with flight controller]. blades: preferred count.
// calmLimit: more thrust to weight than this makes the drone nervous for its purpose.
// thrustRatio: lowest and wanted thrust to weight. propellers: inch range. Weights say what matters.
export const PURPOSES = {
  whoop: {
    label: 'Ev içi mini drone',
    layouts: ['quad-x'],
    camera: [4, 2.5],
    propellers: [1.2, 2],
    thrustRatio: [2, 3.5],
    minutes: 4,
    frame: 'printed',
    weights: { time: 2, thrust: 2, mass: 3, speed: 0 },
  },
  learning: {
    label: 'İlk drone, öğrenme',
    layouts: ['quad-x'],
    camera: [12, 5],
    propellers: [2.5, 5.2],
    thrustRatio: [2.5, 4],
    calmLimit: 5.5,
    minutes: 8,
    frame: 'plate',
    weights: { time: 3, thrust: 2, mass: 2, speed: 0 },
  },
  racing: {
    label: 'Yarış',
    layouts: ['quad-x'],
    camera: [15, 7],
    blades: 3,
    propellers: [5, 5.2],
    thrustRatio: [6, 10],
    minutes: 4,
    frame: 'plate',
    weights: { time: 1, thrust: 4, mass: 2, speed: 3 },
  },
  freestyle: {
    label: 'Serbest akrobasi',
    layouts: ['quad-x'],
    camera: [35, 9],
    blades: 3,
    propellers: [3, 6],
    thrustRatio: [5, 8],
    minutes: 6,
    frame: 'plate',
    weights: { time: 2, thrust: 3, mass: 1, speed: 1 },
  },
  cinematic: {
    label: 'Yakın çekim video',
    layouts: ['quad-x'],
    camera: [60, 10],
    propellers: [3, 7.5],
    thrustRatio: [3, 4.5],
    minutes: 8,
    frame: 'plate',
    weights: { time: 3, thrust: 1, mass: 1, speed: 0 },
  },
  longrange: {
    label: 'Uzun menzil',
    layouts: ['quad-x'],
    camera: [50, 10],
    propellers: [6, 10],
    thrustRatio: [2.2, 3.5],
    minutes: 25,
    frame: 'plate',
    weights: { time: 5, thrust: 1, mass: 1, speed: 1 },
  },
  camera: {
    label: 'Havadan çekim',
    layouts: ['quad-x', 'hex-x'],
    camera: [180, 12],
    propellers: [8, 18],
    thrustRatio: [1.9, 2.8],
    minutes: 20,
    frame: 'tube',
    weights: { time: 4, thrust: 1, mass: 2, speed: 0 },
  },
  mapping: {
    label: 'Harita ve tarama',
    layouts: ['quad-x', 'hex-x'],
    camera: [250, 10],
    propellers: [10, 22],
    thrustRatio: [1.9, 2.6],
    minutes: 30,
    frame: 'tube',
    weights: { time: 5, thrust: 1, mass: 2, speed: 0 },
  },
  lifting: {
    label: 'Yük taşıma',
    layouts: ['quad-x', 'hex-x', 'octo-x', 'x8'],
    camera: [60, 10],
    propellers: [13, 30],
    thrustRatio: [1.8, 2.3],
    minutes: 12,
    frame: 'tube',
    weights: { time: 2, thrust: 3, mass: 1, speed: 0 },
  },
};

// Sensible first frame for a propeller size
export function suggestFrame(style, diameter, layoutType, payloadShare = 0) {
  const stronger = 1 + 0.3 * payloadShare;
  if (style === 'printed' || diameter < 60) {
    return { material: 'pa12', process: 'sls', armWidth: 4, armThickness: 2.5, plateThickness: 0.8 };
  }
  if (style === 'tube' && diameter >= 200) {
    const outer = Math.max(10, 0.05 * diameter * stronger + 2);
    return {
      material: 'carbon-tube',
      process: 'tube',
      armProfile: 'tube',
      armWidth: Math.round(outer),
      armWall: diameter > 300 ? 1.5 : 1,
      plateThickness: 1.5,
    };
  }
  return {
    material: 'carbon-plate',
    process: 'cnc',
    armWidth: Math.round(4 + 0.075 * diameter),
    armThickness: Math.round((1.5 + 0.027 * diameter) * 2) / 2,
    plateThickness: diameter > 100 ? 2 : 1.5,
  };
}

function normaliseWishes(wishes) {
  const purpose = PURPOSES[wishes.purpose] ? wishes.purpose : 'freestyle';
  const profile = PURPOSES[purpose];
  const payload = Math.max(wishes.payload ?? 0, 0);
  return {
    purpose,
    profile,
    payload,
    minutes: wishes.flightTime ?? profile.minutes,
    maximumSize: wishes.maximumSize ?? Infinity, // mm, tip to tip across the diagonal
    layouts: wishes.layout ? [wishes.layout] : profile.layouts,
    environment: wishes.environment ?? {},
    maximumMass: wishes.maximumMass ?? Infinity, // g, take-off mass
    catalogue: wishes.catalogue ?? [],
    parts: {
      esc: wishes.esc,
      flightController: wishes.flightController,
      receiver: wishes.receiver,
      video: wishes.video,
      gps: wishes.gps,
    },
  };
}

function buildDesign(goal, layoutType, motor, propeller, battery) {
  const wheelbase = Math.ceil(wheelbaseForPropeller(layoutType, propeller.diameter) / 5) * 5;
  const payload = [];
  if (goal.payload > 0) payload.push({ name: 'Yük', mass: goal.payload, position: [0, 0, -30] });
  // A drone is flown by its picture. Without a chosen video part a usual camera set is counted.
  const [cameraMass, cameraPower] = goal.profile.camera;
  if (!goal.parts.video)
    payload.push({ name: 'Kamera ve görüntü vericisi', mass: cameraMass, position: [0.12 * wheelbase, 0, 15] });
  const design = {
    version: 1,
    name: `${goal.profile.label} ${propeller.diameterInch}"`,
    purpose: goal.purpose,
    layout: { type: layoutType, wheelbase },
    frame: suggestFrame(goal.profile.frame, propeller.diameter, layoutType, goal.payload / 2000),
    motor: motor.id,
    propeller: propeller.id,
    battery: battery.id,
    esc: goal.parts.esc ?? '',
    flightController: goal.parts.flightController ?? '',
    receiver: goal.parts.receiver ?? '',
    payload,
    environment: {
      altitude: 0,
      temperature: 20,
      windSpeed: 0,
      gustIntensity: 0,
      windDirection: 0,
      ...goal.environment,
    },
  };
  if (goal.parts.video) design.video = goal.parts.video;
  else design.avionicsPower = cameraPower;
  if (goal.parts.gps) design.gps = goal.parts.gps;
  return design;
}

function propellerFits(goal, propeller) {
  const [low, high] = goal.profile.propellers;
  return (
    propeller.pairAvailable && !propeller.brushed && propeller.diameterInch >= low && propeller.diameterInch <= high
  );
}

function motorFits(motor, propeller) {
  return propeller.diameterInch >= motor.propellers[0] * 0.97 && propeller.diameterInch <= motor.propellers[1] * 1.03;
}

function batteryFits(battery, motor, motorCount) {
  if (battery.cells < motor.cells[0] || battery.cells > motor.cells[1]) return false;
  // A pack lighter than a third of the motors or heavier than five times them is never a good match
  const motorMass = motor.mass * motorCount;
  return battery.mass > 0.35 * motorMass && battery.mass < 5.5 * motorMass;
}

function quickCheck(goal, design) {
  const resolved = resolveDesign(design, { catalogue: goal.catalogue });
  if (resolved.mass * 1000 > goal.maximumMass) return null;
  const top = maximumThrust(resolved, { stateOfCharge: 0.9 });
  const ratio = (top.thrust * (1 - resolved.download)) / (resolved.mass * GRAVITY);
  if (ratio < goal.profile.thrustRatio[0]) return null;
  if (top.motorCurrent > 1.15 * resolved.motor.maximumCurrent) return null;
  if (top.batteryCurrent > resolved.battery.maximumCurrent) return null;
  const limit = resolved.items.propeller.maximumRpm;
  if (limit && top.rpm > limit) return null;
  const hover = solvePowertrain(resolved, hoverThrustNeeded(resolved), { stateOfCharge: 0.55 });
  if (hover === null || !hover.feasible || hover.motorTemperature > 75) return null;
  const minutes =
    dischargeAtPower(resolved.battery, hover.power, { reserve: RESERVE, temperature: 20, steps: 25 }).time / 60;
  return { resolved, ratio, hover, minutes, top };
}

// 0..1, one when the wish is met. More than the wish gives a small extra only.
function satisfaction(value, wanted) {
  const share = value / wanted;
  if (share >= 1) return 1 + 0.12 * Math.min(share - 1, 1);
  return share;
}

function scoreCandidate(goal, check) {
  const { weights, thrustRatio, calmLimit } = goal.profile;
  const { resolved, ratio, minutes, top } = check;
  const timeScore = satisfaction(minutes, goal.minutes) ** 2;
  const tooStrong = calmLimit && ratio > calmLimit;
  const thrustScore = tooStrong ? Math.max(0, 1 - 2 * (ratio / calmLimit - 1)) : satisfaction(ratio, thrustRatio[1]);
  const usualMass = 14 * (resolved.propeller.diameter / 0.0254) ** 1.9 + goal.payload; // g
  const massScore = 1 / (1 + (resolved.mass * 1000) / usualMass);
  const pitchSpeed = (top.rpm / 60) * resolved.propeller.pitch;
  const speedScore = Math.min(pitchSpeed / 45, 1.2);
  const total =
    weights.time * timeScore + weights.thrust * thrustScore + weights.mass * massScore + weights.speed * speedScore;
  const known = [resolved.items.motor, resolved.items.propeller, resolved.items.battery];
  const trust = known.reduce((sum, item) => sum + (item.confidence === 'typical' ? 0 : 0.02), 0);
  const grip = goal.profile.blades === resolved.propeller.blades ? 0.06 : 0;
  return total / (weights.time + weights.thrust + weights.mass + weights.speed) + trust + grip;
}

function describe(value, digits = 1) {
  return value.toLocaleString('tr-TR', { maximumFractionDigits: digits, useGrouping: false });
}

function explain(goal, resolved, performance) {
  const reasons = [];
  const tradeOffs = [];
  const minutes = performance.hover.minutes;
  if (minutes >= goal.minutes)
    reasons.push(`Havada ${describe(minutes, 0)} dakika kalır; istediğin ${describe(goal.minutes, 0)} dakikaydı.`);
  else
    tradeOffs.push(
      `Havada ${describe(minutes, 0)} dakika kalır; istediğin ${describe(goal.minutes, 0)} dakikaya yetmez.`,
    );
  reasons.push(`İtkisi ağırlığının ${describe(performance.thrustToWeight)} katı.`);
  if (performance.hover.throttle < 0.55)
    reasons.push(
      `Havada durmak için gazın %${describe(performance.hover.throttle * 100, 0)} kadarı yeter; rüzgâra pay kalır.`,
    );
  if (performance.hover.gramsPerWatt > 8)
    reasons.push(`Az güç harcar: her watt ${describe(performance.hover.gramsPerWatt)} gram kaldırır.`);
  if (goal.payload > 0)
    reasons.push(
      `${describe(goal.payload, 0)} g yükü taşır, ${describe(performance.payloadMargin * 1000, 0)} g daha payı var.`,
    );
  if (resolved.battery.chemistryId === 'liion')
    tradeOffs.push('Li-ion pil uzun uçurur ama ani güç vermez; sert uçuşa uygun değil.');
  if (resolved.propeller.blades > 2) tradeOffs.push('Üç kanat daha iyi tutunur, iki kanattan biraz fazla harcar.');
  if (performance.noise.level === 'gürültülü' || performance.noise.level === 'çok gürültülü')
    tradeOffs.push('Sesi yüksektir.');
  if (resolved.layout.rotors.length > 4) reasons.push('Motor sayısı fazla; biri durursa kontrollü inme şansı artar.');
  const doubtful = [resolved.items.motor, resolved.items.propeller, resolved.items.battery].filter(
    item => item.confidence === 'typical',
  );
  if (doubtful.length > 0)
    tradeOffs.push(
      `Sınıf değeriyle hesaplandı: ${doubtful.map(item => item.name).join(', ')}. Alacağın ürünün değerini gir.`,
    );
  return { reasons, tradeOffs };
}

// wishes: { purpose, payload g, flightTime min, maximumSize mm, maximumMass g, layout, environment, catalogue, esc, ... }
export function proposeCombinations(wishes = {}, limit = 5) {
  const goal = normaliseWishes(wishes);
  const candidates = [];
  let rejected = 0;
  for (const layoutType of goal.layouts) {
    const motorCount = rotorCount(layoutType);
    for (const propeller of PROPELLERS) {
      if (!propellerFits(goal, propeller)) continue;
      const size = wheelbaseForPropeller(layoutType, propeller.diameter) + propeller.diameter;
      if (size > goal.maximumSize) continue;
      for (const motor of MOTORS) {
        if (!motorFits(motor, propeller)) continue;
        for (const battery of BATTERIES) {
          if (!batteryFits(battery, motor, motorCount)) continue;
          const design = buildDesign(goal, layoutType, motor, propeller, battery);
          const check = quickCheck(goal, design);
          if (check === null) {
            rejected += 1;
            continue;
          }
          candidates.push({ design, check, score: scoreCandidate(goal, check) });
        }
      }
    }
  }
  candidates.sort((a, b) => b.score - a.score || keyOf(a.design).localeCompare(keyOf(b.design)));
  const chosen = pickDifferent(candidates, limit);
  const proposals = chosen.map((candidate, index) => {
    const { resolved } = candidate.check;
    const performance = analysePerformance(resolved, { reserve: RESERVE });
    return {
      rank: index + 1,
      score: candidate.score,
      design: candidate.design,
      performance,
      ...explain(goal, resolved, performance),
    };
  });
  return {
    purpose: goal.purpose,
    examined: candidates.length + rejected,
    suitable: candidates.length,
    proposals,
    advice: adviceFor(goal, proposals),
  };
}

function keyOf(design) {
  return `${design.layout.type}|${design.propeller}|${design.motor}|${design.battery}`;
}

// Every result has its own motor, and a battery is offered at most twice, so that the choices really differ
function pickDifferent(candidates, limit) {
  const chosen = [];
  for (const candidate of candidates) {
    const { motor, battery } = candidate.design;
    if (chosen.some(item => item.design.motor === motor)) continue;
    if (chosen.filter(item => item.design.battery === battery).length >= 2) continue;
    chosen.push(candidate);
    if (chosen.length === limit) break;
  }
  return chosen;
}

function adviceFor(goal, proposals) {
  if (proposals.length === 0)
    return ['Bu isteklere uyan parça bulunamadı. Boyutu büyüt, yükü azalt ya da başka bir amaç seç.'];
  const advice = [];
  if (proposals[0].performance.hover.minutes < goal.minutes) {
    advice.push('İstenen süreye ulaşan parça yok. Daha büyük pervane ve gövde süreyi en çok uzatan değişikliktir.');
  }
  return advice;
}
