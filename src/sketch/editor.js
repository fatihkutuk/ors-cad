// 2D sketch window: drawn over the scene, looking straight at the chosen plane, so the other parts stay visible.
// Numbers typed while drawing give exact sizes. Points of a line are [x, y] or [x, y, bulge], bulge = tan(angle / 4) of the arc to the next point.
import './sketch.css';
import { squares, squareUp, box as boxValue } from './shapeMath.js';
import { regularPoint, pathPoint } from './path.js';
import { dimensionGraphic, relationMarks } from './annotations.js';
import { CONSTRAINT_NAMES, canRelate, nextKinds } from './constraints.js';
import { distance } from './geometry.js';
import { DIALOG_HTML, GLYPHS } from './markup.js';
import { createSketch, mirror, translate } from './model.js';
import { offsetDistance, offsetShape } from './offset.js';
import { createOverlay } from './overlay.js';
import { createPanel, relationValue } from './panel.js';
import { pickRef, shapeOfRef } from './picking.js';
import { createRenderer, formatNumber, pathOf, shapePath } from './render.js';
import { boxSizes } from './sizes.js';
import { findTrim } from './trim.js';

const SHAPE_TYPE = { rectangle: 'rect', circle: 'circle', slot: 'slot', polygon: 'regular' };
const DRAW_TOOLS = ['line', 'rectangle', 'circle', 'slot', 'polygon'];
const TOOL_KEYS = {
  l: 'line',
  r: 'rectangle',
  c: 'circle',
  k: 'slot',
  p: 'polygon',
  v: 'select',
  t: 'trim',
  o: 'offset',
  d: 'dimension',
};
const DEG = 180 / Math.PI;
const round3 = v => Math.round(v * 1000) / 1000 || 0;

// Bulge of the arc from a to b through c
function bulgeThrough(a, b, c) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const chord = Math.hypot(dx, dy);
  if (chord < 1e-6) return 0;
  const x = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / chord - chord / 2;
  const y = (-(c[0] - a[0]) * dy + (c[1] - a[1]) * dx) / chord;
  if (Math.abs(y) < 0.15) return 0;
  const middle = (x * x + y * y - (chord * chord) / 4) / (2 * y);
  const radius = Math.hypot(chord / 2, middle);
  return -(y > 0 ? middle + radius : middle - radius) / (chord / 2);
}

// Real corners and centre of a face outline; points along its arcs are not worth snapping to
function cornersOf(points) {
  const corners = points.filter((p, i) => {
    const a = points[(i + points.length - 1) % points.length];
    const b = points[(i + 1) % points.length];
    const u = [p[0] - a[0], p[1] - a[1]];
    const v = [b[0] - p[0], b[1] - p[1]];
    return (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) < 0.94;
  });
  const x = points.map(p => p[0]);
  const y = points.map(p => p[1]);
  return [...corners, [round3((Math.min(...x) + Math.max(...x)) / 2), round3((Math.min(...y) + Math.max(...y)) / 2)]];
}

function snapPointsOf(s) {
  if (s.m) return [s.m];
  if (s.type === 'rect') return [s.a, [s.b[0], s.a[1]], s.b, [s.a[0], s.b[1]]];
  return s.type === 'slot' ? [s.a, s.b] : s.n;
}

export function setupSketchEditor({ G }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'sketch-dialog';
  dialog.id = 'sketchDialog';
  dialog.innerHTML = DIALOG_HTML;
  document.body.append(dialog);
  const ui = Object.fromEntries([...dialog.querySelectorAll('[data-el]')].map(e => [e.dataset.el, e]));
  const svg = ui.canvas;
  const sceneCanvas = G.rn.domElement;
  const draw = createRenderer(svg);

  let sketch = createSketch();
  let tool = 'line';
  let draft = null; // shape being drawn
  let typed = ''; // number typed while drawing
  let pointer = [0, 0];
  let rawPointer = [0, 0];
  let arcMode = false;
  let selectedId = null;
  let selectedRelation = -1;
  let picked = []; // references chosen for a relation
  let offsetId = null; // shape being offset
  let drag = null;
  let pressedAt = null;
  let overHandle = false;
  let guides = [];
  let turnAngle = null;
  let notice = null;
  let conflicts = [];
  let view = { center: [0, 0], width: 130, height: 90 };
  let plane = null;
  let faceOutlines = [];
  let facePoints = [];
  let neighbours = [];
  let image = null;
  let options = {};
  let finish = null;
  let status = { shapes: null, constraints: null, freedom: 0, locked: new Set() };

  const isRelationTool = () => tool in CONSTRAINT_NAMES;
  const showsHandles = () => !draft && (tool === 'select' || DRAW_TOOLS.includes(tool));
  const selected = () => (selectedId === null ? null : sketch.shapeAt(selectedId) || null);
  const gridStep = () => +ui.grid.value;
  const toGrid = v => (gridStep() ? Math.round(v / gridStep()) * gridStep() : v);
  const pixels = v => (v * view.width) / svg.clientWidth;

  const panel = createPanel(ui.panel, {
    edit: editShape,
    setHole: isHole => commit(() => sketch.setHole(selectedId, isHole)),
    duplicate: () =>
      commit(() => {
        selectedId = sketch.duplicate(selectedId);
      }),
    mirror: axis =>
      commit(() => {
        selectedId = sketch.add(mirror(selected(), axis));
      }),
    selectRelation,
    removeRelation: index =>
      commit(() => {
        sketch.unrelate(index);
        selectedRelation = -1;
      }),
    hoverRelation,
  });
  const overlay = createOverlay(ui.overlay, { onLeave: refresh, focusCanvas: () => svg.focus() });

  // --- small helpers

  function tally(text, isError = false) {
    notice = { text, isError };
  }
  function clearNotice() {
    notice = null;
    conflicts = [];
  }
  function commit(edit) {
    clearNotice();
    sketch.change(edit);
    refresh();
  }
  function refresh() {
    panel.reset();
    render();
  }

  // Puts an edited shape in place; refused when a relation holds the value that was typed
  function editShape(shape, verify) {
    commit(() => {
      const keep = sketch.state;
      if (sketch.replace(shape) && (!verify || !sketch.isRelated(shape.id) || verify(sketch.shapeAt(shape.id)))) return;
      sketch.state = keep;
      tally('Bu ölçüyü bir ilişki tutuyor. Önce onu değiştir ya da kaldır', true);
    });
  }

  function selectRelation(index) {
    if (selectedRelation === index && sketch.constraints[index]?.type === 'dimension')
      return overlay.edit(`dimension:${index}`);
    selectedRelation = index;
    selectedId = null;
    clearNotice();
    refresh();
  }
  function hoverRelation(index) {
    panel.markHover(index);
    overlay.markHover(index);
  }

  const toSketch = e => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [q.x, -q.y];
  };
  const toOverlay = p => {
    const q = new DOMPoint(p[0], -p[1]).matrixTransform(svg.getScreenCTM());
    const box = ui.overlay.getBoundingClientRect();
    return [q.x - box.left, q.y - box.top];
  };

  // Existing points first, then alignment with them, then the grid
  function snap(p, exceptId) {
    guides = [];
    const reach = pixels(11);
    const own = [
      ...sketch.shapes.flatMap(s => (s.id === exceptId ? [] : snapPointsOf(s))),
      ...facePoints,
      ...(draft?.n || []),
      [0, 0],
    ];
    let best = reach;
    let found = null;
    for (const n of [...own, ...neighbours]) {
      const d = distance(n, p);
      if (d < best) {
        best = d;
        found = [n[0], n[1]];
      }
    }
    if (found) return found;
    const result = [round3(toGrid(p[0])), round3(toGrid(p[1]))];
    for (const axis of [0, 1]) {
      let nearest = reach * 0.7;
      let point = null;
      for (const n of own) {
        const d = Math.abs(n[axis] - p[axis]);
        if (d < nearest) {
          nearest = d;
          point = n;
        }
      }
      if (point) {
        result[axis] = point[axis];
        guides.push([point, axis]);
      }
    }
    return result;
  }

  // --- drawing

  // The scene camera looks straight at the plane and matches the SVG pixel by pixel
  function alignCamera() {
    if (!plane) return;
    const box = sceneCanvas.getBoundingClientRect();
    const inverse = svg.getScreenCTM().inverse();
    const a = new DOMPoint(box.left, box.top).matrixTransform(inverse);
    const b = new DOMPoint(box.right, box.bottom).matrixTransform(inverse);
    G.viewDrawing(plane, [a.x, b.x, -a.y, -b.y]);
  }

  function updateStatus() {
    if (drag || (status.shapes === sketch.shapes && status.constraints === sketch.constraints)) return;
    status = {
      shapes: sketch.shapes,
      constraints: sketch.constraints,
      freedom: sketch.freedom(),
      locked: sketch.locked(),
    };
  }

  function render() {
    const box = svg.getBoundingClientRect();
    view.height = view.width * (box.height / box.width || 0.7);
    updateStatus();
    draw.start(view);
    alignCamera();
    draw.background(view, { transparent: !!plane, grid: !plane?.plate, image });
    for (const points of faceOutlines) draw.outlineOfFace(points);
    for (const s of sketch.shapes) draw.shape(s, { selected: s.id === selectedId, locked: status.locked.has(s.id) });
    for (const [point, axis] of guides) draw.guide(point, axis, pointer);
    if (draft) renderDraft();
    if (tool === 'trim') renderTrim();
    if (tool === 'offset') renderOffset();
    renderPicks();
    const items = renderAnnotations();
    const s = selected();
    if (s && showsHandles()) {
      const outer = draw.handles(s, turnAngle);
      if (!isDriven(s)) items.push(...boxSizeLabels(s, outer));
    }
    overlay.update(items);
    if (DRAW_TOOLS.includes(tool) && !drag && !overHandle) draw.cursor(pointer);
    updateControls();
  }

  const isDriven = s => sketch.constraints.some(c => c.type === 'dimension' && c.refs.some(r => r[0] === s.id));

  function boxSizeLabels(s, [x0, y0, x1, y1]) {
    return boxSizes(s).map(size => {
      const isBottom = size.place === 'bottom';
      const at = toOverlay(isBottom ? [(x0 + x1) / 2, y0] : [x1, (y0 + y1) / 2]);
      const key = `size:${s.id}:${size.place}`;
      return {
        key,
        className: 'label',
        title: `${size.name}: tıkla, değer yaz`,
        text: `${size.prefix}${formatNumber(size.read(s))} mm`,
        at: isBottom ? [at[0], at[1] + 14] : [at[0] + 16, at[1]],
        anchor: isBottom ? 'translateX(-50%)' : 'translateY(-50%)',
        value: size.read(s),
        activate: () => overlay.edit(key),
        apply: n => editShape({ ...size.write(n), id: s.id }, q => Math.abs(size.read(q) - n) < 0.01),
      };
    });
  }

  // Draws dimension lines; returns the buttons for their labels and for the relation marks
  function renderAnnotations() {
    const px = pixels(1);
    const items = [];
    const state = index =>
      `${index === selectedRelation ? ' selected' : ''}${conflicts.includes(index) ? ' conflict' : ''}`;
    sketch.constraints.forEach((c, index) => {
      if (c.type !== 'dimension') return;
      const graphic = dimensionGraphic(sketch.shapes, c, px);
      if (!graphic) return;
      draw.dimension(graphic, conflicts.includes(index) ? 'var(--bad)' : 'var(--select)');
      items.push({
        key: `dimension:${index}`,
        className: `label driving${state(index)}`,
        title: 'Çizimi süren ölçü: tıkla, değer yaz',
        text: relationValue(c),
        at: toOverlay(graphic.label),
        anchor: 'translate(-50%,-50%)',
        value: c.value,
        activate: () => {
          selectedRelation = index;
          overlay.edit(`dimension:${index}`);
        },
        apply: n => changeDimension(index, n),
      });
    });
    relationMarks(sketch.shapes, sketch.constraints, px).forEach((mark, i) => {
      items.push({
        key: `mark:${mark.index}:${i}`,
        className: `mark${state(mark.index)}`,
        title: `${CONSTRAINT_NAMES[mark.type]}: tıkla, Delete ile kaldır`,
        html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPHS[mark.type]}"/></svg>`,
        at: toOverlay(mark.at),
        anchor: 'translate(-50%,-50%)',
        activate: () => selectRelation(mark.index),
      });
    });
    return items;
  }

  function renderDraft() {
    const p = pointer;
    const above = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + pixels(20)];
    if (draft.kind === 'line') {
      const points = draft.n.map(q => [...q]);
      if (draft.arcEnd) {
        points.at(-1)[2] = bulgeThrough(points.at(-1), draft.arcEnd, p);
        points.push(draft.arcEnd);
      } else {
        points.push(p);
      }
      draw.preview(pathOf(pathPoint(points, true), true), false);
      const last = draft.n.at(-1);
      const l = distance(p, last);
      if (!draft.arcEnd && l) draw.label(...above(last, p), typed || formatNumber(l));
    } else if (draft.kind === 'rectangle') {
      const { a } = draft;
      draw.preview(pathOf([a, [p[0], a[1]], p, [a[0], p[1]]]));
      draw.label(
        (a[0] + p[0]) / 2,
        Math.max(a[1], p[1]) + pixels(20),
        typed || `${formatNumber(Math.abs(p[0] - a[0]))} × ${formatNumber(Math.abs(p[1] - a[1]))}`,
      );
    } else if (draft.kind === 'slot') {
      if (!draft.b) {
        draw.preview(pathOf([draft.a, p], true), false);
        draw.label(...above(draft.a, p), typed || formatNumber(distance(draft.a, p)));
      } else {
        const r = slotRadius(p);
        if (r > 0) draw.preview(shapePath({ type: 'slot', a: draft.a, b: draft.b, r }));
        draw.label((draft.a[0] + draft.b[0]) / 2, (draft.a[1] + draft.b[1]) / 2, typed || formatNumber(2 * r));
      }
    } else {
      const r = draft.r ?? distance(p, draft.m);
      if (draft.kind === 'circle') draw.previewCircle(draft.m, r);
      else
        draw.preview(
          pathOf(regularPoint({ ...draft, r, angle: Math.atan2(p[1] - draft.m[1], p[0] - draft.m[0]) * DEG })),
        );
      draw.label(draft.m[0], draft.m[1] + r + pixels(20), typed || `Ø ${formatNumber(2 * r)}`);
    }
  }

  function renderTrim() {
    const cut = findTrim(sketch.shapes, rawPointer, pixels(12));
    if (cut) draw.highlight({ piece: cut.piece }, 'var(--bad)', 5);
  }

  // Shape under the pointer: its outline first, then its inside
  function shapeUnder(target, p) {
    const ref = pickRef(sketch.shapes, p, pixels(12), ['line', 'arc']);
    if (ref && ref.length === 3) return ref[0];
    return target?.dataset?.shape ? +target.dataset.shape : null;
  }

  function offsetAmount() {
    const free = offsetDistance(sketch.shapeAt(offsetId), rawPointer);
    const amount = parseFloat(typed.replace(',', '.'));
    if (amount > 0) return Math.sign(free || 1) * amount;
    return round3(toGrid(free));
  }

  function renderOffset() {
    if (offsetId === null) {
      const id = shapeUnder(document.elementFromPoint(...(pressedAt || lastClient)), rawPointer);
      const s = id !== null && sketch.shapeAt(id);
      if (s) draw.preview(shapePathOf(s), false);
      return;
    }
    const d = offsetAmount();
    if (!d) return;
    try {
      for (const s of offsetShape(sketch.shapeAt(offsetId), d, { round: ui.round.checked }))
        draw.preview(shapePathOf(s), false);
      if (notice?.isPreview) notice = null;
    } catch (e) {
      notice = { text: e.message, isError: true, isPreview: true };
    }
    draw.label(rawPointer[0], rawPointer[1] + pixels(24), typed || `${d > 0 ? '+' : '−'}${formatNumber(Math.abs(d))}`);
  }

  function shapePathOf(s) {
    if (s.type !== 'circle') return shapePath(s);
    const {
      m: [x, y],
      r,
    } = s;
    return `M${x - r} ${-y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  }

  // What the relation tool would take now, and what it has already taken
  function hoveredRef() {
    if (!isRelationTool()) return null;
    // A click next to an axis must not count as a second pick when the first one is enough
    const ignored = canRelate(sketch.shapes, tool, picked) ? [...picked, ['xAxis'], ['yAxis']] : picked;
    return pickRef(sketch.shapes, rawPointer, pixels(10), nextKinds(sketch.shapes, tool, picked), ignored);
  }
  function renderPicks() {
    const extent = view.width + Math.hypot(...view.center);
    for (const ref of picked) {
      const target = shapeOfRef(sketch.shapes, ref, extent);
      if (target) draw.highlight(target, 'var(--select)', 5);
    }
    if (selectedRelation >= 0) {
      for (const ref of sketch.constraints[selectedRelation]?.refs || []) {
        const target = shapeOfRef(sketch.shapes, ref, extent);
        if (target) draw.highlight(target, 'var(--select)', 4);
      }
    }
    const ref = hoveredRef();
    const target = ref && shapeOfRef(sketch.shapes, ref, extent);
    if (target) draw.highlight(target, 'var(--primary)', 5);
  }

  function hintText() {
    if (draft?.kind === 'line')
      return draft.arcEnd
        ? 'Yayın geçeceği noktaya tıkla'
        : 'Uzunluk yazıp Enter. İlk noktaya tıkla: kapat. Enter: açık bırak. A: yay';
    if (draft?.kind === 'rectangle') return 'Ölçü yaz: 40x25 Enter';
    if (draft?.kind === 'slot') return draft.b ? 'Genişliği yaz ya da tıkla' : 'Boyu yaz ya da tıkla';
    if (draft) return 'Çap yaz, Enter';
    if (tool === 'trim')
      return sketch.shapes.length ? 'Silinecek parçaya tıkla. Kırmızı görünen yer gider' : 'Önce bir şeyler çiz';
    if (tool === 'offset')
      return offsetId === null ? 'Ötelenecek şekle tıkla' : 'Tarafı fareyle seç. Uzaklığı yaz, Enter ya da tıkla';
    if (tool === 'dimension')
      return picked.length
        ? 'İkinci yeri seç ya da boşluğa tıkla: seçtiğin yerin kendi ölçüsü'
        : 'Kenara, daireye ya da noktaya tıkla';
    if (isRelationTool())
      return picked.length ? `${CONSTRAINT_NAMES[tool]}: ikinci yeri seç` : `${CONSTRAINT_NAMES[tool]}: ${pickHint()}`;
    if (tool === 'select') {
      if (picked.length) return 'Shift ile seçmeyi sürdür ya da yukarıdan bir ilişki seç';
      return selected()
        ? 'Kareler: boyutlandır. Ölçüye tıkla: değer yaz. Yuvarlak nokta: köşeyi taşı, kenarı yay yap'
        : 'Şekle tıkla. Shift ile kenar ve nokta seçilir';
    }
    return (
      options.showPath?.(sketch.shapes) ||
      (selected()
        ? 'Karelerinden boyutlandır ya da yeni şekil çiz'
        : 'Tıkla ya da basılı tutup sürükle. Sağ tuş: kaydır, tekerlek: yaklaş')
    );
  }
  function pickHint() {
    if (tool === 'fixed') return 'yerinde kalacak nokta, kenar ya da daireye tıkla';
    if (tool === 'horizontal' || tool === 'vertical') return 'bir kenara ya da iki noktaya tıkla';
    if (tool === 'concentric') return 'iki daireye tıkla';
    if (tool === 'coincident') return 'önce noktaya tıkla';
    if (tool === 'midpoint') return 'önce noktaya, sonra kenara tıkla';
    if (tool === 'tangent') return 'daire ya da yaya, sonra değeceği yere tıkla';
    return 'iki kenara tıkla. İlki yerinde kalır';
  }

  function updateControls() {
    const { shapes, constraints } = sketch;
    ui.done.disabled = !shapes.some(s => !s.hole);
    ui.onFace.hidden = !options.selectFace || !!shapes.length || !!draft;
    ui.remove.disabled = !selected() && selectedRelation < 0;
    ui.undo.disabled = !sketch.canUndo;
    ui.redo.disabled = !sketch.canRedo;
    ui.arc.classList.toggle('active', arcMode);
    ui.arc.hidden = tool !== 'line';
    ui.sidesField.hidden = tool !== 'polygon';
    ui.roundField.hidden = tool !== 'offset';
    ui.position.textContent = `X ${formatNumber(pointer[0])}  Y ${formatNumber(pointer[1])}`;
    ui.hint.textContent = notice?.text || hintText();
    ui.hint.classList.toggle('error', !!notice?.isError);
    ui.freedom.textContent = !constraints.length
      ? ''
      : status.freedom
        ? `${status.freedom} yönde serbest`
        : 'İlişkili şekiller tam belirli';
    ui.freedom.classList.toggle('full', !status.freedom);
    panel.update({ shape: selected(), count: shapes.length, constraints, selected: selectedRelation, conflicts });
  }

  // --- drawing tools

  const slotRadius = p => {
    const { a, b, r } = draft;
    const l = distance(a, b) || 1;
    return r ?? round3(toGrid(Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l));
  };

  function addShape(shape) {
    sketch.change(() => {
      if (ui.hole.checked && !shape.isOpen) shape.hole = true;
      selectedId = sketch.add(shape);
    });
    draft = null;
    typed = '';
  }

  // Result of a click or of a typed size
  function place(p) {
    if (tool === 'line') return placeLinePoint(p);
    if (!draft) {
      if (tool === 'circle') draft = { kind: tool, m: p };
      else if (tool === 'polygon') draft = { kind: tool, m: p, k: Math.max(3, Math.min(60, +ui.sides.value || 6)) };
      else draft = { kind: tool, a: p };
      return;
    }
    const type = SHAPE_TYPE[tool];
    if (tool === 'rectangle') {
      if (p[0] !== draft.a[0] && p[1] !== draft.a[1]) addShape({ type, a: draft.a, b: p });
    } else if (tool === 'slot') {
      if (!draft.b) {
        if (distance(p, draft.a) > 0) draft.b = p;
        return;
      }
      const r = slotRadius(p);
      if (r > 0) addShape({ type, a: draft.a, b: draft.b, r });
    } else {
      const r = draft.r ?? round3(distance(p, draft.m));
      if (!(r > 0)) return;
      if (tool === 'circle') addShape({ type, m: draft.m, r });
      else
        addShape({
          type,
          m: draft.m,
          r,
          k: draft.k,
          angle: round3(Math.atan2(p[1] - draft.m[1], p[0] - draft.m[0]) * DEG),
        });
    }
  }

  function placeLinePoint(p) {
    if (!draft) {
      draft = { kind: 'line', n: [p] };
      return;
    }
    const { n, arcEnd } = draft;
    const isFirst = q => q[0] === n[0][0] && q[1] === n[0][1];
    if (arcEnd) {
      const bulge = bulgeThrough(n.at(-1), arcEnd, pointer);
      if (bulge) n.at(-1)[2] = round3(bulge);
      delete draft.arcEnd;
      if (!isFirst(arcEnd)) n.push(arcEnd);
      else if (n.length > 1) addShape({ type: 'polygon', n });
      return;
    }
    if (distance(n.at(-1), p) === 0) return;
    if (arcMode) draft.arcEnd = p;
    else if (!isFirst(p)) n.push(p);
    else if (n.length > 2 || n.some(q => q[2])) addShape({ type: 'polygon', n });
  }

  function placeTyped() {
    const numbers = typed.split(/[x×*;\s]+/).map(q => parseFloat(q.replace(',', '.')));
    if (tool === 'offset') return placeOffset();
    typed = '';
    if (!draft || !(numbers[0] > 0)) return;
    if (draft.kind === 'line' || (draft.kind === 'slot' && !draft.b)) {
      const from = draft.n?.at(-1) || draft.a;
      const angle = Math.atan2(pointer[1] - from[1], pointer[0] - from[0]);
      place([round3(from[0] + Math.cos(angle) * numbers[0]), round3(from[1] + Math.sin(angle) * numbers[0])]);
    } else if (draft.kind === 'rectangle') {
      const height = numbers[1] > 0 ? numbers[1] : numbers[0];
      const { a } = draft;
      place([
        round3(a[0] + Math.sign(pointer[0] - a[0] || 1) * numbers[0]),
        round3(a[1] + Math.sign(pointer[1] - a[1] || 1) * height),
      ]);
    } else {
      draft.r = numbers[0] / 2;
      place(pointer);
    }
  }

  // --- trim, offset, relations

  function trimAt(p) {
    const cut = findTrim(sketch.shapes, p, pixels(12));
    if (!cut) return;
    const before = sketch.shapes[cut.index];
    const count = sketch.constraints.length;
    const wasRelated = sketch.isRelated(before.id);
    commit(() => {
      sketch.trim(cut);
      selectedId = null;
      selectedRelation = -1;
    });
    const lost = count - sketch.constraints.length;
    if (before.hole && !before.isOpen && !cut.whole)
      tally('Boşluğun çizgisi açıldı. Kapanana kadar katıdan çıkarılmaz');
    else if (wasRelated && lost > 0) tally(`${lost} ilişki kırpılan kenarla birlikte kalktı`);
    render();
  }

  function placeOffset() {
    const d = offsetAmount();
    if (!d) return;
    const id = offsetId;
    clearNotice();
    try {
      sketch.change(() => sketch.offset(id, d, { round: ui.round.checked, hole: ui.hole.checked }));
      offsetId = null;
    } catch (e) {
      tally(e.message, true);
    }
    typed = '';
    refresh();
  }

  function pickAt(p) {
    clearNotice();
    const ref = hoveredRef();
    if (!ref) {
      if (canRelate(sketch.shapes, tool, picked)) relate();
      else picked = [];
      return;
    }
    picked.push(ref);
    if (!nextKinds(sketch.shapes, tool, picked).length) relate();
  }

  // Applies the tool to the picked references
  function relate(type = tool) {
    const refs = picked;
    picked = [];
    clearNotice();
    let index = -1;
    try {
      sketch.change(() => {
        index = sketch.relate(type, refs);
      });
      selectedId = null;
      selectedRelation = -1;
    } catch (e) {
      tally(e.message, true);
      conflicts = e.conflicts || [];
    }
    refresh();
    // Later, because the click that got us here still moves the focus to the drawing
    if (type === 'dimension' && index >= 0) setTimeout(() => overlay.edit(`dimension:${index}`));
  }

  function changeDimension(index, value) {
    clearNotice();
    try {
      sketch.change(() => sketch.setDimension(index, value));
    } catch (e) {
      tally(e.message, true);
      conflicts = e.conflicts || [];
    }
    refresh();
  }

  // --- dragging

  function dragHandle(p, e) {
    const { handle, original, from } = drag;
    const [name, detail] = handle.split(':');
    const keep = sketch.state;
    let arrow = true;
    if (name === 'box') {
      const grip = squares(original).find(q => q[0] === detail);
      if (!grip) return;
      const to = snap([grip[1] + p[0] - from[0], grip[2] + p[1] - from[1]], original.id);
      sketch.restart();
      arrow = sketch.replace({ ...squareUp(original, detail, to), id: original.id });
    } else if (name === 'turn') {
      const [x0, y0, x1, y1] = boxValue(original);
      const angleOf = q => Math.atan2(q[1] - (y0 + y1) / 2, q[0] - (x0 + x1) / 2) * DEG;
      const step = e.shiftKey ? 1 : 15;
      guides = [];
      const turn = Math.round((angleOf(p) - angleOf(from)) / step) * step;
      turnAngle = ((turn + 540) % 360) - 180;
      sketch.restart();
      arrow = sketch.rotate(original, turnAngle);
    } else if (name === 'bend') {
      const i = +detail;
      const shape = structuredClone(original);
      const [x, y] = shape.n[i];
      const bulge = bulgeThrough(shape.n[i], shape.n[(i + 1) % shape.n.length], p);
      shape.n[i] = bulge ? [x, y, round3(bulge)] : [x, y];
      sketch.restart();
      arrow = sketch.replace(shape, {
        held: [
          [shape.id, 'bulge', i],
          [shape.id, 'point', i],
        ],
      });
    } else {
      const i = +detail;
      const shape = structuredClone(selected());
      const to = snap(p, shape.id);
      if (shape.type === 'polygon') {
        shape.n[i][0] = to[0];
        shape.n[i][1] = to[1];
      } else {
        shape[i ? 'b' : 'a'] = to;
      }
      arrow = sketch.replace(shape, { held: [[shape.id, 'point', i]] });
    }
    if (!arrow) sketch.state = keep;
    drag.refused = !arrow;
  }

  function dragShape(p) {
    const move = [toGrid(p[0] - drag.from[0]), toGrid(p[1] - drag.from[1])];
    if (!drag.moved && !move[0] && !move[1]) return;
    drag.moved = true;
    drag.refused = !sketch.replace(translate(drag.original, ...move));
  }

  function endDrag() {
    if (!drag) return;
    const { pan, refused, moved, handle, original } = drag;
    drag = null;
    guides = [];
    turnAngle = null;
    if (!pan) {
      sketch.end();
      const stayed = JSON.stringify(original) === JSON.stringify(selected());
      if (refused || ((moved || handle) && stayed && sketch.isRelated(original.id)))
        tally('İlişkiler ve ölçüler bu şekli burada tutuyor');
    }
    refresh();
  }

  // --- events

  let lastClient = [0, 0];

  svg.addEventListener('pointerdown', e => {
    svg.focus();
    lastClient = [e.clientX, e.clientY];
    if (e.button === 1 || e.button === 2) {
      drag = { pan: [e.clientX, e.clientY], center: [...view.center] };
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
      return;
    }
    const p = toSketch(e);
    rawPointer = p;
    const { handle } = e.target.dataset;
    if (handle !== undefined && !draft) {
      clearNotice();
      sketch.begin();
      drag = { handle, original: structuredClone(selected()), from: p };
      svg.setPointerCapture(e.pointerId);
      return;
    }
    if (tool === 'select') return pressSelect(e, p);
    if (tool === 'trim') return trimAt(p);
    if (tool === 'offset') {
      if (offsetId !== null) return placeOffset();
      clearNotice();
      offsetId = shapeUnder(e.target, p);
      return render();
    }
    if (isRelationTool()) {
      pickAt(p);
      return render();
    }
    clearNotice();
    pointer = snap(p);
    selectedId = null;
    selectedRelation = -1;
    pressedAt = [e.clientX, e.clientY];
    svg.setPointerCapture(e.pointerId);
    place(pointer);
    refresh();
  });

  function pressSelect(e, p) {
    clearNotice();
    selectedRelation = -1;
    if (e.shiftKey) {
      const ref = pickRef(sketch.shapes, p, pixels(10), ['point', 'line', 'arc']);
      const known = picked.findIndex(r => JSON.stringify(r) === JSON.stringify(ref));
      if (known >= 0) picked.splice(known, 1);
      else if (ref) picked = [...picked, ref].slice(-2);
      selectedId = null;
      return refresh();
    }
    picked = [];
    // An open line is thin: help by looking around the pointer
    const near = pickRef(sketch.shapes, p, pixels(7), ['line', 'arc']);
    const { shape } = e.target.dataset;
    selectedId = shape !== undefined ? +shape : near?.length === 3 ? near[0] : null;
    if (selectedId !== null) {
      sketch.begin();
      drag = { original: structuredClone(selected()), from: p };
      svg.setPointerCapture(e.pointerId);
    }
    refresh();
  }

  svg.addEventListener('pointermove', e => {
    lastClient = [e.clientX, e.clientY];
    if (drag?.pan) {
      const scale = view.width / svg.clientWidth;
      view.center = [
        drag.center[0] - (e.clientX - drag.pan[0]) * scale,
        drag.center[1] + (e.clientY - drag.pan[1]) * scale,
      ];
      return render();
    }
    const p = toSketch(e);
    rawPointer = p;
    guides = [];
    pointer = DRAW_TOOLS.includes(tool) ? snap(p) : p;
    overHandle = !draft && e.target.dataset?.handle !== undefined;
    if (overHandle) guides = [];
    if (drag?.handle) dragHandle(p, e);
    else if (drag) dragShape(p);
    render();
  });

  svg.addEventListener('pointerup', e => {
    const start = pressedAt;
    pressedAt = null;
    // Press, drag and release also draws
    if (start && draft && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) {
      pointer = snap(toSketch(e));
      place(pointer);
      refresh();
    }
    endDrag();
  });
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('contextmenu', e => e.preventDefault());
  svg.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      const p = toSketch(e);
      const width = Math.min(1500, Math.max(12, view.width * (e.deltaY > 0 ? 1.14 : 1 / 1.14)));
      const scale = width / view.width;
      view.center = [p[0] + (view.center[0] - p[0]) * scale, p[1] + (view.center[1] - p[1]) * scale];
      view.width = width;
      render();
    },
    { passive: false },
  );

  function selectTool(next) {
    // With edges already picked, a relation button works at once
    if (next in CONSTRAINT_NAMES && tool === 'select' && canRelate(sketch.shapes, next, picked)) return relate(next);
    const keepsPicks =
      next in CONSTRAINT_NAMES && tool === 'select' && nextKinds(sketch.shapes, next, picked).length > 0;
    if (!keepsPicks) picked = [];
    tool = next;
    draft = null;
    typed = '';
    offsetId = null;
    arcMode = false;
    selectedRelation = -1;
    if (next !== 'select') selectedId = null;
    clearNotice();
    for (const b of dialog.querySelectorAll('[data-tool]')) b.classList.toggle('active', b.dataset.tool === tool);
    refresh();
  }

  function remove() {
    if (selectedRelation >= 0) {
      const index = selectedRelation;
      selectedRelation = -1;
      return commit(() => sketch.unrelate(index));
    }
    if (!selected()) return;
    commit(() => {
      sketch.remove(selectedId);
      selectedId = null;
    });
  }

  function undo() {
    clearNotice();
    picked = [];
    selectedRelation = -1;
    if (draft?.arcEnd) delete draft.arcEnd;
    else if (draft?.n?.length > 1) draft.n.pop();
    else if (draft) draft = null;
    else if (offsetId !== null) offsetId = null;
    else sketch.undo();
    if (!selected()) selectedId = null;
    refresh();
  }
  function redo() {
    clearNotice();
    picked = [];
    selectedRelation = -1;
    sketch.redo();
    if (!selected()) selectedId = null;
    refresh();
  }

  // Escape gives up one thing at a time: the drawing, the picks, the tool, the selection
  function stepBack() {
    if (draft || typed) {
      draft = null;
      typed = '';
    } else if (picked.length || offsetId !== null) {
      picked = [];
      offsetId = null;
    } else if (isRelationTool() || tool === 'trim' || tool === 'offset') {
      selectTool('select');
      return true;
    } else if (selectedId !== null || selectedRelation >= 0) {
      selectedId = null;
      selectedRelation = -1;
    } else {
      return false;
    }
    clearNotice();
    refresh();
    return true;
  }

  function chooseImage() {
    if (image) {
      image = null;
      ui.image.textContent = 'Resim altlığı';
      return render();
    }
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const picture = new Image();
        picture.onload = () => {
          image = { url: reader.result, ratio: picture.height / picture.width, width: 100 };
          ui.image.textContent = 'Resmi kaldır';
          render();
        };
        picture.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  dialog.addEventListener('click', e => {
    const next = e.target.closest('[data-tool]')?.dataset.tool;
    if (next) selectTool(next);
  });
  ui.arc.onclick = () => {
    arcMode = !arcMode;
    render();
  };
  ui.undo.onclick = undo;
  ui.redo.onclick = redo;
  ui.remove.onclick = remove;
  ui.image.onclick = chooseImage;
  ui.grid.onchange = render;
  ui.round.onchange = render;

  dialog.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.target.closest('input,select')) return;
    const letter = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (letter !== 'z' && letter !== 'y') return;
      e.preventDefault();
      return letter === 'y' || e.shiftKey ? redo() : undo();
    }
    if (e.key === 'Escape') {
      if (stepBack()) e.preventDefault();
      return;
    }
    if (e.key === 'Enter' && e.target === svg) {
      if (typed) placeTyped();
      else if (draft?.kind === 'line' && draft.n.length > 1) addShape({ type: 'polygon', n: draft.n, isOpen: true });
      else if (isRelationTool() && canRelate(sketch.shapes, tool, picked)) return relate();
      return refresh();
    }
    if (e.key === 'Backspace') {
      if (typed) {
        typed = typed.slice(0, -1);
        return render();
      }
      return draft ? undo() : remove();
    }
    if (e.key === 'Delete') return remove();
    if ((draft || offsetId !== null) && /^[\d.,x*]$/i.test(e.key)) {
      typed += e.key;
      return render();
    }
    if (TOOL_KEYS[letter] && !draft) return selectTool(TOOL_KEYS[letter]);
    if (letter === 'a' && tool === 'line') {
      arcMode = !arcMode;
      render();
    }
  });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    if (draft || selectedId !== null) return;
    if (!sketch.isChanged) return close(null);
    tally('Çizim duruyor. Bitirmek için sağ üstteki düğmeleri kullan');
    render();
  });

  function close(value) {
    dialog.close();
    document.body.classList.remove('sketching');
    G.viewDrawing(null);
    finish?.(value);
    finish = null;
  }
  ui.cancel.onclick = () => close(null);
  ui.done.onclick = () => close(sketch.value());
  ui.onFace.onclick = () => close({ selectFace: true });
  new ResizeObserver(() => dialog.open && render()).observe(svg);

  function fitView() {
    const points = [
      ...sketch.shapes.flatMap(s => {
        const box = boxValue(s);
        return [
          [box[0], box[1]],
          [box[2], box[3]],
        ];
      }),
      ...faceOutlines.flat(),
    ];
    if (!points.length) {
      view.center = options.viewpoint?.m || [0, 0];
      view.width = Math.max(90, Math.min(420, options.viewpoint?.g || 130));
      return;
    }
    const x = points.map(p => p[0]);
    const y = points.map(p => p[1]);
    const low = [Math.min(...x), Math.min(...y)];
    const high = [Math.max(...x), Math.max(...y)];
    view.center = [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2];
    view.width = Math.max(70, (high[0] - low[0]) * 1.7, (high[1] - low[1]) * 2.9);
  }

  // duzlem: { o, x, y, n, tabla }. Without it (mirrored or scaled sketches) the scene is hidden and a plain sheet is shown.
  // Resolves to the sketch, null when cancelled, or { yuzSec: true } when a face should be chosen first.
  return (source, settings = {}) =>
    new Promise(resolve => {
      finish = resolve;
      options = settings;
      sketch = createSketch(source);
      faceOutlines = settings.ground || [];
      facePoints = faceOutlines.flatMap(cornersOf);
      neighbours = settings.near || [];
      plane = settings.plane || null;
      image = null;
      drag = null;
      guides = [];
      turnAngle = null;
      selectedId = null;
      overlay.clear();
      ui.image.textContent = 'Resim altlığı';
      ui.title.textContent = settings.heading || 'Eskiz';
      ui.done.textContent = settings.button || 'Katı yap';
      ui.hole.checked = false;
      fitView();
      document.body.classList.add('sketching');
      dialog.showModal();
      selectTool(sketch.shapes.length ? 'select' : settings.helper || 'line');
      svg.focus();
    });
}
