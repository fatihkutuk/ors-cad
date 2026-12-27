# Örs CAD

Tarayıcıda çalışan, açık kaynak 3B tasarım programı: [app.orscad.com](https://app.orscad.com). Tanıtımı [orscad.com](https://orscad.com) adresinde. Kurulum istemez. Programa ücretsiz hesapla girilir, tasarımların hesabında da saklanır. Hesapsız kullanmak için programı indirip kendi bilgisayarında [çalıştırabilirsin](#çalıştırma).

## Neler yapabiliyor

**Doğrudan modelin üstünde çalışma:** parçayı tutup sürükle, köşesinden boyutlandır, ölçünün üstüne tıklayıp yaz, okla kaldır, döndür. Taşırken komşu parçanın yüzüne, kenarına ve ortasına yapışır; yukarı aşağı taşırken tablaya ya da alttaki parçaya oturur (Ctrl kapatır). Parçaları kütüphaneden bir yüzeyin üstüne bırakınca o yüzeye oturur.

**297 hazır parça:** temel şekiller, yazı, delikler (cıvata, havşa, somun yuvası, pirinç somun, USB, HDMI, pano butonu, gösterge, fan), M2 ile M16 arası vida, somun ve pul, basılabilen gerçek dişli cıvata ve somun, dişli, planet takımı, kremayer, kasnak, rulman yuvası, kart kutusu, DIN ray klipsi, boru dirseği, T, manşon, DN15 ile DN100 arası flanş, Gridfinity kutusu, kavanoz, saksı, kulp, anahtarlık, bağlantı plakaları, zincir dişlisi, Cenevre mekanizması, lineer rulman ve servo tutucular, ofis eşyası, satranç takımı, oyun modelleri, yazıcı ayar baskıları. Hobi için: Raspberry Pi, Arduino, ESP32 kutuları (konektör yerleri hazır), giriş çıkış kutusu ve rakor, soket, buton plakaları, yaylar, yay yuvaları, yaylı ayak, konum pimi, kapı dili, amortisör, peristaltik, santrifüj ve dişli pompa, 3, 5 ve 7 inç drone gövdesi, robot araba ve tutucu, sulama parçaları. Hepsinin ölçüsü değişir.

**İşlemler:** kenar yuvarlatma, pah, yüz çekme, yan yüze eğim, içini boşaltma, geçme pimli bölme, birleştirme, delik, kesişim, aynalama, sıra, ızgara, daire ve yol boyunca dizme, hizalama, yüzeye koyma. Kenar ve yüz işlemleri parçada kayıtlı kalır, sonradan ölçüsü değiştirilir ya da kapatılır.

**Akıllı vida:** yüze tıklayınca delik, baş yuvası, somun yuvası, vida ve somun birlikte yerleşir; boyunu parçaların kalınlığından seçer. Birini değiştirince ötekileri de değiştirmeyi sorar.

**Montajla:** ayrı duran parçalar kendiliğinden birleşir. Program mil ve delikleri bulur, uyanları eşler, montajı oynatır; beğenirsen uygular. Hazır setlerde de kendi çiziminde de çalışır. Peristaltik, santrifüj ve dişli pompa motoru, rulmanı ve miliyle tam set gelir. Baskı için tek düğmeyle tablaya geri dizilir.

**Dişli:** bir dişliye tıkla, eşini ve oranını seç; modülü, helisi, eksen aralığı ve dişlerin oturması kendiliğinden hesaplanır. Düz, helis, balıksırtı, iç dişli, kremayer, konik, sonsuz vida, taç, sektör, cırcır, Cenevre ve sikloid. İstenen orana göre tek, iki, üç kademeli dişli dizisi kurar. İki dişlinin neden uymadığını söyler ve düzeltir. Göbek, D mil, kama kanalı, tespit vidası, kollu gövde, profil kaydırma.

**Hareket:** motor, dişliler, kremayer, planet takımı, kasnak ve miller oranlarına göre birlikte döner. Kilitlenen düzeni ve bir tam turda birbirine çarpan parçaları gösterir.

**Eskiz:** çizgi, yay, dikdörtgen, daire, kanal, çokgen. Sahnenin içinde çizilir, öteki parçalar yerinde görünür. Çizerken sayı yazıp Enter ile tam ölçü verilir; çizilen şekil karelerinden boyutlanır, ölçüsüne tıklanıp yazılır. Bir yüzün üstüne çizilebilir, resim altlığı üstünden geçilebilir. Yükseltilir, döndürülür, boru yapılır; kesitler arasında geçiş (loft) kurulur ya da kesit bir yol boyunca süpürülür.

**Kontrol:** köşe, kenar, delik merkezi, yüz, tabla ve boşluk arasında ölçme, iki parça arasındaki en kısa aralık, kesit, desteksiz çıkıntıyı yerinde gösterme, parçayı en az destek isteyen yöne çevirme, yaygın yazıcıların tabla ölçüleri, çakışma, tablaya sığma ve devrilme uyarısı, değişken ve formül.

**Dosya:** STL, 3MF, OBJ alır ve verir; SVG alır.

**Yapay zekâyla çizim (MCP):** Claude Code gibi araçlar Örs'ün motoruyla tasarım yapar. İstersen adımları programda açıklanarak canlı izlersin, istersen doğrudan sonucu alırsın. Bkz. [Yapay zekâya çizdirme](#yapay-zekâya-çizdirme).

**Arama ve kılavuz:** `Ctrl K` ile araç, parça ve kılavuz konusu aranır; `5 mm yuvarla`, `40x30x20 kutu`, `m5 somun` gibi ölçülü yazım anlaşılır. Kılavuz programın içindedir.

## Örnekler

[`examples`](examples) klasöründe basıma hazır projeler var. `.stl` ve `.3mf` doğrudan dilimleyicide açılır. `.ors` dosyasını Örs'ün içine sürükleyip ölçülerini değiştirebilirsin.

## Çalıştırma

Kendi bilgisayarında kullanmak için [Node.js](https://nodejs.org) gerekir. Kodu indir (yeşil **Code** düğmesi, **Download ZIP**), klasörde şunları çalıştır, çıkan adresi tarayıcıda aç:

```sh
npm install
npm run dev
```

Testler: `npm test`

## Yapay zekâya çizdirme

MCP sunucusu kendi bilgisayarında çalışır, hesap ve internet istemez. Önce programı bir kez derle, sonra yapay zekâ aracına bağla. Claude Code için, proje klasöründe:

```sh
npm install
npm run build
claude mcp add ors -- node "$(pwd)/mcp/sunucu.mjs"
```

Başka araçlarda komut `node`, argüman `mcp/sunucu.mjs` dosyasının tam yoludur. Sonra örneğin "Örs ile 70×50 mm sensör kutusu çiz" de. Yapay zekâ önce sorar:

- **Canlı izle:** Örs tarayıcıda açılır. Her adım gerçek araçlarla çizilir, neden yapıldığı ve elle nasıl yapılacağı yazar. Duraklatabilir, önceki adıma dönebilir, tasarımı devralıp geri verebilir, bitince baştan izleyebilirsin.
- **Doğrudan çiz:** pencere açılmaz, `.ors`, `.stl`, `.3mf` ya da `.obj` dosyası hazırlanır.

Canlı pencere yalnız `127.0.0.1` üzerinde açılır. `ORS_TARAYICI=0` ortam değişkeni tarayıcının kendiliğinden açılmasını kapatır.

## Mimari

| Dosya | Görevi |
|---|---|
| `src/cekirdek.js` | Model ağacını katıya çevirir, değişmeyeni önbellekten verir |
| `mcp/`, `src/tezgah.js`, `src/canli.js` | Yapay zekâ bağlantısı, arayüzsüz çizim, canlı izleme penceresi |
| `src/kitaplik/` | Hazır parçalar. Her parça alanlarını ve çizimini kendi tanımlar |
| `src/islem.js`, `src/topoloji.js` | Üçgen ağından kenar ve yüz bulur, yuvarlatma, pah, çekme, boşaltma yapar |
| `src/boyut.js` | Tutamaçla verilen ölçüyü parçanın kendi ölçüsüne çevirir |
| `src/sahne.js`, `src/tutamak.js`, `src/aletler.js` | 3B görünüm, tutamaçlar, fareyle çalışan aletler |
| `src/eskiz.js` | 2B çizim |
| `src/gecis.js` | Kesitler arası geçiş ve süpürme |
| `src/cikinti.js`, `src/yazicilar.js` | Desteksiz yüzey hesabı ve baskı yönü, yazıcı listesi |
| `src/montaj.js`, `src/montajgirdi.js`, `src/montajpanel.js` | Parçaları mil ve deliklerinden kendiliğinden birleştirme |
| `src/gears/`, `src/gearpanel.js` | Dişli hesabı, kavrama denetimi, eş ekleme, dişli dizisi, Dişli aracı |
| `src/hareket.js`, `src/hareketpanel.js` | Motor, dişli ve kasnak bağlantıları, dönerken gösterim ve çarpma denetimi |
| `src/vida.js`, `src/vidapanel.js` | Akıllı vida: boy seçimi, yuvalar, toplu değiştirme |
| `src/olcum.js`, `src/olcumpanel.js` | Ölçme, iki gövde arasındaki en kısa aralık |
| `src/arama.js`, `src/yardim.js` | Ölçülü arama, kullanım kılavuzu |
| `src/hesap.js`, `src/bulut.js` | Giriş penceresi, tasarımların hesapla eşitlenmesi |
| `src/topluluk.js` | Topluluk: paylaşma, onaylananları açma, bildirme |
| `src/uygulama.js` | Belge, geri alma, komutlar |
| `sunucu/` | Web sürümünün sunucusu (Laravel, MySQL): hesap, tasarım kaydı, topluluk paylaşımları, KVKK sayfaları |

Web sürümü `main` dalından kendiliğinden derlenir (`.github/workflows/yayin.yml`) ve `yayin` dalına yazılır. Sunucuyu kendin kurmak için `sunucu/.env.example` dosyasına bak.

Kullanılanlar: [Manifold](https://github.com/elalish/manifold) (geometri, WebAssembly, Apache-2.0), [three.js](https://threejs.org) (3B görünüm, MIT), [opentype.js](https://github.com/opentypejs/opentype.js) (yazı, MIT), [fflate](https://github.com/101arrowz/fflate) (3MF, MIT), [Vite](https://vite.dev) ve [Vitest](https://vitest.dev). Yazı tipleri OFL lisanslı, lisansları `public/yazi` içinde.

## Sınırlar

Eskizde kısıtlar, kalıcı montaj bağlantıları ve STEP desteği yok. Montajla yalnız yuvarlak mil, delik ve vida deliklerinden eşler; köşeli geçmeleri ve vidaları yerleştirmez, birleşen parçalar sonradan birlikte sürüklenmez. Hareket gösterimdir: çarpma bir turda aralıklı açılarda denetlenir; kuvvet, sürtünme ve su akışı hesaplanmaz. Pompa debisi kayıpsız kuramsal değerdir. Dişlilerin birbirine çarpmadan döndüğü bilgisayarda katılarıyla sınandı, ama yeni dişli türleri henüz basılıp denenmedi; dayanım, verim ve ısınma hesaplanmaz. Basınç açısı 20 derecedir, konik dişliler düz dişlidir, sonsuz vida desteksiz basılsın diye alt yanağı 45 derece eğimlidir (standart biçim de seçilir). Akıllı vida, yerleştikten sonra taşınan parçanın peşinden gitmez. Kenar yuvarlatma ve pah, eğri yüzeylerin birleştiği kenarlarda (örneğin iç içe geçen iki silindir) çoğunlukla yapılamaz; birbirine çok yakın ya da çok sivri kenarlarda da şekle sığmayabilir. Süpürmede yol tek düzlemdedir, yalnız ucu yükselebilir. Eğim düz yan yüzlere verilir ve malzeme eksiltir. Köşe kavisinden büyük yarıçap yalnız düz ve dışbükey bir yüzün çevresinde çalışır. Bu durumda program bozuk parça üretmek yerine hata verir. Geçme ve diş boşlukları yazıcıya göre değişir, önce "Geçme payı testi" parçasını bas. Bazı parçalar henüz gerçek yazıcıda denenmedi. Telefonda açılır ama tasarım için bilgisayar gerekir. Hesaba kaydedilen tasarım en çok 8 MB olabilir; aynı tasarım iki yerde birden değişirse birleştirilmez, iki ayrı tasarım olarak kalır.

Pompa, drone, robot, yaylı parçalar ve kart kutularının birbirine uyduğu bilgisayarda sınandı, ama henüz basılıp denenmedi. Klon kartlarda konektör yeri, soket ve rakorlarda delik çapı markaya göre değişebilir: önce kendininkini ölç. Yayın kuvveti hesaplanmaz. Basılan kutular su geçirmez değildir ve şebeke geriliminde (220 V) yalıtım ya da yangın güvencesi vermez.

Bu program yapay zekâ yardımıyla geliştirildi. Lisans: MIT
