// The frame every mode shares: header with undo, side panel, 3D stage, optional bar at the bottom, short messages.

import './shell.css';
import { button, element } from './dom.js';

/**
 * host: see docs/modes.md. store: createStore() of history.js, or nothing when the mode has no undo.
 * tools: elements for the middle of the header. footer: element under the stage, such as a timeline.
 * onKey(event): returns true when the key was used. Keys never reach the CAD screen.
 */
export function createShell({ id, title, host, store, tools = [], footer = null, onKey }) {
  const canvas = element('canvas', { tabIndex: 0, attributes: { 'aria-label': `${title}, 3B görünüm` } });
  const stage = element('section', { className: 'mode-stage' }, canvas);
  const panel = element('aside', { className: 'mode-panel' });
  const undo = button('Geri al', () => store.undo(), { title: 'Ctrl Z' });
  const redo = button('Yinele', () => store.redo(), { title: 'Ctrl Y' });
  const header = element(
    'header',
    { className: 'mode-header' },
    button('← Tasarıma dön', () => host.leave(), { dataset: { leave: '' } }),
    element('strong', { textContent: title }),
    element('div', { className: 'mode-tools' }, ...tools),
    store ? [undo, redo] : null,
  );
  const message = element('div', { className: 'mode-toast', attributes: { role: 'status' } });
  let messageTimer = 0;

  const root = element(
    'div',
    { id, className: 'mode-screen', attributes: { role: 'dialog', 'aria-modal': 'true', 'aria-label': title } },
    header,
    element('div', { className: 'mode-body' }, panel, element('div', { className: 'mode-main' }, stage, footer)),
    message,
  );
  document.body.append(root);

  let locked = false;
  function keyDown(event) {
    const typing = event.target.matches?.('input:not([type=range]):not([type=checkbox]), textarea, select');
    if (typing) return;
    const key = event.key.toLowerCase();
    if (store && (event.ctrlKey || event.metaKey) && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (locked) return;
      if (key === 'y' || event.shiftKey) store.redo();
      else store.undo();
      return;
    }
    // The buttons that are still open, such as one that stops the work, keep their keys
    if (!locked && onKey?.(event)) event.preventDefault();
  }
  // On window: a click on the empty stage leaves the focus on the page itself
  addEventListener('keydown', keyDown);

  function refreshUndo() {
    undo.disabled = !store?.canUndo();
    redo.disabled = !store?.canRedo();
  }
  const unsubscribe = store?.subscribe(refreshUndo);
  refreshUndo();

  return {
    root,
    header,
    stage,
    panel,
    canvas,
    toast(text, isError = false) {
      message.textContent = text;
      message.classList.toggle('is-error', isError);
      clearTimeout(messageTimer);
      messageTimer = setTimeout(
        () => {
          message.textContent = '';
        },
        isError ? 9000 : 4500,
      );
    },
    /** Nothing may change while a file is being made: header, panel, undo and keys rest. */
    setLocked(on) {
      locked = on;
      header.inert = on;
      panel.inert = on;
    },
    /** Replaces the panel and keeps its scroll place while the same page stays open. */
    showPanel(page, ...children) {
      const scroll = panel.dataset.page === page ? panel.scrollTop : 0;
      panel.dataset.page = page;
      panel.replaceChildren(...children.flat().filter(Boolean));
      panel.scrollTop = scroll;
    },
    dispose() {
      removeEventListener('keydown', keyDown);
      unsubscribe?.();
      clearTimeout(messageTimer);
      root.remove();
    },
  };
}
