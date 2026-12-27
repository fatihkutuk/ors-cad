// Lays pieces out side by side on the table. Works with bounding boxes only.

const GAP = 3;

/** Boxes with min and max → [x, y, z] shift of every piece, centred on the table, or null when they do not fit */
export function packBoxes(boxes, width = 216, depth = 216, gap = GAP) {
  const items = boxes.map((box, index) => ({ index, w: box.max[0] - box.min[0] + gap, d: box.max[1] - box.min[1] + gap }));
  const orders = [
    (a, b) => b.d - a.d || b.w - a.w,
    (a, b) => b.w * b.d - a.w * a.d,
    (a, b) => Math.max(b.w, b.d) - Math.max(a.w, a.d),
    (a, b) => b.w - a.w || b.d - a.d,
  ];
  let best = null;
  for (const order of orders) {
    const result = pack([...items].sort(order), width + gap, depth + gap);
    if (result && (!best || result.used < best.used)) best = result;
  }
  if (!best) return null;
  const right = Math.max(...best.places.map(q => q.x + q.w)) - gap;
  const top = Math.max(...best.places.map(q => q.y + q.d)) - gap;
  const shifts = [];
  for (const q of best.places) {
    const { min } = boxes[q.index];
    shifts[q.index] = [q.x - right / 2 - min[0], q.y - top / 2 - min[1], -min[2]].map(v => Math.round(v * 100) / 100 || 0);
  }
  return shifts;
}

/** Every piece goes to the lowest free corner, then the leftmost one */
function pack(items, width, depth) {
  const places = [];
  const xs = [0];
  const ys = [0];
  for (const item of items) {
    let spot = null;
    for (const y of [...ys].sort((a, b) => a - b)) {
      if (y + item.d > depth + 1e-6) break;
      for (const x of [...xs].sort((a, b) => a - b)) {
        if (x + item.w > width + 1e-6) break;
        const free = places.every(q => x + item.w <= q.x + 1e-6 || q.x + q.w <= x + 1e-6 || y + item.d <= q.y + 1e-6 || q.y + q.d <= y + 1e-6);
        if (free) {
          spot = { ...item, x, y };
          break;
        }
      }
      if (spot) break;
    }
    if (!spot) return null;
    places.push(spot);
    xs.push(spot.x + spot.w);
    ys.push(spot.y + spot.d);
  }
  return { places, used: Math.max(...places.map(q => q.y + q.d)) };
}
