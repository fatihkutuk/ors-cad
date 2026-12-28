// The view cube and the zoom buttons in the corner of the viewport.
import { icon } from '../ui/icons.js';
import { boxOfAll, look } from './view.js';
import { $, app } from './context.js';

export function setupViewCube() {
  const { G } = app;
  document.querySelectorAll('#viewControls [data-c]').forEach(b => {
    b.innerHTML = icon(b.dataset.c, 18);
    b.onclick = () =>
      ({
        home: () => G.look('iso', boxOfAll()),
        fitInto: () => look(),
        plus: () => G.scaleBy(0.75),
        minus: () => G.scaleBy(1.33),
      })[b.dataset.c]();
  });
  // The cube works both ways: dragging it turns the scene, turning the scene turns it.
  // A click on a face goes to that view
  const viewCube = $('#viewCube');
  let press = null,
    rotated = false;
  viewCube.onpointerdown = e => {
    if (e.button && e.button !== 2) return;
    e.preventDefault();
    press = [e.clientX, e.clientY];
    rotated = false;
    viewCube.setPointerCapture(e.pointerId);
  };
  viewCube.onpointermove = e => {
    if (!press) return;
    const x = e.clientX - press[0],
      y = e.clientY - press[1];
    if (!rotated && Math.hypot(x, y) < 4) return;
    rotated = true;
    viewCube.classList.add('hold');
    G.rotateVector(-x * 0.016, -y * 0.016);
    press = [e.clientX, e.clientY];
  };
  viewCube.onpointerup = e => {
    const t = press;
    press = null;
    viewCube.classList.remove('hold');
    if (!t || rotated || e.button) return;
    const g = document.elementsFromPoint(e.clientX, e.clientY).find(q => q.dataset?.g)?.dataset.g;
    if (g) look(g);
  };
  viewCube.onpointercancel = () => {
    press = null;
    viewCube.classList.remove('hold');
  };
  viewCube.oncontextmenu = e => e.preventDefault();
  for (const [g, r, u, n] of [
    ['front', [1, 0, 0], [0, 0, 1], [0, -1, 0]],
    ['rear', [-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    ['right', [0, 1, 0], [0, 0, 1], [1, 0, 0]],
    ['left', [0, -1, 0], [0, 0, 1], [-1, 0, 0]],
    ['top', [1, 0, 0], [0, 1, 0], [0, 0, 1]],
    ['bottom', [1, 0, 0], [0, -1, 0], [0, 0, -1]],
  ])
    $(`#viewCube [data-g=${g}]`).style.transform =
      `matrix3d(${[...r, 0, ...u.map(v => -v), 0, ...n, 0, ...n.map(v => v * 25), 1].join()})`;
  G.after.push(() => {
    const m = G.cam.matrixWorldInverse.elements,
      e = v => (Math.abs(v) < 1e-6 ? 0 : v);
    $('#viewCube .inside').style.transform =
      `matrix3d(${[m[0], -m[1], m[2], 0, m[4], -m[5], m[6], 0, m[8], -m[9], m[10], 0, 0, 0, 0, 1].map(e).join()})`;
  });
}
