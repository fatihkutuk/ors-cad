// The 3D picture of the physics mode. Everything stands on a "table" that leans with the slope, as a real one would.

import * as THREE from 'three';
import { createViewport } from '../../shared/viewport.js';
import { tableTurn } from '../recording.js';
import { add, rotate, subtract } from '../vector.js';
import { jointMark, stretchSpring } from './joint-marks.js';
import { disposeTree, partMesh, shapeMesh } from './part-meshes.js';

const list = ({ x, y, z }) => [x, y, z];
const READINGS = 300; // pixels the readings take on the right

/** onFrame(seconds) and onPick(event) as in viewport.js. */
export function createStage(canvas, { onFrame, onPick }) {
  const viewport = createViewport(canvas, { onFrame, onPick });
  const { scene, camera, floor, helpers } = viewport;
  const table = new THREE.Group();
  const marks = new THREE.Group();
  const pointer = new THREE.Group(); // what a click would choose
  table.add(marks, pointer);
  scene.add(table);

  let nodes = new Map(); // id -> group of part-meshes.js
  let shapes = new Map();
  let content = null; // { scene, prepared, joints: [{ joint, mark, place }] }
  let pivot = [0, 0, 0];
  let withFloor = true;
  let selected = null;
  let showShapes = false;
  let reach = 100;
  let grip = null;

  const color = name => getComputedStyle(canvas).getPropertyValue(name).trim() || '#2f7dd1';

  function clear() {
    for (const node of nodes.values()) disposeTree(node);
    for (const node of shapes.values()) disposeTree(node);
    nodes = new Map();
    shapes = new Map();
  }

  /** New parts. prepared: see prepare.js; a part without an entry cannot take part and is not drawn. */
  function setParts(parts, prepared) {
    clear();
    for (const part of parts) {
      const ready = prepared.get(part.id);
      if (!ready) continue;
      const node = partMesh(part, ready.solid.centre);
      node.position.set(...ready.solid.centre);
      nodes.set(part.id, node);
      table.add(node);
    }
    content = { prepared, scene: null };
  }

  /** The drawing stands around the middle of the full part; the centre of mass of a sparsely printed one is elsewhere. */
  const shiftOf = body => subtract(content.prepared.get(body.id).solid.centre, body.centre);
  function shiftDrawing(node, shift) {
    for (const child of node.children) child.position.set(...shift);
  }

  function setMarks(joints) {
    for (const child of [...marks.children]) disposeTree(child);
    content.marks = joints.map(joint => {
      const mark = jointMark(joint, { size: Math.max(4, reach * 0.16), color: color('--select') });
      marks.add(mark);
      return { joint, mark };
    });
  }

  /** physics: buildScene() of scene.js or the scene of a trial. */
  function setScene(physics) {
    content.scene = physics;
    withFloor = Boolean(physics.floor);
    const box = bounds();
    const middle = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
    pivot = [middle.x, middle.y, physics.floor?.height ?? middle.z];
    const here = new Set(physics.bodies.map(body => body.id));
    for (const [id, node] of nodes) {
      node.userData.away = !here.has(id);
      node.visible = !physics.isTrial || here.has(id);
      if (node.userData.away) {
        node.position.set(...content.prepared.get(id).solid.centre);
        node.quaternion.identity();
        shiftDrawing(node, [0, 0, 0]);
      }
    }
    for (const body of physics.bodies) shiftDrawing(nodes.get(body.id), shiftOf(body));
    setMarks(physics.joints);
    paint();
  }

  /** The box around all drawn parts at the start, on the level table. */
  function bounds(bodies = content.scene?.bodies) {
    const box = new THREE.Box3();
    for (const body of bodies ?? []) {
      const { geometry } = nodes.get(body.id).userData.mesh;
      if (!body.turn && !body.place) {
        geometry.computeBoundingBox();
        box.union(geometry.boundingBox.clone().translate(new THREE.Vector3(...add(body.centre, shiftOf(body)))));
        continue;
      }
      geometry.computeBoundingSphere();
      const { center, radius } = geometry.boundingSphere;
      const place = body.place ?? body.centre;
      const own = add(list(center), shiftOf(body));
      const middle = add(place, body.turn ? rotate(body.turn, own) : own);
      box.union(
        new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...middle), new THREE.Vector3().setScalar(radius * 2)),
      );
    }
    return box;
  }

  /** Looks at the parts. extra: more points to keep in view, such as the way of a fall. */
  function aim(extra = []) {
    const box = bounds();
    for (const point of extra) box.expandByPoint(new THREE.Vector3(...point));
    if (withFloor) box.expandByPoint(new THREE.Vector3(...pivot));
    for (const { point } of content.scene.joints) box.expandByPoint(new THREE.Vector3(...point));
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    const before = reach;
    reach = Math.max(10, size.length() / 2);
    box.expandByVector(size.multiplyScalar(0.14));
    viewport.aim(box);
    viewport.controls.maxPolarAngle = withFloor ? 1.52 : Math.PI; // never from under the floor
    fitBeside(box);
    if (reach !== before && content.scene) setMarks(content.scene.joints);
  }

  /** Moves the camera until the box fills the part of the picture that the readings on the right leave free. */
  function fitBeside(box) {
    const { controls } = viewport;
    const right = 1 - (2 * READINGS) / Math.max(canvas.clientWidth, READINGS * 2);
    const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(
      index =>
        new THREE.Vector3(...['x', 'y', 'z'].map((axis, bit) => (index & (1 << bit) ? box.max[axis] : box.min[axis]))),
    );
    for (let round = 0; round < 4; round += 1) {
      camera.updateMatrixWorld();
      const seen = new THREE.Box3().setFromPoints(corners.map(corner => corner.clone().project(camera)));
      const wide = (seen.max.x - seen.min.x) / ((right + 1) * 0.94);
      const high = (seen.max.y - seen.min.y) / 1.7;
      const away = camera.position.clone().sub(controls.target);
      const half = Math.tan((camera.fov * Math.PI) / 360) * away.length();
      const aside = ((seen.max.x + seen.min.x - (right - 1)) / 2) * half * camera.aspect;
      const up = ((seen.max.y + seen.min.y) / 2) * half;
      const shift = new THREE.Vector3()
        .addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), aside)
        .addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), up);
      controls.target.add(shift);
      camera.position.copy(controls.target).addScaledVector(away, Math.max(wide, high));
      camera.updateProjectionMatrix();
      controls.update();
    }
  }

  function paint() {
    for (const [id, node] of nodes) {
      const { mesh, edges, away } = node.userData;
      const faint = away || (showShapes && shapes.has(id));
      mesh.material.transparent = faint;
      mesh.material.opacity = away ? 0.15 : faint ? 0.12 : 1;
      mesh.material.depthWrite = !faint;
      mesh.castShadow = !away;
      mesh.material.emissive.set(id === selected ? color('--select') : '#000000');
      mesh.material.emissiveIntensity = id === selected ? 0.12 : 0;
      if (edges) {
        edges.material.color.set(id === selected ? color('--select') : '#1b2630');
        edges.material.opacity = id === selected ? 1 : away ? 0.25 : 0.35;
      }
    }
    viewport.redraw();
  }

  function setShapes(visible) {
    showShapes = visible;
    for (const node of shapes.values()) disposeTree(node);
    shapes = new Map();
    if (visible)
      for (const [index, body] of (content.scene?.bodies ?? []).entries()) {
        const { shape, solid } = content.prepared.get(body.id);
        const node = shapeMesh(shape, solid.centre, index);
        shapes.set(body.id, node);
        node.position.set(...shiftOf(body));
        nodes.get(body.id).add(node);
      }
    paint();
  }

  /** Puts everything where it was at a moment. recording: of recording.js. */
  function show(recording, time) {
    const physics = content?.scene;
    if (!physics) return;
    const lean = { tilt: recording ? recording.tiltAt(time) : physics.tilt, direction: physics.direction };
    const turn = tableTurn(lean);
    table.quaternion.set(...turn);
    const moved = rotate(turn, pivot);
    const shift = pivot.map((value, axis) => value - moved[axis]);
    table.position.set(...shift);
    floor.visible = withFloor;
    helpers.visible = withFloor;
    for (const item of [floor, helpers]) {
      item.quaternion.set(...turn);
      item.position.set(...pivot);
    }
    const poses = new Map();
    for (const body of physics.bodies) {
      const { place, turn: way } = recording.at(time, body.id);
      poses.set(body.id, { place, way, centre: body.centre });
      const node = nodes.get(body.id);
      node.position.set(...place);
      node.quaternion.set(...way);
    }
    const carried = (id, point) => {
      if (id === null) return point;
      const { place, way, centre } = poses.get(id);
      return add(
        place,
        rotate(
          way,
          point.map((value, axis) => value - centre[axis]),
        ),
      );
    };
    for (const { joint, mark } of content.marks ?? []) {
      const start = carried(joint.first, joint.point);
      mark.position.set(...start);
      if (joint.type === 'spring') stretchSpring(mark, start, carried(joint.second, joint.end));
      else {
        mark.quaternion.set(...poses.get(joint.first).way);
        if (mark.userData.along) mark.quaternion.multiply(mark.userData.along);
      }
    }
    viewport.redraw();
  }

  /** The part under the pointer: { id, point, normal } on the table, or null. */
  function pick(event) {
    const meshes = [...nodes.values()].filter(node => node.visible).map(node => node.userData.mesh);
    const hit = viewport.hit(event, meshes);
    if (!hit) return null;
    const node = hit.object.parent;
    const normal = hit.face.normal.clone().applyQuaternion(node.quaternion);
    return {
      id: node.userData.id,
      away: node.userData.away,
      point: list(table.worldToLocal(hit.point.clone())),
      normal: list(normal),
    };
  }

  /** Where the pointer meets the plane through `point` (table) that faces the viewer, on the table. */
  function follow(event, point) {
    const through = table.localToWorld(new THREE.Vector3(...point));
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      camera.getWorldDirection(new THREE.Vector3()),
      through,
    );
    viewport.hit(event, []); // aims the ray
    const target = viewport.ray.ray.intersectPlane(plane, new THREE.Vector3());
    return target && list(table.worldToLocal(target));
  }

  /** Which way the pointer looks, as a unit direction on the table. */
  function lookDirection(event) {
    viewport.hit(event, []);
    return list(viewport.ray.ray.direction.clone().applyQuaternion(table.quaternion.clone().invert()));
  }

  /** The line between the hand and the held point. ends: null or [from, to] on the table. */
  function setGrip(ends) {
    if (grip) disposeTree(grip);
    grip = null;
    if (ends) {
      const geometry = new THREE.BufferGeometry().setFromPoints(ends.map(point => new THREE.Vector3(...point)));
      grip = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({ color: color('--select'), depthTest: false, transparent: true }),
      );
      grip.renderOrder = 11;
      table.add(grip);
    }
    viewport.redraw();
  }

  /** Shows what a click would choose. target: null or { point, axis } on the table. */
  function setPointer(target) {
    for (const child of [...pointer.children]) disposeTree(child);
    if (target) {
      const mark = jointMark(
        { type: target.kind === 'ball' ? 'ball' : 'hinge', axis: target.axis },
        { size: Math.max(4, (target.radius ?? reach * 0.08) * 1.6), color: color('--warn') },
      );
      mark.position.set(...target.point);
      if (mark.userData.along) mark.quaternion.copy(mark.userData.along);
      pointer.add(mark);
    }
    viewport.redraw();
  }

  return {
    viewport,
    setParts,
    setScene,
    setShapes,
    setPointer,
    setGrip,
    aim,
    show,
    pick,
    follow,
    lookDirection,
    get pivot() {
      return pivot;
    },
    select(id) {
      selected = id;
      if (content) paint();
    },
    refreshTheme() {
      viewport.paintTheme();
      if (!content?.scene) return;
      setMarks(content.scene.joints);
      paint();
    },
    dispose() {
      clear();
      viewport.dispose();
    },
  };
}
