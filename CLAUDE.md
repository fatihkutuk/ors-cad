# Örs CAD

Açık kaynak (MIT), Türkçe arayüzlü, 3B baskı odaklı parametrik CAD. Tarayıcıda ve Electron kabuğunda çalışır. Kullanıcıya Türkçe, kısa ve sade yaz.

## Komutlar
- `npm install`, `npm run dev`, `npm test`, `npm run build`, `npm run format` (Prettier, 120 sütun)
- `npx vitest run` çıplak koşulmaz: `--dir test` ver, yoksa çalışma kopyalarındaki testleri de koşar.
- `npm run thumbnails`: parça küçük resimleri (src/assets/; adları derlemede içeriğe bağlanır, public/ içine koyma: tarayıcı eskisini saklar). Yeni parça eklenince çalıştır. Chrome yeri: `CHROME`.
- `npm run layout`: takımların tablaya dizilişi (`src/parts/mechanism-layouts.js`). `npm run setcheck`: takımlar bir turda çarpışıyor mu
- `npm run examples`: `examples/` klasörünü yeniden üretir (.ors, .stl, .3mf)
- `npm run site`: tanıtım sitesi; `site:models`, `site:catalogue`, `site:posters`, `site:shots` içeriğini üretir (`site/README.md`)
- `npm run desktop`: Electron ile açar. `npm run installer`: Windows kurulum dosyası
- `v*` etiketi GitHub Actions'ta (`.github/workflows/release.yml`) kurulum dosyasını derler ve **taslak** sürüm açar. Bu yol henüz hiç çalıştırılmadı.

## Yapı
| Yer | Görevi |
|---|---|
| `src/app/` | `main.js` yalnız açılış. `state.js` (`S`: belge, seçim, geri alma), `context.js` (`app`: bütün hizmetler), `actions.js`, `toolbar.js`, `input.js`, `files.js`, `services.js`; `publicApi.js`: `window.ors` |
| `src/core/` | `workbench.js` arayüzsüz komutlar (hatalı komut belgeyi değiştirmez), `document.js`, `tree.js`, `dimensions.js`, `expressions.js`, `preferences.js` |
| `src/core/file-format.js`, `legacy-names.js` | Diskteki ve sunucudaki Türkçe adlar ile programdaki İngilizce adların buluştuğu tek yer |
| `src/kernel/` | `manifold.js` ağacı katıya çevirir ve önbellekler; `topology.js` kenar ve yüz; `operations.js` yuvarla, pah, çek, kabuk, kes; `loft.js` geçiş ve süpürme |
| `src/kernel/exact/` | STEP için ikinci motor (OCCT, işçide): aynı tarif kodu, sınıfları "ağ + kesin katı" çiftleri. Sonuç ağla karşılaştırılmadan kullanılmaz; `src/io/step*.js` dosya ve işçi |
| `src/parts/` | 309 hazır parça, 47 hazır takım (`mechanisms-*.js`, tek tanımdan 198 takım parçası). Alanlar ve çizim parçanın kendi tanımında |
| `src/sketch/` | Eskiz: `model`, `constraints`, `trim`, `offset`, `path` DOM'suz; `editor`, `render`, `panel` ekran |
| `src/gears/` | Dişliler. `gear(p)` dişi anlatır; `links` çiftleri, `pair` uyumu, `ops` eş ekleme, `train` + `trainbuild` diziyi, `bed` baskı yerini, `commands` MCP komutlarını tutar. DOM yalnız `panel.js`te |
| `src/motion/` | `engine.js`, `couplings.js`, `linkage.js`: birbirine bağlı dönen ve kayan parçalar. Belgeyi değiştirmez |
| `src/assembly/` | Montajla: ağdan mil ve delik bulup birleştirir; takımlarda yer bellidir. `packing.js`: baskıya diz |
| `src/fasteners/`, `src/measurement/` | Akıllı vida (metal parça çıktıya girmez), ölçme |
| `src/modes/` | `cad/` tasarım ekranının panelleri; `drone/` drone tasarımcısı (`engine/` hesap ve benzetim, `electronics/` kablo, kart, sipariş, kurallar; `ui/`); `animation/` karakter ve parça hareketi (iskelet, hazır hareketler, GLB ve video çıktısı); `physics/` düşme, çarpma, eklem (Rapier; ölçümler `docs/physics.md`, değişince `test/physics-motion.test.js` sınırları tutmalı). Yeni mod: `docs/modes.md` |
| `src/viewport/`, `src/ui/`, `src/styles/` | three.js görünümü, tutamaç, yapışma; arama, kılavuz (`help.js`), simge |
| `src/printing/` | Desteksiz yüzey, baskı yönü, yazıcı listesi |
| `src/gallery/`, `src/storage/`, `src/io/` | Projeler, Topluluk; hesap, eşitleme (yerel depo asıldır), IndexedDB; içe ve dışa aktarma |
| `mcp/server.mjs`, `mcp/live.mjs`, `src/integrations/live.js` | MCP sunucusu (bağımlılıksız), 127.0.0.1 canlı izleme. `dist/`i sunar: önce `npm run build` |
| `sunucu/` | Laravel: hesap, tasarım kaydı, Topluluk, yönetim, KVKK. Adları henüz Türkçe. `cd sunucu && composer install && vendor/bin/phpunit` |
| `site/`, `tools/`, `desktop/` | Tanıtım sitesi, üretim betikleri, Electron (`ORS_DENEME=1` ile kendini sınayıp kapanır) |

## Bilinmesi gerekenler
- Manifold v4 `CrossSection` yalnız pozitif dolgu yapar: konturlar saat yönünün tersine olmalı. `signedArea` ve `polygonSection` bunun için var.
- Belge şekli değil tarifi tutar. İşlemler (`isl`) kenar ve yüzü parçanın kutusuna göre oranla saklar; kaybolan kenar hata verir, başka kenara atlamaz.
- Kapalı katı doğru sonuç demek değildir. Yuvarlatma ve pah sınanır (`src/kernel/operations.js`); yeni işlem eklerken benzer denetim koy.
- Çekirdek kararı `docs/yol-haritasi.md` içinde: tarif tek, motor iki (Manifold canlı, OCCT kesin). Belgeye motor adı yazma. Ölçümler: `tools/kernel-benchmark`. Yeni parça eklenince `node tools/kernel-benchmark/exact-survey.mjs 0 1 <parça>`: `approximate` false olmalı ya da nedeni bilinmeli.
- Önizleme sürerken (`S.previewing`) ya da alet açıkken (`app.tool`) belge başka yoldan değişmemeli.
- Canlı izlerken belge kilitlidir, her adım kilidi bir an kaldırıp yazar. Yeni araç `src/core/workbench.js`e eklenince `manual` metni ve `mcp/server.mjs` şeması da eklenir.
- Yeni dişli türü eklenince `test/gearpairs.test.js` onu eşiyle bir diş adımı döndürür: iç içe geçme sıfır, boşluk küçük kalmalı. Kavradığı kanıtlanmayan tür arayüze girmez.
- `.nokta` gibi `translate` ile konumlanan öğelere CSS `scale` verme: konumu da büyütür.
- Eski `.ors` dosyaları açılmaya devam etmeli. `legacy-names.js` içindeki karşılıkları değiştirme; sunucudan gelen alan orada yoksa hata vermeden boş görünür.
- `data-…` özniteliği ile `dataset`, CSS sınıfı ile koddaki adı birlikte değiştir: kopukluğu test yakalamaz.

- Web sürümü: `main`e gönderince Actions `yayin` dalını yazar, Hostinger onu public_html'e çeker. `.env` ve `ors-depo` public_html'in bir üstündedir. Şifrelerin çalıştığına `https://orscad.com/api/durum` ile bak, `.env`i açma (hPanel Dosya Yöneticisi onu kendiliğinden açıp şifreleri gösterir). Hesaplar açıktır, siteye hesapla girilir; `.env` içinde `GIRIS_KAPALI=true` kapatır ve o zaman veritabanına hiç dokunulmaz. `/admin` yalnız `.env` içindeki `YONETICI_EPOSTA` adresine açılır, paylaşılmamış tasarımın adını ve içeriğini göstermez.
- orscad.com ve app.orscad.com aynı public_html klasörünü gösterir. Tanıtım sayfası `site/` içindedir. `tools/publish.mjs` içindeki `SITE_MOVED` true: orscad.com tanıtımı, app.orscad.com programı açar; false iki adreste de programı açar. Eski adreste kalan tasarımlar `/tanitim/kurtar.html` ile indirilir.
- Açık tasarımı diske yazarken `database` içindeki `writeIf` kullan: başka sekmenin değişikliğini ezmez.

## Kurallar
- Kodda bütün adlar (dosya, işlev, değişken, anahtar, CSS sınıfı, parça kimliği) ve yeni açıklama satırları İngilizce; arayüz metni Türkçe. Ayrıntı: `CONTRIBUTING.md`.
- Takım ölçüsü değişince `npm run layout`, yeni takım `test/set-suite.js` ile bir tur çarpışmadan dönmeli.
- Drone hesabı ve kuralları kaynağıyla yazılır (`docs/drone-physics.md`). Programda ya da sitede tasarlanan drone'un yasal uçabileceği ima edilmez.
- Özellik gerçekten çalışmadan arayüze girmez. Birim testi ve gerçek fareyle deneme yap.
- GitHub'a yükleme, etiket ve sürüm herkese açıktır: önce kullanıcıya sor.
- README'deki "Sınırlar" bölümünü güncel ve dürüst tut. Yapay zekâ yardımı gizlenmez.

Yol haritası: `docs/yol-haritasi.md`
