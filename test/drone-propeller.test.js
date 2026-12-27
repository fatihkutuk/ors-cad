import { describe, expect, it } from 'vitest';
import {
  analyseBlade,
  atmosphereAt,
  createPropeller,
  designPropeller,
  PROPELLERS,
  resolveDesign,
  createDefaultDesign,
  rotorForces,
  rpmForThrust,
  STANDARD_AIR,
  staticCoefficients,
} from '../src/modes/drone/engine/index.js';
import { FORWARD_RUNS, GEOMETRY_RUNS, LOW_SPEED_POINTS } from './drone-data/uiuc.js';
import { rootMeanSquare } from './drone-data/statistics.js';

const air = STANDARD_AIR;
const byId = id => createPropeller(PROPELLERS.find(item => item.id === id));

function coefficients(propeller, rpm, speed = 0) {
  const n = rpm / 60;
  const forces = rotorForces(propeller, { rpm, air, axialSpeed: speed });
  return {
    ct: forces.thrust / (air.density * n ** 2 * propeller.diameter ** 4),
    cp: forces.power / (air.density * n ** 3 * propeller.diameter ** 5),
  };
}

describe('atmosphere', () => {
  it('ISA tablosu: 0 m 1,225 kg/m³, 2000 m 1,007 kg/m³ (hata < %0,1)', () => {
    expect(atmosphereAt(0).density).toBeCloseTo(1.225, 3);
    expect(atmosphereAt(2000).density).toBeCloseTo(1.0066, 3);
    expect(atmosphereAt(0).soundSpeed).toBeCloseTo(340.29, 1);
    expect(atmosphereAt(5000).pressure / 54048).toBeCloseTo(1, 3);
  });

  it('sıcak hava daha incedir', () => {
    expect(atmosphereAt(0, 35).density).toBeLessThan(atmosphereAt(0, 5).density);
  });
});

describe('blade element theory against UIUC tests', () => {
  const thrustErrors = [];
  const powerErrors = [];
  for (const run of GEOMETRY_RUNS) {
    const geometry = {
      diameter: run.inches * 0.0254,
      blades: run.blades,
      stations: run.stations,
      section: { camber: 0.05, thickness: 0.1 },
    };
    const result = analyseBlade(geometry, { rpm: run.rpm, air });
    thrustErrors.push(result.thrustCoefficient / run.ct - 1);
    powerErrors.push(result.powerCoefficient / run.cp - 1);
  }

  it('16 pervane, durağan itki katsayısı: gerçek hata %17 (etkin değer), en çok %40', () => {
    expect(rootMeanSquare(thrustErrors)).toBeLessThan(0.18);
    expect(Math.max(...thrustErrors.map(Math.abs))).toBeLessThan(0.41);
  });

  it('16 pervane, durağan güç katsayısı: gerçek hata %19 (etkin değer), en çok %37', () => {
    expect(rootMeanSquare(powerErrors)).toBeLessThan(0.2);
    expect(Math.max(...powerErrors.map(Math.abs))).toBeLessThan(0.38);
  });
});

describe('catalogue propellers against UIUC tests', () => {
  it('kataloğun kullanmadığı 12 düşük devir noktası: itki hatası %5,8, güç hatası %10,6', () => {
    const thrust = [];
    const power = [];
    for (const [id, rpm, ct, cp] of LOW_SPEED_POINTS) {
      const result = staticCoefficients(byId(id), rpm, air);
      thrust.push(result.thrustCoefficient / ct - 1);
      power.push(result.powerCoefficient / cp - 1);
    }
    expect(rootMeanSquare(thrust)).toBeLessThan(0.062);
    expect(rootMeanSquare(power)).toBeLessThan(0.112);
  });

  it('9 pervane, 39 rüzgâr tüneli noktası: itki hatası %3,3, güç hatası %4,0 (duran değere oranla)', () => {
    const thrust = [];
    const power = [];
    for (const [id, rpm, points] of FORWARD_RUNS) {
      const propeller = byId(id);
      const still = coefficients(propeller, rpm);
      for (const [advance, ct, cp] of points) {
        const result = coefficients(propeller, rpm, (advance * rpm * propeller.diameter) / 60);
        thrust.push((result.ct - ct) / still.ct);
        power.push((result.cp - cp) / still.cp);
      }
    }
    expect(thrust).toHaveLength(39);
    expect(rootMeanSquare(thrust)).toBeLessThan(0.036);
    expect(rootMeanSquare(power)).toBeLessThan(0.043);
  });
});

describe('rotor model behaviour', () => {
  const propeller = byId('apc-e-10x5');

  it('durağan halde ölçülen katsayıyı verir (fark < %0,5)', () => {
    const wanted = staticCoefficients(propeller, 6000, air);
    const result = coefficients(propeller, 6000);
    expect(Math.abs(result.ct / wanted.thrustCoefficient - 1)).toBeLessThan(0.005);
    expect(Math.abs(result.cp / wanted.powerCoefficient - 1)).toBeLessThan(0.005);
  });

  it('tırmanırken itki düşer, alçalırken artar, sıfır itki j0 noktasındadır', () => {
    const still = rotorForces(propeller, { rpm: 6000, air }).thrust;
    expect(rotorForces(propeller, { rpm: 6000, air, axialSpeed: 4 }).thrust).toBeLessThan(still);
    expect(rotorForces(propeller, { rpm: 6000, air, axialSpeed: -3 }).thrust).toBeGreaterThan(still);
    const speed = (propeller.aero.j0 * 6000 * propeller.diameter) / 60;
    expect(Math.abs(rotorForces(propeller, { rpm: 6000, air, axialSpeed: speed }).thrust)).toBeLessThan(0.03 * still);
  });

  it('yandan esen rüzgârda aynı itki için daha az güç gerekir', () => {
    const power = edgeSpeed => {
      const rpm = rpmForThrust(propeller, 4, { air, edgeSpeed });
      return rotorForces(propeller, { rpm, air, edgeSpeed }).power;
    };
    expect(power(6)).toBeLessThan(power(0));
  });

  it('istenen itkinin devrini bulur, olmayacak itkide null döner', () => {
    const rpm = rpmForThrust(propeller, 5, { air });
    expect(rotorForces(propeller, { rpm, air }).thrust).toBeCloseTo(5, 4);
    expect(rpmForThrust(propeller, 5000, { air })).toBeNull();
  });

  it('hiçbir devir ve hızda bozuk sayı üretmez', () => {
    for (const rpm of [0, 1, 50, 3000, 12000]) {
      for (const axialSpeed of [-20, -5, 0, 5, 40]) {
        for (const edgeSpeed of [0, 3, 40]) {
          const forces = rotorForces(propeller, { rpm, air, axialSpeed, edgeSpeed });
          expect(Object.values(forces).every(Number.isFinite)).toBe(true);
        }
      }
    }
  });
});

describe('propeller design', () => {
  const wish = { diameter: 254, thrust: 5, rpm: 5500, blades: 2, material: 'pc' };
  const result = designPropeller(wish);

  it('istenen itkiyi verir ve verimi UIUC 10 inç pervanelerinin aralığındadır (0,6-0,75)', () => {
    expect(result.thrust).toBeCloseTo(5, 3);
    expect(result.figureOfMerit).toBeGreaterThan(0.6);
    expect(result.figureOfMerit).toBeLessThan(0.75);
  });

  it('burulma uca doğru azalır, kesitler kapalı ve sonludur', () => {
    const at = r => result.geometry.stations.find(station => station.r === r);
    expect(at(0.3).twist).toBeGreaterThan(at(0.6).twist);
    expect(at(0.6).twist).toBeGreaterThan(at(0.9).twist);
    for (const section of result.sections) {
      expect(section.points.length).toBeGreaterThan(30);
      expect(section.points.flat().every(Number.isFinite)).toBe(true);
      const [first] = section.points;
      const last = section.points[section.points.length - 1];
      expect(Math.hypot(first[1] - last[1], first[2] - last[2])).toBeLessThan(0.02 * section.chord);
    }
  });

  it('hücum kenarı yukarı bakar; saat yönü aynadaki görüntüdür', () => {
    const middle = result.sections[5];
    const leading = middle.points.reduce((best, point) => (point[1] > best[1] ? point : best));
    expect(leading[2]).toBeGreaterThan(0);
    const mirrored = designPropeller({ ...wish, direction: 'cw' }).sections[5];
    mirrored.points.forEach((point, index) => {
      expect(point[1]).toBeCloseTo(-middle.points[index][1], 9);
      expect(point[2]).toBeCloseTo(middle.points[index][2], 9);
    });
  });

  it('merkezkaç gerilmesi devrin karesiyle büyür, olmayacak istek null döner', () => {
    const fast = designPropeller({ ...wish, rpm: 11000 });
    expect(fast.strength.safety).toBeLessThan(result.strength.safety);
    expect(designPropeller({ ...wish, thrust: 400 })).toBeNull();
  });

  it('çizilen pervane dronda doğrudan kullanılır', () => {
    const own = designPropeller({ diameter: 129, thrust: 1.3, rpm: 9000, blades: 3 });
    const design = resolveDesign({ ...createDefaultDesign(), propeller: own.propeller });
    expect(design.propeller.dataQuality).toBe('calculated');
    const rpm = rpmForThrust(design.propeller, 1.3, { air });
    expect(rpm / 9000).toBeCloseTo(1, 1);
  });
});
