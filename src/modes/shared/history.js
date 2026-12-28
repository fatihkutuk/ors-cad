// The project of a mode: one plain object with undo. No DOM.

const HISTORY_LIMIT = 80;

/**
 * project: plain JSON data. save(project) is called with every change; when it answers false the change is not made,
 * so that the screen never shows something that would be lost.
 */
export function createStore(project, save) {
  let current = project;
  let past = [];
  let future = [];
  const listeners = new Set();

  /** Returns false when the change was refused. Listeners hear it too: a control on screen goes back to its old value. */
  function show(next, steps = { past, future }) {
    const kept = save(next) !== false;
    if (kept) {
      current = next;
      ({ past, future } = steps);
    }
    for (const listener of listeners) listener(current);
    return kept;
  }

  return {
    get project() {
      return current;
    },
    /** changes: fields to replace, or a function that returns them. One call is one undo step. Returns false when refused. */
    update(changes) {
      const next = { ...current, ...(typeof changes === 'function' ? changes(current) : changes) };
      if (JSON.stringify(next) === JSON.stringify(current)) return true;
      return show(next, { past: [...past, current].slice(-HISTORY_LIMIT), future: [] });
    },
    /** Saved, but not something to undo: the open tab, the chosen part. */
    note(changes) {
      return show({ ...current, ...changes });
    },
    undo() {
      if (!past.length) return;
      show(past.at(-1), { past: past.slice(0, -1), future: [...future, current] });
    },
    redo() {
      if (!future.length) return;
      show(future.at(-1), { past: [...past, current], future: future.slice(0, -1) });
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
