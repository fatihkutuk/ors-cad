// Parts of the reference circuit with real manufacturer part numbers and KiCad footprint names.
// Pin tables come from the data sheets and the KiCad symbol library.

const YAGEO = 'Yageo';
const SAMSUNG = 'Samsung Electro-Mechanics';
const R0402 = 'Resistor_SMD:R_0402_1005Metric';
const C0402 = 'Capacitor_SMD:C_0402_1005Metric';
const C0603 = 'Capacitor_SMD:C_0603_1608Metric';
const C0805 = 'Capacitor_SMD:C_0805_2012Metric';
const C1206 = 'Capacitor_SMD:C_1206_3216Metric';

export const RESISTORS = {
  27: { mpn: 'RC0402FR-0727RL', manufacturer: YAGEO, footprint: R0402 },
  33: { mpn: 'RC0402FR-0733RL', manufacturer: YAGEO, footprint: R0402 },
  75: { mpn: 'RC0402FR-0775RL', manufacturer: YAGEO, footprint: R0402 },
  330: { mpn: 'RC0402FR-07330RL', manufacturer: YAGEO, footprint: R0402 },
  '1k': { mpn: 'RC0402FR-071KL', manufacturer: YAGEO, footprint: R0402 },
  '2.2k': { mpn: 'RC0402FR-072K2L', manufacturer: YAGEO, footprint: R0402 },
  '5.1k': { mpn: 'RC0402FR-075K1L', manufacturer: YAGEO, footprint: R0402 },
  '10k': { mpn: 'RC0402FR-0710KL', manufacturer: YAGEO, footprint: R0402 },
  '24.9k': { mpn: 'RC0402FR-0724K9L', manufacturer: YAGEO, footprint: R0402 },
  '100k': { mpn: 'RC0402FR-07100KL', manufacturer: YAGEO, footprint: R0402 },
};

export const CAPACITORS_SMD = {
  '12pF': { mpn: 'CL05C120JB5NNNC', manufacturer: SAMSUNG, footprint: C0402, volts: 50 },
  '15pF': { mpn: 'CL05C150JB5NNNC', manufacturer: SAMSUNG, footprint: C0402, volts: 50 },
  '27pF': { mpn: 'CL05C270JB5NNNC', manufacturer: SAMSUNG, footprint: C0402, volts: 50 },
  '10nF': { mpn: 'CL05B103KB5NNNC', manufacturer: SAMSUNG, footprint: C0402, volts: 50 },
  '100nF': { mpn: 'CL05B104KO5NNNC', manufacturer: SAMSUNG, footprint: C0402, volts: 16 },
  '220nF/50V': { mpn: 'GRM188R71H224KAC4D', manufacturer: 'Murata', footprint: C0603, volts: 50 },
  '1uF': { mpn: 'CL05A105KO5NNNC', manufacturer: SAMSUNG, footprint: C0402, volts: 16 },
  '2.2uF': { mpn: 'CL05A225MQ5NSNC', manufacturer: SAMSUNG, footprint: C0402, volts: 6.3 },
  '4.7uF': { mpn: 'CL05A475MP5NRNC', manufacturer: SAMSUNG, footprint: C0402, volts: 10 },
  '10uF': { mpn: 'CL10A106KP8NNNC', manufacturer: SAMSUNG, footprint: C0603, volts: 10 },
  '22uF/25V': { mpn: 'CL21A226MAQNNNE', manufacturer: SAMSUNG, footprint: C0805, volts: 25 },
  '10uF/50V': { mpn: 'CL31A106KBHNNNE', manufacturer: SAMSUNG, footprint: C1206, volts: 50 },
};

export const SEMICONDUCTORS = {
  schottky: {
    name: 'PMEG3010EJ',
    mpn: 'PMEG3010EJ,115',
    manufacturer: 'Nexperia',
    footprint: 'Diode_SMD:D_SOD-323F',
    drop: 0.45,
  },
  tvs: { name: 'SMBJ26A', mpn: 'SMBJ26A', manufacturer: 'Littelfuse', footprint: 'Diode_SMD:D_SMB' },
  mosfet: { name: 'BSS138', mpn: 'BSS138', manufacturer: 'onsemi', footprint: 'Package_TO_SOT_SMD:SOT-23' },
  led: { name: 'LED yeşil', mpn: 'LTST-C190GKT', manufacturer: 'Lite-On', footprint: 'LED_SMD:LED_0603_1608Metric' },
};

export const MAGNETICS = {
  buck: {
    name: '8.2uH',
    mpn: 'XAL6060-822MEC',
    manufacturer: 'Coilcraft',
    footprint: 'Inductor_SMD:L_Coilcraft_XAL6060-XXX',
  },
  core: {
    name: '3.3uH',
    mpn: 'AOTA-B201610S3R3-101-T',
    manufacturer: 'Abracon',
    footprint: 'Inductor_SMD:L_0806_2016Metric',
  },
  bead: {
    name: '600R@100MHz',
    mpn: 'BLM18AG601SN1D',
    manufacturer: 'Murata',
    footprint: 'Inductor_SMD:L_0603_1608Metric',
  },
};

export const CRYSTALS = {
  8: {
    name: '8MHz',
    mpn: 'ABM3B-8.000MHZ-10-1-U-T',
    manufacturer: 'Abracon',
    footprint: 'Crystal:Crystal_SMD_Abracon_ABM3B-4Pin_5.0x3.2mm',
    load: '12pF',
  },
  12: {
    name: '12MHz',
    mpn: 'ABM8-272-T3',
    manufacturer: 'Abracon',
    footprint: 'Crystal:Crystal_SMD_3225-4Pin_3.2x2.5mm',
    load: '15pF',
  },
  27: {
    name: '27MHz',
    mpn: 'ABM8-27.000MHZ-B2-T',
    manufacturer: 'Abracon',
    footprint: 'Crystal:Crystal_SMD_3225-4Pin_3.2x2.5mm',
    load: '27pF',
  },
};

/** Connectors by contact count: JST SH, 1 mm pitch, the usual one on flight controllers. */
export function headerPart(count) {
  const digits = String(count).padStart(2, '0');
  return {
    mpn: `SM${digits}B-SRSS-TB(LF)(SN)`,
    manufacturer: 'JST',
    footprint: `Connector_JST:JST_SH_SM${digits}B-SRSS-TB_1x${digits}-1MP_P1.00mm_Horizontal`,
  };
}
/** Rated current of one JST SH contact in amps. */
export const HEADER_CONTACT_CURRENT = 1;

export const IMUS = {
  'ICM-42688-P': {
    id: 'ICM-42688-P',
    name: 'ICM-42688-P',
    mpn: 'ICM-42688-P',
    manufacturer: 'TDK InvenSense',
    footprint: 'Package_LGA:Bosch_LGA-14_3x2.5mm_P0.5mm',
    description: 'Düşük gürültülü. Betaflight ve ArduPilot tanır.',
    pins: {
      miso: 1,
      int: 4,
      vddio: 5,
      ground: [6, 7],
      vdd: 8,
      clkin: 9,
      cs: 12,
      sck: 13,
      mosi: 14,
      open: [2, 3, 10, 11],
      high: [],
    },
    betaflight: 'ICM42688P',
    current: 1,
    sources: [
      {
        title: 'TDK ICM-42688-P product page',
        url: 'https://invensense.tdk.com/products/motion-tracking/6-axis/icm-42688-p/',
      },
    ],
  },
  BMI270: {
    id: 'BMI270',
    name: 'BMI270',
    mpn: 'BMI270',
    manufacturer: 'Bosch Sensortec',
    footprint: 'Package_LGA:Bosch_LGA-14_3x2.5mm_P0.5mm',
    description: 'Yaygın ve ucuz. Titreşime dayanıklı.',
    pins: {
      miso: 1,
      int: 4,
      vddio: 5,
      ground: [6, 7],
      vdd: 8,
      clkin: null,
      cs: 12,
      sck: 13,
      mosi: 14,
      open: [9, 10, 11],
      high: [2, 3],
    },
    betaflight: 'BMI270',
    current: 1,
    sources: [
      { title: 'Bosch BMI270 data sheet', url: 'https://www.bosch-sensortec.com/products/motion-sensors/imus/bmi270/' },
    ],
  },
};
