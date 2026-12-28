// The project of the mode: one plain object, its undo history and everything calculated from it.

import { analysePerformance, resolveDesign, wheelbaseForPropeller } from '../engine/index.js';
import { buildWiring } from '../electronics/wiring.js';
import { checkWiring } from '../electronics/checks.js';
import { buildAirframe } from '../airframe.js';
import { flightDesign, partOf, wiringDesign, wiringOptions } from '../parts.js';

export const PROJECT_VERSION = 1;
const HISTORY_LIMIT = 60;

export function createProject() {
  return {
    version: PROJECT_VERSION,
    step: 'purpose',
    wishes: {
      purpose: 'learning',
      payload: 0,
      flightTime: null,
      maximumSize: null,
      maximumMass: null,
      windSpeed: 5,
      altitude: 0,
      temperature: 20,
    },
    design: null,
    done: {},
  };
}

/** Accepts saved data of any age; returns a usable project. */
export function readProject(data) {
  const fresh = createProject();
  if (!data || typeof data !== 'object' || data.version > PROJECT_VERSION) return fresh;
  const project = { ...fresh, ...data, wishes: { ...fresh.wishes, ...data.wishes }, done: { ...data.done } };
  if (project.design) {
    try {
      resolveDesign(flightDesign(project.design));
    } catch {
      project.design = null;
      project.step = 'purpose';
    }
  }
  return project;
}

export function calculate(design) {
  const resolved = resolveDesign(flightDesign(design));
  const performance = analysePerformance(resolved);
  return { resolved, performance, airframe: buildAirframe(resolved, design) };
}

export function calculateWiring(design, performance) {
  const wiring = buildWiring(wiringDesign(design), wiringOptions(design, performance));
  return { wiring, findings: checkWiring(wiring) };
}

/** Grows the frame when the propellers would touch each other. */
export function fitFrame(design) {
  const propeller = partOf(design, 'propeller');
  const needed = Math.ceil(wheelbaseForPropeller(design.layout.type, propeller.diameter) / 5) * 5;
  if (design.layout.wheelbase >= needed) return design;
  return { ...design, layout: { ...design.layout, wheelbase: needed } };
}

/** Thickens the arms step by step until they are strong enough. */
export function strengthenArms(design) {
  let next = design;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const { performance } = calculate(next);
    if (!performance.warnings.some(warning => warning.id === 'arm-weak')) return next;
    const { frame } = next;
    next =
      frame.armProfile === 'tube'
        ? { ...next, frame: { ...frame, armWidth: frame.armWidth + 2 } }
        : {
            ...next,
            frame: { ...frame, armThickness: (frame.armThickness ?? 5) + 0.5, armWidth: (frame.armWidth ?? 12) + 0.5 },
          };
  }
  return next;
}

export function createStore(data, save) {
  let project = readProject(data);
  let results = null;
  let wiring = null;
  let past = [];
  let future = [];
  const listeners = new Set();

  function refresh() {
    results = project.design ? calculate(project.design) : null;
    wiring = null;
  }

  /** Like shared/history.js: what cannot be saved is not accepted, and the screen goes back to the old values. */
  function commit(next, steps = { past, future }) {
    const kept = save(next) !== false;
    if (kept) {
      project = next;
      ({ past, future } = steps);
      refresh();
    }
    for (const listener of listeners) listener();
    return kept;
  }

  function update(changes) {
    const next = { ...project, ...changes };
    if (JSON.stringify(next) === JSON.stringify(project)) return true;
    return commit(next, { past: [...past, project].slice(-HISTORY_LIMIT), future: [] });
  }

  refresh();
  return {
    get project() {
      return project;
    },
    get design() {
      return project.design;
    },
    get results() {
      return results;
    },
    get wiring() {
      if (!wiring && project.design) wiring = calculateWiring(project.design, results.performance);
      return wiring;
    },
    update,
    setDesign: design => update({ design }),
    setWishes: wishes => update({ wishes: { ...project.wishes, ...wishes } }),
    /** Moving between steps is saved, but it is not something to undo. */
    goTo(step) {
      commit({ ...project, step });
    },
    setDone(id, value) {
      const next = { ...project, done: { ...project.done, [id]: value } };
      if (save(next) !== false) project = next;
    },
    undo() {
      if (!past.length) return false;
      return commit({ ...past.at(-1), step: project.step }, { past: past.slice(0, -1), future: [...future, project] });
    },
    redo() {
      if (!future.length) return false;
      return commit(
        { ...future.at(-1), step: project.step },
        { past: [...past, project], future: future.slice(0, -1) },
      );
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
