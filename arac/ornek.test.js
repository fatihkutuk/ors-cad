// examples klasörünü üretir: npm run ornek
import { it } from 'vitest'; import Module from 'manifold-3d'; import fs from 'node:fs';
import { toStored } from '../src/core/file-format.js'; import { cekirdekKur } from '../src/cekirdek.js'; import { SABLONLAR } from '../src/sablon.js'; import { TIPLER, tipEkle } from '../src/yazi.js'; import { stl, ucmf } from '../src/disa.js';
it('örnekler', async () => { const w = await Module(); w.setup(); const K = cekirdekKur(w); for (const t of Object.keys(TIPLER)) { const b = fs.readFileSync(`public/yazi/${t}.ttf`); tipEkle(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
  fs.mkdirSync('examples', { recursive: true }); const ad = s => s.replace(/[ıİşŞğĞüÜöÖçÇ]/g, c => 'iIsSgGuUoOcC'['ıİşŞğĞüÜöÖçÇ'.indexOf(c)]).toLowerCase().replace(/ /g, '-');
  for (const s of SABLONLAR) { const l = s.kur(), r = K.kur(l).sonuc, { m, sil } = K.birlesim(r.map(q => q.m)); fs.writeFileSync(`examples/${ad(s.ad)}.ors`, JSON.stringify(toStored({ surum: 2, ad: s.ad, dugum: l, deg: [] }), null, 1)); fs.writeFileSync(`examples/${ad(s.ad)}.stl`, stl(K.ag(m))); fs.writeFileSync(`examples/${ad(s.ad)}.3mf`, ucmf(l.map((d, i) => ({ ad: d.ad, renk: d.renk, ...K.ag(r[i].m) })))); if (sil) m.delete(); }
}, 60000);
