// The pictures of parts: the part itself and the shape the engine collides with.

import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { subtract, turnBetween } from '../vector.js';

const CREASE = Math.PI / 6;
const MOST_EDGES = 200000; // corner numbers: edges of a larger part cost more than they show

/** The part drawn around a point of its own. stage.js shifts the drawing so that its node stands at the centre of mass. */
export function partMesh(part, centre) {
  const plain = new THREE.BufferGeometry();
  const positions = Float32Array.from(part.positions, (value, index) => value - centre[index % 3]);
  plain.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  plain.setIndex(new THREE.BufferAttribute(Uint32Array.from(part.indices), 1));
  const geometry = toCreasedNormals(plain, CREASE);
  const material = new THREE.MeshStandardMaterial({ color: part.color, roughness: 0.6, metalness: 0.02 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const node = new THREE.Group();
  node.add(mesh);
  if (part.indices.length < MOST_EDGES) {
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(plain, 30),
      new THREE.LineBasicMaterial({ color: '#1b2630', transparent: true, opacity: 0.35 }),
    );
    edges.raycast = () => {};
    node.add(edges);
    node.userData.edges = edges;
  }
  plain.dispose();
  Object.assign(node.userData, { id: part.id, mesh });
  return node;
}

const COLORS = ['#e0834a', '#4a90d9', '#5bb381', '#d9b44a', '#a678c8', '#d9667a', '#4bb3b8'];

/** The collision shape around the same centre, every piece in its own colour. first: where the colours begin. */
export function shapeMesh(shape, centre, first = 0) {
  const group = new THREE.Group();
  const add = (geometry, index) => {
    const color = COLORS[(first + index) % COLORS.length];
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.75, roughness: 0.8 }),
    );
    mesh.raycast = () => {};
    const lines = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry, 15),
      new THREE.LineBasicMaterial({ color: '#1b2630', transparent: true, opacity: 0.6 }),
    );
    lines.raycast = () => {};
    mesh.add(lines);
    group.add(mesh);
    return mesh;
  };
  if (shape.kind === 'ball') {
    add(new THREE.SphereGeometry(shape.radius, 32, 20), 0).position.set(...subtract(shape.centre, centre));
  } else if (shape.kind === 'box') {
    const mesh = add(new THREE.BoxGeometry(...shape.half.map(value => value * 2)), 0);
    mesh.position.set(...subtract(shape.centre, centre));
    mesh.quaternion.set(...shape.turn);
  } else if (shape.kind === 'cylinder') {
    const mesh = add(new THREE.CylinderGeometry(shape.radius, shape.radius, shape.half * 2, 48), 0);
    mesh.position.set(...subtract(shape.centre, centre));
    mesh.quaternion.set(...turnBetween([0, 1, 0], shape.axis)); // cylinders of three.js stand along y
  } else {
    shape.pieces.forEach((piece, index) => {
      const points = [];
      for (let corner = 0; corner < piece.length; corner += 3)
        points.push(
          new THREE.Vector3(piece[corner] - centre[0], piece[corner + 1] - centre[1], piece[corner + 2] - centre[2]),
        );
      add(new ConvexGeometry(points), index);
    });
  }
  return group;
}

export function disposeTree(root) {
  root.traverse(child => {
    child.geometry?.dispose();
    for (const material of [child.material].flat()) material?.dispose();
  });
  root.removeFromParent();
}
