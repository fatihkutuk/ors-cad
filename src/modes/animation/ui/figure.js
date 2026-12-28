// Draws the body: meshes that follow the bones on the graphics card. One vertex belongs to at most four bones.

import * as THREE from 'three';

const ZERO = new THREE.Vector3();

/**
 * A body: { meshes: [{ id?, name, color, roughness?, positions, normals, indices, joints, weights }] }, rest pose, mm.
 */
export function createFigure(viewport) {
  const group = new THREE.Group();
  viewport.scene.add(group);
  let bones = [];
  let skeleton = null;
  let meshes = [];

  function clear() {
    for (const mesh of meshes) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    skeleton?.dispose();
    group.clear();
    meshes = [];
    bones = [];
  }

  function show(body, rig) {
    clear();
    bones = rig.bones.map(bone => {
      const made = new THREE.Bone();
      made.position.set(...bone.head);
      return made;
    });
    if (bones.length) group.add(...bones);
    group.updateMatrixWorld(true);
    skeleton = new THREE.Skeleton(bones);
    meshes = body.meshes.map(part => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(part.positions, 3));
      geometry.setAttribute('normal', new THREE.BufferAttribute(part.normals, 3));
      geometry.setAttribute('skinIndex', new THREE.BufferAttribute(part.joints, 4));
      geometry.setAttribute('skinWeight', new THREE.BufferAttribute(part.weights, 4));
      geometry.setIndex(new THREE.BufferAttribute(part.indices, 1));
      const material = new THREE.MeshStandardMaterial({ color: part.color, roughness: part.roughness ?? 0.7 });
      const mesh = new THREE.SkinnedMesh(geometry, material);
      mesh.bind(skeleton, new THREE.Matrix4());
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.userData = { id: part.id ?? null, name: part.name };
      group.add(mesh);
      return mesh;
    });
    viewport.redraw();
  }

  return {
    group,
    show,
    clear,
    get meshes() {
      return meshes;
    },
    /** world: worldPose() of skeleton.js. offset: how far the whole figure has walked. */
    pose(world, offset = [0, 0, 0]) {
      bones.forEach((bone, index) => {
        bone.position.set(...world.places[index]);
        bone.quaternion.set(...world.turns[index]);
      });
      group.position.set(...offset);
      for (const mesh of meshes) {
        mesh.boundingSphere = null;
        mesh.boundingBox = null;
      }
      viewport.redraw();
    },
    /** Lights up the parts for which `test(id)` holds. */
    highlight(test) {
      const color = new THREE.Color(getComputedStyle(viewport.renderer.domElement).getPropertyValue('--select').trim());
      for (const mesh of meshes) {
        const on = test?.(mesh.userData.id) ?? false;
        mesh.material.emissive.copy(on ? color : new THREE.Color(0));
        mesh.material.emissiveIntensity = on ? 0.35 : 0;
      }
      viewport.redraw();
    },
    recolor(colors) {
      meshes.forEach((mesh, index) => mesh.material.color.set(colors[index]));
      viewport.redraw();
    },
    /** What is under the pointer: { bone: index, id, name, point, normal } or null. */
    hit(event) {
      const found = viewport.hit(event, meshes);
      if (!found) return null;
      const { skinIndex, skinWeight } = found.object.geometry.attributes;
      const totals = new Map();
      for (const vertex of [found.face.a, found.face.b, found.face.c])
        for (let slot = 0; slot < 4; slot += 1) {
          const bone = skinIndex.getComponent(vertex, slot);
          totals.set(bone, (totals.get(bone) ?? 0) + skinWeight.getComponent(vertex, slot));
        }
      const [bone] = [...totals].sort((a, b) => b[1] - a[1])[0];
      return {
        bone,
        id: found.object.userData.id,
        name: found.object.userData.name,
        point: found.point.toArray(),
        normal: found.face.normal.toArray(),
      };
    },
    /** The two places where the line under the pointer enters and leaves the body, or null. */
    through(event) {
      viewport.hit(event, []);
      const hits = [];
      for (const mesh of meshes) {
        mesh.material.side = THREE.DoubleSide;
        mesh.raycast(viewport.ray, hits);
        mesh.material.side = THREE.FrontSide;
      }
      if (hits.length < 2) return null;
      hits.sort((a, b) => a.distance - b.distance);
      return [hits[0].point.toArray(), hits[1].point.toArray()];
    },
    box: () => {
      const box = new THREE.Box3();
      for (const mesh of meshes) {
        mesh.computeBoundingBox();
        box.union(mesh.boundingBox);
      }
      return box.isEmpty() ? box.setFromCenterAndSize(ZERO, new THREE.Vector3(100, 100, 100)) : box;
    },
    dispose() {
      clear();
      group.removeFromParent();
    },
  };
}
