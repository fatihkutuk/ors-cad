# Örs CAD

Açık kaynak (MIT), Türkçe arayüzlü, 3B baskı odaklı parametrik CAD. Tarayıcıda ve Electron kabuğunda çalışır. Kullanıcıya Türkçe, kısa ve sade yaz.

## Komutlar
- `npm install`, `npm run dev`, `npm test`, `npm run build`
- `npm run kucuk`: parça küçük resimleri (src/kucuk.webp, src/kucuk.json; adları derlemede içeriğe bağlanır, public/ içine koyma: tarayıcı eskisini saklar). Yeni parça eklenince çalıştır.
- `npm run ornek`: `examples/` klasörünü yeniden üretir (.ors, .stl, .3mf)
- `npm run masaustu`: Electron ile açar. `npm run kur`: Windows kurulum dosyası
- `v*` etiketi GitHub Actions'ta (`.github/workflows/surum.yml`) kurulum dosyasını derler ve **taslak** sürüm açar. Bu yol henüz hiç çalıştırılmadı.

## Yapı
| Dosya | Görevi |
|---|---|
| `src/cekirdek.js` | Belge ağacını Manifold katısına çevirir, değişmeyeni önbellekten verir |
| `src/kitaplik/*`, `src/parcalar.js` | 297 hazır parça; alanlar ve çizim parçanın kendi tanımında |
| `src/islem.js`, `src/topoloji.js` | Üçgen ağından kenar/yüz bulma; yuvarla, pah, çek, kabuk, kes |
| `src/boyut.js`, `src/agac.js` | Tutamaçla boyutlandırma, grup çözme |
| `src/sahne.js`, `src/tutamak.js`, `src/aletler.js` | three.js görünümü, tutamaçlar, fareyle çalışan aletler |
| `src/yapis.js` | Taşırken yapışma: iki gövdenin bir eksende değeceği yer |
| `src/montaj.js`, `src/montajgirdi.js`, `src/montajpanel.js` | Montajla: ağdan mil ve delik bulup parçaları birleştirir. Eski yerler `belge.montaj`ta (Baskıya diz). Parça tanımında `tahrik` (motor mili), `oturur` (belli yeri olan parça), `yumusak`, `debi` |
| `src/hareket.js`, `src/hareketpanel.js` | Birbirine değen dişli, kasnak, mil bulma ve döndürme. Belgeyi değiştirmez, seçim `belge.hareket`te |
| `src/gears/`, `src/kitaplik/gears.js`, `src/gearpanel.js` | Dişliler. Parça tanımındaki `gear(p)` dişi anlatır; `links` çiftleri, `pair` uyumu, `ops` eş ekleme ve uydurmayı, `train` + `trainbuild` diziyi, `bed` baskı yerini, `commands` MCP komutlarını tutar. DOM yalnız `gearpanel.js`te |
| `src/vida.js`, `src/vidapanel.js`, `src/kitaplik/vida.js` | Akıllı vida. Düğümde `vid` (grup, sıra, rol) ve `metal: true` (satın alınır, çıktıya girmez) |
| `src/olcum.js`, `src/olcumpanel.js` | Ölçme ve iki gövde arasındaki en kısa aralık |
| `src/eskiz.js`, `src/eskizyol.js`, `src/eskizsekil.js` | 2B eskiz; kontur ve boyutlandırma hesabı DOM'suz |
| `src/gecis.js` | Eskizden geçiş (kesitler arası) ve süpürme |
| `src/cikinti.js` | Desteksiz yüzey bulma, en iyi baskı yönü. `test/cikinti.test.js` yeni parçanın desteksiz basıldığını da sınar |
| `src/yazicilar.js` | Yazıcı listesi ve seçme penceresi |
| `src/panel.js`, `src/palet.js`, `src/galeri.js`, `src/sablon.js` | Sağ panel, parça paleti, tasarımlar, 15 hazır proje |
| `src/ice.js`, `src/disa.js`, `src/depo.js` | İçe/dışa aktarma, IndexedDB kayıt |
| `src/uygulama.js` | Belge, geri alma, komutlar; `window.ors` betik arayüzü |
| `src/belge.js`, `src/tezgah.js` | Arayüzsüz belge işleri ve komutlar. Hatalı komut belgeyi değiştirmez |
| `mcp/sunucu.mjs`, `mcp/canli.mjs`, `src/canli.js` | MCP sunucusu (bağımlılıksız, 2026-07-28 ve önceki belirtimler), 127.0.0.1 canlı izleme, programdaki pencere. `dist/`i sunar: önce `npm run build` |
| `src/komut.js`, `src/arama.js`, `src/yardim.js` | Komut listesi, `Ctrl K` araması, kılavuz |
| `src/hesap.js`, `src/bulut.js` | Giriş penceresi, bulut eşitlemesi (yerel depo asıldır, sürüm tutmazsa iki hal de kalır) |
| `src/topluluk.js` | Topluluk sekmesi: paylaş, onaylananın kopyasını aç, bildir. Yalnız `YONETICI_EPOSTA` tanımlıysa açılır, onay `/admin/paylasim` sayfasında |
| `sunucu/` | Laravel: hesap, tasarım kaydı, KVKK. `cd sunucu && composer install && vendor/bin/phpunit` |
| `arac/yayin.mjs`, `arac/logo.mjs` | Web yayın klasörü, logo üretimi |
| `masaustu/main.cjs` | Electron, `ors://` protokolü. `ORS_DENEME=1` ile kendini sınayıp kapanır |

## Bilinmesi gerekenler
- Manifold v4 `CrossSection` yalnız pozitif dolgu yapar: konturlar saat yönünün tersine olmalı. `isaretliAlan`, `tekCift`, `K.dolgu` bunun için var.
- Belge şekli değil tarifi tutar. İşlemler (`isl`) kenar ve yüzü parçanın kutusuna göre oranla saklar; kaybolan kenar hata verir, başka kenara atlamaz.
- Kapalı katı doğru sonuç demek değildir. Yuvarlatma ve pah `denetle` ile sınanır (`src/islem.js`); yeni işlem eklerken benzer denetim koy.
- Çekirdek kararı `docs/yol-haritasi.md` içinde: tarif tek, motor iki (Manifold canlı, OCCT kesin). Belgeye motor adı yazma. Ölçümler: `arac/cekirdek-deneme`.
- Önizleme sürerken (`S.onizleme`) ya da alet açıkken (`alet.aktif()`) belge başka yoldan değişmemeli.
- Canlı izlerken belge kilitlidir (`canli.izliyor()`), her adım `kaydet` ile kilidi bir an kaldırıp yazar. Yeni araç `src/tezgah.js`e eklenince `elle` metni ve `mcp/sunucu.mjs` şeması da eklenir.
- Yeni dişli türü eklenince `test/gearpairs.test.js` onu eşiyle bir diş adımı döndürür: iç içe geçme sıfır, boşluk küçük kalmalı. Kavradığı kanıtlanmayan tür arayüze girmez.
- `.nokta` gibi `translate` ile konumlanan öğelere CSS `scale` verme: konumu da büyütür.
- Eski `.ors` dosyaları açılmaya devam etmeli.

- Web sürümü: `main`e gönderince Actions `yayin` dalını yazar, Hostinger onu public_html'e çeker. `.env` ve `ors-depo` public_html'in bir üstündedir. Şifrelerin çalıştığına `https://orscad.com/api/durum` ile bak, `.env`i açma (hPanel Dosya Yöneticisi onu kendiliğinden açıp şifreleri gösterir). Hesaplar açıktır, siteye hesapla girilir; `.env` içinde `GIRIS_KAPALI=true` kapatır ve o zaman veritabanına hiç dokunulmaz. `/admin` yalnız `.env` içindeki `YONETICI_EPOSTA` adresine açılır, paylaşılmamış tasarımın adını ve içeriğini göstermez.
- orscad.com ve app.orscad.com aynı public_html klasörünü gösterir. Tanıtım sayfası `tanitim/` içindedir. `arac/yayin.mjs` içindeki `TASINDI` true: orscad.com tanıtımı, app.orscad.com programı açar; false iki adreste de programı açar. Eski adreste kalan tasarımlar `/tanitim/kurtar.html` ile indirilir.
- Açık tasarımı diske yazarken `depo.yazEger` kullan: başka sekmenin değişikliğini ezmez.

## Kurallar
- Özellik gerçekten çalışmadan arayüze girmez. Birim testi ve gerçek fareyle deneme yap.
- GitHub'a yükleme, etiket ve sürüm herkese açıktır: önce kullanıcıya sor.
- README'deki "Sınırlar" bölümünü güncel ve dürüst tut. Yapay zekâ yardımı gizlenmez.

Yol haritası: `docs/yol-haritasi.md`
