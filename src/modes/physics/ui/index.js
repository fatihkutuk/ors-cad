// The physics mode: puts the panels, the 3D picture, the clock and the engine together.

import './physics.css';
import { button, checkField, download, element, sliderField } from '../../shared/dom.js';
import { createStore } from '../../shared/history.js';
import { createShell } from '../../shared/shell.js';
import { EXAMPLES } from '../examples.js';
import { movementModel, movementTable } from '../export.js';
import { newJoint } from '../joints.js';
import { pickAxis } from '../pick-axis.js';
import { createPreparer } from '../prepare.js';
import { emptySetup, matchParts, openSetup, settingsOf, withPart } from '../project.js';
import { readProject } from '../saved.js';
import { impulseFor } from '../recording.js';
import { createRunner } from '../runner.js';
import { buildScene, floorHeight, gravityOf, lowestOf, partBody } from '../scene.js';
import { dropTest, tippingTest } from '../trials.js';
import { add, inverse, rotate, subtract } from '../vector.js';
import { FIRST_STEP, jointsPanel, SECOND_STEP } from './joints-panel.js';
import { loadEngine } from './load-engine.js';
import { partsPanel } from './parts-panel.js';
import { createReadout } from './readout.js';
import { createStage } from './stage.js';
import { createTimeline } from './timeline.js';
import { trialsPanel } from './trials-panel.js';
import { worldPanel } from './world-panel.js';
import { short } from './format.js';

const TABS = [
  { id: 'parts', name: 'Parçalar', panel: partsPanel },
  { id: 'world', name: 'Dünya', panel: worldPanel },
  { id: 'joints', name: 'Eklemler', panel: jointsPanel },
  { id: 'trials', name: 'Denemeler', panel: trialsPanel },
];
const TOOLS = [
  { id: 'select', name: 'Seç', hint: 'Parça seç, görünümü döndür' },
  { id: 'pull', name: 'Çek', hint: 'Parçayı fareyle tut ve sürükle' },
  { id: 'hit', name: 'Vur', hint: 'Tıkladığın yerden, baktığın yöne doğru vur' },
];
const LIMITS =
  'Parçalar katı sayılır: eğilmez, kırılmaz. Sürtünme ve zıplama tipik değerlerdir, gerçek parçada farklı olabilir.';
const STOPS = {
  rest: 'Her şey durdu.',
  still: 'Hiçbir şey kıpırdamadı: parçalar zaten duruyor. "Çek" ile birini tut ya da "Denemeler" bölümüne bak.',
  falling: 'Parçalar boşluğa düşüyor. "Dünya" bölümünden zemini aç ya da bir parçayı sabitle.',
  full: 'Kayıt doldu. Yeniden başlamak için "Başa al".',
};
const REFRESH = 90; // ms between two updates of the numbers

export function openPhysicsMode(host) {
  const store = createStore(readProject(host.data), data => host.save(data));
  const { parts: designParts, skipped, absent } = host.readParts();
  const view = {
    tab: 'parts',
    selected: null,
    joint: null,
    tool: 'select',
    placing: null, // { type, first: { part, place } | null }
    shapes: false,
    hitSpeed: 0.5,
    open: new Set(),
    trial: { direction: null, height: 750, way: 'flat', result: null, busy: false },
  };
  const memory = new Map(); // source -> { parts, absent, setup: of an example }
  let runner = null;
  let prepare = null;
  let prepared = new Map();
  let failed = [];
  let overlaps = [];
  let loaded = null; // the setup the engine runs now
  let source = null;
  let ticket = 0;
  let closed = false;
  let refreshed = 0;
  let pulling = null;

  // ---- the frame of the screen
  const tabs = TABS.map(tab => button(tab.name, () => openTab(tab.id), { dataset: { tab: tab.id } }));
  const sources = element('select', {
    className: 'physics-source',
    onchange: () => openSource(sources.value),
    attributes: { 'aria-label': 'Gösterilen sahne' },
  });
  sources.append(element('option', { value: 'design', textContent: 'Kendi tasarımım' }));
  const examples = element('optgroup', { label: 'Hazır örnekler' });
  for (const example of EXAMPLES) examples.append(element('option', { value: example.id, textContent: example.name }));
  sources.append(examples);
  const timeline = createTimeline({
    toggle,
    step: () => touch(() => runner.step()),
    rewind,
    seek: time => touch(() => runner.seek(time)),
    speed: value => touch(() => (runner.speed = value)),
    saveModel: () => save('glb'),
    saveTable: () => save('csv'),
  });
  const shell = createShell({
    id: 'physicsMode',
    title: 'Fizik',
    host,
    store,
    tools: [...tabs, sources],
    footer: timeline.root,
    onKey,
  });
  const stage = createStage(shell.canvas, { onFrame: frame, onPick: click });
  const readout = createReadout();
  const tools = element('div', { className: 'physics-tools' });
  const banner = element('div', { className: 'physics-banner' });
  const busy = element('div', { className: 'physics-busy', attributes: { role: 'status' } });
  shell.stage.append(
    tools,
    readout.root,
    banner,
    busy,
    element('p', { className: 'physics-limits', textContent: LIMITS }),
  );

  // ---- state
  const parts = () => memory.get(source)?.parts ?? [];
  const setup = () => store.project.setups[source] ?? emptySetup();
  /** Returns false when the design has no room for the change: then nothing happened and nothing may be announced. */
  const change = make => store.update(project => ({ setups: { ...project.setups, [source]: make(setup()) } }));
  /** What differs from the design now. Asked anew every time, so undo and a refused change bring a warning back. */
  const differences = () => matchParts(setup(), parts(), memory.get(source)?.absent);

  const context = {
    view,
    change,
    render,
    select,
    runTrial,
    startJoint,
    cancelJoint,
    finishJoint,
    get source() {
      return source;
    },
    get parts() {
      return parts();
    },
    get absent() {
      return memory.get(source)?.absent ?? [];
    },
    get setup() {
      return setup();
    },
    get prepared() {
      return prepared;
    },
    get changed() {
      return differences().changed;
    },
    get changedJoints() {
      return differences().changedJoints;
    },
    acceptChanged() {
      const { changed } = differences();
      const list = parts().filter(part => changed.has(part.id));
      change(now => list.reduce((all, part) => withPart(all, part, {}), now));
    },
    acceptJoints() {
      const { changedJoints } = differences();
      // An absent part keeps the revision the joint was made for
      const revision = (id, old) => parts().find(part => part.id === id)?.revision ?? old;
      change(now => ({
        ...now,
        joints: now.joints.map(joint =>
          changedJoints.has(joint.id)
            ? {
                ...joint,
                revisions: [joint.first, joint.second].map((id, index) => revision(id, joint.revisions[index])),
              }
            : joint,
        ),
      }));
    },
    materialForAll({ material, infill }) {
      if (change(now => parts().reduce((all, part) => withPart(all, part, { material, infill }), now)))
        shell.toast('Bütün parçaların malzemesi değişti.');
    },
    selectJoint(id) {
      view.joint = view.joint === id ? null : id;
      const joint = setup().joints.find(item => item.id === view.joint);
      if (joint) select([joint.first, joint.second].find(part => prepared.has(part)) ?? null);
      render();
    },
  };

  /** Shows the design or an example. Each keeps its own settings. */
  async function openSource(next, { play = false } = {}) {
    source = next;
    sources.value = next;
    loaded = null;
    const mine = ++ticket;
    const first = !memory.has(next);
    if (first)
      memory.set(
        next,
        next === 'design' ? { parts: designParts, absent } : EXAMPLES.find(item => item.id === next).make(),
      );
    const matched = openSetup(store.project, next, memory.get(next));
    const kept = store.note(
      matched ? { source: next, setups: { ...store.project.setups, [next]: matched.setup } } : { source: next },
    );
    // No room to remember the choice: the store has already gone back to the scene of before
    if (!kept && source !== next) return;
    if (first && kept) {
      const news = [
        matched?.dropped && 'Tasarımdan silinen parçaların ayarları ve eklemleri kaldırıldı.',
        matched?.changedJoints.size && 'Eklemli bir parça tasarımda değişti: "Eklemler" bölümüne bak.',
      ].filter(Boolean);
      if (news.length) shell.toast(news.join(' '));
    }
    Object.assign(view, { joint: null, placing: null });
    view.trial.result = null;
    if (!parts().some(part => part.id === view.selected)) view.selected = null;
    prepared = new Map();
    overlaps = [];
    render();
    try {
      if (!prepare) {
        busy.textContent = 'Fizik motoru açılıyor…';
        const { engine, wasm } = await loadEngine();
        if (closed) return;
        prepare = createPreparer(wasm);
        runner = createRunner(engine, { onStop: stopped });
        if (mine !== ticket) return;
      }
      const result = await prepare(next, parts(), {
        isStale: () => closed || mine !== ticket,
        onProgress: async (done, total, name) => {
          busy.textContent = `Çarpışma şekli hazırlanıyor: ${done + 1} / ${total} (${name})`;
          await pause();
        },
      });
      if (!result) return;
      ({ prepared, failed } = result);
    } catch (error) {
      console.error(error);
      busy.textContent = 'Fizik motoru açılamadı. İnternet bağlantını denetleyip yeniden aç.';
      return;
    }
    busy.textContent = '';
    view.selected ??=
      parts().find(part => prepared.has(part.id) && settingsOf(setup(), part.id).role === 'free')?.id ?? null;
    stage.setParts(parts(), prepared);
    stage.select(view.selected);
    reload();
    stage.aim();
    showNow();
    if (play) toggle();
  }

  const usable = () => parts().filter(part => prepared.has(part.id));

  /** Builds the scene again from the settings and goes back to the start. */
  function reload() {
    loaded = setup();
    const physics = buildScene(loaded, usable(), prepared);
    if (!physics.bodies.length) {
      runner.load({ ...physics, bodies: [] });
      stage.setScene(physics);
      overlaps = [];
    } else {
      runner.load(physics);
      overlaps = runner.overlaps();
      stage.setScene(physics);
    }
    stage.setShapes(view.shapes);
    pulling = null;
    stage.setGrip(null);
    render();
    showNow();
  }

  function render() {
    if (closed) return;
    for (const tab of tabs) tab.setAttribute('aria-selected', String(tab.dataset.tab === view.tab));
    const { panel } = TABS.find(tab => tab.id === view.tab);
    if (!parts().length) shell.showPanel('empty', emptyPanel());
    else shell.showPanel(`${source}/${view.tab}`, ...problems(), ...panel(context));
    drawTools();
    drawBanner();
  }

  function emptyPanel() {
    return element(
      'div',
      {},
      element('h2', { textContent: 'Tasarımın henüz boş' }),
      element('p', {
        className: 'physics-text',
        textContent: 'Bir örnekle başla, ya da tasarım ekranında parça ekleyip geri gel.',
      }),
      element(
        'div',
        { className: 'physics-types' },
        EXAMPLES.map(example => {
          const row = button('', () => openSource(example.id, { play: true }));
          row.append(element('b', { textContent: example.name }), element('small', { textContent: example.hint }));
          return row;
        }),
      ),
    );
  }

  /** Things that make the answer wrong and that a person can put right. */
  function problems() {
    const list = [];
    const missing = source === 'design' ? [...skipped, ...failed] : failed;
    if (missing.length)
      list.push(
        element('p', {
          className: 'mode-note is-warning',
          textContent: `Kapalı bir katı olmadığı için alınmadı: ${missing.join(', ')}`,
        }),
      );
    if (runner && !runner.isTrial && overlaps.length) list.push(overlapNote());
    return list;
  }

  function overlapNote() {
    const name = id => parts().find(part => part.id === id).name;
    const onFloor = overlaps.filter(item => !item.second || !item.first);
    const pairs = overlaps.filter(item => item.second && item.first);
    const [worst] = [...overlaps].sort((a, b) => b.depth - a.depth);
    const text = pairs.length
      ? `İç içe başlayan parçalar var: ${pairs
          .slice(0, 3)
          .map(({ first, second }) => `${name(first)} ile ${name(second)}`)
          .join(
            ', ',
          )}${pairs.length > 3 ? ` ve ${pairs.length - 3} çift daha` : ''}. En derini ${short(worst.depth)} mm. Oynatınca birbirlerini iterler. `
      : `Zeminin içinde başlayan parça var: ${onFloor
          .map(item => name(item.first ?? item.second))
          .join(', ')}. Oynatınca yukarı itilir. `;
    return element(
      'div',
      { className: 'mode-note is-warning' },
      text,
      pairs.length
        ? element(
            'div',
            { className: 'mode-buttons' },
            button('Birbirine çarpmasınlar', () =>
              change(now => ({
                ...now,
                ignored: [...now.ignored, ...pairs.map(({ first, second }) => [first, second])],
              })),
            ),
            button('Birbirine yapıştır', () => glue(pairs)),
          )
        : null,
    );
  }

  function glue(pairs) {
    const partOf = id => parts().find(part => part.id === id);
    change(now =>
      pairs.reduce((all, { first, second }) => {
        const place = { point: prepared.get(first).solid.centre, axis: [0, 0, 1] };
        const joint = newJoint({ id: freeId(all), type: 'fixed', first: partOf(first), second: partOf(second), place });
        return { ...all, joints: [...all.joints, joint] };
      }, now),
    );
  }

  const freeId = ({ joints }) => {
    let number = joints.length + 1;
    while (joints.some(joint => joint.id === `joint-${number}`)) number += 1;
    return `joint-${number}`;
  };

  function drawTools() {
    tools.replaceChildren(
      element(
        'div',
        { className: 'physics-choice', attributes: { role: 'group', 'aria-label': 'Fare ne yapsın' } },
        TOOLS.map(tool =>
          button(tool.name, () => chooseTool(tool.id), {
            title: tool.hint,
            attributes: { 'aria-pressed': view.tool === tool.id },
          }),
        ),
      ),
      ...(view.tool === 'hit'
        ? [
            sliderField({
              label: 'Vuruşun verdiği hız',
              value: view.hitSpeed,
              min: 0.1,
              max: 5,
              step: 0.1,
              format: value => `${short(value)} m/s`,
              onInput: value => (view.hitSpeed = value),
            }),
          ]
        : []),
      checkField({
        label: 'Çarpışma şekli',
        checked: view.shapes,
        onChange: value => {
          view.shapes = value;
          if (loaded) stage.setShapes(value);
        },
      }),
    );
    tools.hidden = !parts().length;
  }

  function drawBanner() {
    const { placing } = view;
    if (placing)
      banner.textContent = placing.first ? (SECOND_STEP[placing.type] ?? SECOND_STEP.other) : FIRST_STEP[placing.type];
    else if (runner?.isTrial) banner.replaceChildren('Deneme kaydı oynuyor. ', button('Sahneye dön', rewind));
    else banner.textContent = '';
  }

  // ---- the clock
  function touch(action) {
    if (!runner?.recording) return;
    action();
    showNow();
  }

  function toggle() {
    if (!runner?.recording || !runner.scene.bodies.length) return;
    if (view.placing) cancelJoint();
    if (runner.playing) runner.pause();
    else runner.play();
    showNow();
  }

  function rewind() {
    if (!runner?.recording) return;
    if (runner.isTrial) {
      reload();
      stage.aim();
    } else runner.rewind();
    showNow();
  }

  function stopped(reason) {
    if (STOPS[reason]) shell.toast(STOPS[reason]);
    showNow();
  }

  function frame(seconds) {
    if (!runner?.recording) return false;
    if (!runner.frame(seconds)) return false;
    stage.show(runner.recording, runner.time);
    drawGrip();
    const now = performance.now();
    if (now - refreshed > REFRESH) showNumbers();
    return true;
  }

  function showNow() {
    if (!runner?.recording || !runner.scene) return;
    stage.show(runner.recording, runner.time);
    drawGrip();
    showNumbers();
  }

  function showNumbers() {
    refreshed = performance.now();
    timeline.show(runner);
    busy.textContent =
      runner.playing && runner.isSlow ? 'Bilgisayar yetişemiyor: hareket gerçekten yavaş oynuyor.' : '';
    const { scene } = runner;
    const body = scene.bodies.find(item => item.id === view.selected);
    const part = parts().find(item => item.id === view.selected);
    const base = stage.pivot;
    readout.show(part, body, runner.recording, runner.time, {
      gravity: scene.gravity,
      direction: scene.direction,
      base,
    });
  }

  // ---- mouse on the stage
  function select(id) {
    view.selected = id;
    stage.select(id);
    render();
    showNow();
  }

  function chooseTool(id) {
    view.tool = id;
    stage.viewport.controls.enableRotate = true;
    if (view.placing) cancelJoint();
    drawTools();
  }

  function openTab(id) {
    view.tab = id;
    if (view.placing) cancelJoint();
    render();
  }

  function click(event) {
    if (!loaded || pulling) return;
    const hit = stage.pick(event);
    if (view.placing) return placeJoint(hit);
    if (!hit) return;
    if (view.tool === 'hit') return knock(hit, event);
    if (hit.id !== view.selected) select(hit.id);
  }

  function canTouch(hit) {
    if (runner.isTrial) {
      shell.toast('Bu bir deneme kaydı. Önce "Sahneye dön".');
      return false;
    }
    const body = runner.scene.bodies.find(item => item.id === hit.id);
    if (body && !body.fixed) return true;
    shell.toast('Bu parça serbest değil: "Parçalar" bölümünden "Serbest" yap.');
    return false;
  }

  function knock(hit, event) {
    if (!canTouch(hit)) return;
    if (hit.id !== view.selected) select(hit.id);
    const body = runner.scene.bodies.find(item => item.id === hit.id);
    toNewest();
    runner.hit(hit.id, hit.point, impulseFor(body, stage.lookDirection(event), view.hitSpeed));
    runner.play();
    showNow();
  }

  /** Pull and knock change what happens next, so the clock must stand at the newest moment. */
  function toNewest() {
    if (runner.time < runner.recording.duration) runner.seek(runner.recording.duration);
  }

  function pointerDown(event) {
    if (event.button !== 0 || view.tool !== 'pull' || view.placing || !loaded) return;
    if (!runner.isTrial && runner.time < runner.recording.duration) {
      toNewest();
      showNow();
    }
    const hit = stage.pick(event);
    if (!hit || !canTouch(hit)) return;
    // Before the camera sees the press
    event.stopImmediatePropagation();
    if (hit.id !== view.selected) select(hit.id);
    if (!runner.hold(hit.id, hit.point)) return;
    shell.canvas.setPointerCapture(event.pointerId);
    const { place, turn } = runner.recording.at(runner.time, hit.id);
    pulling = { id: hit.id, start: hit.point, target: hit.point, place, turn, pointer: event.pointerId };
    runner.play();
    showNow();
  }

  function pointerMove(event) {
    if (view.placing) return preview(event);
    if (!pulling || event.pointerId !== pulling.pointer) return;
    const target = stage.follow(event, pulling.start);
    if (!target) return;
    pulling.target = target;
    runner.moveHold(target);
  }

  function pointerUp(event) {
    if (!pulling || event.pointerId !== pulling.pointer) return;
    runner.hold(null);
    pulling = null;
    stage.setGrip(null);
    // The click that ends a pull is not a choice of a part
    event.stopImmediatePropagation();
  }

  /** Where the held point of the part is now. */
  function heldPoint(place, turn) {
    const local = rotate(inverse(pulling.turn), subtract(pulling.start, pulling.place));
    return add(place, rotate(turn, local));
  }

  function drawGrip() {
    if (!pulling) return;
    const { place, turn } = runner.recording.at(runner.time, pulling.id);
    stage.setGrip([heldPoint(place, turn), pulling.target]);
  }

  // Ahead of the camera: listeners of the parent hear the press first
  shell.stage.addEventListener('pointerdown', pointerDown, true);
  shell.stage.addEventListener('pointermove', pointerMove, true);
  shell.stage.addEventListener('pointerup', pointerUp, true);
  shell.stage.addEventListener('pointercancel', pointerUp, true);

  // ---- joints
  function startJoint(type) {
    if (runner.isTrial) reload();
    else runner.rewind();
    view.placing = { type, first: null };
    view.joint = null;
    render();
    showNow();
  }

  function cancelJoint() {
    view.placing = null;
    stage.setPointer(null);
    render();
  }

  function placeAt(hit) {
    const part = parts().find(item => item.id === hit.id);
    if (view.placing.type === 'spring') return { kind: 'face', point: hit.point, axis: hit.normal };
    return pickAxis(part, hit.point, hit.normal, prepared.get(hit.id).shape);
  }

  const PLACES = {
    hole: ({ radius }) => `Delik, Ø${short(radius * 2)} mm`,
    shaft: ({ radius }) => `Mil, Ø${short(radius * 2)} mm`,
    ball: () => 'Kürenin merkezi',
    face: () => 'Yüzdeki nokta',
  };

  function preview(event) {
    const hit = event.buttons ? null : stage.pick(event);
    const { type, first } = view.placing;
    if (!hit || (first && type !== 'spring')) return stage.setPointer(null);
    const place = placeAt(hit);
    stage.setPointer(place);
    drawBanner();
    banner.append(element('b', { textContent: ` ${PLACES[place.kind](place)}` }));
  }

  function placeJoint(hit) {
    if (!hit) return;
    const { placing } = view;
    const part = parts().find(item => item.id === hit.id);
    if (hit.away) return shell.toast('Bu parça kapalı. Önce "Parçalar" bölümünden aç.');
    if (!placing.first) {
      placing.first = { part, place: placeAt(hit) };
      stage.setPointer(null);
      return render();
    }
    if (part === placing.first.part) return shell.toast('İkinci uç başka bir parçada olmalı.');
    return finishJoint(part, hit.point);
  }

  /** second: a part, or null for the air. */
  function finishJoint(second, end) {
    const { type, first } = view.placing;
    const { point } = first.place;
    const id = freeId(setup());
    const joint = newJoint({
      id,
      type,
      first: first.part,
      second,
      place: first.place,
      end: type === 'spring' ? (end ?? [point[0], point[1], point[2] + 40]) : null,
    });
    view.placing = null;
    view.joint = id;
    stage.setPointer(null);
    if (!change(now => ({ ...now, joints: [...now.joints, joint] }))) {
      view.joint = null;
      return render();
    }
    const bothFixed = [first.part, second].every(part => !part || settingsOf(setup(), part.id).role !== 'free');
    shell.toast(
      bothFixed
        ? 'Eklem kondu ama bağladığı parçalar sabit. Dönecek parçayı "Serbest" yap.'
        : 'Eklem kondu. "Oynat" ile dene.',
    );
    return undefined;
  }

  // ---- trials
  async function runTrial(kind, part) {
    const { trial } = view;
    const mine = ++ticket;
    Object.assign(trial, { busy: true, result: null });
    runner.pause();
    render();
    busy.textContent = 'Deneme hesaplanıyor…';
    const settings = settingsOf(setup(), part.id);
    const { solid, shape } = prepared.get(part.id);
    const body = { id: part.id, shape, ...partBody(settings, solid) };
    const { world } = setup();
    // The fields can be changed while this runs; the answer belongs to what was asked
    const { direction, height: drop, way } = trial;
    const height = kind === 'drop' ? floorHeight(setup(), parts()) : lowestOf(part.positions);
    const options = {
      body,
      positions: part.positions,
      floor: { height, friction: world.friction, bounce: world.bounce },
      gravity: gravityOf(world),
    };
    let result = null;
    try {
      const breathe = async () => {
        await pause();
        if (closed || mine !== ticket) throw new Error('stale');
      };
      await breathe();
      result =
        kind === 'tipping'
          ? await tippingTest(runner.engine, { ...options, direction }, breathe)
          : await dropTest(runner.engine, { ...options, height: drop, way }, breathe);
    } catch (error) {
      if (error.message !== 'stale') {
        console.error(error);
        shell.toast(`Deneme yapılamadı: ${error.message}`, true);
      }
    }
    trial.busy = false;
    if (closed || mine !== ticket) return;
    busy.textContent = '';
    if (!result) return render();
    trial.result = { kind, id: part.id, ...result };
    view.selected = part.id;
    showTrial(result);
  }

  function showTrial({ scene, recording }) {
    const physics = { ...scene, isTrial: true };
    runner.loadTrial({ scene: physics, recording });
    stage.setScene(physics);
    stage.setShapes(view.shapes);
    stage.select(view.selected);
    const reach = Math.cbrt(prepared.get(view.selected).solid.volume) / 2;
    const extra = [];
    for (let time = 0; time <= recording.duration; time += recording.duration / 20) {
      const { place } = recording.at(time, view.selected);
      for (const side of [-reach, reach]) extra.push(place.map(value => value + side));
    }
    stage.aim(extra);
    render();
    showNow();
  }

  // ---- saving
  function save(kind) {
    const { recording, scene } = runner ?? {};
    if (!recording?.duration) return shell.toast('Önce oynat: henüz kayıt yok.');
    const wasPlaying = runner.playing;
    runner.pause();
    const name = source === 'design' ? 'fizik' : `fizik-${source}`;
    const pivot = stage.pivot;
    if (kind === 'glb') {
      const { bodies, direction } = scene;
      const bytes = movementModel({ name: 'Fizik', parts: usable(), bodies, recording, direction, pivot });
      download(`${name}.glb`, bytes, 'model/gltf-binary');
      shell.toast('Hareketli model indirildi.');
    } else {
      const environment = { gravity: scene.gravity, direction: scene.direction, base: pivot };
      download(
        `${name}.csv`,
        movementTable({ parts: usable(), bodies: scene.bodies, recording, environment }),
        'text/csv',
      );
      shell.toast('Tablo indirildi.');
    }
    if (wasPlaying) runner.play();
    showNow();
    return undefined;
  }

  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return false;
    const onButton = event.target.matches?.('button, summary, input');
    if (event.key === ' ' && !onButton) toggle();
    else if (event.key === 'ArrowRight' && !onButton) touch(() => runner.step());
    else if (event.key === 'Home' && !onButton) rewind();
    else if (event.key === 'Escape' && view.placing) cancelJoint();
    else return false;
    return true;
  }

  const unsubscribe = store.subscribe(project => {
    if (closed) return;
    if (project.source !== source) openSource(project.source);
    else if (setup() !== loaded && loaded) {
      ticket += 1; // an answer that is still being worked out belongs to the old settings
      Object.assign(view.trial, { result: null, busy: false });
      if (!setup().joints.some(joint => joint.id === view.joint)) view.joint = null;
      reload();
    } else if (loaded) render(); // refused: the controls go back to what is stored
  });

  const wanted = store.project.source;
  const known = wanted === 'design' || EXAMPLES.some(example => example.id === wanted);
  openSource(known && !(wanted === 'design' && !designParts.length) ? wanted : 'design');

  return {
    close() {
      closed = true;
      ticket += 1;
      unsubscribe();
      runner?.dispose();
      stage.dispose();
      shell.dispose();
    },
    refreshTheme() {
      stage.refreshTheme();
      showNow();
    },
    toast: shell.toast,
    snapshot: () => (loaded ? stage.viewport.snapshot() : null),
  };
}

const pause = () => new Promise(resolve => setTimeout(resolve, 0));
