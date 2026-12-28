// Files to take away.

import { button, download, element, note, section } from '../../../shared/dom.js';
import { exportGlb } from '../../output/gltf.js';
import { count, megabytes } from '../format.js';

const fileName = name =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'animasyon';

export function outputPage(app) {
  const { studio, toast, bodies } = app;
  const { work, skeleton } = studio;
  const body = bodies.body();
  const filled = work.clips.filter(clip => Object.keys(clip.tracks).length);
  const triangles = body ? body.meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0) : 0;

  function saveGlb() {
    const file = exportGlb({ body, skeleton, clips: filled });
    download(`${fileName(studio.subject.label)}.glb`, file, 'model/gltf-binary');
    toast(`GLB indirildi: ${filled.length} hareket, ${megabytes(file.length)}`);
  }

  return [
    element('h2', { textContent: 'Çıktı' }),
    section(
      'Oyun dosyası',
      element('p', {
        textContent:
          'GLB dosyasını Unity, Godot, Unreal ve Blender açar. Modeli, iskeleti ve bütün hareketleri birlikte taşır.',
      }),
      element('p', {
        className: 'animation-parts',
        textContent: `${count(triangles)} üçgen, ${skeleton.bones.length} kemik, ${filled.length} hareket`,
      }),
      filled.length
        ? null
        : note('Henüz anahtarı olan bir hareket yok. Dosyaya yalnız duran model yazılır.', 'warning'),
      button('GLB indir', saveGlb, { className: 'is-primary', disabled: !body, dataset: { save: 'glb' } }),
    ),
  ];
}
