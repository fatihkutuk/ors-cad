// The window that is open while a STEP file is written or read. The work itself runs in a worker and can be stopped.

import { button, element } from '../modes/shared/dom.js';
import { runStep } from '../io/step-client.js';

function progressWindow(title, onStop) {
  const text = element('p', { textContent: 'Katı motoru yükleniyor. İlk açılışta birkaç saniye sürer' });
  const bar = element('progress', { max: 1 });
  const body = element('div', { className: 'stepBody' }, text, bar);
  const footer = element('div', { className: 'dialogFooter' }, button('Vazgeç', onStop));
  const dialog = element(
    'dialog',
    { className: 'tiny', id: 'stepDialog' },
    element('div', { className: 'dialogHeader' }, element('h1', { textContent: title })),
    body,
    footer,
  );
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    onStop();
  });
  document.body.append(dialog);
  dialog.showModal();
  return {
    body,
    footer,
    progress({ done, total, name }) {
      if (!total) return;
      bar.value = done / total;
      text.textContent = done < total ? `${done + 1} / ${total}: ${name || 'Parça'}` : 'Dosya yazılıyor';
    },
    close() {
      dialog.close();
      dialog.remove();
    },
  };
}

/** Runs one task behind the window. Returns null when the person stopped it. */
async function run(title, task) {
  let running;
  const dialog = progressWindow(title, () => running.stop());
  running = runStep(task, progress => dialog.progress(progress));
  try {
    return await running.promise;
  } catch (error) {
    if (error.stopped) return null;
    throw error;
  } finally {
    dialog.close();
  }
}

/** Returns { parts: [{ name, color, v, u }], left } or null. left: open surfaces that stayed behind. */
export const readStepFile = async file =>
  run('STEP dosyası açılıyor', { action: 'read', text: new TextDecoder().decode(await file.arrayBuffer()) });

const list = (title, parts) =>
  parts.length
    ? [
        element('p', { textContent: title }),
        element(
          'ul',
          {},
          parts.slice(0, 8).map(part => element('li', { textContent: part.name })),
          parts.length > 8 ? element('li', { textContent: `ve ${parts.length - 8} parça daha` }) : null,
        ),
      ]
    : [];

/** Parts that lose their true surfaces are named before the file is saved. Resolves to 'all', 'exact' or null. */
function askAbout(parts) {
  const of = state => parts.filter(part => part.state === state);
  const [exact, approximate, skipped] = ['exact', 'approximate', 'skipped'].map(of);
  const [failed, detailed] = [true, false].map(wanted => skipped.filter(part => (part.reason === 'failed') === wanted));
  return new Promise(resolve => {
    const answer = value => () => {
      dialog.close();
      resolve(value);
    };
    const dialog = progressWindow('STEP dosyası hazır', answer(null));
    dialog.body.replaceChildren(
      element('p', { textContent: `${exact.length} parça gerçek yüzeyleriyle yazıldı.` }),
      ...list('Şu parçaların bazı eğri yüzeyleri küçük düz yüzlerden oluşuyor. Ölçüsü ekrandakiyle aynı:', approximate),
      ...list('Şu parçalar STEP için fazla ayrıntılı, dosyaya girmedi. Bunlar için STL kullan:', detailed),
      ...list('Şu parçalar STEP biçimine çevrilemedi, dosyaya girmedi:', failed),
    );
    const some = exact.length + approximate.length > 0;
    dialog.footer.replaceChildren(
      button('Vazgeç', answer(null)),
      ...(exact.length && approximate.length ? [button('Yalnız gerçek yüzeylileri indir', answer('exact'))] : []),
      ...(some ? [button('İndir', answer('all'), { className: 'main' })] : []),
    );
  });
}

/** nodes, variables, meshes: copies of what the design holds. Returns { text, parts } or null when nothing is saved. */
export async function makeStepFile(task) {
  const result = await run('STEP hazırlanıyor', { action: 'write', ...task });
  if (!result || result.parts.every(part => part.state === 'exact')) return result;
  const answer = await askAbout(result.parts);
  if (!answer) return null;
  return answer === 'exact' ? run('STEP hazırlanıyor', { action: 'write', ...task, exactOnly: true }) : result;
}
