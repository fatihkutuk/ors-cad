import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fromStored, readWord, storeWord, toStored } from '../src/core/file-format.js';
import { KEYS, VALUES } from '../src/core/legacy-names.js';
import { preference } from '../src/core/preferences.js';

const examples = readdirSync('examples').filter(f => f.endsWith('.ors'));

describe('dosya biçimi', () => {
  it.each(examples)('%s okunup yazılınca değişmez', name => {
    const stored = JSON.parse(readFileSync(`examples/${name}`, 'utf8'));
    expect(toStored(fromStored(stored))).toEqual(stored);
  });

  it('her eski adın tek karşılığı var', () => {
    for (const table of [KEYS, VALUES]) expect(new Set(Object.values(table)).size).toBe(Object.keys(table).length);
  });

  it('kullanıcının yazdığı metin, değişken adı ve ağ değişmez', () => {
    const stored = {
      ad: 'kutu',
      deg: [{ ad: 'boy', ifade: 'en*2' }],
      dugum: [{ id: 'a', tur: 'kutu', ad: 'silindir', p: { x: 'boy', y: 10 } }],
      ag: { kutu: { v: [0, 1, 2], u: [0, 1, 2] } },
      montaj: { delik: { kon: [0, 0, 0], don: [0, 0, 0] } },
    };
    const read = fromStored(stored);
    const text = JSON.stringify(read);
    for (const word of ['"silindir"', '"en*2"', '"boy"', '"delik":']) expect(text).toContain(word);
    expect(toStored(read)).toEqual(stored);
  });

  it('bağlantı adı ve iki parçalı hazır parça adı gidip gelir', () => {
    for (const word of ['kasa:pi5', 'dogrula', 'bilinmeyen']) expect(storeWord(readWord(word))).toBe(word);
  });
});

describe('tercihler', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('yazılan değer aynen okunur, liste ve nesne de', () => {
    const kept = new Map();
    vi.stubGlobal('localStorage', { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) });
    preference('recent', JSON.stringify(['kutu', 'kasa:pi5']));
    expect(JSON.parse(preference('recent'))).toHaveLength(2);
    preference('screw', '{"m":"3"}');
    expect(preference('screw')).toBe('{"m":"3"}');
    expect(preference('missing')).toBeNull();
  });

  it('depo kapalıyken hata vermez', () => {
    vi.stubGlobal('localStorage', {
      getItem() {
        throw new Error('blocked');
      },
    });
    expect(preference('theme')).toBeNull();
  });
});

// The account page and the community read these names from the server's answers
it('server answers get the names the program reads', () => {
  const profile = fromStored({
    ad: 'A',
    eposta: 'e',
    kayit: 5,
    adet: 2,
    boyut: 9,
    sinir: 10,
    sifre: true,
    topluluk: true,
  });
  expect(profile).toEqual({
    name: 'A',
    email: 'e',
    registeredAt: 5,
    designCount: 2,
    dimension: 9,
    limit: 10,
    password: true,
    community: true,
  });
  const shared = fromStored({ takma: 'kutu', acilma: 3, durum: 'yayinda', kod: 'x' });
  expect(shared).toEqual({ nickname: 'kutu', openedCount: 3, status: 'published', code: 'x' });
  expect(toStored({ identity: 'i', nickname: 'n', rights: true, content: { doc: {}, mesh: {} } })).toEqual({
    kimlik: 'i',
    takma: 'n',
    hak: true,
    icerik: { belge: {}, ag: {} },
  });
});
