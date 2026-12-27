// The sketch being edited: shapes, constraints and undo history. DOM-free.
// Every edit goes through here, so relations are always re-solved before a change becomes visible.
import { makeLine, rotateShape } from './shapeMath.js';
import {
  addConstraint,
  freedom,
  lockedShapes,
  pruneConstraints,
  refKind,
  remapConstraints,
  setDimension,
  solve,
  withoutShape,
} from './constraints.js';
import { round6 } from './geometry.js';
import { offsetShape } from './offset.js';
import { nextShapeId, normalizeShape } from './shapes.js';
import { trim } from './trim.js';

const HISTORY_LIMIT = 80;

// Gives every shape its own id; old files have none
function withIds(shapes) {
  const seen = new Set();
  let next = nextShapeId(shapes);
  return shapes.map(s => {
    if (typeof s.id === 'number' && !seen.has(s.id)) {
      seen.add(s.id);
      return s;
    }
    return { ...s, id: next++ };
  });
}

export const pointsOf = s => s.n || (s.m ? [s.m] : [s.a, s.b]);

export function translate(shape, dx, dy) {
  const copy = structuredClone(shape);
  for (const p of pointsOf(copy)) {
    p[0] = round6(p[0] + dx);
    p[1] = round6(p[1] + dy);
  }
  return copy;
}

export function mirror(shape, axis) {
  const copy = structuredClone(shape);
  for (const p of pointsOf(copy)) p[axis] = -p[axis] || 0;
  if (copy.n) copy.n = copy.n.map(p => (p[2] ? [p[0], p[1], -p[2]] : p));
  if (copy.k) copy.angle = axis ? -(copy.angle || 0) : 180 - (copy.angle || 0);
  return normalizeShape(copy);
}

export function createSketch(source) {
  const shapes = withIds(structuredClone(source?.shapes || []));
  let state = { shapes, constraints: pruneConstraints(shapes, structuredClone(source?.constraints || [])) };
  let past = [];
  let future = [];
  let before = null;

  const snapshot = () => JSON.stringify(state);
  const initial = snapshot();
  const shapeAt = id => state.shapes.find(s => s.id === id);
  const isRelated = id => state.constraints.some(c => c.refs.some(r => r[0] === id));

  // begin/end bracket a drag, change wraps a single edit; both make one undo step
  function begin() {
    before = snapshot();
  }
  function end() {
    if (before !== null && before !== snapshot()) {
      past.push(before);
      if (past.length > HISTORY_LIMIT) past.shift();
      future = [];
    }
    before = null;
  }
  function change(edit) {
    begin();
    try {
      return edit();
    } finally {
      end();
    }
  }
  function step(from, to) {
    if (!from.length) return false;
    to.push(snapshot());
    state = JSON.parse(from.pop());
    return true;
  }

  // Puts a changed shape in place and lets the others follow. Returns false (and changes nothing) when the relations do not allow it.
  function replace(shape, { held = [[shape.id]], constraints = state.constraints } = {}) {
    const list = state.shapes.map(s => (s.id === shape.id ? normalizeShape(shape) : s));
    const kept = pruneConstraints(list, constraints);
    const result = solve(list, kept, { held });
    if (!result.ok) return false;
    state = { shapes: result.shapes, constraints: kept };
    return true;
  }

  // A turned rectangle becomes a closed line; its relations move along and its right angles become real relations
  function rotate(original, angle) {
    const turned = { ...rotateShape(original, angle), id: original.id };
    if (original.type !== 'rect' || !isRelated(original.id)) return replace(turned);
    if (turned.type === 'rect') {
      const quarter = ((Math.round(angle / 90) % 4) + 4) % 4;
      const map = r => ({ ref: r[0] === original.id ? [r[0], r[1], (r[2] + quarter) % 4] : r });
      return replace(turned, { constraints: remapConstraints(state.constraints, map) });
    }
    const rounded = makeLine(original).n.length === 8;
    const map = r => {
      if (r[0] !== original.id) return { ref: r };
      if (!rounded) return { ref: r };
      return r[1] === 'edge' ? { ref: [r[0], 'edge', r[2] * 2] } : null;
    };
    const edge = i => [original.id, 'edge', i];
    const stride = rounded ? 2 : 1;
    const shape = [0, 1, 2].map(i => ({ type: 'perpendicular', refs: [edge(i * stride), edge((i + 1) * stride)] }));
    if (rounded) for (let i = 0; i < 7; i++) shape.push({ type: 'tangent', refs: [edge(i), edge(i + 1)] });
    return replace(turned, { constraints: [...remapConstraints(state.constraints, map), ...shape] });
  }

  return {
    // The whole state can be kept and put back, e.g. when a drag step is refused
    get state() {
      return state;
    },
    set state(value) {
      state = value;
    },
    get shapes() {
      return state.shapes;
    },
    get constraints() {
      return state.constraints;
    },
    get canUndo() {
      return past.length > 0;
    },
    get canRedo() {
      return future.length > 0;
    },
    get isChanged() {
      return snapshot() !== initial;
    },
    begin,
    end,
    change,
    // Back to the start of the current drag
    restart() {
      state = JSON.parse(before);
    },
    undo: () => step(past, future),
    redo: () => step(future, past),
    shapeAt,
    isRelated,
    replace,
    rotate,
    kindOf: ref => refKind(state.shapes, ref),
    freedom: () => freedom(state.shapes, state.constraints),
    locked: () => lockedShapes(state.shapes, state.constraints),

    // The saved form; old documents stay exactly as they were apart from the ids
    value() {
      const constraints = state.constraints.length ? { constraints: state.constraints } : {};
      return { shapes: state.shapes, ...constraints };
    },
    add(shape) {
      const id = nextShapeId(state.shapes);
      state = { ...state, shapes: [...state.shapes, { ...normalizeShape(shape), id }] };
      return id;
    },
    remove(id) {
      state = { shapes: state.shapes.filter(s => s.id !== id), constraints: withoutShape(state.constraints, id) };
    },
    // The copy keeps the relations inside the shape, not the ones to its neighbours
    duplicate(id, dx = 10) {
      const copy = nextShapeId(state.shapes);
      const own = state.constraints.filter(c => c.type !== 'fixed' && c.refs.every(r => r[0] === id));
      state = {
        shapes: [...state.shapes, { ...translate(shapeAt(id), dx, 0), id: copy }],
        constraints: [...state.constraints, ...own.map(c => ({ ...c, refs: c.refs.map(r => [copy, r[1], r[2]]) }))],
      };
      return copy;
    },
    setHole(id, isHole) {
      const shapes = state.shapes.map(s => {
        if (s.id !== id) return s;
        const { hole, ...rest } = s;
        return isHole ? { ...rest, hole: true } : rest;
      });
      state = { ...state, shapes };
    },
    relate(type, refs, value) {
      state = addConstraint(state.shapes, state.constraints, type, refs, value);
      return state.constraints.length - 1;
    },
    setDimension(index, value) {
      state = setDimension(state.shapes, state.constraints, index, value);
    },
    unrelate(index) {
      state = { ...state, constraints: state.constraints.filter((_, i) => i !== index) };
    },
    trim(cut) {
      const shape = state.shapes[cut.index];
      let { constraints } = state;
      // Without its fourth side a rectangle is only a line: real relations keep its sides level from now on
      if (shape.type === 'rect') {
        const level = [0, 1, 2, 3].map(i => ({
          type: i % 2 ? 'vertical' : 'horizontal',
          refs: [[shape.id, 'edge', i]],
        }));
        constraints = [...constraints, ...level];
      }
      const cutState = trim(state.shapes, constraints, cut);
      state = { shapes: cutState.shapes, constraints: pruneConstraints(cutState.shapes, cutState.constraints) };
    },
    offset(id, distance, options) {
      const made = offsetShape(shapeAt(id), distance, options);
      return made.map(s => this.add(options?.hole && !s.isOpen ? { ...s, hole: true } : s));
    },
  };
}
