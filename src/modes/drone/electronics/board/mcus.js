// The microcontrollers that the board designer offers.
// Pin numbers and functions: ST device description files and data sheets, RP2350 data sheet.
import { RP2350A_PINS, STM32F405_PINS, STM32F722_PINS, STM32H743_PINS } from './mcu-pins.js';

// DMA streams of the STM32F4 and F7 timers: channel -> [controller, stream] choices.
// Source: reference manuals RM0090 and RM0431, as listed in dma_reqmap_mcu.c of Betaflight.
const F4_TIMER_DMA = {
  TIM1_CH1: ['2-6', '2-1', '2-3'],
  TIM1_CH2: ['2-6', '2-2'],
  TIM1_CH3: ['2-6'],
  TIM1_CH4: ['2-4'],
  TIM2_CH1: ['1-5'],
  TIM2_CH2: ['1-6'],
  TIM2_CH3: ['1-1'],
  TIM2_CH4: ['1-7', '1-6'],
  TIM3_CH1: ['1-4'],
  TIM3_CH2: ['1-5'],
  TIM3_CH3: ['1-7'],
  TIM3_CH4: ['1-2'],
  TIM4_CH1: ['1-0'],
  TIM4_CH2: ['1-3'],
  TIM4_CH3: ['1-7'],
  TIM5_CH1: ['1-2'],
  TIM5_CH2: ['1-4'],
  TIM5_CH3: ['1-0'],
  TIM5_CH4: ['1-1', '1-3'],
  TIM8_CH1: ['2-2'],
  TIM8_CH2: ['2-2', '2-3'],
  TIM8_CH3: ['2-2', '2-4'],
  TIM8_CH4: ['2-7'],
};

const ST_COMMON = {
  manufacturer: 'STMicroelectronics',
  family: 'stm32',
  spi: ['SPI1', 'SPI2', 'SPI3'],
  i2c: ['I2C1', 'I2C2', 'I2C3'],
  resetPin: 'NRST',
  usbPins: { dm: 'PA11', dp: 'PA12' },
  debugPins: { data: 'PA13', clock: 'PA14' },
  crystal: { frequency: 8, pins: ['PH0', 'PH1'] },
};

export const MCUS = {
  STM32F405: {
    ...ST_COMMON,
    id: 'STM32F405',
    name: 'STM32F405RGT6',
    mpn: 'STM32F405RGT6',
    package: 'LQFP-64',
    footprint: 'Package_QFP:LQFP-64_10x10mm_P0.5mm',
    description: '168 MHz. En çok kullanılan, belgesi bol işlemci.',
    pins: STM32F405_PINS,
    uarts: ['UART1', 'UART2', 'UART3', 'UART4', 'UART5', 'UART6'],
    // PB2 is BOOT1: it must be low at reset, so it carries only a pull-down.
    reserved: ['PB2', 'PC13', 'PC14', 'PC15'],
    bootLowPins: ['PB2'],
    timerDma: F4_TIMER_DMA,
    adcDma: ['2-0', '2-4'],
    supply: {
      vdd: [19, 32, 48, 64],
      ground: [18, 63],
      analogSupply: [13],
      analogGround: [12],
      backup: [1],
      core: [31, 47],
      reset: 7,
      boot: 60,
    },
    coreCapacitor: '2.2uF',
    current33: 120,
    ioTolerant: 5,
    sources: [
      { title: 'ST DS8626 STM32F405xx data sheet', url: 'https://www.st.com/resource/en/datasheet/stm32f405rg.pdf' },
    ],
  },
  STM32F722: {
    ...ST_COMMON,
    id: 'STM32F722',
    name: 'STM32F722RET6',
    mpn: 'STM32F722RET6',
    package: 'LQFP-64',
    footprint: 'Package_QFP:LQFP-64_10x10mm_P0.5mm',
    description: '216 MHz. Belleği 512 KB: ArduPilot sığmaz, Betaflight kullanılır.',
    pins: STM32F722_PINS,
    uarts: ['UART1', 'UART2', 'UART3', 'UART4', 'UART5', 'UART6'],
    reserved: ['PC13', 'PC14', 'PC15'],
    bootLowPins: [],
    timerDma: F4_TIMER_DMA,
    adcDma: ['2-0', '2-4'],
    supply: {
      vdd: [19, 32, 48, 64],
      ground: [18, 31, 47, 63],
      analogSupply: [13],
      analogGround: [12],
      backup: [1],
      core: [30],
      reset: 7,
      boot: 60,
    },
    coreCapacitor: '4.7uF',
    current33: 180,
    ioTolerant: 5,
    sources: [
      { title: 'ST DS11853 STM32F722xx data sheet', url: 'https://www.st.com/resource/en/datasheet/stm32f722re.pdf' },
    ],
  },
  STM32H743: {
    ...ST_COMMON,
    id: 'STM32H743',
    name: 'STM32H743VIT6',
    mpn: 'STM32H743VIT6',
    package: 'LQFP-100',
    footprint: 'Package_QFP:LQFP-100_14x14mm_P0.5mm',
    description: '480 MHz. En güçlüsü; ArduPilot’un tamamı sığar.',
    pins: STM32H743_PINS,
    uarts: ['UART1', 'UART2', 'UART3', 'UART4', 'UART5', 'UART6', 'UART7', 'UART8'],
    reserved: ['PC13', 'PC14', 'PC15'],
    bootLowPins: [],
    // The H7 request multiplexer can route any timer to any stream.
    timerDma: null,
    adcDma: [],
    supply: {
      vdd: [11, 27, 50, 75, 100],
      ground: [10, 26, 49, 74, 99],
      analogSupply: [20, 21],
      analogGround: [19],
      backup: [6],
      core: [48, 73],
      reset: 14,
      boot: 94,
    },
    coreCapacitor: '2.2uF',
    current33: 350,
    ioTolerant: 5,
    sources: [
      { title: 'ST DS12110 STM32H743xI data sheet', url: 'https://www.st.com/resource/en/datasheet/stm32h743vi.pdf' },
    ],
  },
  RP2350: {
    id: 'RP2350',
    name: 'RP2350A',
    mpn: 'RP2350A',
    manufacturer: 'Raspberry Pi',
    family: 'rp2350',
    package: 'QFN-60',
    footprint: 'Package_DFN_QFN:QFN-60-1EP_7x7mm_P0.4mm_EP3.4x3.4mm',
    description: '150 MHz, iki çekirdek. Ucuz ama yalnız 2 seri portu var; Betaflight desteği yeni.',
    pins: RP2350A_PINS,
    spi: ['SPI0', 'SPI1'],
    i2c: ['I2C0', 'I2C1'],
    uarts: ['UART0', 'UART1'],
    reserved: [],
    bootLowPins: [],
    timerDma: null,
    adcDma: [],
    usesPio: true,
    crystal: { frequency: 12 },
    resetPin: 'RUN',
    current33: 120,
    ioTolerant: 5,
    sources: [
      { title: 'RP2350 data sheet', url: 'https://datasheets.raspberrypi.com/rp2350/rp2350-datasheet.pdf' },
      {
        title: 'Hardware design with RP2350',
        url: 'https://datasheets.raspberrypi.com/rp2350/hardware-design-with-rp2350.pdf',
      },
    ],
  },
};

/** Functions of one pin as a list. */
export function pinFunctions(mcu, pinName) {
  const entry = mcu.pins[pinName];
  return entry ? entry[1].split(' ').filter(Boolean) : [];
}

export function pinNumber(mcu, pinName) {
  return mcu.pins[pinName][0];
}

/** Every pin that offers a function. */
export function pinsWith(mcu, functionName) {
  return Object.keys(mcu.pins).filter(pin => pinFunctions(mcu, pin).includes(functionName));
}
