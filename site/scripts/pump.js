// Exploded view: the peristaltic pump comes apart and closes again while the page scrolls.
import { Group, Vector3 } from 'three';
import { Stage, REDUCED_MOTION, loadModel } from './stage.js';
import { Annotations } from './annotations.js';
import modelUrl from '../models/pump.bin?url';

const FULL_TURN = Math.PI * 2;
const MOTOR_TURNS_PER_MINUTE = 20;
const CENTER_HEIGHT = 34;
const PART_RADIUS = 50;
const WIDE_LAYOUT = matchMedia('(min-width: 901px)'); // same limit as the assembly layout in site.css
// Order along the pump axis. `travel`: distance from the closed position, in millimetres. `edge`: height of the callout anchor in the closed pump.
const PARTS = [
  { number: 1, name: 'NEMA 17 motor', match: /^NEMA/, travel: -74, anchor: [0, 21, 20] },
  { number: 2, name: 'Pompa gövdesi', match: /gövde/, travel: 0, anchor: [0, 33, 47] },
  { number: 3, name: 'Hortum', match: /Hortum/, travel: 46, anchor: [0, 29, 51] },
  { number: 4, name: 'Rotor', match: /Rotor/, travel: 86, anchor: [0, 11, 49] },
  { number: 5, name: '625 rulman', match: /Rulman/, travel: 122, anchor: [0, 12, 52] },
  { number: 6, name: 'Kapak', match: /Kapak/, travel: 158, anchor: [0, 33, 58.5] },
];
const smooth = value => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};

/** Middle of the first bearing: the point its leader follows. */
function bearingCenter(model) {
  const { positions } = model.meshes.find(mesh => /Rulman/.test(mesh.name));
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  positions.forEach((value, i) => {
    low[i % 3] = Math.min(low[i % 3], value);
    high[i % 3] = Math.max(high[i % 3], value);
  });
  return new Vector3(...low.map((value, axis) => (value + high[axis]) / 2));
}

/** Scroll share to openness: closed, opens, stays open, closes. */
export function opennessAt(progress) {
  return smooth((progress - 0.1) / 0.36) * (1 - smooth((progress - 0.72) / 0.24));
}

export async function startPump(canvas, { onReady } = {}) {
  const model = await loadModel(modelUrl);
  const stage = new Stage(canvas, {
    orbit: { azimuth: -1.1, elevation: 0.42, minElevation: -0.5 },
    radius: 110,
    fieldOfView: 22,
    // A narrow view keeps its right edge for the part names
    offset: () => (WIDE_LAYOUT.matches ? [0, 0.02] : [-0.12, 0]),
  });
  stage.scene.environmentIntensity = 0.7;
  const axis = new Group(); // the pump axis: lies across a wide screen, stands on a narrow one
  stage.model.add(axis);
  const parts = PARTS.map(part => {
    const group = new Group();
    const spinner = new Group();
    group.add(spinner);
    axis.add(group);
    for (const mesh of model.meshes.filter(item => part.match.test(item.name))) {
      const isMotorBody = part.number === 1 && !mesh.turns;
      stage.addSolid(mesh, {
        parent: mesh.turns ? spinner : group,
        metal: mesh.bought && !isMotorBody && part.number !== 3,
        color: isMotorBody ? '#56626e' : mesh.color,
        edgeOpacity: 0.6,
      });
    }
    return { ...part, group, spinner, turning: part.number === 5 ? bearingCenter(model) : null };
  });
  const annotations = new Annotations(stage);
  const callouts = parts.map(part => ({ part, view: annotations.callout(part.number, part.name) }));

  let openness = REDUCED_MOTION.matches ? 1 : 0;
  let wanted = openness;
  let angle = 0;
  function pose() {
    const wide = WIDE_LAYOUT.matches;
    axis.rotation.set(0, wide ? Math.PI / 2 : 0, 0);
    const middle = CENTER_HEIGHT + openness * 42;
    const offset = wide ? new Vector3(-middle, 0, 0) : new Vector3(0, 0, -middle);
    axis.position.copy(offset);
    for (const part of parts) {
      part.group.position.z = part.travel * openness;
      part.spinner.rotation.z = angle;
    }
    // The camera steps back as the row of parts grows.
    const halfLength = 38 + openness * 112;
    const half = Math.tan((stage.camera.fov * Math.PI) / 360);
    const across = wide ? halfLength * 0.9 + PART_RADIUS * 0.5 : PART_RADIUS;
    const upright = wide ? PART_RADIUS : halfLength * 0.92 + PART_RADIUS * 0.4;
    const share = wide ? { across: 0.8, upright: 0.5 } : { across: 0.66, upright: 0.84 };
    stage.distance = Math.max(upright / share.upright, across / share.across / stage.camera.aspect) / half;
  }
  stage.updaters.push((playSeconds, seconds) => {
    angle += ((playSeconds * MOTOR_TURNS_PER_MINUTE) / 60) * FULL_TURN;
    openness += (wanted - openness) * (1 - Math.exp(-10 * seconds));
    pose();
    return Math.abs(wanted - openness) > 1e-3;
  });
  stage.afterRender.push(() => {
    axis.updateMatrixWorld();
    const wide = WIDE_LAYOUT.matches;
    const opacity = smooth((openness - 0.55) / 0.35);
    for (const { part, view } of callouts) {
      const anchor = new Vector3(...part.anchor);
      if (!wide) anchor.set(part.anchor[1] * 0.9, 0, part.anchor[2]);
      anchor.applyMatrix4(part.group.matrixWorld);
      const [x, y] = stage.project(anchor);
      view.update({
        // The leader stays on the turning bearing, its balloon stands still.
        anchor: part.turning ? part.turning.clone().applyMatrix4(part.spinner.matrixWorld) : anchor,
        opacity,
        place: () => {
          if (!wide) return { balloon: [stage.width - 32, y], text: [stage.width - 18, y + 26], align: 'end' };
          const top = Math.min(y - 40, stage.height * 0.26);
          return { balloon: [x, top], text: [x, top - 28], align: 'middle' };
        },
      });
    }
  });
  pose();
  if (!REDUCED_MOTION.matches) stage.play();
  stage.render();
  onReady?.(stage);
  return {
    stage,
    setProgress(progress) {
      wanted = opennessAt(progress);
      stage.requestFrame();
    },
  };
}
