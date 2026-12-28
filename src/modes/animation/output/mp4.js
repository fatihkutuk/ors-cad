// Puts finished H.264 pictures into an MP4 file that every player and phone opens. One video track, no sound.

import { joined } from './webm.js';

const text = value => new TextEncoder().encode(value);
const u8 = (...values) => Uint8Array.from(values);
const u16 = (...values) => joined(values.map(value => u8((value >> 8) & 255, value & 255)));
const u32 = (...values) => joined(values.map(value => u8((value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255))); // prettier-ignore
const box = (name, ...content) => joined([u32(8 + content.reduce((sum, part) => sum + part.length, 0)), text(name), ...content]); // prettier-ignore
const full = (name, version, flags, ...content) => box(name, u32(version * 0x1000000 + flags), ...content);
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
const COLORS = { bt709: 1, bt470bg: 5, smpte170m: 6, 'iec61966-2-1': 13 };

/**
 * chunks: [{ data, key }] in order, all equally long: fps pictures a second.
 * description: the avcC data of the encoder. colorSpace: what the encoder says about its colours.
 */
export function mp4({ width, height, fps, chunks, description, colorSpace }) {
  const scale = fps * 512;
  const step = 512;
  const length = chunks.length * step;
  const color = colorSpace?.primaries
    ? box('colr', text('nclx'), u16(COLORS[colorSpace.primaries] ?? 1, COLORS[colorSpace.transfer] ?? 1, COLORS[colorSpace.matrix] ?? 1), u8(colorSpace.fullRange ? 128 : 0)) // prettier-ignore
    : new Uint8Array(0);
  const picture = box(
    'avc1',
    u32(0),
    u16(0, 1),
    u32(0, 0, 0, 0),
    u16(width, height),
    u32(0x480000, 0x480000, 0),
    u16(1),
    new Uint8Array(32),
    u16(24, 0xffff),
    box('avcC', description),
    color,
  );
  const keys = chunks.flatMap((chunk, index) => (chunk.key ? [index + 1] : []));
  const start = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  const describe = offset =>
    box(
      'moov',
      full('mvhd', 0, 0, u32(0, 0, scale, length, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0, 2)),
      box(
        'trak',
        full('tkhd', 0, 3, u32(0, 0, 1, 0, length, 0, 0), u16(0, 0, 0, 0), MATRIX, u32(width * 65536, height * 65536)),
        box(
          'mdia',
          full('mdhd', 0, 0, u32(0, 0, scale, length), u16(0x55c4, 0)),
          full('hdlr', 0, 0, u32(0), text('vide'), u32(0, 0, 0), text('Video\0')),
          box(
            'minf',
            full('vmhd', 0, 1, u16(0, 0, 0, 0)),
            box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))),
            box(
              'stbl',
              full('stsd', 0, 0, u32(1), picture),
              full('stts', 0, 0, u32(1, chunks.length, step)),
              full('stss', 0, 0, u32(keys.length, ...keys)),
              full('stsc', 0, 0, u32(1, 1, chunks.length, 1)),
              full('stsz', 0, 0, u32(0, chunks.length, ...chunks.map(chunk => chunk.data.length))),
              full('stco', 0, 0, u32(1, offset)),
            ),
          ),
        ),
      ),
    );
  const offset = start.length + describe(0).length + 8;
  return joined([start, describe(offset), box('mdat', ...chunks.map(chunk => chunk.data))]);
}
