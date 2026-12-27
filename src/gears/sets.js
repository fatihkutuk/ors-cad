// Adds the missing parts of a drive that only works as a set: Geneva, ratchet, cycloidal drive.
import { add } from './links.js';
import { seatFrame, motionBetween, moveNode } from './place.js';

export const SET_OF = {
  genevaDriver: ['genevaWheel'],
  genevaWheel: ['genevaDriver'],
  ratchetWheel: ['pawl'],
  pawl: ['ratchetWheel'],
  cycloidHousing: ['cycloidCam', 'cycloidDisc', 'cycloidOutput'],
  cycloidCam: ['cycloidHousing', 'cycloidDisc', 'cycloidOutput'],
  cycloidDisc: ['cycloidHousing', 'cycloidCam', 'cycloidOutput'],
  cycloidOutput: ['cycloidHousing', 'cycloidCam', 'cycloidDisc'],
};

const PLAY = 0.15; // axial play between parts that slide on each other
const OUTPUT_PLATE = 4;

/** Frames of all four cycloidal parts for a housing that stands at { o, n, e } */
function cycloidFrames(home, { floor, h, ecc }) {
  const seat = floor + PLAY;
  return {
    cycloidHousing: home,
    cycloidCam: { ...home, o: add(home.o, home.n, seat) },
    cycloidDisc: { ...home, o: add(add(home.o, home.n, seat), home.e, ecc) },
    // the output lies upside down on top, its pins hang into the disc
    cycloidOutput: { o: add(home.o, home.n, floor + h + 0.3 + PLAY + OUTPUT_PLATE), n: home.n.map(v => -v), e: home.e },
  };
}

function cycloidHome(element, { floor, h, ecc }) {
  const up = element.n;
  const seat = floor + PLAY;
  if (element.kind === 'cycloidHousing') return { o: element.o, n: up, e: element.e };
  if (element.kind === 'cycloidCam') return { o: add(element.o, up, -seat), n: up, e: element.e };
  if (element.kind === 'cycloidDisc')
    return { o: add(add(element.o, up, -seat), element.e, -ecc), n: up, e: element.e };
  const n = up.map(v => -v);
  return { o: add(element.o, n, -(floor + h + 0.3 + PLAY + OUTPUT_PLATE)), n, e: element.e };
}

/**
 * New nodes that complete the set of the given part.
 * make(tur, p) creates a node, elementOf(node) reads its gear element, u is the wanted direction
 */
export function completeSet(node, element, values, { make, elementOf, u, only = null, vars }) {
  const wanted = (SET_OF[node.type] || []).filter(t => !only || only.includes(t));
  if (!element.kind.startsWith('cycloid')) {
    return wanted.map(type => {
      const fresh = make(type, sharedParams(type, values));
      const mate = elementOf(fresh);
      return moveNode(fresh, motionBetween(mate, seatFrame(element, mate, u)), vars);
    });
  }
  const size = { floor: 3, h: values.h, ecc: values.ecc };
  const frames = cycloidFrames(cycloidHome(element, size), size);
  return wanted.map(type => {
    const fresh = make(type, sharedParams(type, values));
    return moveNode(fresh, motionBetween(elementOf(fresh), frames[type]), vars);
  });
}

const SHARED = {
  genevaDrive: ['n', 'a', 'h', 'pin', 'shaft', 'gap'],
  ratchet: ['d', 'n', 'h'],
  cycloid: ['pins', 'radius', 'pinD', 'ecc', 'h', 'camD', 'shaft', 'holes', 'holeD', 'gap'],
};

/** Sizes that every member of the set must have in common */
export function sharedParams(type, values) {
  const family = type.startsWith('cycloid') ? 'cycloid' : /^geneva/.test(type) ? 'genevaDrive' : 'ratchet';
  return Object.fromEntries(SHARED[family].map(k => [k, values[k]]));
}
