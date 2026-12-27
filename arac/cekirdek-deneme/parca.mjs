import { readFileSync } from 'node:fs'; import { occtWasm } from './uyar.mjs';
// 120 parça OCCT uyarlayıcısıyla. Bölerek koşmak için: node parca.mjs 0 4
const [ben = 0, kac = 1] = process.argv.slice(2).map(Number), kok = new URL('../../', import.meta.url);
const w = await (await import('manifold-3d')).default(); w.setup(); const O = await (await import('occt-wasm')).OcctKernel.init();
const { cekirdekKur } = await import('../../src/cekirdek.js'), { PARCALAR } = await import('../../src/kitaplik/index.js'), { TIPLER, tipEkle } = await import('../../src/yazi.js');
for (const t of Object.keys(TIPLER)) { const b = readFileSync(new URL(`public/yazi/${t}.ttf`, kok)); tipEkle(t, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); }
console.log = () => {}; const yaz = o => process.stdout.write(JSON.stringify(o) + '\n'), F = occtWasm(O);
for (const [i, t] of Object.keys(PARCALAR).entries()) { if (i % kac !== ben) continue; const d = [{ id: 1, tur: t, p: {} }], K = cekirdekKur(w), a = K.kur(d).sonuc[0], v = a.m.volume(); let t0 = performance.now(); const b = cekirdekKur(F).kur(d).sonuc[0], ms = Math.round(performance.now() - t0); let o = { t, ms };
  if (b.hata) o.hata = b.hata; else { try { const bv = b.m.volume(); o.fark = +((v / bv - 1) * 100).toFixed(2); o.gec = O.isValid(b.m.s); t0 = performance.now(); o.kb = Math.round(O.exportStep(b.m.s).length / 1024); o.step = Math.round(performance.now() - t0); } catch (e) { o.hata = 'sonra: ' + String(e.message ?? e).slice(0, 80); } } O.releaseAll(); yaz(o); }
