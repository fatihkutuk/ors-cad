// Draws the skeleton over the body: a slim shape for every bone and a dot at every joint. Click a dot to choose a bone.

import * as THREE from 'three';
import { DEGREES, distance, frameOf, rotate, sideOf, subtract } from '../math.js';

const DOT = 7; // radius in pixels
const UP = new THREE.Vector3(0, 0, 1);

export function createBonesView(viewport) {
  const group = new THREE.Group();
  viewport.helpers.add(group);
  const dotShape = new THREE.SphereGeometry(1, 14, 10);
  const boneShape = new THREE.ConeGeometry(0.5, 1, 4).rotateX(Math.PI / 2).translate(0, 0, 0.5);
  let items = [];
  let selected = null;
  let hovered = -1;
  const read = (name, fallback) =>
    getComputedStyle(viewport.renderer.domElement).getPropertyValue(name).trim() || fallback;

  function clear() {
    for (const item of items) {
      item.dot.material.dispose();
      item.shape.material.dispose();
    }
    group.clear();
    items = [];
  }

  function paint() {
    const [normal, active] = [
      new THREE.Color(read('--measure', '#3c4b5a')),
      new THREE.Color(read('--select', '#1769d2')),
    ];
    items.forEach((item, index) => {
      const on = item.id === selected;
      item.dot.material.color.copy(on || index === hovered ? active : normal);
      item.shape.material.color.copy(on ? active : normal);
      item.shape.material.opacity = on ? 0.75 : 0.32;
      item.dot.material.opacity = on || index === hovered ? 1 : 0.7;
    });
    viewport.redraw();
  }

  return {
    group,
    show(skeleton) {
      clear();
      const material = () => new THREE.MeshBasicMaterial({ depthTest: false, transparent: true });
      items = skeleton.bones.map((bone, index) => {
        const dot = new THREE.Mesh(dotShape, material());
        const shape = new THREE.Mesh(boneShape, material());
        dot.renderOrder = 11;
        shape.renderOrder = 10;
        dot.userData.index = index;
        group.add(shape, dot);
        const along = subtract(bone.tail, bone.head);
        return {
          id: bone.id,
          dot,
          shape,
          along,
          reach: distance(bone.tail, bone.head),
          turn: frameOf(along, sideOf(along)),
        };
      });
      paint();
    },
    pose(world) {
      items.forEach((item, index) => {
        const place = world.places[index];
        item.dot.position.set(...place);
        item.shape.position.set(...place);
        const direction = new THREE.Vector3(...rotate(world.turns[index], item.along)).normalize();
        item.shape.quaternion.setFromUnitVectors(UP, direction);
        item.shape.scale.set(item.reach * 0.16, item.reach * 0.16, item.reach);
      });
      viewport.redraw();
    },
    select(id) {
      selected = id;
      paint();
    },
    paint,
    /** Radius of a dot that looks equally large everywhere. */
    dotSize(place) {
      const { camera } = viewport;
      const pixel = (2 * Math.tan((camera.fov * DEGREES) / 2)) / (viewport.renderer.domElement.clientHeight || 1);
      return camera.position.distanceTo(place) * pixel * DOT;
    },
    fit() {
      if (!group.visible) return;
      for (const item of items) item.dot.scale.setScalar(this.dotSize(item.dot.position));
    },
    /** The bone whose dot is under the pointer, or null. */
    at(event) {
      if (!group.visible) return null;
      const found = viewport.hit(event, items.map(item => item.dot)); // prettier-ignore
      return found ? items[found.object.userData.index].id : null;
    },
    dotOf: id => items.find(item => item.id === id)?.dot,
    hover(event) {
      const id = event ? this.at(event) : null;
      const index = items.findIndex(item => item.id === id);
      if (index !== hovered) {
        hovered = index;
        paint();
      }
      return index >= 0;
    },
    dispose() {
      clear();
      dotShape.dispose();
      boneShape.dispose();
    },
  };
}
