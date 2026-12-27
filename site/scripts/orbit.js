// Turns the camera around a target by drag or arrow keys. Vertical swipes still scroll the page, the wheel is never taken.
const DRAG_SPEED = 0.0075;
const KEY_STEP = 0.16;
const FOLLOW = 9;

export class Orbit {
  constructor(element, { azimuth, elevation, minElevation = -0.2, maxElevation = 1.35, onInput = () => {} }) {
    this.azimuth = azimuth;
    this.elevation = elevation;
    this.targetAzimuth = azimuth;
    this.targetElevation = elevation;
    this.limits = [minElevation, maxElevation];
    this.onInput = onInput;
    this.dragging = false;
    element.style.touchAction = 'pan-y';
    let last = null;
    element.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      last = [event.clientX, event.clientY];
      this.dragging = true;
      element.setPointerCapture(event.pointerId);
      element.dataset.dragging = 'true';
    });
    element.addEventListener('pointermove', event => {
      if (!last) return;
      this.turn(-(event.clientX - last[0]) * DRAG_SPEED, (event.clientY - last[1]) * DRAG_SPEED);
      last = [event.clientX, event.clientY];
    });
    const stop = () => {
      last = null;
      this.dragging = false;
      delete element.dataset.dragging;
    };
    element.addEventListener('pointerup', stop);
    element.addEventListener('pointercancel', stop);
    element.addEventListener('keydown', event => {
      const step = {
        ArrowLeft: [-KEY_STEP, 0],
        ArrowRight: [KEY_STEP, 0],
        ArrowUp: [0, KEY_STEP],
        ArrowDown: [0, -KEY_STEP],
      }[event.key];
      if (!step) return;
      event.preventDefault();
      this.turn(...step);
    });
  }

  turn(azimuth, elevation) {
    this.targetAzimuth += azimuth;
    this.targetElevation = Math.min(this.limits[1], Math.max(this.limits[0], this.targetElevation + elevation));
    this.onInput();
  }

  /** Moves toward the wanted angles. Returns true while the view still changes. */
  update(seconds) {
    const share = 1 - Math.exp(-FOLLOW * seconds);
    const azimuthGap = this.targetAzimuth - this.azimuth;
    const elevationGap = this.targetElevation - this.elevation;
    this.azimuth += azimuthGap * share;
    this.elevation += elevationGap * share;
    return Math.abs(azimuthGap) + Math.abs(elevationGap) > 1e-4;
  }

  place(camera, target, distance) {
    const flat = Math.cos(this.elevation) * distance;
    camera.position.set(
      target.x + flat * Math.cos(this.azimuth),
      target.y + flat * Math.sin(this.azimuth),
      target.z + Math.sin(this.elevation) * distance,
    );
    camera.lookAt(target);
  }
}
