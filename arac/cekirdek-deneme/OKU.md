# Çekirdek denemesi

Yol haritasındaki 0. aşamanın ölçümleri. Uygulamaya girmez.

```sh
npm install --no-save occt-wasm@5.29.0
node arac/cekirdek-deneme/karsi.mjs   # aynı işler iki çekirdekte
node arac/cekirdek-deneme/tara.mjs    # 72 birleşim yuvarlatması
node arac/cekirdek-deneme/parca.mjs   # 120 parça OCCT uyarlayıcısıyla
```

`uyar.mjs`, Manifold arayüzünün OCCT üstündeki taklididir. 0b aşamasının başlangıç noktasıdır.
