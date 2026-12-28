// The 3D view a mode shares: millimetres, z up, floor grid, sun with shadows, orbit with the mouse.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/** onFrame(seconds): called before every picture; return true when something moved. */
export function createViewport(canvas, { onFrame, onPick } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 1, 50000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.15;
  scene.add(new THREE.HemisphereLight('#ffffff', '#aab4bb', 2.2));
  const sun = new THREE.DirectionalLight('#fff6ea', 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun, sun.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 1 }));
  floor.receiveShadow = true;
  const helpers = new THREE.Group(); // left out of pictures and videos
  scene.add(floor, helpers);
  let grid = null;
  let dirty = true;
  let frame = 0;
  let last = performance.now();
  let reach = 100;
  let gridStep = 1;
  let held = false;
  controls.addEventListener('change', () => {
    dirty = true;
  });

  function drawGrid() {
    const step = 10 ** Math.floor(Math.log10(reach / 2));
    gridStep = step;
    const count = Math.min(200, Math.ceil((reach * 6) / step) * 2);
    const line = getComputedStyle(canvas).getPropertyValue('--border').trim() || '#c9d1d8';
    if (grid) {
      helpers.remove(grid);
      grid.geometry.dispose();
      grid.material.dispose();
    }
    grid = new THREE.GridHelper(count * step, count, line, line);
    grid.rotation.x = Math.PI / 2;
    grid.position.z = reach / 5000;
    grid.raycast = () => {};
    helpers.add(grid);
  }

  function paintTheme() {
    const style = getComputedStyle(canvas);
    const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    scene.background = new THREE.Color(read('--canvas', '#e9edf1'));
    floor.material.color.set(read('--surface', '#ffffff'));
    drawGrid();
    dirty = true;
  }

  function resize() {
    if (held) return;
    const { clientWidth: width, clientHeight: height } = canvas.parentElement;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  }

  /** Looks at a box from the front right. direction: from the box towards the camera. */
  function aim(box, direction = [0.62, -0.72, 0.42]) {
    const middle = box.getCenter(new THREE.Vector3());
    const size = Math.max(10, box.getSize(new THREE.Vector3()).length() / 2);
    reach = size;
    const angle = (camera.fov * Math.PI) / 360;
    const distance = (size / Math.sin(angle)) * Math.max(1, 1 / camera.aspect);
    camera.near = size / 100;
    camera.far = size * 60;
    camera.updateProjectionMatrix();
    controls.target.copy(middle);
    camera.position.copy(middle).addScaledVector(new THREE.Vector3(...direction).normalize(), distance);
    controls.maxDistance = size * 30;
    controls.update();
    floor.scale.setScalar(size * 40);
    sun.position.copy(middle).add(new THREE.Vector3(size, -size * 1.4, size * 3));
    sun.target.position.copy(middle);
    const wide = size * 2.5;
    Object.assign(sun.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide, near: 1, far: size * 9 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = size / 700;
    drawGrid();
    dirty = true;
  }

  const ray = new THREE.Raycaster();
  /** The nearest hit of a pointer event on the given objects, or undefined. */
  function hit(event, objects) {
    const box = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(objects, true)[0];
  }

  let pressed = null;
  const press = event => {
    pressed = event.button === 0 ? [event.clientX, event.clientY] : null;
  };
  const release = event => {
    if (!pressed || Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 5) return;
    pressed = null;
    onPick?.(event);
  };
  canvas.addEventListener('pointerdown', press);
  canvas.addEventListener('pointerup', release);

  function loop(now) {
    frame = requestAnimationFrame(loop);
    const seconds = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (held) return;
    if (onFrame?.(seconds)) dirty = true;
    controls.update();
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas.parentElement);
  resize();
  paintTheme();
  frame = requestAnimationFrame(loop);

  return {
    THREE,
    scene,
    camera,
    controls,
    renderer,
    helpers,
    floor,
    sun,
    ray,
    aim,
    hit,
    paintTheme,
    redraw: () => {
      dirty = true;
    },
    /** While held, someone else draws: no own pictures, no moving camera, and a new window size waits. */
    hold(on) {
      held = on;
      controls.enabled = !on;
      if (!on) resize();
    },
    /** Moves the grid under a figure that walks on the spot. way: how far it has come, in millimetres. */
    slideGrid([x, y]) {
      const [left, front] = [-(x % gridStep) || 0, -(y % gridStep) || 0];
      if (Math.abs(grid.position.x - left) + Math.abs(grid.position.y - front) < 1e-6) return;
      grid.position.x = left;
      grid.position.y = front;
      dirty = true;
    },
    /** One picture of any size without the grid and handles. The canvas goes back to its size on the next frame. */
    picture(width, height) {
      const target = new THREE.WebGLRenderTarget(width, height, { samples: 4, colorSpace: THREE.SRGBColorSpace });
      const { aspect } = camera;
      const { visible } = helpers;
      helpers.visible = false;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      const pixels = new Uint8Array(width * height * 4);
      renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
      renderer.setRenderTarget(null);
      target.dispose();
      helpers.visible = visible;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      const result = Object.assign(document.createElement('canvas'), { width, height });
      const context = result.getContext('2d');
      const image = context.createImageData(width, height);
      for (let row = 0; row < height; row += 1)
        image.data.set(pixels.subarray(row * width * 4, (row + 1) * width * 4), (height - 1 - row) * width * 4);
      context.putImageData(image, 0, 0);
      dirty = true;
      return result;
    },
    snapshot(width = 320, height = 220) {
      return this.picture(width, height).toDataURL('image/webp', 0.8);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', press);
      canvas.removeEventListener('pointerup', release);
      controls.dispose();
      scene.traverse(child => {
        child.geometry?.dispose();
        for (const material of [child.material].flat()) material?.dispose();
      });
      renderer.dispose();
    },
  };
}
