// The rings that turn a bone. Each ring turns around one of the bone's own axes; a hinge has a single ring.

import * as THREE from 'three';
import { element } from '../../shared/dom.js';
import { DEGREES } from '../math.js';

const COLORS = ['#d9534a', '#3f9b62', '#2f7fd6']; // bend, sideways, around itself
const PIXELS = 74;
const STEP = 15; // degrees, with Shift

/** onTurn(axisIndex, degrees, done): the turn since the start of the drag. */
export function createRings(viewport, stage, { onTurn, onCancel }) {
  const group = new THREE.Group();
  group.visible = false;
  viewport.helpers.add(group);
  const label = element('div', { className: 'animation-angle', hidden: true });
  stage.append(label);

  const rings = COLORS.map((color, axis) => {
    const place = new THREE.Group();
    if (axis === 0) place.rotation.y = Math.PI / 2;
    if (axis === 1) place.rotation.x = Math.PI / 2;
    const line = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.022, 10, 72),
      new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.9 }),
    );
    line.renderOrder = 20;
    // A wider ring that is not drawn makes the thin one easy to grab
    const grip = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.1, 6, 40),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    grip.userData.axis = axis;
    place.add(line, grip);
    group.add(place);
    return { place, line, grip, color: new THREE.Color(color) };
  });
  let hovered = -1;

  const shown = () => rings.filter(ring => ring.place.visible).map(ring => ring.grip);
  function paint(index) {
    if (hovered === index) return;
    hovered = index;
    rings.forEach((ring, axis) => {
      ring.line.material.opacity = index < 0 || index === axis ? 0.9 : 0.35;
      ring.line.scale.setScalar(1);
      ring.line.material.color.copy(ring.color);
      if (index === axis) ring.line.material.color.lerp(new THREE.Color('#ffffff'), 0.35);
    });
    viewport.redraw();
  }

  const toScreen = point => {
    const { width, height } = viewport.renderer.domElement.getBoundingClientRect();
    const flat = point.clone().project(viewport.camera);
    return new THREE.Vector2((flat.x * width) / 2, (-flat.y * height) / 2);
  };

  function hit(event) {
    if (!group.visible) return null;
    const found = viewport.hit(event, shown());
    if (!found) return null;
    const { axis } = found.object.userData;
    const center = group.getWorldPosition(new THREE.Vector3());
    const normal = new THREE.Vector3().setComponent(axis, 1).applyQuaternion(group.quaternion);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, center);
    const sight = viewport.camera.position.clone().sub(center).normalize();
    const faces = Math.abs(sight.dot(normal)) > 0.25;
    const armOf = point => point.clone().sub(center).projectOnPlane(normal).normalize();
    const start = armOf(found.point);
    // A ring seen from its edge is pulled along the screen instead
    const tangent = new THREE.Vector3().crossVectors(normal, start);
    const reach = group.scale.x;
    const first = toScreen(found.point);
    const along = toScreen(found.point.clone().addScaledVector(tangent, reach * 0.2)).sub(first);
    const pixels = along.length() / 0.2; // for one radian
    along.normalize();
    const origin = [event.clientX, event.clientY];
    let last = start.clone();
    let total = 0;

    function read(moved) {
      if (faces) {
        viewport.hit(moved, []);
        const point = viewport.ray.ray.intersectPlane(plane, new THREE.Vector3());
        if (!point) return total;
        const arm = armOf(point);
        // Added up in small pieces, so that more than half a turn is possible
        total += Math.atan2(new THREE.Vector3().crossVectors(last, arm).dot(normal), last.dot(arm)) / DEGREES;
        last = arm;
      } else {
        const pull = (moved.clientX - origin[0]) * along.x + (moved.clientY - origin[1]) * along.y;
        total = pull / Math.max(20, pixels) / DEGREES;
      }
      return moved.shiftKey ? Math.round(total / STEP) * STEP : total;
    }
    const tell = (moved, degrees) => {
      const box = stage.getBoundingClientRect();
      label.hidden = false;
      label.textContent = `${Math.round(degrees)}°`;
      label.style.left = `${moved.clientX - box.left + 16}px`;
      label.style.top = `${moved.clientY - box.top - 28}px`;
    };
    paint(axis);
    return {
      move(moved) {
        const degrees = read(moved);
        tell(moved, onTurn(axis, degrees, false) ?? degrees);
      },
      end(moved) {
        label.hidden = true;
        paint(-1);
        const degrees = read(moved);
        if (Math.abs(degrees) > 0.05) onTurn(axis, degrees, true);
        else onCancel?.();
      },
      cancel() {
        label.hidden = true;
        paint(-1);
        onCancel?.();
      },
    };
  }

  return {
    hit,
    hover(event) {
      const found = event && group.visible ? viewport.hit(event, shown()) : null;
      paint(found ? found.object.userData.axis : -1);
      return Boolean(found);
    },
    /** place, frame: where the rings stand and how their axes lie. hinge: only the ring around z. */
    show(place, frame, hinge) {
      group.visible = true;
      group.position.set(...place);
      group.quaternion.set(...frame);
      rings[0].place.visible = !hinge;
      rings[1].place.visible = !hinge;
      viewport.redraw();
    },
    hide() {
      if (!group.visible) return;
      group.visible = false;
      viewport.redraw();
    },
    /** Keeps the rings the same size on screen. */
    fit() {
      if (!group.visible) return;
      const { camera } = viewport;
      const away = camera.position.distanceTo(group.position);
      const height = viewport.renderer.domElement.clientHeight || 1;
      group.scale.setScalar((away * Math.tan((camera.fov * DEGREES) / 2) * 2 * PIXELS) / height);
    },
    dispose() {
      label.remove();
    },
  };
}
