# Katkı rehberi

Örs CAD açık kaynaktır (MIT). Hata bildirimi, yeni parça, düzeltme ve belge katkısı beklenir.

## Başlarken

Node.js 22 ya da üstü gerekir.

```sh
npm install
npm run dev        # programı açar
npm test           # bütün testler
npm run format     # kodu biçimlendirir
```

| Komut | Ne zaman |
|---|---|
| `npm run thumbnails` | Yeni parça ekleyince palet resimlerini üretir. Chrome ister; yeri `CHROME` değişkeniyle verilir |
| `npm run layout` | Bir takımın parçası ya da ölçüsü değişince tablaya diziliş yerlerini yeniden hesaplar |
| `npm run setcheck` | Takımların bir turda çarpışmadığını denetler |
| `npm run examples` | `examples/` klasörünü yeniden üretir |
| `npm run site` | Tanıtım sitesini açar |
| `npm run build` | Programı ve siteyi derler. MCP sunucusu `dist/` klasörünü kullanır |
| `npm run desktop` | Electron ile açar |

Tek test için: `npx vitest run --dir test gears`

## Yazım kuralları

- **Kod İngilizce, arayüz Türkçe.** Dosya, işlev, değişken, nesne anahtarı, CSS sınıfı ve parça kimliği İngilizcedir. Kullanıcının gördüğü her metin Türkçe, kısa ve sadedir. Eski Türkçe açıklama satırları vardır; dokunduğun yerdekini çevirebilirsin.
- Biçimi Prettier belirler (120 sütun, tek tırnak). Göndermeden önce `npm run format:check`.
- Açıklama satırı neyin yapıldığını değil, neden yapıldığını söyler.
- Geometri ve hesap kodu DOM kullanmaz; böylece testte ve MCP sunucusunda da çalışır.
- `sunucu/` içindeki PHP kodu ve veritabanı sütunları henüz Türkçedir. Sütunlar gerçek kullanıcı verisi taşır, adları değiştirilmez.

## Klasörler

| Klasör | Görevi |
|---|---|
| `src/app/` | Açılış, belge durumu, geri alma, komutlar, ekranların bağlanması |
| `src/core/` | `workbench.js`: arayüzsüz komutlar (arayüz testi, MCP). `document.js`, `tree.js`, `expressions.js`: belge, dönüşüm, formül. `file-format.js`: dosya sınırı |
| `src/kernel/` | Model ağacını Manifold katısına çevirir ve önbellekler; kenar ve yüz bulma; katı işlemleri |
| `src/parts/` | Hazır parçalar. `mechanisms-*.js`: hazır takımlar |
| `src/gears/` | Dişli biçimi, eşleşme denetimi, dişli dizisi |
| `src/motion/`, `src/assembly/`, `src/fasteners/`, `src/measurement/` | Hareket, montaj, akıllı vida, ölçme. Her birinde hesap ile panel ayrı dosyadadır |
| `src/sketch/` | Eskiz: `model`, `constraints`, `trim`, `offset` hesap; `editor`, `render`, `panel` ekran |
| `src/modes/` | `cad/`: tasarım ekranının panelleri. `drone/`: drone ekranı |
| `mcp/` | Yapay zekâ araçlarının bağlandığı sunucu |

## Yeni parça ekleme

Parça, `src/parts/` içindeki uygun dosyada bir tanımdır:

```js
spacer: {
  name: 'Ara halkası',
  group: 'Bağlantı',
  search: 'burç mesafe spacer',
  len: [0, 0, 'z'],
  fields: { d: f('Dış çap', 12), hole: f('Delik', 5.4), z: f('Yükseklik', 6) },
  make: (k, p) => subtract(k, cylinderAt(k, p.d / 2, p.z), cylinderAt(k, p.hole / 2, p.z + 2, 0, 0, -1)),
},
```

- `len`, tutamaçla sürüklenen eksenin hangi alanı değiştirdiğini söyler.
- Uymayan ölçüde parça bozuk katı üretmez, anlaşılır bir Türkçe hata verir.
- Ara nesneler `k.trash(...)` ile bırakılır. Manifold belleği kendiliğinden boşalmaz; `helpers.js` işlevleri bunu yapar.
- 2B konturlar saat yönünün tersine olmalıdır. `polygonSection` bunu düzeltir.
- Parça desteksiz basılabilmelidir. `test/overhangs.test.js` bunu sınar; istisna listesi kolaylık olsun diye büyütülmez.
- Sonra `npm run thumbnails` ve `npm test`.

Hareketli bir takım eklemek için `src/parts/mechanisms-core.js` başındaki açıklamaya bak: tek tanım, basılan ve satın alınan parçaları, yerlerini ve hareketi birlikte verir.

## Yeni dişli türü

`test/gearpairs.test.js` dişliyi eşiyle bir diş adımı döndürür: iç içe geçme sıfır, boşluk küçük kalmalıdır. Kavradığı kanıtlanmayan tür arayüze girmez.

## Yeni komut ve MCP aracı

Komut `src/core/workbench.js` içine yazılır ve hatalı girdide belgeyi değiştirmez. MCP'den de çağrılacaksa üç yer birlikte güncellenir: komut, elle nasıl yapıldığını anlatan `manual` metni, `mcp/server.mjs` içindeki şema.

## Yeni ekran (mod)

[docs/modes.md](docs/modes.md)

## Belge ve dosya

Belge şekli değil tarifi tutar; motor adı yazılmaz. Eski `.ors` dosyaları her zaman açılmalıdır. Ayrıntı: [docs/file-format.md](docs/file-format.md)

- Önizleme sürerken ya da bir alet açıkken belge başka yoldan değiştirilmez.
- Yapay zekâ çizimi canlı izlenirken belge kilitlidir.
- Açık tasarım diske yalnız "değişmediyse yaz" yoluyla yazılır; başka sekmenin değişikliği ezilmez.

## Göndermeden önce

1. `npm test` ve `npm run build` geçer.
2. Değişikliği programda gerçek fareyle dene. Çalışmayan özellik arayüze girmez.
3. Kapalı katı doğru sonuç demek değildir: yeni katı işlemine hacim ve biçim denetimi ekle.
4. Bir sınır kalktıysa ya da eklendiyse README'deki "Sınırlar" ve programdaki kılavuz (`src/ui/help.js`) güncellenir.
5. Hesap ekliyorsan kaynağını ve ölçülmüş hatasını yaz. Denenmeyeni denendi diye anlatma.

Yapay zekâ yardımıyla yazılan kod kabul edilir; istekte belirtmen yeterlidir. Gönderdiğin kod MIT lisansıyla yayımlanır.

`main` dalına giren her değişiklik testlerden geçerse kendiliğinden yayına çıkar. Bu yüzden değişiklikler istek (pull request) olarak açılır.
