// The timeline: a row for every bone with keys, a playhead, and dragging, copying and deleting of keys.

import { button, checkField, element, numberField } from '../../shared/dom.js';
import { icon } from '../../../ui/icons.js';
import { EASES, copyKeys, easeOf, keyId, keyTimes, moveKeys, pasteKeys, setDuration, setEase } from '../clips.js';
import { changeClip } from '../project.js';
import { FRAME } from '../studio.js';
import { seconds } from './format.js';

const LABELS = 148;
const RULER = 24;
const ROW = 24;
const EDGE = 14; // empty space before the first and after the last moment
const EASE_NAMES = { smooth: 'Yumuşak', linear: 'Düz', step: 'Sıçramalı' };

export function createTimeline(studio, { toast, isHidden = () => false }) {
  const { state } = studio;
  const canvas = element('canvas', { attributes: { 'aria-label': 'Zaman çizelgesi' } });
  const area = element('div', { className: 'animation-tracks' }, canvas);
  const context = canvas.getContext('2d');
  let zoom = 1;
  let left = 0; // seconds hidden on the left
  let down = 0; // pixels scrolled down
  let clipboard = null;
  let drag = null; // { by } while keys move, { box } while an area is drawn
  let rows = [];

  const iconButton = (name, label, onclick, properties = {}) => {
    const made = button('', onclick, { title: label, attributes: { 'aria-label': label }, ...properties });
    made.innerHTML = icon(name, 18);
    return made;
  };
  const start = iconButton('to-start', 'Başa dön (Home)', () => studio.setTime(0));
  const play = iconButton('play', 'Oynat (Boşluk)', () => studio.play(), { className: 'is-primary' });
  const clock = element('output', { className: 'animation-clock' });
  const add = button('Anahtar ekle', () => studio.addKey(), { title: 'Bu andaki pozu sakla (K)' });
  const auto = checkField({
    label: 'Kendiliğinden',
    checked: state.autoKey,
    onChange: on => {
      state.autoKey = on;
    },
  });
  auto.title = 'Açıkken değiştirdiğin her poz o ana anahtar olarak yazılır';
  const ease = element('select', {
    title: 'Seçili anahtardan sonrakine nasıl geçilsin',
    attributes: { 'aria-label': 'Geçiş' },
    onchange: () => studio.store.update(changeClip(clip => setEase(clip, state.keys, ease.value))),
  });
  const copy = iconButton('copy', 'Anahtarları kopyala (Ctrl C)', copySelected);
  const paste = iconButton('paste', 'Oynatma çizgisine yapıştır (Ctrl V)', pasteHere);
  const remove = iconButton('erase', 'Anahtarları sil (Delete)', () => studio.removeSelectedKeys());
  const loop = checkField({
    label: 'Döngü',
    checked: true,
    onChange: on => studio.store.update(changeClip(clip => ({ ...clip, loop: on }))),
  });
  const span = element('span', { className: 'animation-length' });
  const bar = element(
    'div',
    { className: 'animation-bar' },
    start,
    play,
    clock,
    element('i'),
    add,
    auto,
    element('i'),
    ease,
    copy,
    paste,
    remove,
    element('b'),
    loop,
    span,
  );
  const root = element('footer', { className: 'animation-timeline' }, bar, area);

  function copySelected() {
    if (!state.keys.length) return;
    clipboard = copyKeys(studio.clip, state.keys);
    refresh();
    toast('Kopyalandı. Oynatma çizgisini istediğin yere götür, yapıştır.');
  }
  function pasteHere() {
    if (!clipboard) return;
    const pasted = pasteKeys(studio.clip, clipboard, state.time);
    if (!pasted.ids.length) return toast('Yapıştırılacak yer hareketin dışında kalıyor. Önce süreyi uzat.', true);
    studio.store.update(changeClip(() => pasted.clip));
    studio.selectKeys(pasted.ids);
    return undefined;
  }

  const width = () => canvas.clientWidth - LABELS - EDGE * 2;
  const scale = () => (Math.max(50, width()) * zoom) / (studio.clip?.duration ?? 1);
  const toX = time => LABELS + EDGE + (time - left) * scale();
  const toTime = x => (x - LABELS - EDGE) / scale() + left;

  function findRows() {
    const { clip, skeleton } = studio;
    if (!clip || !skeleton) return [];
    const times = keyTimes(clip);
    const all = [...new Set(Object.values(times).flat())].sort((a, b) => a - b);
    return [
      { id: null, label: 'Bütün poz', times: all },
      ...skeleton.bones
        .filter(bone => times[bone.id] || bone.id === state.bone)
        .map(bone => ({ id: bone.id, label: bone.label, times: times[bone.id] ?? [] })),
    ];
  }
  /** Key ids under one mark; the first row stands for every bone at that moment. */
  const idsAt = (row, time) =>
    row.id
      ? [keyId(row.id, time)]
      : rows.slice(1).flatMap(other => (other.times.includes(time) ? [keyId(other.id, time)] : []));

  function draw() {
    const { clientWidth, clientHeight } = area;
    if (!clientWidth || !clientHeight) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(clientWidth * ratio) || canvas.height !== Math.round(clientHeight * ratio)) {
      canvas.width = Math.round(clientWidth * ratio);
      canvas.height = Math.round(clientHeight * ratio);
    }
    const style = getComputedStyle(root);
    const color = name => style.getPropertyValue(name).trim();
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = color('--surface');
    context.fillRect(0, 0, clientWidth, clientHeight);
    context.font = `12.5px ${style.fontFamily}`;
    context.textBaseline = 'middle';
    const { clip } = studio;
    if (!clip) return;
    rows = findRows();
    down = Math.max(0, Math.min(down, rows.length * ROW + RULER + 6 - clientHeight));
    const selected = new Set(state.keys);
    const end = toX(clip.duration);

    rows.forEach((row, index) => {
      const top = RULER + index * ROW - down;
      if (top > clientHeight || top < RULER - ROW) return;
      if (row.id && row.id === state.bone) {
        context.fillStyle = color('--select-soft');
        context.fillRect(0, top, clientWidth, ROW);
      } else if (index % 2) {
        context.fillStyle = color('--secondary');
        context.fillRect(LABELS, top, clientWidth, ROW);
      }
    });
    // Outside the clip
    context.fillStyle = color('--canvas');
    context.fillRect(end, RULER, Math.max(0, clientWidth - end), clientHeight);
    context.fillRect(LABELS, RULER, Math.max(0, toX(0) - LABELS), clientHeight);

    const steps = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10];
    const step = steps.find(value => value * scale() >= 54) ?? 30;
    context.strokeStyle = color('--border');
    context.beginPath();
    for (let time = 0; time <= clip.duration + 1e-6; time += step) {
      const x = Math.round(toX(time)) + 0.5;
      if (x < LABELS) continue;
      context.moveTo(x, RULER - 6);
      context.lineTo(x, clientHeight);
    }
    context.stroke();

    rows.forEach((row, index) => {
      const middle = RULER + index * ROW - down + ROW / 2;
      if (middle < RULER - ROW / 2 || middle > clientHeight + ROW) return;
      for (const time of row.times) {
        const ids = idsAt(row, time);
        const on = ids.length > 0 && ids.every(id => selected.has(id));
        const x = toX(time + (on && drag?.by ? drag.by : 0));
        if (x < LABELS - 6) continue;
        context.save();
        context.translate(x, middle);
        context.rotate(Math.PI / 4);
        const half = row.id ? 4 : 4.6;
        context.fillStyle = on ? color('--select') : color(row.id ? '--measure' : '--muted');
        context.fillRect(-half, -half, half * 2, half * 2);
        context.strokeStyle = color('--surface');
        context.strokeRect(-half, -half, half * 2, half * 2);
        context.restore();
      }
    });

    // Names stand on top of whatever is scrolled below them
    context.fillStyle = color('--surface');
    context.fillRect(0, 0, clientWidth, RULER);
    context.fillRect(0, RULER, LABELS, clientHeight);
    rows.forEach((row, index) => {
      const top = RULER + index * ROW - down;
      if (row.id && row.id === state.bone) {
        context.fillStyle = color('--select-soft');
        context.fillRect(0, top, LABELS, ROW);
      }
      context.fillStyle = row.id === state.bone && row.id ? color('--select') : color(row.id ? '--text' : '--muted');
      context.fillText(shorten(row.label), 12, top + ROW / 2);
    });
    context.fillStyle = color('--surface');
    context.fillRect(0, 0, LABELS, RULER);
    context.fillStyle = color('--muted');
    context.textAlign = 'center';
    for (let time = 0; time <= clip.duration + 1e-6; time += step) {
      const x = toX(time);
      if (x >= LABELS + 8) context.fillText(seconds(time), x, RULER / 2 - 1);
    }
    context.textAlign = 'start';
    context.strokeStyle = color('--border');
    context.beginPath();
    context.moveTo(0, RULER - 0.5);
    context.lineTo(clientWidth, RULER - 0.5);
    context.moveTo(LABELS + 0.5, 0);
    context.lineTo(LABELS + 0.5, clientHeight);
    context.stroke();

    const x = Math.round(toX(state.time)) + 0.5;
    if (x >= LABELS) {
      context.strokeStyle = color('--primary');
      context.fillStyle = color('--primary');
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(x, 8);
      context.lineTo(x, clientHeight);
      context.stroke();
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x - 6, 2);
      context.lineTo(x + 6, 2);
      context.lineTo(x + 6, 11);
      context.lineTo(x, 18);
      context.lineTo(x - 6, 11);
      context.fill();
    }
    if (drag?.box) {
      const { from, to } = drag.box;
      context.fillStyle = color('--select');
      context.globalAlpha = 0.15;
      context.fillRect(from[0], from[1], to[0] - from[0], to[1] - from[1]);
      context.globalAlpha = 1;
      context.strokeStyle = color('--select');
      context.strokeRect(from[0], from[1], to[0] - from[0], to[1] - from[1]);
    }
    clock.textContent = `${seconds(state.time, 2)} / ${seconds(clip.duration, 2)} sn`;
  }

  function shorten(text) {
    if (context.measureText(text).width <= LABELS - 20) return text;
    let cut = text;
    while (cut.length > 1 && context.measureText(`${cut}…`).width > LABELS - 20) cut = cut.slice(0, -1);
    return `${cut}…`;
  }

  const placeOf = event => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  const rowAt = y => rows[Math.floor((y - RULER + down) / ROW)];
  function markAt([x, y]) {
    const row = y > RULER ? rowAt(y) : null;
    if (!row || x < LABELS) return null;
    const time = row.times.find(value => Math.abs(toX(value) - x) < 8);
    return time === undefined ? null : { row, time, ids: idsAt(row, time) };
  }
  /** Near a key the playhead stops on it, elsewhere on a frame. */
  function scrub(x) {
    const near = rows[0]?.times.find(time => Math.abs(toX(time) - x) < 5);
    if (near === undefined) studio.setTime(toTime(x), { snap: true });
    else studio.setTime(near);
  }

  function pointerDown(event) {
    if (event.button !== 0 || !studio.clip) return;
    const at = placeOf(event);
    canvas.setPointerCapture(event.pointerId);
    if (at[1] <= RULER || (Math.abs(at[0] - toX(state.time)) < 4 && !markAt(at))) {
      if (at[0] < LABELS) return;
      state.playing = false;
      drag = { scrub: true };
      if (at[1] <= RULER) scrub(at[0]);
      return;
    }
    if (at[0] < LABELS) {
      const row = rowAt(at[1]);
      if (row?.id) studio.selectBone(row.id);
      return;
    }
    const mark = markAt(at);
    const more = event.shiftKey || event.ctrlKey || event.metaKey;
    if (mark) {
      const already = mark.ids.every(id => state.keys.includes(id));
      if (more)
        studio.selectKeys(
          already ? state.keys.filter(id => !mark.ids.includes(id)) : [...new Set([...state.keys, ...mark.ids])],
        );
      else if (!already) studio.selectKeys(mark.ids);
      if (mark.row.id) studio.selectBone(mark.row.id);
      drag = { from: at[0], time: mark.time, by: 0 };
      return;
    }
    drag = { box: { from: at, to: at }, kept: more ? state.keys : [] };
  }

  function pointerMove(event) {
    const at = placeOf(event);
    if (!drag) {
      const overHead = Math.abs(at[0] - toX(state.time)) < 5 && at[0] > LABELS;
      canvas.style.cursor = markAt(at) ? 'pointer' : overHead || (at[1] <= RULER && at[0] > LABELS) ? 'ew-resize' : '';
      return;
    }
    if (drag.scrub) scrub(at[0]);
    else if (drag.box) {
      drag.box.to = at;
      const [x1, x2] = [drag.box.from[0], at[0]].sort((a, b) => a - b);
      const [y1, y2] = [drag.box.from[1], at[1]].sort((a, b) => a - b);
      const inside = rows.slice(1).flatMap((row, index) => {
        const middle = RULER + (index + 1) * ROW - down + ROW / 2;
        if (middle < y1 || middle > y2) return [];
        return row.times.filter(time => toX(time) >= x1 && toX(time) <= x2).map(time => keyId(row.id, time));
      });
      studio.selectKeys([...new Set([...drag.kept, ...inside])]);
    } else {
      const raw = drag.time + (at[0] - drag.from) / scale();
      const time = Math.round(raw / FRAME) * FRAME;
      drag.by = Math.abs(at[0] - drag.from) < 3 ? 0 : time - drag.time;
    }
    draw();
  }

  function pointerUp(event) {
    if (!drag) return;
    const { by, box } = drag;
    drag = null;
    if (by) {
      const moved = moveKeys(studio.clip, state.keys, by);
      studio.store.update(changeClip(() => moved.clip));
      studio.selectKeys(moved.ids);
    } else if (box && Math.hypot(box.to[0] - box.from[0], box.to[1] - box.from[1]) < 4) {
      state.playing = false;
      studio.selectKeys([]);
      scrub(placeOf(event)[0]);
    }
    draw();
  }

  function wheel(event) {
    event.preventDefault();
    const { clip } = studio;
    if (!clip) return;
    if (event.ctrlKey) {
      const x = placeOf(event)[0];
      const time = toTime(x);
      zoom = Math.min(20, Math.max(1, zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2)));
      left = time - (x - LABELS - EDGE) / scale();
    } else if (event.shiftKey) left += event.deltaY / scale();
    else down += event.deltaY;
    left = Math.max(0, Math.min(left, clip.duration - clip.duration / zoom));
    draw();
  }
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', () => {
    drag = null;
    draw();
  });
  canvas.addEventListener('wheel', wheel, { passive: false });

  /** Everything but the canvas: buttons, choices, length. */
  function refresh() {
    const { clip } = studio;
    root.hidden = !clip || isHidden();
    if (!clip) return;
    play.innerHTML = icon(state.playing ? 'halt' : 'play', 18);
    play.title = state.playing ? 'Durdur (Boşluk)' : 'Oynat (Boşluk)';
    play.setAttribute('aria-label', play.title);
    const none = !state.keys.length;
    const current = none ? null : easeOf(clip, state.keys);
    ease.replaceChildren(
      ...(current ? [] : [element('option', { value: '', textContent: none ? 'Geçiş' : 'Karışık' })]),
      ...EASES.map(id => element('option', { value: id, textContent: EASE_NAMES[id] })),
    );
    ease.value = current ?? '';
    for (const item of [ease, copy, remove]) item.disabled = none;
    paste.disabled = !clipboard;
    loop.querySelector('input').checked = clip.loop;
    if (!span.contains(document.activeElement))
      span.replaceChildren(
        numberField({
          label: 'Süre',
          unit: 'sn',
          value: clip.duration,
          min: 0.1,
          max: 60,
          step: 0.1,
          onChange: value => value && changeLength(value),
        }),
      );
    draw();
  }
  function changeLength(value) {
    const { clip } = studio;
    const last = Math.max(0, ...Object.values(keyTimes(clip)).flat());
    // Shorter than its keys: they are pressed together instead of being lost
    studio.store.update(changeClip(old => setDuration(old, value, value < last - 1e-3)));
    zoom = 1;
    left = 0;
  }

  const observer = new ResizeObserver(draw);
  observer.observe(area);
  return {
    element: root,
    draw,
    refresh,
    /** Returns true when the key was used. */
    key(event) {
      const control = event.ctrlKey || event.metaKey;
      const letter = event.key.toLowerCase();
      if (control && letter === 'c' && state.keys.length) copySelected();
      else if (control && letter === 'v') pasteHere();
      else if (control && letter === 'a')
        studio.selectKeys(rows.slice(1).flatMap(row => row.times.map(time => keyId(row.id, time))));
      else if (control) return false;
      else if (event.key === ' ') studio.play();
      else if (event.key === 'Delete' || event.key === 'Backspace') studio.removeSelectedKeys();
      else if (event.key === 'Home') studio.setTime(0);
      else if (event.key === 'End') studio.setTime(studio.clip.duration);
      else if (event.key === 'ArrowRight') studio.setTime(state.time + FRAME, { snap: true });
      else if (event.key === 'ArrowLeft') studio.setTime(state.time - FRAME, { snap: true });
      else if (letter === 'k') studio.addKey();
      else return false;
      return true;
    },
    dispose: () => observer.disconnect(),
  };
}
