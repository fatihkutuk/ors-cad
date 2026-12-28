// Signs for joints in the scene: a ring and an axis for a hinge, a double arrow for a slider, a ball, a cube, a coil.

import * as THREE from 'three';
import { turnBetween } from '../vector.js';

const COILS = 7;

/** size: about how large the sign is, in mm. */
export function jointMark({ type, axis }, { size, color }) {
  const group = new THREE.Group();
  // Drawn over the parts: a pin inside a hole could not be seen otherwise
  const paint = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.9 });
  const add = geometry => {
    const mesh = new THREE.Mesh(geometry, paint);
    mesh.renderOrder = 10;
    mesh.raycast = () => {};
    group.add(mesh);
    return mesh;
  };
  const thin = size * 0.035;
  if (type === 'hinge') {
    add(new THREE.CylinderGeometry(thin, thin, size * 2, 8));
    add(new THREE.TorusGeometry(size * 0.45, thin, 8, 40)).rotation.x = Math.PI / 2;
  } else if (type === 'slider') {
    add(new THREE.CylinderGeometry(thin, thin, size * 1.6, 8));
    for (const side of [-1, 1]) {
      const tip = add(new THREE.ConeGeometry(size * 0.14, size * 0.35, 12));
      tip.position.y = side * size * 0.9;
      if (side < 0) tip.rotation.x = Math.PI;
    }
  } else if (type === 'ball') add(new THREE.SphereGeometry(size * 0.22, 20, 14));
  else if (type === 'fixed') add(new THREE.BoxGeometry(size * 0.35, size * 0.35, size * 0.35));
  else {
    add(new THREE.SphereGeometry(size * 0.1, 12, 8));
    group.userData.far = add(new THREE.SphereGeometry(size * 0.1, 12, 8));
    const line = new THREE.Line(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(180), 3)),
      new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true }),
    );
    line.renderOrder = 10;
    line.frustumCulled = false;
    line.raycast = () => {};
    group.add(line);
    Object.assign(group.userData, { line, size });
  }
  // The signs are drawn along y
  if (axis) group.userData.along = new THREE.Quaternion(...turnBetween([0, 1, 0], axis));
  return group;
}

/** Draws a spring from the place of its sign to `end`, both in the axes of the parent. */
export function stretchSpring(group, start, end) {
  const { line, far, size } = group.userData;
  const { position } = line.geometry.attributes;
  const way = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
  const length = way.length() || 1;
  const along = way.clone().normalize();
  const side = new THREE.Vector3(Math.abs(along.z) < 0.9 ? 0 : 1, 0, Math.abs(along.z) < 0.9 ? 1 : 0)
    .cross(along)
    .normalize();
  const other = along.clone().cross(side);
  for (let index = 0; index < position.count; index += 1) {
    const share = index / (position.count - 1);
    const inside = share > 0.12 && share < 0.88;
    const angle = ((share - 0.12) / 0.76) * COILS * 2 * Math.PI;
    const point = along.clone().multiplyScalar(share * length);
    if (inside)
      point.addScaledVector(side, Math.cos(angle) * size * 0.16).addScaledVector(other, Math.sin(angle) * size * 0.16);
    position.setXYZ(index, point.x, point.y, point.z);
  }
  position.needsUpdate = true;
  far.position.copy(way);
}
