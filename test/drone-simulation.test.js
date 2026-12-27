import { describe, expect, it } from 'vitest';
import {
  createDefaultDesign,
  createSimulator,
  hoverThrustNeeded,
  solvePowertrain,
} from '../src/modes/drone/engine/index.js';
import { createWind } from '../src/modes/drone/engine/wind.js';

const HEX = {
  ...createDefaultDesign(),
  purpose: 'lifting',
  payload: [],
  layout: { type: 'hex-x', wheelbase: 950 },
  frame: {
    material: 'carbon-tube',
    process: 'tube',
    armProfile: 'tube',
    armWidth: 25,
    armWall: 1.5,
    plateThickness: 2,
  },
  motor: 'tmotor-mn5008-340',
  propeller: 'tmotor-p17x5.8',
  battery: 'tattu-6s-16000',
};

function run(simulator, seconds, sticks) {
  for (let index = 0; index < Math.round(seconds * 100); index += 1) simulator.step(0.01, sticks);
  return simulator.telemetry();
}

function inAir(height = 20, options = {}) {
  return createSimulator(options.design ?? createDefaultDesign(), { start: { position: [0, 0, height] }, ...options });
}

describe('hover', () => {
  it('benzetimdeki havada durma gücü denge hesabıyla aynıdır (fark < %0,5)', () => {
    const simulator = inAir(20, { sensorNoise: false });
    const telemetry = run(simulator, 5);
    const { design } = simulator;
    const trim = solvePowertrain(design, hoverThrustNeeded(design), { stateOfCharge: telemetry.battery.percent / 100 });
    expect(Math.abs(telemetry.power / trim.power - 1)).toBeLessThan(0.005);
    const thrust = telemetry.rotors.reduce((sum, rotor) => sum + rotor.thrust, 0);
    expect(thrust * (1 - design.download)).toBeCloseTo(design.mass * 9.80665, 2);
    expect(Math.abs(telemetry.climbSpeed)).toBeLessThan(0.02);
  });

  it('bataryadan çıkan enerji = güç x süre (fark < %1) ve mil enerjisinden büyüktür', () => {
    const simulator = inAir(20, { sensorNoise: false });
    let energy = 0;
    for (let index = 0; index < 1000; index += 1) {
      simulator.step(0.01);
      energy += (simulator.state.power * 0.01) / 3600;
    }
    expect(Math.abs(simulator.state.battery.energyUsed / energy - 1)).toBeLessThan(0.01);
    expect(simulator.state.shaftEnergy).toBeLessThan(energy);
    expect(simulator.state.shaftEnergy).toBeGreaterThan(0.4 * energy);
  });

  it('motorsuz düşüşte enerji artmaz ve hız sürükleme sınırında kalır', () => {
    const simulator = inAir(300, { sensorNoise: false, armed: false });
    run(simulator, 4);
    const { state, design } = simulator;
    const speed = Math.hypot(...state.velocity);
    const start = design.mass * 9.80665 * 300;
    const now = design.mass * 9.80665 * state.position[2] + 0.5 * design.mass * speed ** 2;
    expect(now).toBeLessThan(start);
    expect(speed).toBeLessThan(9.80665 * 4);
    expect(speed).toBeGreaterThan(10);
  });
});

describe('numerical quality', () => {
  function fly(stepSize) {
    const simulator = inAir(20, { sensorNoise: false, stepSize });
    run(simulator, 2, { pitch: 0.6, roll: 0.2 });
    return simulator.state.position;
  }

  it('adım küçüldükçe sonuç yakınsar: 1 ms adımın hatası 5 cm altında', () => {
    const fine = fly(0.00025);
    const distance = point => Math.hypot(...point.map((value, axis) => value - fine[axis]));
    const coarse = distance(fly(0.002));
    const usual = distance(fly(0.001));
    expect(usual).toBeLessThan(coarse);
    expect(usual).toBeLessThan(0.05);
  });

  it('aynı tohum aynı uçuşu verir, başka tohum başka uçuş', () => {
    const options = { environment: { windSpeed: 5, gustIntensity: 1.5 }, seed: 4 };
    const first = run(inAir(15, options), 4, { roll: 0.3 });
    const second = run(inAir(15, options), 4, { roll: 0.3 });
    const other = run(inAir(15, { ...options, seed: 5 }), 4, { roll: 0.3 });
    expect(first).toEqual(second);
    expect(other.position).not.toEqual(first.position);
  });

  it('gerçek zamandan en az 10 kat hızlıdır', () => {
    const simulator = inAir(20, { environment: { windSpeed: 4, gustIntensity: 1 } });
    const start = performance.now();
    run(simulator, 10);
    expect(10 / ((performance.now() - start) / 1000)).toBeGreaterThan(10);
  });
});

describe('controls', () => {
  it('çubuk yönleri: ileri, sağ, sağa dönüş, yukarı', () => {
    expect(run(inAir(), 2, { pitch: 0.5 }).velocity[0]).toBeGreaterThan(2);
    expect(run(inAir(), 2, { roll: 0.5 }).velocity[1]).toBeLessThan(-2);
    expect(run(inAir(), 1, { yaw: 0.5 }).attitude.yaw).toBeLessThan(-20);
    expect(run(inAir(), 2, { throttle: 0.7 }).climbSpeed).toBeGreaterThan(1.5);
  });

  it('akro kipinde tam çubuk istenen dönüş hızına ulaşır', () => {
    const simulator = inAir(60, { mode: 'acro' });
    const { rates } = run(simulator, 0.6, { roll: 1, throttle: -0.4 });
    expect(rates[0]).toBeGreaterThan(540);
    expect(rates[0]).toBeLessThan(660);
  });

  it('açı kipi çubuk bırakılınca dronu düzeltir', () => {
    const simulator = inAir(60, { mode: 'angle' });
    const tilted = run(simulator, 1, { roll: 1, throttle: -0.35 });
    expect(tilted.attitude.roll).toBeGreaterThan(28);
    const level = run(simulator, 1, { throttle: -0.35 });
    expect(Math.abs(level.attitude.roll)).toBeLessThan(4);
  });

  it('yükseklik kipi yüksekliği korur', () => {
    const simulator = inAir(20, { mode: 'altitude', sensorNoise: false });
    expect(Math.abs(run(simulator, 6, { pitch: 0.3 }).position[2] - 20)).toBeLessThan(0.7);
  });

  it('7 düzenin hepsi kendiliğinden ayarlanan kazançlarla havada durur', () => {
    for (const [type, wheelbase] of [
      ['quad-x', 700],
      ['quad-plus', 700],
      ['quad-h', 700],
      ['hex-x', 950],
      ['octo-x', 1250],
      ['x8', 700],
      ['tri', 850],
    ]) {
      const simulator = inAir(20, {
        design: { ...HEX, layout: { type, wheelbase } },
        environment: { windSpeed: 3, gustIntensity: 0.5 },
      });
      const telemetry = run(simulator, 8);
      expect(telemetry.crashed).toBe(false);
      expect(Math.abs(telemetry.position[2] - 20), type).toBeLessThan(1);
      expect(Math.hypot(telemetry.position[0], telemetry.position[1]), type).toBeLessThan(4);
    }
  });
});

describe('wind and air effects', () => {
  it('10 m/s rüzgârda yerini 2 m içinde korur ve rüzgâra yatar', () => {
    const simulator = inAir(20, { environment: { windSpeed: 10, gustIntensity: 1.5, windDirection: 0 } });
    run(simulator, 10);
    let farthest = 0;
    for (let index = 0; index < 1500; index += 1) {
      simulator.step(0.01);
      farthest = Math.max(farthest, Math.hypot(simulator.state.position[0], simulator.state.position[1]));
    }
    expect(farthest).toBeLessThan(2);
    expect(simulator.telemetry().attitude.pitch).toBeGreaterThan(8);
  });

  it('Dryden esintisinin standart sapması istenen değerdir (fark < %12)', () => {
    const wind = createWind({ windSpeed: 0, gustIntensity: 2, windDirection: 0 }, 11);
    const samples = [0, 1, 2].map(() => []);
    for (let index = 0; index < 400000; index += 1) {
      const value = wind.step(0.02, 60, 15);
      value.forEach((item, axis) => samples[axis].push(item));
    }
    const deviation = samples.map(list => Math.sqrt(list.reduce((sum, value) => sum + value * value, 0) / list.length));
    const vertical = 2 * (0.177 + 0.000823 * (60 / 0.3048)) ** 0.4;
    expect(Math.abs(deviation[0] / 2 - 1)).toBeLessThan(0.12);
    expect(Math.abs(deviation[1] / 2 - 1)).toBeLessThan(0.12);
    expect(Math.abs(deviation[2] / vertical - 1)).toBeLessThan(0.12);
  });

  it('yere yakın havada durmak daha az güç ister', () => {
    const design = HEX;
    const near = run(inAir(0.2, { design, sensorNoise: false }), 4);
    const far = run(inAir(20, { design, sensorNoise: false }), 4);
    expect(near.onGround).toBe(false);
    expect(near.power).toBeLessThan(0.99 * far.power);
  });

  it('hızlı dik alçalma girdap uyarısı verir, yavaş alçalma vermez', () => {
    const strongest = descentSpeed => {
      const simulator = inAir(80, { limits: { descentSpeed } });
      let value = 0;
      for (let index = 0; index < 400; index += 1) {
        simulator.step(0.01, { throttle: -1 });
        value = Math.max(value, simulator.state.wakeStrength);
      }
      return value;
    };
    expect(strongest(7)).toBeGreaterThan(0.5);
    expect(strongest(1.5)).toBeLessThan(0.1);
  });
});

describe('missions and failures', () => {
  it('kalkar, gider, döner, iner', () => {
    const mission = [
      { type: 'takeoff', altitude: 5 },
      { type: 'goto', position: [15, 8, 7], speed: 5 },
      { type: 'hover', seconds: 1 },
      { type: 'return' },
      { type: 'land' },
    ];
    const simulator = createSimulator(createDefaultDesign(), { mission });
    let farthest = 0;
    for (let index = 0; index < 6000 && !simulator.state.missionFinished; index += 1) {
      simulator.step(0.01);
      farthest = Math.max(farthest, simulator.state.position[0]);
    }
    const telemetry = simulator.telemetry();
    expect(telemetry.mission.finished).toBe(true);
    expect(telemetry.crashed).toBe(false);
    expect(telemetry.onGround).toBe(true);
    expect(farthest).toBeGreaterThan(13);
    expect(Math.hypot(telemetry.position[0], telemetry.position[1])).toBeLessThan(2.5);
  });

  it('quad tek motor kaybında düşer, hex havada kalır', () => {
    const quad = inAir(20);
    run(quad, 1);
    quad.failMotor(0);
    expect(run(quad, 6).crashed).toBe(true);
    const hex = inAir(20, { design: HEX });
    run(hex, 1);
    hex.failMotor(4);
    const telemetry = run(hex, 6);
    expect(telemetry.crashed).toBe(false);
    expect(Math.abs(telemetry.position[2] - 20)).toBeLessThan(3);
    expect(telemetry.warnings.some(item => item.id === 'motor-failed')).toBe(true);
  });

  it('pil biterken uyarır; reset başa döndürür', () => {
    const simulator = inAir(20, { stateOfCharge: 0.1 });
    const ids = run(simulator, 2).warnings.map(item => item.id);
    expect(ids).toContain('battery-low');
    simulator.reset({ stateOfCharge: 1 });
    expect(simulator.telemetry().time).toBe(0);
    expect(simulator.telemetry().battery.percent).toBe(100);
  });

  it('yerde kalkış istenmedikçe kıpırdamaz', () => {
    const telemetry = run(createSimulator(createDefaultDesign()), 3);
    expect(telemetry.onGround).toBe(true);
    expect(Math.hypot(...telemetry.velocity)).toBeLessThan(0.02);
    expect(telemetry.crashed).toBe(false);
  });
});
