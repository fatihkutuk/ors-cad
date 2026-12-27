// Turns the airframe list into three.js objects. Units are millimetres.

import * as THREE from 'three';
import { bladeMeshes, hubSize } from '../propeller-mesh.js';

const METAL_GROUPS = new Set(['motor']);

function roundedShape(length, width, corner) {
  const shape = new THREE.Shape();
  const x = length / 2;
  const y = width / 2;
  const radius = Math.min(corner, x, y);
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x, y - radius);
  shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2);
  shape.lineTo(-x + radius, y);
  shape.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + radius);
  shape.absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5);
  return shape;
}

function plateGeometry(part, holes) {
  const [length, width, height] = part.size;
  const shape = roundedShape(length, width, part.corner);
  for (const hole of holes) {
    const path = new THREE.Path();
    path.absarc(
      hole.position[0] - part.position[0],
      hole.position[1] - part.position[1],
      hole.radius,
      0,
      Math.PI * 2,
      true,
    );
    shape.holes.push(path);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 8 });
  return geometry.translate(0, 0, -height / 2);
}

function geometryOf(part, holes) {
  if (part.shape === 'cylinder') {
    const geometry = new THREE.CylinderGeometry(part.radius, part.radius, part.height, 36);
    return part.lying ? geometry.rotateZ(-Math.PI / 2) : geometry.rotateX(Math.PI / 2);
  }
  if (part.shape === 'tube') {
    const [length, outer] = part.size;
    return new THREE.CylinderGeometry(outer / 2, outer / 2, length, 32).rotateZ(-Math.PI / 2);
  }
  if (part.corner) return plateGeometry(part, holes);
  return new THREE.BoxGeometry(...part.size);
}

function propellerObject(part, propeller, spec) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: part.color, roughness: 0.45, side: THREE.DoubleSide });
  for (const mesh of bladeMeshes(propeller, spec, part.flipped ? -part.spin : part.spin)) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(mesh.positions, 3));
    geometry.setIndex(mesh.indices);
    geometry.computeVertexNormals();
    group.add(new THREE.Mesh(geometry, material));
  }
  const hub = hubSize(propeller);
  const middle = new THREE.Mesh(
    new THREE.CylinderGeometry(hub.radius, hub.radius, hub.height, 28).rotateX(Math.PI / 2),
    material,
  );
  group.add(middle);
  // Seen when the propeller turns too fast for the eye
  const blurMaterial = new THREE.MeshBasicMaterial({
    color: part.color,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const blur = new THREE.Mesh(new THREE.CircleGeometry(part.radius, 48), blurMaterial);
  blur.visible = false;
  blur.name = 'blur';
  group.add(blur);
  return group;
}

/**
 * Returns { group, propellers, dispose }. propellers: [{ index, spin, object, blur }].
 * Every mesh carries userData.part, so that a click finds the part.
 */
export function buildModel(airframe, resolved, propellerSpec) {
  const group = new THREE.Group();
  const propellers = [];
  for (const part of airframe) {
    if (part.hole) continue;
    let object;
    if (part.shape === 'propeller') {
      object = propellerObject(part, resolved.propeller, propellerSpec);
      propellers.push({ index: part.rotor, spin: part.spin, object, blur: object.getObjectByName('blur') });
    } else {
      const holes = airframe.filter(other => other.hole && other.of === part.id);
      const metal = METAL_GROUPS.has(part.group);
      const material = new THREE.MeshStandardMaterial({
        color: part.color,
        roughness: metal ? 0.35 : 0.65,
        metalness: metal ? 0.35 : 0,
      });
      object = new THREE.Mesh(geometryOf(part, holes), material);
      object.castShadow = true;
      object.receiveShadow = true;
    }
    object.position.set(...part.position);
    object.rotation.z = (part.turn * Math.PI) / 180;
    object.traverse(child => {
      child.userData.part = part;
      child.castShadow = child.name !== 'blur';
    });
    group.add(object);
  }
  function dispose() {
    group.traverse(child => {
      child.geometry?.dispose();
      child.material?.dispose();
    });
    group.removeFromParent();
  }
  return { group, propellers, dispose };
}

/** Shows blades when slow and a disc when fast. angle in radians. */
export function turnPropeller(propeller, angle, rpm) {
  const { object, blur, spin } = propeller;
  object.rotation.z = spin * angle;
  const fast = rpm > 900;
  if (blur.visible === fast) return;
  blur.visible = fast;
  for (const child of object.children) {
    if (child !== blur) {
      child.material.transparent = fast;
      child.material.opacity = fast ? 0.35 : 1;
    }
  }
}
