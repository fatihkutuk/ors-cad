// Editable sizes of a shape: the two labels next to it and the fields of the side panel. DOM-free.
import { box as boxValue, fitInto } from './shapeMath.js';
import { distance, round6 } from './geometry.js';
import { pointsOf, translate } from './model.js';

const slotEnd = (s, length) => {
  const now = distance(s.a, s.b) || 1;
  return [0, 1].map(i => round6(s.a[i] + ((s.b[i] - s.a[i]) * length) / now));
};

// Labels at the bottom and the right of the shape. The lower left corner stays put; round shapes grow from their centre.
export function boxSizes(s) {
  if (s.m)
    return [
      { place: 'bottom', name: 'Çap', prefix: 'Ø ', read: q => q.r * 2, write: n => ({ ...s, r: round6(n / 2) }) },
    ];
  if (s.type === 'slot') {
    return [
      {
        place: 'bottom',
        name: 'Merkez arası',
        prefix: '↔ ',
        read: q => distance(q.a, q.b),
        write: n => ({ ...s, b: slotEnd(s, n) }),
      },
      {
        place: 'right',
        name: 'Kanal genişliği',
        prefix: '',
        read: q => q.r * 2,
        write: n => ({ ...s, r: round6(n / 2) }),
      },
    ];
  }
  const box = boxValue(s);
  const [width, height] = [box[2] - box[0], box[3] - box[1]];
  const fit = (w, h) => fitInto(s, box, [box[0], box[1], box[0] + w, box[1] + h]);
  const sizes = [];
  if (width > 1e-6)
    sizes.push({
      place: 'bottom',
      name: 'Genişlik',
      prefix: '',
      read: q => boxValue(q)[2] - boxValue(q)[0],
      write: n => fit(n, height),
    });
  if (height > 1e-6)
    sizes.push({
      place: 'right',
      name: 'Yükseklik',
      prefix: '',
      read: q => boxValue(q)[3] - boxValue(q)[1],
      write: n => fit(width, n),
    });
  return sizes;
}

// Fields of the side panel: { name, read, write, min }
export function panelFields(s) {
  const field = (name, read, write, min = -1e4) => ({ name, read, write, min });
  if (s.type === 'rect') {
    const [w, h] = [s.b[0] - s.a[0], s.b[1] - s.a[1]];
    const at = (x, y, width, height) => ({ ...s, a: [x, y], b: [round6(x + width), round6(y + height)] });
    return [
      field(
        'Genişlik',
        q => q.b[0] - q.a[0],
        n => at(...s.a, n, h),
        0.1,
      ),
      field(
        'Yükseklik',
        q => q.b[1] - q.a[1],
        n => at(...s.a, w, n),
        0.1,
      ),
      field(
        'Köşe',
        q => q.yr || 0,
        n => ({ ...s, yr: n }),
        0,
      ),
      field(
        'Sol X',
        q => q.a[0],
        n => at(n, s.a[1], w, h),
      ),
      field(
        'Alt Y',
        q => q.a[1],
        n => at(s.a[0], n, w, h),
      ),
    ];
  }
  if (s.m) {
    const fields = [
      field(
        'Çap',
        q => q.r * 2,
        n => ({ ...s, r: n / 2 }),
        0.1,
      ),
    ];
    if (s.k) {
      fields.push(
        field(
          'Kenar',
          q => q.k,
          n => ({ ...s, k: Math.max(3, Math.min(60, Math.round(n))) }),
          3,
        ),
      );
      fields.push(
        field(
          'Dönüş',
          q => q.angle || 0,
          n => ({ ...s, angle: n }),
        ),
      );
    }
    fields.push(
      field(
        'Merkez X',
        q => q.m[0],
        n => ({ ...s, m: [n, s.m[1]] }),
      ),
    );
    fields.push(
      field(
        'Merkez Y',
        q => q.m[1],
        n => ({ ...s, m: [s.m[0], n] }),
      ),
    );
    return fields;
  }
  if (s.type === 'slot') {
    return [
      field(
        'Merkez arası',
        q => distance(q.a, q.b),
        n => ({ ...s, b: slotEnd(s, n) }),
        0.1,
      ),
      field(
        'Genişlik',
        q => q.r * 2,
        n => ({ ...s, r: n / 2 }),
        0.1,
      ),
    ];
  }
  const lowest = axis => q => Math.min(...pointsOf(q).map(p => p[axis]));
  const fields = [
    field('Sol X', lowest(0), n => translate(s, n - lowest(0)(s), 0)),
    field('Alt Y', lowest(1), n => translate(s, 0, n - lowest(1)(s))),
  ];
  const edges = Math.min(12, s.n.length - (s.isOpen ? 1 : 0));
  for (let i = 0; i < edges; i++) {
    const next = (i + 1) % s.n.length;
    const read = q => distance(q.n[i], q.n[next]);
    // Changing an edge moves its end; in an open line everything after it comes along
    const write = n => {
      const now = read(s);
      if (!now) return s;
      const copy = structuredClone(s);
      const move = [0, 1].map(k => (s.n[next][k] - s.n[i][k]) * (n / now - 1));
      copy.n.forEach((p, j) => {
        if (s.isOpen ? j <= i : j !== next) return;
        p[0] = round6(p[0] + move[0]);
        p[1] = round6(p[1] + move[1]);
      });
      return copy;
    };
    fields.push(field(`Kenar ${i + 1}`, read, write, 0.1));
  }
  return fields;
}
