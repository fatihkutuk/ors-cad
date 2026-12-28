# Tanıtım sitesi (orscad.com)

`npm run site` geliştirme sunucusunu açar, `npm run build` siteyi `cikti/tanitim` klasörüne derler, `tools/publish.mjs` oradan yayına koyar.

| Yer | Ne |
|---|---|
| `index.html`, `styles/`, `scripts/` | Sayfa. `scripts/main.js` her 3B görünümü yaklaşınca başlatır; başlamazsa durağan resmi kalır |
| `static/` | Adı değişmeden yayınlananlar: `eski.js`, `kurtar.js`, `robots.txt` (app için `robots-app.txt`), `sitemap.xml`, örnek `.ors` dosyaları |
| `models/`, `media/` | Üretilen dosyalar, elle değiştirme |

Üretilenler, tasarım ya da arayüz değişince yenilenir:

- `npm run site:models`: 3B modeller ve örnek dosyalar, programın kendi motorundan (`tools/site/*-design.mjs`)
- `npm run site:posters`: durağan resimler ve paylaşım görseli (Chrome ister)
- `npm run site:shots`: programın ekran görüntüleri (Chrome ister)
- `npm run site:catalogue`: parça listesinin resimleri, `npm run thumbnails`tan sonra (Chrome ister)

Parça sayısı ve grup sayıları derlemede kitaplıktan okunur. `index.html` içindeki `depends:` yorumları, bir özelliğe bağlı olan ve o özellik yoksa silinecek satırları gösterir.
