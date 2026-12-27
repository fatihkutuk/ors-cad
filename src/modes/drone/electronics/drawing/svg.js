// Small SVG string writer. It remembers every label box, so tests can prove that no two overlap.

export const FONT = "system-ui, 'Segoe UI', Roboto, sans-serif";
// Average advance of a system font, as a share of its size. Slightly wide on purpose.
const CHAR_WIDTH = 0.58;
const WIDE_CHAR_WIDTH = 0.66;

export function escapeXml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function textWidth(text, size, bold = false) {
  let width = 0;
  for (const letter of String(text)) {
    const wide = letter !== letter.toLowerCase() || /[mw0-9]/.test(letter);
    width += size * (wide ? WIDE_CHAR_WIDTH : CHAR_WIDTH);
  }
  return width * (bold ? 1.05 : 1);
}

/** Cuts a text so that it fits, with an ellipsis. */
export function fitText(text, size, maxWidth, bold = false) {
  const whole = String(text);
  if (textWidth(whole, size, bold) <= maxWidth) {
    return whole;
  }
  let cut = whole;
  while (cut.length > 1 && textWidth(`${cut}…`, size, bold) > maxWidth) {
    cut = cut.slice(0, -1);
  }
  return `${cut.trimEnd()}…`;
}

/** Splits a text into at most two lines; the second one is cut when it is still too long. */
export function wrapText(text, size, maxWidth) {
  const words = String(text).split(' ');
  let first = words[0];
  let used = 1;
  while (used < words.length && textWidth(`${first} ${words[used]}`, size) <= maxWidth) {
    first = `${first} ${words[used]}`;
    used += 1;
  }
  const rest = words.slice(used).join(' ');
  const lines = [fitText(first, size, maxWidth)];
  if (rest) {
    lines.push(fitText(rest, size, maxWidth));
  }
  return lines;
}

// Colours are CSS variables. The host page may override any of them.
const LIGHT = {
  ink: '#17212b',
  muted: '#55616d',
  paper: '#ffffff',
  box: '#f3f6f9',
  line: '#aab6c2',
  accent: '#0b6bcb',
  battery: '#d42a2a',
  ground: '#1d242b',
  supply5: '#e0761a',
  supplyHigh: '#a23bc4',
  phase: '#5d7488',
  motorSignal: '#0b6bcb',
  serial: '#12855a',
  i2c: '#0b8a99',
  video: '#a88300',
  control: '#7a5a3c',
  signal: '#12855a',
};
const DARK = {
  ink: '#e8eef4',
  muted: '#a5b2bf',
  paper: '#12181e',
  box: '#1d262f',
  line: '#4b5a68',
  accent: '#5fb0ff',
  battery: '#ff6b61',
  ground: '#c9d3dd',
  supply5: '#ffa24d',
  supplyHigh: '#d98bf5',
  phase: '#93abc0',
  motorSignal: '#5fb0ff',
  serial: '#4fd39c',
  i2c: '#45cfe0',
  video: '#f0cb45',
  control: '#d3a77c',
  signal: '#4fd39c',
};

export const NET_KINDS = [
  'battery',
  'ground',
  'supply5',
  'supplyHigh',
  'phase',
  'motorSignal',
  'serial',
  'i2c',
  'video',
  'control',
  'signal',
];

const NET_KIND_NAMES = {
  battery: 'Pil +',
  ground: 'Toprak (GND)',
  supply5: '5 V',
  supplyHigh: '9–12 V',
  phase: 'Motor kablosu',
  motorSignal: 'Motor sinyali',
  serial: 'Seri veri',
  i2c: 'Pusula / CAN',
  video: 'Video',
  control: 'Ölçüm, LED, buzzer',
  signal: 'Sinyal',
};

export function netKindName(kind) {
  return NET_KIND_NAMES[kind] ?? NET_KIND_NAMES.signal;
}

function variables(palette) {
  return Object.entries(palette)
    .map(([name, value]) => `--dw-${kebab(name)}-base:${value}`)
    .join(';');
}

function kebab(name) {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

export function color(name) {
  const key = kebab(name);
  return `var(--dw-${key},var(--dw-${key}-base))`;
}

function themeCss(theme) {
  if (theme === 'light') {
    return `.dw-light{${variables(LIGHT)}}`;
  }
  if (theme === 'dark') {
    return `.dw-dark{${variables(DARK)}}`;
  }
  return `.dw-auto{${variables(LIGHT)}}@media (prefers-color-scheme:dark){.dw-auto{${variables(DARK)}}}`;
}

export class SvgWriter {
  constructor(width) {
    this.width = width;
    this.parts = [];
    this.labels = [];
    this.boxes = [];
  }

  raw(markup) {
    this.parts.push(markup);
  }

  rect(x, y, width, height, { fill = 'box', stroke = 'line', radius = 8, strokeWidth = 1.5, attributes = '' } = {}) {
    this.parts.push(
      `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${radius}" fill="${color(fill)}" stroke="${color(stroke)}" stroke-width="${strokeWidth}"${attributes}/>`,
    );
  }

  box(ref, x, y, width, height, options) {
    this.boxes.push({ ref, x, y, width, height });
    this.rect(x, y, width, height, options);
  }

  text(x, y, content, { size = 18, anchor = 'start', fill = 'ink', bold = false } = {}) {
    const width = textWidth(content, size, bold);
    let left = x;
    if (anchor === 'middle') {
      left = x - width / 2;
    } else if (anchor === 'end') {
      left = x - width;
    }
    this.labels.push({ text: String(content), x: left, y: y - size * 0.78, width, height: size });
    const weight = bold ? ' font-weight="600"' : '';
    this.parts.push(
      `<text x="${n(x)}" y="${n(y)}" font-size="${size}" text-anchor="${anchor}" fill="${color(fill)}"${weight}>${escapeXml(content)}</text>`,
    );
  }

  line(points, { stroke = 'line', width = 2, dash = '' } = {}) {
    const path = points.map(([x, y], index) => `${index ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');
    const dashes = dash ? ` stroke-dasharray="${dash}"` : '';
    this.parts.push(
      `<path d="${path}" fill="none" stroke="${color(stroke)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dashes}/>`,
    );
  }

  dot(x, y, radius, fill) {
    this.parts.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${radius}" fill="${color(fill)}"/>`);
  }

  finish(height, { title, description, theme = 'auto', extraCss = '' }) {
    const head =
      `<svg xmlns="http://www.w3.org/2000/svg" class="dw dw-${theme}" viewBox="0 0 ${n(this.width)} ${n(height)}" role="img" font-family="${escapeXml(FONT)}">` +
      `<title>${escapeXml(title)}</title><desc>${escapeXml(description)}</desc>` +
      `<style>${themeCss(theme)}${extraCss}</style>` +
      `<rect width="${n(this.width)}" height="${n(height)}" fill="${color('paper')}"/>`;
    return {
      svg: `${head}${this.parts.join('')}</svg>`,
      width: this.width,
      height,
      labels: this.labels,
      boxes: this.boxes,
    };
  }
}

function n(value) {
  return Math.round(value * 100) / 100;
}

/** Pairs of label boxes that overlap. Empty when the drawing is clean. */
export function findOverlaps(labels, slack = 0.5) {
  const overlaps = [];
  for (let first = 0; first < labels.length; first += 1) {
    for (let second = first + 1; second < labels.length; second += 1) {
      const a = labels[first];
      const b = labels[second];
      const apartX = a.x + a.width <= b.x + slack || b.x + b.width <= a.x + slack;
      const apartY = a.y + a.height <= b.y + slack || b.y + b.height <= a.y + slack;
      if (!apartX && !apartY) {
        overlaps.push([a.text, b.text]);
      }
    }
  }
  return overlaps;
}
