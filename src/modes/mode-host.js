// Opens and closes the modes and is the only link between a mode and the CAD screen.
// A mode gets plain functions; it never sees the document, the selection or the undo history.

import { MODES } from './registry.js';
import { fits, readModes } from './mode-data.js';

/**
 * app: { save(), status(text, isError), theme(), beforeOpen(): boolean, addSolids({ name, solids }), readParts(), suggestName(name), changed() }.
 */
export function createModeHost(app) {
  let stored = {}; // data of every mode of the open design
  let current = null; // { id, screen }
  let opening = 0;
  let picture = null;

  function close() {
    opening += 1;
    if (!current) return;
    picture = current.screen.snapshot?.() ?? picture;
    current.screen.close();
    current = null;
    for (const child of document.body.children) child.inert = false;
    app.changed();
  }

  function createHost(mode) {
    const entry = stored[mode.id];
    return {
      data: entry && entry.version <= mode.version ? structuredClone(entry.data) : null,
      save(data) {
        if (!fits(data)) {
          app.status('Bu değişiklik yapılmadı: çalışma dosyaya sığmayacak kadar büyüdü. Kullanmadıklarını sil', true);
          return false;
        }
        stored = { ...stored, [mode.id]: { version: mode.version, data: structuredClone(data) } };
        app.save();
        return true;
      },
      theme: app.theme,
      addToCad: app.addSolids,
      readParts: app.readParts,
      suggestName: app.suggestName,
      leave: close,
    };
  }

  async function open(id) {
    const mode = MODES.find(item => item.id === id);
    if (!mode || current?.id === id || !app.beforeOpen()) return;
    close();
    const attempt = opening;
    if (stored[id]?.version > mode.version)
      return app.status('Bu tasarım daha yeni bir Örs ile yapılmış. Sayfayı yenile', true);
    try {
      const openMode = await mode.load();
      if (attempt !== opening) return;
      const behind = [...document.body.children];
      current = { id, screen: openMode(createHost(mode)) };
      for (const child of behind) child.inert = true;
      app.changed();
    } catch (error) {
      console.error(error);
      app.status(`${mode.title} modu açılamadı: ${error.message}`, true);
    }
  }

  return {
    list: MODES,
    open,
    close,
    isOpen: () => Boolean(current),
    /** Takes over the data of a newly opened design. */
    load(modes) {
      close();
      stored = readModes(modes);
      picture = null;
    },
    /** A design without parts opens in the mode that made it. */
    openOnly() {
      const [id] = Object.keys(stored);
      if (id) open(id);
    },
    hasData: () => Object.keys(stored).length > 0,
    /** The field for the design file, or nothing. */
    toDocument: () => (Object.keys(stored).length ? { modes: structuredClone(stored) } : {}),
    toast: (text, isError) => current?.screen.toast?.(text, isError),
    refreshTheme: () => current?.screen.refreshTheme?.(),
    snapshot: () => current?.screen.snapshot?.() ?? picture,
    get screen() {
      return current?.screen ?? null;
    },
  };
}
