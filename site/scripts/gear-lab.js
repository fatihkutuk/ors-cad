// Live parametric demo: two meshing gears, recomputed by the real engine while a slider moves.
import { Group, LineBasicMaterial, LineSegments, BufferGeometry, Float32BufferAttribute } from 'three';
import { Stage, REDUCED_MOTION } from './stage.js';
import { Annotations } from './annotations.js';
import { buildSolid } from './solid-geometry.js';

const FULL_TURN = Math.PI * 2;
const DRIVER_TURNS_PER_MINUTE = 12;
const GRID_HALF = 150;
const decimal = (value, digits = 2) => value.toFixed(digits).replace('.', ',');

function plateGrid() {
  const lines = [[], []];
  for (let i = -GRID_HALF; i <= GRID_HALF; i += 10)
    lines[i % 50 ? 0 : 1].push(i, -GRID_HALF, 0, i, GRID_HALF, 0, -GRID_HALF, i, 0, GRID_HALF, i, 0);
  const group = new Group();
  lines.forEach((points, major) => {
    const geometry = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3));
    group.add(new LineSegments(geometry, new LineBasicMaterial({ color: major ? '#b3bfca' : '#cfd8e0' })));
  });
  group.position.z = -0.05;
  return group;
}

export function gearFacts({ driverTeeth, drivenTeeth, module }) {
  return {
    ratio: drivenTeeth / driverTeeth,
    centerDistance: (module * (driverTeeth + drivenTeeth)) / 2,
    driverDiameter: module * driverTeeth,
    drivenDiameter: module * drivenTeeth,
  };
}

export async function startGearLab(canvas, { sizes, onReady, onResult }) {
  const { startEngine } = await import('./engine.js');
  const engine = await startEngine();
  const isWide = (width, height) => width > height * 1.15;
  const stage = new Stage(canvas, {
    orbit: { azimuth: -1.25, elevation: 0.78, minElevation: 0.1, maxElevation: 1.5 },
    radius: 60,
    fieldOfView: 22,
    zoom: (width, height) => (isWide(width, height) ? 1.18 : 1.1),
  });
  stage.scene.add(plateGrid());
  stage.addGround(-0.02, 0.14);
  const gears = ['#c8501e', '#4b86a6'].map(color => {
    const body = stage.addSolid({ positions: new Float32Array(9), indices: new Uint32Array([0, 1, 2]) }, { color });
    return body;
  });
  const annotations = new Annotations(stage);
  const distanceLine = annotations.dimension();
  let current = { ...sizes };
  let facts = gearFacts(current);
  let solids = [];
  let angle = 0;
  let shownRadius = 0;
  let wantedRadius = 60;

  function rebuild() {
    const shared = { module: current.module, h: current.thickness, shaft: 5 };
    const result = engine.build([
      { id: 'driver', kind: 'gear', sizes: { ...shared, z: current.driverTeeth } },
      { id: 'driven', kind: 'gear', sizes: { ...shared, z: current.drivenTeeth } },
    ]);
    solids = result.solids;
    solids.forEach((solid, i) => {
      const { surface, edges } = buildSolid(solid);
      const [body, lines] = [gears[i], gears[i].children[0]];
      body.geometry.dispose();
      lines.geometry.dispose();
      body.geometry = surface;
      lines.geometry = edges;
    });
    facts = gearFacts(current);
    wantedRadius =
      ((facts.centerDistance + (facts.driverDiameter + facts.drivenDiameter) / 2 + 2 * current.module) / 2) * 1.06;
    onResult?.({
      ...facts,
      milliseconds: result.milliseconds,
      volumes: solids.map(solid => solid.volume / 1000),
      triangles: solids.reduce((sum, solid) => sum + solid.indices.length / 3, 0),
    });
  }

  function pose() {
    // The pair is centred on the plate: both outside diameters count, not the shaft centres.
    const left =
      -(facts.centerDistance + facts.driverDiameter / 2 + facts.drivenDiameter / 2) / 2 + facts.driverDiameter / 2;
    gears[0].position.x = left;
    gears[1].position.x = left + facts.centerDistance;
    gears[0].rotation.z = angle;
    gears[1].rotation.z = Math.PI + Math.PI / current.drivenTeeth - angle / facts.ratio;
  }

  stage.updaters.push((playSeconds, seconds) => {
    angle += ((playSeconds * DRIVER_TURNS_PER_MINUTE) / 60) * FULL_TURN;
    shownRadius = shownRadius
      ? shownRadius + (wantedRadius - shownRadius) * (1 - Math.exp(-7 * seconds))
      : wantedRadius;
    stage.radius = shownRadius;
    stage.fitDistance();
    pose();
    return Math.abs(shownRadius - wantedRadius) > 0.05;
  });
  stage.afterRender.push(() => {
    const [first, second] = gears.map(gear => gear.position.x);
    const top = current.thickness;
    const reach = Math.max(facts.driverDiameter, facts.drivenDiameter) / 2 + current.module + 7;
    distanceLine.update({
      a: [first, 0, top],
      b: [second, 0, top],
      offset: [0, -reach, 0],
      label: decimal(facts.centerDistance),
    });
  });

  rebuild();
  stage.radius = wantedRadius;
  stage.fitDistance();
  pose();
  if (!REDUCED_MOTION.matches) stage.play();
  stage.render();
  onReady?.(stage);
  return {
    stage,
    change(sizesNow) {
      current = { ...sizesNow };
      rebuild();
      stage.requestFrame();
    },
    stlOf: index => engine.toStl(solids[index]),
  };
}
