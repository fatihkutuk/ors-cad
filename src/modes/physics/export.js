// Writes a recorded run as a moving 3D model and as a table. No DOM.

import { glb } from '../../io/glb.js';
import { readings, tableTurn } from './recording.js';
import { add, multiply, rotate, subtract } from './vector.js';

const RATE = 60; // poses for each second of the model
const TABLE_RATE = 60;

const samples = (recording, rate) => {
  const count = Math.max(1, Math.round(recording.duration * rate));
  return Array.from({ length: count + 1 }, (_, index) => Math.min(recording.duration, index / rate));
};

/** The place of a body in the room, where down is -z, even when the table leans. pivot: the point the table leans around. */
export function roomPose({ place, turn }, lean, pivot) {
  const table = tableTurn(lean);
  return { place: add(rotate(table, subtract(place, pivot)), pivot), turn: multiply(table, turn) };
}

/**
 * parts: of cad-reader.js. bodies: of the scene. direction: of the slope in degrees, pivot: see roomPose.
 * Returns the bytes of a .glb with one node and one movement for each part.
 */
export function movementModel({ name, parts, bodies, recording, direction, pivot }) {
  const times = samples(recording, RATE);
  const poses = body =>
    times.map(time => roomPose(recording.at(time, body.id), { tilt: recording.tiltAt(time), direction }, pivot));
  const nodes = [];
  const meshes = [];
  const tracks = [];
  bodies.forEach((body, index) => {
    const part = parts.find(item => item.id === body.id);
    const positions = Float32Array.from(part.positions, (value, place) => value - body.centre[place % 3]);
    meshes.push({ name: part.name, color: part.color, positions, indices: part.indices });
    const path = poses(body);
    nodes.push({ name: part.name, position: path[0].place, rotation: path[0].turn, mesh: index });
    const still = path.every(
      ({ place, turn }) =>
        place.every((value, axis) => Math.abs(value - path[0].place[axis]) < 0.001) &&
        turn.every((value, axis) => Math.abs(value - path[0].turn[axis]) < 1e-5),
    );
    if (still) return;
    // The shorter way between two turns, or the part would spin back once
    for (let step = 1; step < path.length; step += 1)
      if (path[step].turn.reduce((sum, value, axis) => sum + value * path[step - 1].turn[axis], 0) < 0)
        path[step].turn = path[step].turn.map(value => -value);
    tracks.push({ node: index, path: 'translation', times, values: path.map(pose => pose.place) });
    tracks.push({ node: index, path: 'rotation', times, values: path.map(pose => pose.turn) });
  });
  return glb({ nodes, meshes, animations: [{ name, tracks }] });
}

const COLUMNS = [
  'Zaman (s)',
  'Parça',
  'X (mm)',
  'Y (mm)',
  'Z (mm)',
  'Yükseklik (mm)',
  'Hız (m/s)',
  'Dönme (tur/dk)',
  'Hareket enerjisi (mJ)',
  'Yükseklik enerjisi (mJ)',
];

/** Semicolons, decimal commas and a byte order mark, so that a Turkish Excel opens it in columns. */
export function movementTable({ parts, bodies, recording, environment }) {
  const digits = (value, count) => (value.toFixed(count) * 1).toFixed(count).replace('.', ',');
  const text = value => {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value; // would run as a formula
    return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const lines = [COLUMNS.join(';')];
  for (const time of samples(recording, TABLE_RATE)) {
    for (const body of bodies) {
      if (body.fixed) continue;
      const state = recording.at(time, body.id);
      const lean = { tilt: recording.tiltAt(time), direction: environment.direction };
      const { place } = roomPose(state, lean, environment.base);
      const { speed, spin, height, kinetic, potential } = readings(state, body, { ...environment, ...lean });
      lines.push(
        [
          digits(time, 4),
          text(parts.find(part => part.id === body.id).name),
          ...place.map(value => digits(value, 3)),
          digits(height, 3),
          digits(speed, 4),
          digits(spin, 2),
          digits(kinetic, 4),
          digits(potential, 4),
        ].join(';'),
      );
    }
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
