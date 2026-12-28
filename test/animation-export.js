// Opens a GLB with the loader of three.js and reads vertex positions at a time, in our own millimetres.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

globalThis.self ??= globalThis;

export async function openGlb(file) {
  const { scene, animations } = await new GLTFLoader().parseAsync(file.buffer, '');
  const mixer = new THREE.AnimationMixer(scene);
  let action = null;
  return {
    scene,
    animations,
    meshes: () => {
      const found = [];
      scene.traverse(item => item.isSkinnedMesh && found.push(item));
      return found;
    },
    play(name, time) {
      action?.stop();
      action = mixer.clipAction(animations.find(clip => clip.name === name));
      action.setLoop(THREE.LoopOnce);
      action.clampWhenFinished = true;
      action.play();
      mixer.setTime(time);
      scene.updateMatrixWorld(true);
    },
    vertices(mesh) {
      const point = new THREE.Vector3();
      const result = new Float32Array(mesh.geometry.attributes.position.count * 3);
      for (let index = 0; index < result.length / 3; index += 1) {
        mesh.getVertexPosition(index, point).applyMatrix4(mesh.matrixWorld);
        result.set([point.x * 1000, -point.z * 1000, point.y * 1000], index * 3);
      }
      return result;
    },
  };
}

/** The largest distance between two lists of vertices. */
export function furthest(a, b) {
  let most = 0;
  for (let index = 0; index < a.length; index += 3)
    most = Math.max(most, Math.hypot(a[index] - b[index], a[index + 1] - b[index + 1], a[index + 2] - b[index + 2]));
  return most;
}
