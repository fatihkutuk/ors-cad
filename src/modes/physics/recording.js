// Remembers a run: where every body was, how fast, and how far the table leaned. No DOM.

import { dot, inverse, length, rotate, scale, subtract, turnBetween } from './vector.js';
import { gravityOn } from './world.js';

// Kept for each second. The engine turns nothing by more than 45 degrees in a step, so there is at most half a turn between two
export const FRAMES = 120;
const LONGEST = 300; // seconds
const LARGEST = 20_000_000; // numbers, 80 MB

export function createRecording(simulation) {
  const { ids, values } = simulation;
  const every = Math.max(1, Math.round(1 / (FRAMES * simulation.step)));
  const size = ids.length * values;
  const seconds = every * simulation.step;
  const limit = Math.floor(Math.min(LONGEST / seconds, LARGEST / Math.max(1, size)));
  let data = new Float32Array(size * 1024);
  let tilts = [];
  let steps = 0;

  function add() {
    const count = tilts.length;
    if ((count + 1) * size > data.length) {
      const larger = new Float32Array(data.length * 2);
      larger.set(data);
      data = larger;
    }
    simulation.read(data, count * size);
    tilts.push(simulation.tilt);
  }
  add();

  return {
    ids,
    seconds,
    get count() {
      return tilts.length;
    },
    get duration() {
      return (tilts.length - 1) * seconds;
    },
    get isFull() {
      return tilts.length >= limit;
    },
    /** Call after every step of the simulation. */
    follow() {
      steps += 1;
      if (steps % every === 0 && tilts.length < limit) add();
    },
    tiltAt: time => tilts[Math.min(tilts.length - 1, Math.max(0, Math.round(time / seconds)))],
    /** { place, turn, speed, spin } of a body at a time, between two frames when needed. */
    at(time, id) {
      const body = ids.indexOf(id);
      const position = Math.min(tilts.length - 1, Math.max(0, time / seconds));
      const frame = Math.min(tilts.length - 1, Math.floor(position + 1e-6));
      const share = Math.max(0, position - frame);
      const first = frame * size + body * values;
      const second = share > 0 ? first + size : first;
      const sign =
        data[first + 3] * data[second + 3] +
          data[first + 4] * data[second + 4] +
          data[first + 5] * data[second + 5] +
          data[first + 6] * data[second + 6] <
        0
          ? -1
          : 1;
      const mix = (offset, flip = 1) => data[first + offset] * (1 - share) + data[second + offset] * share * flip;
      const turn = [3, 4, 5, 6].map(offset => mix(offset, sign));
      const norm = Math.hypot(...turn) || 1;
      return {
        place: [mix(0), mix(1), mix(2)],
        turn: turn.map(value => value / norm),
        speed: [mix(7), mix(8), mix(9)],
        spin: [mix(10), mix(11), mix(12)],
      };
    },
  };
}

/** Which way is down on a leaning table, as a unit direction. */
export const downOn = ({ tilt, direction }) => gravityOn({ gravity: 1, tilt, direction });

/** The turn that brings the leaning table into the room, where down is -z. */
export const tableTurn = lean => turnBetween(downOn(lean), [0, 0, -1]);

/**
 * What a person reads for one body. state: at() of a recording. body: of the scene. base: a point of the floor.
 * speed in m/s, spin in turns a minute, height of the centre of mass in mm, energies in mJ.
 */
export function readings(state, body, { gravity, tilt, direction, base }) {
  const height = -dot(subtract(state.place, base), downOn({ tilt, direction }));
  const spin = rotate(inverse(state.turn), state.spin);
  const turning = spin.reduce((sum, value, row) => sum + value * dot(body.inertia[row], spin), 0) * 1e-6;
  return {
    speed: length(state.speed),
    spin: (length(state.spin) * 60) / (2 * Math.PI),
    height,
    kinetic: body.fixed ? 0 : ((body.mass * dot(state.speed, state.speed) + turning) / 2) * 1000,
    potential: body.mass * gravity * height,
  };
}

/** A direction on the screen, given in the room, in the axes of the table. */
export const toTable = (lean, vector) => rotate(inverse(tableTurn(lean)), vector);

/** The impulse that would give a body a speed in a direction. */
export const impulseFor = (body, direction, speed) => scale(direction, body.mass * speed);
