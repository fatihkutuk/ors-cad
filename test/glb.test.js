import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { glb, withNormals } from '../src/io/glb.js';

globalThis.self ??= globalThis;

const box = (x, y, z) => {
  const geometry = new THREE.BoxGeometry(x, y, z);
  geometry.translate(0, 0, z / 2);
  return { positions: geometry.attributes.position.array, indices: Uint32Array.from(geometry.index.array) };
};
const load = file => new GLTFLoader().parseAsync(file.buffer, '');
const turn = (axis, degrees) =>
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis), (degrees * Math.PI) / 180).toArray();

describe('GLB yazıcı', () => {
  it('milimetreyi metreye, z yukarıyı y yukarıya çevirir', async () => {
    const { scene } = await load(
      glb({
        nodes: [{ name: 'Kutu', position: [100, 200, 0], rotation: turn([0, 0, 1], 90), mesh: 0 }],
        meshes: [{ name: 'Kutu', color: '#e0834a', ...box(40, 20, 60) }],
      }),
    );
    const size = new THREE.Box3().setFromObject(scene);
    // 90 degrees around the vertical axis: x and y change places
    expect(size.getSize(new THREE.Vector3()).toArray()).toEqual([0.02, 0.06, 0.04].map(v => expect.closeTo(v, 5)));
    expect(size.min.y).toBeCloseTo(0, 6);
    expect(size.getCenter(new THREE.Vector3()).x).toBeCloseTo(0.1, 6);
    expect(size.getCenter(new THREE.Vector3()).z).toBeCloseTo(-0.2, 6);
    expect(scene.getObjectByName('Kutu').material.color.getHexString()).toBe('e0834a');
  });

  it('keskin kenarda köşeyi ayırır, yumuşak yüzde ayırmaz', () => {
    const cube = new THREE.BoxGeometry(1, 1, 1);
    const corners = [];
    const place = new Map();
    const indices = [...cube.index.array].map(index => {
      const point = [0, 1, 2].map(axis => cube.attributes.position.array[index * 3 + axis]);
      if (!place.has(point.join())) {
        place.set(point.join(), place.size);
        corners.push(...point);
      }
      return place.get(point.join());
    });
    expect(place.size).toBe(8);
    expect(withNormals(Float32Array.from(corners), Uint32Array.from(indices)).source).toHaveLength(24);
    expect(withNormals(Float32Array.from(corners), Uint32Array.from(indices), 95).source).toHaveLength(8);
  });

  it('iskelet ve hareket başka okuyucuda aynı yere gider', async () => {
    // Two bones, the second starts 50 mm above the first and leans 90 degrees around x
    const lean = turn([0, 1, 0], 30);
    const upper = new THREE.Matrix4().compose(
      new THREE.Vector3(10, 5, 50),
      new THREE.Quaternion(...lean),
      new THREE.Vector3(1, 1, 1),
    );
    const { positions, indices } = box(20, 20, 100);
    const count = positions.length / 3;
    const joints = new Uint16Array(count * 4);
    const weights = new Float32Array(count * 4);
    for (let vertex = 0; vertex < count; vertex += 1) {
      joints[vertex * 4] = positions[vertex * 3 + 2] > 50 ? 1 : 0;
      weights[vertex * 4] = 1;
    }
    const bent = new THREE.Quaternion(...lean).multiply(new THREE.Quaternion(...turn([1, 0, 0], 90)));
    const file = glb({
      nodes: [
        { name: 'Alt', children: [1] },
        { name: 'Üst', position: [10, 5, 50], rotation: lean },
        { name: 'Gövde', mesh: 0, skin: 0 },
      ],
      meshes: [{ name: 'Gövde', color: '#808080', positions, indices, joints, weights }],
      skins: [{ joints: [0, 1], bind: [new THREE.Matrix4().toArray(), upper.toArray()] }],
      animations: [
        { name: 'Eğil', tracks: [{ node: 1, path: 'rotation', times: [0, 1], values: [lean, bent.toArray()] }] },
      ],
    });
    const { scene, animations } = await load(file);
    const mesh = scene.getObjectByProperty('isSkinnedMesh', true);
    const read = () => {
      scene.updateMatrixWorld(true);
      return Array.from({ length: mesh.geometry.attributes.position.count }, (_, index) =>
        mesh.getVertexPosition(index, new THREE.Vector3()).toArray(),
      );
    };
    const rest = read();
    mesh.geometry.attributes.position.array.forEach((value, index) =>
      expect(rest[Math.floor(index / 3)][index % 3]).toBeCloseTo(value, 5),
    );
    const mixer = new THREE.AnimationMixer(scene);
    mixer.clipAction(animations[0]).setLoop(THREE.LoopOnce).play().clampWhenFinished = true;
    mixer.update(1);
    const moved = read();
    // The same movement worked out in our own axes
    const now = new THREE.Matrix4().compose(new THREE.Vector3(10, 5, 50), bent, new THREE.Vector3(1, 1, 1));
    const motion = now.multiply(upper.clone().invert());
    rest.forEach((point, index) => {
      const own = new THREE.Vector3(point[0] * 1000, -point[2] * 1000, point[1] * 1000);
      if (own.z > 50) own.applyMatrix4(motion);
      expect(moved[index]).toEqual([own.x / 1000, own.z / 1000, -own.y / 1000].map(v => expect.closeTo(v, 5)));
    });
  });
});
