// Top view with motor numbers, spin directions and the nose arrow.
import { SvgWriter } from './svg.js';

const WIDTH = 480;
const CENTER = WIDTH / 2;
const RADIUS = 150;
const RING = 42;

export function drawMotorMap(layout, { theme = 'auto', highlight = null } = {}) {
  const svg = new SvgWriter(WIDTH);
  const centerY = 262;
  const farthest = Math.max(...layout.motors.map(motor => Math.hypot(motor.x, motor.y)));
  svg.text(CENTER, 28, 'Üstten görünüş', { size: 20, anchor: 'middle', bold: true });
  svg.line(
    [
      [CENTER, 78],
      [CENTER, 44],
    ],
    { stroke: 'accent', width: 4 },
  );
  svg.line(
    [
      [CENTER - 10, 56],
      [CENTER, 44],
      [CENTER + 10, 56],
    ],
    { stroke: 'accent', width: 4 },
  );
  svg.text(CENTER + 20, 66, 'ön', { size: 18, fill: 'accent' });
  const isStacked = layout.motors.some(motor => motor.level === 'bottom');
  const tops = layout.motors.filter(motor => motor.level === 'top');
  const place = motor => [CENTER + (motor.x / farthest) * RADIUS, centerY - (motor.y / farthest) * RADIUS];
  for (const motor of tops) {
    svg.line([[CENTER, centerY], place(motor)], { stroke: 'line', width: 10 });
  }
  svg.rect(CENTER - 34, centerY - 34, 68, 68, { radius: 12 });
  for (const motor of tops) {
    const [x, y] = place(motor);
    const below = layout.motors.find(item => item.level === 'bottom' && item.angle === motor.angle);
    drawRing(svg, motor, x, y, highlight);
    const under = below ? `alt: ${below.number} ${below.direction}` : '';
    if (under) {
      svg.text(x, y + RING + 20, under, { size: 16, anchor: 'middle' });
    }
  }
  const note = isStacked ? 'Büyük sayı üst motor' : 'Sayılar kart çıkışı (S1, S2 …)';
  svg.text(CENTER, 508, note, { size: 16, anchor: 'middle', fill: 'muted' });
  svg.text(CENTER, 532, 'CW saat yönü, CCW ters yön', { size: 16, anchor: 'middle', fill: 'muted' });
  return svg.finish(548, { title: 'Motor sırası', description: 'Motor numaraları ve dönüş yönleri, üstten.', theme });
}

function drawRing(svg, motor, x, y, highlight) {
  const strong = highlight === motor.number;
  svg.raw(`<g data-motor="${motor.number}">`);
  svg.rect(x - RING, y - RING, RING * 2, RING * 2, {
    radius: RING,
    fill: 'paper',
    stroke: strong ? 'battery' : 'accent',
    strokeWidth: strong ? 5 : 3,
  });
  svg.text(x, y + 4, String(motor.number), { size: 26, anchor: 'middle', bold: true });
  svg.text(x, y + 24, motor.direction, { size: 15, anchor: 'middle' });
  // An arc arrow shows the spin.
  const turn = motor.direction === 'CW' ? 1 : -1;
  const radius = RING - 9;
  const startX = x - turn * radius * Math.cos(Math.PI / 5);
  const endX = x + turn * radius * Math.cos(Math.PI / 5);
  const arcY = y - radius * Math.sin(Math.PI / 5);
  const sweep = turn === 1 ? 1 : 0;
  const numbers = [startX, arcY, endX].map(value => Math.round(value * 10) / 10);
  svg.raw(
    `<path d="M${numbers[0]} ${numbers[1]}A${radius} ${radius} 0 0 ${sweep} ${numbers[2]} ${numbers[1]}" fill="none" stroke="var(--dw-accent,var(--dw-accent-base))" stroke-width="3"/>`,
  );
  svg.line(
    [
      [endX - turn * 9, arcY - 7],
      [endX, arcY],
      [endX - turn * 1, arcY - 12],
    ],
    { stroke: 'accent', width: 3 },
  );
  svg.raw('</g>');
}
