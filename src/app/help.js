// The help window and the Ctrl+K search.
import { setupHelp, DESCRIPTION, TOPICS } from '../ui/help.js';
import { preference } from '../core/preferences.js';
import { setupCommands } from '../ui/commands.js';
import { PARTS, PRESETS } from '../parts/index.js';
import { TOOL } from './toolbar.js';
import { status } from './status.js';
import { add } from './actions.js';
import { app, $ } from './context.js';

const SHORTCUTS = {
  mouse: [
    ['Shift + tık', 'Seçime ekle, çıkar'],
    ['Boşlukta sürükle', 'Kutu içindekileri seç'],
    ['Sağ tuşla sürükle', 'Görünümü çevir'],
    ['Orta tuşla sürükle', 'Görünümü kaydır'],
    ['Tekerlek', 'Yaklaş, uzaklaş'],
    ['Ok tuşları', 'Adım kadar taşı. Shift: 10 kat. Ctrl: yukarı, aşağı'],
  ],
  keyPress: [
    ['Ctrl+K', 'Ara'],
    ['Ctrl+L', 'Kilitle'],
    ['Ctrl+H', 'Gizle'],
    ['Ctrl+A', 'Tümünü seç'],
    ['Ctrl+S', 'Kaydet'],
    ['F', 'Seçime yaklaş'],
    ['Esc', 'Vazgeç, seçimi bırak'],
  ],
};

export const openHelp = () => app.help.open();

export function setupHelpAndSearch() {
  app.help = setupHelp({
    shortcuts: [
      ...SHORTCUTS.mouse,
      ...SHORTCUTS.keyPress,
      ...Object.values(TOOL)
        .filter(a => a[1])
        .map(a => [a[1], a[0]]),
    ],
    preference,
  });
  $('#helpOpen').onclick = openHelp;
  app.commands = setupCommands({
    toolList: () =>
      Object.entries(TOOL).map(([id, a]) => ({
        id,
        name: a[0],
        search: `${a[4]} ${DESCRIPTION[id] || ''}`,
        size: a[5],
      })),
    parts: PARTS,
    ready: PRESETS,
    topics: TOPICS,
    isOpen: id => !!TOOL[id][3](),
    runIt: (id, v) => (TOOL[id][3]() ? TOOL[id][2](v) : status('Önce bir parça seç', 1)),
    add: (t, p) => add(t, p && Object.keys(p).length ? { p } : {}),
    openTopic: app.help.open,
    dragTo: (e, t, p, close) => app.palette.startPalette(e, t, p, close),
  });
  $('#searchOpen').onclick = () => app.commands.open();
}
