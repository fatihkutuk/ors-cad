# Fizik modu

Fizik modu, tasarımdaki parçaları düşürür, devirir, üst üste koyar, menteşeyle bağlar ve ne olduğunu gösterir. Bu belge neyi nasıl hesapladığını, ne kadar şaştığını ve neyi hesaplamadığını yazar. Hesap `src/modes/physics/` içinde, ekran `src/modes/physics/ui/` içindedir. Kod ve metinler yapay zekâ yardımıyla yazıldı.

**Kısa sonuç:** Düşme, kayma, yuvarlanma, sarkaç, yay ve motorda ders kitabı formülünden sapma %1'in altında, devrilme açısında %3'ün altındadır. Gerçek parçada asıl belirsizlik hesaptan değil, sürtünme ve zıplama değerlerinden gelir: önemli bir iş için onları kendi parçanla ölç.

## Doğrulama tablosu

İzin verilen hata ölçümden önce yazıldı (yalnız delikli tekerlek sonradan eklendi ve milin sınırını aldı). `test/physics-motion.test.js` her çalıştığında hepsini yeniden dener. Tabloyu yeniden basmak için: `PHYSICS_TABLE=1 npx vitest run --dir test --silent=false physics-motion`.

| Deney | Kuram | Ölçülen | Hata | İzin verilen |
|---|---|---|---|---|
| Serbest düşüş, 0,4 s | 784,80 mm | 785,30 mm | %0,06 | %0,5 |
| Eğik atış, 3 m/s ve 45°, 0,4 s sonraki yatay yol | 848,53 mm | 848,54 mm | %0,00 | %0,5 |
| Eğik atış, tepe yüksekliği | 229,36 mm | 229,08 mm | −%0,12 | %1 |
| Yokuşta kayma, 20°, sürtünme 0,3, 1 s | 294,85 mm | 294,93 mm | %0,03 | %2 |
| Yokuşta durma, 16° (sınır 16,7°), 1 s | 0 mm | 0,00 mm | 0,00 mm | 0,2 mm |
| Yokuşta kayma, 17,2° (sınırın hemen üstü), 1 s | 44,76 mm | 44,77 mm | %0,03 | %5 |
| Top sıçraması, 500 mm, zıplama 0,8 | 320,00 mm | 319,41 mm | −%0,18 | %2 |
| Bilyenin yokuşta yuvarlanması, 10°, 1 s | 608,39 mm | 608,48 mm | %0,02 | %2 |
| Milin yokuşta yuvarlanması, 5°, 1 s | 285,00 mm | 285,03 mm | %0,01 | %5 |
| Ortası delikli tekerleğin yokuşta yuvarlanması, 5°, 1 s | 279,18 mm | 279,37 mm | %0,07 | %5 |
| Sarkaç periyodu, 100 mm çubuk, 5° | 0,5186 s | 0,5183 s | −%0,06 | %1 |
| Sarkaç enerjisi, 90° salınım, 10 s içindeki en büyük sapma | %0 | %0,06 | %0,06 | %2 |
| Menteşenin en büyük kayması, aynı salınım | 0 mm | 0,00 mm | 0,00 mm | 0,05 mm |
| Yay periyodu, 0,05 N/mm | 0,0885 s | 0,0884 s | −%0,13 | %1 |
| Motor torku 1 mN·m, 0,2 s sonraki dönme | 64,38 rad/s | 64,38 rad/s | %0,00 | %1 |
| Devrilme açısı, kutu 20 × 20 × 60 mm | 18,43° | 18,69° | %1,4 | %3 |
| Devrilme açısı, mil Ø20 × 60 mm | 18,43° | 18,19° | −%1,3 | %5 |
| Devrilme açısı, boru Ø20/12 × 60 mm | 18,41° | 17,89° | −%2,8 | %5 |
| Devrilme açısı, L parça | 29,74° | 29,46° | −%1,0 | %3 |
| Kayma açısı, sürtünme 0,3 | 16,70° | 16,88° | %1,1 | %4 |
| Ø10 mil, Ø10,2 delikten 60 mm düşer | 0,1106 s | 0,1125 s | %1,7 | %5 |
| Ø10 mil, Ø10,3 delikten 60 mm düşer | 0,1106 s | 0,1125 s | %1,7 | %5 |

Kuram sütunundaki sayılar ders kitabı denklemleridir: `h = g·t²/2`, `x = v·t`, `a = g·(sin α − µ·cos α)`, yuvarlanmada `a = g·sin α / (1 + I/(m·r²))`, küçük salınımda `T = 2π·√(I/(m·g·L))` ve genlik düzeltmesi, yayda `T = 2π·√(m/k)`, devrilmede `tan α = taban kenarına uzaklık / ağırlık merkezinin yüksekliği`.

## Zaman adımı

Adım 1/480 saniyedir ve ekran hızından bağımsızdır: hareketin yavaş oynaması sonucu değiştirmez. Üç adım ölçüldü (hata yüzdesi, son sütun mm):

| Adım | Serbest düşüş | Yokuşta kayma, 20° | Bilyenin yuvarlanması | Sarkaç periyodu | Menteşe kayması |
|---|---|---|---|---|---|
| 1/120 | 0,261 | 0,107 | 6,761 | 0,174 | 0,008 |
| 1/240 | 0,130 | 0,053 | 0,217 | 0,095 | 0,002 |
| 1/480 | 0,064 | 0,028 | 0,015 | 0,064 | 0,001 |

## Ağırlık

Hacim, ağırlık merkezi ve eylemsizlik parçanın kapalı ağından tam hesaplanır. Baskı malzemelerinde yüzeyden 1,2 mm içerisi (duvar, taban, tavan) dolu, kalan iç boşluk seçtiğin doluluk oranında sayılır; dolgu her yere eşit dağılmış kabul edilir. Ağırlık merkezi ve eylemsizlik de buna göre değişir. Ağırlığı elle yazarsan o geçerlidir, dağılımı aynı kalır.

İç boşluk şöyle bulunur (`part-solid.js`, `cavity.js`):

- Girintisi olmayan parçada (kutu, levha, silindir, koni) her yüz 1,2 mm içeri kaydırılır. Sonuç tamdır: 10 mm'lik %0 dolu PLA küp 0,696 g.
- Öteki parçalarda yüzeye uzaklık sık bir nokta ağında ölçülür. Elle hesaplanabilen delikli kutu, boru, L parça ve içi boş kutuda %0 dolulukta ağırlık en çok %0,2, eylemsizlik en çok %0,3 şaştı.
- Kitaplıktaki 507 parça (takım parçalarıyla) %0 dolulukta daha sık bir ağla karşılaştırıldı: çoğunda ağırlık farkı %1'in altında, en büyüğü %4,2 (rüzgâr türbini kanadı). Büyük farklar çoğunlukla duvarı 2,4 mm'yi az geçen parçalardadır: içlerinde kalan boşluk ağın aralığından incedir. Doluluk arttıkça fark küçülür.

Gerçek baskıda çizgi genişliği, üst katman sayısı ve dolgu deseni de ağırlığı değiştirir; dilimleyicinin verdiği gramı yazmak en doğrusudur.

## Hızlı parçalar

- Program hiçbir parçayı 40 m/s'den hızlı gitmeye, dakikada 3600 turdan hızlı dönmeye bırakmaz (motorun sınırı: adım başına 45 derece).
- Parça zemine adımın ortasında değecekse adım tam o anda ikiye bölünür. Küp, levha, iğne, mil, bardak, çerçeve, L parça ve tekerlek 2, 10 ve 40 m/s hızla, dönmeden ve hızlı dönerek (her eksende 300 rad/s'ye kadar) zemine atıldı: adım sonunda köşeler zeminin çoğunlukla 1 mm'den az altındaydı, en kötüsü 2,6 mm (dönerek çarpan 80 mm'lik iğne, bir an).
- Başka parçaya çarpan hızlı parça ona değdiği yerde durdurulur, adımın kalanı beklenir. Aynı anda inen otuz küp 2 mm'lik levhadan geçmedi (3 ile 40 m/s arası).
- Çok hızlı ve yamuk dönen parça, motorun yuvarlaması yüzünden enerji kazanabilir: 300 rad/s'de bir saniyede en çok %8 ölçüldü. Düşmede ve yavaş dönmede bu görülmedi.

## Çarpışma şekli

- Küre, kutu, silindir ve dışbükey parçalar olduğu gibi kullanılır.
- Delikli ya da oyuklu parça dışbükey bloklara bölünür: en çok 500 blok, en derin oyuk önce, hedef 0,02 mm. Kalan fark ölçülür; 0,02 mm'yi geçerse parçanın altında yazar ve küçük deliklerin kapanmış olabileceği söylenir. "Çarpışma şekli" kutusu blokları gösterir.
- Kitaplıktaki yaklaşık 310 parçanın 60 kadarı bu sınıra sığmaz: vida dişi, helis dişli, burgulu vazo gibi. Farkları 0,02 ile 4 mm arasındadır.
- Bölme en çok 4 saniye sürer. Bu yüzden çok karmaşık bir parçanın kalan farkı bilgisayarın hızına göre biraz değişebilir.
- Zemin parçanın dış köşelerine bakar, bloklara değil; dışı silindir olan tekerlek ve boru zeminde gerçek silindir gibi yuvarlanır. Kitaplıktaki bütün parçalar zemine konup 3 saniye izlendi: yalnız yuvarlak sırtlı olanlar (yaylar, kapsül) yuvarlandı.

## Malzemeler

Birbirine değen iki yüzeyin sürtünmesi ortalamadır, zıplamada büyük olan geçerlidir. "Tahmini" yazanın ölçülmüş kaynağı yoktur.

| Malzeme | Yoğunluk (kg/m³) | Sürtünme | Zıplama | Kaynak |
|---|---|---|---|---|
| PLA | 1240 | 0,30 | 0,40 | yoğunluk [1], sürtünme 0,12–0,38 [2], zıplama tahmini |
| PETG | 1270 | 0,20 | 0,40 | yoğunluk [1], sürtünme 0,13–0,21 [2], zıplama tahmini |
| ABS | 1060 | 0,30 | 0,45 | yoğunluk tipik değer, sürtünme ve zıplama tahmini |
| TPU | 1220 | 0,60 | 0,50 | yoğunluk [3], sürtünme ve zıplama tahmini |
| Ahşap (çam) | 510 | 0,40 | 0,60 | yoğunluk [4], sürtünme 0,25–0,5 [5], zıplama 0,603 [6] |
| Alüminyum | 2710 | 0,60 | 0,50 | yoğunluk [4], sürtünme 0,61 (çelikle) [5], zıplama tahmini |
| Çelik | 7850 | 0,60 | 0,60 | yoğunluk [4], sürtünme 0,5–0,8 [5], zıplama 0,597 [6] |
| Kauçuk | 1100 | 1,00 | 0,80 | yoğunluk tipik değer, sürtünme 1,16 [5], zıplama 0,828 [6] |

1. Prusament PLA ve PETG teknik veri sayfaları; bağlantılar `src/modes/drone/data/sources.js` içinde.
2. Santana, Alves, Netto 2020, basılmış PLA ve PETG, DOI 10.1177/1464420720978997
3. Polymaker, <https://wiki.polymaker.com/polymaker-products/polymaker-filaments/technical-data-at-a-glance>
4. Engineering ToolBox yoğunluk tabloları, <https://www.engineeringtoolbox.com/density-solids-d_1265.html>, <https://www.engineeringtoolbox.com/metal-alloys-densities-d_50.html>, <https://www.engineeringtoolbox.com/wood-density-d_40.html>
5. Engineering ToolBox, <https://www.engineeringtoolbox.com/friction-coefficients-d_778.html>
6. The Physics Factbook, betona düşen toplar, <https://hypertextbook.com/facts/2006/restitution.shtml>

## Neyi hesaplamaz

- Parça eğilmez, ezilmez, kırılmaz. Düşürme denemesi "kırılır mı" sorusunu yanıtlamaz; çarpma kuvveti de verilmez, çünkü katı cisim hesabında doğrulanamaz.
- Hava direnci, yapışma, yağlama ve sıcaklık yoktur. Durma ve kayma sürtünmesi aynı sayıdır.
- Ortası delikli tekerlek zeminde doğru yuvarlanır, ama başka bir parçanın üstünde köşeli sayılır ve gerçeğinden yavaş gider (köşeli tekerlekte %8–25 ölçüldü). Deliksiz silindir ve küre her yerde tamdır.
- Diş açılmış vida ve somun birbirine geçmez: dişler çarpışma şeklinde kapanır.
- Hız en çok 40 m/s olur.
- 500 bloğa bölünen birkaç parça bir aradayken hesap gerçek zamandan yavaş kalabilir. O zaman hareket yavaş oynar ve ekranda yazar; sonuç değişmez.

## Kayıt

Tasarım dosyasına yalnız seçimler yazılır: parça rolü, malzeme, eklemler, dünya. Hareket kaydı ve ağlar yazılmaz. Parça tasarımda değişmişse mod bunu söyler; silinmişse ayarı ve eklemi kalkar. Gizli, hatalı ya da gruba alınmış parçanın ayarı ve eklemi bekler, parça gelince yine çalışır. Hareket GLB (hareketli model; hızlı dönen parçada yön şaşmasın diye daha sık pozla) ve CSV (parça başına saniyede 60 satır) olarak indirilir.
