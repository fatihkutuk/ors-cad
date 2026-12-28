// Makes the files of the output page. Pictures are drawn one after the other; the user can stop at any time.

import { button, download, element } from '../../shared/dom.js';
import { zipFrames } from '../output/frames.js';
import { recordVideo } from '../output/video.js';
import { megabytes, seconds } from './format.js';

const STOPPED = 'Durduruldu, dosya yazılmadı';
const png = canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

export function createExporter(app, container) {
  const { stage, toast, viewport } = app;
  const text = element('span');
  const bar = element('progress', { max: 1, value: 0 });
  let stopped = false;
  const panel = element(
    'div',
    { className: 'animation-export', hidden: true, attributes: { role: 'status' } },
    text,
    bar,
    button('Durdur', () => {
      stopped = true;
    }),
  );
  container.append(panel);
  let busy = false;

  /** Runs `work(picture, report)` with the stage in the size of the file and always gives the screen back. */
  async function run(label, work) {
    if (busy) return;
    busy = true;
    stopped = false;
    text.textContent = label;
    bar.value = 0;
    panel.hidden = false;
    app.stopShow();
    app.setLocked(true);
    const { canvas } = viewport.renderer.getContext();
    canvas.style.objectFit = 'contain';
    const picture = stage.openPicture();
    try {
      await work(picture, share => {
        bar.value = share;
      });
    } catch (error) {
      console.error(error);
      toast(error.message, true);
    } finally {
      picture.finish();
      stage.setClear(false);
      stage.restoreCamera();
      canvas.style.objectFit = '';
      panel.hidden = true;
      busy = false;
      app.setLocked(false);
      app.refreshPose();
    }
  }

  return {
    isBusy: () => busy,
    picture: (name, clear) =>
      run('Resim hazırlanıyor', async picture => {
        stage.setClear(clear);
        app.placeShow();
        // The camera of a single picture is the one on screen
        stage.restoreCamera();
        const file = await png(picture.draw());
        if (stopped) return toast(STOPPED);
        download(`${name}.png`, file);
        return toast(`PNG indirildi: ${picture.width} × ${picture.height}`);
      }),
    pictures: (name, show, fps, clear) =>
      run('Kareler hazırlanıyor', async (picture, report) => {
        stage.setClear(clear);
        const count = Math.max(1, Math.round(show.duration * fps));
        const parts = await zipFrames({
          name,
          count,
          async drawPng(index) {
            app.placeShow(index / fps);
            return new Uint8Array(await (await png(picture.draw())).arrayBuffer());
          },
          onProgress: report,
          isStopped: () => stopped,
        });
        if (!parts) return toast(STOPPED);
        const blob = new Blob(parts, { type: 'application/zip' });
        download(`${name}-kareler.zip`, blob);
        return toast(`${count} kare indirildi, ${megabytes(blob.size)}`);
      }),
    video: (name, show, { kind, fps }) =>
      run('Video hazırlanıyor', async (picture, report) => {
        const count = Math.max(1, Math.round(show.duration * fps));
        const made = await recordVideo({
          kind,
          width: picture.width,
          height: picture.height,
          fps,
          count,
          draw(index) {
            app.placeShow(index / fps);
            return picture.draw();
          },
          onProgress: report,
          isStopped: () => stopped,
        });
        if (!made) return toast(STOPPED);
        download(`${name}.${kind}`, made.file, `video/${kind}`);
        return toast(`Video indirildi: ${seconds(made.seconds)} sn, ${megabytes(made.file.length)}`);
      }),
    dispose() {
      stopped = true;
    },
  };
}
