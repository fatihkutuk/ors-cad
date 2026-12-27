// Finds mistakes in a design and explains each one in plain Turkish, with one fix.
import { ELECTRONICS_CATALOGUE } from './catalogue/index.js';
import { closestMotorDistance } from './layout.js';
import { padKey, validateNetlist } from './netlist.js';
import { chooseRegulator, wireVoltageDrop } from './power.js';
import { recommendEsc, recommendFlightController, sameMount } from './recommend.js';
import { packVoltage, propellerDiameterMm } from './resolve.js';
import { hasCan } from './wiring.js';

const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 };

const SLOT_NAMES = {
  motor: 'Motor',
  propeller: 'Pervane',
  battery: 'Pil',
  flightController: 'Uçuş kartı',
  esc: 'ESC (motor sürücü)',
  receiver: 'Alıcı',
  video: 'Video vericisi',
  gps: 'GPS',
  camera: 'Kamera',
  buzzer: 'Buzzer',
  leds: 'LED',
  transmitter: 'Kumanda',
  batteryConnector: 'Pil fişi',
};

const NEED_NAMES = {
  receiver: 'Alıcı',
  gps: 'GPS',
  digitalVideo: 'Dijital video',
  videoControl: 'Video kanal ayarı',
  escTelemetry: 'ESC telemetrisi',
};

function amps(value) {
  return `${Math.round(value * 10) / 10} A`.replace('.', ',');
}

function volts(value) {
  return `${Math.round(value * 10) / 10} V`.replace('.', ',');
}

function fixWithPart(part, slot, text) {
  if (!part) {
    return { text };
  }
  return { text: `${text} Öneri: ${part.name}.`, change: { path: slot, value: part.id } };
}

/** Each rule gets the wiring and returns zero or more findings. */
const RULES = [
  missingParts,
  escVoltage,
  boardVoltage,
  motorCells,
  escCurrent,
  batteryDischarge,
  connectorCurrent,
  mainWireCurrent,
  phaseWireCurrent,
  railLoad,
  missingUarts,
  motorOutputs,
  supplyMismatch,
  logicLevel,
  stackMount,
  propClearance,
  escProtocol,
  radioMatch,
  sbusInverter,
  polarityRisk,
  firmwareSupport,
  currentSensor,
  canBus,
  capacitorVoltage,
  videoSupply,
  navigationNeeds,
  restOfNetlist,
];

/**
 * Runs every rule.
 * Finding: { id, severity: 'error' | 'warning' | 'info', title, message, fix: { text, change? }, refs, nets }
 */
export function checkWiring(wiring) {
  const findings = [];
  for (const rule of RULES) {
    for (const finding of rule(wiring) ?? []) {
      findings.push({ refs: [], nets: [], ...finding });
    }
  }
  return findings.sort((first, second) => SEVERITY_ORDER[first.severity] - SEVERITY_ORDER[second.severity]);
}

function missingParts({ parts }) {
  return parts.problems.map(({ slot, reason, id }) => {
    const name = SLOT_NAMES[slot] ?? slot;
    if (reason === 'unknown') {
      return {
        id: 'unknown-part',
        severity: 'error',
        title: `${name} tanınmadı`,
        message: `“${id}” katalogda yok. Bu parça hesaba katılamıyor.`,
        fix: { text: `Listeden bir ${name.toLocaleLowerCase('tr')} seç ya da değerlerini kendin gir.` },
      };
    }
    return {
      id: 'missing-part',
      severity: 'error',
      title: `${name} eksik`,
      message: `${name} seçilmeden drone çalışmaz.`,
      fix: { text: `${name} seç.` },
    };
  });
}

function activeEsc(wiring) {
  return wiring.components.find(component => component.kind === 'esc')?.item ?? null;
}

function escVoltage(wiring) {
  const esc = activeEsc(wiring);
  if (!esc) {
    return [];
  }
  const { battery } = wiring.parts;
  const tooHigh = battery.cells > esc.maxCells;
  const tooLow = esc.minCells && battery.cells < esc.minCells;
  if (!tooHigh && !tooLow) {
    return [];
  }
  const replacement = recommendEsc({
    cells: battery.cells,
    maxPerMotor: wiring.currents.maxPerMotor,
    mount: wiring.parts.flightController.mount,
    motorCount: wiring.layout.motors.length,
  });
  const effect = tooHigh
    ? 'Fazla gerilim ESC’yi ilk takışta yakar.'
    : 'ESC düşük gerilimde açılmaz ya da uçarken kapanır.';
  return [
    {
      id: 'esc-voltage',
      severity: 'error',
      title: 'Pil ile ESC uyuşmuyor',
      message: `Pil ${battery.cells}S, ESC ${esc.minCells ?? 1}S–${esc.maxCells}S için. ${effect}`,
      fix: fixWithPart(replacement, 'esc', `${battery.cells}S destekleyen bir ESC seç.`),
      refs: ['BAT', 'ESC1'],
      nets: ['VBAT'],
    },
  ];
}

function boardVoltage(wiring) {
  const { battery, flightController: board } = wiring.parts;
  if (!wiring.complete || !board.directBattery || board.escBuiltIn) {
    return [];
  }
  const tooHigh = board.maxCells && battery.cells > board.maxCells;
  const tooLow = board.minCells && battery.cells < board.minCells;
  if (!tooHigh && !tooLow) {
    if (board.maxCells) {
      return [];
    }
    return [
      {
        id: 'board-voltage-unknown',
        severity: 'warning',
        title: 'Uçuş kartının gerilim sınırı bilinmiyor',
        message: `${board.name} için üretici en yüksek pil gerilimini yazmıyor.`,
        fix: { text: `Kartın belgesinde ${battery.cells}S yazdığını gör, sonra pili bağla.` },
        refs: ['FC'],
        nets: ['VBAT'],
      },
    ];
  }
  const replacement = recommendFlightController({
    cells: battery.cells,
    mount: board.mount,
    motorCount: wiring.layout.motors.length,
    firmware: wiring.parts.firmware,
  });
  const effect = tooHigh ? 'Kart yanar.' : 'Kart uçarken kapanabilir.';
  return [
    {
      id: 'board-voltage',
      severity: 'error',
      title: 'Pil ile uçuş kartı uyuşmuyor',
      message: `Pil ${battery.cells}S, kart ${board.minCells ?? 1}S–${board.maxCells}S için. ${effect}`,
      fix: fixWithPart(replacement, 'flightController', `${battery.cells}S destekleyen bir kart seç.`),
      refs: ['BAT', 'FC'],
      nets: ['VBAT'],
    },
  ];
}

function motorCells({ parts }) {
  const { battery, motor } = parts;
  if (!battery || !motor?.maxCells || battery.cells <= motor.maxCells) {
    return [];
  }
  return [
    {
      id: 'motor-cells',
      severity: 'error',
      title: 'Pil motor için fazla',
      message: `Motor en çok ${motor.maxCells}S pille çalışır, pil ${battery.cells}S. Motor aşırı akım çeker ve yanar.`,
      fix: { text: `En çok ${motor.maxCells}S pil ya da daha düşük KV’li motor seç.` },
      refs: ['BAT', 'M1'],
    },
  ];
}

function escCurrent(wiring) {
  const esc = activeEsc(wiring);
  if (!esc) {
    return [];
  }
  const { maxPerMotor } = wiring.currents;
  const burst = esc.burstCurrent ?? esc.continuousCurrent;
  if (maxPerMotor <= esc.continuousCurrent) {
    return [];
  }
  const severe = maxPerMotor > burst;
  const replacement = recommendEsc({
    cells: wiring.parts.battery.cells,
    maxPerMotor,
    mount: wiring.parts.flightController.mount,
    motorCount: wiring.layout.motors.length,
  });
  return [
    {
      id: 'esc-current',
      severity: severe ? 'error' : 'warning',
      title: severe ? 'ESC motoru taşımaz' : 'ESC sınırda',
      message: `Motor tam gazda ${amps(maxPerMotor)} çeker. ESC sürekli ${amps(esc.continuousCurrent)}, kısa süre ${amps(burst)} verir.`,
      fix: fixWithPart(replacement, 'esc', `Sürekli akımı en az ${amps(maxPerMotor * 1.1)} olan bir ESC seç.`),
      refs: wiring.components.filter(component => component.kind === 'esc').map(component => component.ref),
    },
  ];
}

function batteryDischarge({ currents, parts }) {
  if (!currents?.batteryLimit || currents.maxTotal <= currents.batteryLimit) {
    return [];
  }
  const neededC = Math.ceil(currents.maxTotal / (parts.battery.capacity / 1000) / 5) * 5;
  return [
    {
      id: 'battery-discharge',
      severity: currents.hoverTotal > currents.batteryLimit * 0.5 ? 'error' : 'warning',
      title: 'Pil tam gazı besleyemez',
      message: `Tam gazda ${amps(currents.maxTotal)} gerekir, pil en çok ${amps(currents.batteryLimit)} verir. Gerilim çöker, pil ısınır.`,
      fix: { text: `En az ${neededC}C ya da daha büyük bir pil seç. Kısa tam gaz bile pili yorar.` },
      refs: ['BAT'],
      nets: ['VBAT'],
    },
  ];
}

const BATTERY_PLUGS = ['xt30', 'xt60', 'xt90', 'as150'];

// A hover current that is only estimated is not certain enough for an error.
function heatSeverity(currents) {
  return currents.hoverEstimated ? 'warning' : 'error';
}

function connectorCurrent({ currents, parts, complete }) {
  const connector = parts.connector;
  if (!complete || !connector) {
    return [];
  }
  const peak = Math.min(currents.maxTotal, currents.batteryLimit ?? Infinity);
  if (currents.hoverTotal <= connector.continuousCurrent && peak <= connector.burstCurrent) {
    return [];
  }
  const batteryPlugs = ELECTRONICS_CATALOGUE.connectors.filter(item => BATTERY_PLUGS.includes(item.id));
  const larger =
    batteryPlugs.find(item => item.continuousCurrent >= currents.hoverTotal && item.burstCurrent >= peak) ??
    batteryPlugs.find(item => item.burstCurrent > connector.burstCurrent);
  const tooHot = currents.hoverTotal > connector.continuousCurrent;
  const farOver = peak > connector.burstCurrent * 2;
  let severity = 'info';
  if (tooHot) {
    severity = heatSeverity(currents);
  } else if (farOver) {
    severity = 'warning';
  }
  const advice = larger
    ? {
        text: `${larger.name} kullan ya da tam gazı birkaç saniyede kes.`,
        change: { path: 'electronics.batteryConnector', value: larger.id },
      }
    : { text: 'Tam gazı birkaç saniyede kes; inince fişin sıcaklığına bak.' };
  return [
    {
      id: 'connector-current',
      severity,
      title: tooHot ? 'Pil fişi havada kalışı bile taşımaz' : 'Pil fişi tam gazda sınırını aşar',
      message: `${connector.name} sürekli ${amps(connector.continuousCurrent)}, kısa süre ${amps(connector.burstCurrent)} taşır. Havada ${amps(currents.hoverTotal)}, tam gazda ${amps(peak)} geçer.`,
      fix: advice,
      refs: ['J1'],
      nets: ['VBAT'],
    },
  ];
}

function wireOf(gauge) {
  return ELECTRONICS_CATALOGUE.wires.find(wire => wire.gauge === gauge);
}

function wireFinding(id, title, wire, continuous, burst, refs, hotSeverity) {
  const tooHot = continuous > wire.continuousCurrent;
  if (!tooHot && burst <= wire.burstCurrent) {
    return [];
  }
  const thicker = ELECTRONICS_CATALOGUE.wires
    .filter(item => item.continuousCurrent >= continuous && item.burstCurrent >= burst)
    .sort((first, second) => second.gauge - first.gauge)[0];
  const text = thicker ? `${thicker.gauge} AWG silikon kablo kullan.` : 'Akımı iki ayrı kabloya böl.';
  return [
    {
      id,
      severity: tooHot ? hotSeverity : 'warning',
      title,
      message: `${wire.gauge} AWG sürekli ${amps(wire.continuousCurrent)}, 10 saniye ${amps(wire.burstCurrent)} taşır. Bu hatta sürekli ${amps(continuous)}, tam gazda ${amps(burst)} geçer.`,
      fix: { text },
      refs,
    },
  ];
}

function mainWireCurrent(wiring) {
  const wire = wiring.wires.find(item => item.from.ref === 'BAT');
  if (!wire) {
    return [];
  }
  const gauge = wiring.parts.extras.mainWireGauge ?? wire.gauge;
  const findings = wireFinding(
    'main-wire',
    'Pil kablosu ince',
    wireOf(gauge),
    wire.current,
    wire.burst,
    ['BAT', 'J1'],
    heatSeverity(wiring.currents),
  );
  const drop = wireVoltageDrop(wireOf(gauge), wire.lengthMm, wire.burst);
  const pack = packVoltage(wiring.parts.battery);
  if (findings.length === 0 && drop > pack.nominal * 0.05) {
    findings.push({
      id: 'main-wire-drop',
      severity: 'warning',
      title: 'Pil kablosunda gerilim düşüyor',
      message: `Tam gazda kabloda ${volts(drop)} kaybolur.`,
      fix: { text: 'Pil kablosunu kısalt ya da kalınlaştır.' },
      refs: ['BAT', 'J1'],
    });
  }
  return findings;
}

function phaseWireCurrent(wiring) {
  const wire = wiring.wires.find(item => item.step === 'motors');
  if (!wire) {
    return [];
  }
  const gauge = wiring.parts.extras.motorWireGauge ?? wire.gauge;
  return wireFinding(
    'phase-wire',
    'Motor kablosu ince',
    wireOf(gauge),
    wire.current,
    wire.burst,
    ['M1'],
    heatSeverity(wiring.currents),
  );
}

function railLoad(wiring) {
  const findings = [];
  for (const [name, rail] of Object.entries(wiring.rails)) {
    if (rail.load <= rail.limit) {
      continue;
    }
    const users = rail.users.map(item => `${item.user} ${amps(item.current)}`).join(', ');
    const extra = chooseRegulator(wiring.parts.battery, { min: rail.voltage, max: rail.voltage }, rail.load);
    const text = extra
      ? `En çok çeken parçayı ayrı regülatörden besle: ${extra.regulator.name}.`
      : 'En çok çeken parçayı ayrı bir regülatörden besle.';
    findings.push({
      id: 'bec-overload',
      severity: 'error',
      title: `${rail.voltage} V çıkışı yetmiyor`,
      message: `Kart ${name} hattından ${amps(rail.limit)} verir, bağlı parçalar ${amps(rail.load)} ister (${users}). Kart uçarken kapanabilir.`,
      fix: { text },
      refs: ['FC'],
      nets: [`+${name}`],
    });
  }
  return findings;
}

function missingUarts(wiring) {
  const { missing } = wiring.ports;
  return missing.map(need => {
    const optional = need === 'escTelemetry' || need === 'videoControl';
    if (optional) {
      const text =
        need === 'escTelemetry'
          ? 'Bağlama. Çift yönlü DShot motor devrini zaten sinyal kablosundan okur.'
          : 'Video kanalını vericinin üstündeki düğmeden seç.';
      return {
        id: 'uart-optional',
        severity: 'info',
        title: `${NEED_NAMES[need]} için boş port yok`,
        message: 'Bu bağlantı zorunlu değil, drone onsuz da uçar.',
        fix: { text },
        refs: ['FC'],
      };
    }
    const replacement = recommendFlightController({
      cells: wiring.parts.battery.cells,
      mount: wiring.parts.flightController.mount,
      motorCount: wiring.layout.motors.length,
      firmware: wiring.parts.firmware,
      uartCount: 4,
    });
    return {
      id: 'uart-missing',
      severity: 'error',
      title: `${NEED_NAMES[need]} için seri port yok`,
      message: 'Kartın boş seri portu (UART) kalmadı. Parça bağlanamaz.',
      fix: fixWithPart(replacement, 'flightController', 'Daha çok UART’ı olan bir kart seç.'),
      refs: ['FC'],
    };
  });
}

function motorOutputs(wiring) {
  if (!wiring.complete) {
    return [];
  }
  const board = wiring.parts.flightController;
  const needed = wiring.layout.motors.length + (wiring.layout.needsServo ? 1 : 0);
  if (board.motorOutputs >= needed) {
    return [];
  }
  const replacement = recommendFlightController({
    cells: wiring.parts.battery.cells,
    mount: board.mount,
    motorCount: needed,
    firmware: wiring.parts.firmware,
  });
  return [
    {
      id: 'motor-outputs',
      severity: 'error',
      title: 'Kartın motor çıkışı yetmiyor',
      message: `${needed} çıkış gerekir, kartta ${board.motorOutputs} var.`,
      fix: fixWithPart(replacement, 'flightController', `En az ${needed} motor çıkışlı bir kart seç.`),
      refs: ['FC'],
    },
  ];
}

const VOLTAGE_RULES = ['over-voltage', 'under-voltage'];

function supplyMismatch(wiring) {
  const handledRefs = ['ESC1', 'FC', 'C1'];
  return validateNetlist(wiring)
    .filter(problem => VOLTAGE_RULES.includes(problem.rule))
    .filter(problem => !handledRefs.includes(problem.refs[0]) && !problem.refs[0].startsWith('ESC'))
    .map(problem => {
      const part = wiring.components.find(component => component.ref === problem.refs[0]);
      return {
        id: 'supply-voltage',
        severity: 'error',
        title: `${part.title}: besleme gerilimi yanlış`,
        message: problem.message,
        fix: { text: `${part.title} için doğru gerilimi veren bir regülatör ekle ya da başka model seç.` },
        refs: problem.refs,
        nets: [problem.net],
      };
    });
}

function logicLevel(wiring) {
  return validateNetlist(wiring)
    .filter(problem => problem.rule === 'level')
    .map(problem => ({
      id: 'logic-level',
      severity: 'error',
      title: 'Sinyal gerilimi uyuşmuyor',
      message: `${problem.message} Fazla gerilim girişi bozar.`,
      fix: { text: 'Araya 5 V → 3,3 V seviye çevirici koy ya da 3,3 V sinyalli bir model seç.' },
      refs: problem.refs,
      nets: [problem.net],
    }));
}

function mountText(mount) {
  return `${mount[0]} × ${mount[1]} mm`.replaceAll('.', ',');
}

function frameMounts(frame) {
  const raw = frame?.stackMounts ?? frame?.stackMount;
  if (!raw) {
    return [];
  }
  const list = Array.isArray(raw) ? raw : [raw];
  if (list.length === 2 && list.every(value => typeof value === 'number') && list[0] === list[1]) {
    return [list];
  }
  return list.map(item => (Array.isArray(item) ? item : [item, item]));
}

function stackMount(wiring) {
  if (!wiring.complete) {
    return [];
  }
  const { flightController: board, esc, battery } = wiring.parts;
  const findings = [];
  if (esc?.type === '4in1' && sameMount(board.mount, esc.mount) === false) {
    const replacement = recommendFlightController({
      cells: battery.cells,
      mount: esc.mount,
      motorCount: wiring.layout.motors.length,
      firmware: wiring.parts.firmware,
    });
    findings.push({
      id: 'stack-mount',
      severity: 'warning',
      title: 'Kart delikleri uyuşmuyor',
      message: `Uçuş kartının delik aralığı ${mountText(board.mount)}, ESC’nin ${mountText(esc.mount)}. Üst üste takılamazlar.`,
      fix: fixWithPart(
        replacement,
        'flightController',
        `${mountText(esc.mount)} delikli bir kart seç ya da ara plaka bas.`,
      ),
      refs: ['FC', 'ESC1'],
    });
  }
  const available = frameMounts(wiring.parts.design.frame);
  if (available.length && board.mount && !available.some(mount => sameMount(mount, board.mount))) {
    findings.push({
      id: 'frame-mount',
      severity: 'warning',
      title: 'Kart gövdeye oturmuyor',
      message: `Kart ${mountText(board.mount)} ister, gövdede ${available.map(mountText).join(', ')} delik var.`,
      fix: {
        text: `Gövdeye ${mountText(board.mount)} delik ekle.`,
        change: { path: 'frame.stackMounts', value: [...available, board.mount] },
      },
      refs: ['FC'],
    });
  }
  return findings;
}

const PROP_GAP_SHARE = 0.03;
const PROP_GAP_MIN = 5;

function propClearance(wiring) {
  const diameter = propellerDiameterMm(wiring.parts.propeller);
  if (!diameter) {
    return [];
  }
  const distance = closestMotorDistance(wiring.layout.motors);
  const gap = distance - diameter;
  const wantedGap = Math.max(PROP_GAP_MIN, diameter * PROP_GAP_SHARE);
  if (gap >= wantedGap) {
    return [];
  }
  const { wheelbase } = wiring.parts.design.layout;
  const wantedWheelbase = Math.ceil((wheelbase * (diameter + wantedGap)) / distance / 5) * 5;
  const touching = gap <= 0;
  return [
    {
      id: 'prop-clearance',
      severity: touching ? 'error' : 'warning',
      title: touching ? 'Pervaneler birbirine çarpar' : 'Pervaneler çok yakın',
      message: `Komşu iki motorun arası ${Math.round(distance)} mm, pervane çapı ${Math.round(diameter)} mm.`,
      fix: {
        text: `Motorlar arası çapraz ölçüyü en az ${wantedWheelbase} mm yap ya da küçük pervane seç.`,
        change: { path: 'layout.wheelbase', value: wantedWheelbase },
      },
      refs: wiring.layout.motors.map(motor => `M${motor.number}`),
    },
  ];
}

const DIGITAL_PROTOCOLS = ['DShot600', 'DShot300', 'DShot150'];

// These ESC firmwares read DShot at every common speed. Spec sheets often write only "DShot",
// only the fastest speed, or nothing at all.
const DSHOT_FIRMWARES = ['BLHeli_32', 'AM32', 'Bluejay'];
const COMMON_DSHOT = ['DShot300', 'DShot600'];

function offeredProtocols(esc) {
  const listed = esc?.protocols ?? [];
  const analogueOnly = listed.length > 0 && !listed.some(name => name.startsWith('DShot'));
  const readsDshot = DSHOT_FIRMWARES.includes(esc?.firmware) && !analogueOnly;
  if (readsDshot || listed.includes('DShot')) {
    return [...new Set([...listed, ...COMMON_DSHOT])];
  }
  return listed;
}

/** The ESC protocol both the ESC and the firmware should use. */
export function chooseMotorProtocol(esc, flightController) {
  const offered = offeredProtocols(esc);
  const slowBoard = /F405|F411/.test(flightController?.mcu ?? '');
  const order = slowBoard ? ['DShot300', 'DShot600', 'DShot150'] : DIGITAL_PROTOCOLS;
  const digital = order.find(name => offered.includes(name));
  if (digital) {
    return digital;
  }
  const analogue = ['OneShot125', 'PWM'].find(name => offered.includes(name));
  return analogue ?? (offered.length ? offered[0] : 'PWM');
}

function escProtocol(wiring) {
  const esc = activeEsc(wiring);
  if (!esc) {
    return [];
  }
  const wanted = wiring.parts.extras.motorProtocol;
  const best = chooseMotorProtocol(esc, wiring.parts.flightController);
  const offered = offeredProtocols(esc);
  if (wanted && !offered.includes(wanted)) {
    return [
      {
        id: 'esc-protocol',
        severity: 'error',
        title: 'ESC bu motor dilini bilmiyor',
        message: `Seçilen ${wanted}, ESC’nin listesinde yok (${offered.join(', ') || 'liste boş'}). Motorlar dönmez.`,
        fix: { text: `${best} seç.`, change: { path: 'electronics.motorProtocol', value: best } },
        refs: ['FC', 'ESC1'],
      },
    ];
  }
  if (!DIGITAL_PROTOCOLS.includes(best)) {
    return [
      {
        id: 'esc-analogue',
        severity: 'info',
        title: 'ESC sayısal sinyal desteklemiyor',
        message: `ESC ${best} ile çalışır. Uçmadan önce gaz ayarı (kalibrasyon) gerekir.`,
        fix: {
          text: 'ESC kalibrasyonunu yap ya da DShot destekleyen bir ESC seç. Kalibrasyonda pervane takılı olmasın.',
        },
        refs: ['ESC1'],
      },
    ];
  }
  return [];
}

function radioFamily(system) {
  const name = String(system).toUpperCase();
  return ['ELRS', 'CROSSFIRE', 'TRACER', 'FLYSKY', 'SPEKTRUM', 'FRSKY'].find(family => name.includes(family)) ?? name;
}

function radioMatch({ parts }) {
  const { receiver, transmitter } = parts;
  if (!receiver || !transmitter) {
    return [];
  }
  const sameFamily = radioFamily(receiver.system) === radioFamily(transmitter.system);
  const sameBand = receiver.band.includes(transmitter.band) || transmitter.band.includes(receiver.band);
  if (sameFamily && sameBand) {
    return [];
  }
  const replacement = ELECTRONICS_CATALOGUE.receivers.find(
    item => radioFamily(item.system) === radioFamily(transmitter.system) && item.band.includes(transmitter.band),
  );
  return [
    {
      id: 'radio-mismatch',
      severity: 'error',
      title: 'Kumanda ile alıcı konuşamaz',
      message: `Kumanda ${transmitter.system} (${transmitter.band}), alıcı ${receiver.system} (${receiver.band}).`,
      fix: fixWithPart(replacement, 'receiver', 'İkisini aynı sistem ve aynı frekansta seç.'),
      refs: ['RX1'],
    },
  ];
}

function sbusInverter({ parts, ports, complete }) {
  if (!complete || !parts.receiver?.inverted) {
    return [];
  }
  const oldChip = /F405|F411/.test(parts.flightController.mcu);
  const uart = ports.assignments.receiver;
  if (!oldChip || !uart || uart.role === 'receiver') {
    return [];
  }
  return [
    {
      id: 'sbus-inverter',
      severity: 'warning',
      title: 'SBUS sinyali ters gelir',
      message: `${parts.receiver.name} ters SBUS verir. F4 işlemci bunu kendi çeviremez, ${uart.id} çalışmayabilir.`,
      fix: {
        text: 'Karttaki “SBUS” yazılı ucu kullan ya da CRSF (ELRS) alıcı seç.',
        change: { path: 'receiver', value: 'radiomaster-rp1-v2' },
      },
      refs: ['RX1', 'FC'],
    },
  ];
}

function polarityRisk(wiring) {
  if (!wiring.complete) {
    return [];
  }
  return [
    {
      id: 'polarity',
      severity: 'info',
      title: 'Artı ve eksiyi ters bağlama',
      message:
        'Kartların çoğunda ters bağlantı koruması yoktur. Bir anlık ters bağlantı ESC’yi, kartı ve kondansatörü yakar.',
      fix: { text: 'Kırmızı artı, siyah eksi. Pili takmadan önce multimetreyle iki kez ölç.' },
      refs: ['BAT', 'J1', 'ESC1', 'C1'],
      nets: ['VBAT', 'GND'],
    },
  ];
}

function firmwareSupport({ parts }) {
  const board = parts.flightController;
  if (!board) {
    return [];
  }
  const wantsArdupilot = parts.firmware === 'ardupilot';
  const supported = wantsArdupilot ? board.ardupilotBoard : board.betaflightTarget;
  if (supported) {
    return [];
  }
  if (board.custom) {
    return [
      {
        id: 'firmware-support',
        severity: 'error',
        title: 'Kendi kartının yazılımı yok',
        message: `${board.name} senin tasarımın. Hiçbir uçuş yazılımı onu hazır tanımaz; kart da henüz denenmedi.`,
        fix: {
          text: 'İlk dronunda hazır bir kart seç. Öneri: SpeedyBee F405 V4.',
          change: { path: 'flightController', value: 'speedybee-f405-v4' },
        },
        refs: ['FC'],
      },
    ];
  }
  const name = wantsArdupilot ? 'ArduPilot' : 'Betaflight';
  const other = wantsArdupilot ? 'betaflight' : 'ardupilot';
  const otherSupported = wantsArdupilot ? board.betaflightTarget : board.ardupilotBoard;
  const fix = otherSupported
    ? {
        text: `${wantsArdupilot ? 'Betaflight' : 'ArduPilot'} kullan.`,
        change: { path: 'electronics.firmware', value: other },
      }
    : { text: `${name} destekleyen bir kart seç.` };
  return [
    {
      id: 'firmware-support',
      severity: 'error',
      title: `${name} bu kartta doğrulanmadı`,
      message: `${board.name} için ${name} yazılım dosyası bulunamadı.`,
      fix,
      refs: ['FC'],
    },
  ];
}

function currentSensor(wiring) {
  if (!wiring.complete || wiring.powerModule) {
    return [];
  }
  const escBoards = wiring.components.filter(component => component.kind === 'esc');
  if (!wiring.nets.some(net => net.name === 'CURRENT')) {
    return [
      {
        id: 'no-current-sensor',
        severity: 'info',
        title: 'Akım ölçülmüyor',
        message: 'ESC’de akım ölçer yok ya da üretici yazmamış. Kalan pil yalnız gerilimden tahmin edilir.',
        fix: { text: 'Süre uyarısı kur ve pili hücre başına 3,5 V’ta indir.' },
        refs: ['ESC1'],
      },
    ];
  }
  if (escBoards.length > 1) {
    return [
      {
        id: 'half-current',
        severity: 'info',
        title: 'Akımın yalnız bir bölümü ölçülüyor',
        message: 'İki ESC kartından yalnız birincisi ölçer. İki sensör çıkışı birbirine bağlanamaz.',
        fix: { text: 'Yazılımda akım ölçeği buna göre ayarlandı. İlk uçuştan sonra şarj aletindeki mAh ile düzelt.' },
        refs: escBoards.map(component => component.ref),
        nets: ['CURRENT'],
      },
    ];
  }
  return [];
}

function canBus({ parts, complete }) {
  if (!complete || !parts.gps || parts.gps.interface.includes('UART')) {
    return [];
  }
  if (hasCan(parts.flightController) && parts.firmware === 'ardupilot') {
    return [];
  }
  return [
    {
      id: 'can-missing',
      severity: 'error',
      title: 'GPS için CAN hattı yok',
      message: `${parts.gps.name} yalnız CAN ile çalışır. Kart ya da yazılım bunu desteklemiyor.`,
      fix: {
        text: 'UART ile çalışan bir GPS seç. Öneri: Matek M10-5883.',
        change: { path: 'gps', value: 'matek-m10-5883' },
      },
      refs: ['GPS1', 'FC'],
    },
  ];
}

function capacitorVoltage(wiring) {
  if (!wiring.complete) {
    return [];
  }
  const pack = packVoltage(wiring.parts.battery);
  if (!wiring.capacitor) {
    return [
      {
        id: 'capacitor-missing',
        severity: 'warning',
        title: 'Kondansatör yok',
        message: 'Motorlar fren yaparken pil hattında ani gerilim oluşur. ESC ve video bundan bozulabilir.',
        fix: {
          text: 'ESC’nin pil uçlarına düşük ESR kondansatör lehimle.',
          change: { path: 'electronics.capacitor', value: undefined },
        },
        refs: ['ESC1'],
      },
    ];
  }
  if (wiring.capacitor.voltage >= pack.max * 1.2) {
    return [];
  }
  return [
    {
      id: 'capacitor-voltage',
      severity: 'error',
      title: 'Kondansatörün gerilimi düşük',
      message: `Dolu pil ${volts(pack.max)}, kondansatör ${wiring.capacitor.voltage} V. Ani yükselmede patlar.`,
      fix: {
        text: `En az ${Math.ceil(pack.max * 1.25)} V kondansatör seç.`,
        change: { path: 'electronics.capacitor', value: undefined },
      },
      refs: ['C1'],
      nets: ['VBAT'],
    },
  ];
}

function videoSupply(wiring) {
  const problem = validateNetlist(wiring).find(
    item => item.rule === 'unconnected' && item.message.startsWith('VTX1.V+'),
  );
  if (!problem) {
    return [];
  }
  return [
    {
      id: 'video-supply',
      severity: 'error',
      title: 'Video vericisine uygun besleme yok',
      message: 'Ne pil ne kartın çıkışları bu vericinin gerilim aralığında.',
      fix: {
        text: 'Pilinin gerilimiyle çalışan bir video vericisi seç ya da videoyu çıkar.',
        change: { path: 'video', value: null },
      },
      refs: ['VTX1'],
    },
  ];
}

const NEEDS_GPS = ['long-range', 'mapping', 'survey', 'delivery', 'agriculture'];

function navigationNeeds({ parts }) {
  if (parts.gps || !NEEDS_GPS.includes(parts.design.purpose)) {
    return [];
  }
  return [
    {
      id: 'gps-needed',
      severity: 'warning',
      title: 'Bu iş için GPS gerekir',
      message: 'GPS olmadan drone konum tutamaz ve kumanda kesilince eve dönemez.',
      fix: { text: 'GPS ve pusula ekle. Öneri: Matek M10-5883.', change: { path: 'gps', value: 'matek-m10-5883' } },
      refs: ['FC'],
    },
  ];
}

/** Anything the electrical rules found that no rule above explains. */
function restOfNetlist(wiring) {
  const explained = [...VOLTAGE_RULES, 'level'];
  const { missing } = wiring.ports;
  const noPort = { receiver: 'RX1', gps: 'GPS1', digitalVideo: 'VTX1' };
  const quietRefs = missing.map(need => noPort[need]).filter(Boolean);
  return validateNetlist(wiring)
    .filter(problem => !explained.includes(problem.rule))
    .filter(problem => {
      if (problem.rule !== 'unconnected') {
        return true;
      }
      const ref = problem.refs[0];
      const isOutputGap = ref.startsWith('ESC') || ref === 'SV1';
      const isVideoSupply = problem.message.startsWith(padKey('VTX1', 'V+'));
      const isCan = problem.message.includes('.CAN');
      return !quietRefs.includes(ref) && !isOutputGap && !isVideoSupply && !isCan;
    })
    .map(problem => ({
      id: `netlist-${problem.rule}`,
      severity: 'error',
      title: 'Bağlantı hatası',
      message: problem.message,
      fix: { text: 'Bu parçayı değiştir ya da bağlantısını elle tamamla.' },
      refs: problem.refs,
      nets: problem.net ? [problem.net] : [],
    }));
}
