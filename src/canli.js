// Canlı izleme: yapay zekâ MCP ile çizerken adımları bu pencerede oynatır, her adımı açıklar ve elle nasıl yapılacağını söyler.
// Sayfa mcp/canli.mjs'nin verdiği #canli=<anahtar> adresiyle açılınca çalışır. İzlerken belge kilitlidir, kullanıcı görünümü çevirebilir.
import { simge } from './simge.js';
import { THREE, V } from './sahne.js';
const E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; }, $ = s => document.querySelector(s);
export const canliAnahtar = () => location.hash.match(/^#canli=([0-9a-f]{32})$/)?.[1] || null;
/** **kalın** yazımı dışında hiçbir biçim tanımaz; metin sayfaya düz yazı olarak girer */
export const kalinla = t => String(t || '').split(/\*\*(.+?)\*\*/g).map((p, i) => i % 2 ? E('b', { textContent: p }) : p).filter(p => p !== '');
/** İki belge arasındaki ara hal: sayılar k oranında ilerler, iki uçta da tam olan sayı tam kalır */
export function ara(a, b, k) {
  if (typeof a === 'number' && typeof b === 'number') { const v = a + (b - a) * k; return Number.isInteger(a) && Number.isInteger(b) ? Math.round(v) : v; }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return b.map((q, i) => ara(a[i], q, k)); if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) return Object.fromEntries(Object.entries(b).map(([n, v]) => [n, n in a ? ara(a[n], v, k) : v])); return b;
}
/** Okuma süresi: dakikada yaklaşık 170 kelime, en az 2, en çok 11 saniye */
export const okumaSuresi = a => Math.min(11000, Math.max(2000, `${a.aciklama} ${a.elle}`.split(/\s+/).filter(Boolean).length * 350));

export function canliKur({ S, G, K, T, kilit, durum, galeri, hareket, palet, denetle, kutuHepsi, mesgul }) {
  const k = canliAnahtar(), p = $('#canli'); if (!k) return null; const uyu = ms => new Promise(r => setTimeout(r, ms));
  let ot = null, mod = 'bekle', adimlar = [], sira = 0, calisiyor = false, dur = false, hiz = 1, gec = null, bak = null, asil = null, bagli = false, dokundu = 0, sesli = false, tekrar = false, sonIs = null, jeton = 0; // jeton: değişince süren oynatma bir sonraki adımında durur. sira: gösterilen adım sayısı. bak: geriye dönüp bakılan adım, asil: o sırada saklanan gerçek belge
  const post = o => fetch('/canli/yanit', { method: 'POST', headers: { 'X-Ors': k }, body: JSON.stringify({ oturum: ot?.no, ...o }) }).then(r => r.ok, () => false);
  // Ağ numaraları her açılışta yenilendiği için karşılaştırmaya girmez
  const izi = b => JSON.stringify(denetle({ ad: b.ad, dugum: b.dugum, deg: b.deg }).belge, (n, v) => n === 'ag' ? 0 : v), bizde = () => galeri.acik() === ot?.dok;
  const sesler = () => window.speechSynthesis?.getVoices().find(s => s.lang.startsWith('tr') && s.localService); // yalnız bilgisayardaki ses: metin dışarı gitmesin
  window.speechSynthesis?.addEventListener?.('voiceschanged', () => ciz()); G.orb.addEventListener('start', () => { dokundu = performance.now(); });
  const kilitle = v => { kilit(v); T.acik = !v; T.kur(); document.body.classList.toggle('canliIzle', v); };
  const kaydet = () => { const o = S.onizleme; S.onizleme = false; try { galeri.sakla(); galeri.simdi(); } finally { S.onizleme = o; } };
  const vurgula = a => { document.querySelectorAll('.canliV').forEach(e => e.classList.remove('canliV')); if (!a?.arac) return; const [t, g] = a.arac.split(':'); if (t === 'palet') { palet.ac(g); const b = [...document.querySelectorAll('#palet [data-t]')].find(q => q.dataset.t === a.tur); b?.scrollIntoView({ block: 'center' }); b?.classList.add('canliV'); } else { const b = [...document.querySelectorAll(`#cubuk [data-arac="${t}"]`)].find(q => q.offsetParent); (b || $('#tumAc')).classList.add('canliV'); } };
  // Beklemek duraklatılabilir ve geçilebilir
  async function bekle(ms) { let kalan = ms; while (kalan > 0 && gec !== 'gec') { await uyu(60); if (!dur) kalan -= 60 * hiz; } if (gec === 'gec') gec = null; }
  const kare = () => new Promise(r => { const z = setTimeout(r, 100); requestAnimationFrame(() => { clearTimeout(z); r(); }); }), sureli = async (ms, f) => { const t0 = performance.now(), s = ms / hiz; for (;;) { const q = Math.min(1, (performance.now() - t0) / s); f(1 - (1 - q) ** 3); if (q >= 1) return; await kare(); } };

  const agKoy = ag => { for (const [no, a] of Object.entries(ag || {})) if (!K.aglar.has(no)) for (const m of denetle({ dugum: [], ag: { [no]: a } }).ag.values()) K.aglar.set(no, m); };
  const koy = (b, gecmise) => { S.secili = new Set([...S.secili].filter(i => b.dugum.some(d => d.id === i))); if (gecmise) S.degistir(() => { S.belge = structuredClone(b); }); else { S.belge = structuredClone(b); S.guncelle(); } $('#belgeAd').value = b.ad; };
  const secim = l => { S.secili = new Set(l.filter(i => S.bul(i))); S.ciz(); };
  /** Kamera: kullanıcı yeni çevirdiyse dokunma. Yoksa tasarım çerçeveden taşınca ya da çok küçük kalınca sığdır */
  function sigdir() { if (performance.now() - dokundu < 5000) return; const b = kutuHepsi(), c = [0, 1, 2, 3, 4, 5, 6, 7].map(i => G.izdusum(V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z))), t = $('#tuval'), w = t.clientWidth, h = t.clientHeight, x = c.map(q => q[0]), y = c.map(q => q[1]), en = Math.max((Math.max(...x) - Math.min(...x)) / w, (Math.max(...y) - Math.min(...y)) / h); if (en < .3 || Math.min(...x) < w * .04 || Math.max(...x) > w * .96 || Math.min(...y) < h * .05 || Math.max(...y) > h * .72) G.bak(null, b, 500); }
  const inis = (l, yon, iptal) => sureli(420 + Math.min(l.length, 8) * 130, q => { if (iptal()) return; const n = l.length; l.forEach((id, i) => { const bas = n > 1 ? i / n * .6 : 0, e = Math.min(1, Math.max(0, (q - bas) / (1 - (n > 1 ? .6 : 0)))); G.onizle(id, new THREE.Matrix4().makeTranslation(yon[0] * (1 - e) * 45, yon[1] * (1 - e) * 45, yon[2] * (1 - e) * 45)); }); });
  async function buyut(once, son, idler, iptal) { // ölçü değişimi ara hallerle görünür; hesap ağırsa ya da ara hal kurulamıyorsa atlanır
    const n = 9; for (let i = 1; i < n; i++) { const t0 = performance.now(); try { S.belge = { ...structuredClone(son), dugum: son.dugum.map(d => { const o = idler.includes(d.id) && once.dugum.find(q => q.id === d.id); return o ? ara(o, d, i / n) : structuredClone(d); }) }; S.hafif(idler); } catch { break; } if (performance.now() - t0 > 140) break; await kare(); await uyu(Math.max(0, 45 / hiz - (performance.now() - t0))); if (iptal()) return; }
  }
  async function oyna(a, gecmise) {
    if (hareket.acik()) { hareket.kapat(); kilitle(true); } const j = ++jeton, iptal = () => j !== jeton; sonIs = a; ciz(); vurgula(a); soyle(a); const once = structuredClone(S.belge), son = a.belge, eskiler = new Set(once.dugum.map(d => d.id)), yeni = son.dugum.filter(d => !eskiler.has(d.id)).map(d => d.id), gizli = document.hidden;
    if (['birlestir', 'sil', 'isle', 'degistir'].includes(a.is)) { secim(once.dugum.filter(d => !son.dugum.some(q => q.id === d.id) || a.idler.includes(d.id)).map(d => d.id)); if (!gizli) await bekle(700); if (iptal()) return; } else secim([]);
    if (!gizli && a.is === 'degistir') await buyut(once, son, a.idler, iptal);
    if (!gizli && a.is === 'isle') { const bas = structuredClone(once), d = bas.dugum.find(q => q.id === a.idler[0]), s = son.dugum.find(q => q.id === a.idler[0])?.isl?.at(-1), e = s && ['r', 'm', 'a'].find(q => typeof s[q] === 'number'); if (d && e) { d.isl = [...(d.isl || []), { ...s, [e]: s[e] * .08 }]; await buyut(bas, son, a.idler, iptal); } } if (iptal()) return;
    S.belge = once; koy(son, gecmise); if (gecmise) kaydet(); secim(a.is === 'hareket' || a.is === 'bitti' ? [] : a.idler); if (a.is !== 'hareket') sigdir();
    if (!gizli && yeni.length && ['parca_ekle', 'eskiz_ekle', 'cogalt', 'vida', 'gear_mate', 'gear_train'].includes(a.is)) await inis(yeni, a.yon || [0, 0, 1], iptal); if (iptal()) return;
    if (a.is === 'hareket') { sigdir(); kilitle(false); hareket.ac(); ciz(); await bekle(3500); }
    if (!gizli) await bekle(okumaSuresi(a));
  }
  const soyle = a => { const s = window.speechSynthesis; if (!s) return; s.cancel(); if (sesli && sesler()) { const u = new SpeechSynthesisUtterance(`${a.baslik}. ${a.aciklama}`); u.voice = sesler(); u.lang = 'tr-TR'; s.speak(u); } };
  async function don() {
    if (calisiyor || mod !== 'izle') return; calisiyor = true;
    try { while (mod === 'izle' && sira < adimlar.length) { while (dur || bak !== null) { await uyu(100); if (mod !== 'izle') return; } const o = ot, a = adimlar[sira]; if (gec === 'son') { const s = adimlar.at(-1); if (hareket.acik()) { hareket.kapat(); kilitle(true); } koy(s.belge, true); kaydet(); sira = adimlar.length; sonIs = s; gec = null; sigdir(); } else { try { await oyna(a, true); } catch (e) { console.error(e); koy(a.belge, true); } if (o !== ot || mod !== 'izle') return; sira++; } post({ t: 'gosterildi', no: adimlar[sira - 1].no }); ciz(); } }
    finally { calisiyor = false; } if (ot?.bitti && sira >= adimlar.length) bitti(); else if (mod === 'izle' && sira < adimlar.length) don();
  }
  function birak_() { if (hareket.acik() && mod !== 'bitti') hareket.kapat(); kilitle(false); vurgula(null); }
  function bitti() { if (mod !== 'izle') return; mod = 'bitti'; if (!hareket.acik()) kilitle(false); else document.body.classList.remove('canliIzle'); vurgula(null); S.guncelle(); kaydet(); ciz(); durum('Tasarım bitti. Artık istediğin gibi düzenleyebilirsin'); }
  // Geriye bakma: belge kaydedilmez, dönünce gerçek hal yerine gelir
  function goz(i) { if (calisiyor && !dur) dur = true; if (bak === null) { if (hareket.acik()) hareket.kapat(); if (mod !== 'izle') kaydet(); asil = S.anlik(); kilitle(true); } if (i >= sira - 1) return gozBitir(); bak = Math.max(0, i); sonIs = adimlar[bak]; koy(sonIs.belge); secim(sonIs.idler); vurgula(sonIs); soyle(sonIs); ciz(); }
  function gozBitir() { if (bak === null) return; bak = null; koy(JSON.parse(asil)); asil = null; sonIs = adimlar[sira - 1]; if (mod !== 'izle') kilitle(false); vurgula(null); dur = false; ciz(); }
  async function bastan() { if (tekrar || calisiyor || !bizde()) return ciz(); if (hareket.acik()) hareket.kapat(); kaydet(); asil = S.anlik(); tekrar = calisiyor = true; const o = ot, eskiSira = sira; kilitle(true); try { koy({ ...ot.taban.belge }); for (sira = 0; sira < eskiSira && tekrar && o === ot; sira++) { ciz(); await oyna(adimlar[sira]); }  } finally { const s = asil; asil = null; calisiyor = tekrar = false; if (o === ot) { if (hareket.acik()) hareket.kapat(); sira = eskiSira; koy(JSON.parse(s)); kilitle(false); vurgula(null); ciz(); } } }
  const devral = () => { mod = 'devral'; jeton++; gec = 'gec'; dur = false; birak_(); if (sira < adimlar.length) { koy(adimlar.at(-1).belge, true); sira = adimlar.length; } kaydet(); post({ t: 'devral' }); ciz(); durum('Tasarım sende. Yapay zekâ bekliyor'); };
  const belgeYolla = () => post({ t: 'belge', belge: JSON.parse(S.anlik()), ag: S.kullanilanAg(S.belge.dugum) });
  const geriVer = async () => { if (mesgul()) return durum('Önce açık aracı bitir', 1); if (!bizde()) { const i = ot.dok.id; await galeri.tasarimAc(i); if (galeri.kimlik() !== i) return; ot.dok = galeri.acik(); } if (hareket.acik()) hareket.kapat(); kaydet(); kilitle(true); if (!await belgeYolla()) { kilitle(false); return durum('Yapay zekâya ulaşılamadı. Tasarımın burada kayıtlı', 1); } mod = 'izle'; ciz(); durum('Tasarım yapay zekâya geri verildi'); };

  function ciz() {
    p.hidden = false; const n = adimlar.length, i = bak ?? Math.min(sira, n - 1), a = sonIs, dg = (s, ad, is, ek = {}) => E('button', { className: 'ikon', title: ad, ariaLabel: ad, ...(s ? { innerHTML: simge(s, 17) } : {}), onclick: is, ...ek });
    const ust = E('div', { className: 'cust' }, E('span', { className: 'cnokta' + (bagli ? '' : ' kopuk') }), E('b', { textContent: !bagli ? 'Bağlantı kesildi' : tekrar ? 'Baştan izleniyor' : mod === 'devral' ? 'Tasarım sende' : mod === 'bitti' ? 'Tasarım bitti' : mod === 'izle' ? (bak !== null ? 'Önceki adım' : 'Yapay zekâ çiziyor') : 'Yapay zekâ bekleniyor' }), ...(n ? [E('small', { textContent: `Adım ${Math.max(1, i + 1)} / ${n}` })] : []), E('span', { className: 'bos' }));
    if (n && !tekrar && mod !== 'devral' && bizde()) ust.append(dg('', 'Önceki adım', () => goz((bak ?? sira - 1) - 1), { textContent: '‹', disabled: sira < 2 || bak === 0 }), dg('', 'Sonraki adım', () => bak === null ? (gec = 'gec') : goz(bak + 1), { textContent: '›', disabled: bak === null && !calisiyor }));
    if ((mod === 'izle' && bak === null) || tekrar) ust.append(dg(dur ? 'hareket' : 'dur', dur ? 'Sürdür' : 'Duraklat', () => { dur = !dur; if (dur) window.speechSynthesis?.cancel(); ciz(); }), E('button', { className: 'kucuk', title: 'Oynatma hızı', textContent: `${String(hiz).replace('.', ',')}×`, onclick: () => { hiz = { 1: 2, 2: .5, .5: 1 }[hiz]; ciz(); } })); if (sesler()) ust.append(E('button', { className: 'kucuk' + (sesli ? ' acik' : ''), textContent: sesli ? 'Ses açık' : 'Sesli anlat', ariaPressed: String(sesli), onclick: () => { sesli = !sesli; if (sesli && a) soyle(a); else speechSynthesis.cancel(); ciz(); } }));
    const g = E('div', { className: 'cgovde' }); if (a) { g.append(E('h2', { textContent: a.baslik }), E('p', { textContent: a.aciklama })); if (a.elle) g.append(E('p', { className: 'celle' }, E('span', { textContent: 'Elle yapmak için: ' }), ...kalinla(a.elle))); } else g.append(E('p', { textContent: mod === 'izle' ? 'Pencere hazır. İlk adım gelince burada açıklanarak çizilecek.' : 'Yapay zekâ aracında yeni bir tasarım başlatınca burada görünecek.' }));
    const alt = E('div', { className: 'calt' }); if (bak !== null) alt.append(E('button', { className: 'ana', textContent: mod === 'izle' ? 'Çizime dön' : 'Son hale dön', onclick: () => { gozBitir(); don(); } })); else if (tekrar) alt.append(E('button', { textContent: 'Tekrarı bitir', onclick: () => { tekrar = false; dur = false; gec = 'gec'; } }));
    else { if (!bizde() && ot && mod !== 'devral') alt.append(E('p', { textContent: 'Şimdi başka bir tasarım açık.' })); if (mod === 'izle') { if (n - sira > 2) alt.append(E('button', { textContent: `Son hale atla (${n - sira} adım bekliyor)`, onclick: () => { gec = 'son'; dur = false; } })); if (n || !bagli) alt.append(E('button', { textContent: 'Ben devralayım', onclick: devral })); } if (mod === 'devral') alt.append(E('button', { className: 'ana', textContent: 'Yapay zekâya geri ver', onclick: geriVer })); if (mod === 'bitti') alt.append(...(bizde() ? [E('button', { textContent: 'Baştan izle', onclick: bastan })] : []), E('button', { textContent: 'Kapat', onclick: () => { p.hidden = true; } })); }
    p.replaceChildren(ust, g, ...(alt.children.length ? [alt] : []));
  }

  /** Pencere kopukken hem kullanıcı hem yapay zekâ değiştirmiş olabilir: kullanıcınınki olduğu gibi kalır, çizim ayrı bir tasarımda sürer */
  async function ayir() { const son = sira ? adimlar[sira - 1].belge : ot.taban.belge; if (bizde() && izi(S.belge) === izi(son)) return true; if (mesgul()) return false; kilitle(false); if (!await galeri.yeni({ ...son, ad: `${son.ad.slice(0, 66)} (yapay zekâ)`, ag: ot.ag })) return false; ot.dok = galeri.acik(); sessionStorage.setItem('ors-canli', JSON.stringify({ iz: `${k}:${ot.no}`, kimlik: galeri.kimlik() })); durum('Elle değiştirdiğin hal ayrı kaldı. Yapay zekânın çizimi yeni bir tasarımda sürüyor'); return true; }
  async function basla(o) {
    const iz = `${k}:${o.no}`; if (ot?.no === o.no) { adimlar = o.adimlar; ot.bitti = o.bitti; agKoy(o.ag); if (mod === 'devral') post({ t: 'devral' }); else if (mod === 'bitti' && sira < adimlar.length) { if (await ayir()) { mod = 'izle'; kilitle(true); don(); } else { mod = 'devral'; post({ t: 'devral' }); } } else don(); ciz(); return; } // bağlantı koptu, geri geldi
    let kayitli; try { kayitli = JSON.parse(sessionStorage.getItem('ors-canli')); } catch { kayitli = null; } if (bak !== null) gozBitir(); const surdu = mod === 'izle' && sira < adimlar.length; mod = 'bekle'; tekrar = dur = false; while (calisiyor) { gec = 'gec'; await uyu(40); } gec = null; if (hareket.acik()) hareket.kapat(); if (surdu) { koy(adimlar.at(-1).belge, true); kaydet(); } kilitle(false); ot = null; window.speechSynthesis?.cancel();
    if (kayitli?.iz !== iz || kayitli.kimlik !== galeri.kimlik()) { if (mesgul() || !await galeri.yeni({ ...o.taban.belge, ag: o.taban.ag })) { ciz(); return durum('Açık tasarım korunuyor. Önce onu bitir ya da kaydet, sonra sayfayı yenile', 1); } sessionStorage.setItem('ors-canli', JSON.stringify({ iz, kimlik: galeri.kimlik() })); }
    ot = o; agKoy(o.ag); agKoy(o.taban.ag); ot.dok = galeri.acik(); adimlar = o.adimlar; sira = Math.min(o.gosterilen || 0, adimlar.length); dur = false; gec = null; sonIs = adimlar[sira - 1] || null; mod = o.kullanicida ? 'devral' : 'izle'; if (mod === 'izle' && kayitli?.iz === iz && !(o.bitti && sira >= adimlar.length) && !await ayir()) { mod = 'devral'; post({ t: 'devral' }); } if (mod === 'izle') { kilitle(true); if (sira && !o.bitti) koy(sonIs.belge); } ciz(); if (o.bitti && sira >= adimlar.length) bitti(); else don();
  }
  function resimYolla(no) { const a = G.rn.domElement, e = Math.min(1, 1100 / a.width), s = E('canvas', { width: Math.round(a.width * e), height: Math.round(a.height * e) }); G.rn.render(G.sahne, G.kam); s.getContext('2d').drawImage(a, 0, 0, s.width, s.height); post({ t: 'resim', no, png: s.toDataURL('image/png') }); }
  const es = new EventSource(`/canli/olay?k=${k}`); es.onopen = () => { bagli = true; ciz(); }; es.onerror = () => { bagli = false; ciz(); }; let olay = Promise.resolve();
  es.onmessage = e => { const o = JSON.parse(e.data); olay = olay.then(async () => {
    if (o.t === 'baska') { es.close(); bagli = false; if (mod === 'izle') { mod = 'bitti'; jeton++; gec = 'gec'; birak_(); } ciz(); return durum('Canlı çizim başka bir pencerede açıldı, burada durdu', 1); } if (o.t === 'basla') return basla(o); if (o.t === 'resim') return resimYolla(o.no); if (!ot || o.oturum !== ot.no) return;
    if (o.t === 'adim') { if (bak !== null && mod === 'bitti') gozBitir(); if (tekrar) { tekrar = false; gec = 'gec'; while (calisiyor) await uyu(50); } agKoy(o.adim.ag); adimlar.push(o.adim); ot.bitti = false; if (mod !== 'devral') { if (mod !== 'izle') { mod = 'izle'; if (hareket.acik()) hareket.kapat(); kilitle(true); } ciz(); don(); } }
    if (o.t === 'bitti') { ot.bitti = true; if (sira >= adimlar.length && !calisiyor) bitti(); }
    if (o.t === 'ver') { if (tekrar) { tekrar = false; gec = 'gec'; while (calisiyor) await uyu(50); } if (bak !== null) gozBitir(); if (mod !== 'izle' && mesgul() || !bizde()) { mod = 'devral'; post({ t: 'devral' }); return ciz(); } if (sira < adimlar.length) return post({ t: 'belge', belge: adimlar.at(-1).belge, ag: {} }); belgeYolla(); }
  }).catch(h => { console.error(h); durum(h.message, 1); }); };
  ciz(); return { izliyor: () => mod === 'izle' || tekrar, durum: () => ({ calisiyor, mod, sira, adim: adimlar.length, bak, dur, tekrar }) };
}
