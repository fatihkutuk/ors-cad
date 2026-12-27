// Buttons that float over the drawing: size labels, driving dimensions and relation marks.
// Elements are kept by key, so a label that is being typed into survives redraws.
import { formatNumber } from './render.js';
import { parseNumber } from './panel.js';

export function createOverlay(root, { onLeave, focusCanvas }) {
  const elements = new Map();
  let items = new Map();

  // item: { key, className, title, text | html, at: [x, y] in pixels, anchor, activate?, value?, apply? }
  function update(list) {
    items = new Map(list.map(i => [i.key, i]));
    for (const [key, e] of elements) {
      if (items.has(key)) continue;
      elements.delete(key);
      e.remove();
    }
    for (const item of list) {
      let e = elements.get(item.key);
      if (!e) {
        e = document.createElement('button');
        e.onclick = () => items.get(item.key)?.activate();
        elements.set(item.key, e);
        root.append(e);
      }
      if (e.className !== item.className) e.className = item.className;
      e.title = item.title;
      if (!e.querySelector('input')) {
        const content = item.html || item.text;
        if (e.dataset.content !== content) {
          e.dataset.content = content;
          if (item.html) e.innerHTML = content;
          else e.textContent = content;
        }
      }
      e.style.transform = `translate(${item.at[0]}px,${item.at[1]}px) ${item.anchor}`;
    }
  }

  // Turns a label into a text field. Enter accepts, Escape cancels, Tab goes on to the next label.
  function edit(key) {
    const e = elements.get(key);
    const item = items.get(key);
    if (!e || !item?.apply || e.querySelector('input')) return;
    const input = Object.assign(document.createElement('input'), {
      value: formatNumber(item.value),
      inputMode: 'decimal',
    });
    e.replaceChildren(input);
    e.dataset.content = '';
    input.focus();
    input.select();
    let closed = false;
    const close = (accept, goOn) => {
      if (closed) return;
      closed = true;
      const n = parseNumber(input.value);
      input.remove();
      if (accept && n > 0 && Math.abs(n - item.value) > 1e-9) item.apply(n);
      onLeave();
      const editable = [...items.values()].filter(i => i.apply);
      const next = editable[(editable.findIndex(i => i.key === key) + 1) % editable.length];
      if (goOn && next && next.key !== key) edit(next.key);
      else focusCanvas();
    };
    input.onkeydown = event => {
      event.stopPropagation();
      if (event.key === 'Enter') close(true);
      else if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
      } else if (event.key === 'Tab') {
        event.preventDefault();
        close(true, true);
      }
    };
    input.onclick = event => event.stopPropagation();
    input.onblur = () => close(true);
  }

  return {
    update,
    edit,
    clear() {
      elements.clear();
      root.replaceChildren();
    },
    markHover(index) {
      for (const [key, e] of elements) e.classList.toggle('hover', key.startsWith(`mark:${index}:`));
    },
  };
}
