// Puts finished VP9 pictures into a WebM file. Only what a single video track needs.

const text = value => new TextEncoder().encode(value);

function number(value, size) {
  const bytes = new Uint8Array(size);
  let rest = value;
  for (let at = size - 1; at >= 0; at -= 1) {
    bytes[at] = rest % 256;
    rest = Math.floor(rest / 256);
  }
  return bytes;
}
const whole = value => number(value, Math.max(1, Math.ceil(Math.log2(value + 1) / 8)));
function real(value) {
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setFloat64(0, value);
  return bytes;
}
export function joined(parts) {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    at += part.length;
  }
  return result;
}

/** One element: its id, its length written in eight bytes, its content. */
function element(id, ...content) {
  const size = content.reduce((sum, part) => sum + part.length, 0);
  const length = number(size, 8);
  length[0] = 0x01;
  const code = whole(id);
  return joined([code, length, ...content]);
}

/** chunks: [{ data: Uint8Array, time: ms, key: boolean }], duration in seconds. */
export function webm({ width, height, codec = 'V_VP9', chunks, duration }) {
  const head = element(
    0x1a45dfa3,
    element(0x4286, whole(1)),
    element(0x42f7, whole(1)),
    element(0x42f2, whole(4)),
    element(0x42f3, whole(8)),
    element(0x4282, text('webm')),
    element(0x4287, whole(4)),
    element(0x4285, whole(2)),
  );
  const info = element(
    0x1549a966,
    element(0x2ad7b1, whole(1e6)),
    element(0x4489, real(duration * 1000)),
    element(0x4d80, text('Ors CAD')),
    element(0x5741, text('Ors CAD')),
  );
  const tracks = element(
    0x1654ae6b,
    element(
      0xae,
      element(0xd7, whole(1)),
      element(0x73c5, whole(1)),
      element(0x83, whole(1)),
      element(0x9c, whole(0)),
      element(0x86, text(codec)),
      element(0xe0, element(0xb0, whole(width)), element(0xba, whole(height))),
    ),
  );
  // A cluster starts at every picture that stands on its own
  const clusters = [];
  for (const chunk of chunks) {
    const last = clusters.at(-1);
    if (!last || chunk.key || chunk.time - last.time > 30000)
      clusters.push({ time: Math.round(chunk.time), blocks: [] });
    const { time, blocks } = clusters.at(-1);
    blocks.push(element(0xa3, Uint8Array.of(0x81), number(Math.round(chunk.time) - time, 2), Uint8Array.of(chunk.key ? 0x80 : 0), chunk.data)); // prettier-ignore
  }
  const bodies = clusters.map(({ time, blocks }) => element(0x1f43b675, element(0xe7, number(time, 4)), ...blocks));
  // The table for jumping comes first, so its size must not depend on what it holds
  const table = places =>
    element(
      0x1c53bb6b,
      ...clusters.map(
        ({ time }, index) =>
        element(0xbb, element(0xb3, number(time, 4)), element(0xb7, element(0xf7, whole(1)), element(0xf1, number(places[index], 8)))), // prettier-ignore
      ),
    );
  const places = [];
  let at = info.length + tracks.length + table(clusters.map(() => 0)).length;
  for (const body of bodies) {
    places.push(at);
    at += body.length;
  }
  return joined([head, element(0x18538067, info, tracks, table(places), ...bodies)]);
}
