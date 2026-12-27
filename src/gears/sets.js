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

function cycloidHome(el, { floor, h, ecc }) {
  const up = el.n;
  const seat = floor + PLAY;
  if (el.tip === 'cycloidHousing') return { o: el.o, n: up, e: el.e };
  if (el.tip === 'cycloidCam') return { o: add(el.o, up, -seat), n: up, e: el.e };
  if (el.tip === 'cycloidDisc') return { o: add(add(el.o, up, -seat), el.e, -ecc), n: up, e: el.e };
  const n = up.map(v => -v);
  return { o: add(el.o, n, -(floor + h + 0.3 + PLAY + OUTPUT_PLATE)), n, e: el.e };
}

/**
 * New nodes that complete the set of the given part.
 * make(tur, p) creates a node, elementOf(node) reads its gear element, u is the wanted direction
 */
export function completeSet(node, el, values, { make, elementOf, u, only = null, deg }) {
  const wanted = (SET_OF[node.tur] || []).filter(t => !only || only.includes(t));
  if (!el.tip.startsWith('cycloid')) {
    return wanted.map(tur => {
      const fresh = make(tur, sharedParams(tur, values));
      const mate = elementOf(fresh);
      return moveNode(fresh, motionBetween(mate, seatFrame(el, mate, u)), deg);
    });
  }
  const size = { floor: 3, h: values.h, ecc: values.ecc };
  const frames = cycloidFrames(cycloidHome(el, size), size);
  return wanted.map(tur => {
    const fresh = make(tur, sharedParams(tur, values));
    return moveNode(fresh, motionBetween(elementOf(fresh), frames[tur]), deg);
  });
}

const SHARED = {
  geneva: ['n', 'a', 'h', 'pin', 'mil', 'gap'],
  ratchet: ['d', 'n', 'h'],
  cycloid: ['pins', 'radius', 'pinD', 'ecc', 'h', 'camD', 'mil', 'holes', 'holeD', 'gap'],
};

/** Sizes that every member of the set must have in common */
export function sharedParams(tur, values) {
  const family = tur.startsWith('cycloid') ? 'cycloid' : tur.startsWith('geneva') ? 'geneva' : 'ratchet';
  return Object.fromEntries(SHARED[family].map(k => [k, values[k]]));
}

