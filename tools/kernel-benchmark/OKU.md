# Çekirdek denemesi

Yol haritasındaki 0. aşamanın ölçümleri. Uygulamaya girmez.

```sh
npm install --no-save occt-wasm@5.29.0
node tools/kernel-benchmark/karsi.mjs   # aynı işler iki çekirdekte
node tools/kernel-benchmark/tara.mjs    # 72 birleşim yuvarlatması
node tools/kernel-benchmark/parca.mjs   # 120 parça OCCT uyarlayıcısıyla
```

`uyar.mjs`, Manifold arayüzünün OCCT üstündeki taklididir. 0b aşamasının başlangıç noktasıdır.
