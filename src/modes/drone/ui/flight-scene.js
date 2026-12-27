// The outdoor scene of the flight step. Units are metres; the drone itself is built in millimetres and scaled.

import * as THREE from 'three';
import { buildModel, turnPropeller } from './model.js';

const FIELD = 400;
export const GATES = [
  [12, 0, 2.5, 0],
  [24, 8, 3, 45],
  [26, 22, 4, 90],
  [14, 32, 3, 150],
  [0, 26, 5, 200],
  [2, 13, 3, 300],
];
export const GATE_RADIUS = 1.6;

function repeatable(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Same sequence every time, so that the field looks the same in every flight
function createSequence(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

function buildWorld(scene) {
  const next = createSequence(7);
  const grass = repeatable(256, (context, size) => {
    context.fillStyle = '#7f9a5c';
    context.fillRect(0, 0, size, size);
    for (let index = 0; index < 900; index += 1) {
      context.fillStyle = next() > 0.5 ? '#88a465' : '#758f54';
      context.fillRect(next() * size, next() * size, 3, 3);
    }
    context.strokeStyle = '#ffffff38';
    context.strokeRect(0, 0, size, size);
  });
  grass.repeat.set(FIELD / 5, FIELD / 5); // one square is 5 m
  grass.anisotropy = 8;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(FIELD, FIELD),
    new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }),
  );
  ground.receiveShadow = true;
  scene.add(ground);

  const pad = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 48),
    new THREE.MeshStandardMaterial({ color: '#c8501e', roughness: 1 }),
  );
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.72, 48),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }),
  );
  pad.position.z = 0.006;
  ring.position.z = 0.012;
  pad.receiveShadow = true;
  scene.add(pad, ring);

  const trunk = new THREE.MeshStandardMaterial({ color: '#6d5642', roughness: 1 });
  const leaves = ['#4d6f45', '#5b7d4d', '#456443'].map(
    color => new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }),
  );
  for (let index = 0; index < 70; index += 1) {
    const angle = next() * Math.PI * 2;
    const distance = 48 + next() * 110;
    const height = 4 + next() * 5;
    const tree = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, height * 0.4, 7).rotateX(Math.PI / 2), trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(height * 0.32, 1), leaves[index % 3]);
    stem.position.z = height * 0.2;
    crown.position.z = height * 0.62;
    crown.scale.z = 1.25;
    tree.add(stem, crown);
    tree.position.set(Math.cos(angle) * distance, Math.sin(angle) * distance, 0);
    scene.add(tree);
  }

  const gates = GATES.map(([x, y, z, heading]) => {
    const material = new THREE.MeshStandardMaterial({ color: '#1769d2', roughness: 0.6 });
    const gate = new THREE.Mesh(new THREE.TorusGeometry(GATE_RADIUS, 0.09, 12, 48).rotateY(Math.PI / 2), material);
    gate.position.set(x, y, z);
    gate.rotation.z = (heading * Math.PI) / 180;
    gate.castShadow = true;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, z - GATE_RADIUS, 8).rotateX(Math.PI / 2),
      material,
    );
    post.position.set(x, y, (z - GATE_RADIUS) / 2);
    scene.add(gate, post);
    return gate;
  });

  // The windsock points where the wind blows to
  const sock = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 4, 8).rotateX(Math.PI / 2), trunk);
  mast.position.z = 2;
  const cloth = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 1.5, 16, 1, true).rotateZ(-Math.PI / 2).translate(0.75, 0, 0),
    new THREE.MeshStandardMaterial({ color: '#c8501e', side: THREE.DoubleSide }),
  );
  cloth.position.z = 3.8;
  sock.add(mast, cloth);
  sock.position.set(4, -5, 0);
  scene.add(sock);
  return { gates, cloth };
}

export function createFlightScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#bcd3e6');
  scene.fog = new THREE.Fog('#bcd3e6', 90, 260);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.02, 600);
  camera.up.set(0, 0, 1);
  scene.add(new THREE.HemisphereLight('#ffffff', '#7d8a68', 2.3));
  const sun = new THREE.DirectionalLight('#fff4e2', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun, sun.target);
  const { gates, cloth } = buildWorld(scene);

  const trailLength = 400;
  const trail = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }),
  );
  trail.frustumCulled = false;
  scene.add(trail);
  let trailPoints = [];

  let model = null;
  let size = 0.5;
  const angles = [];
  const chase = new THREE.Vector3(-3, 0, 1.6);
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const forward = new THREE.Vector3();
  const target = new THREE.Vector3();

  function setDrone(airframe, resolved, spec) {
    model?.dispose();
    model = buildModel(airframe, resolved, spec);
    model.group.scale.setScalar(0.001);
    scene.add(model.group);
    size = resolved.layout.wheelbase / 1000 + resolved.propeller.diameter;
    const reach = size * 1.6;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 60 });
    sun.shadow.camera.updateProjectionMatrix();
    angles.length = 0;
  }

  function placeCamera(mode, dt) {
    forward.set(1, 0, 0).applyQuaternion(quaternion);
    if (mode === 'fpv') {
      camera.position.copy(position).addScaledVector(forward, size * 0.28);
      camera.quaternion.copy(quaternion).multiply(FPV_TURN);
      return;
    }
    if (mode === 'pilot') {
      camera.position.set(-5, -5, 1.7);
      target.copy(position);
      camera.fov = Math.max(8, Math.min(50, (1600 * size) / Math.max(camera.position.distanceTo(position) * 9, 1)));
    } else {
      const flat = Math.hypot(forward.x, forward.y) || 1;
      const distance = Math.max(0.9, size * 3.4);
      chase.set(
        position.x - (forward.x / flat) * distance,
        position.y - (forward.y / flat) * distance,
        position.z + distance * 0.42,
      );
      camera.position.lerp(chase, 1 - Math.exp(-dt * 5));
      camera.position.z = Math.max(camera.position.z, 0.12);
      target.copy(position);
      camera.fov = 50;
    }
    camera.lookAt(target);
  }

  return {
    setDrone,
    gates,
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    },
    clearTrail() {
      trailPoints = [];
    },
    jumpCamera() {
      camera.position.set(position.x - size * 4, position.y, position.z + size * 1.6);
    },
    /** telemetry of the simulator, camera: 'chase' | 'pilot' | 'fpv'. */
    draw(telemetry, cameraMode, dt, ground) {
      position.fromArray(telemetry.position);
      const [w, x, y, z] = telemetry.quaternion;
      quaternion.set(x, y, z, w);
      model.group.position.copy(position);
      model.group.position.z += ground;
      model.group.quaternion.copy(quaternion);
      model.group.visible = true;
      model.propellers.forEach(propeller => {
        const { rpm } = telemetry.rotors[propeller.index];
        angles[propeller.index] = (angles[propeller.index] ?? 0) + Math.min(rpm / 60, 7.3) * Math.PI * 2 * dt;
        turnPropeller(propeller, angles[propeller.index], rpm);
      });
      if (!telemetry.onGround) trailPoints.push(position.clone());
      if (trailPoints.length > trailLength) trailPoints.shift();
      if (trailPoints.length > 1) {
        trail.geometry.dispose();
        trail.geometry = new THREE.BufferGeometry().setFromPoints(trailPoints);
      }
      trail.visible = cameraMode !== 'fpv' && trailPoints.length > 1;
      const [windX, windY] = telemetry.wind;
      const wind = Math.hypot(windX, windY);
      cloth.rotation.set(0, Math.max(0, 1.3 - wind * 0.16), 0);
      cloth.parent.rotation.z = Math.atan2(windY, windX);
      sun.position.copy(position).add(SUN_OFFSET);
      sun.target.position.copy(position);
      placeCamera(cameraMode, dt);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    dispose() {
      model?.dispose();
      scene.traverse(child => {
        child.geometry?.dispose();
        child.material?.map?.dispose();
        child.material?.dispose?.();
      });
      renderer.dispose();
    },
  };
}

const SUN_OFFSET = new THREE.Vector3(-9, -12, 22);
// Camera axes (x right, y up, looking along -z) to body axes (x forward, y left, z up)
const FPV_TURN = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0)),
);
