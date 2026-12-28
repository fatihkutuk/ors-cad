// The animation screen: puts the 3D view, the panel and the timeline together. The state itself is in studio.js.

import './animation.css';
import { button, element } from '../../shared/dom.js';
import { createStore } from '../../shared/history.js';
import { createShell } from '../../shared/shell.js';
import { createViewport } from '../../shared/viewport.js';
import { axisTurn, multiply, normalized, rotate } from '../math.js';
import { readProject } from '../project.js';
import { holdFeet } from '../posing.js';
import { limitAngle, localTurn, worldPose } from '../skeleton.js';
import { createStudio } from '../studio.js';
import { createBodies } from './bodies.js';
import { createBonesView } from './bones-view.js';
import { createDrags } from './drag.js';
import { createExporter } from './exporter.js';
import { createFigure } from './figure.js';
import { seconds as asSeconds } from './format.js';
import { createLimbTools } from './limbs.js';
import { createRings } from './rings.js';
import { createStage } from './stage.js';
import { createTimeline } from './timeline.js';
import { createFitTools, fitPage } from './pages/fit.js';
import { modelPage } from './pages/model.js';
import { motionPage } from './pages/motion.js';
import { lookOf, outputPage, showOf } from './pages/output.js';
import { posePage } from './pages/pose.js';
import { createJointTools, skeletonPage } from './pages/skeleton.js';

const TABS = [
  ['model', 'Model', modelPage],
  ['skeleton', 'İskelet', app => (app.studio.work.fit ? fitPage(app) : skeletonPage(app))],
  ['motion', 'Hareket', motionPage],
  ['pose', 'Poz', posePage],
  ['output', 'Çıktı', outputPage],
];

/** host: see docs/modes.md. */
export function openAnimationMode(host) {
  let toast = () => {};
  const store = createStore(readProject(host.data), project => host.save(project));
  const { parts, skipped } = host.readParts();
  const studio = createStudio(store, { parts, skipped });
  const tabs = element('nav', { className: 'animation-tabs', attributes: { 'aria-label': 'Animasyon adımları' } });
  const session = {
    tab: store.project.active ? 'motion' : 'model',
    picking: null,
    clipboard: null,
    showing: false,
    showTime: 0,
  };
  const timeline = createTimeline(studio, {
    toast: (...message) => toast(...message),
    isHidden: () => session.tab === 'output',
  });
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
  const rings = createRings(viewport, shell.stage, {
    onTurn: turnBone,
    onCancel: () => {
      turning = null;
      studio.discard();
    },
  });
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
    placeShow,
    toggleShow,
    stopShow,
    setLocked: shell.setLocked,
    fitStage,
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
  app.stage = createStage(app, shell.stage);
  app.exporter = createExporter(app, shell.stage);
  const joints = createJointTools(app);
  app.joints = joints;
  const limbTools = createLimbTools(app);
  drags.add(limbTools);
  drags.add(rings);
  drags.add(joints);
  const fitTools = createFitTools(app);
  drags.add(fitTools);
  let framed = null; // the subject the camera looks at
  let bound = null; // the skeleton the body on screen hangs on

  const hasJoints = () => Boolean(studio.work?.rig || studio.work?.fit);
  /** Brings the body up to date. While joints are being placed, the slow part waits until the page is left. */
  function refreshBody() {
    const { active } = store.project;
    if (!studio.work) {
      bodies.refresh();
      figure.clear();
      bonesView.group.visible = false;
      rings.hide();
      [framed, bound] = [null, null];
      app.stage.forget();
      viewport.redraw();
    } else if (session.tab === 'skeleton' && studio.work.fit && framed === active && !bodies.isBusy()) {
      bonesView.show(studio.skeleton);
      bonesView.select(studio.state.bone);
    } else bodies.refresh();
    if (framed !== active && bodies.isBusy()) {
      figure.clear();
      viewport.redraw();
    }
    fitTools.refresh();
  }

  function showBody(body) {
    bound = studio.skeleton;
    figure.show(body, bound);
    bonesView.show(studio.skeleton);
    bonesView.select(studio.state.bone);
    if (framed !== store.project.active) {
      framed = store.project.active;
      frame();
      app.stage.forget();
    }
    refreshPose();
    highlight();
  }
  function frame() {
    if (figure.meshes.length) viewport.aim(figure.box());
  }

  let show = null; // what the output page plays

  /** Puts everything where it is at a time of the show; without a time, where the slider stands. */
  function placeShow(time = session.showTime) {
    show ??= showOf(studio);
    app.stage.place(show, studio.skeleton, Math.min(time, show.duration));
  }
  function stopShow() {
    if (!session.showing) return;
    session.showing = false;
    app.stage.restoreCamera();
    render();
  }
  function toggleShow() {
    if (session.showing) return stopShow();
    session.showing = true;
    if (show && session.showTime >= show.duration - 0.01) session.showTime = 0;
    return render();
  }
  function advanceShow(seconds) {
    if (!session.showing || app.exporter.isBusy()) return false;
    session.showTime += seconds;
    show ??= showOf(studio);
    if (session.showTime >= show.duration) session.showTime %= show.duration;
    placeShow();
    const slider = shell.panel.querySelector('input[type=range]');
    if (slider) {
      slider.value = session.showTime;
      slider.nextElementSibling.textContent = `${asSeconds(session.showTime)} sn`;
    }
    return true;
  }

  const isRest = () => session.tab === 'skeleton' || session.tab === 'model';
  const shownPose = () => (isRest() && !studio.state.playing ? {} : studio.pose());

  /** Puts bones, skin and handles where the pose on screen has them. */
  function refreshPose() {
    const { skeleton, state } = studio;
    if (!skeleton || !figure.meshes.length) return;
    if (bodies.isBusy()) {
      // The old body stands still until the new one is there
      figure.pose(worldPose(bound));
      bonesView.group.visible = false;
      return rings.hide();
    }
    if (session.tab === 'output') {
      setStage();
      placeShow();
      if (!session.showing && !app.exporter.isBusy()) app.stage.restoreCamera();
      return rings.hide();
    }
    const world = worldPose(skeleton, shownPose());
    viewport.slideGrid(state.way);
    limbTools.refresh(world);
    // Joints that are being placed do not pull the skin along
    figure.pose(session.tab === 'skeleton' && studio.work.fit ? worldPose(bound) : world);
    bonesView.pose(world);
    bonesView.group.visible = session.tab !== 'output' && session.tab !== 'model' && !state.playing;
    const index = skeleton.index.get(state.bone);
    if (session.tab === 'pose' && index !== undefined && !state.playing) {
      const bone = skeleton.bones[index];
      const parent = skeleton.parents[index];
      // The rings lie in the axes of the turned bone; a hinge keeps the axis of its parent
      const turn = bone.hinge && parent >= 0 ? world.turns[parent] : bone.hinge ? [0, 0, 0, 1] : world.turns[index];
      rings.show(world.places[index], multiply(turn, skeleton.frames[index]), Boolean(bone.hinge));
    } else rings.hide();
    return undefined;
  }

  let turning = null; // the entry a ring drag started from
  function turnBone(axis, degrees, done) {
    const { skeleton, state } = studio;
    const index = skeleton.index.get(state.bone);
    const bone = skeleton.bones[index];
    turning ??= { ...studio.pose()[bone.id], whole: studio.pose() };
    let entry;
    let shown = degrees;
    if (bone.hinge) {
      entry = { angle: limitAngle(bone, limitAngle(bone, turning.angle ?? 0) + degrees) };
      shown = entry.angle;
    } else {
      const own = rotate(skeleton.frames[index], [0, 1, 2].map(value => (value === axis ? 1 : 0))); // prettier-ignore
      entry = { turn: normalized(multiply(localTurn(bone, turning), axisTurn(own, degrees))) };
    }
    let entries = { [bone.id]: { ...turning.whole[bone.id], ...entry } };
    if (state.lockFeet) entries = holdFeet(skeleton, studio.limbs, turning.whole, entries);
    if (done) {
      turning = null;
      studio.commit(entries);
    } else studio.preview(entries);
    return shown;
  }

  function onPick(event) {
    if (!studio.work || session.tab === 'output') return;
    if (session.tab === 'skeleton' && studio.work.fit) return studio.selectBone(bonesView.at(event));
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
    fitTools.fitDots();
    limbTools.fit();
    if (bodies.isBusy()) return false;
    if (session.tab === 'output') return advanceShow(elapsed);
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
    if (session.tab === 'output') {
      if (event.key !== ' ') return false;
      toggleShow();
      return true;
    }
    return studio.clip ? timeline.key(event) : false;
  }

  function goTo(tab) {
    if (session.tab === tab || app.exporter.isBusy()) return;
    stopShow();
    session.tab = tab;
    session.picking = null;
    app.setHint(null);
    if (tab !== 'motion') studio.play(false);
    refreshBody();
    render();
    refreshPose();
    highlight();
  }

  function render() {
    const { active } = store.project;
    if (!active) session.tab = 'model';
    if (session.tab === 'skeleton' && !hasJoints()) session.tab = 'model';
    const shown = TABS.filter(([id]) => id !== 'skeleton' || hasJoints());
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
    setStage();
  }

  let staged = '';
  function setStage() {
    const look = session.tab === 'output' ? lookOf(store.project) : null;
    const key = JSON.stringify([look, framed]);
    if (key !== staged) app.stage.set(look);
    staged = key;
    if (look) fitStage();
  }
  /** Shows the whole movement, unless the user has turned the camera. again: also then. */
  function fitStage(again = false) {
    if (bodies.isBusy() || !figure.meshes.length) return;
    show ??= showOf(studio);
    app.stage.fit({ show, skeleton: studio.skeleton, meshes: bodies.body().meshes }, again);
  }

  studio.subscribe(what => {
    if (what === 'project') {
      show = null;
      refreshBody();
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
  refreshBody();
  render();

  return {
    studio,
    app,
    toast,
    snapshot: () => (figure.meshes.length ? viewport.snapshot() : undefined),
    refreshTheme() {
      viewport.paintTheme();
      staged = '';
      setStage();
      bonesView.paint();
      highlight();
      timeline.draw();
    },
    close() {
      app.exporter.dispose();
      app.stage.dispose();
      bodies.dispose();
      drags.dispose();
      fitTools.dispose();
      limbTools.dispose();
      rings.dispose();
      timeline.dispose();
      figure.dispose();
      bonesView.dispose();
      viewport.dispose();
      shell.dispose();
    },
  };
}
