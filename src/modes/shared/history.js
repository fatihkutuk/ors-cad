// The project of a mode: one plain object with undo. No DOM.

const HISTORY_LIMIT = 80;

/** project: plain JSON data. save(project) is called after every change. */
export function createStore(project, save) {
  let current = project;
  let past = [];
  let future = [];
  const listeners = new Set();

  function show(next) {
    current = next;
    save(current);
    for (const listener of listeners) listener(current);
  }

  return {
    get project() {
      return current;
    },
    /** changes: fields to replace, or a function that returns them. One call is one undo step. */
    update(changes) {
      const next = { ...current, ...(typeof changes === 'function' ? changes(current) : changes) };
      if (JSON.stringify(next) === JSON.stringify(current)) return;
      past = [...past, current].slice(-HISTORY_LIMIT);
      future = [];
      show(next);
    },
    /** Saved, but not something to undo: the open tab, the chosen part. */
    note(changes) {
      show({ ...current, ...changes });
    },
    undo() {
      if (!past.length) return;
      future = [...future, current];
      const next = past.at(-1);
      past = past.slice(0, -1);
      show(next);
    },
    redo() {
      if (!future.length) return;
      past = [...past, current];
      const next = future.at(-1);
      future = future.slice(0, -1);
      show(next);
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
