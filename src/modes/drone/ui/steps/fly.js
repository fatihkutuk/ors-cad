// Step 6: flies the design with the keyboard, a game pad, a real transmitter or the sticks on the screen.

import { createSimulator } from '../../engine/index.js';
import { flightDesign, partOf } from '../../parts.js';
import {
  controlsToSticks,
  createSticks,
  guessMapping,
  readGamepad,
  sticksToControls,
} from '../../electronics/index.js';
import { button, element, note, numberField, rows, selectField } from '../dom.js';
import { minutes, number, power } from '../format.js';
import { createFlightScene, GATE_RADIUS, GATES } from '../flight-scene.js';

const MODES = [
  ['position', 'Kolay: bırakınca yerinde durur'],
  ['altitude', 'Yüksekliği korur'],
  ['angle', 'Düz kalır, gaz sende'],
  ['acro', 'Akrobasi: hepsi sende'],
];
const CAMERAS = [
  ['chase', 'Arkadan'],
  ['pilot', 'Yerden'],
  ['fpv', "Drone'dan"],
];
const HOLDS_HEIGHT = new Set(['position', 'altitude']);
const KEYS = {
  KeyW: ['left', 'y', 1],
  KeyS: ['left', 'y', -1],
  KeyA: ['left', 'x', -1],
  KeyD: ['left', 'x', 1],
  ArrowUp: ['right', 'y', 1],
  ArrowDown: ['right', 'y', -1],
  ArrowLeft: ['right', 'x', -1],
  ArrowRight: ['right', 'x', 1],
};
const STICK_RATE = 4;
const THROTTLE_RATE = 0.9;

const MISSION = [
  { type: 'takeoff', altitude: 5 },
  { type: 'goto', position: [20, 0, 5], speed: 5 },
  { type: 'goto', position: [20, 20, 6], speed: 5 },
  { type: 'goto', position: [0, 20, 6], speed: 5 },
  { type: 'return', speed: 5 },
  { type: 'land' },
];

/** A stick on the screen that follows the finger or the mouse. */
function stickPad(hand, label, sticks, touched, springs) {
  const knob = element('i');
  const pad = element('div', { className: 'drone-stick', attributes: { role: 'group', 'aria-label': label } }, knob);
  const move = event => {
    const box = pad.getBoundingClientRect();
    const limit = value => Math.max(-1, Math.min(1, value));
    sticks[hand].x = limit(((event.clientX - box.left) / box.width) * 2.4 - 1.2);
    sticks[hand].y = limit(1.2 - ((event.clientY - box.top) / box.height) * 2.4);
  };
  pad.addEventListener('pointerdown', event => {
    pad.setPointerCapture(event.pointerId);
    touched.add(hand);
    move(event);
  });
  pad.addEventListener('pointermove', event => {
    if (touched.has(hand)) move(event);
  });
  const release = () => {
    touched.delete(hand);
    sticks[hand].x = 0;
    if (hand === 'right' || springs()) sticks[hand].y = 0;
  };
  pad.addEventListener('pointerup', release);
  pad.addEventListener('pointercancel', release);
  return {
    pad,
    draw: () => {
      knob.style.transform = `translate(${sticks[hand].x * 34}px, ${-sticks[hand].y * 34}px)`;
    },
  };
}

function approach(value, target, step) {
  return value < target ? Math.min(target, value + step) : Math.max(target, value - step);
}

export function flyStep(context) {
  const { store, toast } = context;
  const { design, results } = store;
  const settings = {
    mode: 'position',
    camera: 'chase',
    windSpeed: design.environment.windSpeed ?? 0,
    gustIntensity: design.environment.gustIntensity ?? 0,
    pace: 1,
    charge: 100,
    ...store.project.flight,
  };
  const canvas = element('canvas', { tabIndex: 0, attributes: { 'aria-label': 'Uçuş alanı' } });
  const scene = createFlightScene(canvas);
  scene.setDrone(results.airframe, results.resolved, partOf(design, 'propeller'));
  const sticks = createSticks();
  const pressed = new Set();
  const touched = new Set();
  let simulator = null;
  let simulatedMission = false;
  let frame = 0;
  let before = 0;
  let alive = true;
  let gate = 0;
  let gateTime = null;
  let started = 0;
  let ended = false;
  let previousPosition = [0, 0, 0];
  let ground = 0;

  const springs = () => HOLDS_HEIGHT.has(settings.mode);
  const left = stickPad('left', 'Sol çubuk: yükselme ve dönme', sticks, touched, springs);
  const right = stickPad('right', 'Sağ çubuk: ileri, geri ve yana', sticks, touched, springs);
  const hud = element('div', { className: 'drone-hud', attributes: { 'aria-live': 'off' } });
  const alerts = element('div', { className: 'drone-alerts', attributes: { role: 'status' } });
  const startButton = button('Motorları çalıştır', () => start(false), { className: 'is-primary', id: 'droneArm' });
  const missionButton = button('Kendi uçsun', () => start(true), { id: 'droneMission' });
  const input = element('small', { textContent: 'Klavye: W S yükselt alçalt, A D döndür, oklar ileri geri yana' });
  const report = element('div', { className: 'drone-report' });

  function keep(changes) {
    Object.assign(settings, changes);
    context.keepFlight({ ...settings });
  }

  function prepare(mission) {
    simulator = createSimulator(flightDesign(design), {
      mode: settings.mode,
      seed: 3,
      mission: mission ? MISSION : undefined,
      stateOfCharge: settings.charge / 100,
      environment: { ...design.environment, windSpeed: settings.windSpeed, gustIntensity: settings.gustIntensity },
    });
    simulatedMission = mission;
    simulator.disarm();
    Object.assign(sticks, createSticks());
    if (springs()) sticks.left.y = 0;
    gate = 0;
    gateTime = null;
    ended = false;
    ground = groundOffset();
    scene.clearTrail();
    scene.gates.forEach(item => item.material.color.set('#1769d2'));
    scene.gates[0].material.color.set('#c8501e');
  }

  // The simulator stands on its own feet; the drawn feet may be a little longer
  function groundOffset() {
    const lowest = Math.min(
      ...results.airframe.filter(part => part.name === 'Ayak').map(part => part.position[2] - part.height / 2),
    );
    const { position, altitude } = simulator.telemetry();
    return Math.max(0, -(position[2] - altitude) - lowest / 1000);
  }

  function start(mission) {
    const running = simulator.state.armed && !simulator.state.crashed;
    if (running && !mission) {
      simulator.disarm();
      startButton.textContent = 'Motorları çalıştır';
      return;
    }
    prepare(mission);
    simulator.arm();
    started = performance.now();
    startButton.textContent = 'Motorları durdur';
    report.replaceChildren();
    canvas.focus({ preventScroll: true });
    scene.jumpCamera();
  }

  function readInput(dt) {
    const pad = [...(navigator.getGamepads?.() ?? [])].find(item => item?.connected && item.axes.length >= 4);
    if (pad) {
      const reading = readGamepad(pad.axes, guessMapping(pad.id));
      Object.assign(sticks, reading.sticks ?? controlsToSticks(reading.controls));
      input.textContent = `Kumanda bağlı: ${pad.id.slice(0, 40)}`;
      return;
    }
    for (const hand of ['left', 'right']) {
      if (touched.has(hand)) continue;
      for (const axis of ['x', 'y']) {
        const wanted = Object.entries(KEYS).reduce((sum, [code, [keyHand, keyAxis, sign]]) => {
          return keyHand === hand && keyAxis === axis && pressed.has(code) ? sum + sign : sum;
        }, 0);
        const throttle = hand === 'left' && axis === 'y' && !springs();
        const value = sticks[hand][axis];
        sticks[hand][axis] = throttle
          ? Math.max(-1, Math.min(1, value + wanted * THROTTLE_RATE * dt))
          : approach(value, wanted * 0.75, STICK_RATE * dt);
      }
    }
  }

  function checkGate(position) {
    if (gate >= GATES.length || simulatedMission) return;
    const [x, y, z, heading] = GATES[gate];
    const direction = [Math.cos((heading * Math.PI) / 180), Math.sin((heading * Math.PI) / 180)];
    const along = point => (point[0] - x) * direction[0] + (point[1] - y) * direction[1];
    const was = along(previousPosition);
    const now = along(position);
    if (
      Math.sign(was) === Math.sign(now) ||
      Math.hypot(position[0] - x, position[1] - y, position[2] - z) > GATE_RADIUS
    )
      return;
    scene.gates[gate].material.color.set('#2f9e6e');
    gate += 1;
    if (gate < GATES.length) scene.gates[gate].material.color.set('#c8501e');
    else {
      gateTime = simulator.telemetry().time;
      toast(`Bütün halkalardan geçtin: ${number(gateTime, 1)} saniye`);
    }
  }

  function finish(telemetry) {
    ended = true;
    startButton.textContent = 'Yeniden dene';
    report.replaceChildren(
      element('h3', { textContent: telemetry.crashed ? 'Drone düştü' : 'Uçuş bitti' }),
      rows([
        ['Süre', `${number(telemetry.time, 0)} sn`],
        ['En yüksek', `${number(telemetry.highest, 1)} m`],
        ['Yol', `${number(telemetry.distance)} m`],
        [
          'Harcanan pil',
          `${number(telemetry.battery.usedCapacity)} mAh, %${number(100 - telemetry.battery.percent, 1)}`,
        ],
      ]),
    );
  }

  function drawHud(telemetry) {
    const { battery } = telemetry;
    const left_ = simulator.design.battery.capacity * 1000 * (battery.percent / 100 - 0.2);
    const remaining = battery.current > 0.3 ? (left_ / 1000 / battery.current) * 60 : NaN;
    const values = [
      ['Yükseklik', `${number(Math.max(0, telemetry.altitude), 1)} m`],
      ['Hız', `${number(telemetry.groundSpeed * 3.6)} km/sa`],
      ['Pil', `%${number(battery.percent)}`],
      ['Gerilim', `${number(battery.voltage, 1)} V`],
      ['Akım', `${number(battery.current, 1)} A`],
      ['Güç', power(telemetry.power)],
      ['Bu güçle kalan', minutes(Math.max(0, remaining))],
      ['Uzaklık', `${number(Math.hypot(telemetry.position[0], telemetry.position[1]))} m`],
      ['Halka', `${gate} / ${GATES.length}`],
    ];
    if (hud.childElementCount !== values.length)
      hud.replaceChildren(...values.map(([name]) => element('span', {}, element('b'), name)));
    values.forEach(([, value], index) => {
      const target = hud.children[index].firstChild;
      if (target.textContent !== value) target.textContent = value;
    });
    const text = telemetry.warnings.map(warning => warning.text).join(' ');
    if (alerts.textContent !== text) alerts.textContent = text;
  }

  function loop(now) {
    if (!alive) return;
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
    before = now;
    readInput(dt);
    const controls = sticksToControls(sticks);
    const command = { ...controls, throttle: controls.throttle * 2 - 1 };
    for (let count = 0; count < settings.pace; count += 1) simulator.step(dt, command);
    const telemetry = simulator.telemetry();
    checkGate(telemetry.position);
    previousPosition = telemetry.position;
    if (!ended && telemetry.time > 1 && now - started > 1000) {
      const landed = telemetry.onGround && telemetry.highest > 0.3 && !telemetry.armed;
      if (telemetry.crashed || landed || (simulatedMission && telemetry.mission.finished)) finish(telemetry);
    }
    drawHud(telemetry);
    left.draw();
    right.draw();
    const { clientWidth, clientHeight } = canvas.parentElement ?? {};
    if (clientWidth && canvas.dataset.size !== `${clientWidth}x${clientHeight}`) {
      canvas.dataset.size = `${clientWidth}x${clientHeight}`;
      scene.resize(clientWidth, clientHeight);
    }
    scene.draw(telemetry, settings.camera, dt, ground);
  }

  const isTyping = event => event.target.closest?.('input, select, textarea, button');
  function keyDown(event) {
    if (isTyping(event) || event.ctrlKey || event.metaKey) return;
    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) start(false);
      return;
    }
    if (!KEYS[event.code]) return;
    event.preventDefault();
    pressed.add(event.code);
  }
  const keyUp = event => pressed.delete(event.code);
  const letGo = () => pressed.clear();
  addEventListener('keydown', keyDown);
  addEventListener('keyup', keyUp);
  addEventListener('blur', letGo);
  prepare(false);
  frame = requestAnimationFrame(loop);

  const restart = changes => {
    keep(changes);
    prepare(false);
    startButton.textContent = 'Motorları çalıştır';
  };
  const rotorNames = results.resolved.layout.rotors.map((rotor, index) => [String(index), rotor.label]);
  let failing = '0';
  const panel = element(
    'div',
    {},
    element('h2', { textContent: 'Uçuşu dene' }),
    element('p', {
      className: 'drone-lead',
      textContent: 'Boşluk tuşu motorları açar, kapatır. Turuncu halkadan geç.',
    }),
    input,
    element('div', { className: 'drone-actions' }, startButton, missionButton),
    report,
    element(
      'div',
      { className: 'drone-form' },
      selectField({
        label: 'Uçuş şekli',
        value: settings.mode,
        options: MODES,
        onChange: mode => {
          keep({ mode });
          simulator.setMode(mode);
          if (springs()) sticks.left.y = 0;
        },
      }),
      selectField({
        label: 'Kamera',
        value: settings.camera,
        options: CAMERAS,
        onChange: camera => {
          keep({ camera });
          scene.jumpCamera();
        },
      }),
      numberField({
        label: 'Rüzgâr',
        unit: 'm/s',
        value: settings.windSpeed,
        min: 0,
        max: 25,
        onChange: value => restart({ windSpeed: value ?? 0 }),
      }),
      numberField({
        label: 'Esinti',
        unit: 'm/s',
        value: settings.gustIntensity,
        min: 0,
        max: 8,
        step: 0.5,
        onChange: value => restart({ gustIntensity: value ?? 0 }),
      }),
      numberField({
        label: 'Pil',
        unit: '%',
        value: settings.charge,
        min: 10,
        max: 100,
        onChange: value => restart({ charge: value ?? 100 }),
      }),
      selectField({
        label: 'Zaman',
        value: String(settings.pace),
        options: [
          ['1', 'Gerçek hız'],
          ['4', '4 kat hızlı'],
          ['10', '10 kat hızlı'],
        ],
        onChange: pace => keep({ pace: Number(pace) }),
      }),
    ),
    element(
      'div',
      { className: 'drone-form' },
      selectField({
        label: 'Arıza denemesi',
        value: '0',
        options: rotorNames,
        onChange: value => {
          failing = value;
        },
      }),
      button('Bu motoru durdur', () => simulator.failMotor(Number(failing))),
    ),
    note(
      'Benzetim, ölçülmüş motor ve pervane verisiyle hesaplanır ama bu tasarımın gerçek uçuşuyla karşılaştırılmadı. Gerçek süre ve hız farklı çıkabilir.',
      'warning',
    ),
    element(
      'div',
      { className: 'drone-actions' },
      button('Yapmaya başla', () => store.goTo('build'), { className: 'is-primary' }),
    ),
  );

  return {
    panel,
    keepOnRefresh: true,
    stage: element(
      'div',
      { className: 'drone-flight' },
      canvas,
      hud,
      alerts,
      element('div', { className: 'drone-sticks' }, left.pad, right.pad),
    ),
    dispose() {
      alive = false;
      cancelAnimationFrame(frame);
      removeEventListener('keydown', keyDown);
      removeEventListener('keyup', keyUp);
      removeEventListener('blur', letGo);
      scene.dispose();
    },
    simulator: () => simulator,
  };
}
