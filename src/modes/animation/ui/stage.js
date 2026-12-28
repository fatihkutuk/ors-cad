// The stage of pictures and videos: background, floor, the frame of the picture and a camera that may circle around.
// What is seen on the output page is what the file shows.

import { element } from '../../shared/dom.js';
import { subtract } from '../math.js';
import { fitCamera, reachOverTime } from '../output/framing.js';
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
  let fitted = null; // { key, position, target }: what the camera was set up for, and where it was put
  let touched = false; // the user took hold of the camera after that
  let own = false; // the camera is where the user put it
  let ownView = null; // that camera, while another page is open
  let subject = null; // { show, skeleton, meshes } on the stage
  let drawing = false;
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
  const observer = new ResizeObserver(() => {
    fitFrame();
    if (look && subject) fit(subject);
  });
  const touch = () => {
    touched = true;
  };
  controls.addEventListener('start', touch);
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
    if (next && !look && ownView) {
      camera.position.copy(ownView.position);
      controls.target.copy(ownView.target);
      own = true;
    }
    if (!next && before) {
      own ||= wasMoved();
      ownView = own ? { position: (saved ?? camera.position).clone(), target: controls.target.clone() } : null;
      saved = null;
      camera.position.copy(before.position);
      controls.target.copy(before.target);
      before = null;
      fitted = null;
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

  /** True when the user turned or moved the camera since it was set up here. */
  function wasMoved() {
    if (!touched || !fitted) return false;
    const { position, target } = fitted;
    return (saved ?? camera.position).distanceTo(position) + controls.target.distanceTo(target) > floor.scale.x * 1e-5;
  }

  /**
   * Keeps the direction of the camera and takes the distance at which the whole show fits into the frame.
   * A camera that the user has moved stays, unless `again` is set.
   */
  function fit(wanted, again = false) {
    subject = wanted;
    if (drawing) return;
    own = !again && (own || wasMoved());
    if (own) return;
    const { show, skeleton, meshes } = wanted;
    const { width, height, share } = box();
    const key = [look.size, look.walking, look.camera, share, show, skeleton, meshes];
    if (!again && fitted?.key.every((value, index) => value === key[index])) return;
    restoreCamera();
    const away = camera.position.clone().sub(controls.target);
    const upright = Math.tan((camera.fov * Math.PI) / 360) * share;
    const { middle, distance } = fitCamera(reachOverTime({ meshes, skeleton, show, offsetAt: offsetIn(show) }), {
      backAt: at => away.clone().applyAxisAngle(UP, orbit(at)).toArray(),
      upright,
      sideways: (upright * width) / height,
    });
    controls.target.set(...middle);
    camera.position.copy(controls.target).addScaledVector(away.normalize(), distance);
    camera.lookAt(controls.target);
    touched = false;
    fitted = { key, position: camera.position.clone(), target: controls.target.clone() };
    viewport.redraw();
  }
  /** A new figure: neither the old distance nor a camera turned by hand means anything for it. */
  function forget() {
    [fitted, own, ownView, subject, touched, saved] = [null, false, null, null, false, null];
    shift = new THREE.Vector3();
    if (before) before = { position: camera.position.clone(), target: controls.target.clone() };
  }

  /** How far the figure stands off its place when it walks through the picture. */
  function offsetIn(show) {
    if (look.walking === 'place') return () => [0, 0, 0];
    const middle = show.at(show.duration / 2).way;
    return way => subtract(way, middle);
  }

  /** Puts figure, floor and camera where they are at a time of the show. */
  function place(show, skeleton, time) {
    const { pose, way } = show.at(time);
    const stays = look.walking === 'place';
    const offset = offsetIn(show)(way);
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
    const { fov } = camera;
    const ratio = renderer.getPixelRatio();
    const { share } = box();
    drawing = true;
    viewport.hold(true);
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
        camera.fov = fov;
        drawing = false;
        // The window may have another size by now
        viewport.hold(false);
        if (look) scene.background = new THREE.Color(look.background);
        viewport.redraw();
      },
    };
  }

  return {
    set,
    fit,
    forget,
    place,
    restoreCamera,
    openPicture,
    isOpen: () => look !== null,
    setClear: on => {
      clear = on;
    },
    dispose() {
      observer.disconnect();
      controls.removeEventListener('start', touch);
      lines?.removeFromParent();
      shade.material.dispose();
    },
  };
}
