import { describe, expect, it } from 'vitest';
import {
  catalogueCounts,
  chooseMotorProtocol,
  ELECTRONICS_CATALOGUE,
  findPart,
} from '../src/modes/drone/electronics/index.js';

const all = Object.values(ELECTRONICS_CATALOGUE).flat();
const real = all.filter(item => item.sources);

describe('drone electronics catalogue', () => {
  it('has enough parts of every kind', () => {
    const counts = catalogueCounts();
    expect(counts.escs).toBeGreaterThanOrEqual(25);
    expect(counts.flightControllers).toBeGreaterThanOrEqual(25);
    expect(counts.receivers).toBeGreaterThanOrEqual(12);
    expect(counts.videoSystems).toBeGreaterThanOrEqual(10);
    expect(counts.gpsModules).toBeGreaterThanOrEqual(8);
  });

  it('gives every part its own id', () => {
    const ids = all.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of real) {
      expect(findPart(item.id)).toBe(item);
    }
  });

  it('states mass, confidence and sources', () => {
    for (const item of real) {
      expect(item.name, item.id).toBeTruthy();
      expect(['measured', 'manufacturer', 'typical'], item.id).toContain(item.confidence);
      if (item.mass === null) {
        // Only a part that never flies may have an unknown mass, and it has to say so.
        expect(item.kind, item.id).toBe('transmitter');
        expect(item.sourceNote, item.id).toMatch(/mass/);
      } else {
        expect(item.mass, item.id).toBeGreaterThan(0);
      }
      if (item.confidence !== 'typical') {
        expect(item.sources.length, item.id).toBeGreaterThan(0);
      }
      for (const source of item.sources) {
        expect(source.title, item.id).toBeTruthy();
        expect(source.url, item.id).toMatch(/^https?:\/\/\S+$/);
      }
    }
  });

  it('keeps electrical limits in order', () => {
    for (const esc of ELECTRONICS_CATALOGUE.escs) {
      expect(esc.maxCells, esc.id).toBeGreaterThanOrEqual(esc.minCells ?? 1);
      expect(esc.burstCurrent ?? esc.continuousCurrent, esc.id).toBeGreaterThanOrEqual(esc.continuousCurrent);
      expect(chooseMotorProtocol(esc, null), esc.id).toMatch(/^(DShot|OneShot|PWM)/);
      if (esc.firmware !== 'proprietary') {
        expect(chooseMotorProtocol(esc, null), esc.id).toMatch(/^DShot/);
      }
    }
    for (const board of ELECTRONICS_CATALOGUE.flightControllers) {
      const ids = board.uarts.map(uart => uart.id);
      expect(new Set(ids).size, board.id).toBe(ids.length);
      expect(board.motorOutputs, board.id).toBeGreaterThanOrEqual(4);
      const pins = board.motorPins ?? [];
      expect(new Set(pins).size, board.id).toBe(pins.length);
    }
    const wires = ELECTRONICS_CATALOGUE.wires;
    for (let index = 1; index < wires.length; index += 1) {
      expect(wires[index].gauge).toBeGreaterThan(wires[index - 1].gauge);
      expect(wires[index].continuousCurrent).toBeLessThan(wires[index - 1].continuousCurrent);
    }
  });
});
