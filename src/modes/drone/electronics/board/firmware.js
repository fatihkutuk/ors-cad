// Turns a designed board into a catalogue item for the wiring engine,
// and writes the pin part of a Betaflight board definition.
import { usedUarts } from './designer.js';
import { IMUS } from './parts.js';

const ROLES = ['receiver', 'gps', 'digitalVideo'];
const LOGGING = { none: null, flash: '16MB', sdcard: 'microSD' };
const BOARD_AREA_MASS = 0.0075;
const EDGE = 6;

/** The board as a flight controller that a design can use as a custom object. */
export function toFlightController(board) {
  const { config, mcu, pins } = board;
  const side = config.mount + EDGE;
  const motorPins = [];
  for (let number = 1; number <= config.motors; number += 1) {
    motorPins.push(pins[`MOTOR${number}`].pin);
  }
  return {
    id: 'custom-board',
    kind: 'flightController',
    name: config.name,
    custom: true,
    mass: Math.round(side * side * BOARD_AREA_MASS * 10) / 10,
    massEstimated: true,
    mcu: config.mcu,
    mount: [config.mount, config.mount],
    hole: config.mount === 30.5 ? 4 : 3,
    size: [side, side, 7],
    directBattery: true,
    minCells: 3,
    maxCells: config.maxCells,
    bec: [{ voltage: 5, current: 2.4 }],
    imu: config.imu,
    barometer: config.barometer ? 'DPS310' : null,
    logging: LOGGING[config.logging],
    osd: config.osd,
    escConnector: 'SH1.0 8-pin',
    connectors: ['SH1.0', 'USB-C'],
    escBuiltIn: null,
    motorOutputs: config.motors,
    motorPins,
    uarts: usedUarts(pins).map((id, index) => ({ id, tx: true, rx: true, role: ROLES[index] ?? null })),
    i2c: ['I2C1'],
    ledStrip: config.ledStrip,
    buzzer: config.buzzer,
    currentScale: null,
    // No firmware knows this board until somebody writes and tests a definition for it.
    betaflightTarget: null,
    ardupilotBoard: null,
    serialOrder: [],
    sources: [],
    confidence: 'typical',
  };
}

/** Pin lines of a Betaflight config.h. The timer map and the tests are left to the person who builds it. */
export function toBetaflightPins(board) {
  const { config, mcu, pins, buses } = board;
  const lines = [
    '// Taslak. Uretilmedi, denenmedi. TIMER_PIN_MAPPING ve DMA satirlarini sen tamamla.',
    '#pragma once',
    '',
  ];
  const define = (name, value = '') => lines.push(`#define ${name} ${value}`.trimEnd());
  const pinName = signal => pins[signal].pin.replace(/^GP(\d+)$/, 'PA$1');
  define('FC_TARGET_MCU', mcu.id === 'RP2350' ? 'RP2350A' : mcu.id);
  define('BOARD_NAME', 'ORSBOARD');
  define('MANUFACTURER_ID', 'CUST');
  lines.push('');
  const imu = IMUS[config.imu].betaflight;
  define('USE_ACC');
  define('USE_GYRO');
  define(`USE_GYRO_SPI_${imu}`);
  define(`USE_ACC_SPI_${imu}`);
  if (config.barometer) {
    define('USE_BARO');
    define('USE_BARO_DPS310');
  }
  lines.push('');
  for (let number = 1; number <= config.motors; number += 1) {
    define(`MOTOR${number}_PIN`, pinName(`MOTOR${number}`));
  }
  if (config.buzzer) {
    define('BEEPER_PIN', pinName('BUZZER'));
    define('BEEPER_INVERTED');
  }
  if (config.ledStrip) {
    define('LED_STRIP_PIN', pinName('LED_STRIP'));
  }
  define('LED0_PIN', pinName('STATUS_LED'));
  for (const uart of usedUarts(pins)) {
    define(`${uart}_TX_PIN`, pinName(`${uart}_TX`));
    define(`${uart}_RX_PIN`, pinName(`${uart}_RX`));
  }
  const bus = buses.I2C;
  define(`${bus}_SCL_PIN`, pinName('I2C_SCL'));
  define(`${bus}_SDA_PIN`, pinName('I2C_SDA'));
  for (const group of ['GYRO', 'STORAGE', 'OSD']) {
    if (buses[group]) {
      define(`${buses[group]}_SCK_PIN`, pinName(`${group}_SCK`));
      define(`${buses[group]}_SDI_PIN`, pinName(`${group}_MISO`));
      define(`${buses[group]}_SDO_PIN`, pinName(`${group}_MOSI`));
    }
  }
  define('GYRO_1_SPI_INSTANCE', buses.GYRO);
  define('GYRO_1_CS_PIN', pinName('GYRO_CS'));
  define('GYRO_1_EXTI_PIN', pinName('GYRO_INT'));
  if (config.logging === 'flash') {
    define('FLASH_CS_PIN', pinName('STORAGE_CS'));
    define('FLASH_SPI_INSTANCE', buses.STORAGE);
  }
  if (config.logging === 'sdcard') {
    define('USE_SDCARD');
    define('USE_SDCARD_SPI');
    define('SDCARD_SPI_CS_PIN', pinName('STORAGE_CS'));
    define('SDCARD_SPI_INSTANCE', buses.STORAGE);
  }
  if (config.osd) {
    define('USE_MAX7456');
    define('MAX7456_SPI_CS_PIN', pinName('OSD_CS'));
    define('MAX7456_SPI_INSTANCE', buses.OSD);
  }
  define('ADC_VBAT_PIN', pinName('VBAT_SENSE'));
  if (config.currentSensor) {
    define('ADC_CURR_PIN', pinName('CURRENT_SENSE'));
  }
  if (mcu.id !== 'RP2350') {
    define('SYSTEM_HSE_MHZ', mcu.crystal.frequency);
  }
  return `${lines.join('\n')}\n`;
}
