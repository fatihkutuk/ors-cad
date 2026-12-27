// Shared designs and a small random generator for the drone electronics tests.
export const MOTOR = {
  id: 'm',
  name: '2207 1960KV',
  kv: 1960,
  maxCurrent: 38,
  maxCells: 6,
  mount: [16, 16],
  shaft: 5,
  mass: 33,
  poles: 14,
};
export const BATTERY = {
  id: 'b',
  name: '6S 1300',
  cells: 6,
  capacity: 1300,
  dischargeC: 120,
  connector: 'XT60',
  chemistry: 'LiPo',
  mass: 200,
};
export const PROPELLER = { id: 'p', name: '5,1 inç', diameterIn: 5.1, pitchIn: 4.1, mass: 4 };

export const QUAD = {
  version: 1,
  name: 'Deneme',
  purpose: 'freestyle',
  layout: { type: 'quad-x', wheelbase: 225 },
  frame: {},
  motor: MOTOR,
  propeller: PROPELLER,
  battery: BATTERY,
  esc: 'speedybee-bls-55a',
  flightController: 'speedybee-f405-v4',
  receiver: 'radiomaster-rp1-v2',
  video: 'dji-o3-air-unit',
  gps: 'matek-m10-5883',
};

export function change(patch) {
  return { ...QUAD, ...patch };
}

export function randomizer(seed) {
  let state = seed;
  const next = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return { next, pick: list => list[Math.floor(next() * list.length)] };
}
