// Tasarımlarım ve hazır projeler penceresi, otomatik kayıt.
import { fromStored, toStored } from '../core/file-format.js';
import * as storage from '../storage/database.js';
import { createIdentity as newWho } from '../storage/sync.js';
import { TEMPLATES } from './templates.js';
import templateImage from '../assets/templates.webp'; // adı içeriğe bağlı: tarayıcı eski resmi saklamaz
import { icon } from '../ui/icons.js';
import { plain } from '../ui/search.js';
import { TOPICS } from '../parts/mechanisms-core.js';
const TEMPLATE_COLUMNS = 8; // same grid as tools/thumbnails.html
const $ = s => document.querySelector(s),
  E = (t, o = {}, ...c) => {
    const e = Object.assign(document.createElement(t), o);
    e.append(...c);
    return e;
  };
export function setupGallery({
  modes,
  closeTemporary,
  validate,
  S,
  G,
  status,
  load,
  preference,
  cloud,
  signedIn,
  community,
}) {
  const p = $('#gallery');
  let touch = { id: null, base: null },
    time,
    tab = 'mine',
    ready = false,
    storageReady = true,
    version = 0,
    recorded = 0,
    queue = Promise.resolve(true),
    warned = false; // dok: açık tasarım ve diskte son gördüğümüz hali. surum: değişiklik sayacı, kayitli: diske inen son sayaç
  const record = t => {
    $('#saveState').textContent = t;
  };
  function image() {
    const s = document.createElement('canvas'),
      a = G.rn.domElement;
    s.width = 320;
    s.height = 220;
    const k = Math.max(320 / a.width, 220 / a.height),
      w = 320 / k,
      h = 220 / k;
    G.rn.render(G.scene, G.cam);
    s.getContext('2d').drawImage(a, (a.width - w) / 2, (a.height - h) / 2, w, h, 0, 0, 320, 220);
    return s.toDataURL('image/webp', 0.8);
  }
  const dirty = () => version !== recorded,
    writeName = name => {
      S.doc.name = name;
      $('#documentName').value = name;
    };
  addEventListener('depo-bekliyor', () =>
    status('Örs eski haliyle başka bir sekmede açık. O sekmeyi kapatınca burada açılır', 1),
  );
  // Yazmalar sıraya girer. Başarısız kayıt "kirli" kalır ve çağırana false döner.
  function write() {
    clearTimeout(time);
    if (S.previewing || !dirty()) return queue;
    const d = touch,
      s = version;
    if (!storageReady) return Promise.resolve(false);
    let entry;
    try {
      entry = {
        name: S.doc.name,
        doc: { ...JSON.parse(S.instant()), ...modes.toDocument() },
        mesh: S.usedMeshes(S.doc.nodes),
        image: (!S.doc.nodes.length && modes.snapshot()) || image(),
      };
    } catch (e) {
      status(`Kaydedilemedi: ${e.message}`, 1);
      return Promise.resolve(false);
    }
    return (queue = queue.then(async () => {
      try {
        if (entry.doc.nodes.length || entry.doc.modes || (await storage.read(d.id))) {
          entry.id = d.id;
          entry.time = Math.max(Date.now(), (d.base || 0) + 1);
          // Aynı tasarım başka sekmede de değişmiş: buradaki hal ayrı tasarım olur, öteki ezilmez
          if (!(await storage.writeIf(entry, d.base, signedIn()))) {
            entry.id = d.id = newWho();
            entry.name = entry.doc.name = `${entry.name.slice(0, 68)} (bu sekme)`;
            if (d === touch) writeName(entry.name);
            await storage.writeIf(entry, null, signedIn());
            status('Bu tasarım başka bir sekmede de değişmiş. Buradaki hali "(bu sekme)" adıyla ayrıldı', 1);
          }
          d.base = entry.time;
          cloud.after(d.id);
        }
        if (d === touch) {
          recorded = Math.max(recorded, s);
          preference('last', d.id);
          if (!dirty()) record('Kaydedildi');
        }
        return true;
      } catch (e) {
        record('Kaydedilemedi');
        status(`Otomatik kayıt olmadı: ${e.message}. Dışa aktar, Örs dosyası ile sakla`, 1);
        return false;
      }
    }));
  }
  function store() {
    if (!ready || S.previewing) return;
    version++;
    warned = false;
    record(storageReady ? 'Kaydediliyor' : 'Kaydedilmiyor');
    clearTimeout(time);
    time = setTimeout(write, 700);
  }
  // Başka belgeye geçmeden önce: eldeki değişiklik diske inmediyse bir kez durdurur
  async function loft() {
    closeTemporary();
    if (!dirty() || (!S.doc.nodes.length && !modes.hasData())) return true;
    if ((await write()) && !dirty()) return true;
    if (warned) return true;
    warned = true;
    status(
      'Bu tasarım kaydedilemedi. Önce "Dışa aktar › Örs dosyası" ile indir. Yine de geçmek için bir daha tıkla',
      1,
    );
    p.close();
    return false;
  }
  const change = (b, k, base = null) => {
    ready = false;
    try {
      load(b);
      touch = { id: k, base };
      version = recorded = 0;
    } finally {
      ready = true;
    }
  };
  async function openGallery(k) {
    if (!(await loft())) return;
    try {
      await cloud.withoutOpening(k);
    } catch (e) {
      if (!(await storage.read(k))) return status(`Buluttan açılamadı: ${e.message}`, 1);
    }
    const q = await storage.read(k);
    if (!q) return status('Tasarım bulunamadı', 1);
    try {
      change({ ...q.doc, mesh: q.mesh }, k, q.time);
    } catch (e) {
      return status(`Açılamadı: ${e.message}`, 1);
    }
    preference('last', k);
    record('Kaydedildi');
    p.close();
    if (!S.doc.nodes.length) modes.openOnly();
  }
  async function fresh(b) {
    if (b) validate(b);
    if (!(await loft())) return false;
    change(b || { nodes: [] }, newWho());
    if (b) store();
    else record('');
    p.close();
    if (!S.doc.nodes.length) modes.openOnly();
    return true;
  }
  const elapsed = z => {
    const d = (Date.now() - z) / 6e4;
    return d < 1
      ? 'az önce'
      : d < 60
        ? `${Math.floor(d)} dk önce`
        : d < 1440
          ? `${Math.floor(d / 60)} saat önce`
          : new Date(z).toLocaleDateString('tr');
  };
  let templateSearch = '';
  let templateTopic = '';
  function templateCard(s, i) {
    const card = E(
      'button',
      {
        className: 'designCard',
        onclick: () => fresh({ name: s.name, nodes: s.build() }).catch(e => status(e.message, 1)),
      },
      E('i', { className: 'image' }),
      E('b', { textContent: s.name }),
      E('small', { textContent: s.note }),
    );
    const rows = Math.ceil(TEMPLATES.length / TEMPLATE_COLUMNS);
    const x = ((i % TEMPLATE_COLUMNS) / (TEMPLATE_COLUMNS - 1)) * 100;
    const y = (Math.floor(i / TEMPLATE_COLUMNS) / (rows - 1)) * 100;
    card.firstChild.style.cssText = `background-image:url(${templateImage});background-size:${TEMPLATE_COLUMNS * 100}% ${rows * 100}%;background-position:${x}% ${y}%`;
    return card;
  }
  /** Ready projects with a search box and a topic filter */
  function drawTemplates(box) {
    const list = E('div', { className: 'communityList' });
    const search = E('input', {
      type: 'search',
      placeholder: 'Hazır projelerde ara',
      ariaLabel: 'Hazır projelerde ara',
      value: templateSearch,
    });
    const topic = E(
      'select',
      { ariaLabel: 'Konu' },
      new Option('Hepsi', ''),
      new Option('Baskıya hazır parçalar', 'none'),
      ...Object.entries(TOPICS).map(([key, name]) => new Option(name, key)),
    );
    topic.value = templateTopic;
    const fill = () => {
      templateSearch = search.value;
      templateTopic = topic.value;
      const words = plain(templateSearch).split(/\s+/).filter(Boolean);
      const fits = s =>
        (!templateTopic || (s.topic || 'none') === templateTopic) &&
        words.every(w => plain(`${s.name} ${s.note} ${s.search || ''}`).includes(w));
      const cards = TEMPLATES.flatMap((s, i) => (fits(s) ? [templateCard(s, i)] : []));
      list.replaceChildren(
        ...(cards.length ? cards : [E('p', { className: 'clearance', textContent: 'Uyan hazır proje yok.' })]),
      );
    };
    search.oninput = fill;
    topic.onchange = fill;
    box.append(E('div', { className: 'communityTop' }, search, topic), list);
    fill();
  }
  async function draw() {
    p.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('isOpen', b.dataset.t === tab));
    const k = $('#galleryBody');
    community.release();
    p.querySelector('[data-t=community]').hidden = !community.isOpen();
    if (tab === 'community' && !community.isOpen()) {
      tab = 'mine';
      return draw();
    }
    k.replaceChildren();
    if (tab === 'community') return community.draw(k);
    if (tab === 'ready') return drawTemplates(k);
    let l = storageReady ? await storage.all() : [],
      long = [],
      bg = new Map(),
      disconnected = '';
    if (storageReady && signedIn()) {
      try {
        long = await cloud.list();
      } catch (e) {
        disconnected = e.message;
      }
      bg = new Map((await storage.links()).map(b => [b.id, b]));
      const local = new Set(l.map(t => t.id));
      l = [
        ...l,
        ...long
          .filter(u => !local.has(u.identity))
          .map(u => ({ id: u.identity, name: u.name, time: u.time, image: u.image, farAway: true })),
      ].sort((a, b) => b.time - a.time);
      if (tab !== 'mine') return;
      k.replaceChildren();
    }
    const only = signedIn()
      ? l.filter(
          t => !t.farAway && (!bg.has(t.id) || (bg.get(t.id).account === signedIn() && bg.get(t.id).version === -1)),
        )
      : [];
    if (disconnected)
      k.append(
        E('p', {
          className: 'galleryNote',
          textContent: 'Buluta ulaşılamadı, yalnız bu bilgisayardaki tasarımlar görünüyor.',
        }),
      );
    else if (only.length)
      k.append(
        E(
          'p',
          { className: 'galleryNote' },
          `${only.length} tasarım yalnız bu bilgisayarda. `,
          E('button', {
            className: 'small',
            textContent: 'Hepsini hesabıma ekle',
            onclick: async e => {
              e.target.disabled = true;
              let n = 0;
              try {
                for (const t of only) if ((await cloud.send(t.id, true)) === 'gitti') n++;
                status(`${n} tasarım hesabına eklendi`);
              } catch (h) {
                status(`Eklenemedi: ${h.message}`, 1);
              }
              draw();
            },
          }),
        ),
      );
    if (!l.length) {
      k.append(
        E('p', {
          className: 'clearance',
          textContent: storageReady
            ? 'Kayıtlı tasarım yok. Hazır projelerden biriyle başlayabilirsin.'
            : 'Bu tarayıcı kayda izin vermiyor. Tasarımını Örs dosyası olarak indir.',
        }),
      );
      return;
    }
    const itsPlace = t => {
      const b = bg.get(t.id);
      return !b || b.version === -1
        ? ' · yalnız burada'
        : b.account !== signedIn()
          ? ' · başka hesapta'
          : b.time === t.time
            ? ' · hesabında'
            : ' · gönderilecek';
    };
    k.append(
      ...l.map(t => {
        let consent = false;
        const erase = E('button', {
          className: 'iconButton',
          title: 'Sil',
          innerHTML: icon('erase', 16),
          onclick: async () => {
            if (!consent) {
              consent = true;
              erase.textContent = 'Silinsin mi?';
              erase.classList.add('consent');
              setTimeout(() => {
                if (erase.isConnected) {
                  consent = false;
                  erase.innerHTML = icon('erase', 16);
                  erase.classList.remove('consent');
                }
              }, 3500);
              return;
            }
            clearTimeout(time);
            await queue;
            try {
              await cloud.erase(t.id);
            } catch (e) {
              status(`Silinemedi: ${e.message}`, 1);
              return draw();
            }
            if (t.id === touch.id) {
              change({ nodes: [] }, newWho());
              record('');
            }
            draw();
          },
        });
        const duplicateButton = E('button', {
          className: 'iconButton',
          title: 'Kopyasını oluştur',
          innerHTML: icon('copy', 16),
          onclick: async () => {
            if (t.farAway) {
              try {
                await cloud.withoutOpening(t.id);
                t = await storage.read(t.id);
              } catch (e) {
                return status(`Kopyalanamadı: ${e.message}`, 1);
              }
            }
            const id = newWho(),
              name = `${t.name.slice(0, 74)} kopya`;
            await storage.writeIf(
              { id, name, doc: { ...t.doc, name }, mesh: t.mesh, image: t.image, time: Date.now() },
              null,
              signedIn(),
            );
            cloud.after(id);
            draw();
          },
        });
        return E(
          'div',
          { className: 'designCard' + (t.id === touch.id ? ' isCurrent' : '') },
          E(
            'button',
            { className: 'cardImage', ariaLabel: t.name + ' aç', onclick: () => openGallery(t.id) },
            E('img', { src: t.image || './ors.svg', alt: '' }),
          ),
          E('b', { textContent: t.name }),
          E('small', {
            textContent: elapsed(t.time) + (!signedIn() || disconnected ? '' : t.farAway ? ' · bulutta' : itsPlace(t)),
          }),
          E(
            'span',
            { className: 'cardActions' },
            ...(community.isOpen()
              ? [
                  E('button', {
                    className: 'iconButton',
                    title: 'Toplulukla paylaş',
                    ariaLabel: `${t.name}: toplulukla paylaş`,
                    innerHTML: icon('share', 16),
                    onclick: async () => {
                      try {
                        if (t.id === touch.id && (!(await write()) || dirty()))
                          return status('Önce tasarımın son hali kaydedilmeli, kaydedilemedi', 1);
                        if (t.farAway) await cloud.withoutOpening(t.id);
                        const q = await storage.read(t.id);
                        if (!q?.doc.nodes.length) return status('Boş tasarım paylaşılmaz', 1);
                        community.share(q);
                      } catch (e) {
                        status(`Paylaşılamadı: ${e.message}`, 1);
                      }
                    },
                  }),
                ]
              : []),
            duplicateButton,
            erase,
          ),
        );
      }),
    );
  }
  p.querySelectorAll('[data-t]').forEach(b => {
    b.onclick = () => {
      tab = b.dataset.t;
      draw();
    };
  });
  $('#newDesign').onclick = () => fresh();
  addEventListener('pagehide', write);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) write();
  });
  return {
    // Çakışmada açık tasarım yeni kimlikle ayrıldı: bundan sonraki kayıtlar yeni kimliğe gider
    moved(old, fresh, name, base) {
      if (touch.id !== old) return;
      touch.id = fresh;
      touch.base = base;
      preference('last', fresh);
      writeName(name);
    },
    refreshAll() {
      if (p.open) draw();
    },
    now: () => {
      const s = dirty() ? write() : queue;
      return s;
    },
    cloudRecord(id, z, caption) {
      if (touch.id === id && !dirty() && (z == null || z === touch.base)) record(caption);
    },
    // Ctrl+S: beklemeden bu bilgisayara, giriş yapılmışsa hesaba da yazar
    async save() {
      if (!S.doc.nodes.length && !modes.hasData() && !touch.base) return status('Kaydedilecek bir şey yok');
      const once = dirty() ? write() : queue;
      if (!(await once) || dirty())
        return storageReady
          ? undefined
          : status('Bu tarayıcı kayda izin vermiyor. Dışa aktar menüsünden Örs dosyası olarak indir', 1);
      if (!signedIn()) return status('Bu bilgisayara kaydedildi');
      const id = touch.id;
      record('Hesabına kaydediliyor');
      try {
        const s = await cloud.send(id, true);
        if (s === 'gitti' || s === 'sameAs') {
          if (!dirty()) record('Hesabına kaydedildi');
          status('Hesabına kaydedildi');
        } else {
          record('Yalnız burada kayıtlı');
          status(
            s === 'baska'
              ? 'Bu tasarım başka bir hesaba bağlı, yalnız burada kaydedildi'
              : 'Hesabına kaydedilemedi. Bu bilgisayarda kayıtlı',
            1,
          );
        }
      } catch (e) {
        record('Yalnız burada kayıtlı');
        status(`Hesabına kaydedilemedi: ${e.message}. Bu bilgisayarda kayıtlı`, 1);
      }
    },
    store,
    fresh,
    identity: () => touch.id,
    isOpen: () => touch,
    openDesign: openGallery,
    async open(s) {
      closeTemporary();
      tab = s;
      await write();
      await draw();
      if (!p.open) p.showModal();
    },
    async startUp() {
      touch = { id: newWho(), base: null };
      let l = [];
      try {
        l = await storage.all();
      } catch {
        storageReady = false;
      }
      const last = l.find(t => t.id === preference('last'));
      let opened = false;
      if (last)
        try {
          load({ ...last.doc, mesh: last.mesh });
          touch = { id: last.id, base: last.time };
          opened = true;
          record('Kaydedildi');
        } catch (e) {
          console.error(e);
        }
      if (!opened) {
        let old;
        try {
          old = fromStored(JSON.parse(localStorage.getItem('ors-belge')));
        } catch {
          old = null;
        }
        try {
          load(old?.nodes?.length ? old : { nodes: [] });
          if (old?.nodes?.length) {
            ready = true;
            store();
            if ((await write()) && !dirty()) localStorage.removeItem('ors-belge');
          }
        } catch {
          load({ nodes: [] });
        }
      }
      ready = true;
    },
  };
}
