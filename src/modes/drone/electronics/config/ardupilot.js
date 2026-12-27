// Writes an ArduPilot Copter 4.7 parameter file that matches the wiring.
// Names and value lists come from the Copter 4.7.3 source. The filter and thrust formulas
// are those of the Mission Planner "Initial Tune Parameters" page.
import { chooseMotorProtocol } from '../checks.js';
import { cellVoltages, propellerDiameterMm } from '../resolve.js';
import { currentScale } from './betaflight.js';

const PWM_TYPES = { PWM: 0, OneShot: 1, OneShot125: 2, DShot150: 4, DShot300: 5, DShot600: 6, DShot1200: 7 };
const SERIAL_PROTOCOLS = { receiver: 23, gps: 5, digitalVideo: 42, escTelemetry: 16, smartAudio: 37, tramp: 44 };
const HALF_DUPLEX = 4;
const FIRST_MOTOR_FUNCTION = 33;
const TAIL_SERVO_FUNCTION = 39;
const MM_PER_INCH = 25.4;
const GPS_TYPE_AUTO = 1;
const GPS_TYPE_DRONECAN = 9;

function round(value, digits = 0) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** Filter and thrust values from the propeller diameter in inches. */
export function initialTune(inches) {
  const filter = Math.max(20, round(289.22 * inches ** -0.838));
  const yaw = Math.max(8000, round((-900 * inches + 36000) / 100) * 100);
  const rollPitch = Math.max(
    10000,
    round((-2.613267 * inches ** 3 + 343.39216 * inches ** 2 - 15083.7121 * inches + 235771) / 100) * 100,
  );
  return {
    gyroFilter: filter,
    rateFilter: Math.max(10, round(filter / 2)),
    // 4.7 stores these in deg/s/s; the formulas give hundredths.
    yawAcceleration: round(yaw / 100),
    rollPitchAcceleration: round(rollPitch / 100),
    thrustExpo: Math.min(round(0.15686 * Math.log(inches) + 0.23693, 2), 0.8),
  };
}

/** Returns { text, parameters, notes }. */
export function generateArdupilotParameters(wiring) {
  if (!wiring.complete) {
    throw new Error('The design is not complete');
  }
  const { parts, layout } = wiring;
  const board = parts.flightController;
  if (!board.ardupilotBoard) {
    throw new Error(`${board.name} has no ArduPilot build`);
  }
  const parameters = {};
  const notes = [];
  parameters.FRAME_CLASS = layout.frameClass;
  parameters.FRAME_TYPE = layout.frameType;
  for (const motor of layout.motors) {
    parameters[`SERVO${motor.number}_FUNCTION`] = FIRST_MOTOR_FUNCTION + motor.firmwareNumber - 1;
  }
  if (layout.needsServo) {
    parameters[`SERVO${layout.motors.length + 1}_FUNCTION`] = TAIL_SERVO_FUNCTION;
  }
  addMotorProtocol(wiring, parameters, notes);
  addTune(parts, parameters, notes);
  addBattery(wiring, parameters, notes);
  addSerial(wiring, parameters, notes);
  addNavigation(parts, parameters, notes);
  addControls(parts, parameters);
  const header = [
    '# ArduPilot Copter 4.7 parametreleri',
    `# Kart: ${board.ardupilotBoard}`,
    '# Pervaneler sökülüyken yükle, sonra kartı yeniden başlat.',
  ];
  const lines = Object.entries(parameters).map(([name, value]) => `${name},${value}`);
  notes.push('İvme ölçer, pusula ve kumanda ayarını (kalibrasyon) yazılımda elle yapman gerekir.');
  return { text: [...header, ...lines, ''].join('\n'), parameters, notes };
}

function addMotorProtocol(wiring, parameters, notes) {
  const { parts } = wiring;
  const esc = wiring.components.find(component => component.kind === 'esc').item;
  const protocol = parts.extras.motorProtocol ?? chooseMotorProtocol(esc, parts.flightController);
  parameters.MOT_PWM_TYPE = PWM_TYPES[protocol] ?? 0;
  if (!protocol.startsWith('DShot')) {
    notes.push('ESC sayısal sinyal almıyor. Pervane sökülüyken ESC kalibrasyonu yap.');
    return;
  }
  parameters.SERVO_BLH_AUTO = 1;
  parameters.SERVO_BLH_POLES = parts.motor.poles ?? 14;
  parameters.SERVO_DSHOT_ESC = /BLHeli_S|Bluejay/i.test(esc.firmware ?? '') ? 2 : 1;
}

function addTune(parts, parameters, notes) {
  const diameter = propellerDiameterMm(parts.propeller);
  if (!diameter) {
    return;
  }
  const tune = initialTune(diameter / MM_PER_INCH);
  parameters.INS_GYRO_FILTER = tune.gyroFilter;
  parameters.ATC_RAT_RLL_FLTT = tune.rateFilter;
  parameters.ATC_RAT_RLL_FLTD = tune.rateFilter;
  parameters.ATC_RAT_PIT_FLTT = tune.rateFilter;
  parameters.ATC_RAT_PIT_FLTD = tune.rateFilter;
  parameters.ATC_RAT_YAW_FLTT = tune.rateFilter;
  parameters.ATC_ACC_R_MAX = tune.rollPitchAcceleration;
  parameters.ATC_ACC_P_MAX = tune.rollPitchAcceleration;
  parameters.ATC_ACC_Y_MAX = tune.yawAcceleration;
  parameters.MOT_THST_EXPO = tune.thrustExpo;
  notes.push('PID değerleri ArduPilot’un başlangıç değerleridir. Sakin havada AutoTune ile iyileştir.');
}

function addBattery(wiring, parameters, notes) {
  const { parts } = wiring;
  const cell = cellVoltages(parts.battery.chemistry);
  const { cells, capacity } = parts.battery;
  const canReturn = Boolean(parts.gps);
  const scale = currentScale(wiring);
  parameters.BATT_MONITOR = scale || wiring.powerModule ? 4 : 3;
  if (scale) {
    // The Betaflight scale is 0.1 mV per amp; ArduPilot wants amps per volt.
    parameters.BATT_AMP_PERVLT = round(10000 / scale, 2);
  }
  if (wiring.powerModule) {
    notes.push('Güç modülünün volt ve akım çarpanlarını (BATT_VOLT_MULT, BATT_AMP_PERVLT) kendi belgesinden yaz.');
  }
  parameters.BATT_CAPACITY = Math.round(capacity);
  parameters.BATT_ARM_VOLT = round(cells * (cell.warning + 0.1), 1);
  parameters.BATT_LOW_VOLT = round(cells * cell.warning, 1);
  parameters.BATT_CRT_VOLT = round(cells * cell.empty, 1);
  parameters.BATT_FS_LOW_ACT = canReturn ? 2 : 1;
  parameters.BATT_FS_CRT_ACT = 1;
  parameters.MOT_BAT_VOLT_MAX = round(cells * cell.full, 1);
  parameters.MOT_BAT_VOLT_MIN = round(cells * cell.empty, 1);
}

function addSerial(wiring, parameters, notes) {
  const { parts, ports } = wiring;
  const order = parts.flightController.serialOrder ?? [];
  for (const [need, uart] of Object.entries(ports.assignments)) {
    const index = order.indexOf(uart.id);
    if (index < 0) {
      notes.push(`${uart.id} bu kartın ArduPilot yazılımında seri port olarak açık değil. Belgesine bak.`);
      continue;
    }
    let protocol = SERIAL_PROTOCOLS[need];
    if (need === 'videoControl') {
      protocol = parts.video.control === 'Tramp' ? SERIAL_PROTOCOLS.tramp : SERIAL_PROTOCOLS.smartAudio;
      parameters[`SERIAL${index}_OPTIONS`] = HALF_DUPLEX;
      parameters.VTX_ENABLE = 1;
    }
    if (need === 'receiver' && ['SRXL2', 'FPORT'].includes(parts.receiver.protocol)) {
      parameters[`SERIAL${index}_OPTIONS`] = HALF_DUPLEX;
    }
    parameters[`SERIAL${index}_PROTOCOL`] = protocol;
  }
  if (ports.assignments.digitalVideo) {
    parameters.OSD_TYPE = 5;
  } else if (parts.video && parts.flightController.osd) {
    parameters.OSD_TYPE = 1;
  }
}

function addNavigation(parts, parameters, notes) {
  const { gps } = parts;
  parameters.COMPASS_ENABLE = gps?.compass ? 1 : 0;
  if (!gps) {
    parameters.GPS1_TYPE = 0;
    notes.push('GPS yok: yalnız Stabilize ve AltHold uçulur, eve dönüş çalışmaz.');
    return;
  }
  const usesCan = !gps.interface.includes('UART');
  parameters.GPS1_TYPE = usesCan ? GPS_TYPE_DRONECAN : GPS_TYPE_AUTO;
  if (usesCan) {
    parameters.CAN_P1_DRIVER = 1;
  }
  parameters.RTL_ALT_M = 30;
  if (!gps.compass) {
    notes.push('GPS’te pusula yok. Yön, hareket başlayınca bulunur; kalkıştan hemen sonra Loiter’a geçme.');
  }
}

function addControls(parts, parameters) {
  const canReturn = Boolean(parts.gps);
  parameters.FS_THR_ENABLE = canReturn ? 1 : 3;
  parameters.FS_THR_VALUE = 975;
  parameters.RSSI_TYPE = 3;
  // Channel 5 arms, channel 6 selects the flight mode, channel 8 returns home.
  parameters.RC5_OPTION = 153;
  parameters.FLTMODE_CH = 6;
  parameters.FLTMODE1 = 0;
  parameters.FLTMODE4 = 2;
  parameters.FLTMODE6 = canReturn ? 5 : 2;
  if (canReturn) {
    parameters.RC8_OPTION = 4;
  }
}
