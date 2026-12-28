// Hazır projeler: açılır açılmaz basılabilen, ölçüsü ve yazısı değiştirilebilen küçük tasarımlar.
import { setTemplates } from '../parts/mechanisms-core.js';
import '../parts/mechanisms.js';
let n = 0;
const T = '#9aabbb',
  M = '#4b86a6',
  Y = '#7f9f5c',
  S = '#c9a24b',
  G = '#66737f',
  C = '#a3abb5';
const d = (type, position = [0, 0, 0], p = {}, extra = {}) => ({
    id: `s${++n}`,
    type,
    position,
    rotation: [0, 0, 0],
    color: T,
    p,
    ...extra,
  }),
  hole = { operation: 'hole' };
export const TEMPLATES = [
  {
    name: 'Anahtar askısı',
    note: 'Duvara vidalanır, dört askı',
    build: () => [
      d(
        'group',
        [0, 0, 0],
        {},
        {
          name: 'Anahtar askısı',
          children: [
            d('box', [0, 0, 0], { x: 150, y: 46, z: 5, r: 6 }, { name: 'Levha' }),
            ...[-52, -17.5, 17.5, 52].flatMap((x, i) => [
              d('cylinder', [x, -9, 4], { d: 8, z: 24 }, { name: `Çubuk ${i + 1}` }),
              d('sphere', [x, -9, 22], { d: 13 }, { name: `Uç ${i + 1}` }),
            ]),
            d('text', [0, 11, 4.9], { caption: 'ANAHTARLAR', h: 12, z: 1.4 }, { name: 'Yazı' }),
            ...[-66, 66].map((x, i) =>
              d('countersunkHole', [x, 11, -2], { m: 4, z: 7.01 }, { name: `Vida deliği ${i + 1}`, ...hole }),
            ),
          ],
        },
      ),
    ],
  },
  {
    name: 'İsimli anahtarlık',
    note: 'Yazıyı değiştir, bas',
    build: () => [
      d('keychain', [0, 18, 0], { caption: 'ELİF' }, { name: 'Anahtarlık 1' }),
      d('keychain', [0, -18, 0], { caption: 'YUSUF', kind: 'anton' }, { name: 'Anahtarlık 2', color: M }),
    ],
  },
  {
    name: 'Arduino kutusu',
    note: 'Kapaklı, havalandırmalı, kablo açıklıklı',
    build: () => [d('boardBox', [0, 0, 0], {}, { name: 'Arduino Uno kutusu', color: M })],
  },
  {
    name: 'Çekmece düzeni',
    note: 'Gridfinity tabanı ve kutuları',
    build: () => [
      d('gridfinityBase', [-56, 50, 0], { nx: 2, ny: 2 }, { name: 'Taban', color: G }),
      d('gridfinityBin', [44, 70, 0], { nx: 2, ny: 1, b: 2, h: 4 }, { name: 'İkili kutu' }),
      d('gridfinityBin', [44, 22, 0], { nx: 2, ny: 1, b: 4, h: 4 }, { name: 'Dörtlü kutu', color: M }),
      d('gridfinityBin', [-77, -46, 0], { nx: 1, ny: 2, b: 1, h: 6 }, { name: 'Derin kutu', color: Y }),
      d('gridfinityBin', [0, -46, 0], { nx: 2, ny: 2, b: 3, h: 4 }, { name: 'Geniş kutu', color: S }),
    ],
  },
  {
    name: 'Boru bağlantı seti',
    note: '25 mm boru: dirsek, T, manşon, tapa',
    build: () => [
      d('elbow', [-55, 20, 0], {}, { name: 'Dirsek', color: M }),
      d('pipeTee', [5, 20, 0], {}, { name: 'T bağlantı', color: M }),
      d('pipeSleeve', [60, 20, 0], {}, { name: 'Manşon', color: M }),
      d('pipePlug', [60, -30, 0], {}, { name: 'Tapa', color: M }),
      d('pipeSaddle', [-15, -32, 0], { d: 25 }, { name: 'Boru sehpası' }),
    ],
  },
  {
    name: 'Pompa pano seti',
    note: '22 mm buton kutusu ve etiketleri',
    build: () => [
      d('buttonBox', [-28, 0, 0], { n: 2 }, { name: 'Buton kutusu', color: S }),
      ...['POMPA 1', 'START', 'STOP'].map((m, i) =>
        d('label', [66, 30 - i * 30, 0], { caption: m }, { name: `Etiket ${m}`, color: G }),
      ),
    ],
  },
  {
    name: 'Dişli düzeneği',
    note: 'Planet takımı, dişli ve kremayer',
    build: () => [
      d('planetarySet', [-42, 20, 0], {}, { name: 'Planet takımı' }),
      d('gear', [38, 22, 0], { z: 24 }, { name: 'Dişli', color: M }),
      d('gear', [76, 22, 0], { z: 12 }, { name: 'Küçük dişli', color: Y }),
      d('rack', [10, -38, 0], { n: 22 }, { name: 'Kremayer', color: S }),
    ],
  },
  {
    name: 'Yazıcı ayar seti',
    note: 'Küp, geçme payı, çıkıntı, köprü',
    build: () => [
      d('calibrationCube', [-60, 28, 0], {}, { name: 'Küp' }),
      d('toleranceTest', [15, 30, 0], {}, { name: 'Geçme payı', color: M }),
      d('overhangTest', [0, -18, 0], {}, { name: 'Çıkıntı', color: S }),
      d('bridgeTest', [0, -44, 0], {}, { name: 'Köprü', color: Y }),
    ],
  },
  {
    name: 'Raspberry Pi 5 kutusu',
    note: 'Konektör yerleri hazır, kapağı ayrı',
    build: () => [d('enclosure', [0, 0, 0], { board: 'pi5' }, { name: 'Pi 5 kutusu', color: M })],
  },
  {
    name: 'Peristaltik pompa',
    note: 'Motor, rulman ve hortumuyla tam set: Montajla, çalıştır',
    build: () => [
      d('peristalticBody', [-45, 0, 0], {}, { name: 'Pompa gövdesi', color: M }),
      d('peristalticCover', [45, 0, 0], {}, { name: 'Kapak' }),
      d('peristalticRotor', [-45, 70, 0], {}, { name: 'Rotor', color: S }),
      d('stepperMotor', [45, 72, 0], {}, { name: 'NEMA 17 motor', color: C, metal: true }),
      ...[0, 1, 2].map(i =>
        d('bearing', [4, 54 + i * 19, 0], { kind: '625' }, { name: `Rulman ${i + 1}`, color: C, metal: true }),
      ),
      d('peristalticHose', [0, -62, 0], { u: 45 }, { name: 'Hortum', color: '#d9e2ea', metal: true }),
    ],
  },
  {
    name: 'Santrifüj pompa',
    note: 'DC motorlu tam set: Montajla, çalıştır',
    build: () => [
      d('pumpVolute', [-45, -14, 0], { t: 12, gd: 17.5, gh: 5 }, { name: 'Pompa gövdesi', color: M }),
      d('centrifugalCover', [45, -14, 0], {}, { name: 'Kapak' }),
      d('impeller', [-45, 66, 0], { flat: false }, { name: 'Çark', color: S }),
      d('dcMotor', [45, 70, 0], {}, { name: 'DC motor', color: C, metal: true }),
    ],
  },
  {
    name: 'Dişli pompa',
    note: 'Yağ ve koyu sıvı için, milleriyle tam set',
    build: () => [
      d('gearPumpBody', [-45, 0, 0], {}, { name: 'Pompa gövdesi', color: M }),
      d('gearPumpCover', [45, 0, 0], {}, { name: 'Kapak' }),
      d('gear', [-30, 66, 0], { z: 18, h: 10 }, { name: 'Döndüren dişli', color: S }),
      d('gear', [8, 66, 0], { z: 18, h: 10 }, { name: 'Dönen dişli', color: Y }),
      d('gearPumpShaft', [36, 66, 0], {}, { name: 'Uzun mil', color: C, metal: true }),
      d('gearPumpShaft', [50, 66, 0], { len: 16, longShaft: false }, { name: 'Kısa mil', color: C, metal: true }),
    ],
  },
  {
    name: '5 inç drone gövdesi',
    note: 'Dört kol, iki plaka',
    build: () => [
      ...[0, 1, 2, 3].map(i => d('droneArm', [-32, -48 + i * 32, 0], {}, { name: `Kol ${i + 1}`, color: G })),
      d('droneBottomPlate', [68, -49, 0], {}, { name: 'Alt plaka', color: M }),
      d('droneTopPlate', [68, 49, 0], {}, { name: 'Üst plaka', color: S }),
    ],
  },
  {
    name: 'Robot araba',
    note: 'TT motor, şasi ve serbest teker',
    build: () => [
      d('robotChassis', [0, -28, 0], {}, { name: 'Şasi', color: M }),
      ...[-50, -20].map((x, i) => d('ttMotorMount', [x, 52, 0], {}, { name: `Motor braketi ${i + 1}`, color: S })),
      d('ballCaster', [35, 48, 0], {}, { name: 'Serbest teker' }),
    ],
  },
  {
    name: 'Saksı sulama seti',
    note: 'Hortum dağıtıcı, halka ve kazıklar',
    build: () => [
      d('wateringRing', [-30, 14, 0], {}, { name: 'Sulama halkası', color: Y }),
      d('hoseManifold', [-30, -82, 0], {}, { name: 'Hortum dağıtıcı', color: M }),
      ...[0, 1, 2].map(i => d('dripStake', [56 + i * 17, -60, 0], {}, { name: `Kazık ${i + 1}` })),
    ],
  },
  ...setTemplates(),
];
