// Documents and files: open, save, import, export.
import { validate, newId, uniqueName } from '../core/document.js';
import { toStored, fromStored } from '../core/file-format.js';
import { threeMf, stl, obj } from '../io/export.js';
import * as importFile from '../io/import.js';
import { designGlb } from '../io/design-glb.js';
import { makeStepFile, readStepFile } from './step-files.js';
import { closeTemporary } from './panels.js';
import { S, usedMeshes, createNode } from './state.js';
import { boxOfAll } from './view.js';
import { status } from './status.js';
import { add } from './actions.js';
import { menu } from './menus.js';
import { app, $ } from './context.js';

let designNumber = 0; // goes up when another design is opened

export function load(b) {
  const {
    doc: { modes: modeData, ...doc },
    mesh,
  } = validate(b);
  closeTemporary();
  app.modes.load(modeData);
  for (const [k, a] of mesh) app.K.meshes.set(k, a);
  designNumber += 1;
  S.doc = doc;
  S.selected = new Set();
  S.lastDuplicate = null;
  S.clearHistory();
  const inUse = new Set([...Object.keys(usedMeshes(doc.nodes)), ...Object.keys(usedMeshes(S.clipboard || []))]);
  for (const k of [...app.K.meshes.keys()]) if (!inUse.has(k)) app.K.meshes.delete(k);
  $('#documentName').value = doc.name;
  S.refresh();
  app.G.look('iso', boxOfAll(), 0);
}

// A value being typed is applied first, then saved. While a window or a tool is open the document is half done.
export function save() {
  const a = document.activeElement;
  if (a?.matches?.('input,textarea') && !a.closest('dialog')) a.blur();
  if (document.querySelector('#sketchDialog[open]')) return status('Önce eskizi bitir, sonra kaydet', 1);
  if (S.previewing || app.tool.active()) return status('Önce açık aracı uygula ya da kapat, sonra kaydet', 1);
  if (!document.querySelector('dialog[open]')) app.gallery.save();
}

const fileName = () =>
  S.doc.name
    .trim()
    .replace(/[ıİşŞğĞüÜöÖçÇ]/g, c => 'iIsSgGuUoOcC'['ıİşŞğĞüÜöÖçÇ'.indexOf(c)])
    .replace(/[^\w. -]/g, '')
    .replace(/\s+/g, '-') || 'design';

function download(v, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([v])), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** Numbers of the imported meshes that the parts use, with copies of their points. */
function meshCopies(nodes, copies = {}) {
  for (const { type, mesh, children } of nodes) {
    const found = type === 'mesh' && app.K.meshes.get(mesh);
    if (found) copies[mesh] = { v: Float32Array.from(found.v), u: Uint32Array.from(found.u) };
    if (children) meshCopies(children, copies);
  }
  return copies;
}

/** Other CAD programs get every part, bought screws included: this file is for designing on, not for printing. */
async function saveStep(nodes, openHoles) {
  const name = `${fileName()}.step`;
  const copy = JSON.parse(JSON.stringify({ nodes, variables: S.doc.vars ?? [] }));
  try {
    const result = await makeStepFile({ ...copy, meshes: meshCopies(nodes) });
    if (!result) return status('STEP indirilmedi');
    download(result.text, name);
    const written = result.parts.filter(part => part.state !== 'skipped').length;
    status(
      `${name} indirildi: ${written} parça` + (openHoles ? `. ${openHoles} açılmamış delik dosyaya girmedi` : ''),
      !!openHoles,
    );
  } catch (error) {
    status(`STEP hazırlanamadı: ${error.message}`, 1);
  }
}

export function outward(t, only) {
  if (t === 'ors') {
    download(
      JSON.stringify(toStored({ version: 2, ...S.doc, ...app.modes.toDocument(), mesh: usedMeshes(S.doc.nodes) })),
      fileName() + '.ors',
    );
    return status(`${fileName()}.ors indirildi`);
  }
  if (t === 'png') {
    const s = S.selected;
    S.selected = new Set();
    S.draw();
    app.G.rn.render(app.G.scene, app.G.cam);
    app.G.rn.domElement.toBlob(b => {
      download(b, fileName() + '.png');
      S.selected = s;
      S.draw();
    });
    return;
  }
  if (S.fail) return status('İndirilmedi. Önce değişken hatasını düzelt: ' + S.fail, 1);
  const candidate = S.doc.nodes.filter(d => !d.hidden && (!only || S.selected.has(d.id))),
    broken = candidate.find(d => S.last.get(d.id)?.fail);
  if (broken) return status(`İndirilmedi. Önce düzelt: ${broken.name}, ${S.last.get(broken.id).fail}`, 1);
  const solid = candidate.filter(d => d.operation !== 'hole'),
    output = new Map();
  if (t === 'step' || t === 'glb') {
    if (!solid.length) return status('İndirilecek katı parça yok', 1);
    const openHoles = candidate.length - solid.length;
    if (t === 'step') return saveStep(solid, openHoles);
    try {
      download(designGlb(S.doc, app.K, new Set(solid.map(d => d.id))), `${fileName()}.glb`);
    } catch (error) {
      return status(`GLB hazırlanamadı: ${error.message}`, 1);
    }
    return status(
      `${fileName()}.glb indirildi` + (openHoles ? `. ${openHoles} açılmamış delik dosyaya girmedi` : ''),
      !!openHoles,
    );
  }
  let mt = 0;
  for (const d of solid) {
    const m = S.output(d);
    if (m) output.set(d.id, m);
    if (m !== S.last.get(d.id).m) mt++;
  }
  const l = solid.filter(d => output.has(d.id));
  if (!l.length)
    return status(
      mt
        ? only
          ? 'Seçili parça satın alınır, çıktıya girmez. Yine de basacaksan sağ panelde "Çıktıya girmesin" işaretini kaldır'
          : 'Tasarımda yalnız satın alınan parçalar var, basılacak parça yok'
        : 'İndirilecek katı parça yok',
      1,
    );
  const empty = candidate.length - solid.length;
  if (t === '3mf')
    download(
      threeMf(l.map(d => ({ name: d.name, color: d.color, ...app.K.mesh(output.get(d.id)) }))),
      fileName() + '.3mf',
    );
  else {
    const { m, erase: s } = app.K.union(l.map(d => output.get(d.id)));
    download((t === 'stl' ? stl : obj)(app.K.mesh(m)), `${fileName()}.${t}`);
    if (s) m.delete();
  }
  status(
    `${fileName()}.${t} indirildi` +
      (mt ? '. Satın alınan parçalar (vida, yay gibi) çıktıya girmedi' : '') +
      (empty ? `. ${empty} açılmamış delik çıktıya girmedi` : '') +
      (S.doc.assembly && !only ? '. Parçalar birleşik duruyor: basmak için önce Baskıya diz' : ''),
    !!empty || (!!S.doc.assembly && !only),
  );
}

export async function receiveFile(f) {
  if (S.previewing) return status('Önce açık olan işi bitir', 1);
  if (app.tool.active()) app.tool.close(true);
  const u = f.name.split('.').pop().toLowerCase(),
    name = f.name.replace(/\.[^.]+$/, '').slice(0, 40);
  if (f.size > 80e6) return status('Dosya 80 MB sınırını aşıyor', 1);
  status(`${f.name} açılıyor`);
  const design = designNumber;
  const added = []; // meshes that no part uses yet
  try {
    if (u === 'ors' || u === 'json') {
      await app.gallery.fresh(fromStored(JSON.parse(await f.text())));
      return;
    }
    if (u === 'svg') {
      const c = app.K.infill(await importFile.readSvg(await f.text()));
      if (!c.length) throw new Error('SVG içinde dolu alan yok');
      add('drawing', { drawing: c, p: { h: 3 }, name });
      return status(`${f.name} 50 mm genişlikte eklendi`);
    }
    let left = 0; // surfaces that are no solid
    let l =
      u === 'stl'
        ? [importFile.stlOku(await f.arrayBuffer())]
        : u === 'obj'
          ? [importFile.objOku(await f.text())]
          : u === '3mf'
            ? importFile.readThreeMf(await f.arrayBuffer())
            : u === 'step' || u === 'stp'
              ? await readStepFile(f)
              : undefined;
    if (l === null) return status(`${f.name} açılmadı`);
    if (l?.parts) ({ parts: l, left } = l);
    // Reading takes a while; meanwhile another design or tool may have been opened
    if (design !== designNumber) throw new Error('bu sırada başka bir tasarım açıldı');
    if (S.previewing) throw new Error('önce açık olan işi bitir, sonra yeniden dene');
    if (app.tool.active()) app.tool.close(true);
    if (!l) throw new Error('Bu dosya türü desteklenmiyor. STEP, STL, OBJ, 3MF, SVG ya da .ors seç');
    const hz = importFile.sitAll(l),
      nodes = [];
    for (const a of hz) {
      const no = 'mesh' + newId();
      app.K.meshes.set(no, a);
      added.push(no);
      app.K.single({ type: 'mesh', mesh: no });
      const color = a.color ? { color: a.color } : {};
      const node = createNode('mesh', { mesh: no, name: a.name || name, position: a.position, ...color });
      node.name = uniqueName([...S.doc.nodes, ...nodes], node.name);
      nodes.push(node);
    }
    if (hz.length === 1) {
      add('mesh', { mesh: nodes[0].mesh, name: l[0].name || name, ...(l[0].color ? { color: l[0].color } : {}) });
    } else {
      S.modify(() => {
        S.doc.nodes.push(...nodes);
        S.selected = new Set(nodes.map(d => d.id));
      });
      app.G.look(null, boxOfAll());
    }
    status(`${f.name} eklendi` + (left ? `. ${left} açık yüzey alınmadı, yalnız kapalı gövdeler gelir` : ''), !!left);
  } catch (h) {
    const used = new Set(S.doc.nodes.map(d => d.mesh));
    for (const no of added) if (!used.has(no)) app.K.meshes.delete(no);
    status(`${f.name} açılamadı: ${h.message}`, 1);
  }
}

export function setupFiles() {
  const nameField = $('#documentName');
  nameField.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Enter') nameField.blur();
  };
  nameField.onchange = () =>
    S.modify(() => {
      S.doc.name = nameField.value.trim() || 'Adsız tasarım';
      nameField.value = S.doc.name;
    });
  $('#designs').onclick = $('#main').onclick = e => {
    e.preventDefault();
    app.gallery.open('mine');
  };
  $('#projectsOpen').onclick = () => app.gallery.open('ready');
  $('#exportOpen').onclick = () => {
    const m = $('#exportMenu');
    if (!m.hidden) {
      m.hidden = true;
      return;
    }
    const n = S.selected.size;
    menu(m, [
      ['STL <em>her dilimleyicide açılır</em>', () => outward('stl')],
      ['3MF <em>parçalar ayrı ve renkli</em>', () => outward('3mf')],
      ['OBJ', () => outward('obj')],
      ['STEP <em>başka CAD programları için, gerçek yüzeylerle</em>', () => outward('step')],
      ['GLB <em>oyun motoru ve Blender için, renkli</em>', () => outward('glb')],
      ['Yalnız seçiliyi STL olarak', () => outward('stl', true), '', n > 0],
      ['Yalnız seçiliyi STEP olarak', () => outward('step', true), '', n > 0],
      null,
      ['Örs dosyası <em>sonra düzenlemek için</em>', () => outward('ors')],
      ['Resim (PNG)', () => outward('png')],
    ]);
  };
  $('#importButton').onclick = () => $('#file').click();
  $('#file').onchange = async e => {
    const l = [...e.target.files];
    e.target.value = '';
    for (const f of l) await receiveFile(f);
  };
  $('#openFromFile').onclick = () => $('#file').click();
  addEventListener('dragover', e => {
    if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
  });
  addEventListener('drop', async e => {
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault();
    for (const f of e.dataTransfer.files) await receiveFile(f);
  });
}
