// Shared source records. Every catalogue item points to at least one of these.

function source(title, url, year) {
  return year ? { title, url, year } : { title, url };
}

const LIG = 'https://www.ligpower.com/product/';
const UIUC = 'https://m-selig.ae.illinois.edu/props/';

export const SOURCES = {
  uiuc1: source(
    'UIUC Propeller Database, Vol. 1 (Brandt, Deters, Ananda, Dantsker, Selig)',
    `${UIUC}volume-1/propDB-volume-1.html`,
  ),
  uiuc2: source(
    'UIUC Propeller Database, Vol. 2 (Brandt, Deters, Ananda, Dantsker, Selig)',
    `${UIUC}volume-2/propDB-volume-2.html`,
  ),
  uiuc3: source(
    'UIUC Propeller Database, Vol. 3 (Brandt, Deters, Ananda, Dantsker, Selig)',
    `${UIUC}volume-3/propDB-volume-3.html`,
  ),
  uiuc: source('UIUC Propeller Database (Brandt, Deters, Ananda, Dantsker, Selig)', `${UIUC}propDB.html`),
  mn5008: source('T-Motor MN5008 ürün sayfası ve yük tablosu', `${LIG}mn5008-kv340-motor-antigravity-type.html`),
  mn2806: source('T-Motor MN2806 ürün sayfası ve yük tablosu', `${LIG}ligpower-mn2806-motor-antigravity-type.html`),
  mn3508: source('T-Motor MN3508 ürün sayfası ve yük tablosu', `${LIG}mn3508-motor-navigator-type.html`),
  mn3110: source(
    'T-Motor MN3110 ürün sayfası ve yük tablosu',
    'https://store.tmotor.com/product/mn3110-motor-navigator-type.html',
  ),
  mn4014: source('T-Motor MN4014 ürün sayfası ve yük tablosu', `${LIG}mn4014-kv330-motor-navigator-type.html`),
  mn501: source('T-Motor MN501-S ürün sayfası ve yük tablosu', `${LIG}mn501-s-kv240-motor-navigator-type.html`),
  mn605: source('T-Motor MN605-S ürün sayfası ve yük tablosu', `${LIG}mn605-s-kv170-motor-navigator-type.html`),
  u8lite: source('T-Motor U8 Lite ürün sayfası ve yük tablosu', `${LIG}u8-lite-kv85-u-efficiency.html`),
  tmotor4214: source(
    'T-Motor 4214 ürün sayfası ve yük tablosu',
    'https://uav-en.tmotor.com/2026/fpv-motor_0126/1339.html',
  ),
  f2203: source('T-Motor F2203.5 ürün sayfası ve yük tablosu', `${LIG}f2203_5-fpv-motor.html`),
  xinge: source(
    'iFlight XING-E Pro 2207 ürün sayfası',
    'https://shop.iflight.com/xing-e-pro-2207-2-6s-fpv-nextgen-motor-pro874',
  ),
  xing1404: source(
    'iFlight XING2 1404 ürün sayfası',
    'https://shop.iflight.com/xing2-1404-toothpick-ultralight-build-unibell-pro1482',
  ),
  xing1504: source('iFlight XING 1504 ürün sayfası', 'https://shop.iflight.com/XING-1504-FPV-Motor-Black-Pro1969'),
  xing2005: source(
    'iFlight XING 2005 ürün sayfası',
    'https://shop.iflight.com/xing-2005-4-6s-fpv-motor-unibell-pro1381',
  ),
  emaxRs3: source('EMAX RSIII 2207 ürün sayfası', 'https://rcdrone.top/products/emax-rsiii-2207-fpv-racing-motor'),
  beta1102: source('BETAFPV 1102 motor sayfası', 'https://betafpv.com/products/1102-brushless-motors-2026'),
  beta1104: source(
    'BETAFPV LAVA 1104 motor sayfası',
    'https://betafpv.com/collections/motors/products/lava-series-1104-brushless-motors',
  ),
  readymade: source('ReadyMadeRC ürün listesi', 'https://www.readymaderc.com/'),
  bauersfeld: source(
    'Bauersfeld ve Scaramuzza, Range, Endurance, and Optimal Speed Estimates for Multicopters',
    'https://arxiv.org/abs/2109.04741',
    2022,
  ),
  nasa: source(
    'Russell ve ark., Wind Tunnel and Hover Performance Test Results for Multicopter UAS Vehicles',
    'https://rotorcraft.arc.nasa.gov/Publications/files/72-2016-374.pdf',
    2016,
  ),
  rline: source(
    'Tattu R-Line V3 6S 1300 ürün sayfası',
    'https://www.progressiverc.com/tattu-r-line-v3-6s-1300mah-120c.html',
  ),
  gensWiki: source(
    'Gens Ace / Tattu LiPo ölçü ve kütle listesi',
    'https://wiki.openelab.io/drone-fpv/gens-ace-lipo-battery-with-t-xt60-plug',
  ),
  grepow: source(
    'Grepow Tattu Plus 6S pil tablosu',
    'https://grepow.com/article/detail/tattu-plus-6s-smart-lipo-battery-for-drone.html',
  ),
  betaLava: source(
    'BETAFPV LAVA 1S 450 mAh ürün sayfası',
    'https://betafpv.com/products/lava-1s-450mah-75c-battery-4pcs',
  ),
  molicel: source(
    'Molicel INR21700-P42A veri sayfası',
    'https://www.rcscomponents.kiev.ua/datasheets/INR21700P42A-V4-80092.pdf',
  ),
  dogcom: source(
    'DOGCOM 6S1P 5000 mAh Li-ion ürün sayfası',
    'https://iflight-rc.eu/en-pt/products/dogcom-6s1p-5000mah-li-ion-battery',
  ),
  prusaPla: source(
    'Prusament PLA teknik veri sayfası',
    'https://www.prusa3d.com/file/808277/prusament-pla-technical-data-sheet.pdf',
  ),
  prusaPetg: source(
    'Prusament PETG teknik veri sayfası',
    'https://www.prusa3d.com/file/3464616/prusament-petg-technical-data-sheet.pdf',
  ),
  prusaAsa: source(
    'Prusament ASA teknik veri sayfası',
    'https://prusament.com/wp-content/uploads/2022/10/ASA_Prusament_TDS_2022_16_EN.pdf',
    2022,
  ),
  prusaPc: source('Prusament PC Blend teknik veri sayfası', 'https://prusament.com/'),
  bambuPa: source(
    'Bambu Lab PA6-CF teknik veri sayfası',
    'https://wiki.bambulab.com/filament-acc/petcf-ppacf/c750bddfb8e44af6ae9f7dd9625fa458.pdf',
  ),
  eosPa: source('EOS PA 2200 malzeme veri sayfası', 'https://www.rpcmrdi.org/PDF/EOS%20PA2200.pdf'),
  absWiki: source(
    'Wikipedia, Acrylonitrile butadiene styrene (tipik mekanik özellikler)',
    'https://en.wikipedia.org/wiki/Acrylonitrile_butadiene_styrene',
  ),
  ultramid: source(
    'BASF Ultramid B3WG6 (PA6-GF30) ürün sayfası',
    'https://products-asia.basf.com/products/ultramid-b3wg6-uncolored-polyamide',
  ),
  dragonPlate: source(
    'DragonPlate, How Strong is Carbon Fiber',
    'https://dragonplate.com/just-how-strong-is-carbon-fiber',
  ),
};
