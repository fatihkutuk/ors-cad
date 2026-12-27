# Örs CAD

Tarayıcıda çalışan, 3B yazıcı için parça tasarlama programı. Kurulum ve üyelik istemez, tasarımların bilgisayarında kalır.

## Neler yapabiliyor

**Doğrudan modelin üstünde çalışma:** parçayı tutup sürükle, köşesinden boyutlandır, ölçünün üstüne tıklayıp yaz, okla kaldır, döndür. Taşırken komşu parçaların kenarına ve ortasına yapışır. Parçaları kütüphaneden bir yüzeyin üstüne bırakınca o yüzeye oturur.

**120 hazır parça:** temel şekiller, yazı, delikler (cıvata, havşa, somun yuvası, pirinç somun, USB, HDMI, pano butonu, gösterge, fan), gerçek dişli cıvata ve somun, dişli, planet takımı, kremayer, kasnak, rulman yuvası, kart kutusu, DIN ray klipsi, boru dirseği, T, manşon, DN15 ile DN100 arası flanş, Gridfinity kutusu, kavanoz, saksı, kulp, anahtarlık, yazıcı ayar baskıları. Hepsinin ölçüsü değişir.

**İşlemler:** kenar yuvarlatma, pah, yüz çekme, içini boşaltma, geçme pimli bölme, birleştirme, delik, kesişim, aynalama, dizi, hizalama, yüzeye koyma. Kenar ve yüz işlemleri parçada kayıtlı kalır, sonradan ölçüsü değiştirilir ya da kapatılır.

**Eskiz:** çizgi, yay, dikdörtgen, daire, kanal, çokgen. Çizerken sayı yazıp Enter ile tam ölçü verilir. Bir yüzün üstüne çizilebilir, resim altlığı üstünden geçilebilir. Yükseltilir, döndürülür ya da boru yapılır.

**Kontrol:** ölçme, kesit, desteksiz çıkıntı, çakışma, tablaya sığma ve devrilme uyarısı, değişken ve formül.

**Dosya:** STL, 3MF, OBJ alır ve verir; SVG alır.

## Örnekler

[`examples`](examples) klasöründe basıma hazır projeler var. `.stl` ve `.3mf` doğrudan dilimleyicide açılır. `.ors` dosyasını Örs'ün içine sürükleyip ölçülerini değiştirebilirsin.

## Çalıştırma

```sh
npm install
npm run dev
npm test
```

## Mimari

| Dosya | Görevi |
|---|---|
| `src/cekirdek.js` | Model ağacını katıya çevirir, değişmeyeni önbellekten verir |
| `src/kitaplik/` | Hazır parçalar. Her parça alanlarını ve çizimini kendi tanımlar |
| `src/islem.js`, `src/topoloji.js` | Üçgen ağından kenar ve yüz bulur, yuvarlatma, pah, çekme, boşaltma yapar |
| `src/boyut.js` | Tutamaçla verilen ölçüyü parçanın kendi ölçüsüne çevirir |
| `src/sahne.js`, `src/tutamak.js`, `src/aletler.js` | 3B görünüm, tutamaçlar, fareyle çalışan aletler |
| `src/eskiz.js` | 2B çizim |
| `src/uygulama.js` | Belge, geri alma, komutlar |

Kullanılanlar: [Manifold](https://github.com/elalish/manifold) (geometri, WebAssembly, Apache-2.0), [three.js](https://threejs.org) (3B görünüm, MIT), [opentype.js](https://github.com/opentypejs/opentype.js) (yazı, MIT), [fflate](https://github.com/101arrowz/fflate) (3MF, MIT), [Vite](https://vite.dev) ve [Vitest](https://vitest.dev). Yazı tipleri OFL lisanslı, lisansları `public/yazi` içinde.

## Sınırlar

Eskizde kısıtlar, montaj ve STEP desteği yok. Kenar yuvarlatma, birbirine çok yakın ya da çok sivri kenarlarda şekle sığmayabilir. Geçme ve diş boşlukları yazıcıya göre değişir, önce "Geçme payı testi" parçasını bas. Bazı parçalar henüz gerçek yazıcıda denenmedi.

Bu program yapay zekâ yardımıyla geliştirildi. Lisans: MIT
