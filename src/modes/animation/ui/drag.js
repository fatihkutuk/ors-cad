// Dragging handles in the 3D view. Whoever is under the pointer gets the drag; the camera stands still meanwhile.

/**
 * A handler: { hit(event): drag | null, hover?(event | null) }. A drag: { move(event), end(event), cancel?() }.
 * The first handler that answers wins.
 */
export function createDrags(viewport, stage) {
  const canvas = viewport.renderer.domElement;
  const handlers = [];
  let active = null;

  // Before the camera controls on the canvas hear of it
  function down(event) {
    if (event.button !== 0 || event.target !== canvas) return;
    for (const handler of handlers) {
      const drag = handler.hit(event);
      if (!drag) continue;
      active = drag;
      viewport.controls.enabled = false;
      canvas.setPointerCapture(event.pointerId);
      event.stopPropagation();
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      return;
    }
  }
  function move(event) {
    if (active) return active.move(event);
    if (event.buttons || event.target !== canvas) return undefined;
    let over = false;
    for (const handler of handlers) over = handler.hover?.(over ? null : event) || over;
    canvas.style.cursor = over ? 'grab' : '';
    return undefined;
  }
  function finish(event) {
    if (!active) return;
    const drag = active;
    active = null;
    viewport.controls.enabled = true;
    if (event.type === 'pointercancel') drag.cancel?.();
    else drag.end(event);
  }
  stage.addEventListener('pointerdown', down, true);
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerup', finish);
  stage.addEventListener('pointercancel', finish);

  return {
    add: handler => handlers.push(handler),
    isActive: () => active !== null,
    dispose() {
      stage.removeEventListener('pointerdown', down, true);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', finish);
      stage.removeEventListener('pointercancel', finish);
    },
  };
}
