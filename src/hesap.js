// Giriş penceresi ve hesap menüsü. Web sürümünde programa hesapla girilir: giriş yapılmamışsa pencere kapıya dönüşür, kapanmaz.
// Sunucu yoksa (masaüstü, kendi bilgisayarında çalıştırma, bağlantı kopukluğu) ya da hesaplar kapalıysa kapı da düğme de çıkmaz.
import { simge } from './simge.js';
const $ = s => document.querySelector(s), E = (t, o = {}, ...c) => { const e = Object.assign(document.createElement(t), o); e.append(...c); return e; };
const cerez = ad => decodeURIComponent(document.cookie.split('; ').find(c => c.startsWith(ad + '='))?.slice(ad.length + 1) || '');
const KIP = {
  giris: { ad: 'Giriş yap', alan: ['eposta', 'sifre'], dugme: 'Giriş yap', yol: 'giris' },
  kayit: { ad: 'Hesap aç', alan: ['ad', 'eposta', 'yeni'], dugme: 'Hesap aç', yol: 'kayit' },
  unuttum: { ad: 'Şifremi unuttum', not: 'Hesabının e-posta adresini yaz, şifre yenileme bağlantısı gönderelim.', alan: ['eposta'], dugme: 'Bağlantı gönder', yol: 'unuttum' },
  sifre: { ad: 'Yeni şifre belirle', alan: ['yeni'], dugme: 'Şifreyi değiştir', yol: 'sifre' },
  dogrula: { ad: 'E-postanı doğrula', not: 'Hesap açarken belirlediğin şifreyi yaz.', alan: ['sifre'], dugme: 'Doğrula ve gir', yol: 'dogrula' },
};
const ALAN = { ad: ['Adın', 'text', 'name'], eposta: ['E-posta', 'email', 'email'], sifre: ['Şifre', 'password', 'current-password'], yeni: ['Şifre (en az 10 karakter)', 'password', 'new-password'] };
export function hesapKur({ durum, degisti, cikmadan, silindi, girildi = () => {} }) {
  let ot = { acik: false, kullanici: null }, gizli = '', gsi; const d = $('#hesapAc'), p = $('#hesapP'), ic = $('#hesapIc'), m = $('#hesapMenu');
  async function api(yontem, yol, govde, yeniden) {
    const c = await fetch(`./api/${yol}`, { method: yontem, credentials: 'same-origin', headers: { Accept: 'application/json', 'X-XSRF-TOKEN': cerez('XSRF-TOKEN'), ...(govde ? { 'Content-Type': 'application/json' } : {}) }, body: govde && JSON.stringify(govde) });
    if (c.status === 419 && !yeniden) { const once = ot.kullanici; await oturum(); if (once && !ot.kullanici) { dustu(); return { durum: 401, veri: { message: 'Oturumun kapandı' } }; } return api(yontem, yol, govde, true); }
    if (c.status === 401 && ot.kullanici) { ot.kullanici = null; await oturum().catch(() => {}); dustu(); }
    let veri = null; try { veri = await c.json(); } catch { /* gövdesiz yanıt */ } return { durum: c.status, veri };
  }
  const dustu = () => { ciz('Oturumun kapandı. Yeniden girince kaldığın yerden devam edersin.'); degisti(null); };
  async function oturum() { const c = await fetch('./api/oturum', { credentials: 'same-origin', headers: { Accept: 'application/json' } }); if (!c.ok || !c.headers.get('content-type')?.includes('json')) throw new Error('Sunucuya ulaşılamadı'); ot = await c.json(); return ot; }
  const kapali = () => ot.acik && !ot.kullanici;
  function ciz(not = '') { const k = kapali(); p.classList.toggle('kapi', k); if (k) karsila(not); d.hidden = !ot.acik || k; m.hidden = true; d.innerHTML = ''; if (!ot.kullanici) return; d.className = 'yuz'; d.textContent = [...ot.kullanici.ad][0].toLocaleUpperCase('tr'); d.title = ot.kullanici.eposta; d.setAttribute('aria-label', 'Hesabım: ' + ot.kullanici.ad); }
  function girdi(k) { ot.kullanici = k; ot.nonce = null; p.close(); ciz(); durum(`Merhaba ${k.ad}. Tasarımların artık hesabına da kaydedilir`); degisti(k); girildi(); }
  async function google(kutu, uyar) {
    if (!ot.istemci) return kutu.remove();
    try { await (gsi ??= new Promise((r, h) => { const s = E('script', { src: 'https://accounts.google.com/gsi/client', async: true, onload: r, onerror: () => { gsi = null; s.remove(); h(); } }); document.head.append(s); })); } catch { kutu.textContent = 'Google düğmesi yüklenemedi'; return; }
    if (!kutu.isConnected) return; const g = window.google.accounts.id;
    g.initialize({ client_id: ot.istemci, nonce: ot.nonce, ux_mode: 'popup', callback: async q => { try { const c = await api('POST', 'google', { belge: q.credential }); if (c.durum === 200) return girdi(c.veri.kullanici); uyar(c.veri?.message || 'Google ile girilemedi'); await oturum(); if (kutu.isConnected) google(kutu, uyar); } catch { uyar('Sunucuya ulaşılamadı'); } } });
    kutu.replaceChildren(); g.renderButton(kutu, { theme: document.documentElement.dataset.tema === 'koyu' ? 'filled_black' : 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', width: Math.min(340, ic.clientWidth - 40), locale: 'tr' });
  }
  // Google düğmesi burada yüklenmez: ziyaretçi bir yol seçmeden dışarıya istek gitmez
  function karsila(not) {
    $('#hesapAd').textContent = 'Örs CAD'; ic.replaceChildren(E('h2', { textContent: '3B yazıcın için parça tasarla' }), E('p', { textContent: 'Tarayıcıda çalışır, kurulum gerekmez. Tasarımların hesabında saklanır, başka bilgisayardan da açılır.' }), ...(not ? [E('p', { className: 'knot', role: 'status', textContent: not })] : []),
      E('div', { className: 'ksec' }, E('button', { className: 'ana', textContent: 'Hesap aç', onclick: () => pencere('kayit') }), E('button', { textContent: 'Giriş yap', onclick: () => pencere('giris') })), alt());
    if (!p.open) p.showModal();
  }
  function alt() { const n = E('div', { className: 'hnot' }); n.innerHTML = '<p>Hesapsız kullanmak istersen programı <a href="https://github.com/fatihkutuk/ors-cad#çalıştırma" target="_blank" rel="noopener">GitHub\'dan indirip</a> kendi bilgisayarında çalıştırabilirsin.</p><p><a href="./kvkk" target="_blank">KVKK aydınlatma metni</a> · <a href="./gizlilik" target="_blank">Gizlilik</a></p>'; return n; }
  p.addEventListener('cancel', e => { if (kapali()) e.preventDefault(); }); p.addEventListener('close', () => { if (kapali()) p.showModal(); });
  function pencere(kip, eposta = '') {
    const K = KIP[kip], h = E('p', { className: 'hhata' }), uyar = t => { h.textContent = t; }; h.setAttribute('role', 'alert'); $('#hesapAd').textContent = K.ad; ic.replaceChildren();
    if (kip === 'giris' || kip === 'kayit') { if (ot.istemci) { const g = E('div', { className: 'ggl', textContent: 'Yükleniyor' }); ic.append(g); google(g, uyar); } if (ot.istemci && ot.eposta) ic.append(E('div', { className: 'ya', textContent: 'ya da' })); }
    if (ot.eposta) {
      if (K.not) ic.append(E('p', { textContent: K.not })); const al = {}, b = E('button', { className: 'ana', textContent: K.dugme, type: 'submit' });
      const f = E('form', { onsubmit: async e => { e.preventDefault(); uyar(''); b.disabled = true; try { const g = { gizli }; for (const [k, i] of Object.entries(al)) g[k === 'yeni' ? 'sifre' : k] = i.value; if (!gizli) delete g.gizli; const c = await api('POST', K.yol, g); if (c.durum !== 200) return uyar(c.durum === 429 && !c.veri?.message?.startsWith('Çok') ? 'Çok fazla deneme yapıldı, bir dakika sonra yeniden dene' : c.veri?.message || 'Olmadı, yeniden dene'); if (c.veri.kullanici) { gizli = ''; return girdi(c.veri.kullanici); } ic.replaceChildren(E('p', { textContent: kip === 'kayit' ? `${g.eposta} adresine bir bağlantı gönderdik. Hesabını açmak için ona bas. Birkaç dakikada gelmezse istenmeyen klasörüne bak.` : `Bu adresle bir hesap varsa ${g.eposta} kutusuna şifre yenileme bağlantısı gelir. İstenmeyen klasörüne de bak.` }), E('div', { className: 'hlink' }, bag('Girişe dön', 'giris', g.eposta))); } catch { uyar('Sunucuya ulaşılamadı, bağlantını denetle'); } finally { b.disabled = false; } } });
      for (const k of K.alan) { const [ad, type, autocomplete] = ALAN[k], i = al[k] = E('input', { type, autocomplete, required: true, maxLength: k === 'yeni' ? 72 : k === 'ad' ? 80 : 190, value: k === 'eposta' ? eposta : '' }); if (k === 'yeni') i.minLength = 10; f.append(E('label', {}, ad, i)); }
      f.append(h, b); ic.append(f); const l = E('div', { className: 'hlink' }); if (kip === 'giris') l.append(bag('Hesap aç', 'kayit'), bag('Şifremi unuttum', 'unuttum')); else l.append(bag('Girişe dön', 'giris')); ic.append(l);
    } else ic.append(h);
    if (kip === 'giris' || kip === 'kayit') { const n = E('p', { className: 'hnot' }); n.innerHTML = '<span>Tasarımların hesabına kaydedilir ve yalnız sana görünür.</span><span><a href="./kvkk" target="_blank">KVKK aydınlatma metni</a> · <a href="./gizlilik" target="_blank">Gizlilik</a></span>'; ic.append(n); }
    if (!p.open) p.showModal(); ic.querySelector('input')?.focus();
  }
  const bag = (ad, kip, e) => E('button', { type: 'button', className: 'kucuk', textContent: ad, onclick: () => { if (kip !== 'sifre' && kip !== 'dogrula') gizli = ''; pencere(kip, e ?? ic.querySelector('input[type=email]')?.value ?? ''); } });
  function silPencere() {
    $('#hesapAd').textContent = 'Hesabını sil'; const h = E('p', { className: 'hhata' }), i = E('input', { type: 'text', autocomplete: 'off' }), b = E('button', { className: 'tehlike', textContent: 'Hesabımı sil', type: 'submit', disabled: true }); i.oninput = () => { b.disabled = i.value.trim() !== 'hesabımı sil'; };
    ic.replaceChildren(E('p', { textContent: 'Hesap bilgilerin ve buluttaki bütün tasarımların kalıcı olarak silinir, geri alınamaz. Bu bilgisayarda kayıtlı tasarımlar kalır.' }), E('form', { onsubmit: async e => { e.preventDefault(); b.disabled = true; const k = ot.kullanici.id; try { const c = await api('DELETE', 'hesap', { onay: 'hesabımı sil' }); if (c.durum !== 200) { h.textContent = c.veri?.message || 'Silinemedi'; return; } await silindi(k); await oturum(); p.close(); ciz('Hesabın silindi.'); degisti(null); } catch { h.textContent = 'Sunucuya ulaşılamadı'; } finally { b.disabled = false; } } }, E('label', {}, 'Onaylamak için "hesabımı sil" yaz', i), h, b)); if (!p.open) p.showModal(); i.focus();
  }
  function menu() {
    const o = (s, ad, f) => { const b = E('button', { onclick: () => { m.hidden = true; f(); } }); b.innerHTML = simge(s, 17); b.append(ad); return b; };
    m.replaceChildren(E('div', { className: 'hkim' }, E('b', { textContent: ot.kullanici.ad }), E('small', { textContent: ot.kullanici.eposta })), o('klasor', 'Tasarımlarım', () => $('#tasarimlar').click()), o('indir', 'Verilerimi indir', () => { location.href = './api/verilerim'; }), o('disa', 'Çıkış yap', async () => { try { await cikmadan(); await api('POST', 'cikis'); await oturum(); ciz('Çıkış yapıldı.'); degisti(null); } catch (e) { durum(`Çıkış yapılamadı: ${e.message}`, 1); } }), o('sil', 'Hesabımı sil', silPencere)); m.hidden = false;
  }
  d.onclick = () => { if (m.hidden) menu(); else m.hidden = true; };
  addEventListener('pointerdown', e => { if (!m.hidden && !e.target.closest('#hesapMenu,#hesapAc')) m.hidden = true; });
  return {
    api, kim: () => ot.kullanici?.id ?? null,
    async baslat() {
      if (!/^https?:$/.test(location.protocol)) return false; const s = location.hash.match(/^#(dogrula|sifre)=([A-Za-z0-9]{64})$/); if (s) history.replaceState(null, '', location.pathname + location.search);
      try { await oturum(); } catch { return false; } ciz(); if (!ot.acik) return false; if (ot.kullanici) degisti(ot.kullanici); if (s) { gizli = s[2]; pencere(s[1]); return true; } return kapali();
    },
  };
}
