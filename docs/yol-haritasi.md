# Yol haritası

Hedef: basit parça çiziminden, dişli, makine ve robot kol tasarlanıp hareketi denenebilen açık kaynak bir CAD'e geçmek.

## Şu an (0.2.0)
120 hazır parça, 8 proje, eskiz, yuvarlatma, pah, yüz çekme, içini boşaltma, pimli bölme, dizi, hizalama, ölçme, kesit, çakışma; STL/3MF/OBJ/SVG. Testler geçiyor.

## Eksikler
Eskiz kısıtları, bağlı çalışma düzlemi, sonradan düzenlenen dizi, montaj ve hareket, sürüm geçmişi, STEP.

## Önerilen sıra
0. **Çekirdek kararı.** Manifold (hızlı, sağlam, üçgen ağı) ile sürdürmek mi, OpenCascade.js (gerçek yüzey, STEP, düzgün yuvarlatma; büyük ve yavaş) eklemek mi? Küçük bir denemeyle ölç, gerekçesini buraya yaz.
1. **Gelişmiş çizim.** Kısıt çözücü (yatay, dikey, dik, paralel, teğet, eşit, eş merkez, ölçü), eğri, budama, öteleme, bağlı düzlemler, işlem geçmişi.
2. **Montaj.** Eklemler: sabit, döner, kayar, dişli çifti, kremayer. Sınırlar ve sürükleyerek hareket.
3. **Dişliler.** Evolvent profil, modül, oran, eksen mesafesi, iç dişli, planet, konik, sonsuz vida. Dönerken gösterim.
4. **Robot kol ve makineler.** Hazır şablonlar, ters kinematik, hareket zaman çizelgesi, servo ve step motor yuvaları.
5. **Benzetim.** Yer çekimi ve temas, çarpışma, basit dayanım tahmini. Sonuçların sınırını arayüzde yaz.
6. **Kullanım.** İşe göre kategoriler, arama, sade ve uzman görünümü.
7. **Yayın.** STEP, Windows kurulum dosyası, GitHub sürümü, zengin `examples`.
