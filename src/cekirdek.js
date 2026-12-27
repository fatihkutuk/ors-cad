// Model ağacını (düğümleri) Manifold katılarına çevirir. Değişmeyen düğümler önbellekten gelir.
import { hesapla, degiskenleriCoz } from './ifade.js';
import { PARCALAR, seg } from './parcalar.js';

export function cekirdekKur(wasm) {
  const M = wasm.Manifold, C = wasm.CrossSection, onbellek = new Map();
  let tur = 0;

  function temizlikci() { const l = new Set(); const cop = x => { if (x && typeof x.delete === 'function') l.add(x); return x; }; return { cop, bosalt(haric) { for (const x of l) if (x !== haric) x.delete(); l.clear(); } }; }

  function coz(alanlar, girdi, deg) {
    const o = {};
    for (const [ad, a] of Object.entries(alanlar)) {
      const v = girdi?.[ad] ?? a.v;
      if (typeof a.v === 'boolean') o[ad] = !!v;
      else { try { o[ad] = hesapla(v, deg); } catch (e) { throw new Error(`${a.e}: ${e.message}`); } if (a.min !== undefined && o[ad] < a.min) throw new Error(`${a.e} en az ${a.min} olmalı`); }
    }
    return o;
  }

  function eskizKesiti(k, d, deg) {
    const ek = d.eskiz; if (!ek?.sekiller?.length) throw new Error('Eskiz boş');
    const ekle = [], cikar = [];
    for (const s of ek.sekiller) {
      let c;
      if (s.tur === 'daire') { const r = hesapla(s.r, deg); if (!(r > 0)) throw new Error('Daire yarıçapı sıfırdan büyük olmalı'); c = k.cop(k.cop(C.circle(r, seg(r))).translate(s.m)); }
      else if (s.tur === 'dortgen') { const [a, b] = [s.a, s.b], w = Math.abs(a[0] - b[0]), h = Math.abs(a[1] - b[1]); if (!w || !h) continue; c = k.cop(k.cop(C.square([w, h], true)).translate([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])); }
      else { if (s.n.length < 3) continue; c = k.cop(new C([s.n], 'EvenOdd')); }
      (s.delik ? cikar : ekle).push(c);
    }
    if (!ekle.length) throw new Error('Eskizde kapalı şekil yok');
    let c = k.cop(C.union(ekle)); if (cikar.length) c = k.cop(c.subtract(k.cop(C.union(cikar))));
    const r = hesapla(d.p?.yuv ?? 0, deg);
    if (r > 0) c = k.cop(k.cop(k.cop(k.cop(c.offset(-r, 'Round', 2, seg(r))).offset(2 * r, 'Round', 2, seg(r)))).offset(-r, 'Round', 2, seg(r)));
    if (c.isEmpty()) throw new Error('Yuvarlatma şekli yok etti, yarıçapı küçült');
    return c;
  }

  function yerel(d, deg) {
    const t = temizlikci(), k = { M, C, cop: t.cop }; let m, tamam = false;
    try {
      if (d.tur === 'grup') {
        const arti = [], eksi = [], kes = [];
        for (const c of d.cocuk) { if (c.gizli) continue; const r = dunya(c, deg); (c.islem === 'delik' ? eksi : c.islem === 'kesisim' ? kes : arti).push(r); }
        if (!arti.length) throw new Error('Grupta katı parça yok');
        m = t.cop(M.union(arti)); if (kes.length) m = t.cop(m.intersect(t.cop(M.union(kes)))); if (eksi.length) m = t.cop(m.subtract(t.cop(M.union(eksi))));
      } else if (d.tur === 'eskiz') {
        const c = eskizKesiti(k, d, deg), p = d.p || {};
        if (p.mod === 'dondur') m = t.cop(M.revolve(c, 96, hesapla(p.aci ?? 360, deg)));
        else { const h = hesapla(p.h ?? 10, deg); if (!(h > 0)) throw new Error('Yükseklik sıfırdan büyük olmalı'); const b = hesapla(p.burgu ?? 0, deg), s = hesapla(p.incel ?? 1, deg); m = t.cop(M.extrude(c, h, Math.ceil(Math.abs(b) / 4), b, Math.max(0, s))); }
      } else { const P = Object.hasOwn(PARCALAR, d.tur) && PARCALAR[d.tur]; if (!P) throw new Error(`Bilinmeyen parça: ${d.tur}`); m = t.cop(P.yap(k, coz(P.alan, d.p, deg))); }
      if (m.isEmpty()) throw new Error('Sonuç boş kaldı');
      const st = m.status?.(); if (st && st !== 'NoError' && st !== 0 && st.value !== undefined && st.value !== 0) throw new Error('Geometri hatası');
      tamam = true; return m;
    } finally { t.bosalt(tamam ? m : null); }
  }

  function dunya(d, deg) {
    const anahtar = JSON.stringify([ozet(d), deg]); const v = onbellek.get(anahtar);
    if (v) { v.tur = tur; if (d.cocuk) d.cocuk.forEach(c => !c.gizli && dunya(c, deg)); return v.m; }
    const t = temizlikci(); let son; const m = t.cop(yerel(d, deg));
    try {
    const n = (a, i, y) => hesapla(a?.[i] ?? y, deg);
    const o = d.olcek ?? 1, ol = hesapla(o, deg);
    let s = m;
    if (ol !== 1) { if (!(ol > 0)) throw new Error('Ölçek sıfırdan büyük olmalı'); s = t.cop(s.scale(ol)); }
    if (d.ayna) s = t.cop(s.mirror(d.ayna === 'x' ? [1, 0, 0] : d.ayna === 'y' ? [0, 1, 0] : [0, 0, 1]));
    s = t.cop(s.rotate([n(d.don, 0, 0), n(d.don, 1, 0), n(d.don, 2, 0)]));
    son = s.translate([n(d.kon, 0, 0), n(d.kon, 1, 0), n(d.kon, 2, 0)]);
    } finally { t.bosalt(son); }
    onbellek.set(anahtar, { m: son, tur }); return son;
  }
  const ozet = d => ({ t: d.tur, p: d.p, e: d.eskiz, k: d.kon, d: d.don, o: d.olcek, a: d.ayna, i: d.islem, g: d.gizli, c: d.cocuk?.map(ozet) });

  return {
    M, C,
    degiskenler: degiskenleriCoz,
    kur(dugumler, degListe = []) {
      tur++; const deg = degiskenleriCoz(degListe), sonuc = [];
      for (const d of dugumler) { try { sonuc.push({ id: d.id, m: dunya(d, deg) }); } catch (e) { sonuc.push({ id: d.id, hata: typeof e === 'number' ? 'Geometri çekirdeği hatası' : e.message }); } }
      for (const [a, v] of onbellek) if (v.tur < tur - 1) { v.m.delete(); onbellek.delete(a); }
      return { sonuc, deg };
    },
    olcu(m) { const b = m.boundingBox(); return { kutu: b, boyut: [0, 1, 2].map(i => b.max[i] - b.min[i]), hacim: m.volume(), alan: m.surfaceArea() }; },
    ag(m) { const g = m.getMesh(), np = g.numProp; let v = g.vertProperties; if (np !== 3) { const y = new Float32Array(g.numVert * 3); for (let i = 0; i < g.numVert; i++) for (let j = 0; j < 3; j++) y[i * 3 + j] = v[i * np + j]; v = y; } return { v: new Float32Array(v), u: new Uint32Array(g.triVerts) }; },
    birlesim(l) { return l.length === 1 ? { m: l[0], sil: false } : { m: M.union(l), sil: true }; },
    onbellekBoyu: () => onbellek.size,
  };
}
