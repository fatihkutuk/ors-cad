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

  function commit(next) {
    project = next;
    refresh();
    save(project);
    for (const listener of listeners) listener();
  }

  function update(changes) {
    const next = { ...project, ...changes };
    if (JSON.stringify(next) === JSON.stringify(project)) return;
    past.push(project);
    if (past.length > HISTORY_LIMIT) past.shift();
    future = [];
    commit(next);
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
      project = { ...project, step };
      save(project);
      for (const listener of listeners) listener();
    },
    setDone(id, value) {
      project = { ...project, done: { ...project.done, [id]: value } };
      save(project);
    },
    undo() {
      if (!past.length) return false;
      future.push(project);
      commit({ ...past.pop(), step: project.step });
      return true;
    },
    redo() {
      if (!future.length) return false;
      past.push(project);
      commit({ ...future.pop(), step: project.step });
      return true;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
