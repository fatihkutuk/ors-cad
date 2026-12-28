// Topluluk: kullanıcıların paylaştığı tasarımlar. Yönetici onaylamadan hiçbiri görünmez; açınca kopyası açılır, asıl tasarım değişmez.
import { toStored } from '../core/file-format.js';
const $ = s => document.querySelector(s),
  E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  };
export const LICENSES = {
  'CC-BY': ['CC BY 4.0', 'Herkes kullanabilir, değiştirebilir, satabilir; paylaşanın adını yazar', 'by/4.0'],
  'CC-BY-SA': [
    'CC BY-SA 4.0',
    'Herkes kullanabilir, değiştirebilir, satabilir; paylaşanın adını yazar, değiştirdiğini de aynı lisansla paylaşır',
    'by-sa/4.0',
  ],
  CC0: ['CC0 1.0', 'Herkes koşulsuz kullanabilir, ad yazmak gerekmez', 'zero/1.0'],
};
const STATUS = {
  underReview: 'İnceleniyor',
  published: 'Yayında',
  back: 'Geri çevrildi',
  closed: 'Yayından kaldırıldı',
};
const CAUSE = {
  copyright: 'Başkasının tasarımı',
  unsuitable: 'Uygunsuz içerik',
  broken: 'Açılmıyor ya da bozuk',
  other: 'Başka neden',
};
const licenseLink = l =>
  E('a', {
    href: `https://creativecommons.org/${l === 'CC0' ? 'publicdomain' : 'licenses'}/${LICENSES[l][2]}/deed.tr`,
    target: '_blank',
    rel: 'noopener',
    textContent: LICENSES[l][0],
  });
/** ac(belge): kopyayı yeni tasarım olarak açar, olmadıysa false döner */
export function setupCommunity({ api, status, open, preference }) {
  const p = $('#shareDialog'),
    inner = $('#shareBody'),
    press = $('#shareName');
  let search = '',
    group = '',
    order = 0,
    time;
  async function askFor(y, path, g) {
    let c;
    try {
      c = await api(y, path, g);
    } catch {
      throw new Error('Sunucuya ulaşılamadı');
    }
    if (c.status !== 200)
      throw new Error(
        c.status === 429 ? 'Çok sık denendi, biraz sonra yeniden dene' : c.data?.message || 'Olmadı, yeniden dene',
      );
    return c.data;
  }
  const option = (o, options) =>
    Object.entries(o).map(([k, v]) =>
      E('option', { value: k, textContent: Array.isArray(v) ? v[0] : v, selected: k === options }),
    );
  const openTop = name => {
    press.textContent = name;
    inner.replaceChildren();
    if (!p.open) p.showModal();
  };

  async function draw(k) {
    const s = ++order,
      not = E('p', { className: 'clearance', textContent: 'Yükleniyor' }),
      list = E('div', { className: 'communityList' }),
      mine = E('div', { className: 'communityMine' });
    const a = E('input', {
        type: 'search',
        placeholder: 'Paylaşılanlarda ara',
        ariaLabel: 'Paylaşılanlarda ara',
        value: search,
        maxLength: 80,
      }),
      g = E('select', { ariaLabel: 'Bölüm' }, E('option', { value: '', textContent: 'Bütün bölümler' }));
    a.oninput = () => {
      search = a.value;
      clearTimeout(time);
      time = setTimeout(() => bring(1), 350);
    };
    g.onchange = () => {
      group = g.value;
      bring(1);
    };
    k.replaceChildren(E('div', { className: 'communityTop' }, a, g), mine, list, not);
    let request = 0;
    async function bring(page) {
      const i = ++request;
      not.hidden = false;
      not.textContent = 'Yükleniyor';
      if (page === 1) list.replaceChildren();
      try {
        const v = await askFor(
          'GET',
          `/topluluk?${new URLSearchParams(toStored({ page, ...(search.trim() ? { search: search.trim() } : {}), ...(group ? { group } : {}) }))}`,
        );
        if (s !== order || i !== request) return;
        if (g.options.length === 1) g.append(...option(v.groups, group));
        not.hidden = v.list.length > 0 || page > 1;
        not.textContent =
          search.trim() || group
            ? 'Bu aramaya uyan paylaşım yok.'
            : 'Henüz paylaşılan tasarım yok. İlk paylaşan sen olabilirsin: Tasarımlarım’da bir tasarımın üstündeki Paylaş düğmesine bas.';
        list.append(...v.list.map(board));
        if (v.continue) {
          const d = E('button', {
            className: 'communityMore',
            textContent: 'Daha fazla göster',
            onclick: () => {
              d.remove();
              bring(page + 1);
            },
          });
          list.append(d);
        }
      } catch (e) {
        if (s === order && i === request) {
          not.hidden = false;
          not.textContent = e.message;
        }
      }
    }
    bring(1);
    try {
      const v = await askFor('GET', '/paylasimlarim');
      if (s === order) drawMine(mine, v.list, k);
    } catch {
      /* üstteki liste hatayı zaten söyler */
    }
  }
  const board = t =>
    E(
      'button',
      { className: 'designCard', onclick: () => detail(t) },
      E('span', { className: 'cardImage' }, E('img', { src: t.image, alt: '', loading: 'lazy' })),
      E('b', { textContent: t.heading }),
      E('small', { textContent: `${t.nickname} · ${LICENSES[t.license]?.[0] || t.license}` }),
    );
  function drawMine(box, l, k) {
    if (!l.length) return;
    box.replaceChildren(
      E('h2', { textContent: 'Paylaştıkların' }),
      ...l.map(t => {
        let consent = false;
        const b = E('button', {
          className: 'small',
          textContent: 'Kaldır',
          onclick: async () => {
            if (!consent) {
              consent = true;
              b.textContent = 'Kaldırılsın mı?';
              setTimeout(() => {
                consent = false;
                b.textContent = 'Kaldır';
              }, 3500);
              return;
            }
            b.disabled = true;
            try {
              await askFor('DELETE', `/topluluk/${t.code}`);
              status(`${t.heading} topluluktan kaldırıldı. Kendi tasarımın duruyor`);
              draw(k);
            } catch (e) {
              b.disabled = false;
              status(e.message, 1);
            }
          },
        });
        return E(
          'div',
          { className: 'communityRow' },
          E('b', { textContent: t.heading }),
          E('span', {
            className: 'shareState ' + t.status,
            textContent:
              STATUS[t.status] +
              (t.status === 'published' && t.openedCount ? `, kopyası ${t.openedCount} kez alındı` : ''),
          }),
          ...(t.reason ? [E('small', { textContent: t.reason })] : []),
          b,
        );
      }),
    );
  }
  function detail(t) {
    openTop(t.heading);
    const h = E('p', { className: 'accountError', role: 'alert' }),
      b = E('button', { className: 'main', textContent: 'Kopyasını aç' });
    b.onclick = async () => {
      h.textContent = '';
      b.disabled = true;
      try {
        const v = await askFor('GET', `/topluluk/${t.code}`);
        if (
          await open({
            ...v.content.doc,
            mesh: v.content.mesh,
            name: v.heading,
            ...(v.source ? { source: v.source } : {}),
          })
        ) {
          p.close();
          status(`${v.heading} açıldı. Bu senin kopyan, istediğin gibi değiştir`);
        }
      } catch (e) {
        h.textContent = `Açılamadı: ${e.message}`;
      } finally {
        b.disabled = false;
      }
    };
    inner.append(
      E('img', { className: 'communityLarge', src: t.image, alt: '' }),
      E('p', { className: 'communityInfo', textContent: t.description }),
      E(
        'p',
        { className: 'accountNote' },
        `Paylaşan: ${t.nickname}. Lisans: `,
        licenseLink(t.license),
        `. ${LICENSES[t.license]?.[1] || ''}.`,
        ...(t.source ? [E('br'), `Kaynağı: ${t.source}`] : []),
      ),
      E('p', {
        className: 'accountNote',
        textContent: 'Kullanıcı tasarımıdır, Örs sınamamıştır. Basmadan önce ölçülerine bak.',
      }),
      h,
      E(
        'div',
        { className: 'order' },
        b,
        ...(t.mine ? [] : [E('button', { textContent: 'Bildir', onclick: () => report(t) })]),
      ),
    );
  }
  function report(t) {
    openTop('Tasarımı bildir');
    const n = E('select', {}, ...option(CAUSE)),
      a = E('textarea', { rows: 3, maxLength: 400 }),
      h = E('p', { className: 'accountError', role: 'alert' }),
      b = E('button', { className: 'main', textContent: 'Bildir' });
    b.onclick = async () => {
      b.disabled = true;
      try {
        await askFor('POST', `/topluluk/${t.code}/bildir`, { cause: n.value, description: a.value.trim() || null });
        p.close();
        status('Bildirimin alındı, bakılacak');
      } catch (e) {
        h.textContent = e.message;
        b.disabled = false;
      }
    };
    inner.append(
      E('p', { textContent: t.heading }),
      E('label', {}, 'Neden', n),
      E('label', {}, 'Açıklama (istersen)', a),
      h,
      b,
    );
  }
  /** t: { id, ad, belge, ag, resim } */
  async function share(t) {
    openTop('Toplulukla paylaş');
    inner.append(E('p', { textContent: 'Yükleniyor' }));
    let v;
    try {
      v = await askFor('GET', '/paylasimlarim');
    } catch (e) {
      inner.replaceChildren(E('p', { className: 'accountError', textContent: e.message }));
      return;
    }
    const old = v.list.find(q => q.identity === t.id),
      last = old || {},
      h = E('p', { className: 'accountError', role: 'alert' }),
      field = (name, e, not) => E('label', {}, name, e, ...(not ? [E('small', { textContent: not })] : []));
    const name = E('input', { value: last.heading || t.name, maxLength: 80, minLength: 3, required: true }),
      openGallery = E('textarea', {
        rows: 4,
        value: last.description || '',
        maxLength: 600,
        minLength: 10,
        required: true,
        placeholder: 'Ne işe yarar, hangi parçalar gerekir, basıp denedin mi?',
      }),
      gr = E('select', { required: true }, ...option(v.groups, last.group)),
      li = E('select', {}, ...option(LICENSES, last.license || t.doc.source?.license || 'CC-BY'));
    const tk = E('input', {
        value: last.nickname || preference('nickname') || '',
        maxLength: 40,
        minLength: 2,
        required: true,
        autocomplete: 'nickname',
      }),
      rights = E('input', { type: 'checkbox', required: true }),
      b = E('button', { className: 'main', type: 'submit', textContent: old ? 'Yeniden gönder' : 'İncelemeye gönder' });
    const f = E(
      'form',
      {
        onsubmit: async e => {
          e.preventDefault();
          h.textContent = '';
          b.disabled = true;
          try {
            const { source, ...doc } = t.doc;
            await askFor('POST', '/topluluk', {
              identity: t.id,
              heading: name.value.trim(),
              description: openGallery.value.trim(),
              group: gr.value,
              license: li.value,
              nickname: tk.value.trim(),
              rights: rights.checked,
              image: t.image,
              ...(source ? { source } : {}),
              content: { doc, mesh: t.mesh || {} },
            });
            preference('nickname', tk.value.trim());
            inner.replaceChildren(
              E('p', {
                textContent:
                  'Gönderildi. İncelendikten sonra Topluluk sekmesinde görünür. Durumunu oradaki "Paylaştıkların" bölümünden izlersin.',
              }),
              E('button', { className: 'main', textContent: 'Tamam', onclick: () => p.close() }),
            );
          } catch (x) {
            h.textContent = x.message;
            b.disabled = false;
          }
        },
      },
      E('img', { className: 'communityLarge', src: t.image, alt: '' }),
      field('Ad', name),
      field('Açıklama', openGallery),
      field('Bölüm', gr),
      field('Lisans', li, LICENSES[li.value][1] + '.'),
      field(
        'Görünecek ad',
        tk,
        'Herkes görür. Gerçek adını yazmak zorunda değilsin; hesabındaki ad ve e-posta gösterilmez.',
      ),
      E(
        'label',
        { className: 'rightsBox' },
        rights,
        E('span', {
          textContent:
            'Bu tasarımı paylaşma hakkım var. Seçtiğim lisansla herkesin kullanabileceğini, sonradan kaldırsam da daha önce alınmış kopyaların geçerli kalacağını kabul ediyorum.',
        }),
      ),
      h,
      b,
    );
    li.onchange = () => {
      li.nextElementSibling.textContent = LICENSES[li.value][1] + '.';
    };
    inner.replaceChildren(
      E('p', {
        className: 'accountNote',
        textContent:
          old?.status === 'published'
            ? 'Bu tasarım yayında. Yeni hali onaylanana kadar eskisi görünür.'
            : 'Tasarımın bir kopyası paylaşılır, içindeki parça adları da görünür. Sonraki değişikliklerin kendiliğinden yayınlanmaz.',
      }),
      ...(t.doc.source
        ? [E('p', { className: 'accountNote', textContent: `Kaynağı da yazılacak: ${t.doc.source.caption}` })]
        : []),
      ...(old?.reason
        ? [E('p', { className: 'accountError', textContent: `Geri çevirme nedeni: ${old.reason}` })]
        : []),
      f,
    );
  }
  return {
    draw,
    share,
    release() {
      order++;
    },
  };
}
