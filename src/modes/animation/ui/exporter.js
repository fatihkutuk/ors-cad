// Makes the files of the output page. Pictures are drawn one after the other; the user can stop at any time.

import { Zip, ZipPassThrough } from 'fflate';
import { button, download, element } from '../../shared/dom.js';
import { recordVideo } from '../output/video.js';
import { megabytes, seconds } from './format.js';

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
        download(`${name}.png`, await png(picture.draw()));
        toast(`PNG indirildi: ${picture.width} × ${picture.height}`);
      }),
    pictures: (name, show, fps, clear) =>
      run('Kareler hazırlanıyor', async (picture, report) => {
        stage.setClear(clear);
        const count = Math.max(1, Math.round(show.duration * fps));
        const parts = [];
        const zip = new Zip((error, data) => {
          if (error) throw error;
          parts.push(data);
        });
        for (let index = 0; index < count; index += 1) {
          if (stopped) return toast('Durduruldu, dosya yazılmadı');
          app.placeShow(index / fps);
          const file = new ZipPassThrough(`${name}-${String(index + 1).padStart(4, '0')}.png`);
          zip.add(file);
          file.push(new Uint8Array(await (await png(picture.draw())).arrayBuffer()), true);
          report((index + 1) / count);
        }
        zip.end();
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
        if (!made) return toast('Durduruldu, dosya yazılmadı');
        download(`${name}.${kind}`, made.file, `video/${kind}`);
        return toast(`Video indirildi: ${seconds(made.seconds)} sn, ${megabytes(made.file.length)}`);
      }),
    dispose() {
      stopped = true;
    },
  };
}
