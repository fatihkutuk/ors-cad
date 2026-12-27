# Yol haritası

Hedef: sıfırdan ileri seviyeye, baştan sona iş gören açık kaynak bir tasarım programı. Önce 3B yazıcı için her şeyi kolayca tasarlamak, sonra oyun ve video için model, karakter ve animasyon, sonra simülasyon. Her aşama gerçekten çalışmadan sonrakine geçilmez.

## Şu an (0.2.0)
192 hazır parça, 8 proje, eskiz, geçiş, süpürme, yüz eğimi, yuvarlatma, pah, yüz çekme, içini boşaltma, pimli bölme, dizi, hizalama, ölçme, kesit, çakışma; STL/3MF/OBJ/SVG. Testler geçiyor.

## Eksikler
Eskiz kısıtları, bağlı çalışma düzlemi, sonradan düzenlenen dizi, montaj ve hareket, sürüm geçmişi, STEP.

## Çekirdek kararı (27 Aralık 2026)

**Karar: tarif tek, motor iki.** Manifold kalır, OpenCascade (OCCT) ikinci motor olarak eklenir. `.ors` belgesine motor adı yazılmaz; aynı tarifi iki motor da hesaplar.

- **Manifold:** sürüklerken canlı görüntü, STL/OBJ/3MF düzenleme, baskı için bölme.
- **OCCT:** yuvarlatma, pah, kabuk ve STEP. Worker'da çalışır, ilk gerektiğinde yüklenir.
- OCCT bir işlemi desteklemiyorsa ağ sonucu kullanılır ve arayüz bunu söyler. Ölçü geometriye sığmıyorsa ağ sonucuna dönülmez, hata verilir.

Paket: `occt-wasm` 5.29.0 (OCCT LGPL-2.1, istisnasıyla). Ölçümler Node 22'de, `arac/cekirdek-deneme` ile tekrarlanabilir:

| | Manifold | OCCT |
|---|---|---|
| Boy (brotli) | 0,2 MB | 5,4 MB |
| Açılış | 10 ms | 70 ms (Chrome, Edge ve Electron 45'te 80-100 ms) |
| 72 birleşim kenarı yuvarlatma | 2 doğru, 37 sessiz bozuk, 33 hata | 61 geçerli, 11 hata |
| 100 delikli levha | 36-45 ms | 350-530 ms |
| Kapalı kabuk (levha + silindir) | 500-650 ms | 21-32 ms |
| STEP yaz ve geri oku | yok | denenen şekillerde hacim aynı |

`cekirdekKur(wasm)` motoru dışarıdan aldığı için küçük bir uyarlayıcıyla 120 parçanın 104'ü **değiştirilmeden** geçerli OCCT katısı oldu (varsayılan ölçülerle, hacim farkı %2'nin altında). Kalan 16: 8 burgulu yükseltme (vida dişi), 6 üç boyutlu zarf, 1 öteleme, 1 bükme. Dişli yanakları, yazı ve eskiz eğrileri orada da çok kenarlıdır.

Tamamen OCCT'ye geçilmedi: çok delikli parçada yaklaşık 10 kat yavaş ve üçgen ağı düzenlemeye uygun değil. Karşı gerekçe de geçerli: iki motor iki kat sınama demek. Codex'in uyarısı: *geçerli katı, doğru model demek değildir.* İki motor aynı kenarı farklı bölebilir; hacmin yanında işlemin hedefi de denetlenmeli.

Denenmedi: Firefox ve Safari, uzun kullanımda bellek, STEP'in başka programda açılması, parçaların farklı ölçüleri.

## Sıra

0. **Temel.**
   - 0a. Bozuk yuvarlatma ve pah artık sessiz geçmez, anlaşılır hata verir. *(yapıldı)*
   - 0b. OCCT uyarlayıcısı ve Worker; kesin yuvarlatma, pah, kabuk; STEP; işlemlere kalıcı kimlik ve hedef.
   - 0c. Yeni arayüz *(yapıldı)*: Tinkercad bilen yabancılık çekmesin. Parçalar sağda, küp solda, araçlar üstte ve seçime göre. Tutamaçların adı ve ölçüsü okunur, tutulan yön öne çıkar. Tuvalin üstünde küçültülebilen özellik kartı, komut arama, koyu tema.
1. **Gelişmiş çizim.** Kısıt çözücü (yatay, dikey, dik, paralel, teğet, eşit, eş merkez, ölçü), eğri, budama, öteleme, bağlı düzlemler, işlem geçmişi.
2. **Montaj.** Eklemler: sabit, döner, kayar, dişli çifti, kremayer. Sınırlar ve sürükleyerek hareket.
3. **Dişliler.** Evolvent profil, modül, oran, eksen mesafesi, iç dişli, planet, konik, sonsuz vida. Dönerken gösterim.
4. **Robot kol ve makineler.** Hazır şablonlar, ters kinematik, hareket zaman çizelgesi, servo ve step motor yuvaları.
5. **Yayın.** Windows kurulum dosyası, GitHub sürümü, zengin `examples`. Web sürümü orscad.com: hesap, bulut kaydı, KVKK *(açıldı)*.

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
