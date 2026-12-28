// Creates the services around the document: account, cloud sync, designer modes and the design gallery.
import { setupAccount } from '../storage/account.js';
import { setupCloud } from '../storage/sync.js';
import * as storage from '../storage/database.js';
import { createModeHost } from '../modes/mode-host.js';
import { solidsToNodes } from '../modes/cad-bridge.js';
import { readParts } from '../modes/cad-reader.js';
import { newId, validate } from '../core/document.js';
import { setupGallery } from '../gallery/gallery.js';
import { preference } from '../core/preferences.js';
import { setupCommunity } from '../gallery/community.js';
import { status } from './status.js';
import { S, createNode, makeGroup, uniqueName } from './state.js';
import { closeTemporary } from './panels.js';
import { closeMenus } from './menus.js';
import { freeSpot } from './placement.js';
import { boxOfAll } from './view.js';
import { load } from './files.js';
import { app, $ } from './context.js';

export function setupServices() {
  const { G, K } = app;
  app.account = setupAccount({
    status,
    async beforeExit() {
      await app.gallery.now();
      try {
        await app.cloud.immediately();
      } catch {
        throw new Error('son değişiklik hesabına kaydedilemedi, bağlantını denetle');
      }
      app.cloud.halt();
    },
    erased: id => app.cloud.forget(id),
    entered: () => app.help.first(),
    changed(k) {
      if (!k) app.cloud.halt();
      else app.cloud.delayed().catch(() => {});
      app.gallery.refreshAll();
    },
  });
  app.cloud = setupCloud({
    storage,
    api: app.account.api,
    account: app.account.who,
    moved: (...a) => app.gallery.moved(...a),
    news(n, m, id, z) {
      if (n === 'gitti') app.gallery.cloudRecord(id, z, 'Hesabına kaydedildi');
      else if (n === 'silinmis')
        status(`${m} hesabından silinmiş. Bu bilgisayardaki hali duruyor, istersen Tasarımlarım'dan yeniden ekle`, 1);
      else if (n === 'collision')
        status(`${m} başka bir cihazda da değişmiş. İki hali de duruyor: buradaki "(bu bilgisayar)" adıyla ayrıldı`, 1);
      else if (n === 'fail') {
        app.gallery.cloudRecord(id, null, 'Yalnız burada kayıtlı');
        status(`Hesabına kaydedilemedi: ${m}. Bu bilgisayarda kayıtlı`, 1);
      }
    },
  });
  addEventListener('online', () => {
    app.cloud.delayed().catch(() => {});
  });
  // Modes such as the drone designer cover the CAD screen.
  // Their data lives beside the document, outside its undo history.
  app.modes = createModeHost({
    save: () => app.gallery.store(),
    status,
    theme: () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
    beforeOpen() {
      if (S.previewing || app.live?.isWatching()) {
        status('Önce açık olan işi bitir', 1);
        return false;
      }
      closeTemporary();
      closeMenus();
      return true;
    },
    suggestName(name) {
      if (S.doc.name === 'Adsız tasarım') $('#documentName').value = S.doc.name = name;
    },
    changed() {
      $('#welcome').hidden = !!S.doc.nodes.length || app.modes?.isOpen();
    },
    readParts: () => readParts(S.doc, K),
    addSolids({ name, solids }) {
      const nodes = solidsToNodes(solids, {
        makeNode: createNode,
        makeGroup,
        registerMesh({ positions, indices }) {
          const id = 'mesh' + newId();
          K.meshes.set(id, { v: Float32Array.from(positions), u: Uint32Array.from(indices) });
          return id;
        },
      });
      const node = nodes.length === 1 ? nodes[0] : makeGroup(nodes);
      node.name = uniqueName(name);
      freeSpot(node, { size: K.size(K.single(node, S.doc.vars).m) });
      S.modify(() => {
        S.doc.nodes.push(node);
        S.selected = new Set([node.id]);
      });
      G.look('iso', boxOfAll(), 0);
    },
  });
  app.gallery = setupGallery({
    modes: app.modes,
    closeTemporary,
    validate,
    S,
    K,
    G,
    status,
    load,
    boxOfAll,
    preference,
    cloud: app.cloud,
    signedIn: app.account.who,
    community: {
      isOpen: app.account.community,
      ...setupCommunity({ api: app.account.api, status, preference, open: b => app.gallery.fresh(b) }),
    },
  });
}
