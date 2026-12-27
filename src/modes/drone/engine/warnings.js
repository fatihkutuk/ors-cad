// Short Turkish advice from the numbers. level: 'error' stops the build, 'warning' needs a look, 'info' helps.

function round(value, digits = 0) {
  return value.toLocaleString('tr-TR', { maximumFractionDigits: digits, useGrouping: false });
}

export function collectWarnings(design, result) {
  const list = [];
  const push = (id, level, text) => list.push({ id, level, text });
  checkFit(design, push);
  if (!result.canHover) {
    push(
      'cannot-hover',
      'error',
      'Bu parçalarla kalkamaz. Daha büyük pervane, daha güçlü motor ya da daha hafif parça seç.',
    );
    return list;
  }
  checkThrust(result, push);
  checkElectrical(design, result, push);
  checkStructure(design, result, push);
  checkFlight(design, result, push);
  checkBalance(design, push);
  return list;
}

function checkFit(design, push) {
  const { clearance, propeller, frame, motor, battery, items } = design;
  if (clearance < 0) {
    push(
      'propellers-collide',
      'error',
      `Pervaneler birbirine ${round(-clearance * 1000)} mm giriyor. Gövdeyi büyüt ya da pervaneyi küçült.`,
    );
  } else if (clearance < 0.03 * propeller.diameter) {
    push(
      'propellers-close',
      'warning',
      `Pervane uçları arasında ${round(clearance * 1000)} mm var. Biraz daha aralık bırak.`,
    );
  }
  if (!frame.material.processFits) {
    push(
      'process-mismatch',
      'warning',
      `${frame.material.name}, ${frame.material.process.name} ile yapılmaz. Üretim yöntemini değiştir.`,
    );
  }
  const cells = items.motor.cells;
  if (cells && battery.cells > cells[1]) {
    push('voltage-high', 'error', `${battery.cells}S pil bu motor için fazla; en çok ${cells[1]}S.`);
  } else if (cells && battery.cells < cells[0]) {
    push('voltage-low', 'info', `Motor ${cells[0]}S ve üstü için yapılmış; ${battery.cells}S ile yavaş kalır.`);
  }
  const range = items.motor.propellers;
  const inches = propeller.diameter / 0.0254;
  if (range && inches > range[1] * 1.08) {
    push('propeller-large', 'warning', `${round(inches, 1)} inç pervane ${motor.name} için büyük; motor ısınır.`);
  }
  if (items.propeller.pairAvailable === false) {
    push('propeller-pair', 'warning', 'Bu pervanenin ters döneni kolay bulunmaz. Çok motorlu drone iki yönü de ister.');
  }
}

function checkThrust(result, push) {
  const ratio = result.thrustToWeight;
  if (ratio < 1.4)
    push('thrust-low', 'error', `İtki ağırlığın ${round(ratio, 1)} katı. Güvenli uçuş için en az 1,8 olmalı.`);
  else if (ratio < 1.8)
    push('thrust-low', 'warning', `İtki ağırlığın ${round(ratio, 1)} katı. Rüzgârda zorlanır; 2 ve üstünü hedefle.`);
  if (result.hover.throttle > 0.7)
    push(
      'hover-throttle',
      'warning',
      `Havada durmak için gazın %${round(result.hover.throttle * 100)} kadarı gerekiyor. Pay az.`,
    );
}

function checkElectrical(design, result, push) {
  const { limits, battery } = result.fullThrottle;
  const full = result.fullThrottle;
  if (limits.overloaded) {
    push(
      'motor-current',
      'warning',
      `Tam gazda motor ${round(full.motorCurrent)} A çeker, sınırı ${round(design.motor.maximumCurrent)} A. Tam gazı birkaç saniyede bırak.`,
    );
  }
  if (full.motorCurrent > design.esc.peakCurrent) {
    push(
      'esc-current',
      'error',
      `ESC en çok ${round(design.esc.peakCurrent)} A taşır, tam gazda ${round(full.motorCurrent)} A gerekir. Daha büyük ESC seç.`,
    );
  } else if (full.motorCurrent > design.esc.continuousCurrent) {
    push(
      'esc-current',
      'warning',
      `Tam gaz akımı (${round(full.motorCurrent)} A) ESC'nin sürekli sınırını (${round(design.esc.continuousCurrent)} A) aşar.`,
    );
  }
  if (battery.overRating)
    push(
      'battery-current',
      'error',
      `Tam gazda pil ${round(full.batteryCurrent)} A verir; yazılı sınırı ${round(design.battery.maximumCurrent)} A.`,
    );
  else if (battery.overHonest)
    push(
      'battery-current',
      'warning',
      `Tam gazda pil ${round(full.batteryCurrent)} A verir. Uzun tutulursa şişer ve ömrü kısalır.`,
    );
  if (result.hover.motorTemperature > 90)
    push(
      'motor-hot',
      'error',
      `Motor havada dururken ${round(result.hover.motorTemperature)} °C olur. Pervaneyi küçült.`,
    );
  else if (result.hover.motorTemperature > 70)
    push('motor-hot', 'warning', `Motor havada dururken ${round(result.hover.motorTemperature)} °C olur.`);
  if (result.hover.escTemperature > 95)
    push(
      'esc-hot',
      'warning',
      `ESC havada dururken ${round(result.hover.escTemperature)} °C olur. Hava alan yere koy.`,
    );
  if (result.hover.batteryTemperature > 60)
    push('battery-hot', 'warning', `Pil uçuş sonunda ${round(result.hover.batteryTemperature)} °C olur. Sınır 60 °C.`);
  if (design.environment.temperature < 5)
    push('battery-cold', 'info', 'Soğukta pil zayıflar. Uçmadan önce 20 °C üstüne ısıt.');
}

function checkStructure(design, result, push) {
  const arm = result.structure;
  const name = design.frame.material.name;
  if (arm.flightSafety < 1)
    push('arm-weak', 'error', `Kol tam gazda kırılabilir (${name}). Kolu kalınlaştır ya da malzemeyi değiştir.`);
  else if (arm.flightSafety < 2)
    push('arm-weak', 'warning', `Kolun dayanım payı ${round(arm.flightSafety, 1)} kat. En az 2 olmalı.`);
  if (arm.crashSafety < 1) push('arm-crash', 'info', 'Sert inişte kol kırılabilir. Yedek kol bulundur.');
  if (arm.resonance)
    push(
      'arm-resonance',
      'warning',
      `Kolun titreşimi (${round(arm.firstFrequency)} Hz) havada durma devrine yakın. Kolu kalınlaştır.`,
    );
  else if (arm.crossedInFlight)
    push(
      'arm-resonance',
      'info',
      `Kol ${round(arm.firstFrequency)} Hz'de titreşir; motor bu devirden geçer. Uçuş kartını yumuşak takozla bağla.`,
    );
  if (arm.deflectionShare > 0.03)
    push('arm-flex', 'warning', `Kol tam gazda ${round(arm.deflection * 1000, 1)} mm esner. Kontrol yumuşar.`);
}

function checkFlight(design, result, push) {
  const { windSpeed, gustIntensity } = design.environment;
  const strongest = windSpeed + 2 * gustIntensity;
  if (strongest > result.maximumWind) {
    push(
      'wind',
      'error',
      `Rüzgâr ${round(strongest, 1)} m/s'ye çıkıyor, drone en çok ${round(result.maximumWind, 1)} m/s'de yerinde kalır. Uçma.`,
    );
  } else if (strongest > 0.7 * result.maximumWind) {
    push('wind', 'warning', 'Rüzgâr sınıra yakın. Dönüşte karşı rüzgâr pili bitirebilir.');
  }
  push(
    'descent',
    'info',
    `Dik alçalırken ${round(result.safeDescent, 1)} m/s'yi geçme; drone kendi rüzgârına düşer ve sallanır.`,
  );
  if (result.noiseFull.tooFast)
    push('tip-speed', 'warning', 'Pervane ucu ses hızına yaklaşıyor. Gürültü artar, verim düşer.');
  const limit = design.items.propeller.maximumRpm;
  if (limit && result.fullThrottle.rpm > limit)
    push(
      'propeller-speed',
      'error',
      `Pervane tam gazda ${round(result.fullThrottle.rpm)} devirde döner, sınırı ${round(limit)}. Kopabilir.`,
    );
  const ceiling = result.serviceCeiling;
  if (ceiling !== null && ceiling < design.environment.altitude + 500)
    push('ceiling', 'warning', 'Bu yükseklikte hava ince, itki payı azalıyor.');
  if (result.hover.minutes < 3)
    push('short-flight', 'warning', `Havada yalnız ${round(result.hover.minutes, 1)} dakika kalır.`);
}

function checkBalance(design, push) {
  const [x, y] = design.centreOfGravity;
  const offset = Math.hypot(x, y) * 1000;
  const allowed = 0.03 * design.layout.wheelbase;
  if (offset <= allowed) return;
  if (offset > 0.15 * design.layout.wheelbase) {
    push(
      'balance',
      'error',
      `Ağırlık merkezi ${round(offset)} mm kaymış. Drone kalkarken devrilir; parçaları ortaya topla.`,
    );
    return;
  }
  const lengthwise = x > 0 ? 'öne' : 'arkaya';
  const sideways = y > 0 ? 'sola' : 'sağa';
  const direction = Math.abs(x) > Math.abs(y) ? lengthwise : sideways;
  push('balance', 'warning', `Ağırlık merkezi ${round(offset)} mm ${direction} kaymış. Pili ters yöne kaydır.`);
}
