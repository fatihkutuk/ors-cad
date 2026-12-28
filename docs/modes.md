# Modlar

Mod, tek bir işe ayrılmış tam ekrandır (şimdilik: drone). Tasarım ekranıyla kodu karışmaz; verisi aynı tasarım dosyasında durur.

| Dosya | Görevi |
|---|---|
| `src/modes/registry.js` | Mod listesi. Üstteki düğme ve `Ctrl K` araması buradan çıkar |
| `src/modes/mode-host.js` | Açar, kapatır, verisini saklar. Mod ile tasarım ekranı arasındaki tek bağ |
| `src/modes/mode-data.js` | Dosyadaki `modes` alanını denetler |
| `src/modes/cad-bridge.js` | Modun verdiği katıları düzenlenebilir parçalara çevirir |

## Mod ekleme

1. `src/modes/<id>/` klasörünü aç. Hesabı DOM'suz yaz ki sınanabilsin; ekranı `ui/` içine koy.
2. Açan işlevi yaz:

```js
export function openPumpMode(host) {
  // ekranı document.body içine kur
  return {
    close() {}, // zorunlu: ekranı ve dinleyicileri kaldırır
    refreshTheme() {}, // açık ya da koyu tema değişti
    toast(text, isError) {}, // kısa bildirim
    snapshot() {}, // tasarım listesindeki küçük resim
  };
}
```

3. `registry.js` içine bir satır ekle. `load` dosyayı ancak mod açılınca indirir.

## `host`

| Alan | Anlamı |
|---|---|
| `data` | Tasarımda kayıtlı veri, yoksa `null` |
| `save(data)` | Veriyi tasarıma yazar |
| `theme()` | `'light'` ya da `'dark'` |
| `addToCad({ name, solids })` | Katıları tasarım ekranına normal parça olarak ekler |
| `suggestName(name)` | Adı değiştirilmemiş tasarıma ad önerir |
| `leave()` | Tasarım ekranına döner |

Mod belgeyi, seçimi ve geri alma geçmişini görmez. Kendi geri alması kendisindedir.

## Veri

Dosyada `modes: { drone: { version: 1, data: {...} } }` biçiminde durur.

- Verinin anlamı değişince `version` artar ve mod eski veriyi okumayı sürdürür. Daha yeni sürümle yazılmış veri açılmaz, kullanıcıya söylenir.
- Tanınmayan modun verisi olduğu gibi saklanır, kaybolmaz.
- Bir modun verisi en çok 500.000 karakterdir.
- Yalnız seçimleri sakla; hesaplanabilen sonucu saklama.

## Bitti sayılması için

`test/modes.test.js` geçer, mod verisi kaydedilip yeniden açılır, tasarım ekranına geri dönülür, bilinmeyen sınırlar ekranda yazar.
