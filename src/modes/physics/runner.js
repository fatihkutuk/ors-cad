// Plays a scene: runs the engine as far as the clock asks, remembers the run and shows any moment of it. No DOM.

import { createRecording } from './recording.js';
import { angleBetween, inverse, length, multiply, rotate, subtract } from './vector.js';
import { createSimulation } from './world.js';

const BUDGET = 14; // ms of engine work in one picture
const QUIET = { speed: 0.004, spin: 0.12, seconds: 0.8 };
const CREEP = { way: 0.4, turn: 0.02 }; // mm and radians in that time: slow, but on the move
const MOTOR_SHARE = 0.1; // a motor that makes this share of its speed is running, a slower one is held up
const FALLEN = 3000; // mm below the start: nothing will stop this fall

/**
 * onStop(reason) runs when playing ends by itself: 'rest' (it moved and came to rest), 'still' (nothing moved at all),
 * 'falling' (no floor), 'full' (the recording is as long as it may be) or 'end' (the end of a recorded trial).
 */
export function createRunner(engine, { onStop, now = () => performance.now() } = {}) {
  let scene = null;
  let simulation = null;
  let recording = null;
  let time = 0;
  let playing = false;
  let speed = 1;
  let slow = 0; // share of the wanted speed that was missed lately
  let quiet = 0;
  let calm = null; // the state when it became quiet
  let moved = false;
  let state = null;
  let start = null;
  let settled = false; // it ended by itself: playing again shows the run from the start

  const isMoving = body => !body.fixed;

  function drop() {
    simulation?.free();
    simulation = null;
  }

  function begin() {
    drop();
    simulation = createSimulation(engine, scene);
    recording = createRecording(simulation);
    state = new Float64Array(simulation.ids.length * simulation.values);
    start = simulation.read(new Float64Array(state.length));
    time = 0;
    quiet = 0;
    moved = false;
    settled = false;
    slow = 0;
  }

  function stop(reason) {
    playing = false;
    onStop?.(reason);
  }

  const poseIn = (values, id) => {
    const at = simulation.ids.indexOf(id) * simulation.values;
    return { place: [...values.subarray(at, at + 3)], turn: [...values.subarray(at + 3, at + 7)] };
  };

  /** Did a slow motor or a slow part get anywhere since everything became quiet? */
  function isCreeping() {
    const parts = scene.bodies.filter(isMoving).some(({ id }) => {
      const [then, now] = [calm, state].map(values => poseIn(values, id));
      return length(subtract(now.place, then.place)) > CREEP.way || angleBetween(now.turn, then.turn) > CREEP.turn;
    });
    if (parts) return true;
    return scene.joints.some(({ first, second, type, motor }) => {
      if (!motor?.speed) return false;
      // The first part as the second one sees it
      const [then, now] = [calm, state].map(values => {
        const { place, turn } = poseIn(values, first);
        if (second === null) return { place, turn };
        const base = poseIn(values, second);
        const back = inverse(base.turn);
        return { place: rotate(back, subtract(place, base.place)), turn: multiply(back, turn) };
      });
      const way = type === 'slider' ? length(subtract(now.place, then.place)) : angleBetween(now.turn, then.turn);
      return way > MOTOR_SHARE * Math.abs(motor.speed) * quiet;
    });
  }

  /** Looks at the last step: reason to stop, or null. */
  function judge() {
    simulation.read(state);
    let fast = false;
    let away = Infinity;
    scene.bodies.forEach((body, index) => {
      if (!isMoving(body)) return;
      const at = index * simulation.values;
      if (
        Math.hypot(state[at + 7], state[at + 8], state[at + 9]) > QUIET.speed ||
        Math.hypot(state[at + 10], state[at + 11], state[at + 12]) > QUIET.spin
      )
        fast = true;
      if (Math.hypot(...[0, 1, 2].map(axis => state[at + axis] - start[at + axis])) > 0.5) moved = true;
      away = Math.min(away, start[at + 2] - state[at + 2]);
    });
    if (fast) moved = true;
    if (!fast && quiet === 0) calm = state.slice();
    quiet = fast ? 0 : quiet + simulation.step;
    if (quiet > QUIET.seconds && isCreeping()) {
      quiet = 0;
      moved = true;
    }
    if (recording.isFull) return 'full';
    if (!scene.floor && away > FALLEN && away < Infinity) return 'falling';
    return quiet > QUIET.seconds ? (moved ? 'rest' : 'still') : null;
  }

  /** Runs the engine until `target` seconds, but no longer than the budget. Returns a reason to stop, or null. */
  function reach(target, budget = BUDGET) {
    const from = now();
    while (recording.duration < target - 1e-9) {
      simulation.advance();
      recording.follow();
      const reason = judge();
      if (reason) return reason;
      if (now() - from > budget) return null;
    }
    return null;
  }

  return {
    engine,
    get scene() {
      return scene;
    },
    get recording() {
      return recording;
    },
    get time() {
      return time;
    },
    get playing() {
      return playing;
    },
    get speed() {
      return speed;
    },
    set speed(value) {
      speed = value;
    },
    /** True while the computer cannot keep up. */
    get isSlow() {
      return slow > 0.25;
    },
    /** A finished trial is only shown again; nothing can be touched in it. */
    get isTrial() {
      return Boolean(recording) && !simulation;
    },
    load(next) {
      playing = false;
      scene = next;
      begin();
    },
    loadTrial(trial) {
      drop();
      ({ scene, recording } = trial);
      time = 0;
      playing = true;
    },
    rewind() {
      playing = false;
      begin();
    },
    play() {
      if (!recording || playing) return;
      if ((!simulation || settled) && time >= recording.duration - 1e-9) time = 0;
      if (simulation && recording.isFull && time >= recording.duration) return onStop?.('full');
      quiet = 0;
      playing = true;
    },
    pause() {
      playing = false;
    },
    /** One recorded picture further. */
    step() {
      playing = false;
      if (!recording) return;
      const target = time + recording.seconds;
      if (simulation && !recording.isFull) reach(target);
      settled = false;
      time = Math.min(target, recording.duration);
    },
    /** Shows a moment that already happened. */
    seek(moment) {
      playing = false;
      time = Math.max(0, Math.min(recording.duration, moment));
    },
    /** Call before every picture. Returns true when something should be drawn again. */
    frame(seconds) {
      if (!playing) return false;
      const target = time + seconds * speed;
      let reason = null;
      if (simulation && !settled) reason = reach(target);
      else if (target >= recording.duration) reason = 'end';
      const shown = Math.min(target, recording.duration);
      const missed = reason ? 0 : 1 - (shown - time) / Math.max(1e-9, target - time);
      slow += (missed - slow) * 0.05;
      time = reason ? recording.duration : shown;
      if (reason) {
        settled = Boolean(simulation);
        stop(reason);
      }
      return true;
    },
    /** Pull and knock act on the newest moment, so the clock goes there first. */
    hold(id, point) {
      if (!simulation) return false;
      if (id !== null) time = recording.duration;
      quiet = 0;
      settled = false;
      return simulation.hold(id, point);
    },
    moveHold(point) {
      quiet = 0;
      simulation?.moveHold(point);
    },
    hit(id, point, impulse) {
      if (!simulation) return false;
      time = recording.duration;
      quiet = 0;
      settled = false;
      return simulation.hit(id, point, impulse);
    },
    /** Pairs that are inside each other at the start. */
    overlaps() {
      const trial = createSimulation(engine, { ...scene, joints: [] });
      trial.advance();
      const skip = new Set(
        [
          ...scene.ignored,
          ...scene.joints
            .filter(joint => !joint.contacts && joint.second !== null)
            .map(joint => [joint.first, joint.second]),
        ].map(pair => [...pair].sort().join('/')),
      );
      const found = trial.overlaps().filter(({ first, second }) => {
        const fixed = [first, second].every(id => id === null || scene.bodies.find(body => body.id === id).fixed);
        return !fixed && !skip.has([first, second].sort().join('/'));
      });
      trial.free();
      return found;
    },
    dispose: drop,
  };
}
