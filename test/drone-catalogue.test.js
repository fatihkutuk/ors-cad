import { describe, expect, it } from 'vitest';
import {
  BATTERIES, createBattery, createMotor, createPropeller, figureOfMerit, MATERIALS, MOTORS, PROCESSES, proposeCombinations,
  PROPELLERS, PURPOSES,
} from '../src/modes/drone/engine/index.js';

const CONFIDENCE = ['measured', 'manufacturer', 'typical'];

describe('catalogue', () => {
  it('en az 40 motor, 40 pervane, 40 batarya', () => {
    expect(MOTORS.length).toBeGreaterThanOrEqual(40);
    expect(PROPELLERS.length).toBeGreaterThanOrEqual(40);
    expect(BATTERIES.length).toBeGreaterThanOrEqual(40);
  });

  it('her kaydın kimliği tek, kaynağı ve güven notu var', () => {
    const items = [...MOTORS, ...PROPELLERS, ...BATTERIES, ...MATERIALS, ...PROCESSES];
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    for (const item of items) {
      expect(CONFIDENCE).toContain(item.confidence);
      expect(item.sources.length).toBeGreaterThan(0);
      for (const source of item.sources) expect(source.url).toMatch(/^https:\/\//);
      expect(item.mass).toBeGreaterThanOrEqual(0);
    }
  });

  it('motor değerleri mümkün aralıktadır', () => {
    for (const item of MOTORS) {
      const motor = createMotor(item);
      expect(motor.mass).toBeGreaterThan(0);
      expect(item.maximumPower / item.mass).toBeLessThan(40);
      expect(item.cells[0]).toBeLessThanOrEqual(item.cells[1]);
      expect(item.propellers[0]).toBeLessThan(item.propellers[1]);
    }
  });

  it('pervane verimi fizik sınırını (1) aşmaz', () => {
    for (const item of PROPELLERS) {
      const propeller = createPropeller(item);
      const rpm = (100 / propeller.radius) * (30 / Math.PI);
      const merit = figureOfMerit(propeller, rpm);
      expect(merit).toBeGreaterThan(0.3);
      expect(merit).toBeLessThan(0.86);
    }
  });

  it('batarya özgül enerjisi mümkün aralıktadır', () => {
    for (const item of BATTERIES) {
      const battery = createBattery(item);
      const specific = battery.energy / battery.mass;
      expect(specific).toBeGreaterThan(95);
      expect(specific).toBeLessThan(260);
      expect(battery.resistance).toBeGreaterThan(0);
    }
  });
});

describe('matching', () => {
  it('her amaç için uçabilen, sıralı ve gerekçeli öneri verir', () => {
    for (const purpose of Object.keys(PURPOSES)) {
      const { proposals } = proposeCombinations({ purpose }, 3);
      expect(proposals.length).toBeGreaterThan(0);
      for (const proposal of proposals) {
        expect(proposal.performance.canHover).toBe(true);
        expect(proposal.reasons.length).toBeGreaterThan(0);
        const blocking = proposal.performance.warnings.filter((item) => item.level === 'error');
        expect(blocking.map((item) => `${purpose} ${item.id}`)).toEqual([]);
      }
      const scores = proposals.map((proposal) => proposal.score);
      expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    }
  }, 20000);

  it('aynı istek aynı cevabı verir', () => {
    const wish = { purpose: 'camera', payload: 300, flightTime: 25 };
    expect(proposeCombinations(wish)).toEqual(proposeCombinations(wish));
  });

  it('boyut sınırına uyar, olmayacak istekte açıklama verir', () => {
    const small = proposeCombinations({ purpose: 'freestyle', maximumSize: 260 });
    for (const { design } of small.proposals) {
      const propeller = PROPELLERS.find((item) => item.id === design.propeller);
      expect(design.layout.wheelbase + propeller.diameter).toBeLessThanOrEqual(265);
    }
    const none = proposeCombinations({ purpose: 'lifting', maximumSize: 100 });
    expect(none.proposals).toEqual([]);
    expect(none.advice[0]).toContain('bulunamadı');
  });
});
