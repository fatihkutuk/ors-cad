// Yazıcı listesi: marka → [ad, en, boy, yükseklik] (mm). Ölçüler OrcaSlicer yazıcı profillerinden, Prusa MINI+ üreticiden.
// Sonunda 1 olan tablalar yuvarlaktır (delta), en çaptır.
export const PRINTERS = {
  'Bambu Lab': [
    ['A1', 256, 256, 256],
    ['A1 mini', 180, 180, 180],
    ['A2L', 330, 320, 325],
    ['P1P', 256, 256, 250],
    ['P1S', 256, 256, 250],
    ['P2S', 256, 256, 256],
    ['X1 Carbon', 256, 256, 250],
    ['X1E', 256, 256, 250],
    ['X2D', 256, 256, 261],
    ['H2S', 340, 320, 340],
    ['H2D', 350, 320, 325],
    ['H2C', 330, 320, 325],
  ],
  Creality: [
    ['Ender-3', 220, 220, 250],
    ['Ender-3 V2', 220, 220, 250],
    ['Ender-3 S1', 220, 220, 270],
    ['Ender-3 S1 Plus', 300, 300, 300],
    ['Ender-3 V3', 220, 220, 250],
    ['Ender-3 V3 SE', 220, 220, 250],
    ['Ender-3 V3 KE', 220, 220, 245],
    ['Ender-3 V3 Plus', 300, 300, 330],
    ['Ender-3 V4', 220, 220, 235],
    ['Ender-3 Max', 300, 300, 340],
    ['Ender-5', 220, 220, 300],
    ['Ender-5 S1', 220, 220, 300],
    ['Ender-5 Plus', 350, 350, 400],
    ['Ender-5 Max', 400, 400, 400],
    ['K1', 220, 220, 250],
    ['K1C', 220, 220, 250],
    ['K1 SE', 220, 220, 250],
    ['K1 Max', 300, 300, 300],
    ['K2', 260, 260, 260],
    ['K2 Pro', 300, 300, 300],
    ['K2 Plus', 350, 350, 350],
    ['Hi', 260, 260, 300],
    ['SPARKX i7', 260, 260, 255],
    ['CR-10', 300, 300, 400],
    ['CR-10 SE', 220, 220, 265],
    ['CR-10 Max', 450, 450, 470],
    ['CR-6 SE', 225, 235, 250],
  ],
  Prusa: [
    ['MINI+', 180, 180, 180],
    ['MK3S+', 250, 210, 210],
    ['MK4', 250, 210, 220],
    ['MK4S', 250, 210, 220],
    ['CORE One', 250, 220, 270],
    ['CORE One L', 300, 300, 330],
    ['XL', 360, 360, 360],
  ],
  Elegoo: [
    ['Neptune 2', 235, 235, 250],
    ['Neptune 3 Pro', 230, 230, 280],
    ['Neptune 3 Plus', 325, 325, 400],
    ['Neptune 3 Max', 425, 425, 500],
    ['Neptune 4', 230, 230, 265],
    ['Neptune 4 Pro', 230, 230, 265],
    ['Neptune 4 Plus', 325, 325, 385],
    ['Neptune 4 Max', 426, 426, 480],
    ['Centauri', 256, 256, 256],
    ['Centauri Carbon', 256, 256, 256],
    ['Centauri Carbon 2', 256, 256, 256],
    ['OrangeStorm Giga', 810, 805, 1010],
  ],
  Anycubic: [
    ['Kobra', 220, 220, 250],
    ['Kobra 2', 220, 220, 250],
    ['Kobra 2 Pro', 220, 220, 250],
    ['Kobra 2 Plus', 320, 320, 400],
    ['Kobra 2 Max', 420, 420, 500],
    ['Kobra 3', 255, 255, 260],
    ['Kobra 3 Max', 426, 420, 501],
    ['Kobra S1', 250, 250, 250],
    ['Kobra S1 Max', 350, 350, 350],
    ['Kobra X', 260, 260, 260],
    ['Vyper', 250, 255, 265],
    ['i3 Mega S', 210, 210, 205],
    ['Chiron', 400, 400, 450],
    ['Predator', 370, 370, 455, 1],
  ],
  Qidi: [
    ['Q1 Pro', 245, 245, 240],
    ['Q2', 270, 270, 256],
    ['X-Smart 3', 175, 180, 170],
    ['X-Plus 3', 280, 280, 270],
    ['X-Max 3', 325, 325, 315],
    ['Plus4', 305, 305, 280],
    ['Plus5', 320, 320, 300],
    ['Max4', 390, 390, 340],
  ],
  Sovol: [
    ['SV01', 280, 240, 300],
    ['SV06', 220, 220, 250],
    ['SV06 Plus', 300, 300, 340],
    ['SV07', 220, 220, 250],
    ['SV07 Plus', 300, 300, 350],
    ['SV08', 350, 350, 345],
    ['SV08 Max', 500, 500, 500],
    ['Zero', 152.4, 152.4, 152.4],
  ],
  Flashforge: [
    ['Adventurer 3', 150, 150, 150],
    ['Adventurer 4', 220, 200, 250],
    ['Adventurer 5M', 220, 220, 220],
    ['Adventurer 5M Pro', 220, 220, 220],
    ['AD5X', 220, 220, 220],
    ['Creator 5', 256, 256, 256],
    ['Guider 4', 300, 300, 301],
  ],
  Artillery: [
    ['Genius', 220, 220, 250],
    ['Hornet', 230, 230, 250],
    ['Sidewinder X1, X2', 300, 300, 400],
    ['Sidewinder X3 Pro', 240, 245, 260],
    ['Sidewinder X4 Pro', 240, 250, 260],
    ['Sidewinder X4 Plus', 300, 310, 400],
  ],
  Snapmaker: [
    ['A250', 230, 250, 230],
    ['A350', 320, 350, 325],
    ['J1', 324, 200, 200],
    ['U1', 270, 270, 270],
    ['Artisan', 400, 400, 400],
  ],
  AnkerMake: [
    ['M5', 235, 235, 250],
    ['M5C', 220, 220, 250],
  ],
  Voron: [
    ['0.1', 120, 120, 120],
    ['2.4 250', 250, 250, 225],
    ['2.4 300', 300, 300, 275],
    ['2.4 350', 350, 350, 325],
    ['Trident 250', 250, 250, 250],
    ['Trident 300', 300, 300, 250],
    ['Trident 350', 350, 350, 250],
    ['Switchwire', 250, 210, 240],
  ],
  FLSun: [
    ['Q5', 200, 200, 200, 1],
    ['QQ-S Pro', 260, 260, 360, 1],
    ['Super Racer', 270, 270, 330, 1],
    ['T1', 260, 260, 330, 1],
    ['V400', 300, 300, 410, 1],
    ['S1', 320, 320, 430, 1],
  ],
  OtherOne: [
    ['Geeetech A10', 220, 220, 260],
    ['Geeetech A20', 250, 250, 260],
    ['Geeetech A30', 320, 320, 420],
    ['Kingroon KP3S', 180, 180, 180],
    ['Kingroon KLP1', 230, 230, 210],
    ['Two Trees SK1', 256, 256, 256],
    ['Two Trees SP-5', 310, 310, 350],
    ['Comgrow T500', 500, 500, 500],
    ['UltiMaker 2+', 223, 223, 205],
    ['UltiMaker S5', 330, 240, 300],
    ['Raise3D Pro3', 300, 300, 300],
    ['LulzBot TAZ 6', 280, 280, 250],
    ['RatRig V-Core 4 300', 300, 300, 300],
    ['Voxelab Aquila X2', 220, 220, 250],
    ['Wanhao D12', 300, 300, 400],
  ],
};
export const LIST = Object.entries(PRINTERS).flatMap(([brand, l]) =>
  l.map(([name, x, y, z, rounded]) => ({
    brand,
    name: brand === 'OtherOne' ? name : `${brand} ${name}`,
    o: [x, y, z],
    rounded: !!rounded,
  })),
);
const OLD = {
  '220x220x250': 'Creality Ender-3',
  '256x256x256': 'Bambu Lab A1',
  '250x210x220': 'Prusa MK4',
  '180x180x180': 'Bambu Lab A1 mini',
  '300x300x400': 'Creality CR-10',
};
export const writeSize = y =>
  (y.rounded ? [`Ø${y.o[0]}`, y.o[2]] : y.o).map(v => String(v).replace('.', ',')).join(' × ');
export const validSize = o => o.length === 3 && o.every(v => Number.isFinite(v) && v >= 30 && v <= 2000);
/** Kayıtlı tercihi okur: eski biçim (220x220x250), liste adı ya da özel ölçü. */
export function readPrinter(s) {
  const l = LIST.find(y => y.name === (OLD[s] || s));
  if (l) return l;
  try {
    const y = JSON.parse(s);
    if (validSize(y.o)) return { name: 'Özel ölçü', custom: true, o: y.o, rounded: !!y.rounded };
  } catch {
    /* bozuk kayıt */
  }
  return LIST.find(y => y.name === 'Creality Ender-3');
}
export const storePrinter = y => (y.custom ? JSON.stringify({ o: y.o, rounded: y.rounded }) : y.name);
const plain = s => s.toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/g, '');
export const searchPrinter = s => {
  const q = s.toLocaleLowerCase('tr').split(/\s+/).map(plain).filter(Boolean);
  return LIST.filter(y => {
    const a = plain(y.name) + ' ' + y.o.join('x');
    return q.every(k => a.includes(k));
  });
};

/** Yazıcı seçme penceresi */
export function printerDialog({ options, currentOne }) {
  const $ = s => document.querySelector(s),
    E = (t, o = {}, ...c) => {
      const e = Object.assign(document.createElement(t), o);
      e.append(...c);
      return e;
    },
    p = $('#printerPicker'),
    search = $('#searchPrinter'),
    inner = $('#printerBody'),
    oz = [...document.querySelectorAll('#printerCustom input[type=text]')],
    yv = $('#printerRound'),
    fail = $('#printerError');
  const finish = y => {
    options(y);
    p.close();
  };
  function draw() {
    const l = searchPrinter(search.value),
      s = currentOne(),
      g = new Map();
    for (const y of l) {
      if (!g.has(y.brand)) g.set(y.brand, []);
      g.get(y.brand).push(y);
    }
    inner.replaceChildren(
      ...(l.length
        ? [...g].map(([m, k]) =>
            E(
              'section',
              {},
              E('h2', { textContent: m }),
              E(
                'div',
                {},
                ...k.map(y => {
                  const b = E(
                    'button',
                    { type: 'button', onclick: () => finish(y) },
                    E('span', { textContent: m === 'OtherOne' ? y.name : y.name.slice(m.length + 1) }),
                    E('small', { textContent: writeSize(y) }),
                  );
                  if (y.name === s.name) b.setAttribute('aria-current', 'true');
                  return b;
                }),
              ),
            ),
          )
        : [E('p', { className: 'clearance', textContent: 'Listede yok. Ölçüsünü aşağıya yazabilirsin.' })]),
    );
  }
  search.oninput = draw;
  search.onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const l = searchPrinter(search.value);
      if (search.value.trim() && l.length) finish(l[0]);
    }
  };
  const isRound = () => {
    oz[1].parentElement.hidden = yv.checked;
    oz[0].previousSibling.textContent = yv.checked ? 'Çap ' : 'En ';
  };
  yv.onchange = isRound;
  $('#printerCustom').onsubmit = e => {
    e.preventDefault();
    const o = oz.map(i => parseFloat(i.value.replace(',', '.')));
    if (yv.checked) o[1] = o[0];
    if (!validSize(o)) {
      fail.textContent = 'Ölçüler 30 ile 2000 mm arasında olmalı';
      return;
    }
    finish({ name: 'Özel ölçü', custom: true, o, rounded: yv.checked });
  };
  return () => {
    const s = currentOne();
    search.value = '';
    fail.textContent = '';
    oz.forEach((i, j) => {
      i.value = String(s.o[j]).replace('.', ',');
    });
    yv.checked = s.rounded;
    isRound();
    draw();
    p.showModal();
    inner.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
    search.focus();
  };
}
