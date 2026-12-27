// Writes a Betaflight CLI dump that matches the wiring.
import { cellVoltages, propellerDiameterMm } from '../resolve.js';
import { chooseMotorProtocol } from '../checks.js';
import { BEGINNER_RATES, DEFAULT_MODE_RANGES } from '../transmitter.js';
import { BETAFLIGHT_VERSIONS } from './betaflight-settings.js';

const PROTOCOL_NAMES = {
  DShot150: 'DSHOT150',
  DShot300: 'DSHOT300',
  DShot600: 'DSHOT600',
  OneShot125: 'ONESHOT125',
  OneShot42: 'ONESHOT42',
  MultiShot: 'MULTISHOT',
  PWM: 'PWM',
};

// Permanent mode ids from msp_box.c.
const MODE_IDS = { ARM: 0, ANGLE: 1, HORIZON: 2, BEEPER: 13, FLIP_OVER: 35, GPS_RESCUE: 46 };

// Function bits of the old serial command (4.5 and older).
const PORT_BITS = { msp: 1, gps: 2, receiver: 64, escTelemetry: 1024, smartAudio: 2048, tramp: 8192, vtxMsp: 131072 };

const LARGE_PROPELLER_MM = 175;
const LARGEST_CAPACITY = 20000;

/** Betaflight current scale (0.1 mV per amp) for the parts in this design, or null. */
export function currentScale(wiring) {
  if (!wiring.nets.some(net => net.name === 'CURRENT') || wiring.powerModule) {
    return null;
  }
  const board = wiring.parts.flightController;
  const esc = wiring.components.find(component => component.kind === 'esc').item;
  const scale = esc.currentScale ?? board.currentScale;
  if (!scale) {
    return null;
  }
  // Only the first of several ESC boards is measured, so each reading stands for all of them.
  const boards = wiring.components.filter(component => component.kind === 'esc').length;
  return Math.round(scale / boards);
}

export function cleanCraftName(name) {
  const letters = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' };
  const plain = String(name ?? '').replace(/[çğıöşüÇĞİÖŞÜ]/g, letter => letters[letter]);
  const cleaned = plain
    .replace(/[^A-Za-z0-9 _-]/g, '')
    .trim()
    .slice(0, 16)
    .trim();
  return cleaned || 'DRONE';
}

function usesBidirectional(protocol, esc) {
  const isDigital = protocol === 'DShot300' || protocol === 'DShot600';
  // BLHeli_S needs the Bluejay firmware for this, so it stays off by default there.
  return isDigital && /BLHeli_32|AM32|Bluejay/i.test(esc.firmware ?? '');
}

/**
 * options: { version: '2026.12' | '4.5', rates, motorPoles }
 * Returns { text, lines, version, notes }.
 */
export function generateBetaflightConfig(wiring, { version = '2026.12', rates = BEGINNER_RATES } = {}) {
  const release = BETAFLIGHT_VERSIONS[version];
  if (!release) {
    throw new Error(`Unknown Betaflight version: ${version}`);
  }
  if (!wiring.complete) {
    throw new Error('The design is not complete');
  }
  const { parts, layout, ports } = wiring;
  const board = parts.flightController;
  if (!board.betaflightTarget) {
    throw new Error(`${board.name} has no Betaflight target`);
  }
  const lines = [];
  const notes = [];
  const add = (...items) => lines.push(...items);
  const set = (name, value) => lines.push(`set ${name} = ${value}`);
  const isNew = version === '2026.12';

  add(
    `# ${release.label} ayarlari`,
    `# Kart: ${board.betaflightTarget}`,
    '# CLI sekmesine yapistir. Pervaneler SOKULU olsun.',
  );
  add('batch start', 'defaults nosave');
  if (!isNew) {
    notes.push('Betaflight 4.5 için yazıldı. Yeni kurulumda 2026.12 sürümünü seç.');
  }
  set('craft_name', cleanCraftName(parts.design.name));

  add('', '# Motorlar', `mixer ${layout.mixer}`);
  const esc = wiring.components.find(component => component.kind === 'esc').item;
  const protocol = parts.extras.motorProtocol ?? chooseMotorProtocol(esc, board);
  set('motor_pwm_protocol', PROTOCOL_NAMES[protocol] ?? 'PWM');
  const bidirectional = usesBidirectional(protocol, esc);
  set('dshot_bidir', bidirectional ? 'ON' : 'OFF');
  set('motor_poles', parts.motor.poles ?? 14);
  if (!parts.motor.poles) {
    notes.push('Motor kutup sayısı 14 kabul edildi. Motorunun mıknatıslarını say, farklıysa düzelt.');
  }
  if (parts.motor.kv) {
    set('motor_kv', Math.round(parts.motor.kv));
  }
  set('yaw_motors_reversed', layout.propsOut ? 'ON' : 'OFF');
  if (layout.needsServo) {
    const output = layout.motors.length + 1;
    const pin = board.motorPins[output - 1];
    if (pin) {
      add(`resource MOTOR ${output} NONE`, `resource SERVO 1 ${resourcePin(pin)}`);
    }
  }

  add('', '# Seri portlar');
  addPorts({ wiring, isNew, add, set, notes });

  add('', '# Alici ve ozellikler', 'feature RX_SERIAL', 'feature TELEMETRY');
  addReceiver(parts.receiver, set, add);
  if (parts.gps && ports.assignments.gps) {
    add('feature GPS');
    set('gps_provider', 'UBLOX');
    set('gps_auto_config', 'ON');
  }
  if (parts.leds) {
    add('feature LED_STRIP');
  }
  if (parts.video) {
    add('feature OSD');
    const usesMsp = Boolean(ports.assignments.digitalVideo);
    const device = usesMsp ? 'MSP' : 'AUTO';
    set('osd_displayport_device', device);
  }

  add('', '# Pil');
  const cell = cellVoltages(parts.battery.chemistry);
  const centivolts = value => Math.round(value * 100);
  set('bat_capacity', Math.min(LARGEST_CAPACITY, Math.round(parts.battery.capacity)));
  if (parts.battery.capacity > LARGEST_CAPACITY) {
    notes.push('Betaflight en çok 20000 mAh yazabilir; kalan pil yüzdesi yanlış görünür.');
  }
  set('vbat_max_cell_voltage', centivolts(cell.full) + 10);
  set('vbat_full_cell_voltage', centivolts(cell.full) - 10);
  set('vbat_warning_cell_voltage', centivolts(cell.warning));
  set('vbat_min_cell_voltage', centivolts(cell.empty));
  set('battery_meter', 'ADC');
  const scale = currentScale(wiring);
  set('current_meter', scale ? 'ADC' : 'NONE');
  if (scale) {
    set('ibata_scale', scale);
  }

  add('', '# Baglanti kesilince');
  addFailsafe({ parts, ports, set, notes });

  add('', '# Kumanda anahtarlari: AUX1 motor, AUX2 ucus modu, AUX3 buzzer');
  addModes(parts, ports, add);

  add('', '# Kol hassasiyeti ve PID baslangici');
  set('rates_type', rates.type);
  for (const axis of ['roll', 'pitch', 'yaw']) {
    set(`${axis}_rc_rate`, rates[axis].rcRate);
    set(`${axis}_expo`, rates[axis].expo);
    set(`${axis}_srate`, rates[axis].superRate);
  }
  const diameter = propellerDiameterMm(parts.propeller);
  if (diameter && diameter > LARGE_PROPELLER_MM) {
    set('simplified_master_multiplier', 80);
    add('simplified_tuning apply');
    notes.push('Büyük pervane için PID %80 ile başlar. Bu bir başlangıç değeridir, uçarak ayarlanır.');
  } else {
    notes.push('PID değerleri Betaflight’ın kendi başlangıç değerleridir.');
  }
  add('', 'batch end', 'save');
  if (!bidirectional) {
    notes.push('Motor devri okunmuyor. ESC’de Bluejay, AM32 ya da BLHeli_32 varsa çift yönlü DShot’ı aç.');
  }
  return { text: lines.join('\n'), lines, version, notes, protocol, bidirectional };
}

// Betaflight writes pins as A08, the board files as PA8. RP2350 pins have no port letter there.
function resourcePin(pin) {
  return `${pin[1]}${pin.slice(2).padStart(2, '0')}`;
}

function addPorts({ wiring, isNew, add, set, notes }) {
  const { assignments } = wiring.ports;
  const video = wiring.parts.video;
  if (isNew) {
    const names = [
      ['receiver', 'rx_uart'],
      ['gps', 'gps_uart'],
      ['digitalVideo', 'osd_uart'],
      ['videoControl', 'vtx_uart'],
      ['escTelemetry', 'esc_sensor_uart'],
    ];
    // Clear the defaults first, so that no port is claimed twice for a moment.
    for (const [, setting] of names) {
      set(setting, 'NONE');
    }
    for (const [need, setting] of names) {
      if (assignments[need]) {
        set(setting, assignments[need].id);
      }
    }
    if (assignments.videoControl) {
      set('vtx_type', video.control === 'Tramp' ? 'TRAMP' : 'SMARTAUDIO');
    }
    if (assignments.escTelemetry) {
      add('feature ESC_SENSOR');
    }
    return;
  }
  const entries = [
    [assignments.receiver, PORT_BITS.receiver],
    [assignments.gps, PORT_BITS.gps],
    [assignments.digitalVideo, PORT_BITS.vtxMsp + PORT_BITS.msp],
    [assignments.videoControl, video?.control === 'Tramp' ? PORT_BITS.tramp : PORT_BITS.smartAudio],
    [assignments.escTelemetry, PORT_BITS.escTelemetry],
  ];
  for (const [uart, bits] of entries) {
    if (!uart) {
      continue;
    }
    const index = Number(uart.id.replace('UART', '')) - 1;
    if (index < 0) {
      notes.push('Bu kart Betaflight 4.5 ile çalışmaz, 2026.12 seç.');
      continue;
    }
    add(`serial ${index} ${bits} 115200 57600 0 115200`);
  }
  if (assignments.escTelemetry) {
    add('feature ESC_SENSOR');
  }
}

function addReceiver(receiver, set, add) {
  if (!receiver) {
    return;
  }
  set('serialrx_provider', receiver.protocol);
  set('serialrx_inverted', 'OFF');
  set('serialrx_halfduplex', ['SRXL2', 'FPORT'].includes(receiver.protocol) ? 'ON' : 'OFF');
  add('map AETR1234');
}

function hasGpsRescue(parts, ports) {
  return Boolean(parts.gps && ports.assignments.gps);
}

function addFailsafe({ parts, ports, set, notes }) {
  set('failsafe_delay', 15);
  // GPS rescue has to be tested by the pilot first, so the safe start is DROP.
  set('failsafe_procedure', 'DROP');
  if (hasGpsRescue(parts, ports)) {
    set('gps_rescue_min_sats', 8);
    set('gps_rescue_return_alt', 30);
    notes.push('GPS ile dönüş AUX3 orta konumda. Açık alanda dene, çalışınca “failsafe_procedure = GPS-RESCUE” yap.');
  }
}

function addModes(parts, ports, add) {
  let index = 0;
  for (const range of DEFAULT_MODE_RANGES) {
    if (range.mode === 'GPS_RESCUE' && !hasGpsRescue(parts, ports)) {
      continue;
    }
    if (range.mode === 'BEEPER' && !parts.buzzer) {
      continue;
    }
    // The CLI counts aux channels from zero.
    add(`aux ${index} ${MODE_IDS[range.mode]} ${range.aux - 1} ${range.start} ${range.end} 0 0`);
    index += 1;
  }
}
