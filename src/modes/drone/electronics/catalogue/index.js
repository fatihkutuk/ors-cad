import { ESCS } from './escs.js';
import { FLIGHT_CONTROLLERS } from './flight-controllers.js';
import { RECEIVERS } from './receivers.js';
import { TRANSMITTERS } from './transmitters.js';
import { VIDEO_SYSTEMS } from './video.js';
import { GPS_MODULES } from './gps.js';
import { CAPACITORS, CONNECTORS, POWER_MODULES, REGULATORS, WIRES } from './power-parts.js';
import { BUZZERS, CONSUMABLES, LEDS, TOOLS } from './accessories.js';

export const ELECTRONICS_CATALOGUE = {
  escs: ESCS,
  flightControllers: FLIGHT_CONTROLLERS,
  receivers: RECEIVERS,
  transmitters: TRANSMITTERS,
  videoSystems: VIDEO_SYSTEMS,
  gpsModules: GPS_MODULES,
  regulators: REGULATORS,
  powerModules: POWER_MODULES,
  connectors: CONNECTORS,
  wires: WIRES,
  capacitors: CAPACITORS,
  buzzers: BUZZERS,
  leds: LEDS,
  tools: TOOLS,
  consumables: CONSUMABLES,
};

const ALL_PARTS = Object.entries(ELECTRONICS_CATALOGUE)
  .filter(([group]) => group !== 'tools' && group !== 'consumables')
  .flatMap(([, items]) => items);
const PART_BY_ID = new Map(ALL_PARTS.map((part) => [part.id, part]));

/** Returns a catalogue part by id, or null. */
export function findPart(id) {
  return PART_BY_ID.get(id) ?? null;
}

/** Counts per group, handy for the UI and for tests. */
export function catalogueCounts() {
  const counts = {};
  for (const [group, items] of Object.entries(ELECTRONICS_CATALOGUE)) {
    counts[group] = items.length;
  }
  return counts;
}
