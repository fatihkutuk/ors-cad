// Giriş penceresi ve hesap menüsü. Web sürümünde programa hesapla girilir: giriş yapılmamışsa pencere kapıya dönüşür, kapanmaz.
// Sunucu yoksa (masaüstü, kendi bilgisayarında çalıştırma, bağlantı kopukluğu) ya da hesaplar kapalıysa kapı da düğme de çıkmaz.
import { fromStored, readWord, toStored } from '../core/file-format.js';
import { icon } from '../ui/icons.js';
const $ = s => document.querySelector(s),
  E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  };
const cookie = name =>
  decodeURIComponent(
    document.cookie
      .split('; ')
      .find(c => c.startsWith(name + '='))
      ?.slice(name.length + 1) || '',
  );
const MODE = {
  signIn: { name: 'Giriş yap', fields: ['email', 'password'], button: 'Giriş yap', path: '/giris' },
  record: { name: 'Hesap aç', fields: ['name', 'email', 'fresh'], button: 'Hesap aç', path: '/kayit' },
  forgotten: {
    name: 'Şifremi unuttum',
    note: 'Hesabının e-posta adresini yaz, şifre yenileme bağlantısı gönderelim.',
    fields: ['email'],
    button: 'Bağlantı gönder',
    path: '/unuttum',
  },
  password: { name: 'Yeni şifre belirle', fields: ['fresh'], button: 'Şifreyi değiştir', path: '/sifre' },
  verify: {
    name: 'E-postanı doğrula',
    note: 'Hesap açarken belirlediğin şifreyi yaz.',
    fields: ['password'],
    button: 'Doğrula ve gir',
    path: '/dogrula',
  },
};
const FIELD = {
  name: ['Adın', 'text', 'name'],
  email: ['E-posta', 'email', 'email'],
  password: ['Şifre', 'password', 'current-password'],
  fresh: ['Şifre (en az 10 karakter)', 'password', 'new-password'],
};
export function setupAccount({ status, changed, beforeExit, erased, entered = () => {} }) {
  let auto = { isOpen: false, user: null },
    hidden = '',
    gsi;
  const d = $('#accountOpen'),
    p = $('#accountDialog'),
    inner = $('#accountBody'),
    m = $('#accountMenu');
  async function api(method, path, body, anew) {
    const c = await fetch(`./api${path}`, {
      method: method,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'X-XSRF-TOKEN': cookie('XSRF-TOKEN'),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body && JSON.stringify(toStored(body)),
    });
    if (c.status === 419 && !anew) {
      const once = auto.user;
      await session();
      if (once && !auto.user) {
        fell();
        return { status: 401, data: { message: 'Oturumun kapandı' } };
      }
      return api(method, path, body, true);
    }
    if (c.status === 401 && auto.user) {
      auto.user = null;
      await session().catch(() => {});
      fell();
    }
    let data = null;
    try {
      data = fromStored(await c.json());
    } catch {
      /* gövdesiz yanıt */
    }
    return { status: c.status, data };
  }
  const fell = () => {
    draw('Oturumun kapandı. Yeniden girince kaldığın yerden devam edersin.');
    changed(null);
  };
  async function session() {
    const c = await fetch('./api/oturum', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!c.ok || !c.headers.get('content-type')?.includes('json')) throw new Error('Sunucuya ulaşılamadı');
    auto = fromStored(await c.json());
    return auto;
  }
  const closed = () => auto.isOpen && !auto.user;
  function draw(not = '') {
    const k = closed();
    p.classList.toggle('gate', k);
    if (k) greet(not);
    d.hidden = !auto.isOpen || k;
    m.hidden = true;
    d.innerHTML = '';
    if (!auto.user) return;
    d.className = 'face';
    d.textContent = [...auto.user.name][0].toLocaleUpperCase('tr');
    d.title = auto.user.email;
    d.setAttribute('aria-label', 'Hesabım: ' + auto.user.name);
  }
  function input(k) {
    auto.user = k;
    auto.nonce = null;
    p.close();
    draw();
    status(`Merhaba ${k.name}. Tasarımların artık hesabına da kaydedilir`);
    changed(k);
    entered();
  }
  async function google(box, warn) {
    if (!auto.client) return box.remove();
    try {
      await (gsi ??= new Promise((r, h) => {
        const s = E('script', {
          src: 'https://accounts.google.com/gsi/client',
          async: true,
          onload: r,
          onerror: () => {
            gsi = null;
            s.remove();
            h();
          },
        });
        document.head.append(s);
      }));
    } catch {
      box.textContent = 'Google düğmesi yüklenemedi';
      return;
    }
    if (!box.isConnected) return;
    const g = window.google.accounts.id;
    g.initialize({
      client_id: auto.client,
      nonce: auto.nonce,
      ux_mode: 'popup',
      callback: async q => {
        try {
          const c = await api('POST', '/google', { doc: q.credential });
          if (c.status === 200) return input(c.data.user);
          warn(c.data?.message || 'Google ile girilemedi');
          await session();
          if (box.isConnected) google(box, warn);
        } catch {
          warn('Sunucuya ulaşılamadı');
        }
      },
    });
    box.replaceChildren();
    g.renderButton(box, {
      theme: document.documentElement.dataset.theme === 'dark' ? 'filled_black' : 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'rectangular',
      width: Math.min(340, inner.clientWidth - 40),
      locale: 'tr',
    });
  }
  // Google düğmesi burada yüklenmez: ziyaretçi bir yol seçmeden dışarıya istek gitmez
  function greet(not) {
    $('#accountName').textContent = 'Örs CAD';
    inner.replaceChildren(
      E('h2', { textContent: '3B parçalar tasarla' }),
      E('p', {
        textContent:
          'Tarayıcıda çalışır, kurulum gerekmez. Tasarımların hesabında saklanır, başka bilgisayardan da açılır.',
      }),
      ...(not ? [E('p', { className: 'cardNote', role: 'status', textContent: not })] : []),
      E(
        'div',
        { className: 'cardSelect' },
        E('button', { className: 'main', textContent: 'Hesap aç', onclick: () => dialog('record') }),
        E('button', { textContent: 'Giriş yap', onclick: () => dialog('signIn') }),
      ),
      bottom(),
    );
    if (!p.open) p.showModal();
  }
  function bottom() {
    const n = E('div', { className: 'accountNote' });
    n.innerHTML =
      '<p>Hesapsız kullanmak istersen programı <a href="https://github.com/fatihkutuk/ors-cad#çalıştırma" target="_blank" rel="noopener">GitHub\'dan indirip</a> kendi bilgisayarında çalıştırabilirsin.</p><p><a href="./kvkk" target="_blank">KVKK aydınlatma metni</a> · <a href="./gizlilik" target="_blank">Gizlilik</a></p>';
    return n;
  }
  p.addEventListener('cancel', e => {
    if (closed()) e.preventDefault();
  });
  p.addEventListener('close', () => {
    if (closed()) p.showModal();
  });
  function dialog(mode, email = '') {
    const K = MODE[mode],
      h = E('p', { className: 'accountError' }),
      warn = t => {
        h.textContent = t;
      };
    h.setAttribute('role', 'alert');
    $('#accountName').textContent = K.name;
    inner.replaceChildren();
    if (mode === 'signIn' || mode === 'record') {
      if (auto.client) {
        const g = E('div', { className: 'googleButton', textContent: 'Yükleniyor' });
        inner.append(g);
        google(g, warn);
      }
      if (auto.client && auto.email) inner.append(E('div', { className: 'orDivider', textContent: 'ya da' }));
    }
    if (auto.email) {
      if (K.note) inner.append(E('p', { textContent: K.note }));
      const take = {},
        b = E('button', { className: 'main', textContent: K.button, type: 'submit' });
      const f = E('form', {
        onsubmit: async e => {
          e.preventDefault();
          warn('');
          b.disabled = true;
          try {
            const g = { hidden };
            for (const [k, i] of Object.entries(take)) g[k === 'fresh' ? 'password' : k] = i.value;
            if (!hidden) delete g.hidden;
            const c = await api('POST', K.path, g);
            if (c.status !== 200)
              return warn(
                c.status === 429 && !c.data?.message?.startsWith('Çok')
                  ? 'Çok fazla deneme yapıldı, bir dakika sonra yeniden dene'
                  : c.data?.message || 'Olmadı, yeniden dene',
              );
            if (c.data.user) {
              hidden = '';
              return input(c.data.user);
            }
            inner.replaceChildren(
              E('p', {
                textContent:
                  mode === 'record'
                    ? `${g.email} adresine bir bağlantı gönderdik. Hesabını açmak için ona bas. Birkaç dakikada gelmezse istenmeyen klasörüne bak.`
                    : `Bu adresle bir hesap varsa ${g.email} kutusuna şifre yenileme bağlantısı gelir. İstenmeyen klasörüne de bak.`,
              }),
              E('div', { className: 'accountLink' }, link('Girişe dön', 'signIn', g.email)),
            );
          } catch {
            warn('Sunucuya ulaşılamadı, bağlantını denetle');
          } finally {
            b.disabled = false;
          }
        },
      });
      for (const k of K.fields) {
        const [name, type, autocomplete] = FIELD[k],
          i = (take[k] = E('input', {
            type,
            autocomplete,
            required: true,
            maxLength: k === 'fresh' ? 72 : k === 'name' ? 80 : 190,
            value: k === 'email' ? email : '',
          }));
        if (k === 'fresh') i.minLength = 10;
        f.append(E('label', {}, name, i));
      }
      f.append(h, b);
      inner.append(f);
      const l = E('div', { className: 'accountLink' });
      if (mode === 'signIn') l.append(link('Hesap aç', 'record'), link('Şifremi unuttum', 'forgotten'));
      else l.append(link('Girişe dön', 'signIn'));
      inner.append(l);
    } else inner.append(h);
    if (mode === 'signIn' || mode === 'record') {
      const n = E('p', { className: 'accountNote' });
      n.innerHTML =
        '<span>Tasarımların hesabına kaydedilir, sen paylaşmadıkça yalnız sana görünür.</span><span><a href="./kvkk" target="_blank">KVKK aydınlatma metni</a> · <a href="./gizlilik" target="_blank">Gizlilik</a></span>';
      inner.append(n);
    }
    if (!p.open) p.showModal();
    inner.querySelector('input')?.focus();
  }
  const link = (name, mode, e) =>
    E('button', {
      type: 'button',
      className: 'small',
      textContent: name,
      onclick: () => {
        if (mode !== 'password' && mode !== 'verify') hidden = '';
        dialog(mode, e ?? inner.querySelector('input[type=email]')?.value ?? '');
      },
    });
  // --- profil
  const mb = v => (v / 1048576).toLocaleString('tr', { maximumFractionDigits: v < 1048576 ? 2 : 1 }) + ' MB';
  async function profile() {
    $('#accountName').textContent = 'Profilim';
    inner.replaceChildren(E('p', { textContent: 'Yükleniyor' }));
    if (!p.open) p.showModal();
    let v;
    try {
      const c = await api('GET', '/profil');
      if (c.status !== 200) {
        if (auto.user)
          inner.replaceChildren(
            E('p', { className: 'accountError', textContent: c.data?.message || 'Bilgiler alınamadı' }),
          );
        return;
      }
      v = c.data;
    } catch {
      inner.replaceChildren(
        E('p', { className: 'accountError', textContent: 'Sunucuya ulaşılamadı, bağlantını denetle' }),
      );
      return;
    }
    const section = (name, ...c) => E('section', { className: 'profileSection' }, E('h2', { textContent: name }), ...c),
      rowOf = (name, ...c) => E('div', { className: 'profileRow' }, E('span', { textContent: name }), E('b', {}, ...c));
    const not = () => {
        const n = E('p', { className: 'accountError' });
        n.setAttribute('role', 'status');
        return n;
      },
      result = (n, t, good) => {
        n.textContent = t;
        n.classList.toggle('good', !!good);
      };
    const n1 = not(),
      name = E('input', { value: v.name, maxLength: 80, required: true, autocomplete: 'name' }),
      kb = E('button', { type: 'submit', textContent: 'Kaydet', disabled: true });
    name.oninput = () => {
      kb.disabled = !name.value.trim() || name.value.trim() === v.name;
    };
    const f1 = E(
        'form',
        {
          onsubmit: async e => {
            e.preventDefault();
            kb.disabled = true;
            try {
              const c = await api('PATCH', '/hesap', { name: name.value.trim() });
              if (c.status !== 200) {
                kb.disabled = false;
                return result(n1, c.data?.message || 'Kaydedilemedi');
              }
              v.name = c.data.user.name;
              auto.user = c.data.user;
              draw();
              face.textContent = d.textContent;
              result(n1, 'Adın değişti', 1);
            } catch {
              kb.disabled = false;
              result(n1, 'Sunucuya ulaşılamadı');
            }
          },
        },
        E('label', {}, 'Adın', E('div', { className: 'profileSide' }, name, kb)),
        n1,
      ),
      face = E('i', { className: 'profileFace', textContent: d.textContent });
    const n2 = not();
    let sf;
    if (v.password) {
      const old = E('input', { type: 'password', autocomplete: 'current-password', required: true, maxLength: 200 }),
        fresh = E('input', {
          type: 'password',
          autocomplete: 'new-password',
          required: true,
          minLength: 10,
          maxLength: 72,
        }),
        sb = E('button', { type: 'submit', textContent: 'Şifreyi değiştir' });
      sf = E(
        'form',
        {
          onsubmit: async e => {
            e.preventDefault();
            sb.disabled = true;
            try {
              const c = await api('POST', '/sifre-degistir', { old: old.value, password: fresh.value });
              if (c.status !== 200) return result(n2, c.data?.message || 'Değiştirilemedi');
              old.value = fresh.value = '';
              result(n2, 'Şifren değişti. Öteki cihazlardaki oturumların kapandı', 1);
            } catch {
              result(n2, 'Sunucuya ulaşılamadı');
            } finally {
              sb.disabled = false;
            }
          },
        },
        E('label', {}, 'Şu anki şifren', old),
        E('label', {}, 'Yeni şifre (en az 10 karakter)', fresh),
        n2,
        sb,
      );
    } else {
      const sb = E('button', {
        textContent: 'Şifre bağlantısı gönder',
        onclick: async () => {
          sb.disabled = true;
          try {
            const c = await api('POST', '/unuttum', { email: v.email });
            result(
              n2,
              c.status === 200 ? 'Bağlantı e-postana gönderildi' : c.data?.message || 'Gönderilemedi',
              c.status === 200,
            );
          } catch {
            result(n2, 'Sunucuya ulaşılamadı');
            sb.disabled = false;
          }
        },
      });
      sf = E(
        'div',
        {},
        E('p', {
          textContent: 'Google ile giriyorsun. İstersen e-posta ve şifreyle de girebilmek için bir şifre belirle.',
        }),
        n2,
        sb,
      );
    }
    const bar = E('progress', { max: v.limit || 1, value: v.dimension, ariaLabel: 'Kullanılan alan' });
    inner.replaceChildren(
      E(
        'div',
        { className: 'profileHeader' },
        face,
        E(
          'div',
          {},
          E('b', { textContent: v.email }),
          E('small', {
            textContent: `${new Date(v.registeredAt).toLocaleDateString('tr', { day: 'numeric', month: 'long', year: 'numeric' })} tarihinden beri üye`,
          }),
        ),
      ),
      section(
        'Bilgilerin',
        f1,
        rowOf('Giriş yolu', [v.google && 'Google', v.password && 'E-posta ve şifre'].filter(Boolean).join(', ')),
      ),
      section(
        'Bulut',
        rowOf('Tasarım', String(v.designCount)),
        rowOf('Kullanılan alan', `${mb(v.dimension)} / ${mb(v.limit)}`),
        bar,
      ),
      section('Şifre', sf),
      section(
        'Verilerin',
        E(
          'div',
          { className: 'order' },
          E('button', {
            textContent: 'Verilerimi indir',
            onclick: () => {
              location.href = './api/verilerim';
            },
          }),
          E('button', { className: 'danger', textContent: 'Hesabımı sil', onclick: eraseDialog }),
        ),
      ),
    );
  }
  function eraseDialog() {
    $('#accountName').textContent = 'Hesabını sil';
    const h = E('p', { className: 'accountError' }),
      i = E('input', { type: 'text', autocomplete: 'off' }),
      b = E('button', { className: 'danger', textContent: 'Hesabımı sil', type: 'submit', disabled: true });
    i.oninput = () => {
      b.disabled = i.value.trim() !== 'hesabımı sil';
    };
    inner.replaceChildren(
      E('p', {
        textContent:
          'Hesap bilgilerin ve buluttaki bütün tasarımların kalıcı olarak silinir, geri alınamaz. Bu bilgisayarda kayıtlı tasarımlar kalır.',
      }),
      E(
        'form',
        {
          onsubmit: async e => {
            e.preventDefault();
            b.disabled = true;
            const k = auto.user.id;
            try {
              const c = await api('DELETE', '/hesap', { consent: 'hesabımı sil' });
              if (c.status !== 200) {
                h.textContent = c.data?.message || 'Silinemedi';
                return;
              }
              await erased(k);
              await session();
              p.close();
              draw('Hesabın silindi.');
              changed(null);
            } catch {
              h.textContent = 'Sunucuya ulaşılamadı';
            } finally {
              b.disabled = false;
            }
          },
        },
        E('label', {}, 'Onaylamak için "hesabımı sil" yaz', i),
        h,
        b,
      ),
    );
    if (!p.open) p.showModal();
    i.focus();
  }
  function menu() {
    const o = (s, name, f) => {
      const b = E('button', {
        onclick: () => {
          m.hidden = true;
          f();
        },
      });
      b.innerHTML = icon(s, 17);
      b.append(name);
      return b;
    };
    m.replaceChildren(
      E(
        'div',
        { className: 'accountWho' },
        E('b', { textContent: auto.user.name }),
        E('small', { textContent: auto.user.email }),
      ),
      o('person', 'Profilim', profile),
      o('folder', 'Tasarımlarım', () => $('#designs').click()),
      ...(auto.user.admin ? [o('gridLines', 'Yönetim', () => open('/admin', '_blank', 'noopener'))] : []),
      o('outward', 'Çıkış yap', async () => {
        try {
          await beforeExit();
          await api('POST', '/cikis');
          await session();
          draw('Çıkış yapıldı.');
          changed(null);
        } catch (e) {
          status(`Çıkış yapılamadı: ${e.message}`, 1);
        }
      }),
    );
    m.hidden = false;
  }
  d.onclick = () => {
    if (m.hidden) menu();
    else m.hidden = true;
  };
  addEventListener('pointerdown', e => {
    if (!m.hidden && !e.target.closest('#accountMenu,#accountOpen')) m.hidden = true;
  });
  return {
    api,
    who: () => auto.user?.id ?? null,
    community: () => !!auto.user?.community,
    async startUp() {
      if (!/^https?:$/.test(location.protocol)) return false;
      const s = location.hash.match(/^#(dogrula|sifre)=([A-Za-z0-9]{64})$/);
      if (s) history.replaceState(null, '', location.pathname + location.search);
      try {
        await session();
      } catch {
        return false;
      }
      draw();
      if (!auto.isOpen) return false;
      if (auto.user) changed(auto.user);
      if (s) {
        hidden = s[2];
        dialog(readWord(s[1]));
        return true;
      }
      return closed();
    },
  };
}
