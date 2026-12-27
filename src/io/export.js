import { zipSync, strToU8 } from 'fflate';
export function stl({ v, u }) {
  const n = u.length / 3,
    b = new ArrayBuffer(84 + n * 50),
    d = new DataView(b);
  d.setUint32(80, n, true);
  let o = 84;
  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map(k => {
      const j = u[i * 3 + k] * 3;
      return [v[j], v[j + 1], v[j + 2]];
    });
    const a = p[1].map((q, k) => q - p[0][k]),
      c = p[2].map((q, k) => q - p[0][k]);
    let N = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
    const L = Math.hypot(...N) || 1;
    N = N.map(q => q / L);
    for (const q of [N, ...p])
      for (const x of q) {
        d.setFloat32(o, x, true);
        o += 4;
      }
    o += 2;
  }
  return new Uint8Array(b);
}
export function obj({ v, u }) {
  let s = '# Örs CAD\n';
  for (let i = 0; i < v.length; i += 3) s += `v ${v[i].toFixed(5)} ${v[i + 1].toFixed(5)} ${v[i + 2].toFixed(5)}\n`;
  for (let i = 0; i < u.length; i += 3) s += `f ${u[i] + 1} ${u[i + 1] + 1} ${u[i + 2] + 1}\n`;
  return strToU8(s);
}
const howMany = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
export function threeMf(parts) {
  const color = parts.map(p => (/^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color.toUpperCase() + 'FF' : '#E0834AFF')),
    materialXml = `<basematerials id="1">${color.map((r, i) => `<base name="Renk ${i + 1}" displaycolor="${r}"/>`).join('')}</basematerials>`;
  const objectsXml = parts
    .map(({ name, v, u }, i) => {
      let s = `<object id="${i + 2}" name="${howMany(name)}" type="model" pid="1" pindex="${i}"><mesh><vertices>`;
      for (let j = 0; j < v.length; j += 3)
        s += `<vertex x="${v[j].toFixed(5)}" y="${v[j + 1].toFixed(5)}" z="${v[j + 2].toFixed(5)}"/>`;
      s += '</vertices><triangles>';
      for (let j = 0; j < u.length; j += 3) s += `<triangle v1="${u[j]}" v2="${u[j + 1]}" v3="${u[j + 2]}"/>`;
      return s + '</triangles></mesh></object>';
    })
    .join('');
  const model = `<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="tr" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">Örs CAD</metadata><resources>${materialXml}${objectsXml}</resources><build>${parts.map((_, i) => `<item objectid="${i + 2}"/>`).join('')}</build></model>`;
  return zipSync({
    '[Content_Types].xml': strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>',
    ),
    '_rels/.rels': strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',
    ),
    '3D/3dmodel.model': strToU8(model),
  });
}
