// "From sketch to part": plays like a video, but every frame is the real part. The states come from the program's own steps.
import {
  Group,
  Mesh,
  MeshBasicMaterial,
  Shape,
  Path,
  ShapeGeometry,
  DoubleSide,
  BufferGeometry,
  BufferAttribute,
  LineSegments,
  LineBasicMaterial,
  CylinderGeometry,
  MeshStandardMaterial,
} from 'three';
import { Stage, REDUCED_MOTION, loadModel } from './stage.js';
import { Annotations } from './annotations.js';
import modelUrl from '../models/sequence.bin?url';

export const STEPS = [
  { id: 'sketch', seconds: 4.2 },
  { id: 'extrude', seconds: 2.6 },
  { id: 'fillet', seconds: 2.4 },
  { id: 'holes', seconds: 2.4 },
  { id: 'assembly', seconds: 5 },
];
const TOTAL = STEPS.reduce((sum, step) => sum + step.seconds, 0);
const PART_COLOR = '#9fb2c3';
const SKETCH_COLOR = '#b8430f';
const FRONT = { azimuth: -Math.PI / 2, elevation: 0.02 };
const CORNER = { azimuth: -1.02, elevation: 0.46 };
const ARC_PIECES = 40;

const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => clamp(value) ** 2 * (3 - 2 * clamp(value));
const between = (value, from, to) => clamp((value - from) / (to - from));
const mix = (a, b, share) => a + (b - a) * share;

/** Profile outline as a dense point list; a bulge of 1 is a half circle. */
function outline(points) {
  const out = [];
  points.forEach(([x, y, bulge], i) => {
    out.push([x, y]);
    if (!bulge) return;
    const [nextX, nextY] = points[(i + 1) % points.length];
    const centerX = (x + nextX) / 2;
    const centerY = (y + nextY) / 2;
    const radius = Math.hypot(nextX - x, nextY - y) / 2;
    for (let piece = 1; piece < ARC_PIECES; piece++) {
      const angle = (piece / ARC_PIECES) * Math.PI;
      out.push([centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle)]);
    }
  });
  return out;
}

const circle = (centerY, radius) =>
  Array.from({ length: 65 }, (_, i) => {
    const angle = (i / 64) * Math.PI * 2 + Math.PI / 2;
    return [radius * Math.cos(angle), centerY + radius * Math.sin(angle)];
  });

/** A curve that can be shown partly, as if a pen were drawing it. */
function penLine(points, closed, y, material) {
  const list = closed ? [...points, points[0]] : points;
  const lengths = [0];
  for (let i = 1; i < list.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]));
  const buffer = new BufferAttribute(new Float32Array((list.length - 1) * 6), 3);
  const geometry = new BufferGeometry().setAttribute('position', buffer);
  const line = new LineSegments(geometry, material);
  line.frustumCulled = false;
  const draw = share => {
    const wanted = lengths.at(-1) * share;
    let count = 0;
    for (let i = 1; i < list.length && lengths[i - 1] < wanted; i++) {
      const part = Math.min(1, (wanted - lengths[i - 1]) / (lengths[i] - lengths[i - 1]));
      buffer.setXYZ(count++, list[i - 1][0], y, list[i - 1][1]);
      buffer.setXYZ(count++, mix(list[i - 1][0], list[i][0], part), y, mix(list[i - 1][1], list[i][1], part));
    }
    geometry.setDrawRange(0, count);
    buffer.needsUpdate = true;
  };
  return { line, draw };
}

export async function startSequence(canvas, { onReady, onTime } = {}) {
  const model = await loadModel(modelUrl);
  const { profile, depth, points, foot } = model;
  const front = -depth / 2;
  const stage = new Stage(canvas, {
    orbit: { ...FRONT, minElevation: -0.2 },
    target: [0, 0, 23],
    radius: 58,
    fieldOfView: 20,
    zoom: (width, height) => (width > 700 ? 1.12 : 0.87),
  });
  // The front face is the one to look at: bring the light round to it.
  stage.sun.position.y *= 1.7;
  const ground = stage.addGround(-6.2, 0.12);

  // Sketch: outline, bore and a light fill
  const pen = new LineBasicMaterial({ color: SKETCH_COLOR, transparent: true });
  const outlinePoints = outline(points);
  const borePoints = circle(profile.archCenter, profile.bore / 2);
  const outlineLine = penLine(outlinePoints, true, front - 0.1, pen);
  const boreLine = penLine(borePoints, false, front - 0.1, pen);
  const face = new Shape(outlinePoints.map(([x, y]) => ({ x, y })));
  face.holes.push(new Path(borePoints.map(([x, y]) => ({ x, y }))));
  const fill = new Mesh(
    new ShapeGeometry(face),
    new MeshBasicMaterial({ color: '#8fb0cc', transparent: true, opacity: 0, side: DoubleSide, depthWrite: false }),
  );
  fill.rotation.x = Math.PI / 2;
  fill.position.y = front;
  stage.model.add(outlineLine.line, boreLine.line, fill);

  // Solid states
  const byState = state => model.meshes.filter(mesh => mesh.state === state);
  const solid = (mesh, options) => stage.addSolid(mesh, { color: PART_COLOR, ...options });
  const extruded = solid(byState('extrude')[0]);
  const rounded = byState('fillet').map(mesh => ({ radius: mesh.radius, body: solid(mesh) }));
  const drilled = solid(byState('drilled')[0]);
  const plate = solid(byState('plate')[0], { color: '#6c7985' });
  const bearing = solid(byState('bearing')[0], { metal: true, color: '#aab2bb' });
  const fasteners = (state, metal) =>
    byState(state).map(mesh => {
      const side = Math.sign(mesh.positions[0]);
      const group = new Group();
      group.position.x = side * foot;
      stage.model.add(group);
      for (let i = 0; i < mesh.positions.length; i += 3) mesh.positions[i] -= side * foot;
      solid(mesh, { parent: group, metal, color: '#aab2bb', edgeOpacity: 0.3 });
      return group;
    });
  const screws = fasteners('screw', true);
  const nuts = fasteners('nut', true);
  const cutterMaterial = new MeshStandardMaterial({
    color: '#c8501e',
    transparent: true,
    opacity: 0.55,
    roughness: 0.6,
  });
  const cutters = [-foot, foot].map(x => {
    const cutter = new Mesh(new CylinderGeometry(2.75, 2.75, 26, 40), cutterMaterial);
    cutter.rotation.x = Math.PI / 2;
    cutter.position.x = x;
    stage.model.add(cutter);
    return cutter;
  });

  const annotations = new Annotations(stage);
  const dimensions = Object.fromEntries(
    ['width', 'foot', 'height', 'bore', 'depth'].map(name => [name, annotations.dimension()]),
  );
  const notes = { radius: annotations.note(), thread: annotations.note() };
  const half = profile.width / 2;

  let time = 0;
  let camera = { ...FRONT };
  function show(at) {
    let start = 0;
    const share = {};
    for (const step of STEPS) {
      share[step.id] = clamp((at - start) / step.seconds);
      start += step.seconds;
    }
    outlineLine.draw(smooth(between(share.sketch, 0.02, 0.5)));
    boreLine.draw(smooth(between(share.sketch, 0.5, 0.72)));
    fill.material.opacity = 0.5 * between(share.sketch, 0.72, 0.82) * (1 - between(share.extrude, 0.35, 0.5));
    pen.opacity = 1 - between(share.extrude, 0.55, 0.9);
    outlineLine.line.visible = boreLine.line.visible = pen.opacity > 0.01;

    const rise = smooth(between(share.extrude, 0.3, 0.85));
    extruded.visible = rise > 0 && share.fillet < 0.12;
    // Extruding by a smaller height gives exactly this shape, so stretching it along its axis is not a trick.
    extruded.scale.y = Math.max(0.001, rise);
    extruded.position.y = front * (1 - rise);
    const radiusNow = Math.ceil(smooth(between(share.fillet, 0.12, 0.75)) * rounded.length);
    rounded.forEach(({ body }, i) => {
      body.visible = share.fillet >= 0.12 && share.holes < 0.5 && i === Math.max(0, radiusNow - 1);
    });
    drilled.visible = share.holes >= 0.5;
    const cut = share.holes > 0 && share.holes < 1;
    cutters.forEach(cutter => {
      cutter.visible = cut;
      cutter.position.z =
        mix(52, 8, smooth(between(share.holes, 0.05, 0.5))) + 44 * smooth(between(share.holes, 0.55, 0.98));
    });
    cutterMaterial.opacity = 0.6 * between(share.holes, 0, 0.15) * (1 - between(share.holes, 0.8, 1));

    const joining = share.assembly;
    const plateIn = smooth(between(joining, 0, 0.22));
    plate.visible = plateIn > 0;
    plate.position.z = -40 * (1 - plateIn);
    const bearingIn = smooth(between(joining, 0.15, 0.4));
    bearing.visible = joining > 0.1;
    bearing.position.y = -58 * (1 - bearingIn);
    screws.forEach((screw, i) => {
      const turn = smooth(between(joining, 0.32 + i * 0.08, 0.62 + i * 0.08));
      screw.visible = joining > 0.26;
      screw.position.z = 34 * (1 - turn);
      screw.rotation.z = -(1 - turn) * Math.PI * 9;
    });
    nuts.forEach((nut, i) => {
      const lift = smooth(between(joining, 0.4 + i * 0.08, 0.62 + i * 0.08));
      nut.visible = joining > 0.34;
      nut.position.z = -18 * (1 - lift);
    });
    ground.material.opacity = 0.12 * between(share.extrude, 0.3, 0.8);

    // Camera: looks straight at the sketch, then walks to a corner
    const walk = smooth(between(share.extrude, 0, 0.5));
    const drift = share.assembly * -0.35 + share.holes * -0.1;
    camera = {
      azimuth: mix(FRONT.azimuth, CORNER.azimuth, walk) + drift,
      elevation: mix(FRONT.elevation, CORNER.elevation, walk),
    };

    const sketchDims = 1 - between(share.extrude, 0, 0.2);
    const appear = (from, to) => between(share.sketch, from, to) * sketchDims;
    dimensions.width.update({
      a: [-half, front, 0],
      b: [half, front, 0],
      offset: [0, 0, -9],
      label: '92',
      opacity: appear(0.16, 0.24),
    });
    dimensions.foot.update({
      a: [half, front, 0],
      b: [half, front, profile.footHeight],
      offset: [11, 0, 0],
      label: '10',
      opacity: appear(0.24, 0.32),
    });
    dimensions.height.update({
      a: [0, front, 0],
      b: [0, front, profile.archCenter],
      offset: [-60, 0, 0],
      label: '31',
      opacity: appear(0.4, 0.5),
    });
    dimensions.bore.update({
      a: [-profile.bore / 2, front, profile.archCenter],
      b: [profile.bore / 2, front, profile.archCenter],
      label: 'Ø22,3',
      opacity: appear(0.7, 0.78),
    });
    dimensions.depth.update({
      a: [half, front, 0],
      b: [half, front + depth * Math.max(0.01, rise), 0],
      offset: [9, 0, 0],
      label: `${Math.round(depth * rise)} mm`,
      opacity: between(share.extrude, 0.35, 0.45) * (1 - between(share.fillet, 0, 0.12)),
    });
    const shownRadius = rounded[Math.max(0, radiusNow - 1)].radius;
    notes.radius.update({
      anchor: [half - 1, front + 1, profile.footHeight],
      reach: [26, -44],
      label: `R${String(shownRadius).replace('.', ',')}`,
      opacity: between(share.fillet, 0.1, 0.2) * (1 - between(share.holes, 0, 0.1)),
    });
    notes.thread.update({
      anchor: [foot, 0, profile.footHeight],
      reach: [34, -52],
      label: 'M5',
      opacity: between(share.holes, 0.5, 0.6) * (1 - between(share.assembly, 0, 0.1)),
    });
  }

  stage.updaters.push(seconds => {
    if (stage.playing) {
      time = (time + seconds) % (TOTAL + 1.2);
      follow();
    }
    return false;
  });
  function follow() {
    show(Math.min(time, TOTAL));
    if (!stage.orbit.dragging && !freeLook) {
      Object.assign(stage.orbit, {
        azimuth: camera.azimuth,
        elevation: camera.elevation,
        targetAzimuth: camera.azimuth,
        targetElevation: camera.elevation,
      });
    }
    onTime?.(Math.min(time, TOTAL));
  }
  // A visitor who turns the view keeps it until the next step is chosen or the film restarts.
  let freeLook = false;
  canvas.addEventListener('pointerdown', () => {
    freeLook = true;
  });
  stage.afterRender.unshift(() => show(Math.min(time, TOTAL)));

  const api = {
    stage,
    total: TOTAL,
    seek(seconds) {
      freeLook = false;
      time = seconds;
      follow();
      stage.requestFrame();
    },
    play() {
      if (time >= TOTAL) time = 0;
      stage.play();
    },
    pause: () => stage.pause(),
  };
  if (REDUCED_MOTION.matches) time = TOTAL;
  follow();
  stage.render();
  onReady?.(stage);
  return api;
}
