// The drone as a list of simple solids in millimetres. The 3D view draws this list and the CAD export
// builds real parts from it, so the user always gets exactly what is on the screen.
// Axes: x forward, y left, z up. z = 0 is the middle of the arms. position is the centre of the solid.

const DEG = 180 / Math.PI;
const SCREW_FOR_PLATE = 3.2;

const COLORS = {
  metal: '#8d959e',
  motor: '#3a4149',
  bell: '#c8501e',
  board: '#1f5b3a',
  esc: '#24405e',
  battery: '#3b3f8f',
  label: '#e8c33f',
  camera: '#22262b',
  lens: '#0a0c0f',
  gps: '#dcdfe3',
  payload: '#8b7355',
  foot: '#5b636c',
};

const FRAME_COLORS = {
  'carbon-plate': '#30353b',
  'carbon-tube': '#262a2f',
  pla: '#d9772b',
  petg: '#3f7fa8',
  asa: '#59636e',
  abs: '#59636e',
  pc: '#5a6a5c',
  'pa-cf': '#383c40',
  pa12: '#c9ccd0',
  'pa6-gf30': '#4c5157',
};

/** Bolt circle and screw of a motor, from its outer diameter. The usual pattern; the real one is on the motor page. */
export function motorMount(outerDiameter) {
  if (outerDiameter < 17) return { circle: 6.6, screw: 1.4, holes: 3, shaft: 3 };
  if (outerDiameter < 21) return { circle: 9, screw: 2.2, holes: 4, shaft: 4 };
  if (outerDiameter < 26.5) return { circle: 12, screw: 2.2, holes: 4, shaft: 5 };
  if (outerDiameter < 34) return { circle: 16, screw: 3.2, holes: 4, shaft: 6 };
  if (outerDiameter < 48) return { circle: 19, screw: 3.2, holes: 4, shaft: 8 };
  return { circle: 25, screw: 3.2, holes: 4, shaft: 10 };
}

function rounded(value) {
  return Math.round(value * 100) / 100;
}

function roundPart(part) {
  const next = { ...part, position: part.position.map(rounded) };
  if (part.size) next.size = part.size.map(rounded);
  if (part.radius) next.radius = rounded(part.radius);
  if (part.height) next.height = rounded(part.height);
  if (part.turn) next.turn = rounded(part.turn);
  return next;
}

/**
 * resolved: the result of resolveDesign of the flight engine.
 * Returns [{ id, group, name, shape, position, turn?, size? | radius/height/inner?, color, make, hole? }].
 * make: the user produces it. hole: it is cut out of the solid named in `of`.
 */
export function buildAirframe(resolved, design = {}) {
  const parts = [];
  const add = part => parts.push(roundPart({ turn: 0, make: false, ...part }));
  const { frame, layout, propeller } = resolved;
  const frameColor = FRAME_COLORS[frame.material.id] ?? '#59636e';
  const mm = metres => metres * 1000;

  const isTube = frame.armProfile === 'tube';
  const armWidth = mm(frame.armWidth);
  const armHeight = isTube ? armWidth : mm(frame.armThickness);
  const plate = mm(frame.plateThickness);
  const bodyLength = mm(frame.bodyLength);
  const bodyWidth = mm(frame.bodyWidth);
  const motorDiameter = mm(resolved.motorDiameter);
  const motorHeight = mm(resolved.motorHeight);
  const mount = motorMount(motorDiameter);
  const deck = armHeight / 2;
  const small = bodyWidth < 60;
  const board = small ? Math.min(30, bodyWidth * 0.8) : 38;
  const standoff = small && bodyWidth < 42 ? 12 : 22;
  const topPlate = deck + plate + standoff;

  // Body
  const plateSolid = {
    group: 'frame',
    shape: 'box',
    make: true,
    color: frameColor,
    corner: Math.min(8, bodyWidth / 5),
  };
  add({
    ...plateSolid,
    id: 'bottom-plate',
    name: 'Alt plaka',
    size: [bodyLength, bodyWidth, plate],
    position: [0, 0, -deck - plate / 2],
  });
  add({
    ...plateSolid,
    id: 'middle-plate',
    name: 'Orta plaka',
    size: [bodyLength, bodyWidth, plate],
    position: [0, 0, deck + plate / 2],
  });
  add({
    ...plateSolid,
    id: 'top-plate',
    name: 'Üst plaka',
    size: [bodyLength, bodyWidth, plate],
    position: [0, 0, topPlate + plate / 2],
  });
  const postX = bodyLength / 2 - 6;
  const postY = bodyWidth / 2 - 6;
  for (const [index, [x, y]] of [
    [postX, postY],
    [-postX, postY],
    [-postX, -postY],
    [postX, -postY],
  ].entries()) {
    add({
      id: `post-${index}`,
      group: 'frame',
      name: 'Ara direk',
      shape: 'cylinder',
      radius: 2.5,
      height: standoff,
      position: [x, y, deck + plate + standoff / 2],
      color: COLORS.metal,
    });
    for (const id of ['bottom-plate', 'middle-plate', 'top-plate']) {
      const target = parts.find(part => part.id === id);
      add({
        id: `hole-${id}-${index}`,
        of: id,
        hole: true,
        group: 'frame',
        name: 'Vida deliği',
        shape: 'cylinder',
        radius: SCREW_FOR_PLATE / 2,
        height: plate + 2,
        position: [x, y, target.position[2]],
        make: true,
        color: COLORS.metal,
      });
    }
  }

  // Arms, motors and propellers
  const seen = new Set();
  for (const rotor of layout.rotors) {
    const [x, y] = rotor.position.map(mm);
    const angle = Math.atan2(y, x);
    const reach = Math.hypot(x, y);
    const lower = rotor.coaxial === 'lower';
    if (!seen.has(rotor.arm)) {
      seen.add(rotor.arm);
      addArm(rotor, { x, y, angle, reach });
    }
    const side = lower ? -1 : 1;
    const base = deck + (isTube ? 3 : 0);
    const motor = { group: 'motor', shape: 'cylinder', rotor: rotor.index };
    add({
      ...motor,
      id: `stator-${rotor.index}`,
      name: 'Motor',
      radius: motorDiameter * 0.36,
      height: motorHeight * 0.25,
      position: [x, y, side * (base + motorHeight * 0.125)],
      color: COLORS.motor,
    });
    add({
      ...motor,
      id: `bell-${rotor.index}`,
      name: 'Motor',
      radius: motorDiameter / 2,
      height: motorHeight * 0.72,
      spins: true,
      position: [x, y, side * (base + motorHeight * 0.62)],
      color: COLORS.bell,
    });
    add({
      id: `propeller-${rotor.index}`,
      group: 'propeller',
      name: 'Pervane',
      shape: 'propeller',
      rotor: rotor.index,
      spin: rotor.spin,
      label: rotor.label,
      radius: mm(propeller.radius),
      blades: propeller.blades,
      flipped: lower,
      height: 1,
      position: [x, y, side * (base + motorHeight + 3)],
      color: '#5b6b7d',
    });
  }

  function addArm(rotor, { x, y, angle, reach }) {
    const id = `arm-${rotor.arm}`;
    // The arm starts under the plates and ends at the middle of the motor
    const inner = Math.min(reach * 0.35, Math.max(4, Math.min(bodyLength, bodyWidth) / 2 - 16));
    const middle = (inner + reach) / 2;
    const length = reach - inner;
    const pad = motorDiameter / 2 + 2;
    const direction = [Math.cos(angle), Math.sin(angle)];
    add({
      id,
      group: 'frame',
      name: 'Kol',
      make: true,
      color: frameColor,
      turn: angle * DEG,
      shape: isTube ? 'tube' : 'box',
      wall: mm(frame.armWall),
      size: [length, armWidth, armHeight],
      position: [direction[0] * middle, direction[1] * middle, 0],
    });
    add({
      id: `pad-${rotor.arm}`,
      group: 'frame',
      joins: id,
      name: isTube ? 'Motor yuvası' : 'Kol ucu',
      make: true,
      color: frameColor,
      shape: 'cylinder',
      radius: pad,
      height: isTube ? 3 : armHeight,
      position: [x, y, isTube ? deck + 1.5 : 0],
    });
    const depth = armHeight + 8;
    add({
      id: `shaft-hole-${rotor.arm}`,
      of: id,
      hole: true,
      group: 'frame',
      name: 'Mil boşluğu',
      make: true,
      color: COLORS.metal,
      shape: 'cylinder',
      radius: mount.shaft / 2 + 1,
      height: depth,
      position: [x, y, 1],
    });
    for (let index = 0; index < mount.holes; index += 1) {
      const around = angle + (Math.PI * 2 * index) / mount.holes + Math.PI / 4;
      add({
        id: `motor-hole-${rotor.arm}-${index}`,
        of: id,
        hole: true,
        group: 'frame',
        name: 'Motor vidası',
        make: true,
        color: COLORS.metal,
        shape: 'cylinder',
        radius: mount.screw / 2,
        height: depth,
        position: [x + (Math.cos(around) * mount.circle) / 2, y + (Math.sin(around) * mount.circle) / 2, 1],
      });
    }
  }

  // Electronics between the plates
  const floor = deck + plate;
  add({
    id: 'esc',
    group: 'electronics',
    name: 'ESC',
    shape: 'box',
    size: [board, board, 5],
    position: [0, 0, floor + 4],
    color: COLORS.esc,
    corner: 2,
  });
  add({
    id: 'flight-controller',
    group: 'electronics',
    name: 'Uçuş kartı',
    shape: 'box',
    size: [board, board, 4],
    position: [0, 0, floor + Math.min(standoff - 4, 14)],
    color: COLORS.board,
    corner: 2,
  });
  const rear = -bodyLength / 2;
  add({
    id: 'receiver',
    group: 'electronics',
    name: 'Alıcı',
    shape: 'box',
    size: [12, 16, 4],
    position: [rear + 10, 0, floor + 3],
    color: COLORS.board,
    corner: 1,
  });

  if (resolved.items.video) {
    const side = small ? 14 : 20;
    const front = bodyLength / 2;
    add({
      id: 'camera',
      group: 'electronics',
      name: 'Kamera',
      shape: 'box',
      size: [side, side, side],
      position: [front - side * 0.2, 0, floor + standoff / 2],
      color: COLORS.camera,
      corner: 2,
    });
    add({
      id: 'lens',
      group: 'electronics',
      name: 'Kamera',
      shape: 'cylinder',
      lying: true,
      radius: side * 0.34,
      height: side * 0.5,
      position: [front + side * 0.45, 0, floor + standoff / 2],
      color: COLORS.lens,
    });
    add({
      id: 'antenna',
      group: 'electronics',
      name: 'Anten',
      shape: 'cylinder',
      radius: 1.4,
      height: 46,
      position: [rear - 3, 0, topPlate + 16],
      color: COLORS.camera,
    });
    add({
      id: 'antenna-head',
      group: 'electronics',
      name: 'Anten',
      shape: 'cylinder',
      radius: 7,
      height: 12,
      position: [rear - 3, 0, topPlate + 42],
      color: COLORS.camera,
    });
  }

  // Battery and GPS on top
  const pack = mm(frame.packHeight);
  const deckTop = topPlate + plate;
  const packBody = resolved.bodies.find(body => body.name === 'Pil');
  const [packX, packY] = design.batteryPosition ? packBody.position.map(mm) : [0, 0];
  const packLength = pack * 2;
  add({
    id: 'battery',
    group: 'battery',
    name: 'Pil',
    shape: 'box',
    size: [packLength, pack, pack],
    position: [packX, packY, deckTop + pack / 2],
    color: COLORS.battery,
    corner: Math.min(4, pack / 6),
  });
  add({
    id: 'battery-label',
    group: 'battery',
    name: 'Pil',
    shape: 'box',
    size: [packLength * 0.55, pack * 1.01, pack * 0.4],
    position: [packX, packY, deckTop + pack / 2],
    color: COLORS.label,
  });
  if (resolved.items.gps) {
    const height = pack + 24;
    const x = Math.min(rear + 6, packX - packLength / 2 - 14);
    add({
      id: 'gps-mast',
      group: 'electronics',
      name: 'GPS direği',
      shape: 'cylinder',
      radius: 2.5,
      height,
      position: [x, 0, deckTop + height / 2 - plate],
      color: COLORS.metal,
    });
    add({
      id: 'gps',
      group: 'electronics',
      name: 'GPS',
      shape: 'cylinder',
      radius: 15,
      height: 9,
      position: [x, 0, deckTop + height],
      color: COLORS.gps,
    });
    if (x < rear) {
      add({
        id: 'gps-arm',
        group: 'frame',
        name: 'GPS tutucu',
        shape: 'box',
        make: true,
        size: [rear - x + 10, 10, 3],
        position: [(rear + x) / 2, 0, deckTop - plate + 1.5],
        color: frameColor,
      });
    }
  }

  const cargo = (design.payload ?? []).filter(item => !/kamera/i.test(item.name ?? ''));
  const bottom = -deck - plate;
  cargo.forEach((item, index) => {
    const side = Math.cbrt(item.mass) * 10;
    const position = item.position ?? [0, 0, 0];
    add({
      id: `payload-${index}`,
      group: 'payload',
      name: item.name ?? 'Yük',
      shape: 'box',
      size: [side, side, side],
      corner: 2,
      position: [position[0], position[1], bottom - side / 2 - 2],
      color: COLORS.payload,
    });
  });
  addFeet(cargo.length ? Math.max(...cargo.map(item => Math.cbrt(item.mass) * 10)) : 0);

  function addFeet(cargoHeight) {
    const lowerRotors = layout.rotors.some(rotor => rotor.coaxial === 'lower');
    const height = Math.max(lowerRotors ? motorHeight + 26 : 12, cargoHeight + 12, mm(layout.armRadius) * 0.12);
    const seenArms = new Set();
    for (const rotor of layout.rotors) {
      if (seenArms.has(rotor.arm)) continue;
      seenArms.add(rotor.arm);
      const [x, y] = rotor.position.map(value => mm(value) * 0.6);
      add({
        id: `foot-${rotor.arm}`,
        group: 'frame',
        name: 'Ayak',
        make: true,
        shape: 'cylinder',
        radius: Math.max(3, armWidth * 0.3),
        height,
        position: [x, y, -deck - height / 2],
        color: COLORS.foot,
      });
    }
  }
  return parts;
}

/** Lowest point of the drone, in mm. */
export function lowestPoint(parts) {
  return Math.min(
    ...parts.filter(part => !part.hole).map(part => part.position[2] - (part.size?.[2] ?? part.height ?? 0) / 2),
  );
}
