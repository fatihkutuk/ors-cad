// The animation screen: puts the 3D view, the panel and the timeline together. The state itself is in studio.js.

import './animation.css';
import { button, element } from '../../shared/dom.js';
import { createStore } from '../../shared/history.js';
import { createShell } from '../../shared/shell.js';
import { createViewport } from '../../shared/viewport.js';
import { axisTurn, multiply, normalized, rotate } from '../math.js';
import { readProject } from '../project.js';
import { limitAngle, localTurn, worldPose } from '../skeleton.js';
import { createStudio } from '../studio.js';
import { createBodies } from './bodies.js';
import { createBonesView } from './bones-view.js';
import { createDrags } from './drag.js';
import { createFigure } from './figure.js';
import { createRings } from './rings.js';
import { createTimeline } from './timeline.js';
import { modelPage } from './pages/model.js';
import { motionPage } from './pages/motion.js';
import { outputPage } from './pages/output.js';
import { posePage } from './pages/pose.js';
import { createJointTools, skeletonPage } from './pages/skeleton.js';

const TABS = [
  ['model', 'Model', modelPage],
  ['skeleton', 'İskelet', skeletonPage],
  ['motion', 'Hareket', motionPage],
  ['pose', 'Poz', posePage],
  ['output', 'Çıktı', outputPage],
];

/** host: see docs/modes.md. */
export function openAnimationMode(host) {
  const store = createStore(readProject(host.data), project => host.save(project));
  const { parts, skipped } = host.readParts();
  const studio = createStudio(store, { parts, skipped });
  const tabs = element('nav', { className: 'animation-tabs', attributes: { 'aria-label': 'Animasyon adımları' } });
  const session = { tab: store.project.active ? 'motion' : 'model', picking: null, clipboard: null, showBones: true };
  let toast = () => {};
  const timeline = createTimeline(studio, { toast: (...message) => toast(...message) });
  const shell = createShell({
    id: 'animationMode',
    title: 'Animasyon',
    host,
    store,
    tools: [tabs],
    footer: timeline.element,
    onKey,
  });
  ({ toast } = shell);
  const progress = element('div', { className: 'animation-progress', hidden: true });
  const hint = element('div', { className: 'animation-hint', hidden: true });
  shell.stage.append(progress, hint);

  const viewport = createViewport(shell.canvas, { onFrame, onPick });
  const figure = createFigure(viewport);
  const bonesView = createBonesView(viewport);
  const drags = createDrags(viewport, shell.stage);
  const rings = createRings(viewport, shell.stage, { onTurn: turnBone, onCancel: () => studio.discard() });
  const app = {
    host,
    store,
    studio,
    session,
    shell,
    viewport,
    figure,
    bonesView,
    timeline,
    toast,
    render,
    refreshPose,
    frame,
    goTo,
    setHint(text) {
      hint.textContent = text ?? '';
      hint.hidden = !text;
    },
  };
  const bodies = createBodies(app, {
    onBody: showBody,
    onProgress(text) {
      progress.textContent = text ?? '';
      progress.hidden = !text;
    },
  });
  app.bodies = bodies;
  const joints = createJointTools(app);
  app.joints = joints;
  drags.add(rings);
  drags.add(joints);
  let framed = null; // the subject the camera looks at

  function showBody(body) {
    figure.show(body, studio.skeleton);
    bonesView.show(studio.skeleton);
    bonesView.select(studio.state.bone);
    if (framed !== store.project.active) {
      framed = store.project.active;
      frame();
    }
    refreshPose();
    highlight();
  }
  function frame() {
    if (figure.meshes.length) viewport.aim(figure.box());
  }

  const isRest = () => session.tab === 'skeleton' || session.tab === 'model';
  const shownPose = () => (isRest() && !studio.state.playing ? {} : studio.pose());

  /** Puts bones, skin and handles where the pose on screen has them. */
  function refreshPose() {
    const { skeleton, state } = studio;
    if (!skeleton || !figure.meshes.length) return;
    const pose = shownPose();
    const world = worldPose(skeleton, pose);
    figure.pose(world);
    bonesView.pose(world);
    bonesView.group.visible = session.tab !== 'output' && session.tab !== 'model' && session.showBones;
    const index = skeleton.index.get(state.bone);
    if (session.tab === 'pose' && index !== undefined && !state.playing) {
      const bone = skeleton.bones[index];
      const parent = skeleton.parents[index];
      // The rings lie in the axes of the turned bone; a hinge keeps the axis of its parent
      const turn = bone.hinge && parent >= 0 ? world.turns[parent] : bone.hinge ? [0, 0, 0, 1] : world.turns[index];
      rings.show(world.places[index], multiply(turn, skeleton.frames[index]), Boolean(bone.hinge));
    } else rings.hide();
  }

  let turning = null; // the entry a ring drag started from
  function turnBone(axis, degrees, done) {
    const { skeleton, state } = studio;
    const index = skeleton.index.get(state.bone);
    const bone = skeleton.bones[index];
    turning ??= { ...studio.pose()[bone.id] };
    let entry;
    let shown = degrees;
    if (bone.hinge) {
      entry = { angle: limitAngle(bone, (turning.angle ?? 0) + degrees) };
      shown = entry.angle;
    } else {
      const own = rotate(skeleton.frames[index], [0, 1, 2].map(value => (value === axis ? 1 : 0))); // prettier-ignore
      entry = { turn: normalized(multiply(localTurn(bone, turning), axisTurn(own, degrees))) };
    }
    if (done) {
      turning = null;
      studio.commit({ [bone.id]: entry });
    } else studio.preview({ [bone.id]: entry });
    return shown;
  }

  function onPick(event) {
    if (!studio.work) return;
    if (session.tab === 'skeleton') return joints.pick(event);
    const dot = bonesView.at(event);
    const hit = dot ? null : figure.hit(event);
    if (!dot && !hit) return studio.selectBone(null);
    const id = dot ?? studio.skeleton.bones[hit.bone].id;
    if (session.tab === 'motion') goTo('pose');
    return studio.selectBone(id);
  }

  function highlight() {
    const { rig } = studio.work ?? {};
    const { bone } = studio.state;
    const on = rig && bone && (session.tab === 'skeleton' || session.tab === 'pose');
    figure.highlight(on ? id => rig.parts[id]?.bone === bone : null);
  }

  function onFrame(elapsed) {
    rings.fit();
    bonesView.fit();
    if (bodies.isBusy()) return false;
    return studio.advance(elapsed);
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      if (session.picking) {
        session.picking = null;
        app.setHint(null);
        render();
      } else studio.selectBone(null);
      return true;
    }
    return studio.clip ? timeline.key(event) : false;
  }

  function goTo(tab) {
    if (session.tab === tab) return;
    session.tab = tab;
    session.picking = null;
    app.setHint(null);
    if (tab === 'model' || tab === 'skeleton') studio.state.playing = false;
    render();
    refreshPose();
    highlight();
  }

  function render() {
    const { active } = store.project;
    if (!active) session.tab = 'model';
    if (session.tab === 'skeleton' && !studio.work?.rig) session.tab = 'model';
    const shown = TABS.filter(([id]) => id !== 'skeleton' || studio.work?.rig);
    tabs.replaceChildren(
      ...shown.map(([id, title]) =>
        button(title, () => goTo(id), {
          disabled: !active && id !== 'model',
          dataset: { tab: id },
          attributes: { 'aria-pressed': String(id === session.tab) },
        }),
      ),
    );
    const [, , page] = TABS.find(([id]) => id === session.tab);
    shell.showPanel(session.tab, page(app));
    timeline.refresh();
  }

  studio.subscribe(what => {
    if (what === 'project') {
      bodies.refresh();
      render();
      refreshPose();
      highlight();
    } else if (what === 'bone') {
      bonesView.select(studio.state.bone);
      render();
      refreshPose();
      highlight();
    } else if (what === 'keys') timeline.refresh();
    else {
      refreshPose();
      if (what === 'play') timeline.draw();
      else {
        timeline.refresh();
        if (session.tab === 'pose') render();
      }
      if (what === 'play' && !studio.state.playing) timeline.refresh();
    }
  });
  bodies.refresh();
  render();

  return {
    studio,
    app,
    toast,
    snapshot: () => (figure.meshes.length ? viewport.snapshot() : undefined),
    refreshTheme() {
      viewport.paintTheme();
      bonesView.paint();
      highlight();
      timeline.draw();
    },
    close() {
      bodies.dispose();
      drags.dispose();
      rings.dispose();
      timeline.dispose();
      figure.dispose();
      bonesView.dispose();
      viewport.dispose();
      shell.dispose();
    },
  };
}
