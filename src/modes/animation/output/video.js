// Turns drawn pictures into a video file, picture by picture, so the length is exact however slow the computer is.

import { mp4 } from './mp4.js';
import { webm } from './webm.js';

const RUN_UP = 6; // pictures

const CODECS = {
  mp4: ['avc1.640033', 'avc1.640028', 'avc1.4d0033', 'avc1.42e033', 'avc1.420033'],
  webm: ['vp09.00.41.08', 'vp8'],
};

async function settingsFor(kind, size) {
  if (typeof VideoEncoder === 'undefined') return null;
  for (const codec of CODECS[kind]) {
    const { width, height, fps } = size;
    const config = {
      codec,
      width,
      height,
      framerate: fps,
      bitrate: Math.round(width * height * fps * 0.16),
      latencyMode: 'quality',
      ...(kind === 'mp4' ? { avc: { format: 'avc' } } : {}),
    };
    try {
      if ((await VideoEncoder.isConfigSupported(config)).supported) return config;
    } catch {
      // This browser does not know the codec at all; the next one is tried
    }
  }
  return null;
}

/** The kinds of video this browser can write: ['mp4', 'webm'], some of them or none. */
export async function videoKinds() {
  const size = { width: 1920, height: 1080, fps: 30 };
  const found = [];
  for (const kind of Object.keys(CODECS)) if (await settingsFor(kind, size)) found.push(kind);
  return found;
}

/** A short pause that a page in the background gets too; timers there wait a whole second. */
const breathe = () =>
  new Promise(resolve => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      resolve();
    };
    port2.postMessage(0);
  });

/**
 * draw(index): draws one picture and returns its canvas. onProgress(share). isStopped(): true gives up.
 * Returns { file, seconds } or null when stopped.
 */
export async function recordVideo({
  kind,
  width,
  height,
  fps,
  count,
  draw,
  onProgress = () => {},
  isStopped = () => false,
}) {
  const config = await settingsFor(kind, { width, height, fps });
  if (!config) throw new Error('Bu tarayıcı bu boyda video yazamıyor');
  const chunks = [];
  let details = null;
  let problem = null;
  const encoder = new VideoEncoder({
    output(chunk, extra) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      chunks.push({ data, time: chunk.timestamp / 1000, key: chunk.type === 'key' });
      if (extra?.decoderConfig) details = extra.decoderConfig;
    },
    error(error) {
      problem = error;
    },
  });
  encoder.configure(config);
  // Encoders start with a coarse picture. A short run-up that is thrown away lets the first one be as good as the rest
  for (let index = -RUN_UP; index < count && !problem; index += 1) {
    if (isStopped()) {
      encoder.close();
      return null;
    }
    const frame = new VideoFrame(draw(Math.max(0, index)), {
      timestamp: Math.round(((index + RUN_UP) * 1e6) / fps),
      duration: Math.round(1e6 / fps),
    });
    encoder.encode(frame, { keyFrame: index === -RUN_UP || (index >= 0 && index % (fps * 2) === 0) });
    frame.close();
    onProgress(Math.max(0, index + 1) / count);
    // Lets the screen breathe and the encoder catch up
    do await breathe();
    while (encoder.encodeQueueSize > 4 && !problem);
  }
  if (!problem) await encoder.flush().catch(error => (problem ??= error));
  if (encoder.state !== 'closed') encoder.close();
  if (problem) throw new Error(`Video yazılamadı: ${problem.message}`);
  // The encoder may have needed a while for its last pictures
  if (isStopped()) return null;
  chunks.splice(0, RUN_UP);
  for (const chunk of chunks) chunk.time -= (RUN_UP * 1000) / fps;
  if (chunks.length !== count || !chunks[0].key) throw new Error('Video yazılamadı: bazı kareler eksik kaldı');
  const seconds = count / fps;
  if (kind === 'webm')
    return { file: webm({ width, height, codec: config.codec === 'vp8' ? 'V_VP8' : 'V_VP9', chunks, duration: seconds }), seconds }; // prettier-ignore
  return { file: mp4({ width, height, fps, chunks, description: new Uint8Array(details.description), colorSpace: details.colorSpace }), seconds }; // prettier-ignore
}
