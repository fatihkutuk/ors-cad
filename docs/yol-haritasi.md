# Yol haritası

Hedef: sıfırdan ileri seviyeye, baştan sona iş gören açık kaynak bir tasarım programı. Önce 3B yazıcı için her şeyi kolayca tasarlamak, sonra oyun ve video için model, karakter ve animasyon, sonra simülasyon. Her aşama gerçekten çalışmadan sonrakine geçilmez.

## Şu an (0.2.0)
309 hazır parça, 47 hazır takım, 15 proje, drone tasarımcısı, eskiz ilişkileri, kırpma ve öteleme, akıllı vida, kendiliğinden montaj, motor ve dişli hareketi, çarpma denetimi, her yerden ölçme, eskiz, geçiş, süpürme, yüz eğimi, yuvarlatma, pah, yüz çekme, içini boşaltma, pimli bölme, dizi, hizalama, ölçme, kesit, çakışma; STL/3MF/OBJ/SVG/STEP/GLB. Testler geçiyor.

## Eksikler
Bağlı çalışma düzlemi, sonradan düzenlenen dizi, kalıcı montaj eklemleri, sürüm geçmişi.

## Çekirdek kararı (27 Aralık 2026)

**Karar: tarif tek, motor iki.** Manifold kalır, OpenCascade (OCCT) ikinci motor olarak eklenir. `.ors` belgesine motor adı yazılmaz; aynı tarifi iki motor da hesaplar.

- **Manifold:** sürüklerken canlı görüntü, STL/OBJ/3MF düzenleme, baskı için bölme.
- **OCCT:** yuvarlatma, pah, kabuk ve STEP. Worker'da çalışır, ilk gerektiğinde yüklenir.
- OCCT bir işlemi desteklemiyorsa ağ sonucu kullanılır ve arayüz bunu söyler. Ölçü geometriye sığmıyorsa ağ sonucuna dönülmez, hata verilir.

Paket: `occt-wasm` 5.29.0 (OCCT LGPL-2.1, istisnasıyla). Ölçümler Node 22'de, `tools/kernel-benchmark` ile tekrarlanabilir:

| | Manifold | OCCT |
|---|---|---|
| Boy (brotli) | 0,2 MB | 5,4 MB |
| Açılış | 10 ms | 70 ms (Chrome, Edge ve Electron 45'te 80-100 ms) |
| 72 birleşim kenarı yuvarlatma | 2 doğru, 37 sessiz bozuk, 33 hata | 61 geçerli, 11 hata |
| 100 delikli levha | 36-45 ms | 350-530 ms |
| Kapalı kabuk (levha + silindir) | 500-650 ms | 21-32 ms |
| STEP yaz ve geri oku | yok | denenen şekillerde hacim aynı |

`createKernel(wasm)` motoru dışarıdan aldığı için küçük bir uyarlayıcıyla 120 parçanın 104'ü **değiştirilmeden** geçerli OCCT katısı oldu (varsayılan ölçülerle, hacim farkı %2'nin altında). Kalan 16: 8 burgulu yükseltme (vida dişi), 6 üç boyutlu zarf, 1 öteleme, 1 bükme. Dişli yanakları, yazı ve eskiz eğrileri orada da çok kenarlıdır.

Tamamen OCCT'ye geçilmedi: çok delikli parçada yaklaşık 10 kat yavaş ve üçgen ağı düzenlemeye uygun değil. Karşı gerekçe de geçerli: iki motor iki kat sınama demek. Codex'in uyarısı: *geçerli katı, doğru model demek değildir.* İki motor aynı kenarı farklı bölebilir; hacmin yanında işlemin hedefi de denetlenmeli.

### Nasıl kuruldu (28 Aralık 2026)

`src/kernel/exact/`: `createKernel` aynen çalışır, yalnız Manifold sınıflarının yerine "ağ ve kesin katı" çiftleri konur. Kısa çizgilerden yaylar geri bulunur, burgulu ve bükülü parçalarda katmanlardan düzgün yüzey geçirilir. Sonuç ekrandaki ağla uzaklık, hacim ve katı sayısı bakımından karşılaştırılır; uymazsa kullanılmaz, düz yüzlü hâli yazılır ve kullanıcıya söylenir.

507 parçanın taraması (`tools/kernel-benchmark/exact-survey.mjs`, varsayılan ölçüler): hata yok, yaklaşık 22 parçada bazı yüzeyler düz yüzlü. En yavaşları taç dişli ve sonsuz vida çarkı (35-50 saniye, 60 MB).

Denenmedi: Firefox ve Safari, uzun kullanımda bellek, STEP'in SolidWorks ve Fusion'da açılması. Kesin motor şimdilik yalnız STEP için kullanılır; ekrandaki yuvarlatma ve pah hâlâ ağ üstünde yapılır.

## Sıra

Codex'in önerisiyle karşılaştırılıp tek listeye indirildi (27 Aralık 2026). Her adımın bitiş şartı: birim testi, gerçek fareyle deneme, eski `.ors` dosyalarının açılması, güncel kılavuz.

| | Adım | Bitti sayılması için |
|---|---|---|
| ✔ | Yeni arayüz, web sürümü, hesap ve bulut kaydı | |
| ✔ | Hareket: motor, dişli, kremayer, planet, kasnak, mil; tam turda çarpma denetimi | |
| ✔ | Montajla: parçalar mil ve deliklerinden kendiliğinden birleşir, tam pompa setleri | |
| ✔ | Akıllı vida, benzerlerini de değiştirmeyi sorma | |
| ✔ | Tablada, boşlukta ve iki parça arasında ölçme | |
| ✔ | Hobi kitaplığı: pompa, drone, Arduino ve Raspberry Pi kutuları, robot | Parçalar birbirine uyar, desteksiz basılır |
| ✔ | Yönetim sayfası: kullanıcı, tasarım sayısı, MB, son kullanım | Yalnız yönetici görür |
| ✔ | Kart ve giriş çıkış kutuları (bağlantı yerleri kesik), yaylı parçalar ve yuvaları | Takımlar yolu boyunca çarpışmaz |
| ✔ | Tanıtım sitesi orscad.com, program app.orscad.com | Eski adresteki yerel tasarımlar kurtarılır, eski e-posta bağlantıları çalışır |
| ✔ | Belge komutlarını arayüzden ayırma, parçalara kalıcı kimlik | Kaydet, aç, kopyala, geri al kimliği bozmaz |
| ✔ | MCP: canlı izle ya da doğrudan çiz | Arayüzsüz üretilen `.ors` açılır, düzenlenir |
| ✔ | Topluluk: kullanıcıların tasarımlarını paylaşması | İncelemeden geçen yayınlanır, lisansı seçilir, kaldırılabilir |
| ✔ | Eskiz kısıtları: paralel, dik, teğet, eşit, eş merkez; kırpma, öteleme | Bir ölçü değişince ilişkiler korunur, çelişki gösterilir |
| ✔ | Drone modu: parça seçimi, gövde, pervane, hesap, kablo, benzetim, yapım rehberi | Hesap yayımlanmış ölçümle karşılaştırılır; gerçek uçuş denemesi hâlâ gerekli |
| ✔ | Kod adları İngilizce, klasörler göreve göre | Eski `.ors` dosyaları açılır (sunucu kodu henüz Türkçe) |
| ✔ | STEP yazma ve okuma, GLB | Geri okununca ölçü ve hacim tutar; başka CAD programında açma denemesi hâlâ gerekli |
| 8 | Ekranda da OCCT ile kesin yuvarlatma, pah ve kabuk | İki silindirin birleştiği kenar yuvarlanır |
| 9 | İşlem geçmişi, bağlı düzlem, montaj eklemleri (sabit, döner, kayar) | Robot kol sürüklenerek çalışır |
| 10 | Windows kurulumu | Temiz bilgisayarda kurulur, açılır, kaldırılır |
| 11 | Oyun modeli: malzeme, UV, sadeleştirme, GLB | Oyun motorunda doğru ölçüyle açılır |
| ✔ | Karakter animasyonu: iskelet, ağırlık, poz, zaman çizelgesi, hazır hareketler, video | Animasyonlu GLB Blender'da oynar; oyun motorunda deneme hâlâ gerekli |
| 13 | Oyun ve video: sahne, kamera, ışık, kurgu | Etkileşimli sahne, resim dizisi ve video çıkar |
| ✔ | Fizik: temas, yer çekimi, sürtünme, eklem, yay, motor | Bilinen sonuçlu deneylerle hata payı ölçüldü ([docs/physics.md](physics.md)); gerçek parçayla deneme hâlâ gerekli |
| 14 | Dayanım tahmini: parça nerede eğilir ya da kırılır | Bilinen örneklerle hata payı ölçülür |

Codex'ten ayrılan yer: MCP'yi eskiz kısıtları ve OCCT'den sonraya koyuyordu. Öne alındı, çünkü canlı izlenen çizim aynı zamanda programı öğretir; yalnız ön koşulu olan 4. adım yerinde duruyor.

## Alanlar

Tek proje, birbirine karışmayan beş alan. Bir alan gerçekten çalışmadan arayüzde görünmez.

1. **Parça tasarımı.** Şimdiki program. Ölçülü çizim, kısıt, geçme payı, vida ve dişli, küçük montaj; 3B yazıcıdan çıkacak her şey. Büyük makine projeleri kapsam dışı.
2. **3B modelleme.** Oyun ve video için serbest biçim, malzeme, doku.
3. **Animasyon.** En büyük özellik olacak: iskelet, ağırlık, poz, zaman çizelgesiyle karakter canlandırma. Arayüz ve 3B modellemeden sonra.
4. **Oyun.** Sahne, fizik, davranış.
5. **Video.** Kamera, ışık, kurgu, çıktı.

Belgeler alanlar arasında sürümlü kopyayla geçer: kaynak değişince yalnız "güncelle" bildirimi gelir, bağ koparılabilir, geri alma her belgede ayrıdır. Dışa aktarma sırası: STL, 3MF, OBJ, PNG; STEP; GLB; animasyonlu GLB; PNG dizisi ve WebM (MP4 yalnız destekleyen tarayıcıda). İlk hazırlık: `disa()` içinden parça doğrulama ve ağ çıkarma ayrılacak, `.ors` okuma ve yazma arayüzden ayrılacak.
6. **MCP sunucusu.** Yapay zekâ araçları Örs'ün kendi motorlarıyla tasarım yapar. Arayüzle aynı komutları kullanır, arayüzsüz de çalışır.
7. **İçerik kitaplığı ve malzemeler.** Yapılan model bir kez saklanır, her yerde kullanılır. Hazır modeller, malzeme ve doku.
8. **Oyun modeli ve animasyon.** Sadeleştirme, UV, GLB ile oyun motoruna aktarma; iskelet, karakter, anahtar kare.
9. **Video.** Sahne, kamera, ışık; modeli oynatıp yüksek çözünürlükte video ve resim çıktısı.
10. **Benzetim.** Yer çekimi ve temas, çarpışma, basit dayanım tahmini. Sonuçların sınırını arayüzde yaz.

Arama, işe göre kategoriler, sade ve uzman görünümü her aşamada birlikte ilerler.
