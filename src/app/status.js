// The status line at the bottom: messages, and the hint that fits what is open or selected.
import { S } from './state.js';
import { app, $ } from './context.js';

let hintTimer;

export function status(t, bad) {
  if (t && app.modes?.isOpen()) app.modes.toast(t, !!bad);
  const d = $('#status');
  d.textContent = t;
  d.classList.toggle('bad', !!bad);
  clearTimeout(hintTimer);
  if (t) hintTimer = setTimeout(hint, bad ? 9000 : 5000);
  if (bad) d.title = '';
}

/** Leaves the current message on until the next one */
export const keepStatus = () => clearTimeout(hintTimer);

export function hint() {
  if (S.fail || app.T.lasts || app.T.mode === 'hole') return;
  if (app.live?.isWatching()) {
    $('#status').classList.remove('bad');
    $('#status').textContent = 'Yapay zekâ çiziyor. Sağ tuşla sürükle: çevir. Tekerlek: yaklaş';
    return;
  }
  if (
    app.motion?.isOpen() ||
    app.assembly?.isOpen() ||
    app.screw?.isOpen() ||
    app.gear?.isOpen() ||
    app.T.mode === 'measure'
  ) {
    $('#status').classList.remove('bad');
    $('#status').textContent = app.assembly.isOpen()
      ? 'Parçalar yerine oturuyor. Beğenirsen Birleştir. Esc: vazgeç'
      : app.motion.isOpen()
        ? 'Motor olacak dişliye tıkla. Esc: bitir'
        : app.gear.isOpen()
          ? 'Bir dişliye tıkla: eş ekle. İkinciye tıkla: uyuyor mu gör. Esc: bitir'
          : app.screw.isOpen()
            ? 'Vidanın gireceği yüze ya da deliğe tıkla. Esc: bitir'
            : 'Ölçmek için iki yere tıkla. Esc: bitir';
    return;
  }
  const n = S.selected.size,
    d = $('#status');
  d.classList.remove('bad');
  clearTimeout(hintTimer);
  const h = S.doc.nodes.find(q => S.selected.has(q.id) && S.last.get(q.id)?.fail);
  if (h) {
    d.textContent = `${h.name}: ${S.last.get(h.id).fail}`;
    d.classList.add('bad');
    return;
  }
  d.textContent = !S.doc.nodes.length
    ? ''
    : !n
      ? 'Parçaya tıkla: seç. Boşlukta sürükle: çoklu seçim. Sağ tuş: çevir'
      : n === 1
        ? 'Sürükle: taşı. Kareler: boyutlandır. Ölçüye tıkla: değer yaz'
        : `${n} parça seçili. Birleştir: Ctrl+G. Hizala: L`;
}
