// Handles at hands, feet and the hips. Drag one and the joints between follow; a second handle points knee or elbow.
// For a machine the handle sits at the end of the arm and turns its hinges.

import { bendAxis, normalTowards, solveHinges, solveLimb } from '../ik.js';
import { add, cross, distance, subtract, unit } from '../math.js';
import { holdFeet } from '../posing.js';
import { carry, worldPose } from '../skeleton.js';

const SIZE = 9; // pixels

/** The ends of a machine that can be dragged: the last bones of rows of at least two hinges. */
export function machineArms(skeleton) {
  return skeleton.bones.flatMap((bone, index) => {
    if (!bone.hinge || skeleton.children[index].length) return [];
    const bones = [];
    for (let at = index; at >= 0 && skeleton.bones[at].hinge; at = skeleton.parents[at])
      bones.push(skeleton.bones[at].id);
    // The bone ends in the middle of its parts; the hand of the machine is as far again
    const tip = add(bone.tail, subtract(bone.tail, bone.head));
    return bones.length > 1 ? [{ id: `${bone.id}:tip`, kind: 'machine', bones, end: bone.id, tip }] : [];
  });
}

export function createLimbTools(app) {
  const { viewport, studio, session, bonesView } = app;
  const { THREE } = viewport;
  const group = new THREE.Group();
  viewport.helpers.add(group);
  const shapes = {
    leg: new THREE.BoxGeometry(1.5, 1.5, 1.5),
    arm: new THREE.OctahedronGeometry(1.25),
    machine: new THREE.OctahedronGeometry(1.25),
    root: new THREE.SphereGeometry(1.45, 18, 12),
    pole: new THREE.SphereGeometry(0.75, 14, 10),
  };
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineBasicMaterial({ depthTest: false, transparent: true, opacity: 0.6 }),
  );
  line.renderOrder = 12;
  let handles = [];
  let hovered = null;
  let made = null; // skeleton the handles belong to

  const color = name => getComputedStyle(viewport.renderer.domElement).getPropertyValue(name).trim() || '#1769d2';
  const isOpen = () => session.tab === 'pose' && !studio.state.playing && Boolean(studio.skeleton);
  const isPole = item => item.kind === 'pole';

  function build() {
    group.clear();
    for (const item of handles) item.mesh.material.dispose();
    handles = [];
    const { skeleton, limbs } = studio;
    made = skeleton;
    const make = (kind, limb) => {
      const mesh = new THREE.Mesh(shapes[kind], new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }));
      mesh.renderOrder = 13;
      group.add(mesh);
      handles.push({ kind, limb, mesh });
    };
    for (const limb of limbs.length ? limbs : machineArms(skeleton)) {
      make(limb.kind, limb);
      if (limb.kind !== 'machine') make('pole', limb);
    }
    if (limbs.length) make('root', { id: 'root', label: 'Gövde', end: skeleton.bones[0].id });
    group.add(line);
  }

  const chosen = limb => [limb.upper, limb.lower, limb.end, limb.toe].includes(studio.state.bone);

  function placeOf(item, world) {
    const { skeleton } = studio;
    const at = id => world.places[skeleton.index.get(id)];
    const { limb } = item;
    if (item.kind === 'machine') return carry(skeleton, world, skeleton.index.get(limb.end), limb.tip);
    if (!isPole(item)) return at(limb.grip ?? limb.end);
    // In front of the knee, behind the elbow: where the bend points to
    const [root, middle, end] = [at(limb.upper), at(limb.lower), at(limb.end)];
    const outward = unit(cross(unit(subtract(end, root)), bendAxis(skeleton, world, limb)));
    const reach = (distance(root, middle) + distance(middle, end)) * 0.42;
    return add(middle, outward, -reach);
  }

  function refresh(world) {
    group.visible = isOpen();
    if (!group.visible) return;
    if (made !== studio.skeleton) build();
    line.visible = false;
    for (const item of handles) {
      const place = placeOf(item, world);
      item.mesh.position.set(...place);
      item.mesh.visible = !isPole(item) || chosen(item.limb);
      const on = item === hovered || (!isPole(item) && item.limb.end === studio.state.bone);
      item.mesh.material.color.set(color(on ? '--select' : '--measure'));
      item.mesh.material.opacity = on ? 1 : 0.85;
      if (isPole(item) && item.mesh.visible) {
        const middle = world.places[studio.skeleton.index.get(item.limb.lower)];
        line.geometry.setFromPoints([new THREE.Vector3(...middle), new THREE.Vector3(...place)]);
        line.material.color.set(color('--measure'));
        line.visible = true;
      }
    }
    viewport.redraw();
  }

  function under(event) {
    if (!isOpen()) return null;
    const found = viewport.hit(event, handles.filter(item => item.mesh.visible).map(item => item.mesh)); // prettier-ignore
    return found ? handles.find(item => item.mesh === found.object) : null;
  }

  /** The entries that bring the handle to a place. */
  function reachFor(item, pose, world, start, place) {
    const { skeleton } = studio;
    const { limb } = item;
    const shift = subtract(place, start);
    if (item.kind === 'root') {
      const old = pose[limb.end]?.move ?? [0, 0, 0];
      const entries = { [limb.end]: { ...pose[limb.end], move: add(old, shift) } };
      return studio.state.lockFeet ? holdFeet(skeleton, studio.limbs, pose, entries) : entries;
    }
    if (item.kind === 'machine') return solveHinges(skeleton, pose, limb.bones, limb.tip, place);
    const end = skeleton.index.get(limb.end);
    if (isPole(item))
      return solveLimb(skeleton, pose, limb, { place: world.places[end], turn: world.turns[end] }, normalTowards(skeleton, world, limb, place)); // prettier-ignore
    const entries = solveLimb(skeleton, pose, limb, { place: add(world.places[end], shift), turn: world.turns[end] });
    // A hand goes with the forearm, a foot keeps standing flat
    if (limb.kind === 'arm') delete entries[limb.end];
    return entries;
  }

  return {
    refresh,
    fit() {
      if (!group.visible) return;
      for (const { mesh } of handles) {
        mesh.scale.setScalar((bonesView.dotSize(mesh.position) / 7) * SIZE);
      }
    },
    hover(event) {
      const item = event ? under(event) : null;
      if (item !== hovered) {
        hovered = item;
        app.refreshPose();
      }
      return Boolean(item);
    },
    hit(event) {
      const item = under(event);
      if (!item) return null;
      const pose = studio.pose();
      const world = worldPose(studio.skeleton, pose);
      const start = placeOf(item, world);
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
        viewport.camera.getWorldDirection(new THREE.Vector3()),
        new THREE.Vector3(...start),
      );
      const onPlane = moved => {
        viewport.hit(moved, []);
        return viewport.ray.ray.intersectPlane(plane, new THREE.Vector3())?.toArray() ?? start;
      };
      const grip = onPlane(event);
      let entries = null;
      return {
        move(moved) {
          if (!entries && Math.hypot(moved.clientX - event.clientX, moved.clientY - event.clientY) < 3) return;
          entries = reachFor(item, pose, world, start, add(start, subtract(onPlane(moved), grip)));
          studio.preview(entries);
        },
        end() {
          if (entries) studio.commit(entries);
          if (!isPole(item)) studio.selectBone(item.limb.end);
        },
        cancel: () => studio.discard(),
      };
    },
    dispose() {
      for (const item of handles) item.mesh.material.dispose();
      group.removeFromParent();
      for (const shape of Object.values(shapes)) shape.dispose();
      line.geometry.dispose();
      line.material.dispose();
    },
  };
}
