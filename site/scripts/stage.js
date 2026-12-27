// One live 3D view: renderer, light, camera, orbit, and a loop that only runs while the view is on screen.
import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  PlaneGeometry,
  Vector3,
  WebGLRenderer,
  NeutralToneMapping,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSolid } from './solid-geometry.js';
import { Orbit } from './orbit.js';

const SMALL_SCREEN = matchMedia('(max-width: 760px)');
export const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

export class Stage {
  /** options: { orbit, target: [x, y, z], radius, fieldOfView, offset: aspect => [x, y] in view widths and heights } */
  constructor(canvas, options) {
    this.canvas = canvas;
    this.options = options;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.scene = new Scene();
    const environment = new PMREMGenerator(this.renderer);
    this.scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    environment.dispose();
    this.camera = new PerspectiveCamera(options.fieldOfView ?? 26, 1, 1, 4000);
    this.camera.up.set(0, 0, 1);
    this.target = new Vector3(...(options.target ?? [0, 0, 0]));
    this.radius = options.radius;
    this.orbit = new Orbit(canvas, { ...options.orbit, onInput: () => this.requestFrame() });
    this.model = new Group();
    this.scene.add(this.model);
    this.addLights();
    this.updaters = [];
    this.afterRender = [];
    this.playing = false;
    this.visible = false;
    this.frame = 0;
    this.watch();
  }

  addLights() {
    this.scene.add(new HemisphereLight('#ffffff', '#aab4bd', 1.1));
    const sun = new DirectionalLight('#fff4e6', 2.3);
    const reach = this.radius * 1.5;
    sun.position.set(this.target.x - reach * 0.45, this.target.y - reach * 1.45, this.target.z + reach * 1.75);
    sun.target.position.copy(this.target);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(SMALL_SCREEN.matches ? 1024 : 2048);
    Object.assign(sun.shadow.camera, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: 1,
      far: reach * 5,
    });
    sun.shadow.normalBias = 0.25;
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = 5;
    this.scene.add(sun, sun.target);
    this.sun = sun;
  }

  /** Invisible ground that only shows the shadow. */
  addGround(height, opacity = 0.13) {
    const ground = new Mesh(
      new PlaneGeometry(this.radius * 12, this.radius * 12),
      new ShadowMaterial({ color: '#1b2a38', opacity }),
    );
    ground.position.z = height;
    ground.receiveShadow = true;
    this.scene.add(ground);
    return ground;
  }

  /** Adds an engine mesh with its edge lines. */
  addSolid(
    mesh,
    { parent = this.model, color = mesh.color, metal = false, edgeOpacity = 0.5, edgeColor = '#10171e', material } = {},
  ) {
    const { surface, edges } = buildSolid(mesh);
    const body = new Mesh(
      surface,
      material ??
        new MeshStandardMaterial({
          color: new Color(color),
          roughness: metal ? 0.34 : 0.58,
          metalness: metal ? 0.85 : 0.04,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        }),
    );
    body.castShadow = true;
    body.receiveShadow = true;
    body.add(
      new LineSegments(edges, new LineBasicMaterial({ color: edgeColor, transparent: true, opacity: edgeOpacity })),
    );
    parent.add(body);
    return body;
  }

  watch() {
    const resize = new ResizeObserver(() => this.resize());
    resize.observe(this.canvas.parentElement);
    const seen = new IntersectionObserver(entries => {
      this.visible = entries.at(-1).isIntersecting;
      this.requestFrame();
    });
    seen.observe(this.canvas);
    document.addEventListener('visibilitychange', () => this.requestFrame());
    this.resize();
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement;
    if (!width || !height) return;
    const ratioLimit = SMALL_SCREEN.matches ? 1.75 : 2;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, ratioLimit));
    this.renderer.setSize(width, height, false);
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    const [shiftX, shiftY] = this.options.offset?.(width, height) ?? [0, 0];
    this.camera.setViewOffset(width, height, -shiftX * width, -shiftY * height, width, height);
    this.fitDistance();
    this.requestFrame();
  }

  /** Distance at which the model's bounding sphere fits the free part of the view. */
  fitDistance() {
    const zoom = this.options.zoom?.(this.width, this.height) ?? 1;
    const half = Math.tan((this.camera.fov * Math.PI) / 360);
    const narrow = Math.min(1, this.camera.aspect);
    this.distance = this.radius / Math.sin(Math.atan(half * narrow)) / zoom;
    this.camera.updateProjectionMatrix();
  }

  play() {
    this.playing = true;
    this.requestFrame();
  }

  pause() {
    this.playing = false;
  }

  requestFrame() {
    if (this.frame || !this.visible || document.hidden) return;
    this.lastTime = undefined;
    this.frame = requestAnimationFrame(time => this.tick(time));
  }

  tick(time) {
    this.frame = 0;
    if (!this.visible || document.hidden) return;
    const seconds = this.lastTime === undefined ? 1 / 60 : Math.min(0.1, (time - this.lastTime) / 1000);
    const turning = this.orbit.update(this.lastTime === undefined && !this.playing ? 1 / 60 : seconds);
    let moving = turning || this.orbit.dragging;
    for (const update of this.updaters) moving = update(this.playing ? seconds : 0, seconds) || moving;
    this.render();
    if (!this.playing && !moving) return;
    this.lastTime = time;
    this.frame = requestAnimationFrame(next => this.tick(next));
  }

  render() {
    this.orbit.place(this.camera, this.target, this.distance);
    this.camera.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
    for (const callback of this.afterRender) callback();
  }

  /** Screen position of a point, in CSS pixels of the canvas. */
  project(point) {
    const projected = point.clone().project(this.camera);
    return [((projected.x + 1) / 2) * this.width, ((1 - projected.y) / 2) * this.height];
  }
}

export async function loadModel(url) {
  const [{ unpackModel }, response] = await Promise.all([import('./model-format.js'), fetch(url)]);
  if (!response.ok) throw new Error(`Model could not be loaded: ${response.status}`);
  return unpackModel(new Uint8Array(await response.arrayBuffer()));
}
