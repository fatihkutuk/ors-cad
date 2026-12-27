// The 3D view of the design steps: orbit with the mouse, click a part to open it.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { lowestPoint } from '../airframe.js';
import { buildModel } from './model.js';

const SELECTED = '#1769d2';

export function createView(canvas, { onPick }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 20000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.15;
  scene.add(new THREE.HemisphereLight('#ffffff', '#aab4bb', 2.4));
  const sun = new THREE.DirectionalLight('#fff6ea', 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun, sun.target);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshStandardMaterial({ roughness: 1 }));
  floor.receiveShadow = true;
  scene.add(floor);

  let model = null;
  let span = 0;
  let dirty = true;
  let frame = 0;
  let highlighted = null;
  controls.addEventListener('change', () => {
    dirty = true;
  });

  function paintTheme() {
    const style = getComputedStyle(canvas);
    const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    scene.background = new THREE.Color(read('--canvas', '#e9edf1'));
    floor.material.color.set(read('--surface', '#ffffff'));
    dirty = true;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas.parentElement;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  }

  function aim(size) {
    const distance = size * 2.5 * Math.max(1, 1.25 / camera.aspect);
    camera.position.set(distance * 0.62, -distance * 0.72, distance * 0.55);
    controls.target.set(0, 0, 0);
    controls.minDistance = size * 0.3;
    controls.maxDistance = size * 9;
    camera.far = size * 30;
    camera.near = size / 200;
    camera.updateProjectionMatrix();
  }

  /** airframe, resolved: results of the store. spec: the chosen propeller. */
  function show(airframe, resolved, spec) {
    model?.dispose();
    model = buildModel(airframe, resolved, spec);
    scene.add(model.group);
    const size = resolved.layout.wheelbase + resolved.propeller.diameter * 1000;
    floor.position.z = lowestPoint(airframe) - 0.5;
    floor.scale.setScalar(size * 1.1);
    sun.position.set(size * 0.6, -size * 0.8, size * 1.6);
    Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: size * 5 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = size / 900;
    if (!span || Math.abs(size - span) / span > 0.25) aim(size);
    span = size;
    highlight(highlighted);
  }

  /** group: 'motor', 'propeller', 'battery', 'frame', 'electronics', 'payload' or null. */
  function highlight(group) {
    highlighted = group;
    model?.group.traverse(child => {
      if (!child.material?.emissive) return;
      const active = group !== null && child.userData.part?.group === group;
      child.material.emissive.set(active ? SELECTED : '#000000');
      child.material.emissiveIntensity = active ? 0.22 : 0;
    });
    dirty = true;
  }

  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  let pressed = null;
  canvas.addEventListener('pointerdown', event => {
    pressed = [event.clientX, event.clientY];
  });
  canvas.addEventListener('pointerup', event => {
    if (!pressed || Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 5 || !model) return;
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(pointer, camera);
    const [hit] = ray.intersectObject(model.group, true).filter(item => item.object.name !== 'blur');
    if (hit) onPick(hit.object.userData.part);
  });

  function loop() {
    frame = requestAnimationFrame(loop);
    controls.update();
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas.parentElement);
  paintTheme();
  resize();
  loop();
  return {
    show,
    highlight,
    paintTheme,
    /** A picture for the design list. */
    snapshot(width, height) {
      renderer.render(scene, camera);
      const scale = Math.max(width / canvas.width, height / canvas.height);
      const picture = Object.assign(document.createElement('canvas'), { width, height });
      const part = [width / scale, height / scale];
      picture
        .getContext('2d')
        .drawImage(canvas, (canvas.width - part[0]) / 2, (canvas.height - part[1]) / 2, ...part, 0, 0, width, height);
      return picture.toDataURL('image/webp', 0.8);
    },
    reset: () => {
      aim(span);
      dirty = true;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      model?.dispose();
      renderer.dispose();
    },
  };
}
