# `.ors` dosya biçimi

`.ors` bir JSON dosyasıdır. Bulut kaydı ve MCP çıktısı da aynı biçimi kullanır.

## Adlar

İlk sürümlerin dosyaları Türkçe adlarla yazıldı ve öyle kaldı. Programın içinde bütün adlar İngilizcedir. İkisi yalnız `src/core/file-format.js` içinde karşılaşır:

- `fromStored(value)`: dosyadan ya da sunucudan okurken
- `toStored(value)`: yazarken
- Karşılıklar: `src/core/legacy-names.js`

Yeni bir alan ya da parça türü eklerken karşılık yazman gerekmez: listede olmayan ad olduğu gibi geçer. Listedeki bir karşılığı değiştirme ya da silme; eski dosya o anda açılmaz olur. Sunucudan gelen alan adları da bu listededir: eksik kalan ad hata vermez, ekranda boş görünür. Bu yüzden `test/file-format.test.js` içine örneğini ekle.

## İçerik (programdaki adlarla)

| Alan | Anlamı |
|---|---|
| `version` | Biçim sürümü, şimdi 2 |
| `name` | Tasarımın adı |
| `nodes` | Parça ağacı |
| `vars` | Değişkenler ve formüller |
| `mesh` | İçe aktarılan ağlar |
| `modes` | Modların verisi, bkz. [modes.md](modes.md). İçine çeviri uygulanmaz |

Her parçada kalıcı bir `id`, `type`, ölçüler (`p`), yer ve dönüş, renk bulunur; gruplarda `children` vardır. Ölçü sayı ya da formül olabilir. Yuvarlatma, pah, çekme gibi işlemler parçanın üstünde tarif olarak durur; kenarı ve yüzü parçanın kutusuna oranla saklar. Aranan kenar kalmadıysa işlem hata verir, başka kenara atlamaz.

## Kurallar

- Dosya şekli değil tarifi tutar. Üçgen ağı yalnız içe aktarılan modelde bulunur.
- Hesaplayan motorun adı yazılmaz: aynı tarifi başka motor da hesaplayabilmelidir.
- `document.js` içindeki `validate` dosyayı denetler. Bozuk ya da çok büyük dosya anlaşılır bir hatayla reddedilir.
- Eski dosyalar açılmayı sürdürür. Alanın anlamı değişecekse yeni ad ver, eskisini okurken çevir.
