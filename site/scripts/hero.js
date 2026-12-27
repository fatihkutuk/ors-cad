// Front page mechanism: a two stage planetary gearbox, opened by a quarter cut, turning at its real ratios.
import { Group } from 'three';
import { Stage, REDUCED_MOTION, loadModel } from './stage.js';
import { GEARBOX, gearboxPose } from './gearbox-kinematics.js';
import { sectionMaterial } from './section-material.js';
import modelUrl from '../models/gearbox.bin?url';

const MOTOR_TURNS_PER_MINUTE = 30;
const FULL_TURN = Math.PI * 2;
const isWide = (width, height) => width > 900 && width > height * 1.1;

export async function startHero(canvas, { onReady, centered = false } = {}) {
  const model = await loadModel(modelUrl);
  const stage = new Stage(canvas, {
    orbit: { azimuth: -0.98, elevation: 0.5, minElevation: -0.1 },
    target: [0, 0, 50],
    radius: 62,
    fieldOfView: 24,
    offset: (width, height) => (!centered && isWide(width, height) ? [0.2, 0.02] : [0, 0]),
    zoom: (width, height) => (centered || isWide(width, height) ? 1.04 : 1.1),
  });
  const parts = Object.fromEntries(['sun', 'firstCarrier', 'secondCarrier'].map(name => [name, new Group()]));
  stage.model.add(...Object.values(parts));
  const planetMeshes = [];
  for (const mesh of model.meshes) {
    if (mesh.part === 'planetarySet') {
      const first = stage.addSolid(mesh);
      planetMeshes.push(first);
      for (let i = 1; i < GEARBOX.planetCount * 2; i++) {
        const copy = first.clone();
        stage.model.add(copy);
        planetMeshes.push(copy);
      }
      continue;
    }
    if (mesh.part === 'section') {
      stage.addSolid(mesh, { material: sectionMaterial() });
      continue;
    }
    const parent = {
      sun: parts.sun,
      motorShaft: parts.sun,
      firstCarrier: parts.firstCarrier,
      secondCarrier: parts.secondCarrier,
    }[mesh.part];
    const metal = ['motorShaft', 'bolt', 'motorScrew', 'bearing'].includes(mesh.part);
    stage.addSolid(mesh, { parent, metal, color: mesh.part === 'motor' ? '#3a444e' : mesh.color });
  }
  stage.addGround(0);

  let motorAngle = 0;
  function pose() {
    const { first, second } = gearboxPose(motorAngle);
    parts.sun.rotation.z = first.sunAngle;
    parts.firstCarrier.rotation.z = first.carrierAngle;
    parts.secondCarrier.rotation.z = second.carrierAngle;
    [first, second].forEach((gearStage, stageIndex) =>
      gearStage.planets.forEach((planetarySet, i) => {
        const mesh = planetMeshes[stageIndex * GEARBOX.planetCount + i];
        mesh.position.set(planetarySet.x, planetarySet.y, GEARBOX.stageHeights[stageIndex]);
        mesh.rotation.z = planetarySet.angle;
      }),
    );
  }
  stage.updaters.push(seconds => {
    motorAngle += ((seconds * MOTOR_TURNS_PER_MINUTE) / 60) * FULL_TURN;
    pose();
    return false;
  });
  pose();
  if (!REDUCED_MOTION.matches) stage.play();
  stage.render();
  onReady?.(stage);
  return stage;
}
