// Model ağacını (düğümleri) Manifold katılarına çevirir. Değişmeyen düğümler önbellekten gelir.
import { hesapla, degiskenleriCoz } from './ifade.js';
import { seg, yuvarlakDortgen } from './parcalar.js';
import { PARCALAR } from './kitaplik/index.js';
import { yolNokta, duzgunNokta } from './eskizyol.js';
import { islemUygula } from './islem.js';
import { gecisYap, supurYap } from './gecis.js';
import { yaziCokgen, isaretliAlan } from './yazi.js';

export function cekirdekKur(wasm) {
  const M = wasm.Manifold, C = wasm.CrossSection, onbellek = new Map(), aglar = new Map(); // aglar: içe aktarılan modeller, belge yalnız numarasını tutar
  let tur = 0, sayac = 0;

  function temizlikci() { const l = new Set(); const cop = x => { if (x && typeof x.delete === 'function') l.add(x); return x; }; return { cop, bosalt(haric) { for (const x of l) if (x !== haric) x.delete(); l.clear(); } }; }

  function coz(alanlar, girdi, deg) {
    const o = {};
    for (const [ad, a] of Object.entries(alanlar)) {
      const v = girdi?.[ad] ?? a.v;
      if (typeof a.v === 'boolean') o[ad] = !!v;
      else if (a.metin) { o[ad] = String(v).slice(0, 200); if (!o[ad].trim()) throw new Error(`${a.e} boş olamaz`); }
      else if (a.sec) { const l = a.sec.map(q => String(Array.isArray(q) ? q[0] : q)); if (!l.includes(String(v))) throw new Error(`${a.e}: listede yok (${v})`); o[ad] = /^\d+(\.\d+)?$/.test(String(v)) ? +v : String(v); }
      else { try { o[ad] = hesapla(v, deg); } catch (e) { throw new Error(`${a.e}: ${e.message}`); } if (a.min !== undefined && o[ad] < a.min) throw new Error(`${a.e} en az ${a.min} olmalı`); }
    }
    return o;
  }

  // Tek-çift kuralı: iç içe kapalı çizgilerin içteki boşluk olur, çizim yönü önemsizdir.
  function tekCift(k, l) { let s; for (const p of l) { const c = k.cop(new C([isaretliAlan(p) < 0 ? [...p].reverse() : p])); s = s ? k.cop(k.cop(s.subtract(c)).add(k.cop(c.subtract(s)))) : c; } return s; }
  // Tek eskiz şeklinin dolu kesiti; açık ya da ölçüsüz şekil için boş döner
  function sekilKesiti(k, s, deg) {
      const cember = (m, r) => k.cop(k.cop(C.circle(r, seg(r))).translate([m[0], m[1]])); let c; if (s.acik) return null;
      if (s.tur === 'daire') { const r = hesapla(s.r, deg); if (!(r > 0)) throw new Error('Daire yarıçapı sıfırdan büyük olmalı'); c = cember(s.m, r); }
      else if (s.tur === 'dortgen') { const [a, b] = [s.a, s.b], w = Math.abs(a[0] - b[0]), h = Math.abs(a[1] - b[1]); if (!w || !h) return null; c = k.cop(yuvarlakDortgen(k, w, h, s.yr || 0).translate([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])); }
      else if (s.tur === 'kanal') c = k.cop(C.hull([cember(s.a, s.r), cember(s.b, s.r)]));
      else if (s.tur === 'duzgun') c = tekCift(k, [duzgunNokta(s)]);
      else { const n = yolNokta(s.n); if (n.length < 3) return null; c = tekCift(k, [n]); }
      return c;
  }
  function eskizKesiti(k, d, deg) {
    const ek = d.eskiz; if (!ek?.sekiller?.length) throw new Error('Eskiz boş');
    const ekle = [], cikar = []; for (const s of ek.sekiller) { const c = sekilKesiti(k, s, deg); if (c) (s.delik ? cikar : ekle).push(c); }
    if (!ekle.length) throw new Error(ek.sekiller.some(s => s.acik) ? 'Açık çizgi katı olmaz. İşlemi "Boru" yap ya da çizgiyi kapat' : 'Eskizde kapalı şekil yok');
    let c = k.cop(C.union(ekle)); if (cikar.length) c = k.cop(c.subtract(k.cop(C.union(cikar))));
    const r = hesapla(d.p?.yuv ?? 0, deg);
    if (r > 0) c = k.cop(k.cop(k.cop(k.cop(c.offset(-r, 'Round', 2, seg(r))).offset(2 * r, 'Round', 2, seg(r)))).offset(-r, 'Round', 2, seg(r)));
    if (c.isEmpty()) throw new Error('Yuvarlatma şekli yok etti, yarıçapı küçült');
    return c;
  }

  // Çizginin izinden giden yuvarlak çubuk ya da boru
  function boru(k, d, deg) {
    const p = d.p, D = hesapla(p.cap ?? 6, deg), e = hesapla(p.ic ?? 0, deg); if (!(D > 0)) throw new Error('Çap sıfırdan büyük olmalı'); if (e < 0 || e >= D) throw new Error('İç çap dış çaptan küçük olmalı');
    const iz = (r, uza) => { const l = []; for (const s of d.eskiz?.sekiller || []) { if (s.tur !== 'cokgen') continue; let n = yolNokta(s.n, s.acik); if (!s.acik) n = [...n, n[0]]; if (uza && s.acik) { const u = (a, b) => { const L = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + (a[0] - b[0]) / L * r * 3, a[1] + (a[1] - b[1]) / L * r * 3]; }; n = [u(n[0], n[1]), ...n, u(n.at(-1), n.at(-2))]; } const t = k.cop(M.sphere(r, 28)), q = n.map(o => k.cop(t.translate([o[0], o[1], D / 2]))); if (q.length > 600) throw new Error('Çizgi çok uzun ya da çok kıvrımlı'); for (let i = 1; i < q.length; i++) l.push(k.cop(M.hull([q[i - 1], q[i]]))); } if (!l.length) throw new Error('Boru için "Çizgi" ile bir yol çiz'); return k.cop(M.union(l)); };
    const g = iz(D / 2); return e > 0 ? k.cop(g.subtract(iz(e / 2, true))) : g;
  }
  const tekHalka = c => { const l = c.toPolygons(); if (l.length !== 1) throw new Error('Kesit tek parça, içi dolu bir şekil olmalı'); return l[0].map(q => [q[0], q[1]]); };
  // Geçiş: şekiller çizim sırasıyla alttan üste dizilir. Boşluk şekilleri aynı yolla içi oyar; tek boşluk boydan boya iner
  function gecis(k, d, deg) {
    const h = hesapla(d.p?.h ?? 20, deg), l = { false: [], true: [] }, s = { ortala: d.p?.ort ?? true, yumusak: !!d.p?.yum }; if (!(h > 0)) throw new Error('Yükseklik sıfırdan büyük olmalı');
    for (const e of d.eskiz?.sekiller || []) { const c = sekilKesiti(k, e, deg); if (c && !c.isEmpty()) l[!!e.delik].push(tekHalka(c)); } if (l.false.length < 2) throw new Error('Geçiş için en az iki kapalı şekil çiz: ilki altta, sonraki üstte olur'); if (l.false.length > 12) throw new Error('Geçişte en çok 12 kesit olabilir');
    const g = gecisYap(wasm, k, l.false, h, s); return l.true.length ? k.cop(g.subtract(gecisYap(wasm, k, l.true.length > 1 ? l.true : [l.true[0], l.true[0]], h, s))) : g;
  }
  // Süpürme: açık çizgi yoldur, kapalı şekiller kesittir. Açık çizgi yoksa en büyük kapalı şekil yol sayılır
  function supur(k, d, deg) {
    const l = (d.eskiz?.sekiller || []).map(s => ({ s, c: sekilKesiti(k, s, deg) })), acik = l.filter(q => q.s.acik && q.s.tur === 'cokgen'), kap = l.filter(q => q.c && !q.c.isEmpty()); let yol;
    if (acik.length) yol = acik.map(q => [yolNokta(q.s.n, true), false]); else { const dolu = kap.filter(q => !q.s.delik); if (dolu.length > 1) { const b = dolu.reduce((a, q) => q.c.area() > a.c.area() ? q : a); kap.splice(kap.indexOf(b), 1); yol = [[tekHalka(b.c), true]]; } }
    const ek = kap.filter(q => !q.s.delik).map(q => q.c), ci = kap.filter(q => q.s.delik).map(q => q.c); if (!yol || !ek.length) throw new Error('Süpürme için bir yol (açık çizgi) ve bir kapalı kesit çiz');
    let c = k.cop(C.union(ek)); if (ci.length) c = k.cop(c.subtract(k.cop(C.union(ci)))); if (c.isEmpty()) throw new Error('Kesit boş kaldı'); const y = hesapla(d.p?.yuk ?? 0, deg), g = yol.map(([n, kapali]) => supurYap(wasm, k, c, n, kapali, y)); return g.length === 1 ? g[0] : k.cop(M.union(g));
  }
  function yerel(d, deg) {
    const t = temizlikci(), k = { M, C, Mesh: wasm.Mesh, cop: t.cop, yazi: (m, tip, h, ara) => t.cop(new C(yaziCokgen(m, tip, h, ara))) }; let m, tamam = false;
    try {
      if (d.tur === 'grup') {
        const arti = [], eksi = [], kes = [];
        for (const c of d.cocuk) { if (c.gizli) continue; const r = dunya(c, deg); (c.islem === 'delik' ? eksi : c.islem === 'kesisim' ? kes : arti).push(r); }
        if (!arti.length) throw new Error('Grupta katı parça yok');
        m = t.cop(d.kip === 'kesisim' && arti.length > 1 ? M.intersection(arti) : M.union(arti)); if (kes.length) m = t.cop(m.intersect(t.cop(M.union(kes)))); if (eksi.length) m = t.cop(m.subtract(t.cop(M.union(eksi))));
      } else if (d.tur === 'ag') {
        m = t.cop(agOku(aglar.get(d.ag)));
      } else if (d.tur === 'cizim') {
        const h = hesapla(d.p?.h ?? 3, deg); if (!(h > 0)) throw new Error('Kalınlık sıfırdan büyük olmalı');
        const c = tekCift(k, d.cizim); if (c.isEmpty()) throw new Error('Çizimde kapalı şekil yok'); m = t.cop(M.extrude(c, h));
      } else if (d.tur === 'eskiz') {
        const p = d.p || {}; if (p.mod === 'boru') m = boru(k, d, deg); else if (p.mod === 'gecis') m = gecis(k, d, deg); else if (p.mod === 'supur') m = supur(k, d, deg); else { const c = eskizKesiti(k, d, deg);
        if (p.mod === 'dondur') m = t.cop(M.revolve(c, 96, hesapla(p.aci ?? 360, deg)));
        else { const h = hesapla(p.h ?? 10, deg); if (!(h > 0)) throw new Error('Yükseklik sıfırdan büyük olmalı'); const b = hesapla(p.burgu ?? 0, deg), s = hesapla(p.incel ?? 1, deg); m = t.cop(M.extrude(c, h, Math.ceil(Math.abs(b) / 4), b, Math.max(0, s))); } }
      } else { const P = Object.hasOwn(PARCALAR, d.tur) && PARCALAR[d.tur]; if (!P) throw new Error(`Bilinmeyen parça: ${d.tur}`); m = t.cop(P.yap(k, coz(P.alan, d.p, deg))); }
      if (m.isEmpty()) throw new Error('Sonuç boş kaldı');
      const st = m.status?.(); if (st && st !== 'NoError' && st !== 0 && st.value !== undefined && st.value !== 0) throw new Error('Geometri hatası');
      tamam = true; return m;
    } finally { t.bosalt(tamam ? m : null); }
  }

  // Şekil: ölçek, ayna ve varsa serbest matris uygulanmış, döndürülüp taşınmamış hali. Tutamaçlar bunun kutusunu kullanır.
  function dunya(d, deg) { return hazirla(d, deg).m; }
  function hazirla(d, deg) {
    const anahtar = JSON.stringify([ozet(d), deg]); const v = onbellek.get(anahtar);
    if (v) { v.tur = tur; if (d.cocuk) d.cocuk.forEach(c => !c.gizli && dunya(c, deg)); return v; }
    const t = temizlikci(); let son, kutu; const m = t.cop(yerel(d, deg));
    try {
      const n = (a, i, y) => hesapla(a?.[i] ?? y, deg);
      const ol = Array.isArray(d.olcek) ? [0, 1, 2].map(i => n(d.olcek, i, 1)) : Array(3).fill(hesapla(d.olcek ?? 1, deg));
      let s = m;
      if (d.mat) { const q = d.mat; s = t.cop(s.transform([q[0], q[1], q[2], 0, q[3], q[4], q[5], 0, q[6], q[7], q[8], 0, 0, 0, 0, 1])); }
      if (ol.some(o => o !== 1)) { if (!ol.every(o => o > 0)) throw new Error('Ölçek sıfırdan büyük olmalı'); s = t.cop(s.scale(ol)); }
      // İşlemler ölçekten sonra gelir: yarıçap ve et kalınlığı her zaman gerçek milimetredir.
      for (const is of d.isl || []) if (!is.kapali) { try { s = t.cop(islemUygula(wasm, { cop: t.cop }, s, is, v => hesapla(v, deg))); } catch (e) { if (typeof e === 'number' || !e.message) throw new Error('İşlem bu şekle uygulanamadı'); throw e; } }
      if (d.ayna) s = t.cop(s.mirror(d.ayna === 'x' ? [1, 0, 0] : d.ayna === 'y' ? [0, 1, 0] : [0, 0, 1]));
      kutu = s.boundingBox();
      s = t.cop(s.rotate([n(d.don, 0, 0), n(d.don, 1, 0), n(d.don, 2, 0)]));
      son = s.translate([n(d.kon, 0, 0), n(d.kon, 1, 0), n(d.kon, 2, 0)]);
    } finally { t.bosalt(son); }
    const y = { m: son, yk: { min: [...kutu.min], max: [...kutu.max] }, tur, no: ++sayac }; onbellek.set(anahtar, y); return y;
  }
  // İçe aktarılan üçgen ağı. Kapalı değilse kenarları birleştirmeyi dener.
  function agOku(a) {
    if (!a?.v?.length || !a?.u?.length) throw new Error('İçe aktarılan model bulunamadı');
    const g = new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(a.v), triVerts: Uint32Array.from(a.u) }); g.merge();
    try { return new M(g); } catch { throw new Error('Model kapalı bir katı değil, yüzeyinde açıklık var'); }
  }
  const ozet = d => ({ t: d.tur, p: d.p, e: d.eskiz, k: d.kon, d: d.don, o: d.olcek, a: d.ayna, m: d.mat, kp: d.kip, is: d.isl, ag: d.ag, cz: d.cizim, i: d.islem, g: d.gizli, c: d.cocuk?.map(ozet) });

  return {
    M, C, aglar,
    degiskenler: degiskenleriCoz,
    kur(dugumler, degListe = []) {
      tur++; const deg = degiskenleriCoz(degListe), sonuc = [];
      for (const d of dugumler) { try { const h = hazirla(d, deg); sonuc.push({ id: d.id, m: h.m, yk: h.yk, no: h.no }); } catch (e) { sonuc.push({ id: d.id, hata: typeof e === 'number' ? 'Geometri çekirdeği hatası' : e.message }); } }
      for (const [a, v] of onbellek) if (v.tur < tur - 1) { v.m.delete(); onbellek.delete(a); }
      return { sonuc, deg };
    },
    // Tek düğümü, önbelleğin geri kalanına dokunmadan hesaplar (sürüklerken kullanılır).
    // SVG yollarını kendi dolgu kurallarıyla doldurup tek, çakışmasız çizime çevirir
    dolgu(yollar) { const t = temizlikci(), poz = l => t.cop(new C(l)); try { let s; for (const { kural, c } of yollar) { const p = kural === 'evenodd' ? tekCift(t, c) : t.cop(poz(c).add(poz(c.map(n => [...n].reverse())))); s = s ? t.cop(s.add(p)) : p; } return s.toPolygons().map(n => n.map(q => [q[0], q[1]])); } finally { t.bosalt(); } },
    tek(d, degListe = []) { const h = hazirla(d, degiskenleriCoz(degListe)); return { m: h.m, yk: h.yk, no: h.no }; },
    olcu(m) { const b = m.boundingBox(); return { kutu: b, boyut: [0, 1, 2].map(i => b.max[i] - b.min[i]), hacim: m.volume(), alan: m.surfaceArea() }; },
    ag(m) { const g = m.getMesh(), np = g.numProp; let v = g.vertProperties; if (np !== 3) { const y = new Float32Array(g.numVert * 3); for (let i = 0; i < g.numVert; i++) for (let j = 0; j < 3; j++) y[i * 3 + j] = v[i * np + j]; v = y; } return { v: new Float32Array(v), u: new Uint32Array(g.triVerts) }; },
    birlesim(l) { return l.length === 1 ? { m: l[0], sil: false } : { m: M.union(l), sil: true }; },
    onbellekBoyu: () => onbellek.size,
  };
}
