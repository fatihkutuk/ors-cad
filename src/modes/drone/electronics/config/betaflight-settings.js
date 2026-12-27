// The Betaflight settings that the generator writes, with their limits.
// Names, ranges and choices come from settings.c of Betaflight 2026.12.2 and 4.5.2.

const ON_OFF = ['OFF', 'ON'];
const PORT = /^(NONE|VCP|UART\d{1,2}|LPUART1|SOFT[12])$/;

const COMMON = {
  motor_pwm_protocol: [
    'PWM',
    'ONESHOT125',
    'ONESHOT42',
    'MULTISHOT',
    'BRUSHED',
    'DSHOT150',
    'DSHOT300',
    'DSHOT600',
    'PROSHOT1000',
    'DISABLED',
  ],
  dshot_bidir: ON_OFF,
  motor_poles: [4, 255],
  motor_kv: [1, 40000],
  yaw_motors_reversed: ON_OFF,
  serialrx_provider: ['SBUS', 'IBUS', 'CRSF', 'FPORT', 'SRXL2', 'GHST', 'SUMD', 'SPEK2048'],
  serialrx_inverted: ON_OFF,
  serialrx_halfduplex: ON_OFF,
  gps_provider: ['NMEA', 'UBLOX', 'MSP'],
  gps_auto_config: ON_OFF,
  osd_displayport_device: ['NONE', 'AUTO', 'MAX7456', 'MSP', 'FRSKYOSD'],
  bat_capacity: [0, 20000],
  vbat_max_cell_voltage: [100, 500],
  vbat_full_cell_voltage: [100, 500],
  vbat_min_cell_voltage: [100, 500],
  vbat_warning_cell_voltage: [100, 500],
  ibata_scale: [-16000, 16000],
  battery_meter: ['NONE', 'ADC', 'ESC'],
  current_meter: ['NONE', 'ADC', 'VIRTUAL', 'ESC', 'MSP'],
  failsafe_delay: [1, 200],
  failsafe_procedure: ['AUTO-LAND', 'DROP', 'GPS-RESCUE'],
  gps_rescue_min_sats: [5, 50],
  gps_rescue_return_alt: [2, 255],
  rates_type: ['BETAFLIGHT', 'RACEFLIGHT', 'KISS', 'ACTUAL', 'QUICK'],
  roll_rc_rate: [1, 255],
  pitch_rc_rate: [1, 255],
  yaw_rc_rate: [1, 255],
  roll_expo: [0, 100],
  pitch_expo: [0, 100],
  yaw_expo: [0, 100],
  roll_srate: [0, 255],
  pitch_srate: [0, 255],
  yaw_srate: [0, 255],
  simplified_master_multiplier: [0, 200],
  craft_name: /^[A-Za-z0-9 _-]{1,16}$/,
};

const PORT_SETTINGS = {
  rx_uart: PORT,
  gps_uart: PORT,
  vtx_uart: PORT,
  osd_uart: PORT,
  esc_sensor_uart: PORT,
  vtx_type: ['NONE', 'RTC6705', 'SMARTAUDIO', 'TRAMP', 'MSP'],
};

export const BETAFLIGHT_VERSIONS = {
  2026.12: { label: 'Betaflight 2026.12', settings: { ...COMMON, ...PORT_SETTINGS } },
  4.5: { label: 'Betaflight 4.5', settings: COMMON },
};

const COMMAND_PATTERNS = [
  /^#.*$/,
  /^$/,
  /^batch (start|end)$/,
  /^defaults nosave$/,
  /^(save|simplified_tuning apply)$/,
  /^mixer (TRI|QUADP|QUADX|HEX6X|OCTOX8|OCTOFLATX)$/,
  /^feature -?(RX_SERIAL|GPS|TELEMETRY|LED_STRIP|OSD|AIRMODE|ESC_SENSOR|ANTI_GRAVITY)$/,
  /^map (AETR|TAER)1234$/,
  /^resource (MOTOR|SERVO) \d+ ([A-I]\d{2}|NONE)$/,
  /^aux \d+ \d+ \d+ \d+ \d+ [01] \d+$/,
  /^profile \d$/,
  /^rateprofile \d$/,
];
const SERIAL_PATTERN = /^serial \d+ \d+ \d+ \d+ \d+ \d+$/;

/** Checks every line of a dump. Returns the lines that the firmware would refuse. */
export function validateBetaflightDump(text, version = '2026.12') {
  const { settings } = BETAFLIGHT_VERSIONS[version];
  const problems = [];
  for (const line of text.split('\n')) {
    const match = /^set ([a-z0-9_]+) = (.+)$/.exec(line);
    if (match) {
      const [, name, value] = match;
      const rule = settings[name];
      if (!rule) {
        problems.push({ line, reason: 'unknown setting' });
      } else if (!accepts(rule, value)) {
        problems.push({ line, reason: 'value out of range' });
      }
      continue;
    }
    const isSerial = version === '4.5' && SERIAL_PATTERN.test(line);
    if (!isSerial && !COMMAND_PATTERNS.some(pattern => pattern.test(line))) {
      problems.push({ line, reason: 'unknown command' });
    }
  }
  return problems;
}

function accepts(rule, value) {
  if (rule instanceof RegExp) {
    return rule.test(value);
  }
  if (typeof rule[0] === 'string') {
    return rule.includes(value);
  }
  const number = Number(value);
  return Number.isInteger(number) && number >= rule[0] && number <= rule[1];
}
