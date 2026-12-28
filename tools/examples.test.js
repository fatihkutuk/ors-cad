// examples klasörünü üretir: npm run examples
import { it } from 'vitest';
import Module from 'manifold-3d';
import fs from 'node:fs';
import { toStored } from '../src/core/file-format.js';
import { createKernel } from '../src/kernel/manifold.js';
import { TEMPLATES } from '../src/gallery/templates.js';
import { FONTS, addFont } from '../src/io/fonts.js';
import { stl, threeMf } from '../src/io/export.js';
it('örnekler', async () => {
  const w = await Module();
  w.setup();
  const K = createKernel(w);
  for (const t of Object.keys(FONTS)) {
    const b = fs.readFileSync(`public/yazi/${t}.ttf`);
    addFont(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  }
  fs.mkdirSync('examples', { recursive: true });
  const name = s =>
    s
      .replace(/[ıİşŞğĞüÜöÖçÇ]/g, c => 'iIsSgGuUoOcC'['ıİşŞğĞüÜöÖçÇ'.indexOf(c)])
      .toLowerCase()
      .replace(/ /g, '-');
  for (const s of TEMPLATES) {
    const l = s.build(),
      r = K.build(l).result,
      { m, erase } = K.union(r.map(q => q.m));
    fs.writeFileSync(
      `examples/${name(s.name)}.ors`,
      JSON.stringify(toStored({ version: 2, name: s.name, nodes: l, vars: [] }), null, 1),
    );
    fs.writeFileSync(`examples/${name(s.name)}.stl`, stl(K.mesh(m)));
    fs.writeFileSync(
      `examples/${name(s.name)}.3mf`,
      threeMf(l.map((d, i) => ({ name: d.name, color: d.color, ...K.mesh(r[i].m) }))),
    );
    if (erase) m.delete();
  }
}, 60000);
