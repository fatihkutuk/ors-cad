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

export function load(b) {
  const {
    doc: { modes: modeData, ...doc },
    mesh,
  } = validate(b);
  closeTemporary();
  app.modes.load(modeData);
  for (const [k, a] of mesh) app.K.meshes.set(k, a);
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

/** Other CAD programs get every part, bought screws included: this file is for designing on, not for printing. */
async function saveStep(nodes, openHoles) {
  const task = { nodes, variables: S.doc.vars, meshes: usedMeshes(nodes) };
  try {
    const result = await makeStepFile(JSON.parse(JSON.stringify(task)));
    if (!result) return status('STEP indirilmedi');
    download(result.text, `${fileName()}.step`);
    const written = result.parts.filter(part => part.state !== 'skipped').length;
    status(
      `${fileName()}.step indirildi: ${written} parça` +
        (openHoles ? `. ${openHoles} açılmamış delik dosyaya girmedi` : ''),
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
    download(designGlb({ nodes: solid, vars: S.doc.vars }, app.K), `${fileName()}.glb`);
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
    const l =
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
    if (!l) throw new Error('Bu dosya türü desteklenmiyor. STEP, STL, OBJ, 3MF, SVG ya da .ors seç');
    const hz = importFile.sitAll(l),
      nodes = [];
    for (const a of hz) {
      const no = 'mesh' + newId();
      app.K.meshes.set(no, a);
      try {
        app.K.single({ type: 'mesh', mesh: no });
      } catch (h) {
        app.K.meshes.delete(no);
        throw h;
      }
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
    status(`${f.name} eklendi`);
  } catch (h) {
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
