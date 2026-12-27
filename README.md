# Örs CAD

Tarayıcıda çalışan, 3B yazıcı için parça tasarlamaya odaklı parametrik CAD. Kurulum gerektirmez, model bilgisayarından çıkmaz.

**Neler var**
- 25 hazır parça: temel şekiller, metrik cıvata ve somun (gerçek helis diş), dişli, rulman yuvası, yerinde basılan menteşe, elektronik kutusu, braket, kelepçe, kanca, telefon standı, petek ızgara, vazo
- Eskiz çizip yükseltme ya da döndürme
- Birleştirme, delik açma, dizi, aynalama
- Değişkenler ve formüller: `genislik / 2 + 3`
- Kesit görünümü, desteksiz çıkıntı gösterimi, tabla ve devrilme kontrolü
- STL, 3MF ve OBJ çıktısı; `.ors` dosyası olarak kaydetme

**Çalıştırma**

```sh
npm install
npm run dev
npm test
```

**Kısayollar:** G taşı, R döndür, H delik, D tablaya indir, Ctrl+G birleştir, Ctrl+Shift+G çöz, Ctrl+D çoğalt, Ctrl+Z geri al.

**Henüz yok:** eğri kenarlarda pah ve yuvarlatma, eskizde ölçü kısıtları, STEP desteği, montaj. Vida ve dişli boşlukları yazıcıya göre değişir, önce küçük bir deneme parçası bas.

Bu program yapay zekâ yardımıyla geliştirildi. Geometri çekirdeği [Manifold](https://github.com/elalish/manifold) (Apache-2.0), 3B görünüm [three.js](https://threejs.org) (MIT).

Lisans: MIT
