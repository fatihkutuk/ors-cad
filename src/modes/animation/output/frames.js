// All pictures of a movement in one ZIP file. No DOM: the caller draws and turns a picture into PNG data.

import { Zip, ZipPassThrough } from 'fflate';

/** drawPng(index): a promise of the PNG data. Returns the pieces of the file, or null when it was stopped. */
export async function zipFrames({ name, count, drawPng, onProgress = () => {}, isStopped = () => false }) {
  const parts = [];
  const zip = new Zip((error, data) => {
    if (error) throw error;
    parts.push(data);
  });
  for (let index = 0; index < count; index += 1) {
    if (isStopped()) return null;
    const file = new ZipPassThrough(`${name}-${String(index + 1).padStart(4, '0')}.png`);
    const data = await drawPng(index);
    zip.add(file);
    file.push(data, true);
    onProgress((index + 1) / count);
  }
  zip.end();
  return isStopped() ? null : parts;
}
