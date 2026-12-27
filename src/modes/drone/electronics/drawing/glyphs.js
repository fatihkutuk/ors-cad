// The usual circuit signs for parts with two pins. Each one is drawn around (x, y), 44 wide.

const HALF = 22;

function inductor(svg, x, y) {
  const points = [];
  const turns = 4;
  const radius = HALF / turns;
  for (let turn = 0; turn < turns; turn += 1) {
    const centre = x - HALF + radius * (2 * turn + 1);
    for (let step = 0; step <= 8; step += 1) {
      const angle = Math.PI - (step / 8) * Math.PI;
      points.push([centre + radius * Math.cos(angle), y - radius * 1.5 * Math.sin(angle)]);
    }
  }
  svg.line(points, { stroke: 'ink' });
}

function capacitor(svg, x, y) {
  svg.line(
    [
      [x - HALF, y],
      [x - 4, y],
    ],
    { stroke: 'ink' },
  );
  svg.line(
    [
      [x - 4, y - 11],
      [x - 4, y + 11],
    ],
    { stroke: 'ink', width: 3 },
  );
  svg.line(
    [
      [x + 4, y - 11],
      [x + 4, y + 11],
    ],
    { stroke: 'ink', width: 3 },
  );
  svg.line(
    [
      [x + 4, y],
      [x + HALF, y],
    ],
    { stroke: 'ink' },
  );
}

function resistor(svg, x, y) {
  svg.rect(x - HALF, y - 7, HALF * 2, 14, { stroke: 'ink', radius: 1, strokeWidth: 2 });
}

// Pin 1 is the cathode, so the bar is on the left.
function diode(svg, x, y) {
  svg.line(
    [
      [x - HALF, y],
      [x - 9, y],
    ],
    { stroke: 'ink' },
  );
  svg.line(
    [
      [x - 9, y - 10],
      [x - 9, y + 10],
    ],
    { stroke: 'ink', width: 3 },
  );
  svg.line(
    [
      [x - 9, y],
      [x + 9, y - 10],
      [x + 9, y + 10],
      [x - 9, y],
    ],
    { stroke: 'ink' },
  );
  svg.line(
    [
      [x + 9, y],
      [x + HALF, y],
    ],
    { stroke: 'ink' },
  );
}

function button(svg, x, y) {
  svg.line(
    [
      [x - HALF, y],
      [x - 11, y],
    ],
    { stroke: 'ink' },
  );
  svg.line(
    [
      [x + 11, y],
      [x + HALF, y],
    ],
    { stroke: 'ink' },
  );
  svg.dot(x - 11, y, 3, 'ink');
  svg.dot(x + 11, y, 3, 'ink');
  svg.line(
    [
      [x - 14, y - 9],
      [x + 14, y - 9],
    ],
    { stroke: 'ink' },
  );
}

export const GLYPHS = { inductor, capacitor, resistor, diode, button };
export const GLYPH_HALF_WIDTH = HALF;
