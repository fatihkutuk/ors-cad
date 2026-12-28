#!/usr/bin/env node
// Örs MCP sunucusu: yapay zekâ araçları Örs'ün kendi motoruyla tasarım yapar. Standart giriş/çıkıştan JSON-RPC konuşur, bağımlılığı yoktur.
// 2026-07-28 belirtimi (durumsuz, server/discover) ile önceki belirtimler (initialize) birlikte desteklenir.
import { createInterface } from 'node:readline';
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';
import Module from 'manifold-3d';
import { fromStored } from '../src/core/file-format.js';
import { createKernel } from '../src/kernel/manifold.js';
import { loadFonts } from '../src/io/fonts.js';
import { DIRECTIONS, createWorkbench, searchParts, partInfo, manual, GROUPS } from '../src/core/workbench.js';
import { SOCKET_HEADS, SOCKET_ENDS } from '../src/parts/fasteners.js';
import { setupLive } from './live.mjs';

console.log = console.info = console.error; // standart çıkış yalnız protokole aittir
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  VERSION = JSON.parse(readFileSync(path.join(root, 'package.json'))).version,
  FRESH = '2026-07-28',
  OLD = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const wasm = await Module();
wasm.setup();
await loadFonts(async a => {
  const b = readFileSync(path.join(root, 'public/yazi', `${a}.ttf`));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
});
const T = createWorkbench(createKernel(wasm));
const FORMATS = ['ors', 'stl', '3mf', 'obj', 'step', 'glb'];

let exactKernel;
/** The exact kernel prints notes of its own; standard output belongs to the protocol, so they go to the error stream. */
async function stepFile() {
  const { log } = console;
  console.log = console.error;
  try {
    const { OcctKernel } = await import('occt-wasm');
    const { writeStep } = await import('../src/io/step.js');
    exactKernel ??= await OcctKernel.init();
    return writeStep({ ...T.stepTask(), wasm, occt: exactKernel });
  } finally {
    console.log = log;
  }
}
let live = null,
  watching = null,
  client = {};

const INTRO = `Örs, 3B parça tasarlama programıdır. Bu sunucu tasarımı Örs'ün kendi motoruyla kurar; sonuç programda açılıp düzenlenebilen bir .ors dosyasıdır.
Sıra: 1) start_design. Kullanıcıya canlı izlemek isteyip istemediği sorulur; cevabı sen uydurma. 2) search_parts ile hazır parçalara bak: dişli, vida, kart kutusu, pompa gibi yüzlerce parça hazırdır, elde çizmeden önce ara. 3) Parçaları küçük adımlarla kur. 4) inspect ile uyarıları gör ve düzelt. 5) save, sonra finish_design.
Birim milimetredir. Z yukarıdır, tabla z=0 düzlemidir, tablanın ortası [0,0]'dır. Parçaların çoğu x ve y'de ortalıdır, tabanı z=0'dadır. Kesin yeri her adımın döndürdüğü "box" (en küçük ve en büyük köşe) ile doğrula.
Delik açmak için kesici bir parça koy (cutter: true), combine ile katıdan çıkar. Kesici yüzeyden en az 0,1 mm taşsın.
description alanı izleyen kişiye gösterilir: ne yaptığını değil, neden böyle yaptığını bir iki kısa cümleyle, onun dilinde, öğretir gibi yaz. Ölçünün nedenini söyle (örneğin "M3 vida 3,4 mm delikten rahat geçer").`;
const S = (d, extra = {}) => ({ type: 'string', description: d, ...extra }),
  N = (d, extra = {}) => ({ type: 'number', description: d, ...extra }),
  THREE_NUMBERS = d => ({
    type: 'array',
    items: { type: ['number', 'string'] },
    minItems: 3,
    maxItems: 3,
    description: d,
  }),
  TWO = d => ({ type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 3, description: d }),
  L = (items, d) => ({ type: 'array', items, description: d }),
  B = d => ({ type: 'boolean', description: d });
const DESCRIPTION = S('İzleyene gösterilecek kısa açıklama: bu adım neden var, ölçüsü neden böyle. En çok iki cümle.', {
    maxLength: 400,
  }),
  schema = (o, need = []) => ({ type: 'object', properties: o, required: need, additionalProperties: false });
const SHARED = {
  name: S('Parçanın adı. Sonraki adımlarda bununla çağrılır'),
  position: THREE_NUMBERS('[x, y, z] mm. Verilmezse tablada boş yere konur'),
  rotation: THREE_NUMBERS('[x, y, z] derece'),
  cutter: B('Katı değil kesici olsun: combine ile delik açar'),
  color: S('#rrggbb'),
};
const SHAPE = {
  type: 'object',
  required: ['type'],
  additionalProperties: false,
  properties: {
    type: {
      type: 'string',
      enum: ['rectangle', 'circle', 'line', 'regular', 'slot'],
      description: 'regular: düzgün çokgen, slot: iki ucu yuvarlak kanal',
    },
    centre: TWO('rectangle, circle, regular: merkez'),
    width: N('rectangle: x boyu'),
    height: N('rectangle: y boyu'),
    corner_radius: N('rectangle: köşe yarıçapı'),
    diameter: N('circle çapı, regular (köşelerden geçen daire), slot genişliği'),
    sides: { type: 'integer', description: 'regular: kenar sayısı' },
    angle: N('regular: derece'),
    start: TWO('slot: başı'),
    end: TWO('slot: sonu'),
    points: L(TWO('[x, y] ya da [x, y, k]: k, sonraki noktaya giden yayın tan(açı/4) değeri'), 'line: noktalar'),
    open: B('line kapanmasın: boru ya da süpürme yolu'),
    hole: B('Bu şekil katıdan boşluk açar'),
  },
};
const TOOL = [
  [
    'start_design',
    'Yeni tasarım',
    'Yeni bir tasarım başlatır. watching verilmezse kullanıcıya canlı izlemek isteyip istemediği sorulur. Bu alanı yalnız kullanıcı bunu kendisi söylediyse doldur.',
    schema(
      {
        name: S('Tasarımın adı'),
        watching: S('live: Örs penceresi açılır, her adım açıklanarak çizilir. direct: pencere açılmadan çizilir', {
          enum: ['live', 'direct'],
        }),
        plate: {
          type: 'array',
          items: { type: 'number' },
          minItems: 3,
          maxItems: 3,
          description: 'Yazıcı tablası [en, boy, yükseklik] mm. Varsayılan 220×220×250',
        },
        file: S('Var olan bir .ors dosyasından devam etmek için tam yolu'),
      },
      ['name'],
    ),
  ],
  [
    'search_parts',
    'Hazır parça ara',
    `Hazır parça kitaplığında arar, ölçü alanlarını verir. Gruplar: ${GROUPS.join(', ')}`,
    schema({
      query: S('Türkçe kelime: "dişli", "raspberry kutu", "rulman yuvası"'),
      group: S('Yalnız bu grup', { enum: GROUPS }),
    }),
    1,
  ],
  [
    'add_part',
    'Parça ekle',
    'Kitaplıktan bir parça ekler. type ve sizes adları search_parts sonucundan gelir. tur "set:" ile başlıyorsa hazır takımdır: baskı parçaları, vida ve motorlarıyla bütün takım tablaya dizilir, ardından montajla ile birleşir.',
    schema(
      {
        type: S('Parça türü, örneğin box, cylinder, gear'),
        sizes: {
          type: 'object',
          description: 'Alan adı → değer. Sayı ya da "genislik/2" gibi ifade',
          additionalProperties: true,
        },
        ...SHARED,
        description: DESCRIPTION,
      },
      ['type', 'description'],
    ),
  ],
  [
    'add_sketch',
    'Eskizden katı',
    'Düzlemde çizilen şekilden katı yapar. extrude: düz yükseltir. revolve: x yarıçap, y yükseklik olacak şekilde dikey eksende döndürür. pipe: açık çizgi boyunca yuvarlak çubuk ya da boru. loft: ilk şekil altta, sonrakiler üstte olacak biçimde birleştirir. sweep: kapalı kesiti açık çizgi boyunca yürütür.',
    schema(
      {
        shapes: L(SHAPE, 'Şekiller, mm'),
        method: S('Varsayılan extrude', { enum: ['extrude', 'revolve', 'pipe', 'loft', 'sweep'] }),
        height: { type: ['number', 'string'], description: 'extrude, loft' },
        twist: N('extrude: toplam burulma, derece'),
        top_scale: N('extrude: üst kesitin oranı, 1 düz'),
        angle: N('revolve: derece'),
        diameter: N('pipe: dış çap'),
        inner_diameter: N('pipe: iç çap'),
        rise: N('sweep: yol boyunca yükselme, mm'),
        ...SHARED,
        description: DESCRIPTION,
      },
      ['shapes', 'description'],
    ),
  ],
  [
    'modify',
    'Parçayı değiştir',
    'Var olan parçanın ölçüsünü, yerini, dönüşünü, adını ya da rengini değiştirir. Birleşik parçanın içindekiler de adıyla değişir. Aynı ölçüde başka parça varsa sonuçta "similar" listesi gelir: kullanıcıya onları da değiştirmek isteyip istemediğini sor.',
    schema(
      {
        part: S('Adı ya da kimliği'),
        sizes: { type: 'object', additionalProperties: true, description: 'Yalnız değişenler' },
        shapes: L(SHAPE, 'Eskizin yeni şekilleri'),
        ...SHARED,
        name: S('Yeni adı'),
        move: THREE_NUMBERS('Şimdiki yerinden kaydırma [x, y, z] mm'),
        hidden: B('Görünmesin ve çıktıya girmesin'),
        description: DESCRIPTION,
      },
      ['part', 'description'],
    ),
  ],
  [
    'combine',
    'Birleştir, delik aç, kesiştir',
    'Parçaları tek katı yapar. cutters verilirse onları katılardan çıkarır (delik açar). intersection: yalnız ortak bölge kalır.',
    schema(
      {
        parts: L(S('Ad'), 'Katı parçalar'),
        cutters: L(S('Ad'), 'Çıkarılacak parçalar'),
        intersection: B('Yalnız ortak bölge kalsın'),
        name: S('Sonucun adı'),
        description: DESCRIPTION,
      },
      ['parts', 'description'],
    ),
  ],
  [
    'edit_edges_faces',
    'Kenar ve yüz işlemi',
    'fillet ve chamfer kenarlara; shell (içini boşaltma), pull (yüzü uzat ya da eksi değerle kısalt) ve taper (eğim) yüzlere uygulanır. Kenarları birleştirmeden sonra işle.',
    schema(
      {
        part: S('Ad'),
        type: S('İşlem', { enum: ['fillet', 'chamfer', 'shell', 'pull', 'taper'] }),
        size: {
          type: ['number', 'string'],
          description: 'Yarıçap, pah, et kalınlığı, uzaklık (mm) ya da açı (derece)',
        },
        edges: {
          description:
            'all, top, bottom, vertical, top_outer (yalnız dış kenarlar), bottom_outer ya da kenarların yakınındaki [x, y, z] noktaları',
          anyOf: [
            { type: 'string', enum: ['all', 'top', 'bottom', 'vertical', 'top_outer', 'bottom_outer'] },
            L(THREE_NUMBERS('[x, y, z]')),
          ],
        },
        faces: L(
          {
            anyOf: [
              { type: 'string', enum: ['top', 'bottom', 'front', 'rear', 'left', 'right'] },
              {
                type: 'object',
                properties: {
                  point: THREE_NUMBERS('Yüzün üstünde bir nokta'),
                  direction: THREE_NUMBERS('Yüzün baktığı yön'),
                },
                required: ['point', 'direction'],
              },
            ],
          },
          'shell için: açık kalacak yüzler, varsayılan top',
        ),
        description: DESCRIPTION,
      },
      ['part', 'type', 'size', 'description'],
    ),
  ],
  [
    'place_screws',
    'Akıllı vida',
    'Gösterilen yerlere vida koyar: üst üste duran parçaları ölçer, delikleri ve somun yuvasını açar, doğru boyu seçer. Vida ve somun satın alınır, baskı dosyasına girmez. Vidalanacak parçalar yerinde ve birbirine değiyor olmalı.',
    schema(
      {
        places: L(TWO('[x, y] ya da [x, y, z]'), 'Vida merkezleri'),
        direction: S('Vidanın gireceği yön, varsayılan bottom', {
          enum: ['bottom', 'top', 'front', 'rear', 'left', 'right'],
        }),
        diameter: S('M2 ile M16 arası, varsayılan M3'),
        head: S(
          Object.entries(SOCKET_HEADS)
            .map(q => q.join(': '))
            .join('. '),
          { enum: Object.keys(SOCKET_HEADS) },
        ),
        end: S(
          Object.entries(SOCKET_ENDS)
            .map(q => q.join(': '))
            .join('. '),
          { enum: Object.keys(SOCKET_ENDS) },
        ),
        description: DESCRIPTION,
      },
      ['places', 'description'],
    ),
  ],
  [
    'duplicate',
    'Çoğalt, diz',
    'Parçaları sıra halinde (spacing) ya da daire üstünde (centre, angle) çoğaltır. count aslını da sayar.',
    schema(
      {
        parts: L(S('Ad')),
        count: { type: 'integer', minimum: 2, maximum: 200 },
        spacing: THREE_NUMBERS('Sıra: her kopyanın kayması'),
        centre: TWO('Daire: dönme merkezi, varsayılan [0, 0]'),
        angle: N('Daire: toplam açı, varsayılan 360'),
        description: DESCRIPTION,
      },
      ['parts', 'count', 'description'],
    ),
  ],
  [
    'variable',
    'Ölçü değişkeni',
    'Adlı ölçü tanımlar ya da değiştirir. Sonra ölçü yerine adı ya da "genislik/2 + 3" gibi ifade yazılır.',
    schema({ name: S('Boşluksuz ad'), value: { type: ['number', 'string'] }, description: DESCRIPTION }, [
      'name',
      'value',
      'description',
    ]),
  ],
  [
    'assemble',
    'Parçaları yerine oturt',
    'Tablada ayrı duran parçaları kendiliğinden birleştirir: mili deliğe, vida deliklerini karşı karşıya getirir, iç içe girmeyen yere oturtur. Yeri bulunamayan parçayı uyarıda söyler. lay_out: parçaları baskı için eski yerlerine döndürür. Motor, rulman ve pompa parçaları search_parts ile bulunur.',
    schema(
      {
        parts: L(S('Ad'), 'Verilmezse hepsi'),
        lay_out: B('Montajı boz, parçaları tablaya geri diz'),
        description: DESCRIPTION,
      },
      ['description'],
    ),
  ],
  [
    'motion',
    'Mekanizmayı çalıştır',
    'Birbirine değen dişli, kasnak ve milleri bulur, dişleri oturtur, devirleri hesaplar. Canlı izlemede döndürür. Dişlileri gear_mate ile ekle, araları kendiliğinden doğru olur.',
    schema(
      {
        motor: S('Döndüren parçanın adı'),
        speed: N('devir/dk, 1 ile 120 arası', { minimum: 1, maximum: 120 }),
        description: DESCRIPTION,
      },
      ['motor', 'description'],
    ),
  ],
  [
    'gear_mate',
    'Eş dişli ekle',
    'Var olan bir dişliye tam uyan eşini ekler: modül, helis ve diş boşluğunu ondan alır, eksen aralığını hesaplar, dişlerini oturtur. Elle ölçü hesaplama, bunu kullan. Konik, sonsuz vida, kremayer, iç dişli, taç, sektör, cırcır, Cenevre ve sikloid takımında da çalışır.',
    schema(
      {
        gear: S('Eşi eklenecek dişlinin adı'),
        kind: S(
          'Eşin türü. Düz dişlide spur, ring (iç dişli), rack (kremayer), crown (dik milli taç) ya da sector. Verilmezse en olağanı',
          { enum: ['spur', 'ring', 'rack', 'crown', 'sector', 'bevel', 'worm', 'wormWheel', 'set'] },
        ),
        ratio: N('Eşin dişi / bu dişlinin dişi. 3: eş üç kat yavaş döner'),
        teeth: { type: 'integer', description: 'ratio yerine eşin diş sayısı' },
        angle: N('Eşin duracağı yön, derece. Verilmezse boş yer bulunur'),
        along: N('Kremayerde ortadan uzaklık, mm'),
        rack_teeth: { type: 'integer', description: 'Kremayerin diş sayısı' },
        bore: N('Mil deliği, mm'),
        name: S('Eşin adı'),
        description: DESCRIPTION,
      },
      ['gear', 'description'],
    ),
  ],
  [
    'gear_train',
    'Dişli dizisi kur',
    'İstenen orana en yakın bir, iki ya da üç kademeli dişli dizisini ya da sonsuz vidayı hesaplayıp milleriyle kurar. Sonuçtaki choices öteki çözümlerdir: başkası için undo_step, sonra choice ver.',
    schema(
      {
        ratio: N('Giriş devri / çıkış devri. 12: çıkış 12 kat yavaş'),
        input_rpm: N('ratio yerine: giriş devri'),
        output_rpm: N('ratio yerine: çıkış devri'),
        distance: N('Giriş ve çıkış mili arasındaki uzaklık, mm. Verilmezse serbest'),
        stages: { type: 'integer', minimum: 1, maximum: 3, description: 'En çok kademe' },
        max_teeth: { type: 'integer', description: 'En büyük dişlinin diş sayısı, varsayılan 60' },
        module: N('Varsayılan 1.5'),
        height: N('Dişli kalınlığı, varsayılan 8 mm'),
        bore: N('Mil çapı, varsayılan 5 mm'),
        worm: B('false: sonsuz vida önerilmesin'),
        choice: { type: 'integer', minimum: 1, description: 'Kaçıncı çözüm, varsayılan 1' },
        description: DESCRIPTION,
      },
      ['description'],
    ),
  ],
  [
    'gear_check',
    'İki dişli uyuyor mu',
    'İki dişlinin birlikte çalışıp çalışmadığını, oranını, eksen aralığını, kavrama oranını ve diş boşluğunu verir. Çalışmıyorsa nedenini söyler. Tasarımı değiştirmez.',
    schema({ first: S('Ad'), second: S('Ad') }, ['first', 'second']),
    1,
  ],
  [
    'gear_fit',
    'Dişliyi yerine oturt',
    'İkinci dişlinin modülünü, helisini ve yerini birinciye uydurur, dişlerini oturtur.',
    schema({ first: S('Yerinde kalan dişli'), second: S('Değişecek dişli'), description: DESCRIPTION }, [
      'first',
      'second',
      'description',
    ]),
  ],
  [
    'delete_parts',
    'Parça sil',
    'Parçaları tasarımdan çıkarır.',
    schema({ parts: L(S('Ad')), description: DESCRIPTION }, ['parts', 'description']),
  ],
  ['undo_step', 'Geri al', 'Son adımı geri alır.', schema({ description: DESCRIPTION }, ['description'])],
  [
    'inspect',
    'Tasarımı incele',
    'Parça vermezsen bütün parçaları ve uyarıları (iç içe geçen, havada duran, desteksiz basılmayan) verir. Parça verirsen ölçülerini ve kenarlarını verir.',
    schema({ part: S('Ad') }),
    1,
  ],
  [
    'image',
    'Ekran görüntüsü',
    'Canlı izlemede tasarımın o anki resmini verir. Canlı izleme yoksa çalışmaz.',
    schema({}),
    1,
  ],
  [
    'save',
    'Dosyaya kaydet',
    '.ors programda düzenlenir. .stl, .3mf ve .obj basılır. .step başka CAD programına gerçek yüzeylerle gider (vidalar da girer, hazırlanması biraz sürer). .glb oyun motoru ve Blender içindir. Yol verilmezse Belgeler/Örs klasörüne yazar.',
    schema(
      {
        format: S('Dosya türü', { enum: FORMATS }),
        path: S('Tam dosya yolu'),
        overwrite: B('Aynı adlı dosya varsa üstüne yaz. Yalnız kullanıcı isterse'),
      },
      ['format'],
    ),
  ],
  [
    'finish_design',
    'Bitir',
    'Tasarımı bitirir. Canlı izlemede kullanıcı tasarımı düzenlemeye başlayabilir. Son uyarıları döndürür.',
    schema({ description: S('Kapanış cümlesi: ne çıktı, nasıl kullanılır', { maxLength: 400 }) }),
    0,
  ],
].map(([name, title, description, inputSchema, read]) => ({
  name,
  title,
  description,
  inputSchema,
  annotations: { title, readOnlyHint: !!read, destructiveHint: false, idempotentHint: !!read, openWorldHint: false },
}));

const ACTIONS = {
    add_part: 'add_part',
    add_sketch: 'add_sketch',
    modify: 'modify',
    combine: 'combine',
    edit_edges_faces: 'processFeature',
    place_screws: 'screw',
    duplicate: 'duplicate',
    variable: 'variable',
    assemble: 'assemble',
    motion: 'motion',
    gear_mate: 'gear_mate',
    gear_train: 'gear_train',
    gear_fit: 'gear_fit',
    delete_parts: 'delete_parts',
    undo_step: 'undo_step',
  },
  NAME = {
    fillet: 'Kenarları yuvarla',
    chamfer: 'Kenarlara pah kır',
    shell: 'İçini boşalt',
    pull: 'Yüzü çek',
    taper: 'Yüze eğim ver',
  };
const heading = (a, g, r) => {
  const name = r.ids?.length ? T.doc.nodes.find(d => d.id === r.ids[0])?.name : '';
  const inner = a === 'modify' ? T.lookup(g.name || g.part, true).name : '';
  return {
    add_part: `${name} ekle`,
    add_sketch: `${name}: eskizden katı`,
    modify: `${inner}: ${g.sizes || g.shapes ? 'ölçüyü değiştir' : g.position || g.move || g.rotation ? 'yerini değiştir' : 'değiştir'}`,
    combine: g.intersection ? `${name}: ortak bölge` : g.cutters?.length ? `${name}: delik aç` : `${name}: birleştir`,
    edit_edges_faces: `${name}: ${NAME[g.type]?.toLocaleLowerCase('tr')}`,
    place_screws: `${g.places?.length} akıllı vida`,
    duplicate: `${g.parts?.join(', ')}: ${g.count} adet`,
    variable: `${g.name} = ${g.value}`,
    assemble: g.lay_out ? 'Baskıya diz' : 'Parçaları yerine oturt',
    motion: 'Mekanizmayı çalıştır',
    gear_mate: `${name} ekle`,
    gear_train: `Dişli dizisi: ${r.gears?.built}`,
    gear_fit: `${name}: yerine oturt`,
    delete_parts: `${g.parts?.join(', ')} silindi`,
    undo_step: 'Son adımı geri al',
  }[a];
};
const QUESTION = 'Tasarımı çizilirken canlı izlemek ister misin?',
  OPTIONS = {
    type: 'object',
    properties: {
      watching: {
        type: 'string',
        title: 'İzleme',
        oneOf: [
          { const: 'live', title: 'Canlı izle: Örs açılır, her adım açıklanarak çizilir' },
          { const: 'direct', title: 'Doğrudan çiz: yalnız sonucu göster' },
        ],
        default: 'live',
      },
    },
    required: ['watching'],
  };
const caption = (v, fail) => ({
    content: [{ type: 'text', text: typeof v === 'string' ? v : JSON.stringify(v) }],
    ...(fail ? { isError: true } : {}),
  }),
  home = y => path.resolve(y.replace(/^~(?=[\\/]|$)/, os.homedir()));

async function begin(g, ask) {
  let trace = g.watching;
  if (!['live', 'direct'].includes(trace)) {
    const c = await ask();
    if (c?.waitFor) return c.waitFor;
    if (!c)
      return caption(
        `Tasarım henüz başlamadı. Önce kullanıcıya şunu sor ve cevabını bekle: "${QUESTION} Canlı izlersen Örs tarayıcıda açılır ve her adım açıklanarak çizilir. İstersen pencere açılmadan doğrudan çizerim." Cevaba göre start_design aracını watching: "live" ya da "direct" ile yeniden çağır.`,
      );
    trace = c;
  }
  if (g.file) {
    const y = home(g.file);
    if (!/\.ors$/i.test(y)) throw new Error('file .ors olmalı');
    if (statSync(y).size > 80e6) throw new Error('Dosya 80 MB sınırını aşıyor');
    T.load(fromStored(JSON.parse(readFileSync(y, 'utf8'))));
  } else T.fresh(g.name);
  if (g.plate)
    T.plate(
      g.plate.map(v => {
        if (!(v > 20 && v < 2000)) throw new Error('plate ölçüsü 20 ile 2000 mm arasında olmalı');
        return v;
      }),
    );
  watching = trace;
  let not = '';
  if (trace === 'live') {
    live ??= await setupLive(path.join(root, 'dist'));
    const j = fromStored(JSON.parse(T.output('ors')));
    const { mesh, version, ...doc } = j;
    not = (await live.begin(T.doc.name, doc, mesh))
      ? 'Örs penceresi açıldı, kullanıcı izliyor.'
      : `Pencere kendiliğinden açılmadı. Kullanıcıya bu adresi ver: ${live.address}`;
  }
  return caption({
    status: 'started',
    watching: trace,
    ...(not ? { not } : {}),
    ...(g.file ? T.inspect() : {}),
    next: 'search_parts ile hazır parçalara bak, sonra küçük adımlarla kur',
  });
}
/** Kullanıcı bittikten sonra ya da araya girip tasarımı değiştirdiyse onun hali geçerlidir */
async function takeFromUser() {
  if (watching !== 'live') return '';
  if (live.atUser)
    throw new Error(
      'Kullanıcı tasarımı şu an kendi düzenliyor. "Yapay zekâya geri ver" düğmesine basınca devam edebilirsin. Beklediğini ona söyle.',
    );
  const g = live.receiveIncoming() || (await live.lastState()),
    trace = ({ name, nodes, vars }) => JSON.stringify({ name, nodes, vars });
  if (live.atUser) return takeFromUser();
  if (!g?.doc || trace(g.doc) === trace(T.doc)) return '';
  T.load({ ...g.doc, mesh: g.mesh });
  return (
    'Kullanıcı tasarımı elle değiştirdi, onun halinden devam ediyorsun. Şimdiki parçalar: ' +
    T.doc.nodes.map(d => d.name).join(', ')
  );
}
async function runIt(name, g, ask) {
  if (name === 'start_design') return begin(g, ask);
  if (name === 'search_parts') {
    const l = searchParts(g.query, g.group);
    return caption(
      l.length
        ? {
            found: l.length,
            parts: l.slice(0, 12).map(partInfo),
            ...(l.length > 12 ? { others: l.slice(12, 80).join(', ') } : {}),
          }
        : `"${g.query}" için hazır parça yok. Başka kelime dene ya da add_sketch ile çiz.`,
    );
  }
  if (!watching) throw new Error('Önce start_design çağır');
  if (ACTIONS[name]) {
    const not = await takeFromUser(),
      r = name === 'undo_step' ? T.undo() : T.is(ACTIONS[name], g);
    let cn;
    if (watching === 'live') {
      const h = manual(ACTIONS[name], g);
      cn = await live.step({
        heading: heading(name, g, r),
        description: String(g.description || ''),
        manual: h.caption,
        helper: h.helper,
        is: ACTIONS[name],
        type: g.type,
        direction: name === 'place_screws' ? DIRECTIONS[g.direction || 'bottom'].map(v => -v) : undefined,
        ids: r.ids || [],
        doc: T.doc,
        mesh: fromStored(JSON.parse(T.output('ors'))).mesh,
      });
    }
    const l = (r.ids || [])
      .slice(0, 12)
      .map(i => T.doc.nodes.find(d => d.id === i))
      .filter(Boolean)
      .map(T.summary);
    return caption({
      ok: true,
      parts: l,
      ...(r.warning?.length ? { warning: r.warning } : {}),
      ...(r.screws ? { screws: r.screws } : {}),
      ...(r.speeds ? { speeds: r.speeds } : {}),
      ...(r.gears ? { gears: r.gears } : {}),
      ...(r.similar?.length ? { similar: r.similar } : {}),
      ...(cn === 'closed'
        ? { live: 'Pencere kapalı, çizim sürüyor. Adres: ' + live.address }
        : cn === 'behind'
          ? { live: 'İzleyen duraklattı ya da geride, adımlar sırada bekliyor' }
          : {}),
      ...(not ? { not } : {}),
    });
  }
  if (name === 'gear_check') {
    const not = await takeFromUser();
    return caption({ ...T.gearCheck(g.first, g.second), ...(not ? { not } : {}) });
  }
  if (name === 'inspect') {
    const not = await takeFromUser();
    return caption({ ...T.inspect(g.part), ...(not ? { not } : {}) });
  }
  if (name === 'image') {
    const p = watching === 'live' && (await live.image());
    if (!p) throw new Error('Resim yalnız canlı izleme penceresi açıkken alınır. inspect ile ölçülere bak');
    return { content: [{ type: 'image', data: p, mimeType: 'image/png' }] };
  }
  if (name === 'save') {
    const not = await takeFromUser(),
      b = g.format;
    if (!FORMATS.includes(b)) throw new Error(`format: ${FORMATS.join(', ')}`);
    const clean =
      T.doc.name
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
        .replace(/[. ]+$/, '')
        .trim() || 'tasarim';
    let y = g.path ? home(g.path) : path.join(os.homedir(), 'Documents', 'Örs', `${clean}.${b}`);
    if (path.extname(y).toLowerCase() !== `.${b}`) y += `.${b}`;
    if (!g.path) mkdirSync(path.dirname(y), { recursive: true });
    else if (!existsSync(path.dirname(y))) throw new Error(`Klasör yok: ${path.dirname(y)}`);
    if (existsSync(y) && !g.overwrite) {
      if (g.path) throw new Error(`${y} zaten var. Üstüne yazmak için kullanıcıya sor`);
      let n = 2;
      const t = y.slice(0, -b.length - 1);
      while (existsSync(`${t} ${n}.${b}`)) n++;
      y = `${t} ${n}.${b}`;
    }
    const step = b === 'step' ? await stepFile() : null;
    if (step && !step.text) throw new Error('Parçalar STEP için fazla ayrıntılı. STL kullan');
    const v = step ? step.text : T.output(b);
    const flat = step?.parts.filter(part => part.state === 'approximate').map(part => part.name) ?? [];
    const left = step?.parts.filter(part => part.state === 'skipped').map(part => part.name) ?? [];
    try {
      writeFileSync(y, typeof v === 'string' ? v : Buffer.from(v.buffer ?? v, v.byteOffset ?? 0, v.byteLength), {
        flag: g.overwrite ? 'w' : 'wx',
      });
    } catch (e) {
      throw e.code === 'EEXIST' ? new Error(`${y} zaten var. Üstüne yazmak için kullanıcıya sor`) : e;
    }
    return caption({
      saved: y,
      size_kb: Math.ceil(statSync(y).size / 1024),
      warnings: T.check(),
      ...(flat.length ? { made_of_flat_faces: flat } : {}),
      ...(left.length ? { too_detailed_left_out: left } : {}),
      ...(not ? { not } : {}),
    });
  }
  if (name === 'finish_design') {
    await takeFromUser();
    if (watching === 'live') {
      if (g.description && !live.atUser)
        await live.step({
          heading: 'Tasarım bitti',
          description: g.description,
          manual: '',
          is: 'finished',
          ids: [],
          doc: T.doc,
        });
      await live.finish();
    }
    return caption({ finished: true, part_count: T.doc.nodes.length, warnings: T.check() });
  }
  throw new Error(`Bilinmeyen araç: ${name}`);
}

// --- protokol
const write = o => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...o }) + '\n'),
  pending = new Map();
let requestId = 0,
  order = Promise.resolve();
const askServer = (method, params, ms) =>
  new Promise((r, h) => {
    const id = `ors-${++requestId}`,
      z = setTimeout(() => {
        pending.delete(id);
        r(null);
      }, ms);
    pending.set(id, {
      r: v => {
        clearTimeout(z);
        r(v);
      },
      h: e => {
        clearTimeout(z);
        h(e);
      },
    });
    write({ id, method, params });
  });
const formVar = e => !!e && (!!e.form || !Object.keys(e).length); // yalnız adresle soru soran istemciye form gönderilmez
const answer = r =>
  r?.action === 'accept'
    ? ['live', 'direct'].includes(r.content?.watching)
      ? r.content.watching
      : null
    : r?.action === 'decline'
      ? 'direct'
      : null;
async function processFeature(m) {
  const p = m.params || {},
    meta = p._meta || {},
    version = meta['io.modelcontextprotocol/protocolVersion'],
    isNew = version !== undefined,
    info = { name: 'ors-cad', title: 'Örs CAD', version: VERSION },
    last = (r, extra = {}) =>
      write({
        id: m.id,
        result: isNew
          ? { resultType: 'complete', ...r, ...extra, _meta: { 'io.modelcontextprotocol/serverInfo': info } }
          : r,
      }),
    fail = (code, message, data) => write({ id: m.id, error: { code, message, ...(data ? { data } : {}) } }),
    permanent = { ttlMs: 3600000, cacheScope: 'public' };
  if (isNew && version !== FRESH && !OLD.includes(version))
    return fail(-32022, 'Unsupported protocol version', { supported: [FRESH, ...OLD], requested: version });
  if (m.method === 'initialize') {
    client = p.capabilities || {};
    return write({
      id: m.id,
      result: {
        protocolVersion: OLD.includes(p.protocolVersion) ? p.protocolVersion : OLD[0],
        capabilities: { tools: {} },
        serverInfo: info,
        instructions: INTRO,
      },
    });
  }
  if (m.method === 'server/discover')
    return last({ supportedVersions: [FRESH, ...OLD], capabilities: { tools: {} }, instructions: INTRO }, permanent);
  if (m.method === 'ping') return last({});
  if (m.method === 'tools/list') return last({ tools: TOOL }, permanent);
  if (m.method !== 'tools/call') return fail(-32601, `Method not found: ${m.method}`);
  if (!TOOL.some(a => a.name === p.name)) return fail(-32602, `Unknown tool: ${p.name}`);
  const ask = async () => {
    // yeni belirtimde soru cevapla döner ve istek yinelenir, eskisinde sunucu istemciye sorar; ikisi de yoksa yapay zekâ sorar
    if (isNew) {
      const c = p.inputResponses?.watching;
      if (c) return answer(c);
      return formVar(meta['io.modelcontextprotocol/clientCapabilities']?.elicitation)
        ? {
            waitFor: {
              resultType: 'input_required',
              inputRequests: {
                watching: {
                  method: 'elicitation/create',
                  params: { mode: 'form', message: QUESTION, requestedSchema: OPTIONS },
                },
              },
            },
          }
        : null;
    }
    if (!formVar(client.elicitation)) return null;
    const e = OPTIONS.properties.watching;
    try {
      return answer(
        await askServer(
          'elicitation/create',
          {
            message: QUESTION,
            requestedSchema: {
              ...OPTIONS,
              properties: {
                watching: {
                  type: 'string',
                  title: e.title,
                  enum: e.oneOf.map(q => q.const),
                  enumNames: e.oneOf.map(q => q.title),
                  default: 'live',
                },
              },
            },
          },
          50000,
        ),
      );
    } catch {
      return null;
    }
  };
  let r;
  try {
    r = await runIt(p.name, p.arguments || {}, ask);
  } catch (e) {
    r = caption(typeof e === 'number' ? 'Geometri çekirdeği hatası' : e.message, true);
  }
  if (r.resultType) return write({ id: m.id, result: { ...r, _meta: { 'io.modelcontextprotocol/serverInfo': info } } });
  last(r);
}
createInterface({ input: process.stdin })
  .on('line', s => {
    if (!s.trim()) return;
    let m;
    try {
      m = JSON.parse(s);
    } catch {
      return write({ id: null, error: { code: -32700, message: 'Parse error' } });
    }
    if (!m || typeof m !== 'object') return write({ id: null, error: { code: -32600, message: 'Invalid Request' } });
    if (!m.method) {
      const b = pending.get(m.id);
      if (b) {
        pending.delete(m.id);
        m.error ? b.h(new Error(m.error.message)) : b.r(m.result);
      }
      return;
    }
    if (m.id === undefined) return; // bildirimler
    if (m.method === 'tools/call')
      order = order
        .then(() => processFeature(m))
        .catch(e => write({ id: m.id, error: { code: -32603, message: String(e?.message || e) } }));
    else processFeature(m).catch(e => write({ id: m.id, error: { code: -32603, message: String(e?.message || e) } }));
  })
  .on('close', () =>
    order.finally(() => {
      live?.close();
      process.exit(0);
    }),
  );
