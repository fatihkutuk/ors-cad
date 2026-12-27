# Örs CAD

Açık kaynak (MIT), Türkçe arayüzlü, 3B baskı odaklı parametrik CAD. Tarayıcıda ve Electron kabuğunda çalışır. Kullanıcıya Türkçe, kısa ve sade yaz.

## Komutlar
- `npm install`, `npm run dev`, `npm test`, `npm run build`
- `npm run kucuk`: parça küçük resimleri (public/kucuk.webp, src/kucuk.json). Yeni parça eklenince çalıştır.
- `npm run ornek`: `examples/` klasörünü yeniden üretir (.ors, .stl, .3mf)
- `npm run masaustu`: Electron ile açar. `npm run kur`: Windows kurulum dosyası
- `v*` etiketi GitHub Actions'ta (`.github/workflows/surum.yml`) kurulum dosyasını derler ve **taslak** sürüm açar. Bu yol henüz hiç çalıştırılmadı.

## Yapı
| Dosya | Görevi |
|---|---|
| `src/cekirdek.js` | Belge ağacını Manifold katısına çevirir, değişmeyeni önbellekten verir |
| `src/kitaplik/*`, `src/parcalar.js` | 120 hazır parça; alanlar ve çizim parçanın kendi tanımında |
| `src/islem.js`, `src/topoloji.js` | Üçgen ağından kenar/yüz bulma; yuvarla, pah, çek, kabuk, kes |
| `src/boyut.js`, `src/agac.js` | Tutamaçla boyutlandırma, grup çözme |
| `src/sahne.js`, `src/tutamak.js`, `src/aletler.js` | three.js görünümü, tutamaçlar, fareyle çalışan aletler |
| `src/eskiz.js` | 2B eskiz |
| `src/panel.js`, `src/palet.js`, `src/galeri.js`, `src/sablon.js` | Sağ panel, parça paleti, tasarımlar, 8 hazır proje |
| `src/ice.js`, `src/disa.js`, `src/depo.js` | İçe/dışa aktarma, IndexedDB kayıt |
| `src/uygulama.js` | Belge, geri alma, komutlar; `window.ors` betik arayüzü |
| `masaustu/main.cjs` | Electron, `ors://` protokolü. `ORS_DENEME=1` ile kendini sınayıp kapanır |

## Bilinmesi gerekenler
- Manifold v4 `CrossSection` yalnız pozitif dolgu yapar: konturlar saat yönünün tersine olmalı. `isaretliAlan`, `tekCift`, `K.dolgu` bunun için var.
- Belge şekli değil tarifi tutar. İşlemler (`isl`) kenar ve yüzü parçanın kutusuna göre oranla saklar; kaybolan kenar hata verir, başka kenara atlamaz.
- Önizleme sürerken (`S.onizleme`) ya da alet açıkken (`alet.aktif()`) belge başka yoldan değişmemeli.
- `.nokta` gibi `translate` ile konumlanan öğelere CSS `scale` verme: konumu da büyütür.
- Eski `.ors` dosyaları açılmaya devam etmeli.

## Kurallar
- Özellik gerçekten çalışmadan arayüze girmez. Birim testi ve gerçek fareyle deneme yap.
- GitHub'a yükleme, etiket ve sürüm herkese açıktır: önce kullanıcıya sor.
- README'deki "Sınırlar" bölümünü güncel ve dürüst tut. Yapay zekâ yardımı gizlenmez.

Yol haritası: `docs/yol-haritasi.md`
