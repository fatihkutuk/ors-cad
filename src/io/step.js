// STEP files: exact solids for other CAD programs. Runs in a worker or in Node, never on the page itself.

import { createExactKernel } from '../kernel/exact/index.js';

const MOST_TRIANGLES = 40000; // more flat faces than this makes a file no program opens with ease

const toColor = text => {
  const value = parseInt(String(text ?? '').replace('#', ''), 16);
  return Number.isFinite(value) ? [16, 8, 0].map(shift => ((value >> shift) & 255) / 255) : [0.7, 0.7, 0.7];
};
const toHex = color =>
  `#${color
    .map(value =>
      Math.round(Math.max(0, Math.min(1, value)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/**
 * nodes: the parts to write, as in the document. meshes: { number: { v, u } }.
 * Returns { text, parts: [{ name, state, reason }] }; state is 'exact', 'approximate' or 'skipped'.
 */
export function writeStep({ wasm, occt, nodes, variables = [], meshes = {}, exactOnly = false, onProgress }) {
  const kernel = createExactKernel(wasm, occt, new Map(Object.entries(meshes)));
  const file = occt.createXCAFDocument();
  const parts = [];
  try {
    file.setLengthUnit('mm');
    nodes.forEach((node, index) => {
      onProgress?.({ done: index, total: nodes.length, name: node.name });
      const part = { id: node.id, name: node.name, state: 'skipped' };
      parts.push(part);
      const { shape, approximate, solid } = kernel.solid(node, variables, { mostTriangles: MOST_TRIANGLES });
      if (!shape || (exactOnly && approximate)) {
        part.triangles = solid.numTri();
        part.reason = shape ? 'approximate' : part.triangles > MOST_TRIANGLES ? 'detailed' : 'failed';
        return;
      }
      part.state = approximate ? 'approximate' : 'exact';
      // A copy: two equal parts in one place share a shape, and the file would keep only one of them
      file.addShape(occt.copy(shape), { name: node.name || 'Parça', color: toColor(node.color) });
    });
    onProgress?.({ done: nodes.length, total: nodes.length });
    const written = parts.filter(part => part.state !== 'skipped').length;
    if (file.getRoots().length !== written) throw new Error('Parçaların bir bölümü dosyaya yazılamadı');
    return { text: written ? withProgramName(file.exportSTEP()) : null, parts };
  } finally {
    file.close();
    kernel.clear();
  }
}

// Letters outside ASCII are written as codes in a STEP header
const withProgramName = text => text.replace("'Open CASCADE Shape Model'", "'\\X2\\00D6\\X0\\rs CAD'");

const NO_NAME = /^(SOLID|COMPOUND|COMPSOLID|SHELL|NAUO\d*|=>.*)$/i; // written by programs when a part has no name
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
/** first after second, both 3x4 row by row */
const product = (first, second) =>
  [0, 1, 2].flatMap(row =>
    [0, 1, 2, 3].map(
      column =>
        [0, 1, 2].reduce((sum, step) => sum + first[row * 4 + step] * second[step * 4 + column], 0) +
        (column === 3 ? first[row * 4 + 3] : 0),
    ),
  );

/**
 * Returns { parts: [{ name, color, v, u }], left }: one closed mesh for every solid in the file, in mm and in its place.
 * left: how many open surfaces the file has besides them.
 */
export function readStep({ occt, text, onProgress }) {
  if (!/^\s*ISO-10303-21/.test(text.slice(0, 200))) throw new Error('Bu bir STEP dosyası değil');
  let file;
  try {
    file = occt.importXCAFFromSTEP(text);
  } catch {
    throw new Error('STEP dosyası okunamadı. Dosya yarım ya da bozuk olabilir');
  }
  const found = [];
  // A part with several bodies, or with painted faces, keeps its colour one level deeper
  const colorInside = label => {
    for (const inside of file.getSubShapes(label)) {
      const { hasColor, color } = file.getLabelInfo(inside);
      if (hasColor) return color;
    }
    return null;
  };
  const visit = (label, place, from) => {
    const info = file.getLabelInfo(label);
    const referred = info.isComponent ? file.getReferredLabel(label) : null;
    const source = referred === null ? info : file.getLabelInfo(referred);
    const name = [source.name, info.name, from.name].find(text => text && !NO_NAME.test(text)) ?? '';
    const color = info.hasColor
      ? info.color
      : source.hasColor
        ? source.color
        : (colorInside(referred ?? label) ?? from.color);
    if (source.isAssembly) {
      const inside = info.isComponent ? product(place, file.getLocation(label)) : place;
      for (const child of file.getChildren(referred ?? label)) visit(child, inside, { name, color });
    } else if (info.shapeHandle) found.push({ shape: occt.transform(info.shapeHandle, place), name, color });
  };
  try {
    for (const root of file.getRoots()) visit(root, IDENTITY, { name: '', color: null });
    let left = 0;
    const solids = found.flatMap(({ shape, ...rest }) => {
      const read = solidsOf(occt, shape);
      left += read.left;
      return read.solids.map(solid => ({ solid, ...rest }));
    });
    if (!solids.length) throw new Error('Dosyada kapalı gövde yok, yalnız yüzey ya da çizgi var');
    const { xmin, ymin, zmin, xmax, ymax, zmax } = occt.getBoundingBox(
      occt.makeCompound(solids.map(({ solid }) => solid)),
    );
    const size = Math.hypot(xmax - xmin, ymax - ymin, zmax - zmin);
    const options = { linearDeflection: Math.max(0.02, Math.min(0.1, size * 4e-4)), angularDeflection: 0.2 };
    const names = new Map();
    const parts = solids.map(({ solid, name, color }, index) => {
      onProgress?.({ done: index, total: solids.length, name });
      const count = (names.get(name) ?? 0) + 1;
      names.set(name, count);
      return {
        name: name ? (count > 1 ? `${name} ${count}` : name) : `Gövde ${index + 1}`,
        color: color ? toHex(color) : undefined,
        ...welded(occt.tessellate(solid, options)),
      };
    });
    return { parts, left };
  } finally {
    file.close();
    occt.releaseAll();
  }
}

/** Every face brings its own corner points; faces that meet must share them, or the body counts as open. */
function welded({ positions, indices }) {
  const numbers = new Map();
  const v = [];
  const same = Array.from({ length: positions.length / 3 }, (_, index) => {
    const point = positions.subarray(index * 3, index * 3 + 3);
    const key = [...point].map(value => Math.round(value * 1e4)).join();
    if (!numbers.has(key)) {
      numbers.set(key, numbers.size);
      v.push(...point);
    }
    return numbers.get(key);
  });
  const u = [];
  for (let index = 0; index < indices.length; index += 3) {
    const [a, b, c] = [same[indices[index]], same[indices[index + 1]], same[indices[index + 2]]];
    if (a !== b && b !== c && a !== c) u.push(a, b, c);
  }
  return { v: Float32Array.from(v), u: Uint32Array.from(u) };
}

/** Some programs write a closed body only as its skin, also next to real solids; such a skin is closed here. */
function solidsOf(occt, shape) {
  const solids = occt.getSubShapes(shape, 'solid');
  const used = new Map();
  for (const face of solids.flatMap(solid => occt.getSubShapes(solid, 'face'))) {
    const code = occt.hashCode(face, 1e9);
    used.set(code, [...(used.get(code) ?? []), face]);
  }
  const loose = occt
    .getSubShapes(shape, 'face')
    .filter(face => !used.get(occt.hashCode(face, 1e9))?.some(other => occt.isSame(face, other)));
  if (loose.length < 2) return { solids, left: loose.length };
  const sewn = occt.sew(loose, 1e-3);
  const count = (from, kind) => occt.getSubShapes(from, kind).length;
  const skins = occt.getSubShapes(sewn, 'shell');
  const single = count(sewn, 'face') - skins.reduce((sum, skin) => sum + count(skin, 'face'), 0); // joined to nothing
  const closed = skins.flatMap(skin => {
    try {
      const solid = occt.makeSolid(skin);
      if (!occt.isValid(solid)) return [];
      const volume = occt.getVolume(solid);
      if (Math.abs(volume) < 1e-6) return [];
      return [volume < 0 ? occt.reverseShape(solid) : solid];
    } catch {
      return [];
    }
  });
  return { solids: [...solids, ...closed], left: skins.length - closed.length + single };
}
