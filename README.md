# Örs CAD

Tarayıcıda çalışan, açık kaynak 3B tasarım programı: [app.orscad.com](https://app.orscad.com). Tanıtımı [orscad.com](https://orscad.com) adresinde. Kurulum istemez. Programa ücretsiz hesapla girilir, tasarımların hesabında da saklanır. Hesapsız kullanmak için programı indirip kendi bilgisayarında [çalıştırabilirsin](#çalıştırma).

## Neler yapabiliyor

**Doğrudan modelin üstünde çalışma:** parçayı tutup sürükle, köşesinden boyutlandır, ölçünün üstüne tıklayıp yaz, okla kaldır, döndür. Taşırken komşu parçanın yüzüne, kenarına ve ortasına yapışır; yukarı aşağı taşırken tablaya ya da alttaki parçaya oturur (Ctrl kapatır). Parçaları kütüphaneden bir yüzeyin üstüne bırakınca o yüzeye oturur.

**309 hazır parça:** temel şekiller, yazı, delikler (cıvata, havşa, somun yuvası, pirinç somun, USB, HDMI, pano butonu, gösterge, fan), M2 ile M16 arası vida, somun ve pul, basılabilen gerçek dişli cıvata ve somun, dişli, planet takımı, kremayer, kasnak, rulman yuvası, kart kutusu, DIN ray klipsi, boru dirseği, T, manşon, DN15 ile DN100 arası flanş, Gridfinity kutusu, kavanoz, saksı, kulp, anahtarlık, bağlantı plakaları, zincir dişlisi, Cenevre mekanizması, lineer rulman ve servo tutucular, ofis eşyası, satranç takımı, oyun modelleri, yazıcı ayar baskıları. Hobi için: Raspberry Pi, Arduino, ESP32 kutuları (konektör yerleri hazır), giriş çıkış kutusu ve rakor, soket, buton plakaları, yaylar, yay yuvaları, yaylı ayak, konum pimi, kapı dili, amortisör, peristaltik, santrifüj ve dişli pompa, 3, 5 ve 7 inç drone gövdesi, robot araba ve tutucu, sulama parçaları. Hepsinin ölçüsü değişir.

**47 hazır takım:** bütün parçaları birlikte gelen, çalışan düzenekler. Krank, dört çubuk, Cenevre, kam, iris, pantograf; lineer kızak, konveyör, robot tutucu, kamera kaydırağı, döner tabla; mengene, menteşe, çekmece rayı, kablo zinciri; pistonlu, paletli, şırınga ve Arşimet pompası, küresel, kelebek ve çek valf. Tablaya baskıya hazır dizilir, **Montajla** yerine oturtur, **Hareket** çalıştırır. Bir ölçüyü değiştirince takımın öteki parçaları ve vida boyları da uyar.

**Drone tasarımcısı:** ayrı bir ekran. Amacını seçersin, uyumlu motor, pil, ESC ve uçuş kartı önerilir; gövdeyi ve pervaneyi çizersin; ağırlık, itki, uçuş süresi ve hız hesaplanır; kablo şeması, uçuş kartı devresi, sipariş listesi ve yapım adımları çıkar. Uçuşu rüzgârda klavyeyle denersin. Hesapların kaynağı ve hatası: [`docs/drone-physics.md`](docs/drone-physics.md). Önce [sınırları](#drone-sınırları) oku.

**Animasyon:** ayrı bir ekran. Hazır insan, robot ve dört ayaklı karakterler ya da kendi tasarımın. Yürüyüş, koşu, zıplama gibi düzenlenebilir hareketler, eli ayağı sürükleyerek poz verme, zaman çizelgesi. Çıktı: iskeletli ve hareketli GLB, MP4, WebM, PNG.

**Fizik:** ayrı bir ekran. Parçalarını düşür, devir, üst üste koy; menteşe, kızak, yay ve motorla bağla. Ağırlık ve denge parçanın gerçek hacminden hesaplanır. Düşme, kayma, yuvarlanma ve sarkaç denemelerinde formülden sapma %1'in, devrilme açısında %3'ün altındadır ([ölçümler](docs/physics.md)).

**İşlemler:** kenar yuvarlatma, pah, yüz çekme, yan yüze eğim, içini boşaltma, geçme pimli bölme, birleştirme, delik, kesişim, aynalama, sıra, ızgara, daire ve yol boyunca dizme, hizalama, yüzeye koyma. Kenar ve yüz işlemleri parçada kayıtlı kalır, sonradan ölçüsü değiştirilir ya da kapatılır.

**Akıllı vida:** yüze tıklayınca delik, baş yuvası, somun yuvası, vida ve somun birlikte yerleşir; boyunu parçaların kalınlığından seçer. Birini değiştirince ötekileri de değiştirmeyi sorar.

**Montajla:** ayrı duran parçalar kendiliğinden birleşir. Program mil ve delikleri bulur, uyanları eşler, montajı oynatır; beğenirsen uygular. Hazır setlerde de kendi çiziminde de çalışır. Peristaltik, santrifüj ve dişli pompa motoru, rulmanı ve miliyle tam set gelir. Baskı için tek düğmeyle tablaya geri dizilir.

**Dişli:** bir dişliye tıkla, eşini ve oranını seç; modülü, helisi, eksen aralığı ve dişlerin oturması kendiliğinden hesaplanır. Düz, helis, balıksırtı, iç dişli, kremayer, konik, sonsuz vida, taç, sektör, cırcır, Cenevre ve sikloid. İstenen orana göre tek, iki, üç kademeli dişli dizisi kurar. İki dişlinin neden uymadığını söyler ve düzeltir. Göbek, D mil, kama kanalı, tespit vidası, kollu gövde, profil kaydırma.

**Hareket:** motor, dişliler, kremayer, planet takımı, kasnak ve miller oranlarına göre birlikte döner. Kilitlenen düzeni ve bir tam turda birbirine çarpan parçaları gösterir.

**Eskiz:** çizgi, yay, dikdörtgen, daire, kanal, çokgen. Sahnenin içinde çizilir, öteki parçalar yerinde görünür. Çizerken sayı yazıp Enter ile tam ölçü verilir; çizilen şekil karelerinden boyutlanır, ölçüsüne tıklanıp yazılır. Paralel, dik, eşit, teğet, eş merkez, çakışık, orta, yatay, dikey ve sabit ilişkileri ile süren ölçü verilir; bir ölçü değişince ilişkiler korunur, çelişen ilişki gösterilir. Kırpma ve öteleme vardır. Bir yüzün üstüne çizilebilir, resim altlığı üstünden geçilebilir. Yükseltilir, döndürülür, boru yapılır; kesitler arasında geçiş (loft) kurulur ya da kesit bir yol boyunca süpürülür.

**Kontrol:** köşe, kenar, delik merkezi, yüz, tabla ve boşluk arasında ölçme, iki parça arasındaki en kısa aralık, kesit, desteksiz çıkıntıyı yerinde gösterme, parçayı en az destek isteyen yöne çevirme, yaygın yazıcıların tabla ölçüleri, çakışma, tablaya sığma ve devrilme uyarısı, değişken ve formül.

**Dosya:** STEP, STL, 3MF, OBJ alır ve verir; SVG alır, GLB verir. STEP dosyasında silindir gerçek silindir, delik gerçek delik olarak yazılır; ekrandaki şekle uymayan sonuç kullanılmaz.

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
claude mcp add ors -- node "$(pwd)/mcp/server.mjs"
```

Başka araçlarda komut `node`, argüman `mcp/server.mjs` dosyasının tam yoludur. Sonra örneğin "Örs ile 70×50 mm sensör kutusu çiz" de. Yapay zekâ önce sorar:

- **Canlı izle:** Örs tarayıcıda açılır. Her adım gerçek araçlarla çizilir, neden yapıldığı ve elle nasıl yapılacağı yazar. Duraklatabilir, önceki adıma dönebilir, tasarımı devralıp geri verebilir, bitince baştan izleyebilirsin.
- **Doğrudan çiz:** pencere açılmaz, `.ors`, `.stl`, `.3mf`, `.obj`, `.step` ya da `.glb` dosyası hazırlanır.

Canlı pencere yalnız `127.0.0.1` üzerinde açılır. `ORS_TARAYICI=0` ortam değişkeni tarayıcının kendiliğinden açılmasını kapatır.

## Kod düzeni

Kod İngilizce, arayüz Türkçedir. Katkı vermek için: [CONTRIBUTING.md](CONTRIBUTING.md).

| Klasör | Görevi |
|---|---|
| `src/app/` | Programın açılışı ve ekranların bağlanması |
| `src/core/` | Belge, formüller, arayüzsüz komutlar, `.ors` dosya biçimi |
| `src/kernel/` | Model ağacını katıya çevirir; kenar ve yüz bulur; yuvarlatma, pah, çekme, boşaltma, geçiş, süpürme |
| `src/parts/` | Hazır parçalar ve takımlar. Her parça alanlarını ve çizimini kendi tanımlar |
| `src/sketch/` | 2B çizim, ilişkiler, kırpma, öteleme |
| `src/gears/`, `src/motion/`, `src/assembly/`, `src/fasteners/`, `src/measurement/` | Dişliler, hareket, montaj, akıllı vida, ölçme |
| `src/modes/` | Tasarım ekranının panelleri ve ayrı ekranlar (drone). [Nasıl eklenir](docs/modes.md) |
| `src/viewport/`, `src/ui/`, `src/styles/` | 3B görünüm, arama, kılavuz, görünüş |
| `src/gallery/`, `src/storage/`, `src/io/`, `src/printing/` | Projeler ve Topluluk, kayıt ve hesap, içe ve dışa aktarma, baskı denetimi |
| `mcp/`, `src/integrations/` | Yapay zekâ bağlantısı ve canlı izleme |
| `site/`, `tools/`, `desktop/` | Tanıtım sitesi, üretim betikleri, masaüstü kabuğu |
| `sunucu/` | Web sürümünün sunucusu (Laravel, MySQL). İçindeki adlar henüz Türkçe |

Web sürümü `main` dalından kendiliğinden derlenir (`.github/workflows/publish.yml`) ve `yayin` dalına yazılır. Sunucuyu kendin kurmak için `sunucu/.env.example` dosyasına bak.

Kullanılanlar: [Manifold](https://github.com/elalish/manifold) (geometri, WebAssembly, Apache-2.0), [Rapier](https://rapier.rs) (fizik, Apache-2.0), [occt-wasm](https://www.npmjs.com/package/occt-wasm) ile [Open CASCADE](https://dev.opencascade.org) (STEP için katı motoru, LGPL-2.1 ve istisnası; ayrı dosya olarak yüklenir, lisansı `public/licences/occt` içinde), [three.js](https://threejs.org) (3B görünüm, MIT), [opentype.js](https://github.com/opentypejs/opentype.js) (yazı, MIT), [fflate](https://github.com/101arrowz/fflate) (3MF, MIT), [Vite](https://vite.dev) ve [Vitest](https://vitest.dev). Yazı tipleri OFL lisanslı, lisansları `public/yazi` içinde.

## Sınırlar

Kalıcı montaj bağlantıları yok. İçe alınan STEP üçgen ağına döner, işlem geçmişi gelmez. Hazır parçaların yaklaşık yirmide birinde (sonsuz vida çarkı, taç ve konik dişli, Gridfinity kutusu gibi) bazı eğri yüzeyler STEP dosyasına küçük düz yüzlerle yazılır; program bunları indirmeden önce söyler. STEP dosyaları yalnız aynı motorla geri okunarak sınandı, SolidWorks ve Fusion'da denenmedi. Montajla yalnız yuvarlak mil, delik ve vida deliklerinden eşler; köşeli geçmeleri ve vidaları yerleştirmez, birleşen parçalar sonradan birlikte sürüklenmez. Hareket gösterimdir: çarpma bir turda aralıklı açılarda denetlenir; kuvvet, sürtünme ve su akışı hesaplanmaz. Pompa debisi kayıpsız kuramsal değerdir. Dişlilerin birbirine çarpmadan döndüğü bilgisayarda katılarıyla sınandı, ama yeni dişli türleri henüz basılıp denenmedi; dayanım, verim ve ısınma hesaplanmaz. Basınç açısı 20 derecedir, konik dişliler düz dişlidir, sonsuz vida desteksiz basılsın diye alt yanağı 45 derece eğimlidir (standart biçim de seçilir). Akıllı vida, yerleştikten sonra taşınan parçanın peşinden gitmez. Kenar yuvarlatma ve pah, eğri yüzeylerin birleştiği kenarlarda (örneğin iç içe geçen iki silindir) çoğunlukla yapılamaz; birbirine çok yakın ya da çok sivri kenarlarda da şekle sığmayabilir. Süpürmede yol tek düzlemdedir, yalnız ucu yükselebilir. Eğim düz yan yüzlere verilir ve malzeme eksiltir. Köşe kavisinden büyük yarıçap yalnız düz ve dışbükey bir yüzün çevresinde çalışır. Bu durumda program bozuk parça üretmek yerine hata verir. Geçme ve diş boşlukları yazıcıya göre değişir, önce "Geçme payı testi" parçasını bas. Bazı parçalar henüz gerçek yazıcıda denenmedi. Telefonda açılır ama tasarım için bilgisayar gerekir. Hesaba kaydedilen tasarım en çok 8 MB olabilir; aynı tasarım iki yerde birden değişirse birleştirilmez, iki ayrı tasarım olarak kalır.

Hazır takımların, pompa, drone, robot, yaylı parçalar ve kart kutularının birbirine uyduğu bilgisayarda sınandı, ama henüz basılıp denenmedi. Klon kartlarda konektör yeri, soket ve rakorlarda delik çapı markaya göre değişebilir: önce kendininkini ölç. Yayın kuvveti hesaplanmaz. Basılan kutular su geçirmez değildir ve şebeke geriliminde (220 V) yalıtım ya da yangın güvencesi vermez.

Hazır takımlarda pompa ve vanaların sızdırmazlığı denenmedi; paletli pompada mil keçesi yoktur. Servo, T8 somun, lineer rulman yuvası ve şırınga ölçüsü markaya göre değişir.

### Fizik sınırları

- Parçalar katı sayılır: eğilmez, kırılmaz; çarpma kuvveti ve dayanım verilmez.
- Sürtünme ve zıplama tipik değerlerdir, bir kısmı tahminidir. Sonuçlar formüllerle karşılaştırıldı, gerçek parçayla denenmedi.
- Çok karmaşık parçalarda küçük delikler daralmış sayılır ve vida dişleri birbirine geçmez; ekran bunu söyler. Başka bir parçanın üstünde yuvarlanan delikli tekerlek gerçekte olduğundan yavaş gider.
- Parçalar en çok 40 m/s hızla gider, dakikada en çok 3600 tur döner. Çok hızlı dönen dengesiz parçanın enerjisi saniyede %8'e kadar artabilir.
- Çok sayıda karmaşık parça bir aradayken hareket yavaş oynar.

### Animasyon sınırları

- Yüz ifadesi, tek tek parmak ve kumaş hareketi yok. Dışarıdan karakter ya da hareket dosyası alınmaz.
- Video sessizdir ve WebCodecs destekleyen bir tarayıcı ister; Chrome'da denendi.
- Hareketler arka arkaya dizilince geçiş anında ayak kayabilir. Ayrı parçalardan çizilen figürün omuz ve kalçasında ek yeri görünür.
- GLB dosyası Blender 5.2'de denendi, oyun motorlarında henüz denenmedi.

### Drone sınırları

- Hesap ve benzetim yayımlanmış ölçümlerle karşılaştırıldı, ama bu programla yapılmış gerçek bir drone uçurulmadı. Uçuş süresi altı ticari drone'da ortalama %20, en kötüsünde %40 saptı.
- Çizilen uçuş kartı devresi üretilmedi ve KiCad'de açılıp denenmedi. Kendin yapacaksan hazır uçuş kartıyla başla.
- Üretilen Betaflight ve ArduPilot ayarları gerçek karta yüklenmedi. İlk denemeleri pervanesiz yap.
- Türkiye'de uçuş yazılımının sertifikalı olması isteniyor (SHT-İHA, Madde 23) ve kendi yapılan drone için bir istisna bulamadık. Bu program tasarladığın drone'un yasal olarak uçabileceği anlamına gelmez: dışarıda uçurmadan önce SHGM'ye sor.

Bu program yapay zekâ yardımıyla geliştirildi. Lisans: MIT
