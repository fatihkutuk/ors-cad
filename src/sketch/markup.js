// The sketch window: its HTML and the icons of its tools.
const icon = path =>
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

// Glyphs are drawn inside a 24×24 box; relation marks on the drawing use the same ones
export const GLYPHS = {
  trim: 'M4 20L20 4M4 4l5 5M15 15l5 5M9.5 14.5l5-5',
  offset: 'M8 8h12v12H8zM16 4H4v12',
  dimension: 'M4 5v14M20 5v14M4 12h16M7.500 9L4.500 12l3 3M16.500 9l3 3-3 3',
  horizontal: 'M4 12h16M4 9v6M20 9v6',
  vertical: 'M12 4v16M9 4h6M9 20h6',
  parallel: 'M9 4L5 20M19 4l-4 16',
  perpendicular: 'M4 19h16M12 19V5',
  equal: 'M5 9h14M5 15h14',
  tangent: 'M4 19h16M12 6a6.500 6.500 0 100 13 6.500 6.500 0 000-13z',
  concentric: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 9a3 3 0 100 6 3 3 0 000-6z',
  coincident: 'M4 20l7-7M13 11l7-7M12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z',
  midpoint: 'M3 17h18M12 8l4 6H8z',
  fixed: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3',
  undo: 'M9 5L4 10l5 5M4 10h10a5 5 0 010 10h-3',
  redo: 'M15 5l5 5-5 5M20 10H10a5 5 0 000 10h3',
};

const button = (attribute, id, label, title) =>
  `<button data-${attribute}="${id}" title="${title}">${GLYPHS[id] ? icon(GLYPHS[id]) : ''}<span>${label}</span></button>`;

export const RELATION_TOOLS = [
  ['dimension', 'Ölçü', 'Çizimi süren ölçü: bir kenar ya da iki yer seç (D)'],
  ['horizontal', 'Yatay', 'Kenarı ya da iki noktayı yatay tut'],
  ['vertical', 'Dikey', 'Kenarı ya da iki noktayı dikey tut'],
  ['parallel', 'Paralel', 'İki kenarı paralel tut'],
  ['perpendicular', 'Dik', 'İki kenarı birbirine dik tut'],
  ['equal', 'Eşit', 'İki kenarın boyunu ya da iki dairenin çapını eşit tut'],
  ['tangent', 'Teğet', 'Daire ya da yayı bir kenara, başka bir daireye değdir'],
  ['concentric', 'Eş merkez', 'İki dairenin merkezini üst üste tut'],
  ['coincident', 'Çakıştır', 'Noktayı başka bir noktanın, kenarın ya da dairenin üstünde tut'],
  ['midpoint', 'Orta', 'Noktayı bir kenarın tam ortasında tut'],
  ['fixed', 'Sabitle', 'Noktayı, kenarı ya da daireyi yerinde kilitle'],
];

export const DIALOG_HTML = `
<div class="sketch-bar">
  <b data-el="title">Eskiz</b>
  <div class="sketch-group" data-el="tools">
    ${button('tool', 'line', 'Çizgi', 'L')}
    ${button('tool', 'rectangle', 'Dikdörtgen', 'R')}
    ${button('tool', 'circle', 'Daire', 'C')}
    ${button('tool', 'slot', 'Kanal', 'K')}
    ${button('tool', 'polygon', 'Çokgen', 'P')}
    ${button('tool', 'select', 'Seç', 'V')}
  </div>
  <button data-el="arc" title="A">Yay</button>
  <label data-el="sidesField" hidden>Kenar <input data-el="sides" value="6" size="2"></label>
  <label><input type="checkbox" data-el="hole"> Boşluk çiz</label>
  <button data-el="undo" title="Geri al">${icon(GLYPHS.undo)}</button>
  <button data-el="redo" title="Yinele">${icon(GLYPHS.redo)}</button>
  <button data-el="remove">Sil</button>
  <button data-el="onFace" title="Tabla yerine bir parçanın yüzüne çiz" hidden>Yüze çiz</button>
  <span class="backlash"></span>
  <button data-el="cancel">Vazgeç</button>
  <button data-el="done" class="main">Katı yap</button>
</div>
<div class="sketch-bar sketch-edit-bar" data-el="editTools">
  ${button('tool', 'trim', 'Kırp', 'Kesişimler arasında kalan parçayı sil (T)')}
  ${button('tool', 'offset', 'Ötele', 'Şeklin eşit uzaklıkta bir kopyasını çiz (O)')}
  <label data-el="roundField" hidden><input type="checkbox" data-el="round"> Köşeleri yuvarla</label>
  <i></i>
  ${RELATION_TOOLS.map(([id, label, title]) => button('tool', id, label, title)).join('')}
</div>
<div class="sketch-middle">
  <svg data-el="canvas" tabindex="0" aria-label="Çizim alanı"></svg>
  <div data-el="overlay" class="sketch-overlay"></div>
  <aside data-el="panel" class="sketch-panel"></aside>
</div>
<div class="sketch-foot">
  <span data-el="hint"></span>
  <span class="backlash"></span>
  <span data-el="freedom" class="sketch-freedom"></span>
  <span data-el="position" class="sketch-position"></span>
  <button data-el="image" class="small">Resim altlığı</button>
  <label>Adım <select data-el="grid"><option value="0.1">0,1</option><option value="0.5">0,5</option><option value="1" selected>1</option><option value="5">5</option></select> mm</label>
</div>`;
