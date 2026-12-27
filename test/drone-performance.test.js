import { describe, expect, it } from 'vitest';
import {
  analysePerformance,
  createDefaultDesign,
  createLayout,
  hoverThrustNeeded,
  propellerClearance,
  resolveDesign,
  resolveMaterial,
  solvePowertrain,
  trimLevelFlight,
  wheelbaseForPropeller,
  LAYOUT_TYPES,
} from '../src/modes/drone/engine/index.js';
import { analyseArm } from '../src/modes/drone/engine/structure.js';
import { combineBodies } from '../src/modes/drone/engine/massProperties.js';
import { READY_DRONES, resolveReadyDrone } from './drone-data/drones.js';
import { rootMeanSquare } from './drone-data/statistics.js';

const RESULTS = READY_DRONES.map(row => {
  const design = resolveReadyDrone(row);
  const performance = analysePerformance(design);
  const { hover, bestEndurance } = performance;
  return {
    name: row[0],
    published: row[7],
    design,
    performance,
    minutes: (hover.minutesToEmpty * hover.power) / bestEndurance.power,
  };
});

describe('flight time against ready made drones', () => {
  it('6 dron (motor ve pervane sınıf değeri): en uzun uçuş süresi hatası %20 (etkin değer), en çok %40', () => {
    const errors = RESULTS.map(item => item.minutes / item.published - 1);
    expect(rootMeanSquare(errors)).toBeLessThan(0.215);
    expect(Math.max(...errors.map(Math.abs))).toBeLessThan(0.42);
  });

  it('Phantom 3: 23 dakika yazılı, hesap 23,3 dakika', () => {
    const phantom = RESULTS.find(item => item.name === 'Phantom 3');
    expect(Math.abs(phantom.minutes / 23 - 1)).toBeLessThan(0.05);
  });

  it('en uzun uçuş gücü / havada durma gücü: yayında 0,914 ± 0,032, hesap ortalaması 0,96', () => {
    const ratios = RESULTS.map(({ performance }) => performance.bestEndurance.power / performance.hover.power);
    const mean = ratios.reduce((sum, value) => sum + value, 0) / ratios.length;
    expect(Math.abs(mean - 0.914)).toBeLessThan(0.06);
  });
});

describe('drag against flight tests', () => {
  it('5 inç 3 kanat, 3-6 m/s: sürükleme eğimi Hattenberger ve ark. bağıntısından en çok %15 sapar', () => {
    const design = resolveDesign({ ...createDefaultDesign(), propeller: 'class-5.1x4.1x3' });
    const measured = 0.105 + 0.087 * design.mass;
    for (const speed of [3, 4.5, 6]) {
      const { tilt } = trimLevelFlight(design, speed);
      const slope = (design.mass * 9.80665 * Math.tan((tilt * Math.PI) / 180)) / speed;
      expect(Math.abs(slope / measured - 1)).toBeLessThan(0.15);
    }
  });
});

describe('performance is consistent', () => {
  const design = resolveDesign(createDefaultDesign());
  const performance = analysePerformance(design);

  it('havada dururken itki ağırlığı karşılar ve güç toplamı tutar', () => {
    const thrust = hoverThrustNeeded(design);
    expect(thrust * (1 - design.download)).toBeCloseTo(design.mass * 9.80665, 9);
    const state = solvePowertrain(design, thrust);
    expect(state.busVoltage * state.batteryCurrent).toBeCloseTo(state.power, 6);
    expect(state.power).toBeGreaterThan(4 * state.shaftPower);
  });

  it('sıfır hızda düz uçuş gücü havada durma gücüne eşittir', () => {
    const still = trimLevelFlight(design, 0);
    const hover = solvePowertrain(design, hoverThrustNeeded(design), { stateOfCharge: 0.55 });
    expect(still.power / hover.power).toBeCloseTo(1, 3);
  });

  it('ağırlık artınca süre ve itki payı düşer, yük payı azalır', () => {
    const heavy = createDefaultDesign();
    heavy.payload.push({ name: 'Yük', mass: 300, position: [0, 0, 0] });
    const loaded = analysePerformance(resolveDesign(heavy));
    expect(loaded.hover.minutes).toBeLessThan(performance.hover.minutes);
    expect(loaded.thrustToWeight).toBeLessThan(performance.thrustToWeight);
    expect(performance.payloadMargin - loaded.payloadMargin).toBeCloseTo(0.3, 2);
  });

  it('yüksekte itki azalır', () => {
    const high = createDefaultDesign();
    high.environment.altitude = 3000;
    high.environment.temperature = -5;
    expect(analysePerformance(resolveDesign(high)).thrustToWeight).toBeLessThan(performance.thrustToWeight);
  });

  it('kalkamayan dron açıkça söylenir', () => {
    const lead = createDefaultDesign();
    lead.payload = [{ name: 'Kurşun', mass: 20000, position: [0, 0, 0] }];
    const result = analysePerformance(resolveDesign(lead));
    expect(result.canHover).toBe(false);
    expect(result.warnings.some(item => item.id === 'cannot-hover')).toBe(true);
  });

  it('çarpışan pervane, yanlış pil ve kaçık ağırlık hata verir', () => {
    const wrong = createDefaultDesign();
    wrong.layout.wheelbase = 150;
    wrong.battery = 'class-lipo-12s-5000';
    wrong.payload = [{ name: 'Yük', mass: 900, position: [120, 0, 0] }];
    const ids = analysePerformance(resolveDesign(wrong))
      .warnings.filter(item => item.level === 'error')
      .map(item => item.id);
    expect(ids).toEqual(expect.arrayContaining(['propellers-collide', 'voltage-high', 'balance']));
  });

  it('bilinmeyen parça Türkçe hata verir', () => {
    expect(() => resolveDesign({ ...createDefaultDesign(), motor: 'yok' })).toThrow('Motor bulunamadı');
  });

  it('elektronik kataloğundan gelen ESC kütlesi ve akımı kullanılır', () => {
    const esc = { id: 'x', kind: 'esc', name: '4in1 60A', mass: 15, continuousCurrent: 60, channels: 4 };
    const custom = resolveDesign({ ...createDefaultDesign(), esc: 'x' }, { catalogue: [esc] });
    expect(custom.esc.continuousCurrent).toBe(60);
    expect(custom.bodies.find(body => body.name === 'ESC').mass).toBeCloseTo(0.015, 9);
  });
});

describe('mass and structure against exact formulas', () => {
  it('ağırlık merkezi ve eylemsizlik iki nokta kütlede tamdır', () => {
    const result = combineBodies([
      { name: 'a', mass: 1, position: [1, 0, 0] },
      { name: 'b', mass: 3, position: [-1, 0, 0] },
    ]);
    expect(result.centreOfGravity[0]).toBeCloseTo(-0.5, 12);
    expect(result.inertia[2][2]).toBeCloseTo(3, 12);
    expect(result.inertia[0][0]).toBeCloseTo(0, 12);
  });

  it('eğik çubuğun eylemsizliği mL²/12 değerini korur', () => {
    const rod = combineBodies([{ name: 'kol', mass: 2, from: [0, 0, 0], to: [3, 4, 0] }]);
    expect(rod.inertia[2][2]).toBeCloseTo((2 * 25) / 12, 12);
    expect(rod.inertia[0][1]).toBeCloseTo(-(2 * 12) / 12, 12);
  });

  it('ucu ağır kolun ilk titreşimi ankastre kiriş formülüne uyar', () => {
    const material = { ...resolveMaterial('carbon-plate'), bendingModulus: 70e9 };
    const frame = { material, armProfile: 'rectangle', armWidth: 0.02, armThickness: 0.004, infill: 1 };
    const arm = analyseArm({
      frame,
      armLength: 0.2,
      tipMass: 10,
      thrust: 200,
      hoverRpm: 6000,
      maximumRpm: 12000,
      blades: 2,
    });
    const stiffness = (3 * 70e9 * ((0.02 * 0.004 ** 3) / 12)) / 0.2 ** 3;
    expect(arm.verticalFrequency).toBeCloseTo(Math.sqrt(stiffness / 10) / (2 * Math.PI), 2);
    expect(arm.deflection).toBeCloseTo((200 - 98.0665) / stiffness, 8);
  });

  it('katmanı kola dik basılan kol daha zayıftır', () => {
    const flat = resolveMaterial('pla', 'fdm', 'flat');
    const upright = resolveMaterial('pla', 'fdm', 'upright');
    expect(upright.bendingStrength).toBeLessThan(0.5 * flat.bendingStrength);
  });
});

describe('layouts', () => {
  it('her düzende rotorlar simetrik, dönüşler dengeli ve önerilen gövde pervaneye yeter', () => {
    for (const type of LAYOUT_TYPES) {
      const layout = createLayout({ type, wheelbase: wheelbaseForPropeller(type, 254) });
      expect(propellerClearance(layout, 0.254)).toBeGreaterThan(0.015);
      const sum = layout.rotors.reduce((total, rotor) => total + rotor.spin, 0);
      expect(Math.abs(sum)).toBe(type === 'tri' ? 1 : 0);
      const middle = layout.rotors.reduce((total, rotor) => total + rotor.position[0], 0);
      expect(middle).toBeCloseTo(0, 9);
    }
  });
});
