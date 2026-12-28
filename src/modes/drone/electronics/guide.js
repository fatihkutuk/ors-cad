// Step-by-step build guide for somebody who has never built a drone.
// Every step says what to do, how to check it and what usually goes wrong.
import { generateArdupilotParameters } from './config/ardupilot.js';
import { generateBetaflightConfig } from './config/betaflight.js';
import { BOARD_WARNING } from './board/designer.js';
import { flightRules, REGISTRATION_URL, REGULATION_NOTE, REGULATION_SOURCE } from './regulations.js';
import { cellVoltages, propellerDiameterMm } from './resolve.js';

export const GUIDE_PHASES = {
  safety: 'Güvenlik',
  prepare: 'Hazırlık',
  solder: 'Lehim ve kablo',
  power: 'İlk elektrik',
  setup: 'Yazılım ve ayar',
  fly: 'Uçuş',
};

const LINKS = {
  betaflightApp: { title: 'Betaflight uygulaması', url: 'https://app.betaflight.com' },
  betaflightDocs: { title: 'Betaflight belgeleri', url: 'https://betaflight.com/docs' },
  betaflightFailsafe: {
    title: 'Betaflight: bağlantı kopması ayarı',
    url: 'https://betaflight.com/docs/wiki/guides/current/Failsafe',
  },
  arduFirmware: {
    title: 'ArduPilot: yazılım yükleme',
    url: 'https://ardupilot.org/copter/docs/common-loading-firmware-onto-chibios-only-boards.html',
  },
  arduCalibration: {
    title: 'ArduPilot: zorunlu ayarlar',
    url: 'https://ardupilot.org/copter/docs/configuring-hardware.html',
  },
  arduMotors: {
    title: 'ArduPilot: motor sırası ve yönü',
    url: 'https://ardupilot.org/copter/docs/connect-escs-and-motors.html',
  },
  elrsBinding: { title: 'ExpressLRS: eşleştirme', url: 'https://www.expresslrs.org/quick-start/binding/' },
};

const DIRECTION_NAMES = { CW: 'saat yönünde', CCW: 'saat yönünün tersine' };
const RADIO_LOW_CELL = 3.5;

function decimal(value, digits = 1) {
  return (Math.round(value * 10 ** digits) / 10 ** digits).toFixed(digits).replace('.', ',');
}

const MOTOR_SCREW_CHECK = 'Motor vidası delikten rahat geçiyor mu?';
const TIGHT_HOLES = { sign: 'Delikler dar.', fix: 'Deliği matkap ucuyla elde genişlet.' };
const ORDERED_PARTS = {
  title: 'Gövde parçalarını yaptır',
  checks: ['Kolda çatlak, eğrilik ya da eksik köşe var mı?', MOTOR_SCREW_CHECK],
  troubles: [TIGHT_HOLES],
};

// How the frame parts are made, by the id of the process in data/materials.js
const FRAME_STEPS = {
  fdm: {
    title: 'Gövde parçalarını bas',
    actions: [
      'Kolları yatık bas: katmanlar kol boyunca uzanırsa kol kolay kırılmaz.',
      'Motorun değdiği yerde PLA kullanma, sıcakta yumuşar. PETG, ASA ya da karbonlu naylon seç.',
    ],
    checks: ['Kolu iki elinle hafifçe bük: katman ayrılması ya da çıtırtı olmamalı.', MOTOR_SCREW_CHECK],
    troubles: [
      { sign: 'Katmanlar ayrılıyor.', fix: 'Nozul sıcaklığını 5–10 °C artır, fanı azalt, filamenti kurut.' },
      TIGHT_HOLES,
    ],
  },
  sls: { ...ORDERED_PARTS, actions: ['Gövdeyi STL olarak kaydet, SLS baskı yapan bir yere gönder.'] },
  injection: { ...ORDERED_PARTS, actions: ['Kalıptan önce bir takımı 3B yazıcıda basıp yerine oturduğunu dene.'] },
  cnc: {
    title: 'Gövde parçalarını kestir',
    actions: [
      'Karbon plaka 3B yazıcıda basılmaz: CNC ile kesen bir yere yaptır.',
      'Kenarları suyla ıslatıp zımparala. Maske tak, tozunu soluma.',
      'Karbon elektrik iletir: kartların ve lehimlerin gövdeye değeceği yeri bantla kapat.',
    ],
    checks: ['Kenarda ayrılmış kat ya da kıymık var mı?', MOTOR_SCREW_CHECK],
    troubles: [
      { sign: 'Kenarda katlar ayrılmış.', fix: 'O parçayı kullanma, yenisini kestir.' },
      { sign: 'Delikler dar.', fix: 'Karbüre matkap ucuyla yavaşça genişlet, tozunu soluma.' },
    ],
  },
  tube: {
    title: 'Gövde parçalarını kes',
    actions: [
      'Boruyu ince dişli testereyle kes. Maske tak, tozunu soluma.',
      'Kelepçe sıkılan uca dolgu koy, yoksa boru ezilir.',
      'Karbon elektrik iletir: kartların ve lehimlerin gövdeye değeceği yeri bantla kapat.',
    ],
    checks: ['Boru ucunda çatlak var mı?', MOTOR_SCREW_CHECK],
    troubles: [{ sign: 'Boru ucu ezildi.', fix: 'Ezilen kısmı kes, ucuna dolgu koy.' }],
  },
};

/**
 * options: { takeoffMass (g), madeParts: [{ name, count, material, process }], betaflightVersion }
 * Returns { steps, config, firmware }.
 * A step: { id, phase, title, warning?, actions, checks, troubles: [{ sign, fix }], highlight?, links?, code?, items? }.
 */
export function buildGuide(wiring, options = {}) {
  if (!wiring.complete) {
    return {
      steps: [],
      config: null,
      firmware: wiring.parts.firmware,
      error: 'Önce motor, pil, ESC ve uçuş kartını seç.',
    };
  }
  const config = makeConfig(wiring, options);
  const context = { wiring, options, config, parts: wiring.parts, steps: [] };
  safetySteps(context);
  prepareSteps(context);
  solderSteps(context);
  powerSteps(context);
  setupSteps(context);
  // Without firmware for the board nothing can fly, so the guide stops there.
  if (config) {
    flySteps(context);
  }
  context.steps.forEach((step, index) => {
    step.number = index + 1;
  });
  return { steps: context.steps, config, firmware: wiring.parts.firmware };
}

function makeConfig(wiring, options) {
  const { flightController, firmware } = wiring.parts;
  const isArdupilot = firmware === 'ardupilot';
  if (isArdupilot ? !flightController.ardupilotBoard : !flightController.betaflightTarget) {
    return null;
  }
  if (isArdupilot) {
    return { kind: 'ardupilot', fileName: 'drone.param', ...generateArdupilotParameters(wiring) };
  }
  const version = options.betaflightVersion ?? '2026.12';
  return { kind: 'betaflight', fileName: 'drone-cli.txt', ...generateBetaflightConfig(wiring, { version }) };
}

function push(context, step) {
  context.steps.push({ actions: [], checks: [], troubles: [], links: [], ...step });
}

function hasStep(wiring, name) {
  return wiring.wires.some(wire => wire.step === name && !wire.internal);
}

// ---------- safety ----------

function safetySteps(context) {
  const { battery, flightController } = context.parts;
  const cell = cellVoltages(battery.chemistry);
  if (flightController.custom) {
    push(context, {
      id: 'custom-board',
      phase: 'safety',
      title: 'Uçuş kartın senin tasarımın',
      warning: BOARD_WARNING,
      actions: [
        'Kart tasarımını bir elektronik uzmanına göster.',
        'Kart gelince önce akım sınırlı güç kaynağıyla, tek başına dene.',
        'Uçmak için acele ediyorsan listeden hazır bir kart seç.',
      ],
      checks: ['5 V ve 3,3 V uçlarında doğru voltaj var mı?'],
      troubles: [{ sign: 'Kart ısınıyor ya da voltaj yok.', fix: 'Gücü kes. Kartı drone’a takma, uzmana göster.' }],
    });
  }
  push(context, {
    id: 'propellers-off',
    phase: 'safety',
    title: 'Pervaneleri en son tak',
    warning: 'Dönen pervane parmak keser. Masada pervane hiç takılı olmaz.',
    actions: [
      'Pervaneleri kutusunda bırak. Bu rehber söyleyene kadar takma.',
      'Pil takılıyken drone’u elinde tutma, yüzünü yaklaştırma.',
      'Çocukları ve hayvanları uzak tut.',
    ],
    checks: ['Motorların üstü boş mu?'],
  });
  push(context, {
    id: 'battery-safety',
    phase: 'safety',
    title: 'Pili güvenli kullan',
    warning: 'Delinen, şişen ya da yanlış şarj edilen lityum pil yanar.',
    actions: [
      `Yalnız denge şarj aletiyle şarj et: ${battery.cells}S, ${battery.chemistry ?? 'LiPo'}, ${decimal(battery.capacity / 1000)} A.`,
      `Hücre voltajı en çok ${decimal(cell.full, 2)} V olur. Uçuşta ${decimal(cell.warning, 1)} V’ta in.`,
      'Şarjdaki pilin yanından ayrılma. Pili yanmaz bir yere ya da LiPo çantasına koy.',
      'Birkaç gün kullanmayacaksan hücre başına 3,8 V’a getir.',
      'Şişen ya da ezilen pili kullanma, atık pil noktasına ver.',
    ],
    checks: [
      'Pil düz ve sert mi? Şişlik, yırtık, koku var mı?',
      'Şarj aletindeki hücre sayısı pilin üstündekiyle aynı mı?',
    ],
    troubles: [
      {
        sign: 'Pil ısınıyor ya da şişiyor.',
        fix: 'Dokunabiliyorsan fişini çek ve açık havaya çıkar. Duman varsa uzaklaş, 112’yi ara.',
      },
      { sign: 'Şarj aleti hücre sayısını yanlış gösteriyor.', fix: 'Şarjı başlatma. Denge fişini kontrol et.' },
    ],
  });
}

// ---------- preparation ----------

function prepareSteps(context) {
  const { wiring, options, parts } = context;
  push(context, {
    id: 'check-parts',
    phase: 'prepare',
    title: 'Parçaları say ve bak',
    actions: [
      'Gelen parçaları alışveriş listesiyle karşılaştır.',
      'Kartların üstünde kırık, eğik uç ya da lehim topu ara.',
      'Her kartın kendi belgesini aç; uçların yeri markaya göre değişir.',
    ],
    checks: ['Pilin fişi ile alacağın fiş aynı tür mü?', 'Motor vidalarının boyu kola göre doğru mu?'],
    troubles: [{ sign: 'Bir parça listedekinden farklı.', fix: 'Örs’te o parçayı değiştir, uyarılara yeniden bak.' }],
  });
  const madeParts = options.madeParts ?? [];
  if (madeParts.length > 0) {
    push(context, {
      id: 'print',
      phase: 'prepare',
      ...FRAME_STEPS[madeParts[0].process ?? 'fdm'],
      actions: [
        ...madeParts.map(part => `${part.count ?? 1} adet ${part.name}${part.material ? ` – ${part.material}` : ''}.`),
        ...FRAME_STEPS[madeParts[0].process ?? 'fdm'].actions,
      ],
    });
  }
  push(context, {
    id: 'mount-motors',
    phase: 'prepare',
    title: 'Motorları kollara vidala',
    actions: [
      ...wiring.layout.motors.map(
        motor => `Motor ${motor.number}: ${motor.label}. ${DIRECTION_NAMES[motor.direction]} dönecek.`,
      ),
      'Motor kablosu gövdeye baksın.',
      'Metal vidaya bir damla mavi vida sabitleyici sür. Plastik kısma değdirme.',
    ],
    checks: ['Vida ucu bakır sargıya değmemeli: motoru elle çevir, sürtme olmamalı.', 'Dört vida da sıkı mı?'],
    troubles: [
      {
        sign: 'Motor zor dönüyor ya da tıkırdıyor.',
        fix: 'Vidayı sök. Uzunsa kısa vida kullan; sargı çizildiyse motoru değiştir.',
      },
    ],
    highlight: { map: true },
  });
  const board = parts.flightController;
  push(context, {
    id: 'mount-boards',
    phase: 'prepare',
    title: parts.usesBuiltInEsc ? 'Kartı yerleştir' : 'ESC ve uçuş kartını yerleştir',
    actions: [
      parts.usesBuiltInEsc
        ? 'Kartı titreşim lastikleriyle gövdeye oturt.'
        : 'ESC alta, uçuş kartı üste gelir. Uçuş kartını titreşim lastikleriyle oturt.',
      'Karttaki ok burnu, yani öne bakan yönü göstersin.',
      'Karbon gövde elektriği iletir: kartın altı gövdeye değmesin.',
      'Şimdilik gevşek bırak, lehimden sonra sıkarsın.',
    ],
    checks: [
      `Kart delikleri ${board.mount ? decimal(board.mount[0]) : '?'} mm aralıklı; ayaklar tam oturuyor mu?`,
      'USB girişine kablo rahat takılıyor mu?',
    ],
    troubles: [
      {
        sign: 'Ok öne bakmıyor, çevirecek yer yok.',
        fix: 'Kart yönünü yazılımda da düzeltebilirsin (Board alignment). Açıyı not et.',
      },
    ],
  });
}

// ---------- soldering ----------

function describeWires(wiring, step) {
  const pads = new Map();
  for (const component of wiring.components) {
    for (const pad of component.pads) {
      pads.set(`${component.ref}.${pad.id}`, `${component.title ?? component.name} ${pad.name ?? pad.id}`);
    }
  }
  const lines = [];
  for (const wire of wiring.wires) {
    if (wire.step !== step || wire.internal) {
      continue;
    }
    const from = pads.get(`${wire.from.ref}.${wire.from.pad}`);
    const to = pads.get(`${wire.to.ref}.${wire.to.pad}`);
    const size = wire.supplied ? 'parçanın kendi kablosu' : `${wire.gauge} AWG, ${decimal(wire.lengthMm / 10)} cm`;
    lines.push({ id: wire.id, net: wire.net, text: `${from} → ${to} (${size})` });
  }
  return lines;
}

function wireStep(context, name, step) {
  if (!hasStep(context.wiring, name)) {
    return;
  }
  push(context, {
    phase: 'solder',
    highlight: { step: name },
    items: describeWires(context.wiring, name),
    ...step,
  });
}

function solderSteps(context) {
  const { wiring, parts } = context;
  const { battery, receiver, video, gps } = parts;
  push(context, {
    id: 'solder-practice',
    phase: 'solder',
    title: 'Önce boş kabloda lehim dene',
    warning: 'Havya 350 °C’dir, duman zararlıdır. Pencereyi aç, gözlük tak.',
    actions: [
      'Kablonun ucunu 3 mm aç, telleri bur, lehimle kapla.',
      'Karttaki ucu da az lehimle kapla.',
      'İkisini üst üste koy, havyayı 1–3 saniye bastır, kabloyu kıpırdatmadan soğut.',
      'Kalın pil kablosunda geniş uç ve 380–400 °C kullan.',
    ],
    checks: ['İyi lehim parlak ve yayvandır, kabloyu çekince kopmaz.', 'Yandaki uca lehim taşmamış.'],
    troubles: [
      { sign: 'Lehim top top duruyor.', fix: 'Uç soğuk ya da kirli. Lehim pastası sür, ucu daha çok ısıt.' },
      { sign: 'İki uç birleşti.', fix: 'Lehim pastası sür, temiz havya ucuyla fazlayı çek.' },
    ],
  });
  wireStep(context, 'power', {
    id: 'wire-power',
    title: 'Pil kablosu ve kondansatör',
    warning: 'Artı ile eksiyi karıştırırsan kartlar anında yanar. Bu adımda pil takılı olmaz.',
    actions: [
      'Önce makaronu kabloya geçir, sonra lehimle.',
      'Kırmızı kablo +, siyah kablo − ucuna. Fişin üstündeki işarete bak.',
      wiring.capacitor
        ? `Kondansatörü (${wiring.capacitor.capacitance} µF) ESC’nin pil uçlarına lehimle. Şeritli bacak eksidir. Bacakları kısa kes.`
        : 'Bu tasarımda ayrı kondansatör yok.',
    ],
    checks: [
      'Multimetreyi bip konumuna al: + ile − arasında sürekli bip olmamalı. Kondansatör dolarken kısa bir bip olabilir.',
      'Fişin + ucu ile ESC’nin + ucu arasında bip olmalı.',
    ],
    troubles: [
      {
        sign: '+ ile − arasında sürekli bip var.',
        fix: 'Kısa devre var. Pili takma. Lehim taşmasını ve kondansatörün yönünü kontrol et.',
      },
    ],
  });
  wireStep(context, 'motors', {
    id: 'wire-motors',
    title: 'Motor kabloları',
    actions: [
      'Her motorun üç kablosunu ESC’nin üç ucuna lehimle. Sırası önemli değil; dönüş yönünü yazılımda düzeltirsin.',
      'Kabloyu kola yatır, pervaneye değmeyecek boyda kes.',
    ],
    checks: [
      'Komşu uçlar arasında lehim köprüsü var mı? Büyüteçle bak.',
      'Motor uçları ile pilin − ucu arasında bip olmamalı.',
    ],
    troubles: [{ sign: 'Motor titriyor, dönmüyor.', fix: 'Üç kablodan biri tutmamış. Üçünü de yeniden lehimle.' }],
  });
  wireStep(context, 'flightController', {
    id: 'wire-controller',
    title: 'ESC ile uçuş kartı arası',
    warning: 'Hazır fişli kabloların sırası markaya göre değişir. Yanlış sıra kartı yakar.',
    actions: [
      'İki kartın belgesinde fişin sırasına bak: pil, GND ve sinyaller aynı sırada mı?',
      'Sıra farklıysa fişteki kabloları iğneyle çıkarıp doğru yere tak.',
      'S1 ucu 1 numaralı motorun ESC girişine gider, öbürleri de sırayla.',
    ],
    checks: ['Fişin iki ucunu multimetreyle ölç: GND GND’ye, pil ucu pil ucuna gidiyor mu?'],
    troubles: [
      {
        sign: 'Fiş takılıyor ama sıra tutmuyor.',
        fix: 'Aynı fiş, aynı sıra demek değildir. Kabloları şemaya göre yeniden diz.',
      },
    ],
  });
  wireStep(context, 'regulator', {
    id: 'wire-regulator',
    title: 'Ek besleme kartı (BEC)',
    actions: [
      'BEC girişini pile, çıkışını şemadaki parçaya bağla.',
      'Ayarlı BEC ise çıkış voltajını parçayı bağlamadan ölç ve ayarla.',
    ],
    checks: ['Çıkış voltajı şemadakiyle aynı mı?'],
    troubles: [{ sign: 'Çıkış voltajı yok.', fix: 'Giriş yönünü ve lehimi kontrol et.' }],
  });
  wireStep(context, 'receiver', {
    id: 'wire-receiver',
    title: `Kumanda alıcısı: ${receiver?.name ?? ''}`,
    actions: [
      'TX ve RX çapraz bağlanır: alıcının TX ucu kartın RX ucuna gider.',
      'Anteni karbondan uzağa, dik tut. Antensiz elektrik verme.',
    ],
    checks: ['V+ ile GND ters değil mi?', 'Antenin ucu yerine oturdu mu?'],
    troubles: [
      {
        sign: 'Kumanda kanalları yazılımda oynamıyor.',
        fix: 'TX ile RX’i yer değiştir. Olmazsa seri port ayarına bak.',
      },
    ],
  });
  wireStep(context, 'gps', {
    id: 'wire-gps',
    title: `GPS: ${gps?.name ?? ''}`,
    actions: [
      'GPS’i üstte, anteni göğe bakacak şekilde tak.',
      'Pil kablosundan ve video vericisinden en az birkaç santim uzak tut.',
      gps?.compass ? 'Pusulalı GPS’te ok öne baksın.' : 'Bu GPS’te pusula yok.',
    ],
    checks: ['TX–RX çapraz mı?', gps?.compass ? 'SDA SDA’ya, SCL SCL’ye mi gidiyor?' : 'V+ 5 V ucunda mı?'],
    troubles: [
      { sign: 'Uydu sayısı 0’da kalıyor.', fix: 'Dışarı çık, 5 dakika bekle. Olmazsa TX ile RX’i yer değiştir.' },
      { sign: 'Pusula görünmüyor.', fix: 'SDA ile SCL ters olabilir.' },
    ],
  });
  wireStep(context, 'video', {
    id: 'wire-video',
    title: `Görüntü: ${video?.name ?? ''}`,
    warning: 'Video vericisine anteni takmadan elektrik verme, yanar.',
    actions: [
      'Önce anteni tak.',
      'V+ ucunun kaç volt istediğine bak, şemadaki uçtan besle.',
      'Vericiyi hava alan bir yere koy; dururken çok ısınır.',
    ],
    checks: ['Anten sıkı mı?', 'Besleme voltajı vericinin sınırları içinde mi?'],
    troubles: [
      {
        sign: 'Görüntü siyah.',
        fix: 'Kanalı ve gücü kontrol et. Analogda kamera kablosuna, dijitalde eşleştirmeye bak.',
      },
    ],
  });
  wireStep(context, 'accessories', {
    id: 'wire-accessories',
    title: 'Buzzer, ışık ve servo',
    actions: [
      'Artı ucu 5 V’a, eksi ya da veri ucunu şemadaki uca bağla.',
      'LED şeritte ok yönüne bak: kart DIN tarafına bağlanır.',
    ],
    checks: ['Buzzer’ın + işareti 5 V ucunda mı?'],
    troubles: [{ sign: 'LED yanmıyor.', fix: 'Şerit ters olabilir; DOUT yerine DIN ucunu kullan.' }],
  });
  push(context, {
    id: 'tidy',
    phase: 'solder',
    title: 'Kabloları topla, son kez bak',
    actions: [
      'Kabloları bağla sabitle, pervane alanından uzak tut.',
      'Açık lehimleri makaron ya da bantla kapat.',
      'Kart vidalarını sık.',
      `Pili (${battery.cells}S) takmadan önce ağırlık merkezini bul: iki parmağınla ortadan kaldır, drone düz durmalı.`,
    ],
    checks: ['Drone’u hafifçe salla: ses gelmemeli.', 'Hiçbir metal parça kartlara değmiyor.'],
    troubles: [{ sign: 'Drone öne ya da arkaya yatıyor.', fix: 'Pili kaydır.' }],
  });
}

// ---------- first power ----------

function powerSteps(context) {
  const { wiring } = context;
  const { fuse } = wiring;
  push(context, {
    id: 'short-test',
    phase: 'power',
    title: 'Pili takmadan kısa devre ara',
    warning: 'Bu adımı atlama. Kart yanmasının en sık sebebi budur.',
    actions: [
      'Multimetreyi bip konumuna al.',
      'Drone’un pil fişinde + ve − ucuna dokun.',
      'Kartta 5 V ile GND arasına da dokun.',
    ],
    checks: ['İkisinde de sürekli bip olmamalı.'],
    troubles: [
      { sign: 'Sürekli bip.', fix: 'Son yaptığın lehimden geriye doğru bak. Parçaları tek tek ayırıp yeniden ölç.' },
    ],
  });
  push(context, {
    id: 'smoke-stopper',
    phase: 'power',
    title: 'İlk elektriği korumayla ver',
    warning: 'Pervaneler sökülü. Koruyucu her hatayı yakalamaz; duman ya da koku olursa pili hemen çek.',
    actions: [
      `Pil ile drone arasına kısa devre koruyucu tak (${fuse.benchLimit} A).`,
      'Pili tak, 5 saniye bak ve kokla. Kartlara dokunup sıcaklığı kontrol et.',
      'Sorun yoksa 30 saniye daha açık bırak.',
    ],
    checks: ['Koruyucu akımı kesmedi.', 'Uçuş kartının ışığı yandı.', 'Motorlar açılış sesini çaldı.'],
    troubles: [
      {
        sign: 'Koruyucu kesti.',
        fix: 'Kısa devre var ya da video vericisi çok akım çekiyor. Vericiyi ayır, yeniden dene.',
      },
      { sign: 'Motorlardan ses gelmiyor.', fix: 'ESC pil almıyor. Pil lehimlerine bak.' },
      { sign: 'Bir parça çok ısınıyor.', fix: 'Pili çek. O parçanın voltajını ve yönünü kontrol et.' },
    ],
  });
}

// ---------- firmware and settings ----------

function setupSteps(context) {
  if (!context.config) {
    push(context, missingFirmwareStep(context.parts));
    return;
  }
  if (context.config.kind === 'ardupilot') {
    ardupilotSetup(context);
  } else {
    betaflightSetup(context);
  }
  radioSteps(context);
}

function missingFirmwareStep({ flightController, firmware }) {
  const step = {
    id: 'firmware-missing',
    phase: 'setup',
    title: 'Bu kart için hazır yazılım yok',
    checks: ['Hazır kart seçince bu adımın yerine kurulum, ayar ve uçuş adımları gelir.'],
  };
  if (flightController.custom) {
    return {
      ...step,
      warning: `${BOARD_WARNING} Hiçbir uçuş yazılımı bu kartı hazır tanımaz.`,
      actions: [
        'Karta özel yazılım tanımı gerekir. Bunu deneyimli biriyle yaz ve masada, pervanesiz dene.',
        'İlk dronunda listeden hazır bir kart seç.',
      ],
    };
  }
  const name = firmware === 'ardupilot' ? 'ArduPilot' : 'Betaflight';
  return {
    ...step,
    warning: `${flightController.name} için ${name} dosyası bulunamadı.`,
    actions: ['Öbür yazılımı seç ya da bu yazılımı destekleyen bir kart seç.'],
  };
}

function betaflightSetup(context) {
  const { config, wiring, parts } = context;
  const target = parts.flightController.betaflightTarget;
  push(context, {
    id: 'flash',
    phase: 'setup',
    title: 'Betaflight’ı karta yükle',
    actions: [
      'Pili çıkar. Chrome ya da Edge ile Betaflight uygulamasını aç.',
      'Karttaki BOOT düğmesine basılı tutarak USB kablosunu tak.',
      `Firmware sekmesinde kartı seç: ${target}.`,
      `${config.version} sürümünü ve bu drone’daki alıcı, GPS, görüntü seçeneklerini işaretle.`,
      'Yükle, bitene kadar kabloyu çekme.',
    ],
    checks: ['Bağlan düğmesine basınca kart adı görünüyor.', 'Drone’u eğince ekrandaki model aynı yöne eğiliyor.'],
    troubles: [
      {
        sign: 'Bilgisayar kartı görmüyor.',
        fix: 'Bazı USB kabloları yalnız şarj içindir, başka kablo dene. BOOT düğmesini bırakmadan tak.',
      },
      { sign: 'Model ters yöne eğiliyor.', fix: 'Kart yönü yanlış. Board alignment açısını 90° adımlarla düzelt.' },
    ],
    links: [LINKS.betaflightApp, LINKS.betaflightDocs],
  });
  push(context, {
    id: 'config',
    phase: 'setup',
    title: 'Hazır ayarları yapıştır',
    actions: [
      'CLI sekmesini aç.',
      'Aşağıdaki metni kopyala, yapıştır, Enter’a bas.',
      'Kart kaydedip kendiliğinden yeniden başlar.',
      ...config.notes,
    ],
    checks: ['Hiçbir satırda ERROR ya da INVALID yazmamalı.', 'Ports sekmesinde alıcı doğru portta mı?'],
    troubles: [
      {
        sign: '“INVALID NAME” yazıyor.',
        fix: 'Yazılım sürümün farklı. Rehberde kendi sürümünü seç, metni yeniden al.',
      },
    ],
    code: { fileName: config.fileName, text: config.text },
  });
  push(context, {
    id: 'motor-test',
    phase: 'setup',
    title: 'Motor sırası ve yönü',
    warning: 'Pervaneler sökülü olmalı. Bu adımda pil takılır.',
    actions: [
      'Drone’u masaya sabitle, pili tak, Motors sekmesini aç.',
      'Motorları tek tek düşük devirde döndür.',
      ...wiring.layout.motors.map(
        motor => `${motor.number}. motor: ${motor.label}, ${DIRECTION_NAMES[motor.direction]}.`,
      ),
      'Yanlış dönen motoru Motor direction penceresinden ters çevir.',
    ],
    checks: [
      'Doğru motor, doğru yönde dönüyor mu? Kenarına kâğıt parçası değdirerek yönünü gör.',
      'Hepsi aynı seste mi?',
    ],
    troubles: [
      { sign: 'Başka motor dönüyor.', fix: 'Reorder motors aracıyla sırayı düzelt.' },
      { sign: 'Hiçbiri dönmüyor.', fix: 'Motor protokolünü ve pilin takılı olduğunu kontrol et.' },
    ],
    highlight: { map: true },
  });
}

function ardupilotSetup(context) {
  const { config, wiring, parts } = context;
  push(context, {
    id: 'flash',
    phase: 'setup',
    title: 'ArduPilot’u karta yükle',
    actions: [
      'Pili çıkar. Mission Planner ya da QGroundControl kur.',
      `Copter yazılımını kartın adıyla seç: ${parts.flightController.ardupilotBoard}.`,
      'Kartta başka yazılım varsa ilk yükleme BOOT düğmesiyle ve “with_bl” dosyasıyla yapılır.',
      'Yükledikten sonra kartı yeniden tak, bağlan.',
    ],
    checks: ['Bağlanınca ufuk çizgisi drone’la birlikte eğiliyor.'],
    troubles: [{ sign: 'Bağlanmıyor.', fix: 'Doğru portu seç, hızı 115200 yap. Başka USB kablosu dene.' }],
    links: [LINKS.arduFirmware],
  });
  push(context, {
    id: 'config',
    phase: 'setup',
    title: 'Hazır parametreleri yükle',
    actions: [
      'Aşağıdaki dosyayı indir.',
      'Full Parameter List ekranında “Load from file” ile aç, “Write Params” ile yaz.',
      'Kartı yeniden başlat, dosyayı bir kez daha yaz: bazı ayarlar ilk açılıştan sonra görünür.',
      ...config.notes,
    ],
    checks: ['İkinci yazmada değişen parametre kalmamalı.'],
    troubles: [{ sign: 'Bir parametre bulunamadı.', fix: 'Sürümün 4.7’den farklı olabilir. Copter 4.7 yükle.' }],
    code: { fileName: config.fileName, text: config.text },
  });
  push(context, {
    id: 'calibrate',
    phase: 'setup',
    title: 'Sensörleri ayarla',
    actions: [
      'İvmeölçer ayarı: ekrandaki sırayla drone’u altı yöne koy.',
      parts.gps?.compass
        ? 'Pusula ayarı: dışarıda, metalden uzakta drone’u her yöne çevir.'
        : 'Bu tasarımda pusula yok, pusula ayarını atla.',
      'Kumanda ayarı: kolları uçlarına kadar oynat.',
    ],
    checks: ['Drone düz dururken ufuk düz mü?', 'Kalkış öncesi uyarı kalmadı mı?'],
    troubles: [{ sign: 'Pusula ayarı bitmiyor.', fix: 'Metalden uzaklaş. GPS’i pil kablosundan uzağa taşı.' }],
    links: [LINKS.arduCalibration],
  });
  push(context, {
    id: 'motor-test',
    phase: 'setup',
    title: 'Motor sırası ve yönü',
    warning: 'Pervaneler sökülü olmalı. Bu adımda pil takılır.',
    actions: [
      'Mission Planner’da Motor Test ekranını aç, %5–8 gazla dene.',
      'A harfi en öndeki motordur; önde iki motor varsa sağdaki. Sonra saat yönünde ilerler.',
      ...wiring.layout.motors.map(
        motor => `${motor.label}: ArduPilot’ta ${motor.firmwareNumber}. motor, ${DIRECTION_NAMES[motor.direction]}.`,
      ),
      'Ters dönen motorun üç kablosundan ikisini yer değiştir ya da SERVO_BLH_RVMASK ayarını kullan.',
    ],
    checks: ['Her motor doğru yönde mi?'],
    troubles: [{ sign: 'Başka motor dönüyor.', fix: 'SERVOn_FUNCTION numaralarını yukarıdaki sıraya göre düzelt.' }],
    links: [LINKS.arduMotors],
    highlight: { map: true },
  });
}

function radioSteps(context) {
  const { parts, config } = context;
  const { receiver } = parts;
  const isElrs = receiver?.system === 'ELRS';
  const elrsActions = [
    'Kumanda ve alıcı yazılımının ilk sürüm numarası aynı olmalı (örneğin ikisi de 4).',
    'En kolay yol: ikisine de aynı eşleştirme sözünü (binding phrase) yaz.',
    'Söz yoksa alıcıya kısa aralıkla 3 kez elektrik verip kes. Işığı ikişer yanıp sönünce kumandanın ExpressLRS menüsünden [BIND] seç.',
  ];
  const otherActions = [
    'Alıcının eşleştirme düğmesine basılı tutarak elektrik ver.',
    'Kumandada alıcıyla aynı sistemi seç, eşleştir (Bind) de.',
    'Alıcının kendi belgesindeki sırayı izle.',
  ];
  push(context, {
    id: 'bind',
    phase: 'setup',
    title: 'Kumandayı eşleştir',
    actions: isElrs ? elrsActions : otherActions,
    checks: ['Alıcının ışığı sürekli yanıyor.', 'Kolları oynatınca yazılımda doğru kanal hareket ediyor.'],
    troubles: [
      {
        sign: 'Işık hızlı yanıp sönüyor.',
        fix: isElrs
          ? 'Üç hızlı yanıp sönme model uyuşmazlığıdır: Model Match ayarını kapat ya da numarayı eşitle.'
          : 'Eşleşme olmadı. Kumandayı 1 m uzakta tut, yeniden dene.',
      },
      { sign: 'Gaz kolu başka kanalı oynatıyor.', fix: 'Kanal sırasını AETR yap.' },
    ],
    links: isElrs ? [LINKS.elrsBinding] : [],
  });
  const isArdupilot = config?.kind === 'ardupilot';
  push(context, {
    id: 'switches',
    phase: 'setup',
    title: 'Anahtarları ayarla',
    actions: isArdupilot
      ? [
          'Kanal 5: motorları açar.',
          'Kanal 6: uçuş modu (Stabilize, AltHold, Loiter).',
          parts.gps ? 'Kanal 8: eve dönüş.' : 'GPS olmadığı için eve dönüş yok.',
        ]
      : [
          'Kanal 5 (AUX1): motorları açar.',
          'Kanal 6 (AUX2): uçuş modu. Aşağıda ANGLE, ortada HORIZON, yukarıda serbest uçuş.',
          parts.gps ? 'Kanal 7 (AUX3): ortada GPS ile dönüş, yukarıda buzzer.' : 'Kanal 7 (AUX3): yukarıda buzzer.',
          'Kanal 8 (AUX4): ters düşünce çevirme.',
        ],
    checks: ['Yazılımda her anahtar doğru modu yakıyor.', 'Gaz yukarıdayken motorlar açılmıyor.'],
    troubles: [
      {
        sign: 'Motorlar açılmıyor.',
        fix: 'Gazı en aşağı al, drone’u düz koy. Yazılım açılmama sebebini ekranda yazar.',
      },
    ],
  });
  push(context, {
    id: 'failsafe-test',
    phase: 'setup',
    title: 'Kumanda kapanınca ne oluyor, dene',
    warning: 'Pervaneler sökülü. Bu deneme yapılmadan uçulmaz.',
    actions: [
      'Pili tak, motorları düşük gazda çalıştır.',
      'Kumandayı kapat.',
      isArdupilot
        ? 'Motorların durduğunu ya da iniş moduna geçtiğini gör.'
        : 'Motorlar yaklaşık 1,5 saniye sonra durmalı.',
    ],
    checks: ['Kumandayı açınca motorlar kendiliğinden yeniden dönmüyor.'],
    troubles: [
      {
        sign: 'Motorlar durmuyor.',
        fix: 'Uçma. Alıcının bağlantı kopunca sinyal göndermediğini (No Pulses) kontrol et.',
      },
    ],
    links: isArdupilot ? [] : [LINKS.betaflightFailsafe],
  });
}

// ---------- flight ----------

function flySteps(context) {
  const { wiring, options, parts, config } = context;
  const isArdupilot = config?.kind === 'ardupilot';
  push(context, {
    id: 'simulator',
    phase: 'fly',
    title: 'Önce simülatörde uç',
    actions: [
      'Kumandanı USB ile bilgisayara bağla.',
      'Örs’ün uçuş benzetiminde bu drone’u aç.',
      'Havada durma, kare çizme ve inişi en az birkaç saat çalış.',
    ],
    checks: ['Arka arkaya 10 kez istediğin yere inebiliyor musun?'],
    troubles: [{ sign: 'Drone hep kaçıyor.', fix: 'Kolları küçük oynat. ANGLE modunda başla.' }],
  });
  const mass = options.takeoffMass;
  push(context, {
    id: 'rules',
    phase: 'fly',
    title: 'Kayıt ve uçuş kuralları',
    warning: REGULATION_NOTE,
    actions: mass
      ? flightRules(mass).map(rule => `${rule.text} (${rule.article})`)
      : [
          'Drone’u piliyle tart. Ağırlığı girince sana uyan kurallar burada çıkar.',
          ...flightRules(1000)
            .filter(rule => rule.id !== 'class')
            .map(rule => `${rule.text} (${rule.article})`),
        ],
    checks: ['Uçacağın yer SHGM haritasında yeşil mi ya da iznin var mı?'],
    links: [
      { title: `${REGULATION_SOURCE.title}, yürürlük 30.07.2026`, url: REGULATION_SOURCE.url },
      { title: 'SHGM İHA kayıt sistemi', url: REGISTRATION_URL },
    ],
  });
  push(context, propellerStep(wiring, parts));
  push(context, {
    id: 'preflight',
    phase: 'fly',
    title: 'Her uçuştan önce',
    actions: [
      'Pil dolu, kayışı sıkı.',
      'Pervaneler sağlam, doğru yönde ve sıkı.',
      'Vidalar ve antenler yerinde.',
      'Rüzgâr az, yağmur yok.',
      '30 m çevrede insan yok.',
      'Önce kumandayı aç, sonra pili tak.',
      parts.gps ? 'En az 8 uydu bul, eve dönüş noktasının alındığını gör.' : 'GPS yok: gözünün önünden ayırma.',
    ],
    checks: ['Bir yardımcı çevreye bakıyor mu?', 'Motor anahtarı kapalı mı?'],
  });
  const cell = cellVoltages(parts.battery.chemistry);
  push(context, {
    id: 'first-flight',
    phase: 'fly',
    title: 'İlk uçuş: 1 metre, 30 saniye',
    warning: 'Drone’dan en az 5 m uzakta dur. Ters giden bir şeyde hemen motor anahtarını kapat.',
    actions: [
      isArdupilot ? 'Stabilize modunu seç.' : 'ANGLE modunu seç.',
      'Motorları aç. Titreşim ve ses normalse gazı yavaşça artır.',
      'Yerden 1 m kaldır, 30 saniye havada tut, in.',
      'Motorlara dokun: elini tutabiliyorsan sıcaklık iyidir.',
      `Pil hücre başına ${decimal(Math.max(cell.warning, RADIO_LOW_CELL), 1)} V olunca in.`,
    ],
    checks: ['Kolları bırakınca düz duruyor.', 'Motorlar ılık, kaynar değil.'],
    troubles: [
      {
        sign: 'Kalkarken takla atıyor.',
        fix: 'Motor sırası, dönüş yönü ya da pervane yönü yanlış. Pervaneleri sök, motor testini yeniden yap.',
      },
      { sign: 'Kendi çevresinde dönüyor.', fix: 'Pervaneler ya da motor yönleri ters.' },
      { sign: 'Titriyor, vızıldıyor.', fix: 'Pervane eğri ya da vida gevşek. Geçmezse PID değerlerini biraz düşür.' },
      { sign: 'Motorlar çok sıcak.', fix: 'Uçma. D değerini düşür, titreşim kaynağını ara.' },
      { sign: 'Bir yana kayıyor.', fix: 'Rüzgâr olabilir. Rüzgârsız yerde ivmeölçeri yeniden ayarla.' },
    ],
  });
  if (parts.gps) {
    push(context, {
      id: 'return-test',
      phase: 'fly',
      title: 'Eve dönüşü dene',
      actions: [
        'Açık alanda 50 m uzaklaş, 20 m yüksel.',
        isArdupilot ? 'Kanal 8 ile eve dönüşü aç.' : 'AUX3 anahtarını ortaya al.',
        'Dönmeye başladığını görünce kapat, elle indir.',
      ],
      checks: ['Drone önce yükseldi, sonra sana döndü.'],
      troubles: [{ sign: 'Yanlış yöne gidiyor.', fix: 'Hemen kapat. Pusula yönü yanlış; ayarı yeniden yap.' }],
    });
  }
}

function propellerStep(wiring, parts) {
  const inches = decimal((propellerDiameterMm(parts.propeller) ?? 0) / 25.4);
  return {
    id: 'propellers-on',
    phase: 'fly',
    title: 'Pervaneleri tak',
    warning: 'Pil çıkarılmış olmalı.',
    actions: [
      ...wiring.layout.motors.map(motor => `Motor ${motor.number} (${motor.label}): ${motor.direction} pervane.`),
      `Pervanenin (${inches} inç) kalın kenarı dönüş yönüne, yazılı yüzü göğe bakar.`,
      'Somunu sık, pervane mil üstünde kaymasın.',
    ],
    checks: [
      'Elle çevir: hiçbir pervane kola, kabloya ya da öbür pervaneye değmiyor.',
      'Kalın kenar motorun döndüğü yöne bakıyor.',
    ],
    troubles: [{ sign: 'Pervane hava üflemiyor, drone kalkmıyor.', fix: 'Pervane ters. CW ile CCW yer değiştirmiş.' }],
    highlight: { map: true },
  };
}
