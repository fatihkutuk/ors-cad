// The stage of pictures and videos: background, floor, the frame of the picture and a camera that may circle around.
// What is seen on the output page is what the file shows.

import { element } from '../../shared/dom.js';
import { worldPose } from '../skeleton.js';

export const SIZES = {
  wide: { label: 'Yatay 1080p', width: 1920, height: 1080 },
  small: { label: 'Yatay 720p', width: 1280, height: 720 },
  tall: { label: 'Dikey (telefon)', width: 1080, height: 1920 },
  square: { label: 'Kare', width: 1080, height: 1080 },
};
export const LOOK = {
  size: 'wide',
  background: '#e9edf1',
  floor: 'shadow',
  camera: 'still',
  walking: 'place',
  fps: 30,
  what: 'clip',
  repeat: 3,
  kind: 'mp4',
};

export function createStage(app, container) {
  const { viewport, figure } = app;
  const { THREE, scene, camera, renderer, floor, controls, sun } = viewport;
  const UP = new THREE.Vector3(0, 0, 1);
  const shade = new THREE.Mesh(floor.geometry, new THREE.ShadowMaterial({ opacity: 0.22 }));
  shade.receiveShadow = true;
  shade.visible = false;
  let lines = null;
  scene.add(shade);
  const frame = element('div', { className: 'animation-frame', hidden: true });
  container.append(frame);
  let look = null;
  let clear = false; // a picture without background
  let saved = null;
  let before = null; // the camera of the other pages
  let fitted = ''; // what the camera was set up for
  let shift = new THREE.Vector3(); // how far the sun followed the figure

  const box = () => {
    const { width, height } = SIZES[look.size];
    const { clientWidth, clientHeight } = renderer.domElement;
    const scale = Math.min(clientWidth / width, clientHeight / height);
    return { width: width * scale, height: height * scale, share: (height * scale) / clientHeight };
  };
  function fitFrame() {
    if (!look) return;
    const { width, height } = box();
    Object.assign(frame.style, { width: `${width}px`, height: `${height}px` });
  }
  const observer = new ResizeObserver(fitFrame);
  observer.observe(container);

  function drawLines() {
    lines?.geometry.dispose();
    lines?.material.dispose();
    lines?.removeFromParent();
    lines = null;
    if (look?.floor !== 'lines') return;
    const size = floor.scale.x;
    const step = 10 ** Math.round(Math.log10(size / 60));
    const dark = new THREE.Color(look.background).getHSL({}).l > 0.5;
    lines = new THREE.GridHelper(step * 80, 80, dark ? '#000000' : '#ffffff', dark ? '#000000' : '#ffffff');
    lines.material.transparent = true;
    lines.material.opacity = 0.13;
    lines.rotation.x = Math.PI / 2;
    lines.position.z = size / 40000;
    lines.userData.step = step;
    scene.add(lines);
  }

  function set(next) {
    if (next && !before) before = { position: camera.position.clone(), target: controls.target.clone() };
    if (!next && before) {
      camera.position.copy(before.position);
      controls.target.copy(before.target);
      before = null;
      fitted = '';
      followSun([0, 0, 0]);
    }
    look = next;
    frame.hidden = !look;
    viewport.helpers.visible = !look;
    floor.visible = !look;
    shade.visible = Boolean(look) && look.floor !== 'none';
    shade.scale.copy(floor.scale);
    if (look) {
      scene.background = new THREE.Color(look.background);
      fitFrame();
    } else viewport.paintTheme();
    drawLines();
    viewport.redraw();
  }

  /** The light moves along with the figure, or its shadow would end somewhere. */
  function followSun(way) {
    const next = new THREE.Vector3(...way);
    sun.position.sub(shift).add(next);
    sun.target.position.sub(shift).add(next);
    shift = next;
  }

  const orbit = share =>
    look.camera === 'around' ? share * 2 * Math.PI : look.camera === 'swing' ? (share - 0.5) * (Math.PI / 3) : 0;

  /** Keeps the direction of the camera and takes the distance at which the whole show fits into the frame. */
  function fit(show, skeleton) {
    const { size, what, walking, camera: way } = look;
    const key = JSON.stringify([size, what, walking, way, walking === 'across' && show.duration]);
    if (key === fitted) return;
    fitted = key;
    const all = new THREE.Box3();
    for (let index = 0; index <= 8; index += 1) {
      place(show, skeleton, (show.duration * index) / 8);
      figure.group.updateMatrixWorld(true);
      all.union(figure.box().translate(figure.group.position));
    }
    restoreCamera();
    const { width, height, share } = box();
    const upright = Math.tan((camera.fov * Math.PI) / 360) * share;
    const sideways = (upright * width) / height;
    const middle = all.getCenter(new THREE.Vector3());
    const away = camera.position.clone().sub(controls.target).normalize();
    let distance = 0;
    for (let index = 0; index <= 12; index += 1) {
      const back = away.clone().applyAxisAngle(UP, orbit(index / 12));
      const right = new THREE.Vector3().crossVectors(UP, back).normalize();
      const over = new THREE.Vector3().crossVectors(back, right);
      for (let corner = 0; corner < 8; corner += 1) {
        const point = new THREE.Vector3(
          corner & 1 ? all.max.x : all.min.x,
          corner & 2 ? all.max.y : all.min.y,
          corner & 4 ? all.max.z : all.min.z,
        ).sub(middle);
        const reach = Math.max(Math.abs(point.dot(right)) / sideways, Math.abs(point.dot(over)) / upright);
        distance = Math.max(distance, point.dot(back) + reach * 1.05);
      }
    }
    controls.target.copy(middle);
    camera.position.copy(middle).addScaledVector(away, distance);
    controls.update();
  }

  /** Puts figure, floor and camera where they are at a time of the show. */
  function place(show, skeleton, time) {
    const { pose, way } = show.at(time);
    const middle = show.at(show.duration / 2).way;
    const stays = look.walking === 'place';
    const offset = stays ? [0, 0, 0] : way.map((value, axis) => value - middle[axis]);
    figure.pose(worldPose(skeleton, pose), offset);
    followSun(offset);
    if (lines) {
      const { step } = lines.userData;
      lines.position.x = stays ? -(way[0] % step) : 0;
      lines.position.y = stays ? -(way[1] % step) : 0;
    }
    if (look.camera === 'still') return;
    saved ??= camera.position.clone();
    const share = time / show.duration;
    camera.position.copy(saved).sub(controls.target).applyAxisAngle(UP, orbit(share)).add(controls.target);
    camera.lookAt(controls.target);
  }
  function restoreCamera() {
    if (!saved) return;
    camera.position.copy(saved);
    camera.lookAt(controls.target);
    saved = null;
  }

  /** Draws in the size of the file and gives a canvas to copy from at once. finish() gives the screen back. */
  function openPicture() {
    const { width, height } = SIZES[look.size];
    const { aspect, fov } = camera;
    const ratio = renderer.getPixelRatio();
    const { share } = box();
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = (Math.atan(Math.tan((fov * Math.PI) / 360) * share) * 360) / Math.PI;
    camera.updateProjectionMatrix();
    const copy = Object.assign(document.createElement('canvas'), { width, height });
    const context = copy.getContext('2d');
    return {
      width,
      height,
      draw() {
        if (clear) scene.background = null;
        renderer.render(scene, camera);
        context.clearRect(0, 0, width, height);
        context.drawImage(renderer.domElement, 0, 0);
        return copy;
      },
      finish() {
        renderer.setPixelRatio(ratio);
        const { clientWidth, clientHeight } = renderer.domElement.parentElement;
        renderer.setSize(clientWidth, clientHeight, false);
        camera.aspect = aspect;
        camera.fov = fov;
        camera.updateProjectionMatrix();
        if (look) scene.background = new THREE.Color(look.background);
        viewport.redraw();
      },
    };
  }

  return {
    set,
    fit,
    place,
    restoreCamera,
    openPicture,
    isOpen: () => look !== null,
    setClear: on => {
      clear = on;
    },
    dispose() {
      observer.disconnect();
      lines?.removeFromParent();
      shade.material.dispose();
    },
  };
}
