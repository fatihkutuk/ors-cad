// 2B eskiz penceresi: çizgi (kapalı çokgen), dikdörtgen, daire. 1 mm'ye yapışır.
const $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
export function eskizKur() {
  const dlg = $('#eskizPencere'), svg = $('#eSvg'); let S = [], arac = 'cizgi', cizim = null, imlec = [0, 0], sec = -1, surukle = null, bitir, G = 130, H = 90;
  const el = (t, a, ust = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); ust.append(e); return e; };
  const yapis = p => { const u = cizim?.n?.[0]; if (u && Math.hypot(p[0] - u[0], p[1] - u[1]) < 2.5) return [...u]; return p.map(Math.round); };
  const nokta = e => { const m = svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return yapis([q.x, -q.y]); };
  const yolu = n => 'M' + n.map(p => `${p[0]} ${-p[1]}`).join('L') + 'Z';
  function ciz() {
    const r = svg.getBoundingClientRect(); H = G * (r.height / r.width || .7); svg.setAttribute('viewBox', `${-G / 2} ${-H / 2} ${G} ${H}`); svg.replaceChildren();
    for (let i = -Math.floor(G / 20) * 10; i <= G / 2; i += 10) el('line', { x1: i, x2: i, y1: -H / 2, y2: H / 2, stroke: i ? '#e3e5e3' : '#9aa3a6', 'stroke-width': .2 });
    for (let i = -Math.floor(H / 20) * 10; i <= H / 2; i += 10) el('line', { y1: i, y2: i, x1: -G / 2, x2: G / 2, stroke: i ? '#e3e5e3' : '#9aa3a6', 'stroke-width': .2 });
    S.forEach((s, i) => { const a = { fill: s.delik ? '#fff' : '#e4672b33', stroke: i === sec ? '#c64f17' : s.delik ? '#5c666c' : '#22282d', 'stroke-width': i === sec ? .8 : .45, 'stroke-dasharray': s.delik ? '1.5 1' : '' }; let e;
      if (s.tur === 'daire') e = el('circle', { cx: s.m[0], cy: -s.m[1], r: s.r, ...a }); else if (s.tur === 'dortgen') e = el('path', { d: yolu([s.a, [s.b[0], s.a[1]], s.b, [s.a[0], s.b[1]]]), ...a }); else e = el('path', { d: yolu(s.n), ...a }); e.dataset.i = i; });
    const yaz = (x, y, t) => { const e = el('text', { x, y: -y, 'font-size': 3.2, fill: '#22282d', 'text-anchor': 'middle' }); e.textContent = t; };
    if (cizim) {
      if (cizim.tur === 'cizgi') { const n = [...cizim.n, imlec]; el('path', { d: 'M' + n.map(p => `${p[0]} ${-p[1]}`).join('L'), fill: 'none', stroke: '#c64f17', 'stroke-width': .5 }); el('circle', { cx: cizim.n[0][0], cy: -cizim.n[0][1], r: 1.3, fill: '#c64f17' }); const s = cizim.n.at(-1), L = Math.hypot(imlec[0] - s[0], imlec[1] - s[1]); if (L) yaz((s[0] + imlec[0]) / 2, (s[1] + imlec[1]) / 2 + 2, L.toFixed(1)); }
      if (cizim.tur === 'dortgen') { el('path', { d: yolu([cizim.a, [imlec[0], cizim.a[1]], imlec, [cizim.a[0], imlec[1]]]), fill: 'none', stroke: '#c64f17', 'stroke-width': .5 }); yaz((cizim.a[0] + imlec[0]) / 2, Math.max(cizim.a[1], imlec[1]) + 2, `${Math.abs(imlec[0] - cizim.a[0])} × ${Math.abs(imlec[1] - cizim.a[1])}`); }
      if (cizim.tur === 'daire') { const R = Math.hypot(imlec[0] - cizim.m[0], imlec[1] - cizim.m[1]); el('circle', { cx: cizim.m[0], cy: -cizim.m[1], r: R, fill: 'none', stroke: '#c64f17', 'stroke-width': .5 }); yaz(cizim.m[0], cizim.m[1] + R + 2, 'Ø' + (2 * R).toFixed(1)); }
    }
    $('#eBilgi').textContent = `X ${imlec[0]}  Y ${imlec[1]}`; $('#eTamam').disabled = !S.some(s => !s.delik); $('#eSil').disabled = sec < 0;
  }
  const ekle = s => { if ($('#eDelik').checked) s.delik = true; S.push(s); cizim = null; };
  svg.addEventListener('pointerdown', e => {
    const p = nokta(e); imlec = p;
    if (arac === 'sec') { sec = e.target.dataset?.i !== undefined ? +e.target.dataset.i : -1; if (sec >= 0) { surukle = p; svg.setPointerCapture(e.pointerId); } }
    else if (arac === 'cizgi') { if (!cizim) cizim = { tur: 'cizgi', n: [p] }; else { const u = cizim.n[0]; if (p[0] === u[0] && p[1] === u[1]) { if (cizim.n.length > 2) ekle({ tur: 'cokgen', n: cizim.n }); } else { const s = cizim.n.at(-1); if (s[0] !== p[0] || s[1] !== p[1]) cizim.n.push(p); } } }
    else if (!cizim) cizim = arac === 'daire' ? { tur: 'daire', m: p } : { tur: 'dortgen', a: p };
    else if (arac === 'daire') { const r = Math.hypot(p[0] - cizim.m[0], p[1] - cizim.m[1]); if (r > 0) ekle({ tur: 'daire', m: cizim.m, r: Math.round(r * 10) / 10 }); }
    else if (p[0] !== cizim.a[0] && p[1] !== cizim.a[1]) ekle({ tur: 'dortgen', a: cizim.a, b: p });
    ciz();
  });
  svg.addEventListener('pointermove', e => { const p = nokta(e); if (surukle) { const d = [p[0] - surukle[0], p[1] - surukle[1]], s = S[sec], k = q => { q[0] += d[0]; q[1] += d[1]; }; s.n ? s.n.forEach(k) : s.m ? k(s.m) : (k(s.a), k(s.b)); surukle = p; } imlec = p; ciz(); });
  svg.addEventListener('pointerup', () => { surukle = null; });
  svg.addEventListener('wheel', e => { e.preventDefault(); G = Math.min(400, Math.max(30, G * (e.deltaY > 0 ? 1.12 : .89))); ciz(); }, { passive: false });
  $('#eArac').addEventListener('click', e => { const a = e.target.dataset.a; if (!a) return; arac = a; cizim = null; sec = -1; [...$('#eArac').children].forEach(b => b.classList.toggle('acik', b === e.target)); ciz(); });
  const sil = () => { if (sec >= 0) { S.splice(sec, 1); sec = -1; ciz(); } };
  $('#eSil').onclick = sil; dlg.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Delete' || e.key === 'Backspace') sil(); if (e.key === 'Escape' && cizim) { e.preventDefault(); cizim = null; ciz(); } });
  dlg.addEventListener('cancel', e => { if (cizim) { e.preventDefault(); cizim = null; ciz(); } else bitir?.(null); });
  $('#eIptal').onclick = () => { dlg.close(); bitir(null); }; $('#eTamam').onclick = () => { dlg.close(); bitir({ sekiller: S }); };
  return eskiz => new Promise(r => { bitir = r; S = structuredClone(eskiz?.sekiller || []); cizim = null; sec = -1; $('#eDelik').checked = false; dlg.showModal(); ciz(); });
}
